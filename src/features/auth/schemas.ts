import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email("Ingresa un correo válido")).pipe(z.string().max(254)),
  password: z.string().min(1, "Ingresa tu contraseña").max(256),
});

export type LoginInput = z.infer<typeof loginSchema>;
