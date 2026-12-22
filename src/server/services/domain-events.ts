import "server-only";
import type { Prisma } from "@/generated/prisma/client";

export type DomainEventType = "order.received" | "quotation.requested" | "contact.received";

/** Outbox: el evento se guarda en la misma transacción que el cambio; el worker lo despacha (fase 8). */
export async function recordDomainEvent(tx: Prisma.TransactionClient, type: DomainEventType, aggregateId: string, payload: Prisma.InputJsonObject): Promise<void> {
  await tx.domainEvent.create({ data: { type, aggregateId, payload } });
}
