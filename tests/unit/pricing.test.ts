import { describe, expect, it } from "vitest";
import { orderTotals, PricingError, unitPrice } from "@/lib/domain/pricing";

describe("precio unitario", () => {
  it("suma variante y opciones", () => {
    expect(unitPrice(780, 280, [120, 60]).toFixed(2)).toBe("1240.00");
    expect(unitPrice("99.995", 0).toFixed(2)).toBe("100.00");
  });
  it("rechaza precios negativos", () => {
    expect(() => unitPrice(100, -200)).toThrow(PricingError);
  });
});

describe("totales del pedido", () => {
  it("calcula subtotal, envío, total y anticipo", () => {
    const t = orderTotals([{ unitPrice: 780, quantity: 1 }, { unitPrice: "270.50", quantity: 2 }], 90, 0, 50);
    expect(t.subtotal.toFixed(2)).toBe("1321.00");
    expect(t.total.toFixed(2)).toBe("1411.00");
    expect(t.deposit.toFixed(2)).toBe("705.50");
  });
  it("valida cantidades, descuentos y porcentaje", () => {
    expect(() => orderTotals([{ unitPrice: 10, quantity: 0 }], 0, 0, 50)).toThrow(PricingError);
    expect(() => orderTotals([{ unitPrice: 10, quantity: 1.5 }], 0, 0, 50)).toThrow(PricingError);
    expect(() => orderTotals([{ unitPrice: 10, quantity: 1 }], 0, 11, 50)).toThrow(PricingError);
    expect(() => orderTotals([{ unitPrice: 10, quantity: 1 }], 0, 0, 101)).toThrow(PricingError);
  });
});

import { catalogQuery, parseCatalogFilters } from "@/features/catalog/schemas";

describe("filtros del catálogo", () => {
  it("ignora valores vacíos o inválidos en lugar de fallar", () => {
    const f = parseCatalogFilters({ q: "", min: "", max: "abc", orden: "raro", pagina: "-3", disponible: "si" });
    expect(f).toEqual({ q: undefined, categoria: undefined, sabor: undefined, min: undefined, max: undefined, disponible: undefined, temporada: undefined, orden: "destacados", pagina: 1 });
  });

  it("serializa solo lo que difiere del valor por defecto", () => {
    expect(catalogQuery({ q: "limón", orden: "destacados", pagina: 2, max: 500 })).toBe("?q=lim%C3%B3n&pagina=2&max=500");
    expect(catalogQuery({ orden: "destacados", pagina: 1 })).toBe("");
  });
});
