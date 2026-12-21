import { describe, expect, it } from "vitest";
import { ALL_PERMISSIONS, ROLE_DEFINITIONS } from "@/config/permissions";
import { ForbiddenError } from "@/lib/errors";
import { assertSameOrigin } from "@/server/security/csrf";
import { MemoryRateLimiter } from "@/server/security/rate-limit";

const APP = "https://atelier.ejemplo.test";
const req = (method: string, headers: Record<string, string> = {}) => new Request(`${APP}/api/x`, { method, headers });

describe("CSRF por origen", () => {
  it("permite métodos seguros y el mismo origen", () => {
    expect(() => assertSameOrigin(req("GET"), APP)).not.toThrow();
    expect(() => assertSameOrigin(req("POST", { origin: APP }), APP)).not.toThrow();
    expect(() => assertSameOrigin(req("POST", { "sec-fetch-site": "same-origin" }), APP)).not.toThrow();
  });

  it("rechaza otros orígenes o peticiones sin evidencia de origen", () => {
    expect(() => assertSameOrigin(req("POST", { origin: "https://malicioso.test" }), APP)).toThrow(ForbiddenError);
    expect(() => assertSameOrigin(req("DELETE"), APP)).toThrow(ForbiddenError);
    expect(() => assertSameOrigin(req("POST", { "sec-fetch-site": "cross-site" }), APP)).toThrow(ForbiddenError);
  });
});

describe("rate limiting en memoria", () => {
  it("bloquea al superar el límite y se reinicia con la ventana", async () => {
    let now = 0;
    const limiter = new MemoryRateLimiter(2, 1000, () => now);
    expect((await limiter.consume("k")).allowed).toBe(true);
    expect((await limiter.consume("k")).allowed).toBe(true);
    const blocked = await limiter.consume("k");
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBe(1);
    now = 1001;
    expect((await limiter.consume("k")).allowed).toBe(true);
  });
});

describe("catálogo RBAC", () => {
  it("todos los permisos de los roles existen en el catálogo", () => {
    for (const def of Object.values(ROLE_DEFINITIONS)) for (const p of def.permissions) expect(ALL_PERMISSIONS).toContain(p);
  });

  it("aplica mínimo privilegio a roles operativos", () => {
    const delivery = new Set(ROLE_DEFINITIONS.delivery.permissions);
    expect([...delivery].every((p) => p.startsWith("deliveries:"))).toBe(true);
    const cs = new Set(ROLE_DEFINITIONS.customer_service.permissions);
    expect(cs.has("orders:view_costs")).toBe(false);
    expect(cs.has("settings:update")).toBe(false);
    const production = new Set(ROLE_DEFINITIONS.production.permissions);
    expect(production.has("inventory:adjust")).toBe(false);
    expect(ROLE_DEFINITIONS.warehouse.permissions).toContain("inventory:adjust");
    expect(ROLE_DEFINITIONS.admin.permissions).toEqual(ALL_PERMISSIONS);
  });
});
