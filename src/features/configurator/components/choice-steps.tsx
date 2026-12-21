"use client";

import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/field";
import { FormField } from "@/features/checkout/components/form-field";
import { OPTION_TYPE_LABELS, type OptionTypeDTO } from "@/features/catalog/types";
import { formatMoney } from "@/lib/domain/money";
import { unitPrice } from "@/lib/domain/pricing";
import type { ConfiguratorProduct } from "@/server/services/configurator-service";
import type { ConfiguratorDraft } from "../store";
import { Choice } from "./choice";

export interface StepProps {
  draft: ConfiguratorDraft;
  update: (patch: Partial<ConfiguratorDraft>) => void;
  product: ConfiguratorProduct | undefined;
  errors: Record<string, string>;
}

const extra = (delta: string) => (Number(delta) > 0 ? `+ ${formatMoney(delta)}` : "Incluido");

export function TypeStep({ products, draft, choose }: { products: ConfiguratorProduct[]; draft: ConfiguratorDraft; choose: (id: string) => void }) {
  return (
    <fieldset className="grid gap-3">
      <legend className="sr-only">Tipo de pastel</legend>
      {products.map((p) => (
        <Choice key={p.id} type="radio" name="cfg-type" checked={draft.productId === p.id} onChange={() => choose(p.id)} title={p.name} detail={p.shortDescription} aside={`Desde ${formatMoney(p.basePrice)}`} />
      ))}
    </fieldset>
  );
}

export function SizeStep({ draft, update, product }: StepProps) {
  if (!product) return null;
  return (
    <fieldset className="grid gap-3 sm:grid-cols-2">
      <legend className="sr-only">Tamaño</legend>
      {product.variants.map((v) => (
        <Choice key={v.id} type="radio" name="cfg-size" checked={draft.variantId === v.id} onChange={() => update({ variantId: v.id })} title={v.name} detail={v.servings ? `${v.servings} porciones aprox.` : undefined} aside={formatMoney(unitPrice(product.basePrice, v.priceDelta, []))} />
      ))}
    </fieldset>
  );
}

type SingleKey = "flavorOptionId" | "fillingOptionId" | "frostingOptionId";
const SINGLE: Record<SingleKey, OptionTypeDTO> = { flavorOptionId: "FLAVOR", fillingOptionId: "FILLING", frostingOptionId: "FROSTING" };

export function SingleOptionStep({ field, draft, update, product }: StepProps & { field: SingleKey }) {
  const type = SINGLE[field];
  const options = product?.options.filter((o) => o.type === type) ?? [];
  const label = OPTION_TYPE_LABELS[type].toLowerCase();
  if (options.length === 0) return <p className="text-chocolate-soft">Este pastel no tiene opciones de {label}. Si tienes una preferencia, escríbela en el paso de decoración.</p>;
  return (
    <fieldset className="grid gap-3 sm:grid-cols-2">
      <legend className="sr-only">{OPTION_TYPE_LABELS[type]}</legend>
      {options.map((o) => (
        <Choice key={o.id} type="radio" name={`cfg-${field}`} checked={draft[field] === o.id} onChange={() => update({ [field]: o.id })} title={o.name} aside={extra(o.priceDelta)} />
      ))}
      <Choice type="radio" name={`cfg-${field}`} checked={!draft[field]} onChange={() => update({ [field]: undefined })} title="Sin preferencia" detail="Lo definimos contigo en la cotización" />
    </fieldset>
  );
}

export function DecorationStep({ draft, update, product, errors }: StepProps) {
  const options = product?.options.filter((o) => o.type === "DECORATION") ?? [];
  const toggle = (id: string) => update({ decorationOptionIds: draft.decorationOptionIds.includes(id) ? draft.decorationOptionIds.filter((x) => x !== id) : [...draft.decorationOptionIds, id] });
  return (
    <div className="space-y-8">
      <FormField id="cfg-theme" label="Temática o estilo" error={errors.theme} hint="Por ejemplo: floral en tonos pastel, minimalista blanco, cumpleaños infantil de dinosaurios.">
        {(a) => <Input {...a} maxLength={120} value={draft.theme} onChange={(e) => update({ theme: e.target.value })} />}
      </FormField>
      {options.length > 0 ? (
        <fieldset>
          <legend className="text-sm font-medium">Detalles de decoración (opcional, puedes elegir varios)</legend>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {options.map((o) => (
              <Choice key={o.id} type="checkbox" name="cfg-deco" checked={draft.decorationOptionIds.includes(o.id)} onChange={() => toggle(o.id)} title={o.name} aside={extra(o.priceDelta)} />
            ))}
          </div>
        </fieldset>
      ) : null}
      <FormField id="cfg-deco-notes" label="Notas de decoración (opcional)" error={errors.decorationNotes} hint="Colores, sabores especiales u otros detalles que debamos saber.">
        {(a) => <Textarea {...a} maxLength={500} value={draft.decorationNotes} onChange={(e) => update({ decorationNotes: e.target.value })} />}
      </FormField>
    </div>
  );
}

export function MessageStep({ draft, update, errors }: StepProps) {
  return (
    <FormField id="cfg-message" label="Mensaje sobre el pastel (opcional)" error={errors.message} hint={`${draft.message.length} de 60 caracteres. Déjalo vacío si no quieres mensaje.`}>
      {(a) => <Input {...a} maxLength={60} value={draft.message} onChange={(e) => update({ message: e.target.value })} placeholder="Feliz cumpleaños, Sofía" />}
    </FormField>
  );
}
