import type { ReactNode } from "react";
import type { CartQuote } from "@/features/cart/quote-types";
import type { CartLine } from "@/features/cart/store";
import { cn } from "@/lib/cn";
import { dec } from "@/lib/domain/decimal";
import { formatMoney } from "@/lib/domain/money";

interface OrderSummaryProps {
  lines: readonly CartLine[];
  quote: CartQuote | null;
  method: "PICKUP" | "DELIVERY";
  loading: boolean;
  children: ReactNode;
}

export function OrderSummary({ lines, quote, method, loading, children }: OrderSummaryProps) {
  const shipping = method === "PICKUP" ? "Sin costo" : quote?.deliveryFee ? formatMoney(quote.deliveryFee) : "Escribe tu código postal";
  const total = method === "DELIVERY" && quote && !quote.deliveryFee ? null : quote?.total;
  const subtotal = quote?.subtotal ?? lines.reduce((acc, l) => acc.plus(dec(l.displayUnitPrice).times(l.quantity)), dec(0)).toFixed(2);
  return (
    <aside aria-label="Resumen del pedido" className="space-y-6 lg:sticky lg:top-24 lg:self-start">
      <h2 className="text-3xl">Tu pedido</h2>
      <ul className="divide-y divide-beige-strong border-y border-beige-strong text-sm">
        {lines.map((l) => (
          <li key={l.key} className="flex justify-between gap-4 py-3">
            <span>
              {l.quantity} × {l.name}
              <span className="block text-chocolate-soft">{[l.variantName, ...l.optionNames].filter(Boolean).join(", ")}</span>
            </span>
          </li>
        ))}
      </ul>
      <dl className={cn("space-y-2.5 text-sm transition-opacity", loading && "opacity-60")} aria-busy={loading}>
        <div className="flex justify-between">
          <dt>Subtotal</dt>
          <dd className="tabular-nums">{formatMoney(subtotal)}</dd>
        </div>
        <div className="flex justify-between">
          <dt>Envío</dt>
          <dd className="tabular-nums">{shipping}</dd>
        </div>
        <div className="flex justify-between border-t border-beige-strong pt-3 font-serif text-2xl">
          <dt>Total</dt>
          <dd className="tabular-nums">{total ? formatMoney(total) : "—"}</dd>
        </div>
        {quote && total ? (
          <div className="flex justify-between text-chocolate-soft">
            <dt>Anticipo ({quote.depositPercent} %)</dt>
            <dd className="tabular-nums">{formatMoney(quote.deposit)}</dd>
          </div>
        ) : null}
      </dl>
      {children}
    </aside>
  );
}
