import "server-only";
import type { ContactData } from "@/features/contact/schemas";
import { db } from "@/server/db/client";
import { enforceRateLimit, MemoryRateLimiter, type RateLimiter } from "@/server/security/rate-limit";
import { findOrCreateCustomer } from "./customer-service";
import { recordDomainEvent } from "./domain-events";

const globalLimiters = globalThis as unknown as { contactLimiter?: RateLimiter };
const contactLimiter: RateLimiter = (globalLimiters.contactLimiter ??= new MemoryRateLimiter(5, 60 * 60 * 1000));

/** Mensaje del formulario de contacto → conversación en la bandeja (canal formulario web). */
export async function submitContactMessage(input: ContactData, ipAddress: string | null): Promise<void> {
  await enforceRateLimit(contactLimiter, `contact:${ipAddress ?? "desconocida"}`);
  await db.$transaction(async (tx) => {
    const customerId = await findOrCreateCustomer(tx, { name: input.name, email: input.email, phone: input.phone ?? null });
    const conversation = await tx.conversation.create({
      data: { channel: "WEB_FORM", status: "OPEN", subject: input.subject, customerId, unreadCount: 1, lastMessageAt: new Date(), messages: { create: { direction: "INBOUND", body: input.message } } },
    });
    await recordDomainEvent(tx, "contact.received", conversation.id, { subject: input.subject });
  });
}
