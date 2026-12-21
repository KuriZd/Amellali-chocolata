import { z } from "zod";
import { customerSchema } from "@/features/checkout/schemas";

export const MAX_REFERENCE_IMAGES = 3;

/** Validación por paso del configurador (MASTER_PROMPT §7.6). Los mismos esquemas se usan en servidor. */
export const stepSchemas = {
  type: z.object({ productId: z.uuid({ error: "Elige un tipo de pastel" }) }),
  size: z.object({ variantId: z.uuid({ error: "Elige un tamaño" }) }),
  flavor: z.object({ flavorOptionId: z.uuid().optional() }),
  filling: z.object({ fillingOptionId: z.uuid().optional() }),
  frosting: z.object({ frostingOptionId: z.uuid().optional() }),
  decoration: z.object({
    decorationOptionIds: z.array(z.uuid()).max(6).default([]),
    theme: z.string().trim().min(2, "Describe la temática o el estilo").max(120),
    decorationNotes: z.string().trim().max(500).optional(),
  }),
  message: z.object({ message: z.string().trim().max(60, "Máximo 60 caracteres").optional() }),
  references: z.object({ referenceImageIds: z.array(z.uuid()).max(MAX_REFERENCE_IMAGES).default([]) }),
  delivery: z
    .object({
      eventDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Elige la fecha del evento"),
      deliveryMethod: z.enum(["PICKUP", "DELIVERY"]),
      postalCode: z.string().trim().regex(/^\d{5}$/, "Código postal de 5 dígitos").optional(),
      instructions: z.string().trim().max(1000).optional(),
    })
    .superRefine((v, ctx) => {
      if (v.deliveryMethod === "DELIVERY" && !v.postalCode) ctx.addIssue({ code: "custom", path: ["postalCode"], message: "Ingresa el código postal de entrega" });
    }),
  contact: z.object({
    customer: customerSchema,
    marketingConsent: z.boolean().default(false),
    privacyAccepted: z.literal(true, { error: "Debes aceptar el aviso de privacidad" }),
  }),
} as const;

export type ConfiguratorStep = keyof typeof stepSchemas;
export const CONFIGURATOR_STEPS: readonly { key: ConfiguratorStep; title: string }[] = [
  { key: "type", title: "Tipo de pastel" },
  { key: "size", title: "Tamaño y porciones" },
  { key: "flavor", title: "Sabor del bizcocho" },
  { key: "filling", title: "Relleno" },
  { key: "frosting", title: "Cobertura" },
  { key: "decoration", title: "Decoración y temática" },
  { key: "message", title: "Mensaje" },
  { key: "references", title: "Imágenes de referencia" },
  { key: "delivery", title: "Fecha y entrega" },
  { key: "contact", title: "Tus datos y resumen" },
];

export const quotationRequestSchema = stepSchemas.type
  .extend(stepSchemas.size.shape)
  .extend(stepSchemas.flavor.shape)
  .extend(stepSchemas.filling.shape)
  .extend(stepSchemas.frosting.shape)
  .extend(stepSchemas.decoration.shape)
  .extend(stepSchemas.message.shape)
  .extend(stepSchemas.references.shape)
  .extend({ delivery: stepSchemas.delivery })
  .extend(stepSchemas.contact.shape)
  .extend({ idempotencyKey: z.uuid() });

export type QuotationRequestInput = z.input<typeof quotationRequestSchema>;
export type QuotationRequestData = z.output<typeof quotationRequestSchema>;
