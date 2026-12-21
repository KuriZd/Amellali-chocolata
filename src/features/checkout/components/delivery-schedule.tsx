"use client";

import type { AvailableDay } from "@/features/checkout/types";
import { FieldError, Select } from "@/components/ui/field";
import { fromLocalDateTime, formatDateLong } from "@/lib/datetime";

interface DeliveryScheduleProps {
  days: readonly AvailableDay[];
  date: string;
  slot: string;
  timeZone: string;
  onDate: (date: string) => void;
  onSlot: (slot: string) => void;
  dateError?: string;
  slotError?: string;
  loading: boolean;
}

export function DeliverySchedule({ days, date, slot, timeZone, onDate, onSlot, dateError, slotError, loading }: DeliveryScheduleProps) {
  const selected = days.find((d) => d.date === date);
  if (!loading && days.length === 0) return <p className="text-sm text-warning">No hay fechas disponibles para estos productos en las próximas semanas. Escríbenos y buscamos una opción contigo.</p>;
  return (
    <div className="grid gap-6 sm:grid-cols-2">
      <div className="space-y-2">
        <label htmlFor="co-date" className="text-sm font-medium">
          Fecha
        </label>
        <Select id="co-date" value={date} onChange={(e) => onDate(e.target.value)} aria-invalid={Boolean(dateError)} aria-describedby={dateError ? "co-date-error" : undefined} disabled={loading && days.length === 0}>
          <option value="">{loading && days.length === 0 ? "Consultando fechas…" : "Elige una fecha"}</option>
          {days.map((d) => (
            <option key={d.date} value={d.date}>
              {formatDateLong(fromLocalDateTime(d.date, "12:00", timeZone), timeZone)}
            </option>
          ))}
        </Select>
        <FieldError id="co-date-error" message={dateError} />
      </div>
      <fieldset aria-describedby={slotError ? "co-slot-error" : undefined}>
        <legend className="text-sm font-medium">Horario</legend>
        {selected ? (
          <div className="mt-2 flex flex-wrap gap-2">
            {selected.slots.map((s) => (
              <label key={s.start} className="cursor-pointer rounded-[var(--radius)] border border-beige-strong px-3 py-2 text-sm tabular-nums has-[:checked]:border-chocolate has-[:checked]:bg-cream has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-gold-deep">
                <input type="radio" name="co-slot" value={s.start} checked={slot === s.start} onChange={() => onSlot(s.start)} className="sr-only" />
                {s.start}–{s.end}
              </label>
            ))}
          </div>
        ) : (
          <p className="mt-2 text-sm text-chocolate-soft">Primero elige una fecha.</p>
        )}
        <FieldError id="co-slot-error" message={slotError} />
      </fieldset>
    </div>
  );
}
