"use client";

import Link from "next/link";
import { Input } from "@/components/ui/input";
import { FormField } from "@/features/checkout/components/form-field";
import { formatDateLong, fromLocalDateTime } from "@/lib/datetime";
import type { ConfiguratorDraft } from "../store";
import type { StepProps } from "./choice-steps";

interface SummaryRow {
  label: string;
  value: string;
  step: number;
}

export function summaryRows(draft: ConfiguratorDraft, product: StepProps["product"], timeZone: string): SummaryRow[] {
  const option = (id?: string) => product?.options.find((o) => o.id === id)?.name ?? "Sin preferencia";
  const variant = product?.variants.find((v) => v.id === draft.variantId);
  return [
    { label: "Tipo", value: product?.name ?? "—", step: 0 },
    { label: "Tamaño", value: variant ? `${variant.name}${variant.servings ? `, ${variant.servings} porciones` : ""}` : "—", step: 1 },
    { label: "Sabor", value: option(draft.flavorOptionId), step: 2 },
    { label: "Relleno", value: option(draft.fillingOptionId), step: 3 },
    { label: "Cobertura", value: option(draft.frostingOptionId), step: 4 },
    { label: "Decoración", value: [draft.theme, ...draft.decorationOptionIds.map((id) => option(id))].filter(Boolean).join(", ") || "—", step: 5 },
    { label: "Mensaje", value: draft.message || "Sin mensaje", step: 6 },
    { label: "Referencias", value: draft.referenceImages.length ? `${draft.referenceImages.length} imagen(es)` : "Ninguna", step: 7 },
    {
      label: "Fecha y entrega",
      value: draft.delivery.eventDate ? `${formatDateLong(fromLocalDateTime(draft.delivery.eventDate, "12:00", timeZone), timeZone)}, ${draft.delivery.deliveryMethod === "DELIVERY" ? `envío a CP ${draft.delivery.postalCode}` : "recoger en el atelier"}` : "—",
      step: 8,
    },
  ];
}

export function ContactStep({ draft, update, product, errors, timeZone, goTo }: StepProps & { timeZone: string; goTo: (step: number) => void }) {
  const c = draft.customer;
  const set = (patch: Partial<typeof c>) => update({ customer: { ...c, ...patch } });
  return (
    <div className="space-y-12">
      <section aria-labelledby="cfg-summary">
        <h3 id="cfg-summary" className="text-2xl">
          Revisa tu diseño
        </h3>
        <dl className="mt-4 divide-y divide-beige-strong border-y border-beige-strong text-sm">
          {summaryRows(draft, product, timeZone).map((row) => (
            <div key={row.label} className="grid grid-cols-[110px_1fr_auto] items-baseline gap-4 py-3">
              <dt className="text-chocolate-soft">{row.label}</dt>
              <dd>{row.value}</dd>
              <dd>
                <button type="button" onClick={() => goTo(row.step)} className="text-chocolate-soft underline-offset-4 hover:text-chocolate hover:underline">
                  Cambiar<span className="sr-only"> {row.label.toLowerCase()}</span>
                </button>
              </dd>
            </div>
          ))}
        </dl>
      </section>
      <section aria-labelledby="cfg-contact" className="space-y-5">
        <h3 id="cfg-contact" className="text-2xl">
          ¿A quién enviamos la cotización?
        </h3>
        <div className="grid gap-5 sm:grid-cols-2">
          <FormField id="cfg-name" label="Nombre completo" error={errors["customer.name"]} className="sm:col-span-2">
            {(a) => <Input {...a} autoComplete="name" value={c.name} onChange={(e) => set({ name: e.target.value })} />}
          </FormField>
          <FormField id="cfg-phone" label="Teléfono" error={errors["customer.phone"]}>
            {(a) => <Input {...a} type="tel" inputMode="tel" autoComplete="tel-national" value={c.phone} onChange={(e) => set({ phone: e.target.value })} />}
          </FormField>
          <FormField id="cfg-email" label="Correo electrónico" error={errors["customer.email"]}>
            {(a) => <Input {...a} type="email" autoComplete="email" value={c.email} onChange={(e) => set({ email: e.target.value })} />}
          </FormField>
        </div>
        <div className="space-y-3 text-sm">
          <label className="flex gap-3">
            <input type="checkbox" checked={draft.privacyAccepted} onChange={(e) => update({ privacyAccepted: e.target.checked })} aria-invalid={Boolean(errors.privacyAccepted)} aria-describedby={errors.privacyAccepted ? "cfg-privacy-error" : undefined} className="mt-0.5 size-4 accent-chocolate" />
            <span>
              Acepto el{" "}
              <Link href="/aviso-de-privacidad" target="_blank" className="underline underline-offset-4">
                aviso de privacidad
              </Link>
              .
            </span>
          </label>
          {errors.privacyAccepted ? (
            <p id="cfg-privacy-error" className="text-danger">
              {errors.privacyAccepted}
            </p>
          ) : null}
          <label className="flex gap-3 text-chocolate-soft">
            <input type="checkbox" checked={draft.marketingConsent} onChange={(e) => update({ marketingConsent: e.target.checked })} className="mt-0.5 size-4 accent-chocolate" />
            Quiero recibir novedades y promociones por correo o WhatsApp (opcional).
          </label>
        </div>
      </section>
    </div>
  );
}
