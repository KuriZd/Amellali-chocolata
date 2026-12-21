import "server-only";
import { cookies } from "next/headers";
import { cache } from "react";
import { getEnv, isProduction } from "@/config/env";
import type { PermissionKey, RoleKey } from "@/config/permissions";
import { db } from "@/server/db/client";
import { generateSecureToken, sha256 } from "./tokens";

export const SESSION_COOKIE = "al_session";
/** Renueva la expiración cuando queda menos de la mitad del tiempo de vida. */
const RENEW_THRESHOLD = 0.5;

export interface SessionUser {
  id: string;
  email: string;
  name: string;
  roles: readonly RoleKey[];
  permissions: ReadonlySet<PermissionKey>;
}

export interface ActiveSession {
  id: string;
  expiresAt: Date;
  user: SessionUser;
}

function ttlMs(): number {
  return getEnv().SESSION_TTL_HOURS * 60 * 60 * 1000;
}

export async function createSession(userId: string, meta: { ipAddress?: string | null; userAgent?: string | null }): Promise<{ token: string; expiresAt: Date }> {
  const token = generateSecureToken();
  const expiresAt = new Date(Date.now() + ttlMs());
  await db.session.create({
    data: { tokenHash: sha256(token), userId, expiresAt, ipAddress: meta.ipAddress ?? null, userAgent: meta.userAgent?.slice(0, 255) ?? null },
  });
  return { token, expiresAt };
}

/** Valida un token: inexistente, vencido o de usuario inactivo → null. Aplica expiración deslizante. */
export async function validateSessionToken(token: string): Promise<ActiveSession | null> {
  const session = await db.session.findUnique({
    where: { tokenHash: sha256(token) },
    include: { user: { include: { roles: { include: { role: { include: { permissions: { include: { permission: true } } } } } } } } },
  });
  if (!session) return null;
  const now = Date.now();
  if (session.expiresAt.getTime() <= now || !session.user.isActive) {
    await db.session.deleteMany({ where: { id: session.id } });
    return null;
  }
  let expiresAt = session.expiresAt;
  if (expiresAt.getTime() - now < ttlMs() * RENEW_THRESHOLD) {
    expiresAt = new Date(now + ttlMs());
    await db.session.update({ where: { id: session.id }, data: { expiresAt, lastActiveAt: new Date(now) } });
  }
  const roles = session.user.roles.map((ur) => ur.role.key as RoleKey);
  const permissions = new Set(session.user.roles.flatMap((ur) => ur.role.permissions.map((rp) => rp.permission.key as PermissionKey)));
  return { id: session.id, expiresAt, user: { id: session.user.id, email: session.user.email, name: session.user.name, roles, permissions } };
}

export async function invalidateSession(sessionId: string): Promise<void> {
  await db.session.deleteMany({ where: { id: sessionId } });
}

export async function invalidateAllUserSessions(userId: string): Promise<void> {
  await db.session.deleteMany({ where: { userId } });
}

export async function setSessionCookie(token: string, expiresAt: Date): Promise<void> {
  const store = await cookies();
  store.set(SESSION_COOKIE, token, { httpOnly: true, secure: isProduction(), sameSite: "lax", path: "/", expires: expiresAt });
}

export async function clearSessionCookie(): Promise<void> {
  const store = await cookies();
  store.set(SESSION_COOKIE, "", { httpOnly: true, secure: isProduction(), sameSite: "lax", path: "/", maxAge: 0 });
}

/** Sesión de la petición actual (memorizada por render). */
export const getCurrentSession = cache(async (): Promise<ActiveSession | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return validateSessionToken(token);
});
