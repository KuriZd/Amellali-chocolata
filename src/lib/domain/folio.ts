import { randomBytes } from "node:crypto";

/** Alfabeto sin caracteres ambiguos (0/O, 1/I/L). */
const ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";

export function randomCode(length: number, bytes: (n: number) => Uint8Array = randomBytes): string {
  // Muestreo por rechazo para evitar sesgo de módulo.
  const limit = 256 - (256 % ALPHABET.length);
  let out = "";
  while (out.length < length) {
    for (const b of bytes(length * 2)) {
      if (b < limit) out += ALPHABET[b % ALPHABET.length];
      if (out.length === length) break;
    }
  }
  return out;
}

/** Folio legible AL-AAMMDD-XXXX. No es secreto: el seguimiento exige además un token o verificación. */
export function generateFolio(prefix: string, date: Date, timeZone: string, bytes?: (n: number) => Uint8Array): string {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone, year: "2-digit", month: "2-digit", day: "2-digit" }).formatToParts(date);
  const get = (type: Intl.DateTimeFormatPartTypes) => parts.find((p) => p.type === type)?.value ?? "";
  return `${prefix}-${get("year")}${get("month")}${get("day")}-${randomCode(4, bytes)}`;
}

/** Token de seguimiento: 32 bytes aleatorios en base64url (256 bits). */
export function generateTrackingToken(): string {
  return randomBytes(32).toString("base64url");
}
