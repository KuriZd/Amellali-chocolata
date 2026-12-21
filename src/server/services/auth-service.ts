import "server-only";
import type { LoginInput } from "@/features/auth/schemas";
import { UnauthorizedError } from "@/lib/errors";
import { db } from "@/server/db/client";
import { getDummyHash, verifyPassword } from "@/server/security/password";
import { enforceRateLimit, loginRateLimiter } from "@/server/security/rate-limit";
import { createSession, invalidateSession } from "@/server/security/session";
import { recordAudit } from "./audit";

export interface RequestMeta {
  ipAddress: string | null;
  userAgent: string | null;
}

const INVALID_CREDENTIALS = "Correo o contraseña incorrectos";

/** Autentica con mensaje genérico y tiempo constante aproximado para no revelar qué usuarios existen. */
export async function login(input: LoginInput, meta: RequestMeta): Promise<{ token: string; expiresAt: Date }> {
  await enforceRateLimit(loginRateLimiter, `login:${meta.ipAddress ?? "desconocida"}:${input.email}`);
  const user = await db.user.findUnique({ where: { email: input.email } });
  const valid = await verifyPassword(user?.passwordHash ?? (await getDummyHash()), input.password);
  if (!user || !valid || !user.isActive) {
    await recordAudit({ userId: user?.id, action: "auth.login_failed", entityType: "user", entityId: user?.id, after: { email: input.email }, ...meta });
    throw new UnauthorizedError(INVALID_CREDENTIALS);
  }
  const session = await createSession(user.id, meta);
  await db.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
  await loginRateLimiter.reset(`login:${meta.ipAddress ?? "desconocida"}:${input.email}`);
  await recordAudit({ userId: user.id, action: "auth.login", entityType: "user", entityId: user.id, ...meta });
  return session;
}

export async function logout(sessionId: string, userId: string, meta: RequestMeta): Promise<void> {
  await invalidateSession(sessionId);
  await recordAudit({ userId, action: "auth.logout", entityType: "user", entityId: userId, ...meta });
}
