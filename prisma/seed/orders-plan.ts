import { randomUUID } from "node:crypto";
import { canTransition, type OrderStatusKey } from "../../src/lib/domain/order-status";
import { dec, roundMoney, type Dec } from "../../src/lib/domain/decimal";
import { generateTrackingToken } from "../../src/lib/domain/folio";
import { PRODUCTS } from "./data";
import { addDays, atHour, yymmdd } from "./dates";
import type { CatalogIds } from "./catalog";
import type { Rng } from "./rng";

export interface PlannedItem {
  id: string;
  sku: string;
  productId: string;
  variantId: string;
  variantName: string;
  productName: string;
  recipeCode: string | null;
  recipeScale: number;
  quantity: number;
  unitPrice: Dec;
  customization: { cakeType: string; servings: number; flavor: string; filling: string; frosting: string; theme: string; message: string; extraCost: Dec } | null;
}

export interface PlannedPayment {
  kind: "DEPOSIT" | "PARTIAL" | "FULL";
  method: "cash" | "transfer";
  amount: Dec;
  paidAt: Date;
  refund?: { amount: Dec; reason: string };
}

export interface PlannedOrder {
  id: string;
  folio: string;
  trackingToken: string;
  customerIndex: number;
  channel: "WEB" | "WHATSAPP" | "PHONE" | "SOCIAL" | "STORE";
  status: OrderStatusKey;
  path: OrderStatusKey[];
  deliveryMethod: "PICKUP" | "DELIVERY";
  zoneIndex: number | null;
  createdAt: Date;
  confirmedAt: Date | null;
  productionAt: Date | null;
  deliveryDate: Date;
  items: PlannedItem[];
  subtotal: Dec;
  discount: Dec;
  deliveryFee: Dec;
  total: Dec;
  deposit: Dec;
  payments: PlannedPayment[];
  /** Fue confirmado antes de cancelarse: tuvo reservas que se liberaron. */
  cancelledAfterConfirm: boolean;
  fromQuotation: boolean;
}

const RECIPE_SKUS = ["PAS-001", "PAS-002", "PAS-003", "PAS-004", "CUP-001", "CUP-002", "GAL-001", "GAL-002", "TAR-001", "CHE-001"];
const EXTRA_SKUS = ["IND-001", "IND-002", "TAR-002", "CHE-002"];
const BLOCKED_MONTH_DAY = new Set(["12-25", "01-01"]);
const DELIVERY_FEES = [90, 140];

interface Spec {
  status: OrderStatusKey;
  deliveryOffset: number;
  custom?: boolean;
  cancelledAfterConfirm?: boolean;
  balanceDue?: boolean;
  fullyPaid?: boolean;
  refunded?: boolean;
}

const SPECS: readonly Spec[] = [
  ...[-50, -44, -39, -33, -28, -24, -19, -15, -11, -8, -5].map((d) => ({ status: "DELIVERED" as const, deliveryOffset: d })),
  { status: "DELIVERED", deliveryOffset: -3, custom: true, balanceDue: true },
  { status: "CANCELLED", deliveryOffset: -17, cancelledAfterConfirm: true, refunded: true },
  { status: "CANCELLED", deliveryOffset: 6 },
  { status: "CANCELLED", deliveryOffset: 9 },
  { status: "READY", deliveryOffset: 0 },
  { status: "READY", deliveryOffset: 1 },
  { status: "OUT_FOR_DELIVERY", deliveryOffset: 0 },
  { status: "IN_PREPARATION", deliveryOffset: 1 },
  { status: "IN_PREPARATION", deliveryOffset: 1 },
  { status: "IN_PREPARATION", deliveryOffset: 2 },
  { status: "CONFIRMED", deliveryOffset: 3 },
  { status: "CONFIRMED", deliveryOffset: 4, fullyPaid: true },
  { status: "CONFIRMED", deliveryOffset: 6, custom: true },
  { status: "CONFIRMED", deliveryOffset: 8 },
  { status: "PENDING_CONFIRMATION", deliveryOffset: 5 },
  { status: "PENDING_CONFIRMATION", deliveryOffset: 7 },
  { status: "PENDING_QUOTE", deliveryOffset: 12, custom: true },
  { status: "RECEIVED", deliveryOffset: 4 },
  { status: "RECEIVED", deliveryOffset: 10 },
];

function pathTo(spec: Spec, method: PlannedOrder["deliveryMethod"]): OrderStatusKey[] {
  const head: OrderStatusKey[] = spec.custom ? ["RECEIVED", "PENDING_QUOTE", "PENDING_CONFIRMATION"] : ["RECEIVED", "PENDING_CONFIRMATION"];
  const full: OrderStatusKey[] = [...head, "CONFIRMED", "IN_PREPARATION", "READY", ...(method === "DELIVERY" ? (["OUT_FOR_DELIVERY"] as const) : []), "DELIVERED"];
  if (spec.status === "CANCELLED") return spec.cancelledAfterConfirm ? [...head, "CONFIRMED", "CANCELLED"] : ["RECEIVED", "CANCELLED"];
  const idx = full.indexOf(spec.status);
  if (idx < 0) throw new Error(`Estado ${spec.status} no alcanzable con método ${method}`);
  return full.slice(0, idx + 1);
}

function workingDay(date: Date): Date {
  let d = date;
  for (;;) {
    const local = new Date(d.getTime() - 6 * 3_600_000);
    const md = `${String(local.getUTCMonth() + 1).padStart(2, "0")}-${String(local.getUTCDate()).padStart(2, "0")}`;
    if (local.getUTCDay() !== 0 && !BLOCKED_MONTH_DAY.has(md)) return d;
    d = addDays(d, 1);
  }
}

function buildItems(rng: Rng, catalog: CatalogIds, custom: boolean): PlannedItem[] {
  if (custom) {
    const product = PRODUCTS.find((p) => p.sku === "PER-001")!;
    const variant = catalog.variantsBySku[product.sku]![rng.int(0, 2)]!;
    const extra = dec(rng.pick([150, 250, 400]));
    return [{ id: randomUUID(), sku: product.sku, productId: catalog.productIdBySku[product.sku]!, variantId: variant.id, variantName: variant.name, productName: product.name, recipeCode: null, recipeScale: variant.recipeScale, quantity: 1, unitPrice: dec(product.basePrice).plus(variant.priceDelta).plus(extra), customization: { cakeType: "Pastel de pisos", servings: variant.servings ?? 15, flavor: rng.pick(["Vainilla", "Chocolate", "Red velvet"]), filling: rng.pick(["Ganache", "Frutos rojos", "Crema de mantequilla"]), frosting: rng.pick(["Fondant", "Crema de mantequilla"]), theme: rng.pick(["Bautizo", "Cumpleaños floral", "Boda civil"]), message: "Texto de demostración", extraCost: extra } }];
  }
  const count = rng.int(1, 3);
  const skus = new Set<string>();
  while (skus.size < count) skus.add(rng.bool(0.15) ? rng.pick(EXTRA_SKUS) : rng.pick(RECIPE_SKUS));
  return [...skus].map((sku) => {
    const product = PRODUCTS.find((p) => p.sku === sku)!;
    const variants = catalog.variantsBySku[sku]!;
    const variant = variants[rng.int(0, Math.min(variants.length - 1, 1))]!;
    const quantity = product.category.startsWith("postres") ? rng.int(2, 6) : product.servings && product.servings <= 12 ? rng.int(1, 2) : 1;
    return { id: randomUUID(), sku, productId: catalog.productIdBySku[sku]!, variantId: variant.id, variantName: variant.name, productName: product.name, recipeCode: product.recipe, recipeScale: variant.recipeScale, quantity, unitPrice: dec(product.basePrice).plus(variant.priceDelta), customization: null };
  });
}

function buildPayments(spec: Spec, total: Dec, deposit: Dec, confirmedAt: Date | null, deliveryDate: Date): PlannedPayment[] {
  const paidPhase: OrderStatusKey[] = ["CONFIRMED", "IN_PREPARATION", "READY", "OUT_FOR_DELIVERY", "DELIVERED"];
  if (spec.refunded && confirmedAt) return [{ kind: "DEPOSIT", method: "transfer", amount: deposit, paidAt: confirmedAt, refund: { amount: deposit, reason: "Cancelación con más de 72 h de anticipación" } }];
  if (!paidPhase.includes(spec.status) || !confirmedAt) return [];
  if (spec.fullyPaid) return [{ kind: "FULL", method: "transfer", amount: total, paidAt: confirmedAt }];
  const payments: PlannedPayment[] = [{ kind: "DEPOSIT", method: "transfer", amount: deposit, paidAt: confirmedAt }];
  if (spec.status === "DELIVERED") {
    const balance = total.minus(deposit);
    const amount = spec.balanceDue ? roundMoney(balance.dividedBy(2)) : balance;
    payments.push({ kind: spec.balanceDue ? "PARTIAL" : "FULL", method: "cash", amount, paidAt: deliveryDate });
  }
  return payments;
}

export function planOrders(rng: Rng, catalog: CatalogIds, today: Date, now: Date, customerCount: number): PlannedOrder[] {
  return SPECS.map((spec, index) => {
    const deliveryMethod = spec.status === "OUT_FOR_DELIVERY" || rng.bool(0.55) ? "DELIVERY" : "PICKUP";
    const path = pathTo(spec, deliveryMethod);
    for (let i = 0; i < path.length - 1; i++) if (!canTransition(path[i]!, path[i + 1]!)) throw new Error(`Transición inválida ${path[i]}→${path[i + 1]}`);
    const deliveryDay = workingDay(addDays(today, spec.deliveryOffset));
    const deliveryDate = atHour(deliveryDay, rng.pick([11, 13, 16, 18]));
    const plannedCreation = atHour(addDays(deliveryDay, -rng.int(spec.custom ? 8 : 4, spec.custom ? 14 : 9)), rng.int(9, 19), rng.int(0, 59));
    // Un pedido nunca se crea en el futuro: los de entrega lejana se recibieron en las últimas horas/días.
    const createdAt = new Date(Math.min(plannedCreation.getTime(), now.getTime() - rng.int(3, 72) * 3_600_000));
    const reachedConfirm = path.includes("CONFIRMED");
    const confirmedAt = reachedConfirm ? new Date(Math.max(createdAt.getTime() + 1_800_000, Math.min(addDays(createdAt, 1).getTime(), now.getTime() - 3_600_000))) : null;
    const reachedProduction = path.includes("IN_PREPARATION");
    const productionAt = reachedProduction ? new Date(Math.min(atHour(addDays(deliveryDay, -1), 7).getTime(), now.getTime() - 1_800_000)) : null;
    const items = buildItems(rng, catalog, spec.custom ?? false);
    const subtotal = items.reduce((acc, it) => acc.plus(it.unitPrice.times(it.quantity)), dec(0));
    const discount = rng.bool(0.15) ? roundMoney(subtotal.times("0.05")) : dec(0);
    const zoneIndex = deliveryMethod === "DELIVERY" ? rng.int(0, 1) : null;
    const deliveryFee = zoneIndex === null ? dec(0) : dec(DELIVERY_FEES[zoneIndex]!);
    const total = subtotal.minus(discount).plus(deliveryFee);
    const deposit = roundMoney(total.times("0.5"));
    return {
      id: randomUUID(),
      folio: `AL-${yymmdd(createdAt)}-${rng.code(4)}`,
      trackingToken: generateTrackingToken(),
      customerIndex: index % customerCount,
      channel: spec.custom ? rng.pick(["WHATSAPP", "SOCIAL"] as const) : rng.pick(["WEB", "WEB", "WHATSAPP", "PHONE", "STORE"] as const),
      status: spec.status,
      path,
      deliveryMethod,
      zoneIndex,
      createdAt,
      confirmedAt,
      productionAt,
      deliveryDate,
      items,
      subtotal,
      discount,
      deliveryFee,
      total,
      deposit,
      payments: buildPayments(spec, total, deposit, confirmedAt, deliveryDate),
      cancelledAfterConfirm: spec.cancelledAfterConfirm ?? false,
      fromQuotation: (spec.custom ?? false) && spec.status !== "PENDING_QUOTE",
    };
  });
}
