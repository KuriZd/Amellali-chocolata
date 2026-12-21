import type { AvailableDay } from "@/features/checkout/types";

export interface QuotedLine {
  productId: string;
  variantId: string;
  optionIds: string[];
  quantity: number;
  slug: string;
  productName: string;
  variantName: string;
  optionNames: string[];
  unitPrice: string;
  lineTotal: string;
  issue: string | null;
}

export interface CartQuote {
  lines: QuotedLine[];
  subtotal: string;
  deliveryFee: string | null;
  deliveryZone: string | null;
  deliveryAvailable: boolean | null;
  total: string;
  deposit: string;
  depositPercent: number;
  hasIssues: boolean;
  availability: AvailableDay[];
}
