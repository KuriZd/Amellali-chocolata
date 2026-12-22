import "server-only";
import type { OptionDTO, VariantDTO } from "@/features/catalog/types";
import { db } from "@/server/db/client";

export interface ConfiguratorProduct {
  id: string;
  name: string;
  shortDescription: string | null;
  basePrice: string;
  prepTimeHours: number;
  productionUnits: string;
  variants: VariantDTO[];
  options: OptionDTO[];
}

/** Tipos de pastel configurables = productos personalizables publicados (administrables desde el panel). */
export async function getConfiguratorCatalog(): Promise<ConfiguratorProduct[]> {
  const rows = await db.product.findMany({
    where: { isCustomizable: true, status: "PUBLISHED", isActive: true },
    include: { variants: { where: { isActive: true }, orderBy: { sortOrder: "asc" } }, options: { where: { isActive: true }, orderBy: [{ type: "asc" }, { sortOrder: "asc" }] } },
    orderBy: { basePrice: "asc" },
  });
  return rows.map((p) => ({
    id: p.id,
    name: p.name,
    shortDescription: p.shortDescription,
    basePrice: p.basePrice.toFixed(2),
    prepTimeHours: p.prepTimeHours,
    productionUnits: p.productionUnits.toFixed(2),
    variants: p.variants.map((v) => ({ id: v.id, name: v.name, servings: v.servings, priceDelta: v.priceDelta.toFixed(2), isDefault: v.isDefault })),
    options: p.options.map((o) => ({ id: o.id, type: o.type, name: o.name, priceDelta: o.priceDelta.toFixed(2) })),
  }));
}
