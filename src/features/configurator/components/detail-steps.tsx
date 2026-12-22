"use client";

import { useEffect, useId, useState } from "react";
import { Select, Textarea } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { FormField } from "@/features/checkout/components/form-field";
import { apiRequest, errorMessage } from "@/lib/client/api";
import { formatDateLong, fromLocalDateTime } from "@/lib/datetime";
import { MAX_REFERENCE_IMAGES } from "../schemas";
import { Choice } from "./choice";
import type { StepProps } from "./choice-steps";

const MAX_BYTES = 5 * 1024 * 1024;
const ACCEPTED = ["image/jpeg", "image/png", "image/webp"];

export function ReferencesStep({ draft, update }: StepProps) {
  const inputId = useId();
  const [status, setStatus] = useState<{ busy: boolean; error: string | null }>({ busy: false, error: null });
  const full = draft.referenceImages.length >= MAX_REFERENCE_IMAGES;

  async function onFile(file: File | undefined) {
    if (!file) return;
    if (!ACCEPTED.includes(file.type)) return setStatus({ busy: false, error: "Solo se aceptan imágenes JPG, PNG o WebP." });
    if (file.size > MAX_BYTES) return setStatus({ busy: false, error: "La imagen supera 5 MB." });
    setStatus({ busy: true, error: null });
    try {
      const body = new FormData();
      body.set("file", file);
      const uploaded = await apiRequest<{ id: string; name: string }>("/api/uploads/reference-images", { body });
      update({ referenceImages: [...draft.referenceImages, uploaded] });
      setStatus({ busy: false, error: null });
    } catch (error) {
      setStatus({ busy: false, error: errorMessage(error) });
    }
  }

  return (
    <div className="space-y-6">
      <p className="max-w-[60ch] text-sm leading-relaxed text-chocolate-soft">Opcional. Sube hasta {MAX_REFERENCE_IMAGES} imágenes (JPG, PNG o WebP de hasta 5 MB) con ideas de diseño. Solo nuestro equipo puede verlas.</p>
      {draft.referenceImages.length > 0 ? (
        <ul className="divide-y divide-beige-strong border-y border-beige-strong text-sm">
          {draft.referenceImages.map((img) => (
            <li key={img.id} className="flex items-center justify-between gap-4 py-3">
              <span className="truncate">{img.name}</span>
              <button type="button" onClick={() => update({ referenceImages: draft.referenceImages.filter((r) => r.id !== img.id) })} className="shrink-0 text-chocolate-soft underline-offset-4 hover:text-chocolate hover:underline">
                Quitar
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      {!full ? (
        <div>
          <label htmlFor={inputId} className="inline-flex h-11 cursor-pointer items-center rounded-[var(--radius)] border border-chocolate px-5 text-sm font-medium has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-gold-deep">
            {status.busy ? "Subiendo imagen…" : "Elegir imagen"}
            <input id={inputId} type="file" accept={ACCEPTED.join(",")} disabled={status.busy} className="sr-only" onChange={(e) => (void onFile(e.target.files?.[0]), (e.target.value = ""))} />
          </label>
        </div>
      ) : null}
      <p role="alert" aria-live="polite" className="text-sm text-danger empty:hidden">
        {status.error}
      </p>
    </div>
  );
}

export function DeliveryStep({ draft, update, product, errors, timeZone }: StepProps & { timeZone: string }) {
  const [dates, setDates] = useState<{ productId: string; list: string[]; error: string | null } | null>(null);
  const productId = product?.id;
  useEffect(() => {
    if (!productId) return;
    let cancelled = false;
    apiRequest<string[]>(`/api/configurator/availability?productId=${productId}`)
      .then((list) => !cancelled && setDates({ productId, list, error: null }))
      .catch((error: unknown) => !cancelled && setDates({ productId, list: [], error: errorMessage(error) }));
    return () => {
      cancelled = true;
    };
  }, [productId]);
  const current = dates?.productId === productId ? dates : null;
  const d = draft.delivery;
  const set = (patch: Partial<typeof d>) => update({ delivery: { ...d, ...patch } });

  return (
    <div className="space-y-8">
      <FormField id="cfg-date" label="Fecha del evento" error={errors.eventDate ?? current?.error ?? undefined} hint={product ? `Este pastel requiere al menos ${Math.ceil(product.prepTimeHours / 24)} días de preparación.` : undefined}>
        {(a) => (
          <Select {...a} value={d.eventDate} onChange={(e) => set({ eventDate: e.target.value })} disabled={!current}>
            <option value="">{current ? (current.list.length ? "Elige una fecha" : "Sin fechas disponibles") : "Consultando fechas…"}</option>
            {current?.list.map((ymd) => (
              <option key={ymd} value={ymd}>
                {formatDateLong(fromLocalDateTime(ymd, "12:00", timeZone), timeZone)}
              </option>
            ))}
          </Select>
        )}
      </FormField>
      <fieldset className="grid gap-3 sm:grid-cols-2">
        <legend className="mb-3 text-sm font-medium">Entrega</legend>
        <Choice type="radio" name="cfg-method" checked={d.deliveryMethod === "PICKUP"} onChange={() => set({ deliveryMethod: "PICKUP" })} title="Recoger en el atelier" />
        <Choice type="radio" name="cfg-method" checked={d.deliveryMethod === "DELIVERY"} onChange={() => set({ deliveryMethod: "DELIVERY" })} title="Envío a domicilio" detail="El costo se incluye en la cotización" />
      </fieldset>
      {d.deliveryMethod === "DELIVERY" ? (
        <FormField id="cfg-cp" label="Código postal de entrega" error={errors.postalCode}>
          {(a) => <Input {...a} inputMode="numeric" maxLength={5} autoComplete="postal-code" className="w-36" value={d.postalCode} onChange={(e) => set({ postalCode: e.target.value })} />}
        </FormField>
      ) : null}
      <FormField id="cfg-instructions" label="Indicaciones adicionales (opcional)" error={errors.instructions}>
        {(a) => <Textarea {...a} maxLength={1000} value={d.instructions} onChange={(e) => set({ instructions: e.target.value })} />}
      </FormField>
    </div>
  );
}
