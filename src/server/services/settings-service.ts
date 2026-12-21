import "server-only";
import { cache } from "react";
import { db } from "@/server/db/client";

export interface BusinessHourInfo {
  weekday: number;
  opensAt: string | null;
  closesAt: string | null;
  isClosed: boolean;
}

export interface PublicBusinessInfo {
  businessName: string;
  contactEmail: string | null;
  contactPhone: string | null;
  whatsappNumber: string | null;
  address: string | null;
  socialLinks: Readonly<Record<string, string>>;
  locale: string;
  currency: string;
  timezone: string;
  minLeadTimeHours: number;
  depositPercent: number;
  defaultDailyCapacity: number;
  quotationValidityDays: number;
  hours: readonly BusinessHourInfo[];
}

function toSocialLinks(value: unknown): Record<string, string> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  return Object.fromEntries(Object.entries(value).filter((e): e is [string, string] => typeof e[1] === "string" && /^https:\/\//.test(e[1])));
}

/** Configuración del negocio (memorizada por petición). Falla si no existe: la instalación requiere migrar y configurar. */
export const getBusinessInfo = cache(async (): Promise<PublicBusinessInfo> => {
  const [s, hours] = await Promise.all([db.businessSetting.findUnique({ where: { key: "default" } }), db.businessHour.findMany({ orderBy: { weekday: "asc" } })]);
  if (!s) throw new Error("No existe la configuración del negocio (business_settings)");
  return {
    businessName: s.businessName,
    contactEmail: s.contactEmail,
    contactPhone: s.contactPhone,
    whatsappNumber: s.whatsappNumber,
    address: s.address,
    socialLinks: toSocialLinks(s.socialLinks),
    locale: s.locale,
    currency: s.currency,
    timezone: s.timezone,
    minLeadTimeHours: s.minLeadTimeHours,
    depositPercent: s.depositPercent.toNumber(),
    defaultDailyCapacity: s.defaultDailyCapacity.toNumber(),
    quotationValidityDays: s.quotationValidityDays,
    hours: hours.map((h) => ({ weekday: h.weekday, opensAt: h.opensAt, closesAt: h.closesAt, isClosed: h.isClosed })),
  };
});

export interface PaymentOption {
  key: string;
  name: string;
  instructions: string | null;
}

/** Métodos que el cliente puede elegir en la tienda: activos y sin cobro en línea (los pasarelas se integran en la fase 4). */
export const listOfflinePaymentMethods = cache(async (): Promise<PaymentOption[]> => {
  const rows = await db.paymentMethod.findMany({ where: { isActive: true, isOnline: false }, orderBy: { name: "asc" } });
  return rows.map((m) => ({ key: m.key, name: m.name, instructions: m.instructions }));
});

export interface DeliveryZoneInfo {
  name: string;
  fee: string;
  minOrder: string | null;
}

export const listDeliveryZones = cache(async (): Promise<DeliveryZoneInfo[]> => {
  const rows = await db.deliveryZone.findMany({ where: { isActive: true }, orderBy: { fee: "asc" } });
  return rows.map((z) => ({ name: z.name, fee: z.fee.toFixed(2), minOrder: z.minOrder?.toFixed(2) ?? null }));
});
