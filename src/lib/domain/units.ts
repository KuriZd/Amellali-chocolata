import { dec, type Dec, type DecimalInput } from "./decimal";

export type UnitDimension = "MASS" | "VOLUME" | "COUNT";

export interface UnitDef {
  code: string;
  dimension: UnitDimension;
  /** Cuántas unidades base (g, ml, pz) equivalen a 1 de esta unidad. */
  factorToBase: DecimalInput;
}

/** Conversión validada específica de un ingrediente (p. ej. 1 ml de leche = 1.03 g, 1 paquete = 12 pz). */
export interface IngredientConversion {
  fromUnit: string;
  toUnit: string;
  factor: DecimalInput;
}

export class UnitConversionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "UnitConversionError";
  }
}

export const STANDARD_UNITS: readonly UnitDef[] = [
  { code: "g", dimension: "MASS", factorToBase: 1 },
  { code: "kg", dimension: "MASS", factorToBase: 1000 },
  { code: "ml", dimension: "VOLUME", factorToBase: 1 },
  { code: "l", dimension: "VOLUME", factorToBase: 1000 },
  { code: "pz", dimension: "COUNT", factorToBase: 1 },
  { code: "doc", dimension: "COUNT", factorToBase: 12 },
];

function findUnit(units: readonly UnitDef[], code: string): UnitDef | undefined {
  return units.find((u) => u.code === code);
}

/**
 * Convierte una cantidad entre unidades.
 * - Misma dimensión: usa factores estándar.
 * - Distinta dimensión o unidades no estándar (paquete, caja): exige una equivalencia específica del ingrediente.
 * Nunca convierte masa↔volumen sin equivalencia validada.
 */
export function convertQuantity(
  quantity: DecimalInput,
  fromCode: string,
  toCode: string,
  options: { units?: readonly UnitDef[]; ingredientConversions?: readonly IngredientConversion[] } = {},
): Dec {
  const qty = dec(quantity);
  if (fromCode === toCode) return qty;
  const units = options.units ?? STANDARD_UNITS;
  const direct = (options.ingredientConversions ?? []).find((c) => c.fromUnit === fromCode && c.toUnit === toCode);
  if (direct) return qty.times(dec(direct.factor));
  const inverse = (options.ingredientConversions ?? []).find((c) => c.fromUnit === toCode && c.toUnit === fromCode);
  if (inverse) {
    const factor = dec(inverse.factor);
    if (factor.isZero()) throw new UnitConversionError(`Equivalencia inválida ${toCode}→${fromCode}`);
    return qty.dividedBy(factor);
  }
  const from = findUnit(units, fromCode);
  const to = findUnit(units, toCode);
  if (!from || !to) throw new UnitConversionError(`No hay equivalencia registrada entre ${fromCode} y ${toCode}`);
  if (from.dimension !== to.dimension) {
    throw new UnitConversionError(`No se convierte ${from.dimension} a ${to.dimension} sin una equivalencia validada para el ingrediente`);
  }
  return qty.times(dec(from.factorToBase)).dividedBy(dec(to.factorToBase));
}

/** Costo por unidad base a partir de una compra: 5 kg por $125 → $0.025/g. */
export function unitCostFromPurchase(totalPrice: DecimalInput, quantity: DecimalInput, unitCode: string, baseUnitCode: string, units?: readonly UnitDef[]): Dec {
  const baseQty = convertQuantity(quantity, unitCode, baseUnitCode, { units });
  if (baseQty.lessThanOrEqualTo(0)) throw new UnitConversionError("La cantidad comprada debe ser mayor que cero");
  return dec(totalPrice).dividedBy(baseQty);
}
