import { describe, expect, it } from "vitest";
import { groupBusinessHours } from "@/features/site/hours";

describe("agrupación de horarios", () => {
  it("agrupa días consecutivos con el mismo horario y marca cerrados", () => {
    const rows = [0, 1, 2, 3, 4, 5, 6].map((weekday) => (weekday === 0 ? { weekday, opensAt: null, closesAt: null, isClosed: true } : weekday === 6 ? { weekday, opensAt: "10:00", closesAt: "15:00", isClosed: false } : { weekday, opensAt: "09:00", closesAt: "19:00", isClosed: false }));
    expect(groupBusinessHours(rows)).toEqual([
      { days: "Lunes a viernes", hours: "09:00–19:00" },
      { days: "Sábado", hours: "10:00–15:00" },
      { days: "Domingo", hours: "Cerrado" },
    ]);
  });
});
