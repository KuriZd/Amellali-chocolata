import { hash } from "@node-rs/argon2";
import type { PrismaClient } from "../../src/generated/prisma/client";
import { ALL_PERMISSIONS, ROLE_DEFINITIONS, ROLE_KEYS } from "../../src/config/permissions";
import { ALLERGENS, DEMO_USERS, MESSAGE_TEMPLATES, UNITS } from "./data";
import { addDays, toDateOnly } from "./dates";

export interface ReferenceIds {
  userIdByRole: Record<string, string>;
  unitIdByCode: Record<string, string>;
  allergenIdByKey: Record<string, string>;
  paymentMethodIdByKey: Record<string, string>;
  templateIdByKey: Record<string, string>;
  zoneIds: string[];
}

export async function seedReference(db: PrismaClient, demoPassword: string, today: Date): Promise<ReferenceIds> {
  await db.permission.createMany({
    data: ALL_PERMISSIONS.map((key) => {
      const [resource, action] = key.split(":") as [string, string];
      return { key, resource, action };
    }),
  });
  const permissions = await db.permission.findMany();
  const permissionIdByKey = Object.fromEntries(permissions.map((p) => [p.key, p.id]));

  const passwordHash = await hash(demoPassword, { algorithm: 2, memoryCost: 19_456, timeCost: 2, parallelism: 1 });
  const userIdByRole: Record<string, string> = {};
  for (const roleKey of ROLE_KEYS) {
    const def = ROLE_DEFINITIONS[roleKey];
    const role = await db.role.create({
      data: { key: roleKey, name: def.name, description: def.description, isSystem: true, permissions: { create: [...new Set(def.permissions)].map((k) => ({ permissionId: permissionIdByKey[k]! })) } },
    });
    const demo = DEMO_USERS.find((u) => u.role === roleKey)!;
    const user = await db.user.create({ data: { email: demo.email, name: demo.name, passwordHash, roles: { create: { roleId: role.id } } } });
    userIdByRole[roleKey] = user.id;
  }

  await db.measurementUnit.createMany({ data: UNITS.map((u) => ({ ...u })) });
  const units = await db.measurementUnit.findMany();
  const unitIdByCode = Object.fromEntries(units.map((u) => [u.code, u.id]));

  await db.allergen.createMany({ data: ALLERGENS.map((a) => ({ ...a })) });
  const allergenIdByKey = Object.fromEntries((await db.allergen.findMany()).map((a) => [a.key, a.id]));

  await db.paymentMethod.createMany({
    data: [
      { key: "cash", name: "Efectivo", isOnline: false, isActive: true, instructions: "Pago en sucursal al recoger o al recibir." },
      { key: "transfer", name: "Transferencia bancaria", isOnline: false, isActive: true, instructions: "Los datos bancarios se configuran en Información del negocio." },
      { key: "mercadopago", name: "Mercado Pago", isOnline: true, isActive: false },
      { key: "stripe", name: "Tarjeta (Stripe)", isOnline: true, isActive: false },
    ],
  });
  const paymentMethodIdByKey = Object.fromEntries((await db.paymentMethod.findMany()).map((m) => [m.key, m.id]));

  for (const t of MESSAGE_TEMPLATES) await db.messageTemplate.create({ data: { ...t, variables: [...t.variables] } });
  const templateIdByKey = Object.fromEntries((await db.messageTemplate.findMany()).map((t) => [t.key, t.id]));

  await db.automationRule.createMany({
    data: [
      { name: "Confirmación de pedido por WhatsApp", eventType: "order.confirmed", channel: "WHATSAPP", recipient: "customer", templateId: templateIdByKey.order_confirmed, isActive: false },
      { name: "Recordatorio de saldo 48 h antes", eventType: "payment.pending", channel: "WHATSAPP", recipient: "customer", templateId: templateIdByKey.payment_reminder, delayMinutes: 0, isActive: false, conditions: { hoursBeforeDelivery: 48 } },
      { name: "Acuse de pedido por correo", eventType: "order.received", channel: "EMAIL", recipient: "customer", templateId: templateIdByKey.order_received, isActive: false },
    ],
  });

  await db.integration.createMany({
    data: [
      { key: "smtp", name: "Correo SMTP" },
      { key: "whatsapp", name: "WhatsApp Business Cloud API" },
      { key: "s3", name: "Almacenamiento S3" },
      { key: "mercadopago", name: "Mercado Pago" },
      { key: "stripe", name: "Stripe" },
      { key: "n8n", name: "n8n (webhooks)" },
    ],
  });

  await db.businessSetting.create({
    data: { businessName: "Atelier Lumière", contactEmail: "hola@ejemplo.test", socialLinks: {}, minLeadTimeHours: 48, defaultDailyCapacity: 12, depositPercent: 50, expiryAlertDays: 7, quotationValidityDays: 7 },
  });
  await db.costSetting.create({ data: { laborCostPerHour: 85, ovenCostPerHour: 18, utilitiesPerHour: 6, overheadPercent: 10, wastePercent: 5, targetMarginPercent: 60 } });
  await db.businessHour.createMany({
    data: [0, 1, 2, 3, 4, 5, 6].map((weekday) => (weekday === 0 ? { weekday, isClosed: true } : { weekday, opensAt: weekday === 6 ? "09:00" : "10:00", closesAt: weekday === 6 ? "15:00" : "19:00" })),
  });
  const year = Number(new Intl.DateTimeFormat("en-CA", { timeZone: "America/Mexico_City", year: "numeric" }).format(today));
  await db.blockedDate.createMany({
    data: [
      { date: new Date(`${year}-12-25T00:00:00.000Z`), reason: "Navidad" },
      { date: new Date(`${year + 1}-01-01T00:00:00.000Z`), reason: "Año Nuevo" },
    ],
    skipDuplicates: true,
  });
  await db.deliveryZone.createMany({
    data: [
      { name: "Zona centro (demo)", postalCodes: ["06000", "06700", "06600"], fee: 90 },
      { name: "Zona sur (demo)", postalCodes: ["04000", "04100", "03100"], fee: 140, minOrder: 600 },
    ],
  });
  const zoneIds = (await db.deliveryZone.findMany({ orderBy: { name: "asc" } })).map((z) => z.id);

  // Capacidad para los próximos 21 días (domingos y días bloqueados = 0).
  const blocked = new Set((await db.blockedDate.findMany()).map((b) => b.date.toISOString().slice(0, 10)));
  await db.productionCapacity.createMany({
    data: Array.from({ length: 21 }, (_, i) => {
      const day = toDateOnly(addDays(today, i));
      const closed = day.getUTCDay() === 0 || blocked.has(day.toISOString().slice(0, 10));
      return { date: day, capacityUnits: closed ? 0 : 12 };
    }),
  });

  return { userIdByRole, unitIdByCode, allergenIdByKey, paymentMethodIdByKey, templateIdByKey, zoneIds };
}
