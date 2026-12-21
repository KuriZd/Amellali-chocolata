import { dec, sum, type Dec, type DecimalInput } from "./decimal";

export class CostingError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "CostingError";
  }
}

export function ingredientCost(quantity: DecimalInput, unitCost: DecimalInput): Dec {
  const qty = dec(quantity);
  if (qty.isNegative()) throw new CostingError("La cantidad utilizada no puede ser negativa");
  return qty.times(dec(unitCost));
}

export function laborCost(hours: DecimalInput, costPerHour: DecimalInput): Dec {
  const h = dec(hours);
  if (h.isNegative()) throw new CostingError("Las horas trabajadas no pueden ser negativas");
  return h.times(dec(costPerHour));
}

export interface CostBreakdown {
  ingredients: DecimalInput;
  packaging: DecimalInput;
  labor: DecimalInput;
  utilities: DecimalInput;
  waste: DecimalInput;
  overhead: DecimalInput;
  customization: DecimalInput;
}

export function totalCost(b: CostBreakdown): Dec {
  return sum([b.ingredients, b.packaging, b.labor, b.utilities, b.waste, b.overhead, b.customization]);
}

/**
 * Merma aplicada una sola vez: porcentaje de la receta si existe; si no, el global.
 * Se calcula sobre ingredientes + empaque.
 */
export function wasteCost(materials: DecimalInput, recipeWastePercent: DecimalInput | null | undefined, globalWastePercent: DecimalInput): Dec {
  const pct = dec(recipeWastePercent ?? globalWastePercent);
  assertPercent(pct, "merma", { allowHundred: false });
  return dec(materials).times(pct).dividedBy(100);
}

export function profit(salePrice: DecimalInput, cost: DecimalInput): Dec {
  return dec(salePrice).minus(dec(cost));
}

/** Margen sobre ventas en porcentaje. */
export function marginOnSales(salePrice: DecimalInput, cost: DecimalInput): Dec {
  const price = dec(salePrice);
  if (price.lessThanOrEqualTo(0)) throw new CostingError("El precio de venta debe ser mayor que cero para calcular el margen");
  return profit(price, cost).dividedBy(price).times(100);
}

/** Recargo sobre costo en porcentaje. */
export function markupOnCost(salePrice: DecimalInput, cost: DecimalInput): Dec {
  const c = dec(cost);
  if (c.lessThanOrEqualTo(0)) throw new CostingError("El costo total debe ser mayor que cero para calcular el recargo");
  return profit(salePrice, c).dividedBy(c).times(100);
}

/** Precio sugerido = costo / (1 − margen objetivo). */
export function suggestedPrice(cost: DecimalInput, targetMarginPercent: DecimalInput): Dec {
  const pct = dec(targetMarginPercent);
  assertPercent(pct, "margen objetivo", { allowHundred: false });
  return dec(cost).dividedBy(dec(1).minus(pct.dividedBy(100)));
}

export function costPerServing(cost: DecimalInput, servings: DecimalInput): Dec {
  const s = dec(servings);
  if (s.lessThanOrEqualTo(0)) throw new CostingError("El número de porciones debe ser mayor que cero");
  return dec(cost).dividedBy(s);
}

/** Costo promedio ponderado tras una recepción de compra. */
export function weightedAverageCost(previousStock: DecimalInput, previousAverage: DecimalInput, receivedQty: DecimalInput, purchaseCost: DecimalInput): Dec {
  const prevQty = dec(previousStock);
  const recQty = dec(receivedQty);
  if (recQty.lessThanOrEqualTo(0)) throw new CostingError("La cantidad recibida debe ser mayor que cero");
  if (prevQty.isNegative()) throw new CostingError("La existencia anterior no puede ser negativa");
  const totalQty = prevQty.plus(recQty);
  return prevQty.times(dec(previousAverage)).plus(recQty.times(dec(purchaseCost))).dividedBy(totalQty);
}

function assertPercent(pct: Dec, label: string, { allowHundred }: { allowHundred: boolean }): void {
  const upperOk = allowHundred ? pct.lessThanOrEqualTo(100) : pct.lessThan(100);
  if (pct.isNegative() || !upperOk) throw new CostingError(`El porcentaje de ${label} está fuera de rango`);
}
