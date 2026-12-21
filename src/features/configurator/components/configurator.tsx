"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { apiRequest, errorMessage } from "@/lib/client/api";
import { useHydrated } from "@/lib/client/use-hydrated";
import { cn } from "@/lib/cn";
import { formatMoney } from "@/lib/domain/money";
import { unitPrice } from "@/lib/domain/pricing";
import type { ConfiguratorProduct } from "@/server/services/configurator-service";
import { CONFIGURATOR_STEPS, stepSchemas, type ConfiguratorStep } from "../schemas";
import { stepInput, useConfigurator, type ConfiguratorDraft } from "../store";
import { DecorationStep, MessageStep, SingleOptionStep, SizeStep, TypeStep, type StepProps } from "./choice-steps";
import { ContactStep } from "./contact-step";
import { DeliveryStep, ReferencesStep } from "./detail-steps";

interface ConfiguratorProps {
  products: ConfiguratorProduct[];
  timeZone: string;
  depositPercent: number;
  initialProductId?: string;
}

function validate(key: ConfiguratorStep, draft: ConfiguratorDraft): Record<string, string> {
  const result = stepSchemas[key].safeParse(stepInput(key, draft));
  return result.success ? {} : Object.fromEntries(result.error.issues.map((i) => [i.path.join("."), i.message]));
}

function buildRequest(draft: ConfiguratorDraft, idempotencyKey: string): Record<string, unknown> {
  const parts = (["type", "size", "flavor", "filling", "frosting", "decoration", "message", "references", "contact"] as const).map((k) => stepInput(k, draft) as Record<string, unknown>);
  return Object.assign({}, ...parts, { delivery: stepInput("delivery", draft), idempotencyKey });
}

export function Configurator({ products, timeZone, depositPercent, initialProductId }: ConfiguratorProps) {
  const hydrated = useHydrated();
  const { draft, step, idempotencyKey, update, chooseProduct, setStep, reset } = useConfigurator();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submit, setSubmit] = useState<{ busy: boolean; error: string | null; result: { folio: string; estimatedTotal: string } | null }>({ busy: false, error: null, result: null });
  const headingRef = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);

  useEffect(() => {
    if (hydrated && initialProductId && products.some((p) => p.id === initialProductId)) useConfigurator.getState().chooseProduct(initialProductId);
  }, [hydrated, initialProductId, products]);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    headingRef.current?.focus();
  }, [step]);

  if (!hydrated) return <p className="text-chocolate-soft">Cargando el configurador…</p>;

  if (submit.result)
    return (
      <div role="status" className="max-w-2xl border-l-2 border-sage-deep bg-cream px-6 py-6">
        <p className="font-serif text-3xl">Recibimos tu solicitud</p>
        <p className="mt-3 leading-relaxed text-chocolate-soft">
          Tu folio de cotización es <strong className="font-medium text-chocolate">{submit.result.folio}</strong>. El presupuesto estimado es de {formatMoney(submit.result.estimatedTotal)}; revisaremos tu diseño y te enviaremos el precio final para confirmar.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/catalogo" className={buttonVariants({ variant: "secondary" })}>
            Ver el catálogo
          </Link>
          <Button variant="ghost" onClick={() => setSubmit({ busy: false, error: null, result: null })}>
            Diseñar otro pastel
          </Button>
        </div>
      </div>
    );

  const current = CONFIGURATOR_STEPS[step] ?? CONFIGURATOR_STEPS[0]!;
  const product = products.find((p) => p.id === draft.productId);
  const variant = product?.variants.find((v) => v.id === draft.variantId);
  const chosen = product?.options.filter((o) => [draft.flavorOptionId, draft.fillingOptionId, draft.frostingOptionId, ...draft.decorationOptionIds].includes(o.id)) ?? [];
  const estimate = product && variant ? unitPrice(product.basePrice, variant.priceDelta, chosen.map((o) => o.priceDelta)) : null;
  const firstInvalid = CONFIGURATOR_STEPS.findIndex((s) => Object.keys(validate(s.key, draft)).length > 0);
  const reachable = (i: number) => firstInvalid === -1 || i <= firstInvalid;
  const isLast = step === CONFIGURATOR_STEPS.length - 1;

  const goTo = (i: number) => {
    setErrors({});
    setStep(i);
  };

  async function next() {
    const stepErrors = validate(current.key, draft);
    setErrors(stepErrors);
    if (Object.keys(stepErrors).length > 0) return;
    if (!isLast) return setStep(step + 1);
    if (firstInvalid !== -1) return goTo(firstInvalid);
    setSubmit({ busy: true, error: null, result: null });
    try {
      const result = await apiRequest<{ folio: string; estimatedTotal: string }>("/api/quotation-requests", { json: buildRequest(draft, idempotencyKey) });
      reset();
      setSubmit({ busy: false, error: null, result });
    } catch (error) {
      setSubmit({ busy: false, error: errorMessage(error), result: null });
    }
  }

  const props: StepProps = { draft, update, product, errors };
  const body: Record<ConfiguratorStep, React.ReactNode> = {
    type: <TypeStep products={products} draft={draft} choose={chooseProduct} />,
    size: <SizeStep {...props} />,
    flavor: <SingleOptionStep {...props} field="flavorOptionId" />,
    filling: <SingleOptionStep {...props} field="fillingOptionId" />,
    frosting: <SingleOptionStep {...props} field="frostingOptionId" />,
    decoration: <DecorationStep {...props} />,
    message: <MessageStep {...props} />,
    references: <ReferencesStep {...props} />,
    delivery: <DeliveryStep {...props} timeZone={timeZone} />,
    contact: <ContactStep {...props} timeZone={timeZone} goTo={goTo} />,
  };

  return (
    <div className="grid gap-12 lg:grid-cols-[220px_1fr_280px] lg:gap-14">
      <nav aria-label="Pasos del configurador" className="hidden lg:block">
        <ol className="space-y-1 text-sm">
          {CONFIGURATOR_STEPS.map((s, i) => (
            <li key={s.key}>
              <button type="button" onClick={() => goTo(i)} disabled={!reachable(i)} aria-current={i === step ? "step" : undefined} className={cn("flex w-full gap-3 py-1.5 text-left disabled:text-chocolate-soft/60", i === step ? "font-medium text-chocolate" : "text-chocolate-soft hover:text-chocolate")}>
                <span className="w-5 font-serif text-base tabular-nums">{i + 1}</span>
                {s.title}
              </button>
            </li>
          ))}
        </ol>
      </nav>

      <section aria-labelledby="cfg-step-title">
        <div role="progressbar" aria-label="Progreso" aria-valuemin={1} aria-valuemax={CONFIGURATOR_STEPS.length} aria-valuenow={step + 1} aria-valuetext={`Paso ${step + 1} de ${CONFIGURATOR_STEPS.length}`} className="flex gap-1">
          {CONFIGURATOR_STEPS.map((s, i) => (
            <span key={s.key} className={cn("h-0.5 flex-1", i <= step ? "bg-chocolate" : "bg-beige-strong")} />
          ))}
        </div>
        <p className="mt-6 text-sm text-chocolate-soft">
          Paso {step + 1} de {CONFIGURATOR_STEPS.length}
        </p>
        <h2 id="cfg-step-title" ref={headingRef} tabIndex={-1} className="mt-1 text-[clamp(2rem,3.5vw,3rem)] leading-tight font-normal focus:outline-none">
          {current.title}
        </h2>
        {errors.productId || errors.variantId ? (
          <p role="alert" className="mt-4 text-sm text-danger">
            {errors.productId ?? errors.variantId}
          </p>
        ) : null}
        <div className="mt-8">{body[current.key]}</div>
        <p role="alert" aria-live="assertive" className="mt-6 text-sm text-danger empty:hidden">
          {submit.error}
        </p>
        <div className="mt-10 flex items-center justify-between gap-4 border-t border-beige-strong pt-6">
          {step > 0 ? (
            <Button variant="ghost" onClick={() => goTo(step - 1)}>
              Anterior
            </Button>
          ) : (
            <span />
          )}
          <Button size="lg" onClick={() => void next()} disabled={submit.busy}>
            {isLast ? (submit.busy ? "Enviando solicitud…" : "Solicitar cotización") : "Continuar"}
          </Button>
        </div>
      </section>

      <aside aria-label="Presupuesto estimado" className="border-t border-chocolate/80 pt-5 lg:sticky lg:top-24 lg:self-start">
        <p className="text-sm text-chocolate-soft">Presupuesto estimado</p>
        <p className="mt-1 font-serif text-5xl tabular-nums" aria-live="polite">
          {estimate ? formatMoney(estimate) : "—"}
        </p>
        {estimate ? <p className="mt-2 text-sm text-chocolate-soft">Anticipo aproximado de {formatMoney(estimate.times(depositPercent).dividedBy(100))}</p> : null}
        <p className="mt-6 text-xs leading-relaxed text-chocolate-soft">Es una estimación con las opciones elegidas. El precio final se confirma en la cotización, después de revisar el diseño, la fecha y el envío.</p>
        <p className="mt-4 text-xs text-chocolate-soft">Tu avance se guarda en este dispositivo.</p>
        {draft.productId ? (
          <button type="button" onClick={() => (reset(), setErrors({}))} className="mt-4 text-xs underline underline-offset-4">
            Empezar de nuevo
          </button>
        ) : null}
      </aside>
    </div>
  );
}
