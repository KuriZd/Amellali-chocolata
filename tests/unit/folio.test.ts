import { describe, expect, it } from "vitest";
import { generateFolio, generateTrackingToken, randomCode } from "@/lib/domain/folio";

describe("folios y tokens", () => {
  it("usa la fecha de la zona horaria del negocio", () => {
    // 02:00 UTC del 1 de enero = 31 de diciembre en Ciudad de México
    const folio = generateFolio("AL", new Date("2027-01-01T02:00:00Z"), "America/Mexico_City");
    expect(folio).toMatch(/^AL-261231-[2-9A-HJ-NP-Z]{4}$/);
  });

  it("no usa caracteres ambiguos", () => {
    const code = randomCode(500);
    expect(code).toHaveLength(500);
    expect(code).not.toMatch(/[01ILO]/);
  });

  it("genera tokens de seguimiento de 256 bits únicos", () => {
    const a = generateTrackingToken();
    expect(a).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(generateTrackingToken()).not.toBe(a);
  });
});
