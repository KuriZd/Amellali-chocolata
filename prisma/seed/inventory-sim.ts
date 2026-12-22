import { randomUUID } from "node:crypto";
import { dec, type Dec } from "../../src/lib/domain/decimal";
import { INGREDIENTS, SUPPLIERS } from "./data";
import { addDays, atHour, yymmdd } from "./dates";
import { InsufficientStockError, InventoryLedger, type ConsumedPortion } from "./ledger";
import { catalogUnitCost, recipeRequirements, type CatalogIds } from "./catalog";
import type { PlannedOrder } from "./orders-plan";
import type { Rng } from "./rng";

export interface ReceiptItemRow { id: string; purchaseItemId: string; ingredientId: string; quantity: Dec; unitCost: Dec; lotNumber: string; expiresAt: Date | null }
export interface ReceiptRow { id: string; at: Date; items: ReceiptItemRow[] }
export interface PurchaseItemRow { id: string; ingredientId: string; quantity: Dec; unitCost: Dec; received: Dec }
export interface PurchaseOrderRow { id: string; folio: string; supplierId: string; status: "SENT" | "PARTIALLY_RECEIVED" | "RECEIVED"; createdAt: Date; expectedAt: Date; items: PurchaseItemRow[]; receipts: ReceiptRow[]; notes: string | null }
export interface ConsumptionRow { ingredientId: string; lotId: string; quantity: Dec; unitCost: Dec }
export interface ProductionOrderRow { id: string; folio: string; orderId: string; orderItemId: string; recipeVersionId: string; quantity: number; status: "PLANNED" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED"; scheduledFor: Date; startedAt: Date | null; completedAt: Date | null; estimatedCost: Dec; actualCost: Dec | null; consumptions: ConsumptionRow[] }
export interface ReservationRow { ingredientId: string; orderId: string; orderItemId: string; productionOrderId: string; quantity: Dec; consumed: Dec; released: Dec; status: "ACTIVE" | "CONSUMED" | "RELEASED"; createdAt: Date }
export interface WasteRow { ingredientId: string; lotId: string; reason: "DAMAGED" | "PREPARATION_ERROR" | "SPILL" | "WASTE"; quantity: Dec; unitCost: Dec; at: Date; notes: string }

export interface InventorySimulation {
  ledger: InventoryLedger;
  purchaseOrders: PurchaseOrderRow[];
  productionOrders: ProductionOrderRow[];
  reservations: ReservationRow[];
  wastes: WasteRow[];
  emergencyReceipts: number;
}

type Event = { at: Date; order: number; run: () => void };

const preferredSupplier = (code: string) => SUPPLIERS.find((s) => (s.ingredients as readonly string[]).includes(code))!;
const ingredientSeed = (code: string) => INGREDIENTS.find((i) => i.code === code)!;

export function simulateInventory(rng: Rng, catalog: CatalogIds, orders: readonly PlannedOrder[], today: Date, now: Date, userIds: { warehouse: string; production: string }): InventorySimulation {
  const ledger = new InventoryLedger();
  const purchaseOrders: PurchaseOrderRow[] = [];
  const productionOrders: ProductionOrderRow[] = [];
  const reservations: ReservationRow[] = [];
  const wastes: WasteRow[] = [];
  const codeById = Object.fromEntries(Object.entries(catalog.ingredientIdByCode).map(([c, id]) => [id, c]));
  let emergencyReceipts = 0;

  const createPO = (supplierKey: string, at: Date, lines: { code: string; packs: number }[], status: PurchaseOrderRow["status"], receiveFraction: number, notes: string | null = null): void => {
    const supplierId = catalog.supplierIdByKey[supplierKey]!;
    const items: PurchaseItemRow[] = lines.map(({ code, packs }) => {
      const seed = ingredientSeed(code);
      const drift = 1 + 0.04 * ((purchaseOrders.length % 3) - 1);
      return { id: randomUUID(), ingredientId: catalog.ingredientIdByCode[code]!, quantity: dec(seed.packQty).times(packs), unitCost: dec(seed.packPrice).times(drift).dividedBy(seed.packQty), received: dec(0) };
    });
    const po: PurchaseOrderRow = { id: randomUUID(), folio: `OC-${yymmdd(at)}-${rng.code(4)}`, supplierId, status, createdAt: addDays(at, -2), expectedAt: at, items, receipts: [], notes };
    purchaseOrders.push(po);
    if (receiveFraction <= 0) return;
    const receipt: ReceiptRow = { id: randomUUID(), at, items: [] };
    po.receipts.push(receipt);
    const toReceive = receiveFraction >= 1 ? items : items.slice(0, Math.ceil(items.length * receiveFraction));
    for (const item of toReceive) {
      const code = codeById[item.ingredientId]!;
      const seed = ingredientSeed(code);
      const lotNumber = `L${yymmdd(at)}-${rng.code(3)}`;
      const expiresAt = seed.shelfLifeDays === null ? null : addDays(at, seed.shelfLifeDays);
      const ri: ReceiptItemRow = { id: randomUUID(), purchaseItemId: item.id, ingredientId: item.ingredientId, quantity: item.quantity, unitCost: item.unitCost, lotNumber, expiresAt };
      receipt.items.push(ri);
      item.received = item.quantity;
      ledger.receive({ ingredientId: item.ingredientId, quantity: item.quantity, unitCost: item.unitCost, at, lotNumber, expiresAt, supplierId, receiptItemId: ri.id, receiptId: receipt.id, location: seed.location, userId: userIds.warehouse });
    }
  };

  /** Reabasto urgente cuando el plan de demostración excede lo comprado. */
  const withReplenishment = (code: string, needed: Dec, at: Date, action: () => void): void => {
    try {
      action();
    } catch (error) {
      if (!(error instanceof InsufficientStockError)) throw error;
      const seed = ingredientSeed(code);
      const packs = needed.dividedBy(seed.packQty).ceil().toNumber() + 1;
      createPO(preferredSupplier(code).key, at, [{ code, packs }], "RECEIVED", 1, "Compra urgente por faltante");
      emergencyReceipts++;
      action();
    }
  };

  const events: Event[] = [];
  // Compras programadas: frecuencia según vida útil.
  for (const supplier of SUPPLIERS) {
    const byDay = new Map<number, { code: string; packs: number }[]>();
    for (const code of supplier.ingredients) {
      if (preferredSupplier(code).key !== supplier.key) continue;
      const seed = ingredientSeed(code);
      const interval = seed.shelfLifeDays !== null && seed.shelfLifeDays <= 10 ? 4 : seed.shelfLifeDays !== null && seed.shelfLifeDays <= 21 ? 7 : 14;
      const packs = Math.max(1, Math.ceil((seed.minStock * 1.6 * Math.max(interval, 7)) / 14 / seed.packQty));
      for (let d = -58; d <= -1; d += interval) byDay.set(d, [...(byDay.get(d) ?? []), { code, packs }]);
    }
    for (const [d, lines] of byDay) events.push({ at: atHour(addDays(today, d), 9), order: 0, run: () => createPO(supplier.key, atHour(addDays(today, d), 9), lines, "RECEIVED", 1) });
  }

  for (const order of orders) {
    if (!order.confirmedAt) continue;
    for (const item of order.items) {
      if (!item.recipeCode) continue;
      const req = recipeRequirements(item.recipeCode, item.recipeScale, item.quantity);
      const estimated = [...req].reduce((acc, [c, q]) => acc.plus(q.times(catalogUnitCost(c))), dec(0));
      const po: ProductionOrderRow = { id: randomUUID(), folio: `OP-${yymmdd(order.confirmedAt)}-${rng.code(4)}`, orderId: order.id, orderItemId: item.id, recipeVersionId: catalog.recipeVersionIdByCode[item.recipeCode]!, quantity: item.quantity * item.recipeScale, status: "PLANNED", scheduledFor: order.productionAt ?? atHour(addDays(order.deliveryDate, -1), 7), startedAt: null, completedAt: null, estimatedCost: estimated, actualCost: null, consumptions: [] };
      productionOrders.push(po);
      const rows = [...req].map(([code, qty]) => {
        const row: ReservationRow = { ingredientId: catalog.ingredientIdByCode[code]!, orderId: order.id, orderItemId: item.id, productionOrderId: po.id, quantity: qty, consumed: dec(0), released: dec(0), status: "ACTIVE", createdAt: order.confirmedAt! };
        reservations.push(row);
        return { code, row };
      });
      const confirmedAt = order.confirmedAt;
      events.push({ at: confirmedAt, order: 1, run: () => { for (const { code, row } of rows) withReplenishment(code, row.quantity, confirmedAt, () => ledger.reserve(row.ingredientId, row.quantity, confirmedAt)); } });
      if (order.cancelledAfterConfirm) {
        const cancelAt = addDays(confirmedAt, 1);
        po.status = "CANCELLED";
        events.push({ at: cancelAt, order: 2, run: () => { for (const { row } of rows) { ledger.release(row.ingredientId, row.quantity); row.released = row.quantity; row.status = "RELEASED"; } } });
      } else if (order.productionAt) {
        const at = order.productionAt;
        po.status = order.status === "IN_PREPARATION" ? "IN_PROGRESS" : "COMPLETED";
        po.startedAt = at;
        po.completedAt = po.status === "COMPLETED" ? new Date(at.getTime() + 4 * 3_600_000) : null;
        events.push({
          at,
          order: 2,
          run: () => {
            let actual = dec(0);
            for (const { code, row } of rows) {
              let portions: ConsumedPortion[] = [];
              withReplenishment(code, row.quantity, at, () => { portions = ledger.consume({ ingredientId: row.ingredientId, quantity: row.quantity, at, type: "PRODUCTION_OUT", reason: `Producción ${po.folio}`, orderId: order.id, productionOrderId: po.id, userId: userIds.production, fromReservation: true }); });
              row.consumed = row.quantity;
              row.status = "CONSUMED";
              for (const p of portions) { po.consumptions.push({ ingredientId: row.ingredientId, lotId: p.lotId, quantity: p.quantity, unitCost: p.unitCost }); actual = actual.plus(p.quantity.times(p.unitCost)); }
            }
            po.actualCost = actual;
          },
        });
      }
    }
  }

  const WASTE_PLAN = [
    { code: "ING-017", days: -20, qty: 300, reason: "DAMAGED" as const, notes: "Fresa golpeada en la recepción" },
    { code: "ING-006", days: -12, qty: 500, reason: "PREPARATION_ERROR" as const, notes: "Mezcla de tres leches cortada" },
    { code: "ING-018", days: -6, qty: 150, reason: "DAMAGED" as const, notes: "Frambuesa con moho" },
    { code: "ING-004", days: -2, qty: 6, reason: "SPILL" as const, notes: "Charola de huevo caída" },
  ];
  for (const w of WASTE_PLAN) {
    const at = atHour(addDays(today, w.days), 15);
    events.push({
      at,
      order: 3,
      run: () => {
        const ingredientId = catalog.ingredientIdByCode[w.code]!;
        withReplenishment(w.code, dec(w.qty), at, () => {
          for (const p of ledger.consume({ ingredientId, quantity: dec(w.qty), at, type: "WASTE", reason: `Merma: ${w.notes}`, userId: userIds.production })) wastes.push({ ingredientId, lotId: p.lotId, reason: w.reason, quantity: p.quantity, unitCost: p.unitCost, at, notes: w.notes });
        });
      },
    });
  }

  // Compra recibida parcialmente: entra a la línea de tiempo para mantener el kardex en orden.
  const partialAt = atHour(addDays(today, -2), 10);
  events.push({ at: partialAt, order: 0, run: () => createPO("cacao", partialAt, [{ code: "ING-011", packs: 3 }, { code: "ING-012", packs: 2 }, { code: "ING-022", packs: 2 }], "PARTIALLY_RECEIVED", 0.34, "El proveedor surtirá el resto esta semana") });

  events.sort((a, b) => a.at.getTime() - b.at.getTime() || a.order - b.order);
  for (const e of events) e.run();

  // Compra enviada, pendiente de recepción (no afecta existencias).
  const sentAt = atHour(addDays(today, 2), 9);
  createPO("empaques", sentAt, [{ code: "ING-027", packs: 2 }, { code: "ING-029", packs: 2 }, { code: "ING-031", packs: 1 }], "SENT", 0);

  // Ninguna reserva vigente puede quedar descubierta: si una caducidad dejó faltante, se repone.
  for (const [code, id] of Object.entries(catalog.ingredientIdByCode)) {
    const available = ledger.available(id, now);
    if (!available.isNegative()) continue;
    const seed = ingredientSeed(code);
    createPO(preferredSupplier(code).key, new Date(now.getTime() - 600_000), [{ code, packs: available.negated().dividedBy(seed.packQty).ceil().toNumber() + 1 }], "RECEIVED", 1, "Reposición de reservas afectadas por caducidad");
    emergencyReceipts++;
  }
  return { ledger, purchaseOrders, productionOrders, reservations, wastes, emergencyReceipts };
}
