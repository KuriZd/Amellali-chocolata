import { describe, expect, it } from "vitest";
import { canTransition, isFinalStatus, ORDER_STATUSES, ORDER_TRANSITIONS } from "@/lib/domain/order-status";

describe("transiciones de pedidos", () => {
  it("permite el flujo feliz completo", () => {
    const path = ["RECEIVED", "PENDING_CONFIRMATION", "CONFIRMED", "IN_PREPARATION", "READY", "OUT_FOR_DELIVERY", "DELIVERED"] as const;
    for (let i = 0; i < path.length - 1; i++) expect(canTransition(path[i]!, path[i + 1]!)).toBe(true);
  });

  it("impide saltos y regresiones no permitidas", () => {
    expect(canTransition("RECEIVED", "DELIVERED")).toBe(false);
    expect(canTransition("IN_PREPARATION", "CONFIRMED")).toBe(false);
    expect(canTransition("OUT_FOR_DELIVERY", "CANCELLED")).toBe(false);
  });

  it("entregado y cancelado son estados finales", () => {
    expect(isFinalStatus("DELIVERED")).toBe(true);
    expect(isFinalStatus("CANCELLED")).toBe(true);
    expect(ORDER_TRANSITIONS.CANCELLED).toHaveLength(0);
  });

  it("todas las transiciones apuntan a estados válidos", () => {
    for (const targets of Object.values(ORDER_TRANSITIONS)) for (const t of targets) expect(ORDER_STATUSES).toContain(t);
  });
});
