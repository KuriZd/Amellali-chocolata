import "server-only";
import type { AvailableDay, DeliverySlot } from "@/features/checkout/types";
import { addDaysYmd, fromLocalDateTime, toLocalYmd, weekdayOfYmd } from "@/lib/datetime";
import { dec, type Dec } from "@/lib/domain/decimal";
import { ConflictError, ValidationError } from "@/lib/errors";
import { db } from "@/server/db/client";
import { getBusinessInfo, type BusinessHourInfo } from "./settings-service";

export const SLOT_MINUTES = 120;
const AVAILABILITY_DAYS = 45;

export type { AvailableDay, DeliverySlot };

const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number) as [number, number];
  return h * 60 + m;
};
const toHhmm = (minutes: number) => `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;

/** Ventanas de entrega de 2 h dentro del horario del día. */
export function slotsForHours(hours: BusinessHourInfo | undefined): DeliverySlot[] {
  if (!hours || hours.isClosed || !hours.opensAt || !hours.closesAt) return [];
  const slots: DeliverySlot[] = [];
  for (let t = toMinutes(hours.opensAt); t + SLOT_MINUTES <= toMinutes(hours.closesAt); t += SLOT_MINUTES) slots.push({ start: toHhmm(t), end: toHhmm(t + SLOT_MINUTES) });
  return slots;
}

interface DayContext {
  blocked: Set<string>;
  capacity: Map<string, { capacity: Dec; committed: Dec }>;
}

async function loadDayContext(fromYmd: string, toYmd: string): Promise<DayContext> {
  const range = { gte: new Date(`${fromYmd}T00:00:00.000Z`), lte: new Date(`${toYmd}T00:00:00.000Z`) };
  const [blocked, capacity] = await Promise.all([db.blockedDate.findMany({ where: { date: range } }), db.productionCapacity.findMany({ where: { date: range } })]);
  return {
    blocked: new Set(blocked.map((b) => b.date.toISOString().slice(0, 10))),
    capacity: new Map(capacity.map((c) => [c.date.toISOString().slice(0, 10), { capacity: c.capacityUnits, committed: c.committedUnits }])),
  };
}

function remainingCapacity(ctx: DayContext, ymd: string, defaultCapacity: number): Dec {
  const row = ctx.capacity.get(ymd);
  return row ? row.capacity.minus(row.committed) : dec(defaultCapacity);
}

/**
 * Días y ventanas disponibles para un pedido que requiere `prepHours` de anticipación y `units` de capacidad.
 * La capacidad aquí es orientativa: se compromete de forma transaccional al confirmar el pedido (fase 7).
 */
export async function getAvailability(prepHours: number, units: Dec, now = new Date()): Promise<AvailableDay[]> {
  const info = await getBusinessInfo();
  const earliest = new Date(now.getTime() + Math.max(info.minLeadTimeHours, prepHours) * 3_600_000);
  const firstYmd = toLocalYmd(earliest, info.timezone);
  const lastYmd = addDaysYmd(firstYmd, AVAILABILITY_DAYS);
  const ctx = await loadDayContext(firstYmd, lastYmd);
  const days: AvailableDay[] = [];
  for (let ymd = firstYmd; ymd <= lastYmd; ymd = addDaysYmd(ymd, 1)) {
    if (ctx.blocked.has(ymd)) continue;
    if (remainingCapacity(ctx, ymd, info.defaultDailyCapacity).lessThan(units)) continue;
    const slots = slotsForHours(info.hours.find((h) => h.weekday === weekdayOfYmd(ymd))).filter((s) => fromLocalDateTime(ymd, s.start, info.timezone) >= earliest);
    if (slots.length > 0) days.push({ date: ymd, slots });
  }
  return days;
}

/** Valida en servidor la fecha y ventana elegidas. Devuelve el instante de inicio de la ventana. */
export async function assertDeliverySlot(ymd: string, slotStart: string, prepHours: number, units: Dec, now = new Date()): Promise<{ deliveryDate: Date; window: string }> {
  const available = await getAvailability(prepHours, units, now);
  const day = available.find((d) => d.date === ymd);
  if (!day) throw new ConflictError("La fecha elegida ya no está disponible. Elige otra fecha.");
  const slot = day.slots.find((s) => s.start === slotStart);
  if (!slot) throw new ValidationError("El horario elegido no está disponible para esa fecha");
  const info = await getBusinessInfo();
  return { deliveryDate: fromLocalDateTime(ymd, slot.start, info.timezone), window: `${slot.start}–${slot.end}` };
}

export interface ZoneQuote {
  zoneId: string;
  name: string;
  fee: Dec;
  minOrder: Dec | null;
}

export async function findDeliveryZone(postalCode: string): Promise<ZoneQuote | null> {
  const zone = await db.deliveryZone.findFirst({ where: { isActive: true, postalCodes: { has: postalCode } } });
  return zone ? { zoneId: zone.id, name: zone.name, fee: zone.fee, minOrder: zone.minOrder } : null;
}
