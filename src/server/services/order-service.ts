import "server-only";
import { Prisma } from "@/generated/prisma/client";
import type { CheckoutData } from "@/features/checkout/schemas";
import { generateFolio, generateTrackingToken } from "@/lib/domain/folio";
import { orderTotals } from "@/lib/domain/pricing";
import { ConflictError, ValidationError } from "@/lib/errors";
import { db } from "@/server/db/client";
import { recordAudit } from "./audit";
import { priceCart } from "./cart-pricing-service";
import { findOrCreateCustomer, recordConsent } from "./customer-service";
import { recordDomainEvent } from "./domain-events";
import { assertDeliverySlot, findDeliveryZone } from "./scheduling-service";
import { getBusinessInfo } from "./settings-service";

export interface CreatedOrder {
  folio: string;
  trackingToken: string;
}

const MAX_FOLIO_ATTEMPTS = 3;

function isUniqueViolation(error: unknown, field: string): boolean {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002" && JSON.stringify(error.meta ?? {}).includes(field);
}

/**
 * Crea un pedido desde la tienda: recalcula precios, valida fecha y cobertura, registra cliente,
 * snapshots, historial, evento y auditoría en una sola transacción. Idempotente por `idempotencyKey`.
 * El pedido nace como RECIBIDO; la capacidad y los materiales se comprometen al confirmarlo.
 */
export async function createWebOrder(input: CheckoutData, meta: { ipAddress: string | null; userAgent: string | null }): Promise<CreatedOrder> {
  const previous = await db.order.findUnique({ where: { idempotencyKey: input.idempotencyKey }, select: { folio: true, trackingToken: true } });
  if (previous) return previous;

  const info = await getBusinessInfo();
  const cart = await priceCart(input.lines);
  if (cart.hasIssues) throw new ConflictError("Algunos productos cambiaron. Revisa tu carrito.", { lines: cart.lines.filter((l) => l.issue).map((l) => ({ productId: l.productId, issue: l.issue })) });

  const paymentMethod = await db.paymentMethod.findUnique({ where: { key: input.paymentMethodKey } });
  if (!paymentMethod || !paymentMethod.isActive || paymentMethod.isOnline) throw new ValidationError("El método de pago elegido no está disponible");

  const zone = input.deliveryMethod === "DELIVERY" ? await findDeliveryZone(input.address!.postalCode) : null;
  if (input.deliveryMethod === "DELIVERY" && !zone) throw new ValidationError("Aún no entregamos en ese código postal. Puedes elegir recoger en tienda.");
  if (zone?.minOrder && cart.subtotal.lessThan(zone.minOrder)) throw new ValidationError(`El pedido mínimo para envío a ${zone.name} es de $${zone.minOrder.toFixed(2)}`);

  const { deliveryDate, window } = await assertDeliverySlot(input.date, input.slot, cart.prepHours, cart.productionUnits);
  const totals = orderTotals(cart.lines.map((l) => ({ unitPrice: l.unitPrice, quantity: l.quantity })), zone?.fee ?? 0, 0, info.depositPercent);
  const estimated = cart.lines.every((l) => l.estimatedUnitCost) ? cart.lines.reduce((acc, l) => acc.plus(l.estimatedUnitCost!.times(l.quantity)), totals.subtotal.times(0)) : null;

  for (let attempt = 1; ; attempt++) {
    const folio = generateFolio("AL", new Date(), info.timezone);
    try {
      return await db.$transaction(async (tx) => {
        const customerId = await findOrCreateCustomer(tx, { name: input.customer.name, phone: input.customer.phone, email: input.customer.email });
        if (input.marketingConsent) await recordConsent(tx, customerId, ["EMAIL", "WHATSAPP"], "Checkout web");
        const address = input.deliveryMethod === "DELIVERY" && input.address
          ? await tx.customerAddress.create({ data: { customerId, label: "Entrega", street: input.address.street, neighborhood: input.address.neighborhood, city: input.address.city, state: input.address.state, postalCode: input.address.postalCode, references: input.address.references } })
          : null;
        const order = await tx.order.create({
          data: {
            folio,
            trackingToken: generateTrackingToken(),
            customerId,
            preferredPaymentMethodId: paymentMethod.id,
            channel: "WEB",
            status: "RECEIVED",
            paymentStatus: "PENDING",
            deliveryMethod: input.deliveryMethod,
            deliveryDate,
            deliveryWindow: window,
            subtotal: totals.subtotal.toFixed(2),
            discountTotal: totals.discount.toFixed(2),
            deliveryFee: totals.deliveryFee.toFixed(2),
            total: totals.total.toFixed(2),
            depositRequired: totals.deposit.toFixed(2),
            estimatedCost: estimated?.toFixed(2) ?? null,
            productionUnits: cart.productionUnits.toFixed(2),
            customerNotes: input.notes || null,
            idempotencyKey: input.idempotencyKey,
            items: {
              create: cart.lines.map((l) => ({
                productId: l.productId,
                variantId: l.variantId,
                recipeVersionId: l.recipeVersionId,
                productName: l.productName,
                variantName: l.variantName,
                quantity: l.quantity,
                unitPrice: l.unitPrice.toFixed(2),
                lineTotal: l.lineTotal.toFixed(2),
                estimatedUnitCost: l.estimatedUnitCost?.toFixed(4) ?? null,
                options: l.optionNames.length ? { ids: l.optionIds, names: l.optionNames } : undefined,
              })),
            },
            statusHistory: { create: { toStatus: "RECEIVED", note: "Pedido recibido desde la tienda en línea" } },
            delivery: zone && address ? { create: { addressId: address.id, zoneId: zone.zoneId, addressSnapshot: [address.street, address.neighborhood, address.city, address.state, `CP ${address.postalCode}`].filter(Boolean).join(", "), scheduledAt: deliveryDate, fee: totals.deliveryFee.toFixed(2) } } : undefined,
          },
          select: { id: true, folio: true, trackingToken: true },
        });
        await recordDomainEvent(tx, "order.received", order.id, { folio: order.folio, channel: "WEB" });
        await recordAudit({ action: "order.created", entityType: "order", entityId: order.id, after: { folio: order.folio, total: totals.total.toFixed(2), channel: "WEB" }, ...meta }, tx);
        return { folio: order.folio, trackingToken: order.trackingToken };
      });
    } catch (error) {
      if (isUniqueViolation(error, "idempotency_key")) {
        const existing = await db.order.findUnique({ where: { idempotencyKey: input.idempotencyKey }, select: { folio: true, trackingToken: true } });
        if (existing) return existing;
      }
      if (isUniqueViolation(error, "folio") && attempt < MAX_FOLIO_ATTEMPTS) continue;
      throw error;
    }
  }
}
