import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { db } from "@/server/db/client";
import { resetDatabase } from "./helpers";

/** Restricciones de base de datos que respaldan las reglas de negocio (docs/BUSINESS_RULES.md). */
describe("restricciones de integridad", () => {
  let ingredientId: string;
  let orderId: string;
  let orderItemId: string;

  beforeAll(async () => {
    await resetDatabase();
    const unit = await db.measurementUnit.create({ data: { code: "g", name: "Gramo", dimension: "MASS", factorToBase: 1 } });
    const category = await db.ingredientCategory.create({ data: { name: "Harinas" } });
    ingredientId = (await db.ingredient.create({ data: { code: "T-1", name: "Harina", categoryId: category.id, baseUnitId: unit.id, physicalStock: 100 } })).id;
    const customer = await db.customer.create({ data: { name: "Cliente Prueba" } });
    const order = await db.order.create({
      data: { folio: "AL-TEST-0001", trackingToken: "t".repeat(43), customerId: customer.id, deliveryMethod: "PICKUP", deliveryDate: new Date(), subtotal: 100, total: 100, items: { create: { productName: "Pastel", quantity: 1, unitPrice: 100, lineTotal: 100 } } },
      include: { items: true },
    });
    orderId = order.id;
    orderItemId = order.items[0]!.id;
  });
  afterAll(async () => {
    await db.$disconnect();
  });

  it("impide inventario negativo", async () => {
    await expect(db.ingredient.update({ where: { id: ingredientId }, data: { physicalStock: -1 } })).rejects.toThrow();
  });

  it("impide reservas duplicadas para la misma línea de pedido e ingrediente", async () => {
    await db.inventoryReservation.create({ data: { ingredientId, orderId, orderItemId, quantity: 10 } });
    await expect(db.inventoryReservation.create({ data: { ingredientId, orderId, orderItemId, quantity: 10 } })).rejects.toThrow();
  });

  it("impide consumir o liberar más de lo reservado", async () => {
    const r = await db.inventoryReservation.findFirstOrThrow({ where: { orderItemId } });
    await expect(db.inventoryReservation.update({ where: { id: r.id }, data: { consumedQuantity: 8, releasedQuantity: 5 } })).rejects.toThrow();
  });

  it("impide pagos no positivos y claves de idempotencia repetidas", async () => {
    const method = await db.paymentMethod.create({ data: { key: "cash", name: "Efectivo" } });
    await expect(db.payment.create({ data: { orderId, methodId: method.id, kind: "DEPOSIT", amount: 0, idempotencyKey: "p-0" } })).rejects.toThrow();
    await db.payment.create({ data: { orderId, methodId: method.id, kind: "DEPOSIT", amount: 50, idempotencyKey: "p-1" } });
    await expect(db.payment.create({ data: { orderId, methodId: method.id, kind: "DEPOSIT", amount: 50, idempotencyKey: "p-1" } })).rejects.toThrow();
  });

  it("impide convertir una misma cotización en dos pedidos", async () => {
    const customer = await db.customer.create({ data: { name: "Otro" } });
    const quotation = await db.quotation.create({ data: { folio: "CT-TEST-0001", customerId: customer.id } });
    await db.order.update({ where: { id: orderId }, data: { quotationId: quotation.id } });
    await expect(
      db.order.create({ data: { folio: "AL-TEST-0002", trackingToken: "u".repeat(43), customerId: customer.id, quotationId: quotation.id, deliveryMethod: "PICKUP", deliveryDate: new Date(), subtotal: 1, total: 1 } }),
    ).rejects.toThrow();
  });

  it("impide procesar dos veces el mismo webhook", async () => {
    await db.webhookEvent.create({ data: { provider: "whatsapp", externalId: "wamid.1", eventType: "message", payload: {}, signatureOk: true } });
    await expect(db.webhookEvent.create({ data: { provider: "whatsapp", externalId: "wamid.1", eventType: "message", payload: {}, signatureOk: true } })).rejects.toThrow();
  });
});
