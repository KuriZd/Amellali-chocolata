import Decimal from "decimal.js";

/** Precisión alta para cálculos intermedios; el redondeo ocurre solo al presentar. */
const D = Decimal.clone({ precision: 34, rounding: Decimal.ROUND_HALF_UP });

export type DecimalInput = Decimal.Value | { toString(): string };
export type Dec = InstanceType<typeof D>;

export function dec(value: DecimalInput): Dec {
  if (value instanceof D) return value;
  return new D(typeof value === "object" ? value.toString() : value);
}

export function sum(values: readonly DecimalInput[]): Dec {
  return values.reduce<Dec>((acc, v) => acc.plus(dec(v)), dec(0));
}

/** Redondeo monetario half-up a 2 decimales. */
export function roundMoney(value: DecimalInput): Dec {
  return dec(value).toDecimalPlaces(2, D.ROUND_HALF_UP);
}

export { D as DecimalCtor };
