import { dec, roundMoney, sum, type Dec, type DecimalInput } from "./decimal";

export class PricingError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "PricingError";
  }
}

/** Precio unitario = precio base + ajuste de variante + ajustes de opciones elegidas. */
export function unitPrice(basePrice: DecimalInput, variantDelta: DecimalInput, optionDeltas: readonly DecimalInput[] = []): Dec {
  const price = dec(basePrice).plus(dec(variantDelta)).plus(sum(optionDeltas));
  if (price.isNegative()) throw new PricingError("El precio resultante no puede ser negativo");
  return roundMoney(price);
}

export interface PricedLine {
  unitPrice: DecimalInput;
  quantity: number;
}

export interface OrderTotals {
  subtotal: Dec;
  discount: Dec;
  deliveryFee: Dec;
  total: Dec;
  deposit: Dec;
}

/** Totales del pedido; el anticipo es un porcentaje del total redondeado a centavos. */
export function orderTotals(lines: readonly PricedLine[], deliveryFee: DecimalInput, discount: DecimalInput, depositPercent: DecimalInput): OrderTotals {
  for (const l of lines) if (!Number.isInteger(l.quantity) || l.quantity <= 0) throw new PricingError("Las cantidades deben ser enteros positivos");
  const subtotal = roundMoney(sum(lines.map((l) => dec(l.unitPrice).times(l.quantity))));
  const disc = roundMoney(discount);
  if (disc.isNegative() || disc.greaterThan(subtotal)) throw new PricingError("El descuento no es válido");
  const pct = dec(depositPercent);
  if (pct.isNegative() || pct.greaterThan(100)) throw new PricingError("El porcentaje de anticipo no es válido");
  const fee = roundMoney(deliveryFee);
  const total = subtotal.minus(disc).plus(fee);
  return { subtotal, discount: disc, deliveryFee: fee, total, deposit: roundMoney(total.times(pct).dividedBy(100)) };
}
