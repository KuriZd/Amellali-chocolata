import { z } from "zod";
import { normalizeMxPhone } from "@/lib/phone";
import { cartLineSchema, MAX_CART_LINES } from "@/features/cart/schemas";

export const phoneSchema = z
  .string()
  .trim()
  .min(1, "Ingresa tu teléfono")
  .transform((v, ctx) => {
    const normalized = normalizeMxPhone(v);
    if (!normalized) {
      ctx.addIssue({ code: "custom", message: "Ingresa un teléfono de 10 dígitos" });
      return z.NEVER;
    }
    return normalized;
  });

export const customerSchema = z.object({
  name: z.string().trim().min(2, "Ingresa tu nombre").max(120),
  phone: phoneSchema,
  email: z.string().trim().toLowerCase().pipe(z.email("Ingresa un correo válido")).pipe(z.string().max(254)),
});

export const addressSchema = z.object({
  street: z.string().trim().min(3, "Ingresa calle y número").max(200),
  neighborhood: z.string().trim().max(120).optional(),
  city: z.string().trim().min(2, "Ingresa la ciudad").max(120),
  state: z.string().trim().min(2, "Ingresa el estado").max(120),
  postalCode: z.string().trim().regex(/^\d{5}$/, "Código postal de 5 dígitos"),
  references: z.string().trim().max(300).optional(),
});

export const checkoutSchema = z
  .object({
    lines: z.array(cartLineSchema).min(1, "El carrito está vacío").max(MAX_CART_LINES),
    customer: customerSchema,
    deliveryMethod: z.enum(["PICKUP", "DELIVERY"]),
    address: addressSchema.optional(),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Elige una fecha"),
    slot: z.string().regex(/^\d{2}:\d{2}$/, "Elige un horario"),
    notes: z.string().trim().max(500).optional(),
    paymentMethodKey: z.string().min(1, "Elige un método de pago").max(40),
    marketingConsent: z.boolean().default(false),
    privacyAccepted: z.literal(true, { error: "Debes aceptar el aviso de privacidad" }),
    idempotencyKey: z.uuid(),
  })
  .superRefine((v, ctx) => {
    if (v.deliveryMethod === "DELIVERY" && !v.address) ctx.addIssue({ code: "custom", path: ["address"], message: "Ingresa la dirección de entrega" });
  });

export type CheckoutInput = z.input<typeof checkoutSchema>;
export type CheckoutData = z.output<typeof checkoutSchema>;
