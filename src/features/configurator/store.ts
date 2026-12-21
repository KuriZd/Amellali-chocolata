"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { ConfiguratorStep } from "./schemas";

export interface ReferenceImage {
  id: string;
  name: string;
}

export interface ConfiguratorDraft {
  productId?: string;
  variantId?: string;
  flavorOptionId?: string;
  fillingOptionId?: string;
  frostingOptionId?: string;
  decorationOptionIds: string[];
  theme: string;
  decorationNotes: string;
  message: string;
  referenceImages: ReferenceImage[];
  delivery: { eventDate: string; deliveryMethod: "PICKUP" | "DELIVERY"; postalCode: string; instructions: string };
  customer: { name: string; phone: string; email: string };
  marketingConsent: boolean;
  privacyAccepted: boolean;
}

export const emptyDraft = (): ConfiguratorDraft => ({
  decorationOptionIds: [],
  theme: "",
  decorationNotes: "",
  message: "",
  referenceImages: [],
  delivery: { eventDate: "", deliveryMethod: "PICKUP", postalCode: "", instructions: "" },
  customer: { name: "", phone: "", email: "" },
  marketingConsent: false,
  privacyAccepted: false,
});

interface ConfiguratorState {
  draft: ConfiguratorDraft;
  step: number;
  idempotencyKey: string;
  update: (patch: Partial<ConfiguratorDraft>) => void;
  chooseProduct: (productId: string) => void;
  setStep: (step: number) => void;
  reset: () => void;
}

/** Autoguardado local del configurador: si la persona cierra la página, retoma donde se quedó. */
export const useConfigurator = create<ConfiguratorState>()(
  persist(
    (set) => ({
      draft: emptyDraft(),
      step: 0,
      idempotencyKey: crypto.randomUUID(),
      update: (patch) => set((s) => ({ draft: { ...s.draft, ...patch } })),
      // Las opciones dependen del tipo de pastel: al cambiarlo se limpian.
      chooseProduct: (productId) =>
        set((s) => (s.draft.productId === productId ? s : { draft: { ...s.draft, productId, variantId: undefined, flavorOptionId: undefined, fillingOptionId: undefined, frostingOptionId: undefined, decorationOptionIds: [], delivery: { ...s.draft.delivery, eventDate: "" } } })),
      setStep: (step) => set({ step }),
      reset: () => set({ draft: emptyDraft(), step: 0, idempotencyKey: crypto.randomUUID() }),
    }),
    { name: "al-configurador-v1", storage: createJSONStorage(() => localStorage), version: 1 },
  ),
);

const blank = (v: string) => (v.trim() ? v : undefined);

/** Traduce el borrador a la forma que valida cada paso (cadenas vacías = sin dato). */
export function stepInput(key: ConfiguratorStep, d: ConfiguratorDraft): unknown {
  switch (key) {
    case "type":
      return { productId: d.productId };
    case "size":
      return { variantId: d.variantId };
    case "flavor":
      return { flavorOptionId: d.flavorOptionId };
    case "filling":
      return { fillingOptionId: d.fillingOptionId };
    case "frosting":
      return { frostingOptionId: d.frostingOptionId };
    case "decoration":
      return { decorationOptionIds: d.decorationOptionIds, theme: d.theme, decorationNotes: blank(d.decorationNotes) };
    case "message":
      return { message: blank(d.message) };
    case "references":
      return { referenceImageIds: d.referenceImages.map((r) => r.id) };
    case "delivery":
      return { ...d.delivery, postalCode: d.delivery.deliveryMethod === "DELIVERY" ? blank(d.delivery.postalCode) : undefined, instructions: blank(d.delivery.instructions) };
    case "contact":
      return { customer: d.customer, marketingConsent: d.marketingConsent, privacyAccepted: d.privacyAccepted };
  }
}
