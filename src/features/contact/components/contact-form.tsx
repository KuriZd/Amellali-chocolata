"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { FormField } from "@/features/checkout/components/form-field";
import { contactSchema, type ContactData, type ContactInput } from "@/features/contact/schemas";
import { apiRequest, errorMessage } from "@/lib/client/api";

export function ContactForm() {
  const [status, setStatus] = useState<{ sent: boolean; error: string | null }>({ sent: false, error: null });
  const { register, handleSubmit, reset, formState } = useForm<ContactInput, unknown, ContactData>({ resolver: zodResolver(contactSchema) });
  const e = formState.errors;

  const onSubmit = handleSubmit(async (data) => {
    setStatus({ sent: false, error: null });
    try {
      await apiRequest("/api/contact", { json: data });
      reset();
      setStatus({ sent: true, error: null });
    } catch (error) {
      setStatus({ sent: false, error: errorMessage(error) });
    }
  });

  if (status.sent)
    return (
      <div role="status" className="border-l-2 border-sage-deep bg-cream px-6 py-5">
        <p className="font-serif text-2xl">Mensaje enviado</p>
        <p className="mt-2 text-sm text-chocolate-soft">Lo recibimos en nuestra bandeja y te responderemos al correo que nos dejaste.</p>
        <Button variant="ghost" className="mt-4" onClick={() => setStatus({ sent: false, error: null })}>
          Escribir otro mensaje
        </Button>
      </div>
    );

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField id="ct-name" label="Nombre" error={e.name?.message}>
          {(a) => <Input {...a} autoComplete="name" {...register("name")} />}
        </FormField>
        <FormField id="ct-email" label="Correo electrónico" error={e.email?.message}>
          {(a) => <Input {...a} type="email" autoComplete="email" {...register("email")} />}
        </FormField>
        <FormField id="ct-phone" label="Teléfono (opcional)" error={e.phone?.message}>
          {(a) => <Input {...a} type="tel" autoComplete="tel-national" {...register("phone")} />}
        </FormField>
        <FormField id="ct-subject" label="Asunto" error={e.subject?.message}>
          {(a) => <Input {...a} maxLength={120} {...register("subject")} />}
        </FormField>
      </div>
      <FormField id="ct-message" label="Mensaje" error={e.message?.message}>
        {(a) => <Textarea {...a} maxLength={2000} rows={6} {...register("message")} />}
      </FormField>
      {/* Campo trampa para bots: oculto para personas y lectores de pantalla. */}
      <div aria-hidden="true" className="absolute -left-[9999px]">
        <label htmlFor="ct-website">Sitio web</label>
        <input id="ct-website" tabIndex={-1} autoComplete="off" {...register("website")} />
      </div>
      <label className="flex gap-3 text-sm">
        <input type="checkbox" {...register("privacyAccepted")} aria-invalid={Boolean(e.privacyAccepted)} className="mt-0.5 size-4 accent-chocolate" />
        <span>
          Acepto el{" "}
          <Link href="/aviso-de-privacidad" className="underline underline-offset-4">
            aviso de privacidad
          </Link>
          .
        </span>
      </label>
      {e.privacyAccepted ? <p className="text-sm text-danger">{e.privacyAccepted.message}</p> : null}
      <p role="alert" aria-live="polite" className="text-sm text-danger empty:hidden">
        {status.error}
      </p>
      <Button type="submit" size="lg" disabled={formState.isSubmitting}>
        {formState.isSubmitting ? "Enviando…" : "Enviar mensaje"}
      </Button>
    </form>
  );
}
