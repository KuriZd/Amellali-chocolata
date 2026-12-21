"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormField } from "@/features/checkout/components/form-field";
import { trackingLookupSchema } from "@/features/tracking/schemas";
import { apiRequest, errorMessage } from "@/lib/client/api";

export function TrackingLookupForm() {
  const router = useRouter();
  const [errors, setErrors] = useState<Partial<Record<"folio" | "phoneLast4", string>>>({});
  const [message, setMessage] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);
    const form = new FormData(event.currentTarget);
    const parsed = trackingLookupSchema.safeParse({ folio: form.get("folio"), phoneLast4: form.get("phoneLast4") });
    if (!parsed.success) {
      setErrors(Object.fromEntries(parsed.error.issues.map((i) => [i.path[0], i.message])));
      return;
    }
    setErrors({});
    setPending(true);
    try {
      const { token } = await apiRequest<{ token: string }>("/api/tracking/lookup", { json: parsed.data });
      router.push(`/seguimiento/${token}`);
    } catch (error) {
      setMessage(errorMessage(error));
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="max-w-md space-y-5">
      <FormField id="tr-folio" label="Folio del pedido" error={errors.folio} hint="Lo encuentras en la confirmación de tu pedido, por ejemplo AL-261221-K7QM.">
        {(a) => <Input {...a} name="folio" autoComplete="off" autoCapitalize="characters" spellCheck={false} />}
      </FormField>
      <FormField id="tr-phone" label="Últimos 4 dígitos de tu teléfono" error={errors.phoneLast4}>
        {(a) => <Input {...a} name="phoneLast4" inputMode="numeric" maxLength={4} autoComplete="off" className="w-32" />}
      </FormField>
      <p role="alert" aria-live="polite" className="text-sm text-danger empty:hidden">
        {message}
      </p>
      <Button type="submit" size="lg" disabled={pending}>
        {pending ? "Buscando…" : "Ver mi pedido"}
      </Button>
    </form>
  );
}
