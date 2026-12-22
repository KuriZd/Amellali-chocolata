import { z } from "zod";

export const trackingLookupSchema = z.object({
  folio: z.string().trim().toUpperCase().regex(/^AL-\d{6}-[2-9A-HJ-NP-Z]{4}$/, "Revisa el folio (ejemplo: AL-261221-K7QM)"),
  phoneLast4: z.string().trim().regex(/^\d{4}$/, "Ingresa los últimos 4 dígitos de tu teléfono"),
});

export const trackingTokenSchema = z.string().regex(/^[A-Za-z0-9_-]{43}$/);

export type TrackingLookupInput = z.infer<typeof trackingLookupSchema>;
