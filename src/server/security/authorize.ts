import "server-only";
import { redirect } from "next/navigation";
import type { PermissionKey } from "@/config/permissions";
import { ForbiddenError, UnauthorizedError } from "@/lib/errors";
import { getCurrentSession, type ActiveSession, type SessionUser } from "./session";

export function hasPermission(user: Pick<SessionUser, "permissions">, permission: PermissionKey): boolean {
  return user.permissions.has(permission);
}

/** Para Route Handlers: lanza 401/403. */
export async function requireApiPermission(permission: PermissionKey): Promise<ActiveSession> {
  const session = await getCurrentSession();
  if (!session) throw new UnauthorizedError();
  if (!hasPermission(session.user, permission)) throw new ForbiddenError();
  return session;
}

/** Para páginas del panel: redirige al login o a la vista de acceso denegado. */
export async function requirePagePermission(permission?: PermissionKey): Promise<ActiveSession> {
  const session = await getCurrentSession();
  if (!session) redirect("/login");
  if (permission && !hasPermission(session.user, permission)) redirect("/admin/acceso-denegado");
  return session;
}
