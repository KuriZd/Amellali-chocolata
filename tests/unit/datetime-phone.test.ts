import { describe, expect, it } from "vitest";
import { addDaysYmd, fromLocalDateTime, toLocalYmd, weekdayOfYmd } from "@/lib/datetime";
import { lastDigits, normalizeMxPhone } from "@/lib/phone";

const TZ = "America/Mexico_City";

describe("fechas en la zona del negocio", () => {
  it("convierte hora local a UTC (UTC−6)", () => {
    expect(fromLocalDateTime("2026-12-24", "16:00", TZ).toISOString()).toBe("2026-12-24T22:00:00.000Z");
  });
  it("obtiene el día local aunque en UTC ya sea el siguiente", () => {
    expect(toLocalYmd(new Date("2027-01-01T03:00:00Z"), TZ)).toBe("2026-12-31");
  });
  it("calcula días de la semana y suma días", () => {
    expect(weekdayOfYmd("2026-12-27")).toBe(0);
    expect(addDaysYmd("2026-12-31", 1)).toBe("2027-01-01");
  });
});

describe("teléfonos", () => {
  it("normaliza formatos mexicanos a E.164", () => {
    expect(normalizeMxPhone("55 1234 5678")).toBe("+525512345678");
    expect(normalizeMxPhone("+52 1 55 1234 5678")).toBe("+525512345678");
    expect(normalizeMxPhone("(55) 1234-5678")).toBe("+525512345678");
    expect(normalizeMxPhone("12345")).toBeNull();
  });
  it("obtiene los últimos dígitos", () => {
    expect(lastDigits("+525512345678")).toBe("5678");
  });
});
