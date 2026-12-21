"use client";

import { useEffect, useState } from "react";
import { apiRequest, errorMessage } from "@/lib/client/api";
import type { CartQuote } from "./quote-types";
import type { CartLine } from "./store";
import { toCartInput } from "./store";

const DEBOUNCE_MS = 300;

export interface CartQuoteState {
  quote: CartQuote | null;
  error: string | null;
  loading: boolean;
}

/** Cotiza el carrito en el servidor cada vez que cambia (precios, disponibilidad, envío y fechas). */
export function useCartQuote(lines: readonly CartLine[], postalCode?: string, enabled = true): CartQuoteState {
  const [state, setState] = useState<CartQuoteState>({ quote: null, error: null, loading: false });
  const payload = JSON.stringify({ lines: toCartInput(lines), postalCode: postalCode && /^\d{5}$/.test(postalCode) ? postalCode : undefined });

  useEffect(() => {
    if (!enabled || lines.length === 0) return;
    let cancelled = false;
    const timer = setTimeout(async () => {
      setState((s) => ({ ...s, loading: true }));
      try {
        const quote = await apiRequest<CartQuote>("/api/cart/quote", { json: JSON.parse(payload) });
        if (!cancelled) setState({ quote, error: null, loading: false });
      } catch (error) {
        if (!cancelled) setState((s) => ({ ...s, error: errorMessage(error), loading: false }));
      }
    }, DEBOUNCE_MS);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
    // payload resume lines y código postal.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [payload, enabled]);

  return state;
}
