import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { checkoutSchema, type CheckoutInput } from "@/features/checkout/schemas";
import { quotationRequestSchema } from "@/features/configurator/schemas";
import { contactSchema } from "@/features/contact/schemas";
import { addDaysYmd, toLocalYmd, weekdayOfYmd } from "@/lib/datetime";
import { ConflictError, NotFoundError, ValidationError } from "@/lib/errors";
import { db } from "@/server/db/client";
import { priceCart } from "@/server/services/cart-pricing-service";
import { submitContactMessage } from "@/server/services/contact-service";
import { createWebOrder } from "@/server/services/order-service";
import { createQuotationRequest } from "@/server/services/quotation-request-service";
import { getAvailability } from "@/server/services/scheduling-service";
import { getTrackingByToken, lookupTrackingToken } from "@/server/services/tracking-service";
import { resetDatabase } from "./helpers";

const TZ = "America/Mexico_City";
const meta = { ipAddress: "10.1.1.1", userAgent: "vitest" };
let ids: { product: string; variantS: string; variantL: string; optionFlavor: string; optionDeco: string; hidden: string; hiddenVariant: string; custom: string; customVariant: string; customFlavor: string };

/** Primer día hábil (lunes a sábado) a partir de `days` días. */
function workday(days: number): string {
  let ymd = addDaysYmd(toLocalYmd(new Date(), TZ), days);
  while (weekdayOfYmd(ymd) === 0) ymd = addDaysYmd(ymd, 1);
  return ymd;
}

function checkout(overrides: Partial<CheckoutInput> = {}): CheckoutInput {
  return {
    lines: [{ productId: ids.product, variantId: ids.variantL, optionIds: [ids.optionFlavor], quantity: 2 }],
    customer: { name: "Clienta Prueba", phone: "55 1234 5678", email: "Clienta@Prueba.test" },
    deliveryMethod: "PICKUP",
    date: workday(5),
    slot: "10:00",
    paymentMethodKey: "transfer",
    privacyAccepted: true,
    idempotencyKey: randomUUID(),
    ...overrides,
  };
}

describe("tienda: carrito, pedido, seguimiento, cotización y contacto", () => {
  beforeAll(async () => {
    await resetDatabase();
    await db.businessSetting.create({ data: { businessName: "Atelier Prueba", minLeadTimeHours: 48, depositPercent: 50, defaultDailyCapacity: 10 } });
    await db.businessHour.createMany({ data: [0, 1, 2, 3, 4, 5, 6].map((weekday) => (weekday === 0 ? { weekday, isClosed: true } : { weekday, opensAt: "10:00", closesAt: "18:00" })) });
    await db.paymentMethod.createMany({ data: [{ key: "transfer", name: "Transferencia" }, { key: "stripe", name: "Stripe", isOnline: true, isActive: false }] });
    await db.deliveryZone.create({ data: { name: "Centro", postalCodes: ["06700"], fee: 90, minOrder: 500 } });
    const cat = await db.productCategory.create({ data: { name: "Pasteles", slug: "pasteles" } });
    const p = await db.product.create({
      data: { sku: "P-1", slug: "pastel-prueba", name: "Pastel de prueba", categoryId: cat.id, basePrice: 500, prepTimeHours: 48, productionUnits: 1, status: "PUBLISHED", variants: { create: [{ sku: "P-1-S", name: "Chico", priceDelta: 0, isDefault: true }, { sku: "P-1-L", name: "Grande", priceDelta: 200 }] }, options: { create: [{ type: "FLAVOR", name: "Cajeta", priceDelta: 50 }, { type: "DECORATION", name: "Flores", priceDelta: 100 }] } },
      include: { variants: true, options: true },
    });
    const hidden = await db.product.create({ data: { sku: "P-2", slug: "borrador", name: "Borrador", categoryId: cat.id, basePrice: 100, status: "DRAFT", variants: { create: { sku: "P-2-V", name: "Única" } } }, include: { variants: true } });
    const custom = await db.product.create({
      data: { sku: "P-3", slug: "personalizado", name: "Personalizado", categoryId: cat.id, basePrice: 900, prepTimeHours: 96, productionUnits: 2, isCustomizable: true, status: "PUBLISHED", variants: { create: { sku: "P-3-V", name: "20 personas", servings: 20, priceDelta: 100 } }, options: { create: { type: "FLAVOR", name: "Chocolate", priceDelta: 0 } } },
      include: { variants: true, options: true },
    });
    ids = {
      product: p.id,
      variantS: p.variants.find((v) => v.name === "Chico")!.id,
      variantL: p.variants.find((v) => v.name === "Grande")!.id,
      optionFlavor: p.options.find((o) => o.type === "FLAVOR")!.id,
      optionDeco: p.options.find((o) => o.type === "DECORATION")!.id,
      hidden: hidden.id,
      hiddenVariant: hidden.variants[0]!.id,
      custom: custom.id,
      customVariant: custom.variants[0]!.id,
      customFlavor: custom.options[0]!.id,
    };
  });
  afterAll(async () => {
    await db.$disconnect();
  });

  it("recalcula precios en servidor y marca productos no comprables", async () => {
    const cart = await priceCart([
      { productId: ids.product, variantId: ids.variantL, optionIds: [ids.optionFlavor, ids.optionDeco], quantity: 1 },
      { productId: ids.hidden, variantId: ids.hiddenVariant, optionIds: [], quantity: 1 },
      { productId: ids.custom, variantId: ids.customVariant, optionIds: [], quantity: 1 },
      { productId: ids.product, variantId: ids.customVariant, optionIds: [], quantity: 1 },
    ]);
    expect(cart.lines[0]!.unitPrice.toFixed(2)).toBe("850.00");
    expect(cart.lines[1]!.issue).toBe("Este producto ya no está disponible");
    expect(cart.lines[2]!.issue).toBe("Este producto se solicita mediante cotización");
    expect(cart.lines[3]!.issue).toBe("La presentación elegida ya no está disponible");
    expect(cart.subtotal.toFixed(2)).toBe("850.00");
  });

  it("ofrece solo fechas que respetan la anticipación, días cerrados y bloqueados", async () => {
    const blocked = workday(6);
    await db.blockedDate.create({ data: { date: new Date(`${blocked}T00:00:00.000Z`) } });
    const days = await getAvailability(48, (await priceCart([{ productId: ids.product, variantId: ids.variantS, optionIds: [], quantity: 1 }])).productionUnits);
    const today = toLocalYmd(new Date(), TZ);
    expect(days.length).toBeGreaterThan(0);
    expect(days.every((d) => d.date > today)).toBe(true);
    expect(days.some((d) => d.date === blocked)).toBe(false);
    expect(days.some((d) => weekdayOfYmd(d.date) === 0)).toBe(false);
    expect(days[0]!.slots.every((s) => s.start >= "10:00" && s.end <= "18:00")).toBe(true);
  });

  it("crea un pedido web con snapshots, folio, token, historial y evento", async () => {
    const input = checkoutSchema.parse(checkout());
    const created = await createWebOrder(input, meta);
    expect(created.folio).toMatch(/^AL-\d{6}-[2-9A-HJ-NP-Z]{4}$/);
    const order = await db.order.findUniqueOrThrow({ where: { folio: created.folio }, include: { items: true, statusHistory: true, customer: true } });
    expect(order.status).toBe("RECEIVED");
    expect(order.paymentStatus).toBe("PENDING");
    expect(order.total.toFixed(2)).toBe("1500.00");
    expect(order.depositRequired.toFixed(2)).toBe("750.00");
    expect(order.items[0]!.productName).toBe("Pastel de prueba");
    expect(order.items[0]!.unitPrice.toFixed(2)).toBe("750.00");
    expect(order.statusHistory).toHaveLength(1);
    expect(order.customer.email).toBe("clienta@prueba.test");
    expect(order.customer.phone).toBe("+525512345678");
    expect(await db.domainEvent.count({ where: { type: "order.received", aggregateId: order.id } })).toBe(1);
  });

  it("es idempotente: reenviar el mismo checkout no duplica el pedido", async () => {
    const input = checkoutSchema.parse(checkout());
    const [a, b] = await Promise.all([createWebOrder(input, meta), createWebOrder(input, meta)]);
    expect(a.folio).toBe(b.folio);
    expect(await db.order.count({ where: { idempotencyKey: input.idempotencyKey } })).toBe(1);
  });

  it("conserva el precio histórico aunque cambie el catálogo", async () => {
    const created = await createWebOrder(checkoutSchema.parse(checkout()), meta);
    await db.product.update({ where: { id: ids.product }, data: { basePrice: 999 } });
    const item = await db.orderItem.findFirstOrThrow({ where: { order: { folio: created.folio } } });
    expect(item.unitPrice.toFixed(2)).toBe("750.00");
    await db.product.update({ where: { id: ids.product }, data: { basePrice: 500 } });
  });

  it("reutiliza el cliente existente por correo o teléfono", async () => {
    await createWebOrder(checkoutSchema.parse(checkout({ customer: { name: "Otro nombre", phone: "5512345678", email: "distinto@prueba.test" } })), meta);
    expect(await db.customer.count({ where: { phone: "+525512345678" } })).toBe(1);
  });

  it("valida envío: cobertura, mínimo de pedido y método de pago", async () => {
    const address = { street: "Calle 1", city: "CDMX", state: "CDMX", postalCode: "99999" };
    await expect(createWebOrder(checkoutSchema.parse(checkout({ deliveryMethod: "DELIVERY", address })), meta)).rejects.toThrow(ValidationError);
    const small = checkout({ deliveryMethod: "DELIVERY", address: { ...address, postalCode: "06700" }, lines: [{ productId: ids.product, variantId: ids.variantS, optionIds: [], quantity: 0 + 1 }] });
    await db.deliveryZone.updateMany({ data: { minOrder: 600 } });
    await expect(createWebOrder(checkoutSchema.parse(small), meta)).rejects.toThrow(/pedido mínimo/);
    await expect(createWebOrder(checkoutSchema.parse(checkout({ paymentMethodKey: "stripe" })), meta)).rejects.toThrow(ValidationError);
    const ok = await createWebOrder(checkoutSchema.parse(checkout({ deliveryMethod: "DELIVERY", address: { ...address, postalCode: "06700" } })), meta);
    const order = await db.order.findUniqueOrThrow({ where: { folio: ok.folio }, include: { delivery: true } });
    expect(order.deliveryFee.toFixed(2)).toBe("90.00");
    expect(order.total.toFixed(2)).toBe("1590.00");
    expect(order.delivery?.addressSnapshot).toContain("CP 06700");
  });

  it("rechaza fechas sin anticipación suficiente, días cerrados y horarios inválidos", async () => {
    const tomorrow = addDaysYmd(toLocalYmd(new Date(), TZ), 1);
    await expect(createWebOrder(checkoutSchema.parse(checkout({ date: tomorrow })), meta)).rejects.toThrow(ConflictError);
    let sunday = workday(7);
    while (weekdayOfYmd(sunday) !== 0) sunday = addDaysYmd(sunday, 1);
    await expect(createWebOrder(checkoutSchema.parse(checkout({ date: sunday })), meta)).rejects.toThrow(ConflictError);
    await expect(createWebOrder(checkoutSchema.parse(checkout({ slot: "07:00" })), meta)).rejects.toThrow(ValidationError);
  });

  it("rechaza pedidos de productos personalizables o con precio manipulado", async () => {
    await expect(createWebOrder(checkoutSchema.parse(checkout({ lines: [{ productId: ids.custom, variantId: ids.customVariant, optionIds: [], quantity: 1 }] })), meta)).rejects.toThrow(ConflictError);
    const tampered = { ...checkout(), unitPrice: 1, total: 1 } as unknown;
    const created = await createWebOrder(checkoutSchema.parse(tampered), meta);
    expect((await db.order.findUniqueOrThrow({ where: { folio: created.folio } })).total.toFixed(2)).toBe("1500.00");
  });

  it("seguimiento: token seguro o folio + últimos 4 dígitos, sin datos privados", async () => {
    const created = await createWebOrder(checkoutSchema.parse(checkout()), meta);
    const view = await getTrackingByToken(created.trackingToken);
    expect(view.statusLabel).toBe("Recibido");
    expect(view.balance).toBe("1500.00");
    expect(JSON.stringify(view)).not.toContain("5512345678");
    expect(JSON.stringify(view)).not.toContain("@prueba.test");
    expect(await lookupTrackingToken({ folio: created.folio, phoneLast4: "5678" }, "10.2.2.2")).toBe(created.trackingToken);
    await expect(lookupTrackingToken({ folio: created.folio, phoneLast4: "0000" }, "10.2.2.2")).rejects.toThrow(NotFoundError);
    await expect(getTrackingByToken("x".repeat(43))).rejects.toThrow(NotFoundError);
  });

  it("seguimiento: limita intentos de búsqueda por IP", async () => {
    const attempt = () => lookupTrackingToken({ folio: "AL-000000-AAAA", phoneLast4: "1111" }, "10.3.3.3");
    for (let i = 0; i < 10; i++) await expect(attempt()).rejects.toThrow(NotFoundError);
    await expect(attempt()).rejects.toThrow(/Demasiados intentos/);
  });

  it("configurador: crea una cotización en borrador con presupuesto estimado, conversación e idempotencia", async () => {
    const days = await getAvailability(96, (await db.product.findUniqueOrThrow({ where: { id: ids.custom } })).productionUnits);
    const input = quotationRequestSchema.parse({
      productId: ids.custom,
      variantId: ids.customVariant,
      flavorOptionId: ids.customFlavor,
      decorationOptionIds: [],
      theme: "Floral",
      message: "Feliz cumpleaños",
      referenceImageIds: [],
      delivery: { eventDate: days[0]!.date, deliveryMethod: "PICKUP" },
      customer: { name: "Cliente Cotiza", phone: "5598765432", email: "cotiza@prueba.test" },
      privacyAccepted: true,
      idempotencyKey: randomUUID(),
    });
    const a = await createQuotationRequest(input, meta);
    const b = await createQuotationRequest(input, meta);
    expect(a.folio).toBe(b.folio);
    expect(a.estimatedTotal).toBe("1000.00");
    const q = await db.quotation.findUniqueOrThrow({ where: { folio: a.folio }, include: { conversation: true, statusHistory: true } });
    expect(q.status).toBe("DRAFT");
    expect(q.conversation?.channel).toBe("WEB_FORM");
    expect(q.statusHistory).toHaveLength(1);
    await expect(createQuotationRequest({ ...input, idempotencyKey: randomUUID(), flavorOptionId: ids.optionFlavor }, meta)).rejects.toThrow(ValidationError);
    await expect(createQuotationRequest({ ...input, idempotencyKey: randomUUID(), referenceImageIds: [randomUUID()] }, meta)).rejects.toThrow(ValidationError);
  });

  it("contacto: crea una conversación en la bandeja y rechaza bots", async () => {
    await submitContactMessage(contactSchema.parse({ name: "Ana", email: "ana@prueba.test", subject: "Horario", message: "¿Abren los domingos por la tarde?", privacyAccepted: true }), "10.4.4.4");
    expect(await db.conversation.count({ where: { channel: "WEB_FORM", subject: "Horario" } })).toBe(1);
    expect(contactSchema.safeParse({ name: "Bot", email: "b@b.test", subject: "Hola", message: "mensaje de prueba", privacyAccepted: true, website: "spam" }).success).toBe(false);
  });
});
