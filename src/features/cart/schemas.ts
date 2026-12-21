import { z } from "zod";

export const MAX_CART_LINES = 20;
export const MAX_LINE_QUANTITY = 50;

export const cartLineSchema = z.object({
  productId: z.uuid(),
  variantId: z.uuid(),
  optionIds: z.array(z.uuid()).max(10).default([]),
  quantity: z.number().int().min(1).max(MAX_LINE_QUANTITY),
});

export const cartSchema = z.object({
  lines: z.array(cartLineSchema).min(1, "El carrito está vacío").max(MAX_CART_LINES),
  postalCode: z.string().regex(/^\d{5}$/).optional(),
});

export type CartLineInput = z.infer<typeof cartLineSchema>;
