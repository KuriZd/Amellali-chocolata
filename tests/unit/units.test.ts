import { describe, expect, it } from "vitest";
import { roundMoney } from "@/lib/domain/decimal";
import { convertQuantity, unitCostFromPurchase, UnitConversionError } from "@/lib/domain/units";

describe("convertQuantity", () => {
  it("convierte dentro de la misma dimensión", () => {
    expect(convertQuantity(2.5, "kg", "g").toString()).toBe("2500");
    expect(convertQuantity(750, "ml", "l").toString()).toBe("0.75");
    expect(convertQuantity(3, "doc", "pz").toString()).toBe("36");
  });

  it("rechaza convertir masa a volumen sin equivalencia del ingrediente", () => {
    expect(() => convertQuantity(100, "g", "ml")).toThrow(UnitConversionError);
  });

  it("usa la equivalencia validada del ingrediente en ambos sentidos", () => {
    const ingredientConversions = [{ fromUnit: "ml", toUnit: "g", factor: "1.03" }];
    expect(convertQuantity(1000, "ml", "g", { ingredientConversions }).toString()).toBe("1030");
    expect(convertQuantity(1030, "g", "ml", { ingredientConversions }).toString()).toBe("1000");
  });

  it("exige equivalencia para paquetes y cajas", () => {
    expect(() => convertQuantity(1, "caja", "pz")).toThrow(UnitConversionError);
    expect(convertQuantity(2, "caja", "pz", { ingredientConversions: [{ fromUnit: "caja", toUnit: "pz", factor: 25 }] }).toString()).toBe("50");
  });
});

describe("unitCostFromPurchase — ejemplo de MASTER_PROMPT §9.2", () => {
  it("5 kg por $125 → $25/kg, $0.025/g y 300 g = $7.50", () => {
    const perGram = unitCostFromPurchase(125, 5, "kg", "g");
    expect(perGram.toString()).toBe("0.025");
    expect(perGram.times(1000).toString()).toBe("25");
    expect(roundMoney(perGram.times(300)).toFixed(2)).toBe("7.50");
  });

  it("rechaza cantidades no positivas", () => {
    expect(() => unitCostFromPurchase(10, 0, "kg", "g")).toThrow(UnitConversionError);
  });
});
