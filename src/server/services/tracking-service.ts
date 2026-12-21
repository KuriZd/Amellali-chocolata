import "server-only";
import type { TrackingLookupInput } from "@/features/tracking/schemas";
import { lastDigits } from "@/lib/phone";
import { dec } from "@/lib/domain/decimal";
import { ORDER_STATUS_LABELS, type OrderStatusKey } from "@/lib/domain/order-status";
import { PAYMENT_STATUS_LABELS } from "@/lib/domain/payment-status";
import { NotFoundError } from "@/lib/errors";
import { db } from "@/server/db/client";
import { enforceRateLimit, MemoryRateLimiter, type RateLimiter } from "@/server/security/rate-limit";

export interface TrackingView {
  folio: string;
  customerFirstName: string;
  status: OrderStatusKey;
  statusLabel: string;
  paymentStatusLabel: string;
  paymentMethod: { name: string; instructions: string | null } | null;
  deliveryMethod: "PICKUP" | "DELIVERY";
  deliveryDate: Date;
  deliveryWindow: string | null;
  items: { name: string; variant: string | null; quantity: number; lineTotal: string }[];
  history: { label: string; at: Date }[];
  subtotal: string;
  deliveryFee: string;
  total: string;
  depositRequired: string;
  amountPaid: string;
  balance: string;
}

/** Vista pública de un pedido. Expone solo lo necesario: sin dirección, correo ni teléfono completos. */
export async function getTrackingByToken(token: string): Promise<TrackingView> {
  const o = await db.order.findUnique({
    where: { trackingToken: token },
    include: { customer: { select: { name: true } }, preferredPaymentMethod: { select: { name: true, instructions: true } }, items: true, statusHistory: { orderBy: { createdAt: "asc" } } },
  });
  if (!o) throw new NotFoundError("No encontramos ese pedido");
  const balance = dec(o.total).minus(o.amountPaid);
  return {
    folio: o.folio,
    customerFirstName: o.customer.name.split(" ")[0] ?? "",
    status: o.status,
    statusLabel: ORDER_STATUS_LABELS[o.status],
    paymentStatusLabel: PAYMENT_STATUS_LABELS[o.paymentStatus],
    paymentMethod: o.preferredPaymentMethod,
    deliveryMethod: o.deliveryMethod,
    deliveryDate: o.deliveryDate,
    deliveryWindow: o.deliveryWindow,
    items: o.items.map((i) => ({ name: i.productName, variant: i.variantName, quantity: i.quantity, lineTotal: i.lineTotal.toFixed(2) })),
    history: o.statusHistory.map((h) => ({ label: ORDER_STATUS_LABELS[h.toStatus], at: h.createdAt })),
    subtotal: o.subtotal.toFixed(2),
    deliveryFee: o.deliveryFee.toFixed(2),
    total: o.total.toFixed(2),
    depositRequired: o.depositRequired.toFixed(2),
    amountPaid: o.amountPaid.toFixed(2),
    balance: (balance.isNegative() ? dec(0) : balance).toFixed(2),
  };
}

const globalLimiters = globalThis as unknown as { trackingLimiter?: RateLimiter };
const trackingLimiter: RateLimiter = (globalLimiters.trackingLimiter ??= new MemoryRateLimiter(10, 15 * 60 * 1000));

/** Folio + últimos 4 dígitos del teléfono → token. Respuesta genérica para no confirmar folios existentes. */
export async function lookupTrackingToken(input: TrackingLookupInput, ipAddress: string | null): Promise<string> {
  await enforceRateLimit(trackingLimiter, `tracking:${ipAddress ?? "desconocida"}`);
  const order = await db.order.findUnique({ where: { folio: input.folio }, select: { trackingToken: true, customer: { select: { phone: true } } } });
  const phone = order?.customer.phone;
  if (!order || !phone || lastDigits(phone) !== input.phoneLast4) throw new NotFoundError("No encontramos un pedido con esos datos. Revisa el folio y el teléfono.");
  return order.trackingToken;
}
