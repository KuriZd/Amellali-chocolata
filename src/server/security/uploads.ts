export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

export type ImageKind = { mime: "image/jpeg" | "image/png" | "image/webp"; ext: "jpg" | "png" | "webp" };

/** Detecta el tipo real por la firma de bytes (no confía en la extensión ni en el MIME declarado). */
export function detectImageKind(bytes: Uint8Array): ImageKind | null {
  const startsWith = (sig: readonly number[], offset = 0) => sig.every((b, i) => bytes[offset + i] === b);
  if (startsWith([0xff, 0xd8, 0xff])) return { mime: "image/jpeg", ext: "jpg" };
  if (startsWith([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return { mime: "image/png", ext: "png" };
  if (startsWith([0x52, 0x49, 0x46, 0x46]) && startsWith([0x57, 0x45, 0x42, 0x50], 8)) return { mime: "image/webp", ext: "webp" };
  return null;
}

export type ImageValidation = { ok: true; kind: ImageKind } | { ok: false; reason: string };

export function validateImageUpload(bytes: Uint8Array, declaredMime: string): ImageValidation {
  if (bytes.byteLength === 0) return { ok: false, reason: "El archivo está vacío" };
  if (bytes.byteLength > MAX_IMAGE_BYTES) return { ok: false, reason: "La imagen supera 5 MB" };
  const kind = detectImageKind(bytes);
  if (!kind) return { ok: false, reason: "Solo se aceptan imágenes JPG, PNG o WebP" };
  if (declaredMime && declaredMime !== kind.mime) return { ok: false, reason: "El tipo del archivo no coincide con su contenido" };
  return { ok: true, kind };
}
