import type { PrismaClient } from "../../src/generated/prisma/client";
import { marginOnSales, suggestedPrice } from "../../src/lib/domain/costing";
import { dec, roundMoney, type Dec } from "../../src/lib/domain/decimal";
import type { OrderStatusKey } from "../../src/lib/domain/order-status";
import { CUSTOMERS, PRODUCTS } from "./data";
import { addDays, toDateOnly, yymmdd } from "./dates";
import { catalogUnitCost, recipeRequirements, type CatalogIds } from "./catalog";
import type { InventorySimulation } from "./inventory-sim";
import type { PlannedOrder } from "./orders-plan";
import type { ReferenceIds } from "./reference";
import type { Rng } from "./rng";

const s = (d: { toString(): string }) => d.toString();
const HOUR = 3_600_000;
const ACTIVE_FOR_CAPACITY: OrderStatusKey[] = ["CONFIRMED", "IN_PREPARATION", "READY", "OUT_FOR_DELIVERY"];

async function seedCustomers(db: PrismaClient, rng: Rng, today: Date): Promise<string[]> {
  const ids: string[] = [];
  for (const [i, c] of CUSTOMERS.entries()) {
    const customer = await db.customer.create({
      data: {
        name: c.name,
        email: c.email,
        phone: c.phone,
        isDemo: true,
        birthday: i % 4 === 0 ? new Date(Date.UTC(1985 + (i % 15), i % 12, (i % 27) + 1)) : null,
        createdAt: addDays(today, -rng.int(60, 400)),
        addresses: { create: { label: "Casa", street: `Calle Demostración ${100 + i}`, neighborhood: "Colonia Ejemplo", city: "Ciudad de México", state: "CDMX", postalCode: i % 2 === 0 ? "06700" : "04100", isDefault: true } },
        consents: { create: [{ channel: "WHATSAPP", granted: i % 3 !== 0, source: "Formulario de pedido (demo)" }, { channel: "EMAIL", granted: i % 2 === 0, source: "Formulario de pedido (demo)" }] },
        preferences: i % 5 === 0 ? { create: [{ key: "sabor_favorito", value: rng.pick(["Chocolate", "Vainilla", "Frutos rojos"]) }] } : undefined,
      },
    });
    ids.push(customer.id);
  }
  // Posible duplicado intencional para la detección de duplicados (mismo teléfono, correo distinto).
  const dup = CUSTOMERS[3]!;
  ids.push((await db.customer.create({ data: { name: `${dup.name.split(" ")[0]} D.`, phone: dup.phone, email: "otro.correo@ejemplo.test", isDemo: true } })).id);
  return ids;
}

interface QuotationSpec { status: "DRAFT" | "SENT" | "IN_REVIEW" | "APPROVED" | "REJECTED" | "EXPIRED" | "CONVERTED"; path: string[]; order?: PlannedOrder; daysAgo: number }

async function seedQuotations(db: PrismaClient, rng: Rng, ref: ReferenceIds, catalog: CatalogIds, customerIds: string[], converted: PlannedOrder[], today: Date, now: Date): Promise<Map<string, string>> {
  const base = ["DRAFT", "SENT"];
  const specs: QuotationSpec[] = [
    { status: "DRAFT", path: ["DRAFT"], daysAgo: 1 },
    { status: "DRAFT", path: ["DRAFT"], daysAgo: 2 },
    { status: "SENT", path: base, daysAgo: 3 },
    { status: "SENT", path: base, daysAgo: 4 },
    { status: "IN_REVIEW", path: [...base, "IN_REVIEW"], daysAgo: 5 },
    { status: "APPROVED", path: [...base, "IN_REVIEW", "APPROVED"], daysAgo: 6 },
    { status: "REJECTED", path: [...base, "REJECTED"], daysAgo: 15 },
    { status: "EXPIRED", path: [...base, "EXPIRED"], daysAgo: 25 },
    ...converted.map((o) => ({ status: "CONVERTED" as const, path: [...base, "IN_REVIEW", "APPROVED", "CONVERTED"], order: o, daysAgo: Math.ceil((now.getTime() - o.createdAt.getTime()) / 86_400_000) })),
  ];
  const product = PRODUCTS.find((p) => p.sku === "PER-001")!;
  const orderQuote = new Map<string, string>();
  for (const [i, spec] of specs.entries()) {
    const createdAt = spec.order ? new Date(spec.order.createdAt.getTime() - 2 * HOUR) : addDays(now, -spec.daysAgo);
    const ingredientCost = dec(rng.int(320, 900));
    const laborHours = dec(rng.pick([3, 4, 5, 6]));
    const laborCost = laborHours.times(85);
    const decoration = dec(rng.pick([150, 250, 400]));
    const estimatedCost = ingredientCost.plus(laborCost).plus(decoration);
    const total = spec.order ? spec.order.subtotal.minus(spec.order.discount) : roundMoney(suggestedPrice(estimatedCost, 60).dividedBy(10).ceil().times(10));
    const customerId = spec.order ? customerIds[spec.order.customerIndex]! : customerIds[(i * 3) % CUSTOMERS.length]!;
    const variant = catalog.variantsBySku[product.sku]![i % 3]!;
    const history = spec.path.map((to, idx) => ({ fromStatus: idx === 0 ? null : (spec.path[idx - 1] as QuotationSpec["status"]), toStatus: to as QuotationSpec["status"], changedById: ref.userIdByRole.customer_service, createdAt: new Date(createdAt.getTime() + idx * 6 * HOUR) }));
    const snapshot = { total: s(total), estimatedCost: s(estimatedCost), laborCost: s(laborCost), decorationCost: s(decoration), items: [{ description: `${product.name} · ${variant.name}`, quantity: 1 }] };
    const versions = spec.status === "DRAFT" ? [] : spec.status === "IN_REVIEW" ? [{ version: 1, snapshot }, { version: 2, snapshot: { ...snapshot, note: "Ajuste de decoración solicitado por el cliente" } }] : [{ version: 1, snapshot }];
    const quotation = await db.quotation.create({
      data: {
        folio: `CT-${yymmdd(createdAt)}-${rng.code(4)}`,
        customerId,
        createdById: ref.userIdByRole.customer_service,
        status: spec.status,
        currentVersion: Math.max(1, versions.length),
        request: { origen: "configurador (demo)", tematica: rng.pick(["Floral", "Infantil", "Minimalista"]), porciones: variant.servings },
        subtotal: s(total),
        laborCost: s(laborCost),
        decorationCost: s(decoration),
        estimatedCost: s(estimatedCost),
        marginPercent: s(marginOnSales(total, estimatedCost).toDecimalPlaces(2)),
        total: s(total),
        depositRequired: s(roundMoney(total.times("0.5"))),
        eventDate: spec.order?.deliveryDate ?? addDays(today, 10 + i),
        validUntil: spec.status === "EXPIRED" ? addDays(now, -spec.daysAgo + 7) : addDays(createdAt, 7),
        isDemo: true,
        createdAt,
        items: { create: { productId: catalog.productIdBySku[product.sku]!, variantId: variant.id, description: `${product.name} · ${variant.name}`, quantity: 1, unitPrice: s(total), unitCost: s(estimatedCost), lineTotal: s(total) } },
        versions: { create: versions.map((v) => ({ ...v, createdAt })) },
        statusHistory: { create: history },
      },
    });
    if (spec.order) orderQuote.set(spec.order.id, quotation.id);
  }
  return orderQuote;
}

function statusTimestamps(o: PlannedOrder, now: Date): Date[] {
  const cap = (d: Date) => new Date(Math.min(d.getTime(), now.getTime() - 10 * 60_000));
  return o.path.map((st, idx) => {
    switch (st) {
      case "RECEIVED": return o.createdAt;
      case "PENDING_QUOTE":
      case "PENDING_CONFIRMATION": return cap(new Date(o.createdAt.getTime() + (idx + 1) * HOUR));
      case "CONFIRMED": return o.confirmedAt!;
      case "IN_PREPARATION": return o.productionAt!;
      case "READY": return cap(new Date(o.productionAt!.getTime() + 4 * HOUR));
      case "OUT_FOR_DELIVERY": return cap(new Date(o.deliveryDate.getTime() - HOUR));
      case "DELIVERED": return o.deliveryDate;
      case "CANCELLED": return cap(new Date((o.confirmedAt ?? o.createdAt).getTime() + 24 * HOUR));
    }
  });
}

function paymentStatus(o: PlannedOrder, paid: Dec, refunded: Dec): "PENDING" | "PARTIALLY_PAID" | "PAID" | "REFUNDED" | "CANCELLED" {
  if (refunded.greaterThan(0) && paid.minus(refunded).lessThanOrEqualTo(0)) return "REFUNDED";
  if (o.status === "CANCELLED" && paid.isZero()) return "CANCELLED";
  if (paid.isZero()) return "PENDING";
  return paid.greaterThanOrEqualTo(o.total) ? "PAID" : "PARTIALLY_PAID";
}

export async function seedSales(db: PrismaClient, rng: Rng, ref: ReferenceIds, catalog: CatalogIds, orders: readonly PlannedOrder[], sim: InventorySimulation, today: Date, now: Date): Promise<string[]> {
  const customerIds = await seedCustomers(db, rng, today);
  const quoteByOrder = await seedQuotations(db, rng, ref, catalog, customerIds, orders.filter((o) => o.fromQuotation), today, now);
  const actualByOrder = new Map<string, Dec>();
  for (const po of sim.productionOrders) if (po.actualCost && po.status === "COMPLETED") actualByOrder.set(po.orderId, (actualByOrder.get(po.orderId) ?? dec(0)).plus(po.actualCost));
  const capacityByDay = new Map<string, Dec>();

  for (const o of orders) {
    const customerId = customerIds[o.customerIndex]!;
    const address = o.deliveryMethod === "DELIVERY" ? await db.customerAddress.findFirst({ where: { customerId } }) : null;
    const productionUnits = o.items.reduce((acc, it) => acc.plus(dec(PRODUCTS.find((p) => p.sku === it.sku)!.productionUnits).times(it.quantity)), dec(0));
    const estimated = o.items.reduce((acc, it) => {
      if (!it.recipeCode) return acc;
      const req = recipeRequirements(it.recipeCode, it.recipeScale, it.quantity);
      return acc.plus([...req].reduce((a, [c, q]) => a.plus(q.times(catalogUnitCost(c))), dec(0)));
    }, dec(0));
    const paid = o.payments.reduce((acc, p) => acc.plus(p.amount), dec(0));
    const refunded = o.payments.reduce((acc, p) => acc.plus(p.refund?.amount ?? 0), dec(0));
    const times = statusTimestamps(o, now);
    const courier = ["READY", "OUT_FOR_DELIVERY", "DELIVERED"].includes(o.status) && o.deliveryMethod === "DELIVERY" ? ref.userIdByRole.delivery : null;
    await db.order.create({
      data: {
        id: o.id,
        folio: o.folio,
        trackingToken: o.trackingToken,
        customerId,
        quotationId: quoteByOrder.get(o.id) ?? null,
        channel: o.channel,
        status: o.status,
        paymentStatus: paymentStatus(o, paid, refunded),
        deliveryMethod: o.deliveryMethod,
        deliveryDate: o.deliveryDate,
        deliveryWindow: new Intl.DateTimeFormat("es-MX", { timeZone: "America/Mexico_City", hour: "2-digit", minute: "2-digit" }).format(o.deliveryDate),
        assigneeId: ref.userIdByRole.customer_service,
        subtotal: s(o.subtotal),
        discountTotal: s(o.discount),
        deliveryFee: s(o.deliveryFee),
        total: s(o.total),
        depositRequired: s(o.deposit),
        amountPaid: s(paid.minus(refunded)),
        estimatedCost: estimated.isZero() ? null : s(roundMoney(estimated)),
        actualCost: actualByOrder.has(o.id) ? s(roundMoney(actualByOrder.get(o.id)!)) : null,
        productionUnits: s(productionUnits),
        customerNotes: rng.bool(0.3) ? "Por favor, sin velas." : null,
        isDemo: true,
        confirmedAt: o.confirmedAt,
        cancelledAt: o.status === "CANCELLED" ? times.at(-1)! : null,
        createdAt: o.createdAt,
        items: {
          create: o.items.map((it) => ({
            id: it.id,
            productId: it.productId,
            variantId: it.variantId,
            recipeVersionId: it.recipeCode ? catalog.recipeVersionIdByCode[it.recipeCode]! : null,
            productName: it.productName,
            variantName: it.variantName,
            quantity: it.quantity,
            unitPrice: s(it.unitPrice),
            lineTotal: s(it.unitPrice.times(it.quantity)),
            estimatedUnitCost: it.recipeCode ? s(roundMoney(recipeCostPerUnit(it.recipeCode, it.recipeScale))) : null,
            customization: it.customization ? { create: { ...it.customization, extraCost: s(it.customization.extraCost), size: it.variantName } } : undefined,
          })),
        },
        statusHistory: { create: o.path.map((to, idx) => ({ fromStatus: idx === 0 ? null : o.path[idx - 1]!, toStatus: to, changedById: idx === 0 && o.channel === "WEB" ? null : ref.userIdByRole.customer_service, createdAt: times[idx]! })) },
        delivery: o.deliveryMethod === "DELIVERY" ? { create: { addressId: address?.id ?? null, zoneId: ref.zoneIds[o.zoneIndex ?? 0]!, addressSnapshot: address ? `${address.street}, ${address.neighborhood}, ${address.city}, CP ${address.postalCode}` : null, courierId: courier, scheduledAt: o.deliveryDate, deliveredAt: o.status === "DELIVERED" ? o.deliveryDate : null, status: o.status === "DELIVERED" ? "DELIVERED" : o.status === "OUT_FOR_DELIVERY" ? "OUT_FOR_DELIVERY" : o.status === "CANCELLED" ? "CANCELLED" : "SCHEDULED", fee: s(o.deliveryFee) } } : undefined,
      },
    });
    for (const [idx, p] of o.payments.entries()) {
      await db.payment.create({
        data: {
          orderId: o.id,
          methodId: ref.paymentMethodIdByKey[p.method]!,
          kind: p.kind,
          status: "CONFIRMED",
          amount: s(p.amount),
          reference: p.method === "transfer" ? `SPEI-DEMO-${o.folio.slice(-4)}${idx}` : null,
          recordedById: ref.userIdByRole.customer_service,
          idempotencyKey: `seed:${o.id}:pay:${idx}`,
          paidAt: p.paidAt,
          createdAt: p.paidAt,
          refunds: p.refund ? { create: { amount: s(p.refund.amount), reason: p.refund.reason, status: "CONFIRMED", recordedById: ref.userIdByRole.admin, idempotencyKey: `seed:${o.id}:refund:${idx}` } } : undefined,
        },
      });
    }
    if (ACTIVE_FOR_CAPACITY.includes(o.status)) {
      const key = toDateOnly(o.deliveryDate).toISOString();
      capacityByDay.set(key, (capacityByDay.get(key) ?? dec(0)).plus(productionUnits));
    }
  }
  for (const [key, units] of capacityByDay) await db.productionCapacity.updateMany({ where: { date: new Date(key) }, data: { committedUnits: s(units) } });

  await seedConversations(db, ref, customerIds, orders, now);
  return customerIds;
}

function recipeCostPerUnit(code: string, scale: number): Dec {
  return [...recipeRequirements(code, scale, 1)].reduce((a, [c, q]) => a.plus(q.times(catalogUnitCost(c))), dec(0));
}

async function seedConversations(db: PrismaClient, ref: ReferenceIds, customerIds: string[], orders: readonly PlannedOrder[], now: Date): Promise<void> {
  const byStatus = (st: OrderStatusKey) => orders.find((o) => o.status === st)!;
  const at = (hoursAgo: number) => new Date(now.getTime() - hoursAgo * HOUR);
  const cs = ref.userIdByRole.customer_service!;
  type Msg = { direction: "INBOUND" | "OUTBOUND" | "INTERNAL_NOTE"; body: string; hoursAgo: number };
  const convs: { channel: "WHATSAPP" | "EMAIL" | "WEB_FORM" | "INTERNAL"; status: "OPEN" | "PENDING" | "RESOLVED"; subject: string; customerId: string | null; orderId: string | null; assigned: boolean; messages: Msg[] }[] = [
    { channel: "WHATSAPP", status: "OPEN", subject: "Pastel para bautizo", customerId: customerIds[byStatus("PENDING_QUOTE").customerIndex]!, orderId: byStatus("PENDING_QUOTE").id, assigned: true, messages: [{ direction: "INBOUND", body: "Hola, quisiera un pastel de dos pisos para un bautizo. ¿Me pueden cotizar?", hoursAgo: 20 }, { direction: "INBOUND", body: "Serían unas 30 personas.", hoursAgo: 19 }] },
    { channel: "WHATSAPP", status: "PENDING", subject: "Horario de entrega", customerId: customerIds[byStatus("CONFIRMED").customerIndex]!, orderId: byStatus("CONFIRMED").id, assigned: true, messages: [{ direction: "INBOUND", body: "¿Pueden entregar antes de las 12?", hoursAgo: 10 }, { direction: "OUTBOUND", body: "Lo revisamos con reparto y le confirmamos hoy mismo.", hoursAgo: 9 }] },
    { channel: "EMAIL", status: "RESOLVED", subject: "Solicitud de cotización", customerId: customerIds[6]!, orderId: null, assigned: true, messages: [{ direction: "INBOUND", body: "Buen día, ¿podrían enviarme la cotización por correo?", hoursAgo: 80 }, { direction: "OUTBOUND", body: "Con gusto, adjuntamos la cotización.", hoursAgo: 78 }] },
    { channel: "WEB_FORM", status: "OPEN", subject: "Información de alérgenos", customerId: customerIds[8]!, orderId: null, assigned: false, messages: [{ direction: "INBOUND", body: "¿Tienen opciones sin frutos secos?", hoursAgo: 5 }] },
    { channel: "INTERNAL", status: "OPEN", subject: "Nota de producción", customerId: null, orderId: byStatus("IN_PREPARATION").id, assigned: true, messages: [{ direction: "INTERNAL_NOTE", body: "Confirmar con el cliente el texto del letrero antes de decorar.", hoursAgo: 2 }] },
    { channel: "WHATSAPP", status: "RESOLVED", subject: "Agradecimiento", customerId: customerIds[byStatus("DELIVERED").customerIndex]!, orderId: byStatus("DELIVERED").id, assigned: true, messages: [{ direction: "INBOUND", body: "¡Muchas gracias, el pastel estuvo delicioso!", hoursAgo: 200 }, { direction: "OUTBOUND", body: "¡Gracias a ustedes! Fue un gusto.", hoursAgo: 199 }] },
    { channel: "EMAIL", status: "OPEN", subject: "Factura", customerId: customerIds[11]!, orderId: null, assigned: false, messages: [{ direction: "INBOUND", body: "¿Emiten factura para pedidos de empresa?", hoursAgo: 30 }] },
    { channel: "WEB_FORM", status: "PENDING", subject: "Mesa de postres para 60 personas", customerId: customerIds[14]!, orderId: null, assigned: true, messages: [{ direction: "INBOUND", body: "Me interesa una mesa de postres para una boda en febrero.", hoursAgo: 48 }, { direction: "INTERNAL_NOTE", body: "Preparar cotización con opción de 80 invitados.", hoursAgo: 47 }] },
  ];
  for (const c of convs) {
    const unread = c.messages.filter((m) => m.direction === "INBOUND").length && c.status === "OPEN" ? c.messages.filter((m) => m.direction === "INBOUND").length : 0;
    await db.conversation.create({
      data: {
        channel: c.channel,
        status: c.status,
        subject: c.subject,
        customerId: c.customerId,
        orderId: c.orderId,
        assigneeId: c.assigned ? cs : null,
        lastMessageAt: at(Math.min(...c.messages.map((m) => m.hoursAgo))),
        unreadCount: unread,
        isDemo: true,
        messages: {
          create: c.messages.map((m) => ({
            direction: m.direction,
            body: m.body,
            authorId: m.direction === "INBOUND" ? null : cs,
            // Ningún mensaje de demostración se presenta como enviado: los canales externos no están configurados.
            deliveryStatus: m.direction === "OUTBOUND" ? "NOT_CONFIGURED" : "RECEIVED",
            createdAt: at(m.hoursAgo),
          })),
        },
      },
    });
  }
}
