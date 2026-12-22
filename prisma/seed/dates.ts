const TIME_ZONE = "America/Mexico_City";
const DAY_MS = 86_400_000;

/** Medianoche de hoy en Ciudad de México (UTC−6, sin horario de verano desde 2022). */
export function todayAnchor(now = new Date()): Date {
  const ymd = new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
  return new Date(`${ymd}T06:00:00.000Z`);
}

export function addDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * DAY_MS);
}

export function atHour(date: Date, hour: number, minute = 0): Date {
  return new Date(date.getTime() + (hour * 60 + minute) * 60_000);
}

/** Fecha calendario (columna DATE) para el día local correspondiente. */
export function toDateOnly(date: Date): Date {
  const ymd = new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit" }).format(date);
  return new Date(`${ymd}T00:00:00.000Z`);
}

export function yymmdd(date: Date): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE, year: "2-digit", month: "2-digit", day: "2-digit" }).format(date).replaceAll("-", "");
}
