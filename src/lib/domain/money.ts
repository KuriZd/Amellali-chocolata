import { dec, roundMoney, type DecimalInput } from "./decimal";

export interface MoneyFormatOptions {
  locale?: string;
  currency?: string;
}

export function formatMoney(value: DecimalInput, { locale = "es-MX", currency = "MXN" }: MoneyFormatOptions = {}): string {
  const rounded = roundMoney(value).toNumber();
  return new Intl.NumberFormat(locale, { style: "currency", currency, minimumFractionDigits: 2 }).format(rounded);
}

export function toCents(value: DecimalInput): number {
  return roundMoney(value).times(100).toNumber();
}

export function isPositive(value: DecimalInput): boolean {
  return dec(value).greaterThan(0);
}
