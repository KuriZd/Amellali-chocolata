import { describe, expect, it } from "vitest";
import { roundMoney } from "@/lib/domain/decimal";
import {
  CostingError,
  costPerServing,
  ingredientCost,
  laborCost,
  marginOnSales,
  markupOnCost,
  profit,
  suggestedPrice,
  totalCost,
  wasteCost,
  weightedAverageCost,
} from "@/lib/domain/costing";

describe("fórmulas de costos (MASTER_PROMPT §11)", () => {
  const breakdown = { ingredients: 180, packaging: 25, labor: 127.5, utilities: 18, waste: 10.25, overhead: 30, customization: 0 };

  it("suma el costo total con todos los componentes", () => {
    expect(totalCost(breakdown).toString()).toBe("390.75");
  });

  it("calcula ingrediente y mano de obra", () => {
    expect(ingredientCost(300, "0.025").toString()).toBe("7.5");
    expect(laborCost(1.5, 85).toString()).toBe("127.5");
    expect(() => laborCost(-1, 85)).toThrow(CostingError);
  });

  it("calcula utilidad, margen sobre ventas y recargo sobre costo", () => {
    expect(profit(1000, 400).toString()).toBe("600");
    expect(marginOnSales(1000, 400).toString()).toBe("60");
    expect(markupOnCost(1000, 400).toString()).toBe("150");
  });

  it("valida denominadores", () => {
    expect(() => marginOnSales(0, 10)).toThrow(CostingError);
    expect(() => markupOnCost(100, 0)).toThrow(CostingError);
    expect(() => costPerServing(100, 0)).toThrow(CostingError);
  });

  it("calcula precio sugerido y costo por porción", () => {
    expect(suggestedPrice(400, 60).toString()).toBe("1000");
    expect(roundMoney(costPerServing(390.75, 12)).toFixed(2)).toBe("32.56");
    expect(() => suggestedPrice(400, 100)).toThrow(CostingError);
    expect(() => suggestedPrice(400, -5)).toThrow(CostingError);
  });

  it("aplica la merma una sola vez: la de la receta tiene prioridad sobre la global", () => {
    expect(wasteCost(200, 3, 5).toString()).toBe("6");
    expect(wasteCost(200, null, 5).toString()).toBe("10");
  });
});

describe("costo promedio ponderado (MASTER_PROMPT §9.6)", () => {
  it("pondera existencias anteriores y recibidas", () => {
    // 2000 g a $0.025 + 5000 g a $0.03 → (50 + 150) / 7000
    expect(weightedAverageCost(2000, "0.025", 5000, "0.03").toFixed(6)).toBe("0.028571");
  });

  it("sin existencias previas usa el costo de compra", () => {
    expect(weightedAverageCost(0, 0, 1000, "0.04").toString()).toBe("0.04");
  });

  it("rechaza recepciones no positivas", () => {
    expect(() => weightedAverageCost(100, 1, 0, 1)).toThrow(CostingError);
  });
});
