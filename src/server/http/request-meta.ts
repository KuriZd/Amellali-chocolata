import "server-only";
import type { RequestMeta } from "@/server/services/auth-service";

/** IP y agente de usuario. Solo confía en X-Forwarded-For porque la app se publica detrás de un proxy propio. */
export function getRequestMeta(request: Request): RequestMeta {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return { ipAddress: forwarded || request.headers.get("x-real-ip"), userAgent: request.headers.get("user-agent") };
}
