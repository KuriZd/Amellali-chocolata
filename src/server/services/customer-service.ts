import "server-only";
import type { Prisma } from "@/generated/prisma/client";

export interface CustomerContact {
  name: string;
  phone: string | null;
  email: string | null;
}

/**
 * Busca al cliente por correo o teléfono normalizado; si no existe lo crea.
 * No sobrescribe datos existentes con lo enviado desde el portal público.
 */
export async function findOrCreateCustomer(tx: Prisma.TransactionClient, contact: CustomerContact): Promise<string> {
  const or: Prisma.CustomerWhereInput[] = [];
  if (contact.email) or.push({ email: contact.email });
  if (contact.phone) or.push({ phone: contact.phone });
  if (or.length > 0) {
    const existing = await tx.customer.findFirst({ where: { OR: or, isActive: true }, orderBy: { createdAt: "asc" }, select: { id: true } });
    if (existing) return existing.id;
  }
  const created = await tx.customer.create({ data: { name: contact.name, phone: contact.phone, email: contact.email }, select: { id: true } });
  return created.id;
}

export async function recordConsent(tx: Prisma.TransactionClient, customerId: string, channels: readonly ("EMAIL" | "WHATSAPP")[], source: string): Promise<void> {
  if (channels.length === 0) return;
  await tx.customerConsent.createMany({ data: channels.map((channel) => ({ customerId, channel, granted: true, source })) });
}
