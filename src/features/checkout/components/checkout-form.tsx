"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm, useWatch, type FieldPath } from "react-hook-form";
import { Button, buttonVariants } from "@/components/ui/button";
import { Textarea } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { toCartInput, useCart } from "@/features/cart/store";
import { useCartQuote } from "@/features/cart/use-cart-quote";
import { checkoutFormSchema, type CheckoutFormData, type CheckoutFormInput } from "@/features/checkout/schemas";
import type { PaymentMethodOption } from "@/features/checkout/types";
import { ApiRequestError, apiRequest, errorMessage } from "@/lib/client/api";
import { useHydrated } from "@/lib/client/use-hydrated";
import { DeliverySchedule } from "./delivery-schedule";
import { FormField } from "./form-field";
import { OrderSummary } from "./order-summary";

interface CheckoutFormProps {
  paymentMethods: PaymentMethodOption[];
  timeZone: string;
  hasDeliveryZones: boolean;
}

const section = "space-y-6 border-t border-beige-strong pt-8";
const radioCard = "flex cursor-pointer gap-3 rounded-[var(--radius)] border border-beige-strong p-4 text-sm has-[:checked]:border-chocolate has-[:checked]:bg-cream has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-gold-deep";

export function CheckoutForm({ paymentMethods, timeZone, hasDeliveryZones }: CheckoutFormProps) {
  const router = useRouter();
  const hydrated = useHydrated();
  const lines = useCart((s) => s.lines);
  const clear = useCart((s) => s.clear);
  const [idempotencyKey] = useState(() => crypto.randomUUID());
  const [submitError, setSubmitError] = useState<string | null>(null);
  const form = useForm<CheckoutFormInput, unknown, CheckoutFormData>({
    resolver: zodResolver(checkoutFormSchema),
    defaultValues: { deliveryMethod: "PICKUP", date: "", slot: "", paymentMethodKey: paymentMethods.length === 1 ? paymentMethods[0]!.key : "", marketingConsent: false },
  });
  const { register, control, setValue, setError, formState } = form;
  const errors = formState.errors;
  const [method, postalCode, date, slot] = useWatch({ control, name: ["deliveryMethod", "address.postalCode", "date", "slot"] });
  const { quote, error: quoteError, loading } = useCartQuote(lines, method === "DELIVERY" ? postalCode : undefined, hydrated);

  if (!hydrated) return <p className="text-chocolate-soft">Cargando tu pedido…</p>;
  if (lines.length === 0)
    return (
      <div className="max-w-md">
        <p className="text-lg text-chocolate-soft">Tu carrito está vacío.</p>
        <Link href="/catalogo" className={buttonVariants({ className: "mt-6" })}>
          Ver el catálogo
        </Link>
      </div>
    );

  const onSubmit = form.handleSubmit(async (data) => {
    setSubmitError(null);
    try {
      const created = await apiRequest<{ folio: string; trackingToken: string }>("/api/orders", { json: { ...data, lines: toCartInput(lines), idempotencyKey } });
      clear();
      router.replace(`/seguimiento/${created.trackingToken}?nuevo=1`);
    } catch (error) {
      const fields = error instanceof ApiRequestError ? (error.details?.fields as Record<string, string> | undefined) : undefined;
      for (const [path, message] of Object.entries(fields ?? {})) setError(path as FieldPath<CheckoutFormInput>, { message });
      setSubmitError(errorMessage(error));
    }
  });

  const coverage = method === "DELIVERY" && quote?.deliveryAvailable === false;

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-14 lg:grid-cols-[1.5fr_1fr] lg:gap-20">
      <div className="space-y-12">
        <section aria-labelledby="co-datos" className={section}>
          <h2 id="co-datos" className="text-3xl">
            Tus datos
          </h2>
          <div className="grid gap-5 sm:grid-cols-2">
            <FormField id="co-name" label="Nombre completo" error={errors.customer?.name?.message} className="sm:col-span-2">
              {(a) => <Input {...a} autoComplete="name" {...register("customer.name")} />}
            </FormField>
            <FormField id="co-phone" label="Teléfono" error={errors.customer?.phone?.message} hint="10 dígitos. Lo usamos para coordinar la entrega.">
              {(a) => <Input {...a} type="tel" inputMode="tel" autoComplete="tel-national" {...register("customer.phone")} />}
            </FormField>
            <FormField id="co-email" label="Correo electrónico" error={errors.customer?.email?.message}>
              {(a) => <Input {...a} type="email" autoComplete="email" {...register("customer.email")} />}
            </FormField>
          </div>
        </section>

        <section aria-labelledby="co-entrega" className={section}>
          <h2 id="co-entrega" className="text-3xl">
            Entrega
          </h2>
          <fieldset className="grid gap-3 sm:grid-cols-2">
            <legend className="sr-only">Forma de entrega</legend>
            <label className={radioCard}>
              <input type="radio" value="PICKUP" {...register("deliveryMethod")} className="mt-0.5 accent-chocolate" />
              <span>
                Recoger en el atelier
                <span className="block text-chocolate-soft">Sin costo</span>
              </span>
            </label>
            <label className={radioCard} aria-disabled={!hasDeliveryZones}>
              <input type="radio" value="DELIVERY" disabled={!hasDeliveryZones} {...register("deliveryMethod")} className="mt-0.5 accent-chocolate" />
              <span>
                Envío a domicilio
                <span className="block text-chocolate-soft">{hasDeliveryZones ? "Según tu código postal" : "No disponible por ahora"}</span>
              </span>
            </label>
          </fieldset>
          {method === "DELIVERY" ? (
            <div className="grid gap-5 sm:grid-cols-2">
              <FormField id="co-street" label="Calle y número" error={errors.address?.street?.message} className="sm:col-span-2">
                {(a) => <Input {...a} autoComplete="street-address" {...register("address.street")} />}
              </FormField>
              <FormField id="co-neigh" label="Colonia" error={errors.address?.neighborhood?.message}>
                {(a) => <Input {...a} {...register("address.neighborhood")} />}
              </FormField>
              <FormField id="co-cp" label="Código postal" error={errors.address?.postalCode?.message ?? (coverage ? "Aún no entregamos en este código postal. Puedes recoger en el atelier." : undefined)} hint={quote?.deliveryZone ? `${quote.deliveryZone}` : undefined}>
                {(a) => <Input {...a} inputMode="numeric" maxLength={5} autoComplete="postal-code" {...register("address.postalCode")} />}
              </FormField>
              <FormField id="co-city" label="Ciudad o alcaldía" error={errors.address?.city?.message}>
                {(a) => <Input {...a} autoComplete="address-level2" {...register("address.city")} />}
              </FormField>
              <FormField id="co-state" label="Estado" error={errors.address?.state?.message}>
                {(a) => <Input {...a} autoComplete="address-level1" {...register("address.state")} />}
              </FormField>
              <FormField id="co-refs" label="Referencias (opcional)" error={errors.address?.references?.message} className="sm:col-span-2">
                {(a) => <Input {...a} placeholder="Entre calles, color de fachada…" {...register("address.references")} />}
              </FormField>
            </div>
          ) : null}
          <DeliverySchedule
            days={quote?.availability ?? []}
            date={date}
            slot={slot}
            timeZone={timeZone}
            onDate={(d) => (setValue("date", d, { shouldValidate: formState.isSubmitted }), setValue("slot", ""))}
            onSlot={(s) => setValue("slot", s, { shouldValidate: formState.isSubmitted })}
            dateError={errors.date?.message}
            slotError={errors.slot?.message}
            loading={loading || !quote}
          />
        </section>

        <section aria-labelledby="co-pago" className={section}>
          <h2 id="co-pago" className="text-3xl">
            Pago del anticipo
          </h2>
          <fieldset className="grid gap-3" aria-describedby={errors.paymentMethodKey ? "co-pay-error" : undefined}>
            <legend className="sr-only">Método de pago</legend>
            {paymentMethods.map((m) => (
              <label key={m.key} className={radioCard}>
                <input type="radio" value={m.key} {...register("paymentMethodKey")} className="mt-0.5 accent-chocolate" />
                <span>
                  {m.name}
                  {m.instructions ? <span className="block text-chocolate-soft">{m.instructions}</span> : null}
                </span>
              </label>
            ))}
          </fieldset>
          {errors.paymentMethodKey ? (
            <p id="co-pay-error" className="text-sm text-danger">
              {errors.paymentMethodKey.message}
            </p>
          ) : null}
          <p className="text-sm text-chocolate-soft">No cobramos nada en este paso. Te contactaremos para confirmar el pedido y recibir el anticipo.</p>
        </section>

        <section aria-labelledby="co-notas" className={section}>
          <h2 id="co-notas" className="text-3xl">
            Notas y consentimiento
          </h2>
          <FormField id="co-notes" label="Notas para el atelier (opcional)" error={errors.notes?.message} hint="Mensaje en el pastel, alergias, indicaciones de entrega…">
            {(a) => <Textarea {...a} maxLength={500} {...register("notes")} />}
          </FormField>
          <div className="space-y-3 text-sm">
            <label className="flex gap-3">
              <input type="checkbox" {...register("privacyAccepted")} aria-invalid={Boolean(errors.privacyAccepted)} aria-describedby={errors.privacyAccepted ? "co-privacy-error" : undefined} className="mt-0.5 size-4 accent-chocolate" />
              <span>
                Acepto el{" "}
                <Link href="/aviso-de-privacidad" target="_blank" className="underline underline-offset-4">
                  aviso de privacidad
                </Link>{" "}
                y los{" "}
                <Link href="/terminos" target="_blank" className="underline underline-offset-4">
                  términos del servicio
                </Link>
                .
              </span>
            </label>
            {errors.privacyAccepted ? (
              <p id="co-privacy-error" className="text-danger">
                {errors.privacyAccepted.message}
              </p>
            ) : null}
            <label className="flex gap-3 text-chocolate-soft">
              <input type="checkbox" {...register("marketingConsent")} className="mt-0.5 size-4 accent-chocolate" />
              Quiero recibir novedades y promociones por correo o WhatsApp (opcional).
            </label>
          </div>
        </section>
      </div>

      <OrderSummary lines={lines} quote={quote} method={method} loading={loading}>
        {quoteError ? <p className="text-sm text-danger">{quoteError}</p> : null}
        <p role="alert" aria-live="assertive" className="text-sm text-danger empty:hidden">
          {submitError}
        </p>
        <Button type="submit" size="lg" className="w-full" disabled={formState.isSubmitting || !quote || quote.hasIssues || coverage}>
          {formState.isSubmitting ? "Enviando pedido…" : "Enviar pedido"}
        </Button>
        {quote?.hasIssues ? (
          <p className="text-sm text-danger">
            Algunos productos cambiaron.{" "}
            <Link href="/carrito" className="underline underline-offset-4">
              Revisa tu carrito
            </Link>
            .
          </p>
        ) : null}
      </OrderSummary>
    </form>
  );
}
