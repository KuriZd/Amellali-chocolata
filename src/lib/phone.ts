/** Normaliza teléfonos mexicanos a E.164 (+52 + 10 dígitos). Devuelve null si no es válido. */
export function normalizeMxPhone(input: string): string | null {
  const digits = input.replace(/\D/g, "");
  const national = digits.length === 12 && digits.startsWith("52") ? digits.slice(2) : digits.length === 13 && digits.startsWith("521") ? digits.slice(3) : digits;
  return /^\d{10}$/.test(national) ? `+52${national}` : null;
}

export function lastDigits(phone: string, count = 4): string {
  return phone.replace(/\D/g, "").slice(-count);
}
