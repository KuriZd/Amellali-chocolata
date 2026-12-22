import { randomUUID } from "node:crypto";
import { dec, type Dec } from "../../src/lib/domain/decimal";
import { weightedAverageCost } from "../../src/lib/domain/costing";

/**
 * Simulador de inventario en memoria para el seed: mantiene lotes (FEFO), kardex con existencias
 * anteriores/posteriores y costo promedio ponderado, con las mismas reglas que el servicio real.
 */

export interface LotState {
  id: string;
  ingredientId: string;
  lotNumber: string;
  supplierId: string | null;
  receiptItemId: string | null;
  receivedAt: Date;
  expiresAt: Date | null;
  initialQuantity: Dec;
  remaining: Dec;
  unitCost: Dec;
  location: string | null;
  status: "AVAILABLE" | "EXPIRED" | "DEPLETED";
}

export interface MovementRow {
  id: string;
  ingredientId: string;
  lotId: string | null;
  type: "PURCHASE_IN" | "PRODUCTION_OUT" | "WASTE" | "EXPIRATION";
  quantity: string;
  unitCost: string;
  stockBefore: string;
  stockAfter: string;
  reason: string;
  orderId: string | null;
  productionOrderId: string | null;
  purchaseReceiptId: string | null;
  userId: string | null;
  idempotencyKey: string;
  createdAt: Date;
}

export interface ConsumedPortion {
  lotId: string;
  quantity: Dec;
  unitCost: Dec;
}

interface IngredientState {
  physical: Dec;
  reserved: Dec;
  averageCost: Dec;
  lastPurchaseCost: Dec | null;
  lots: LotState[];
}

export class InsufficientStockError extends Error {}

export class InventoryLedger {
  private readonly state = new Map<string, IngredientState>();
  readonly movements: MovementRow[] = [];

  private get(ingredientId: string): IngredientState {
    let s = this.state.get(ingredientId);
    if (!s) {
      s = { physical: dec(0), reserved: dec(0), averageCost: dec(0), lastPurchaseCost: null, lots: [] };
      this.state.set(ingredientId, s);
    }
    return s;
  }

  receive(input: { ingredientId: string; quantity: Dec; unitCost: Dec; at: Date; lotNumber: string; expiresAt: Date | null; supplierId: string; receiptItemId: string; receiptId: string; location: string | null; userId: string | null }): LotState {
    this.expireUntil(input.ingredientId, input.at);
    const s = this.get(input.ingredientId);
    const lot: LotState = { id: randomUUID(), ingredientId: input.ingredientId, lotNumber: input.lotNumber, supplierId: input.supplierId, receiptItemId: input.receiptItemId, receivedAt: input.at, expiresAt: input.expiresAt, initialQuantity: input.quantity, remaining: input.quantity, unitCost: input.unitCost, location: input.location, status: "AVAILABLE" };
    s.lots.push(lot);
    s.averageCost = weightedAverageCost(s.physical, s.averageCost, input.quantity, input.unitCost);
    s.lastPurchaseCost = input.unitCost;
    this.record(s, { ingredientId: input.ingredientId, lotId: lot.id, type: "PURCHASE_IN", delta: input.quantity, unitCost: input.unitCost, reason: `Recepción de compra, lote ${input.lotNumber}`, at: input.at, purchaseReceiptId: input.receiptId, userId: input.userId });
    return lot;
  }

  /** Cantidad utilizable (lotes disponibles no vencidos a la fecha) menos reservas. */
  available(ingredientId: string, at: Date): Dec {
    this.expireUntil(ingredientId, at);
    const s = this.get(ingredientId);
    return s.physical.minus(s.reserved);
  }

  reserve(ingredientId: string, quantity: Dec, at: Date): void {
    if (this.available(ingredientId, at).lessThan(quantity)) throw new InsufficientStockError(ingredientId);
    const s = this.get(ingredientId);
    s.reserved = s.reserved.plus(quantity);
  }

  release(ingredientId: string, quantity: Dec): void {
    const s = this.get(ingredientId);
    s.reserved = s.reserved.minus(quantity);
  }

  /** Salida FEFO. Si `fromReservation`, también descuenta la reserva. */
  consume(input: { ingredientId: string; quantity: Dec; at: Date; type: "PRODUCTION_OUT" | "WASTE"; reason: string; orderId?: string | null; productionOrderId?: string | null; userId: string | null; fromReservation?: boolean }): ConsumedPortion[] {
    this.expireUntil(input.ingredientId, input.at);
    const s = this.get(input.ingredientId);
    const usable = input.fromReservation ? s.physical : s.physical.minus(s.reserved);
    if (usable.lessThan(input.quantity)) throw new InsufficientStockError(input.ingredientId);
    const lots = s.lots.filter((l) => l.status === "AVAILABLE" && l.remaining.greaterThan(0)).sort(fefo);
    let pending = input.quantity;
    const portions: ConsumedPortion[] = [];
    for (const lot of lots) {
      if (pending.lessThanOrEqualTo(0)) break;
      const take = minDec(pending, lot.remaining);
      lot.remaining = lot.remaining.minus(take);
      if (lot.remaining.isZero()) lot.status = "DEPLETED";
      pending = pending.minus(take);
      portions.push({ lotId: lot.id, quantity: take, unitCost: lot.unitCost });
      this.record(s, { ingredientId: input.ingredientId, lotId: lot.id, type: input.type, delta: take.negated(), unitCost: lot.unitCost, reason: input.reason, at: input.at, orderId: input.orderId ?? null, productionOrderId: input.productionOrderId ?? null, userId: input.userId });
    }
    if (input.fromReservation) s.reserved = s.reserved.minus(input.quantity);
    return portions;
  }

  /** Bloquea lotes vencidos hasta `at`, registrando la baja por caducidad. */
  expireUntil(ingredientId: string, at: Date): void {
    const s = this.get(ingredientId);
    for (const lot of [...s.lots].sort(fefo)) {
      if (lot.status !== "AVAILABLE" || !lot.expiresAt || lot.expiresAt.getTime() > at.getTime()) continue;
      const qty = lot.remaining;
      lot.status = "EXPIRED";
      if (qty.isZero()) continue;
      lot.remaining = dec(0);
      this.record(s, { ingredientId, lotId: lot.id, type: "EXPIRATION", delta: qty.negated(), unitCost: lot.unitCost, reason: `Lote ${lot.lotNumber} caducado`, at: lot.expiresAt, userId: null });
    }
  }

  snapshot(ingredientId: string): { physical: Dec; reserved: Dec; averageCost: Dec; lastPurchaseCost: Dec | null } {
    const s = this.get(ingredientId);
    return { physical: s.physical, reserved: s.reserved, averageCost: s.averageCost, lastPurchaseCost: s.lastPurchaseCost };
  }

  allLots(): LotState[] {
    return [...this.state.values()].flatMap((s) => s.lots);
  }

  private record(s: IngredientState, m: { ingredientId: string; lotId: string | null; type: MovementRow["type"]; delta: Dec; unitCost: Dec; reason: string; at: Date; orderId?: string | null; productionOrderId?: string | null; purchaseReceiptId?: string | null; userId: string | null }): void {
    const before = s.physical;
    const after = before.plus(m.delta);
    if (after.isNegative()) throw new InsufficientStockError(m.ingredientId);
    s.physical = after;
    const id = randomUUID();
    // Marca de tiempo estrictamente creciente por ingrediente: el kardex ordenado por fecha encadena existencias.
    const previous = this.lastAt.get(m.ingredientId) ?? 0;
    const createdAt = new Date(Math.max(m.at.getTime(), previous + 1));
    this.lastAt.set(m.ingredientId, createdAt.getTime());
    this.movements.push({ id, ingredientId: m.ingredientId, lotId: m.lotId, type: m.type, quantity: m.delta.toString(), unitCost: m.unitCost.toString(), stockBefore: before.toString(), stockAfter: after.toString(), reason: m.reason, orderId: m.orderId ?? null, productionOrderId: m.productionOrderId ?? null, purchaseReceiptId: m.purchaseReceiptId ?? null, userId: m.userId, idempotencyKey: `seed:${id}`, createdAt });
  }

  private readonly lastAt = new Map<string, number>();
}

function fefo(a: LotState, b: LotState): number {
  const ea = a.expiresAt?.getTime() ?? Number.POSITIVE_INFINITY;
  const eb = b.expiresAt?.getTime() ?? Number.POSITIVE_INFINITY;
  return ea - eb || a.receivedAt.getTime() - b.receivedAt.getTime();
}

function minDec(a: Dec, b: Dec): Dec {
  return a.lessThan(b) ? a : b;
}
