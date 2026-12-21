/** Cliente mínimo para la API propia: interpreta el sobre { success, data | error }. */
export interface ApiErrorBody {
  code: string;
  message: string;
  details?: Record<string, unknown>;
}

export class ApiRequestError extends Error {
  constructor(
    readonly code: string,
    message: string,
    readonly details?: Record<string, unknown>,
  ) {
    super(message);
  }
}

const OFFLINE_MESSAGE = "No hay conexión con el servidor. Revisa tu conexión e intenta de nuevo.";

export async function apiRequest<T>(url: string, init: { method?: "GET" | "POST"; json?: unknown; body?: FormData } = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, {
      method: init.method ?? (init.json !== undefined || init.body ? "POST" : "GET"),
      headers: init.json !== undefined ? { "Content-Type": "application/json" } : undefined,
      body: init.json !== undefined ? JSON.stringify(init.json) : init.body,
    });
  } catch {
    throw new ApiRequestError("NETWORK_ERROR", OFFLINE_MESSAGE);
  }
  const payload = (await res.json().catch(() => null)) as { success: true; data: T } | { success: false; error: ApiErrorBody } | null;
  if (!payload) throw new ApiRequestError("INTERNAL_ERROR", "Ocurrió un error inesperado. Intenta de nuevo.");
  if (!payload.success) throw new ApiRequestError(payload.error.code, payload.error.message, payload.error.details);
  return payload.data;
}

export function errorMessage(error: unknown): string {
  return error instanceof ApiRequestError ? error.message : "Ocurrió un error inesperado. Intenta de nuevo.";
}
