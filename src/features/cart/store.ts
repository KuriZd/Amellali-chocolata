"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { MAX_CART_LINES, MAX_LINE_QUANTITY, type CartLineInput } from "./schemas";

/** Línea del carrito. Nombre y precio son solo una referencia visual: el servidor recalcula todo. */
export interface CartLine extends CartLineInput {
  key: string;
  slug: string;
  name: string;
  variantName: string;
  optionNames: string[];
  displayUnitPrice: string;
}

interface CartState {
  lines: CartLine[];
  add: (line: Omit<CartLine, "key">) => void;
  setQuantity: (key: string, quantity: number) => void;
  remove: (key: string) => void;
  clear: () => void;
}

export const lineKey = (l: Pick<CartLineInput, "productId" | "variantId" | "optionIds">) => [l.productId, l.variantId, ...[...l.optionIds].sort()].join(":");
const clampQty = (n: number) => Math.min(MAX_LINE_QUANTITY, Math.max(1, Math.trunc(n)));

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      add: (line) =>
        set((state) => {
          const key = lineKey(line);
          const existing = state.lines.find((l) => l.key === key);
          if (existing) return { lines: state.lines.map((l) => (l.key === key ? { ...l, ...line, key, quantity: clampQty(l.quantity + line.quantity) } : l)) };
          if (state.lines.length >= MAX_CART_LINES) return state;
          return { lines: [...state.lines, { ...line, key, quantity: clampQty(line.quantity) }] };
        }),
      setQuantity: (key, quantity) => set((state) => ({ lines: state.lines.map((l) => (l.key === key ? { ...l, quantity: clampQty(quantity) } : l)) })),
      remove: (key) => set((state) => ({ lines: state.lines.filter((l) => l.key !== key) })),
      clear: () => set({ lines: [] }),
    }),
    { name: "al-carrito-v1", storage: createJSONStorage(() => localStorage), version: 1 },
  ),
);

export const cartCount = (lines: readonly CartLine[]) => lines.reduce((n, l) => n + l.quantity, 0);
export const toCartInput = (lines: readonly CartLine[]): CartLineInput[] => lines.map(({ productId, variantId, optionIds, quantity }) => ({ productId, variantId, optionIds, quantity }));
