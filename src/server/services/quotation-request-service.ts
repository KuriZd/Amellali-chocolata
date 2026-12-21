import "server-only";
import { Prisma } from "@/generated/prisma/client";
import type { QuotationRequestData } from "@/features/configurator/schemas";
import { dec } from "@/lib/domain/decimal";
import { generateFolio } from "@/lib/domain/folio";
import { unitPrice } from "@/lib/domain/pricing";
import { ConflictError, ValidationError } from "@/lib/errors";
import { db } from "@/server/db/client";
import { recordAudit } from "./audit";
import { findOrCreateCustomer, recordConsent } from "./customer-service";
import { recordDomainEvent } from "./domain-events";
import { findDeliveryZone, getAvailability } from "./scheduling-service";
import { getBusinessInfo } from "./settings-service";

const ATTACHMENT_MAX_AGE_MS = 24 * 3_600_000;

export interface CreatedQuotationRequest {
  folio: string;
  estimatedTotal: string;
}

/**
 * Registra la solicitud del configurador como cotización en borrador. El presupuesto es estimado:
 * administración revisa el diseño y confirma el precio definitivo (MASTER_PROMPT §7.6).
 */
export async function createQuotationRequest(input: QuotationRequestData, meta: { ipAddress: string | null; userAgent: string | null }): Promise<CreatedQuotationRequest> {
  const previous = await db.quotation.findUnique({ where: { idempotencyKey: input.idempotencyKey }, select: { folio: true, total: true } });
  if (previous) return { folio: previous.folio, estimatedTotal: previous.total.toFixed(2) };

  const product = await db.product.findFirst({ where: { id: input.productId, isCustomizable: true, status: "PUBLISHED", isActive: true }, include: { variants: true, options: true } });
  if (!product) throw new ValidationError("El tipo de pastel elegido no está disponible");
  const variant = product.variants.find((v) => v.id === input.variantId && v.isActive);
  if (!variant) throw new ValidationError("El tamaño elegido no está disponible");
  const pick = (id: string | undefined, type: string) => {
    if (!id) return null;
    const o = product.options.find((x) => x.id === id && x.isActive && x.type === type);
    if (!o) throw new ValidationError("Una de las opciones elegidas no está disponible");
    return o;
  };
  const flavor = pick(input.flavorOptionId, "FLAVOR");
  const filling = pick(input.fillingOptionId, "FILLING");
  const frosting = pick(input.frostingOptionId, "FROSTING");
  const decorations = [...new Set(input.decorationOptionIds)].map((id) => pick(id, "DECORATION")!);
  const chosen = [flavor, filling, frosting, ...decorations].filter((o) => o !== null);
  const estimate = unitPrice(product.basePrice, variant.priceDelta, chosen.map((o) => o.priceDelta));

  const available = await getAvailability(product.prepTimeHours, product.productionUnits);
  if (!available.some((d) => d.date === input.delivery.eventDate)) throw new ConflictError("No tenemos disponibilidad para esa fecha. Elige otra fecha.");
  const zone = input.delivery.deliveryMethod === "DELIVERY" && input.delivery.postalCode ? await findDeliveryZone(input.delivery.postalCode) : null;

  const attachments = input.referenceImageIds.length
    ? await db.mediaFile.findMany({ where: { id: { in: input.referenceImageIds }, visibility: "PRIVATE", createdAt: { gte: new Date(Date.now() - ATTACHMENT_MAX_AGE_MS) }, quotationAttachments: { none: {} }, orderAttachments: { none: {} } }, select: { id: true } })
    : [];
  if (attachments.length !== new Set(input.referenceImageIds).size) throw new ValidationError("Alguna imagen de referencia ya no es válida. Vuelve a cargarla.");

  const info = await getBusinessInfo();
  const request: Prisma.InputJsonObject = {
    origen: "configurador web",
    tipo: product.name,
    tamano: variant.name,
    porciones: variant.servings,
    sabor: flavor?.name ?? null,
    relleno: filling?.name ?? null,
    cobertura: frosting?.name ?? null,
    decoraciones: decorations.map((d) => d.name),
    tematica: input.theme,
    notasDecoracion: input.decorationNotes ?? null,
    mensaje: input.message ?? null,
    fechaEvento: input.delivery.eventDate,
    entrega: input.delivery.deliveryMethod,
    codigoPostal: input.delivery.postalCode ?? null,
    zonaCobertura: input.delivery.deliveryMethod === "DELIVERY" ? (zone?.name ?? "Sin cobertura registrada: confirmar") : null,
    instrucciones: input.delivery.instructions ?? null,
    presupuestoEstimado: estimate.toFixed(2),
  };

  try {
    return await db.$transaction(async (tx) => {
      const customerId = await findOrCreateCustomer(tx, { name: input.customer.name, phone: input.customer.phone, email: input.customer.email });
      if (input.marketingConsent) await recordConsent(tx, customerId, ["EMAIL", "WHATSAPP"], "Configurador web");
      const conversation = await tx.conversation.create({
        data: { channel: "WEB_FORM", status: "OPEN", subject: `Solicitud de cotización: ${product.name}`, customerId, unreadCount: 1, lastMessageAt: new Date(), messages: { create: { direction: "INBOUND", body: `Solicitud desde el configurador: ${product.name} (${variant.name}), temática "${input.theme}", fecha ${input.delivery.eventDate}.` } } },
      });
      const quotation = await tx.quotation.create({
        data: {
          folio: generateFolio("CT", new Date(), info.timezone),
          customerId,
          conversationId: conversation.id,
          status: "DRAFT",
          request,
          subtotal: estimate.toFixed(2),
          total: estimate.toFixed(2),
          depositRequired: estimate.times(dec(info.depositPercent)).dividedBy(100).toFixed(2),
          eventDate: new Date(`${input.delivery.eventDate}T18:00:00.000Z`),
          notes: "Presupuesto estimado por el configurador; requiere revisión y aprobación de precio.",
          idempotencyKey: input.idempotencyKey,
          items: { create: { productId: product.id, variantId: variant.id, description: `${product.name} · ${variant.name}`, quantity: 1, unitPrice: estimate.toFixed(2), lineTotal: estimate.toFixed(2) } },
          statusHistory: { create: { toStatus: "DRAFT", note: "Solicitud recibida desde el configurador" } },
          attachments: { create: attachments.map((a) => ({ mediaFileId: a.id })) },
        },
        select: { id: true, folio: true },
      });
      await recordDomainEvent(tx, "quotation.requested", quotation.id, { folio: quotation.folio });
      await recordAudit({ action: "quotation.requested", entityType: "quotation", entityId: quotation.id, after: { folio: quotation.folio, estimate: estimate.toFixed(2) }, ...meta }, tx);
      return { folio: quotation.folio, estimatedTotal: estimate.toFixed(2) };
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      const existing = await db.quotation.findUnique({ where: { idempotencyKey: input.idempotencyKey }, select: { folio: true, total: true } });
      if (existing) return { folio: existing.folio, estimatedTotal: existing.total.toFixed(2) };
    }
    throw error;
  }
}
