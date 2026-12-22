import "server-only";
import type { CartLineInput } from "@/features/cart/schemas";
import { dec, type Dec } from "@/lib/domain/decimal";
import { unitPrice } from "@/lib/domain/pricing";
import { db } from "@/server/db/client";

export interface PricedCartLine {
  productId: string;
  variantId: string;
  optionIds: string[];
  quantity: number;
  slug: string;
  productName: string;
  variantName: string;
  optionNames: string[];
  unitPrice: Dec;
  lineTotal: Dec;
  productionUnits: Dec;
  prepTimeHours: number;
  recipeVersionId: string | null;
  estimatedUnitCost: Dec | null;
  /** Motivo por el que la línea no puede comprarse; null si es válida. */
  issue: string | null;
}

export interface PricedCart {
  lines: PricedCartLine[];
  subtotal: Dec;
  prepHours: number;
  productionUnits: Dec;
  hasIssues: boolean;
}

const MULTI_SELECT_TYPES = new Set(["DECORATION"]);

/** Recalcula en servidor precios, variantes, opciones y disponibilidad. El precio enviado por el cliente nunca se usa. */
export async function priceCart(lines: readonly CartLineInput[]): Promise<PricedCart> {
  const products = await db.product.findMany({
    where: { id: { in: [...new Set(lines.map((l) => l.productId))] } },
    include: {
      variants: true,
      options: true,
      recipes: { where: { status: "ACTIVE", kind: "PRODUCT" }, include: { currentVersion: { select: { id: true, estimatedCost: true } } } },
    },
  });
  const priced = lines.map((line): PricedCartLine => {
    const p = products.find((x) => x.id === line.productId);
    const variant = p?.variants.find((v) => v.id === line.variantId);
    const options = p ? line.optionIds.map((id) => p.options.find((o) => o.id === id)) : [];
    const base = {
      productId: line.productId,
      variantId: line.variantId,
      optionIds: [...line.optionIds],
      quantity: line.quantity,
      slug: p?.slug ?? "",
      productName: p?.name ?? "Producto no disponible",
      variantName: variant?.name ?? "",
      optionNames: options.flatMap((o) => (o ? [o.name] : [])),
      productionUnits: p ? p.productionUnits.times(line.quantity) : dec(0),
      prepTimeHours: p?.prepTimeHours ?? 0,
      recipeVersionId: null,
      estimatedUnitCost: null,
    };
    const fail = (issue: string): PricedCartLine => ({ ...base, unitPrice: dec(0), lineTotal: dec(0), issue });
    if (!p || p.status !== "PUBLISHED" || !p.isActive) return fail("Este producto ya no está disponible");
    if (!p.isAvailable) return fail("Producto agotado por ahora");
    if (p.isCustomizable) return fail("Este producto se solicita mediante cotización");
    if (!variant || !variant.isActive) return fail("La presentación elegida ya no está disponible");
    if (options.some((o) => !o || !o.isActive)) return fail("Una de las opciones elegidas ya no está disponible");
    const types = options.map((o) => o!.type).filter((t) => !MULTI_SELECT_TYPES.has(t));
    if (new Set(types).size !== types.length) return fail("Solo puedes elegir una opción por tipo");
    const price = unitPrice(p.basePrice, variant.priceDelta, options.map((o) => o!.priceDelta));
    const recipe = p.recipes.find((r) => r.variantId === variant.id) ?? p.recipes.find((r) => r.variantId === null);
    return {
      ...base,
      unitPrice: price,
      lineTotal: price.times(line.quantity),
      recipeVersionId: recipe?.currentVersion?.id ?? null,
      estimatedUnitCost: recipe?.currentVersion?.estimatedCost ? dec(recipe.currentVersion.estimatedCost) : null,
      issue: null,
    };
  });
  const valid = priced.filter((l) => !l.issue);
  return {
    lines: priced,
    subtotal: valid.reduce((acc, l) => acc.plus(l.lineTotal), dec(0)),
    prepHours: valid.reduce((max, l) => Math.max(max, l.prepTimeHours), 0),
    productionUnits: valid.reduce((acc, l) => acc.plus(l.productionUnits), dec(0)),
    hasIssues: priced.some((l) => l.issue),
  };
}
