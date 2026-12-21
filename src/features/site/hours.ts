export const WEEKDAY_NAMES = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"] as const;

export interface HourRow {
  weekday: number;
  opensAt: string | null;
  closesAt: string | null;
  isClosed: boolean;
}

export interface HourGroup {
  days: string;
  hours: string;
}

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Agrupa días consecutivos con el mismo horario, empezando en lunes: "Lunes a viernes · 09:00–19:00". */
export function groupBusinessHours(rows: readonly HourRow[]): HourGroup[] {
  const ordered = [1, 2, 3, 4, 5, 6, 0].map((d) => rows.find((r) => r.weekday === d)).filter((r): r is HourRow => Boolean(r));
  const label = (r: HourRow) => (r.isClosed || !r.opensAt || !r.closesAt ? "Cerrado" : `${r.opensAt}–${r.closesAt}`);
  const groups: { first: number; last: number; hours: string }[] = [];
  for (const r of ordered) {
    const prev = groups.at(-1);
    if (prev && prev.hours === label(r)) prev.last = r.weekday;
    else groups.push({ first: r.weekday, last: r.weekday, hours: label(r) });
  }
  return groups.map((g) => ({
    days: g.first === g.last ? capitalize(WEEKDAY_NAMES[g.first]!) : `${capitalize(WEEKDAY_NAMES[g.first]!)} a ${WEEKDAY_NAMES[g.last]}`,
    hours: g.hours,
  }));
}
