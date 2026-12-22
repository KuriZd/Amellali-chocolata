"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { useCart } from "@/features/cart/store";
import { MAX_LINE_QUANTITY } from "@/features/cart/schemas";
import { OPTION_TYPE_LABELS, type OptionDTO, type OptionTypeDTO, type ProductDetailDTO } from "@/features/catalog/types";
import { cn } from "@/lib/cn";
import { formatMoney } from "@/lib/domain/money";
import { unitPrice } from "@/lib/domain/pricing";

const MULTI: ReadonlySet<OptionTypeDTO> = new Set(["DECORATION"]);
const pill = "flex cursor-pointer items-center justify-between gap-4 rounded-[var(--radius)] border border-beige-strong px-4 py-3 text-sm transition-colors hover:border-chocolate/60 has-[:checked]:border-chocolate has-[:checked]:bg-cream has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-gold-deep";
const delta = (d: string) => (Number(d) > 0 ? `+ ${formatMoney(d)}` : "Incluido");

type Purchase = Pick<ProductDetailDTO, "id" | "slug" | "name" | "basePrice" | "variants" | "options" | "isAvailable">;

export function ProductPurchase({ product }: { product: Purchase }) {
  const uid = useId();
  const add = useCart((s) => s.add);
  const [variantId, setVariantId] = useState(product.variants.find((v) => v.isDefault)?.id ?? product.variants[0]?.id ?? "");
  const [picked, setPicked] = useState<Record<string, string[]>>({});
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const groups = Object.entries(Object.groupBy(product.options, (o) => o.type)) as [OptionTypeDTO, OptionDTO[]][];
  const variant = product.variants.find((v) => v.id === variantId);
  const chosen = product.options.filter((o) => picked[o.type]?.includes(o.id));
  const price = variant ? unitPrice(product.basePrice, variant.priceDelta, chosen.map((o) => o.priceDelta)) : null;

  const toggle = (type: OptionTypeDTO, id: string) => {
    setAdded(false);
    setPicked((prev) => {
      const current = prev[type] ?? [];
      if (MULTI.has(type)) return { ...prev, [type]: current.includes(id) ? current.filter((x) => x !== id) : [...current, id] };
      return { ...prev, [type]: current.includes(id) ? [] : [id] };
    });
  };

  const onAdd = () => {
    if (!variant || !price) return;
    add({ productId: product.id, variantId: variant.id, optionIds: chosen.map((o) => o.id), quantity, slug: product.slug, name: product.name, variantName: variant.name, optionNames: chosen.map((o) => o.name), displayUnitPrice: price.toFixed(2) });
    setAdded(true);
  };

  return (
    <div className="space-y-8">
      {product.variants.length > 1 ? (
        <fieldset>
          <legend className="text-sm font-medium">Tamaño</legend>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {product.variants.map((v) => (
              <label key={v.id} className={pill}>
                <span>
                  <input type="radio" name={`${uid}-variant`} value={v.id} checked={variantId === v.id} onChange={() => (setVariantId(v.id), setAdded(false))} className="sr-only" />
                  {v.name}
                  {v.servings ? <span className="block text-xs text-chocolate-soft">{v.servings} porciones</span> : null}
                </span>
                <span className="text-chocolate-soft tabular-nums">{formatMoney(unitPrice(product.basePrice, v.priceDelta, []))}</span>
              </label>
            ))}
          </div>
        </fieldset>
      ) : null}

      {groups.map(([type, options]) => (
        <fieldset key={type}>
          <legend className="text-sm font-medium">
            {OPTION_TYPE_LABELS[type]} <span className="font-normal text-chocolate-soft">{MULTI.has(type) ? "(opcional, puedes elegir varias)" : "(opcional)"}</span>
          </legend>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {options.map((o) => (
              <label key={o.id} className={pill}>
                <span>
                  <input type="checkbox" checked={picked[type]?.includes(o.id) ?? false} onChange={() => toggle(type, o.id)} className="sr-only" />
                  {o.name}
                </span>
                <span className="text-chocolate-soft tabular-nums">{delta(o.priceDelta)}</span>
              </label>
            ))}
          </div>
        </fieldset>
      ))}

      <div className="flex flex-wrap items-end gap-6 border-t border-beige-strong pt-6">
        <div>
          <label htmlFor={`${uid}-qty`} className="text-sm font-medium">
            Cantidad
          </label>
          <input id={`${uid}-qty`} type="number" inputMode="numeric" min={1} max={MAX_LINE_QUANTITY} value={quantity} onChange={(e) => (setQuantity(Math.min(MAX_LINE_QUANTITY, Math.max(1, Number(e.target.value) || 1))), setAdded(false))} className="mt-2 block h-11 w-20 rounded-[var(--radius)] border border-beige-strong bg-cream px-3 text-sm tabular-nums focus-visible:border-chocolate focus-visible:outline-none" />
        </div>
        <p className="ml-auto text-right">
          <span className="block text-xs text-chocolate-soft">Total estimado</span>
          <span className="font-serif text-4xl tabular-nums" aria-live="polite">
            {price ? formatMoney(price.times(quantity)) : "—"}
          </span>
        </p>
      </div>

      {product.isAvailable ? (
        <Button size="lg" className="w-full" onClick={onAdd} disabled={!variant}>
          Agregar al carrito
        </Button>
      ) : (
        <p className="rounded-[var(--radius)] border border-beige-strong px-4 py-3 text-sm text-warning">Agotado por ahora. Vuelve pronto o escríbenos para encargarlo.</p>
      )}
      <div aria-live="polite" className={cn("text-sm", !added && "sr-only")}>
        {added ? (
          <p className="flex flex-wrap items-center justify-between gap-3 border-l-2 border-sage-deep bg-cream px-4 py-3">
            Agregado al carrito.
            <Link href="/carrito" className={buttonVariants({ size: "sm", variant: "secondary" })}>
              Ver carrito
            </Link>
          </p>
        ) : null}
      </div>
      <p className="text-xs leading-relaxed text-chocolate-soft">El precio final se confirma al enviar el pedido, con la fecha y el envío elegidos.</p>
    </div>
  );
}
