import "server-only";
import type { NextResponse } from "next/server";
import { getEnv } from "@/config/env";
import { assertSameOrigin } from "@/server/security/csrf";
import { fail, ok, type ApiFailure, type ApiSuccess } from "./respond";
import { getRequestMeta } from "./request-meta";
import type { RequestMeta } from "@/server/services/auth-service";

type Handler<T> = (request: Request, meta: RequestMeta) => Promise<T>;

/** Mutación pública: verifica origen (CSRF), ejecuta y unifica la respuesta y el manejo de errores. */
export function publicMutation<T>(handler: Handler<T>, init?: { status?: number }) {
  return async (request: Request): Promise<NextResponse<ApiSuccess<T> | ApiFailure>> => {
    try {
      assertSameOrigin(request, getEnv().APP_URL);
      return ok(await handler(request, getRequestMeta(request)), init);
    } catch (error) {
      return fail(error);
    }
  };
}

export async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    return null;
  }
}
