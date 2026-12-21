import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { RateLimitError, UnauthorizedError } from "@/lib/errors";
import { db } from "@/server/db/client";
import { hasPermission } from "@/server/security/authorize";
import { loginRateLimiter } from "@/server/security/rate-limit";
import { invalidateAllUserSessions, validateSessionToken } from "@/server/security/session";
import { sha256 } from "@/server/security/tokens";
import { login } from "@/server/services/auth-service";
import { createUser, resetDatabase, seedRbac } from "./helpers";

const PASSWORD = "Contrasena-Prueba-2026";
const meta = { ipAddress: "10.0.0.1", userAgent: "vitest" };

describe("autenticación y sesiones", () => {
  beforeAll(async () => {
    await resetDatabase();
    await seedRbac();
    await createUser("admin@prueba.test", PASSWORD, "admin");
    await createUser("reparto@prueba.test", PASSWORD, "delivery");
    await createUser("inactivo@prueba.test", PASSWORD, "admin", false);
  });
  beforeEach(async () => {
    for (const email of ["admin@prueba.test", "reparto@prueba.test", "inactivo@prueba.test", "nadie@prueba.test"]) await loginRateLimiter.reset(`login:${meta.ipAddress}:${email}`);
  });
  afterAll(async () => {
    await db.$disconnect();
  });

  it("inicia sesión, guarda solo el hash del token y registra auditoría", async () => {
    const { token } = await login({ email: "admin@prueba.test", password: PASSWORD }, meta);
    expect(await db.session.count({ where: { tokenHash: token } })).toBe(0);
    expect(await db.session.count({ where: { tokenHash: sha256(token) } })).toBe(1);
    expect(await db.auditLog.count({ where: { action: "auth.login" } })).toBeGreaterThan(0);
    const session = await validateSessionToken(token);
    expect(session?.user.email).toBe("admin@prueba.test");
    expect(session?.user.roles).toEqual(["admin"]);
  });

  it("rechaza credenciales inválidas con mensaje genérico", async () => {
    await expect(login({ email: "admin@prueba.test", password: "incorrecta" }, meta)).rejects.toThrow(new UnauthorizedError("Correo o contraseña incorrectos"));
    await expect(login({ email: "nadie@prueba.test", password: PASSWORD }, meta)).rejects.toThrow(new UnauthorizedError("Correo o contraseña incorrectos"));
  });

  it("impide el acceso de usuarios desactivados", async () => {
    await expect(login({ email: "inactivo@prueba.test", password: PASSWORD }, meta)).rejects.toThrow(UnauthorizedError);
  });

  it("limita los intentos fallidos (5 por 15 minutos)", async () => {
    for (let i = 0; i < 5; i++) await expect(login({ email: "admin@prueba.test", password: "mala" }, meta)).rejects.toThrow(UnauthorizedError);
    await expect(login({ email: "admin@prueba.test", password: PASSWORD }, meta)).rejects.toThrow(RateLimitError);
  });

  it("rechaza tokens vencidos o revocados", async () => {
    const { token } = await login({ email: "admin@prueba.test", password: PASSWORD }, meta);
    await db.session.update({ where: { tokenHash: sha256(token) }, data: { expiresAt: new Date(Date.now() - 1000) } });
    expect(await validateSessionToken(token)).toBeNull();
    expect(await db.session.count({ where: { tokenHash: sha256(token) } })).toBe(0);

    const second = await login({ email: "admin@prueba.test", password: PASSWORD }, meta);
    const user = await db.user.findUniqueOrThrow({ where: { email: "admin@prueba.test" } });
    await invalidateAllUserSessions(user.id);
    expect(await validateSessionToken(second.token)).toBeNull();
    expect(await validateSessionToken("token-inexistente")).toBeNull();
  });

  it("invalida la sesión si el usuario se desactiva después de iniciar sesión", async () => {
    const { token } = await login({ email: "reparto@prueba.test", password: PASSWORD }, meta);
    await db.user.update({ where: { email: "reparto@prueba.test" }, data: { isActive: false } });
    expect(await validateSessionToken(token)).toBeNull();
    await db.user.update({ where: { email: "reparto@prueba.test" }, data: { isActive: true } });
  });

  it("aplica permisos por rol cargados desde la base de datos (mínimo privilegio)", async () => {
    const admin = await validateSessionToken((await login({ email: "admin@prueba.test", password: PASSWORD }, meta)).token);
    const courier = await validateSessionToken((await login({ email: "reparto@prueba.test", password: PASSWORD }, meta)).token);
    expect(admin && hasPermission(admin.user, "settings:update")).toBe(true);
    expect(courier && hasPermission(courier.user, "deliveries:update")).toBe(true);
    expect(courier && hasPermission(courier.user, "orders:view_costs")).toBe(false);
    expect(courier && hasPermission(courier.user, "settings:read")).toBe(false);
  });
});
