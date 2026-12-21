"use client";

import { Minus, Plus } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { MAX_LINE_QUANTITY } from "@/features/cart/schemas";
import { useCart, type CartLine } from "@/features/cart/store";
import { useCartQuote } from "@/features/cart/use-cart-quote";
import { cn } from "@/lib/cn";
import { useHydrated } from "@/lib/client/use-hydrated";
import { dec } from "@/lib/domain/decimal";
import { formatMoney } from "@/lib/domain/money";

function QuantityStepper({ line }: { line: CartLine }) {
  const setQuantity = useCart((s) => s.setQuantity);
  const btn = "inline-flex size-9 items-center justify-center disabled:opacity-40";
  return (
    <div className="inline-flex items-center rounded-[var(--radius)] border border-beige-strong">
      <button type="button" className={btn} onClick={() => setQuantity(line.key, line.quantity - 1)} disabled={line.quantity <= 1} aria-label={`Quitar una unidad de ${line.name}`}>
        <Minus aria-hidden="true" className="size-3.5" />
      </button>
      <span className="w-8 text-center text-sm tabular-nums" aria-label={`Cantidad: ${line.quantity}`}>
        {line.quantity}
      </span>
      <button type="button" className={btn} onClick={() => setQuantity(line.key, line.quantity + 1)} disabled={line.quantity >= MAX_LINE_QUANTITY} aria-label={`Agregar una unidad de ${line.name}`}>
        <Plus aria-hidden="true" className="size-3.5" />
      </button>
    </div>
  );
}

export function CartView() {
  const hydrated = useHydrated();
  const lines = useCart((s) => s.lines);
  const remove = useCart((s) => s.remove);
  const { quote, error, loading } = useCartQuote(lines, undefined, hydrated);

  if (!hydrated) return <p className="text-chocolate-soft">Cargando tu carrito…</p>;
  if (lines.length === 0)
    return (
      <div className="max-w-md">
        <p className="text-lg leading-relaxed text-chocolate-soft">Tu carrito está vacío. Agrega piezas del catálogo o diseña un pastel a tu medida.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/catalogo" className={buttonVariants()}>
            Ver el catálogo
          </Link>
          <Link href="/personaliza" className={buttonVariants({ variant: "secondary" })}>
            Diseñar mi pastel
          </Link>
        </div>
      </div>
    );

  const quoted = (line: CartLine) => quote?.lines.find((q) => q.productId === line.productId && q.variantId === line.variantId && q.optionIds.join() === line.optionIds.join());
  const fallbackSubtotal = lines.reduce((acc, l) => acc.plus(dec(l.displayUnitPrice).times(l.quantity)), dec(0));

  return (
    <div className="grid gap-14 lg:grid-cols-[1.6fr_1fr] lg:gap-20">
      <ul className="divide-y divide-beige-strong border-y border-beige-strong">
        {lines.map((line) => {
          const q = quoted(line);
          return (
            <li key={line.key} className="grid gap-4 py-6 sm:grid-cols-[1fr_auto]">
              <div>
                <h2 className="text-2xl">
                  <Link href={`/catalogo/${line.slug}`} className="underline-offset-4 hover:underline">
                    {q?.productName ?? line.name}
                  </Link>
                </h2>
                <p className="mt-1 text-sm text-chocolate-soft">{[line.variantName, ...line.optionNames].filter(Boolean).join(", ")}</p>
                {q?.issue ? <p className="mt-2 text-sm text-danger">{q.issue}</p> : null}
                <div className="mt-4 flex items-center gap-5">
                  <QuantityStepper line={line} />
                  <button type="button" onClick={() => remove(line.key)} className="text-sm text-chocolate-soft underline-offset-4 hover:text-chocolate hover:underline">
                    Quitar
                  </button>
                </div>
              </div>
              <p className="font-serif text-2xl tabular-nums sm:text-right">{formatMoney(q ? q.lineTotal : dec(line.displayUnitPrice).times(line.quantity))}</p>
            </li>
          );
        })}
      </ul>
      <aside aria-label="Resumen" className="lg:sticky lg:top-24 lg:self-start">
        <h2 className="text-3xl">Resumen</h2>
        <dl className={cn("mt-6 space-y-3 text-sm transition-opacity", loading && "opacity-60")} aria-busy={loading}>
          <div className="flex justify-between">
            <dt>Subtotal</dt>
            <dd className="tabular-nums">{formatMoney(quote?.subtotal ?? fallbackSubtotal)}</dd>
          </div>
          <div className="flex justify-between text-chocolate-soft">
            <dt>Envío</dt>
            <dd>Se calcula con tu código postal</dd>
          </div>
          {quote ? (
            <div className="flex justify-between border-t border-beige-strong pt-3">
              <dt>Anticipo para reservar ({quote.depositPercent} %)</dt>
              <dd className="tabular-nums">{formatMoney(quote.deposit)}</dd>
            </div>
          ) : null}
        </dl>
        {error ? (
          <p role="alert" className="mt-4 text-sm text-danger">
            {error}
          </p>
        ) : null}
        {quote?.hasIssues ? <p className="mt-4 text-sm text-danger">Quita los productos marcados para continuar.</p> : null}
        {quote?.hasIssues || !quote ? (
          <span aria-disabled="true" className={buttonVariants({ size: "lg", className: "pointer-events-none mt-8 w-full opacity-50" })}>
            Continuar con el pedido
          </span>
        ) : (
          <Link href="/checkout" className={buttonVariants({ size: "lg", className: "mt-8 w-full" })}>
            Continuar con el pedido
          </Link>
        )}
        <Link href="/catalogo" className="mt-4 block text-center text-sm underline-offset-4 hover:underline">
          Seguir comprando
        </Link>
      </aside>
    </div>
  );
}
