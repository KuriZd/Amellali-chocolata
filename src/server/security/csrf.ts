import { ForbiddenError } from "@/lib/errors";

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

/**
 * Defensa CSRF para Route Handlers mutantes (ver docs/DECISIONS.md D-005):
 * exige que Origin (o Sec-Fetch-Site) indique el mismo origen que APP_URL.
 */
export function assertSameOrigin(request: Request, appUrl: string): void {
  if (SAFE_METHODS.has(request.method)) return;
  const expected = new URL(appUrl).origin;
  const origin = request.headers.get("origin");
  if (origin) {
    if (origin !== expected) throw new ForbiddenError("Origen de la solicitud no permitido");
    return;
  }
  const fetchSite = request.headers.get("sec-fetch-site");
  if (fetchSite === "same-origin") return;
  throw new ForbiddenError("Origen de la solicitud no permitido");
}
