import "server-only";
import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { AppError, RateLimitError } from "@/lib/errors";

export interface ApiSuccess<T> {
  success: true;
  data: T;
  meta?: { total: number; page: number; limit: number };
}

export interface ApiFailure {
  success: false;
  error: { code: string; message: string; details?: Readonly<Record<string, unknown>> };
}

export function ok<T>(data: T, init?: ResponseInit & { meta?: ApiSuccess<T>["meta"] }): NextResponse<ApiSuccess<T>> {
  const body: ApiSuccess<T> = init?.meta ? { success: true, data, meta: init.meta } : { success: true, data };
  return NextResponse.json(body, init);
}

/** Manejo centralizado: nunca expone trazas ni mensajes internos. */
export function fail(error: unknown): NextResponse<ApiFailure> {
  if (error instanceof ZodError) {
    const fields = Object.fromEntries(error.issues.map((i) => [i.path.join("."), i.message]));
    return NextResponse.json({ success: false, error: { code: "VALIDATION_ERROR", message: "Los datos enviados no son válidos", details: { fields } } }, { status: 422 });
  }
  if (error instanceof AppError) {
    const headers = error instanceof RateLimitError ? { "Retry-After": String(error.retryAfterSeconds) } : undefined;
    return NextResponse.json({ success: false, error: { code: error.code, message: error.message, details: error.details } }, { status: error.status, headers });
  }
  console.error("[api] error no controlado", error instanceof Error ? error.name : typeof error);
  return NextResponse.json({ success: false, error: { code: "INTERNAL_ERROR", message: "Ocurrió un error inesperado. Intenta de nuevo." } }, { status: 500 });
}
