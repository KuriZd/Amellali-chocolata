import type { CartQuote } from "@/features/cart/quote-types";
import { cartSchema } from "@/features/cart/schemas";
import { orderTotals } from "@/lib/domain/pricing";
import { publicMutation, readJson } from "@/server/http/public-route";
import { priceCart } from "@/server/services/cart-pricing-service";
import { findDeliveryZone, getAvailability } from "@/server/services/scheduling-service";
import { getBusinessInfo } from "@/server/services/settings-service";

/** Cotiza el carrito con precios y disponibilidad del servidor (no persiste nada). */
export const POST = publicMutation(async (request): Promise<CartQuote> => {
  const input = cartSchema.parse(await readJson(request));
  const [cart, info] = await Promise.all([priceCart(input.lines), getBusinessInfo()]);
  const zone = input.postalCode ? await findDeliveryZone(input.postalCode) : null;
  const valid = cart.lines.filter((l) => !l.issue);
  const totals = orderTotals(valid.length ? valid.map((l) => ({ unitPrice: l.unitPrice, quantity: l.quantity })) : [], zone?.fee ?? 0, 0, info.depositPercent);
  return {
    lines: cart.lines.map((l) => ({ productId: l.productId, variantId: l.variantId, optionIds: l.optionIds, quantity: l.quantity, slug: l.slug, productName: l.productName, variantName: l.variantName, optionNames: l.optionNames, unitPrice: l.unitPrice.toFixed(2), lineTotal: l.lineTotal.toFixed(2), issue: l.issue })),
    subtotal: totals.subtotal.toFixed(2),
    deliveryFee: zone ? zone.fee.toFixed(2) : null,
    deliveryZone: zone?.name ?? null,
    deliveryAvailable: input.postalCode ? zone !== null : null,
    total: totals.total.toFixed(2),
    deposit: totals.deposit.toFixed(2),
    depositPercent: info.depositPercent,
    hasIssues: cart.hasIssues,
    availability: valid.length ? await getAvailability(cart.prepHours, cart.productionUnits) : [],
  };
});
