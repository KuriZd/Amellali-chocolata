import type { PrismaClient } from "../../src/generated/prisma/client";
import { dec, roundMoney } from "../../src/lib/domain/decimal";
import type { CatalogIds } from "./catalog";
import type { InventorySimulation } from "./inventory-sim";
import type { ReferenceIds } from "./reference";

const s = (d: { toString(): string }) => d.toString();

export async function writeInventory(db: PrismaClient, sim: InventorySimulation, catalog: CatalogIds, ref: ReferenceIds): Promise<void> {
  const { purchaseOrders, productionOrders, reservations, wastes, ledger } = sim;

  await db.purchaseOrder.createMany({
    data: purchaseOrders.map((po) => {
      const subtotal = po.items.reduce((acc, i) => acc.plus(i.quantity.times(i.unitCost)), dec(0));
      return { id: po.id, folio: po.folio, supplierId: po.supplierId, status: po.status, expectedAt: po.expectedAt, subtotal: s(roundMoney(subtotal)), tax: "0", total: s(roundMoney(subtotal)), notes: po.notes, isDemo: true, createdAt: po.createdAt, invoiceNumber: po.status === "RECEIVED" ? `FAC-DEMO-${po.folio.slice(-4)}` : null };
    }),
  });
  await db.purchaseItem.createMany({
    data: purchaseOrders.flatMap((po) => po.items.map((i) => ({ id: i.id, purchaseOrderId: po.id, ingredientId: i.ingredientId, quantity: s(i.quantity), receivedQuantity: s(i.received), unitCost: s(i.unitCost.toDecimalPlaces(6)), lineTotal: s(roundMoney(i.quantity.times(i.unitCost))) }))),
  });
  await db.purchaseReceipt.createMany({
    data: purchaseOrders.flatMap((po) => po.receipts.map((r) => ({ id: r.id, purchaseOrderId: po.id, receivedById: ref.userIdByRole.warehouse, receivedAt: r.at, idempotencyKey: `seed:${r.id}` }))),
  });
  await db.purchaseReceiptItem.createMany({
    data: purchaseOrders.flatMap((po) => po.receipts.flatMap((r) => r.items.map((i) => ({ id: i.id, receiptId: r.id, purchaseItemId: i.purchaseItemId, quantity: s(i.quantity), unitCost: s(i.unitCost.toDecimalPlaces(6)), lotNumber: i.lotNumber, expiresAt: i.expiresAt })))),
  });
  await db.inventoryLot.createMany({
    data: ledger.allLots().map((l) => ({ id: l.id, ingredientId: l.ingredientId, lotNumber: l.lotNumber, supplierId: l.supplierId, receiptItemId: l.receiptItemId, receivedAt: l.receivedAt, expiresAt: l.expiresAt, initialQuantity: s(l.initialQuantity), remainingQuantity: s(l.remaining), unitCost: s(l.unitCost.toDecimalPlaces(6)), location: l.location, status: l.status })),
  });

  await db.productionOrder.createMany({
    data: productionOrders.map((po) => ({ id: po.id, folio: po.folio, orderId: po.orderId, recipeVersionId: po.recipeVersionId, quantity: String(po.quantity), responsibleId: ref.userIdByRole.production, status: po.status, scheduledFor: po.scheduledFor, startedAt: po.startedAt, completedAt: po.completedAt, estimatedCost: s(roundMoney(po.estimatedCost)), actualCost: po.actualCost ? s(roundMoney(po.actualCost)) : null })),
  });
  await db.productionConsumption.createMany({
    data: productionOrders.flatMap((po) => po.consumptions.map((c, idx) => ({ productionOrderId: po.id, ingredientId: c.ingredientId, lotId: c.lotId, plannedQuantity: s(c.quantity), actualQuantity: s(c.quantity), unitCost: s(c.unitCost.toDecimalPlaces(6)), idempotencyKey: `seed:${po.id}:${idx}`, createdAt: po.startedAt ?? po.scheduledFor }))),
  });
  await db.productionCost.createMany({
    data: productionOrders.flatMap((po) => [
      { productionOrderId: po.id, type: "INGREDIENTS" as const, isActual: false, amount: s(roundMoney(po.estimatedCost)) },
      ...(po.actualCost ? [{ productionOrderId: po.id, type: "INGREDIENTS" as const, isActual: true, amount: s(roundMoney(po.actualCost)) }] : []),
    ]),
  });
  await db.productionSchedule.createMany({
    data: productionOrders.filter((po) => po.status !== "CANCELLED").map((po) => ({ productionOrderId: po.id, startsAt: po.scheduledFor, endsAt: new Date(po.scheduledFor.getTime() + 4 * 3_600_000), station: "Obrador principal" })),
  });

  await db.inventoryReservation.createMany({
    data: reservations.map((r) => ({ ingredientId: r.ingredientId, orderId: r.orderId, orderItemId: r.orderItemId, productionOrderId: r.productionOrderId, quantity: s(r.quantity), consumedQuantity: s(r.consumed), releasedQuantity: s(r.released), status: r.status, createdAt: r.createdAt })),
  });

  await db.inventoryMovement.createMany({
    data: ledger.movements.map((m) => ({ ...m })),
  });

  await db.wasteRecord.createMany({
    data: wastes.map((w) => ({ ingredientId: w.ingredientId, lotId: w.lotId, reason: w.reason, quantity: s(w.quantity), unitCost: s(w.unitCost.toDecimalPlaces(6)), lossAmount: s(roundMoney(w.quantity.times(w.unitCost))), notes: w.notes, responsibleId: ref.userIdByRole.production, occurredAt: w.at })),
  });

  for (const ingredientId of Object.values(catalog.ingredientIdByCode)) {
    const snap = ledger.snapshot(ingredientId);
    await db.ingredient.update({
      where: { id: ingredientId },
      data: { physicalStock: s(snap.physical), reservedStock: s(snap.reserved), averageCost: s(snap.averageCost.toDecimalPlaces(6)), lastPurchaseCost: snap.lastPurchaseCost ? s(snap.lastPurchaseCost.toDecimalPlaces(6)) : null },
    });
  }
}
