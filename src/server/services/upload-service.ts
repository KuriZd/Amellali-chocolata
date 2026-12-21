import "server-only";
import { createHash, randomUUID } from "node:crypto";
import { AppError, ValidationError } from "@/lib/errors";
import { db } from "@/server/db/client";
import { getStorage } from "@/server/integrations/storage/s3-storage";
import { enforceRateLimit, MemoryRateLimiter, type RateLimiter } from "@/server/security/rate-limit";
import { validateImageUpload } from "@/server/security/uploads";

const globalLimiters = globalThis as unknown as { uploadLimiter?: RateLimiter };
const uploadLimiter: RateLimiter = (globalLimiters.uploadLimiter ??= new MemoryRateLimiter(20, 60 * 60 * 1000));

export class StorageNotConfiguredError extends AppError {
  constructor() {
    super("NOT_CONFIGURED", "La carga de imágenes no está disponible por ahora. Describe tu referencia en las instrucciones.", 503);
  }
}

/** Sube una imagen de referencia privada (solo visible para administración). Devuelve el id del archivo. */
export async function uploadReferenceImage(file: File, ipAddress: string | null): Promise<{ id: string; name: string }> {
  const storage = getStorage();
  if (!storage) throw new StorageNotConfiguredError();
  await enforceRateLimit(uploadLimiter, `upload:${ipAddress ?? "desconocida"}`);
  const bytes = new Uint8Array(await file.arrayBuffer());
  const check = validateImageUpload(bytes, file.type);
  if (!check.ok) throw new ValidationError(check.reason);
  const now = new Date();
  const key = `references/${now.getUTCFullYear()}/${String(now.getUTCMonth() + 1).padStart(2, "0")}/${randomUUID()}.${check.kind.ext}`;
  await storage.put({ key, body: bytes, contentType: check.kind.mime, visibility: "PRIVATE" });
  const originalName = file.name.replace(/[^\p{L}\p{N}._ -]/gu, "_").slice(0, 120) || `referencia.${check.kind.ext}`;
  const media = await db.mediaFile.create({ data: { storageKey: key, originalName, mimeType: check.kind.mime, sizeBytes: bytes.byteLength, checksum: createHash("sha256").update(bytes).digest("hex"), visibility: "PRIVATE" } });
  return { id: media.id, name: originalName };
}
