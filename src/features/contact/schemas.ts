import { z } from "zod";
import { normalizeMxPhone } from "@/lib/phone";

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Ingresa tu nombre").max(120),
  email: z.string().trim().toLowerCase().pipe(z.email("Ingresa un correo válido")),
  phone: z
    .string()
    .trim()
    .optional()
    .transform((v, ctx) => {
      if (!v) return undefined;
      const n = normalizeMxPhone(v);
      if (!n) {
        ctx.addIssue({ code: "custom", message: "Ingresa un teléfono de 10 dígitos" });
        return z.NEVER;
      }
      return n;
    }),
  subject: z.string().trim().min(3, "Escribe un asunto").max(120),
  message: z.string().trim().min(10, "Cuéntanos un poco más (mínimo 10 caracteres)").max(2000),
  privacyAccepted: z.literal(true, { error: "Debes aceptar el aviso de privacidad" }),
  /** Campo trampa para bots: debe llegar vacío. */
  website: z.string().max(0).optional(),
});

export type ContactInput = z.input<typeof contactSchema>;
export type ContactData = z.output<typeof contactSchema>;
