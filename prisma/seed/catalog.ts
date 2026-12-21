import type { PrismaClient } from "../../src/generated/prisma/client";
import { dec, type Dec } from "../../src/lib/domain/decimal";
import { INGREDIENT_CATEGORIES, INGREDIENTS, PRODUCT_CATEGORIES, PRODUCTS, RECIPES, SUPPLIERS, type RecipeSeed } from "./data";
import type { ReferenceIds } from "./reference";

export interface CatalogIds {
  productIdBySku: Record<string, string>;
  variantsBySku: Record<string, { id: string; name: string; priceDelta: number; recipeScale: number; servings: number | null }[]>;
  ingredientIdByCode: Record<string, string>;
  supplierIdByKey: Record<string, string>;
  recipeVersionIdByCode: Record<string, string>;
}

/** Costo de catálogo por unidad base (precio de presentación / cantidad). */
export function catalogUnitCost(code: string): Dec {
  const ing = INGREDIENTS.find((i) => i.code === code);
  if (!ing) throw new Error(`Ingrediente desconocido ${code}`);
  return dec(ing.packPrice).dividedBy(ing.packQty);
}

/**
 * Necesidades de ingredientes de una receta (recursivo sobre subrecetas, con detección de ciclos).
 * `scale` multiplica líneas escalables; `units` multiplica todo (número de piezas pedidas).
 */
export function recipeRequirements(code: string, scale: number, units: number, path: readonly string[] = []): Map<string, Dec> {
  if (path.includes(code)) throw new Error(`Referencia circular en recetas: ${[...path, code].join(" → ")}`);
  const recipe = RECIPES.find((r) => r.code === code);
  if (!recipe) throw new Error(`Receta desconocida ${code}`);
  const out = new Map<string, Dec>();
  const add = (k: string, q: Dec) => out.set(k, (out.get(k) ?? dec(0)).plus(q));
  for (const line of recipe.ingredients) {
    const factor = line.scalable === false ? units : scale * units;
    add(line.ingredient, dec(line.quantity).times(factor));
  }
  for (const comp of recipe.components ?? []) {
    const sub = RECIPES.find((r) => r.code === comp.subrecipe)!;
    const subScale = dec(comp.quantity).dividedBy(sub.yieldQuantity).times(scale).toNumber();
    for (const [k, q] of recipeRequirements(sub.code, subScale, units, [...path, code])) add(k, q);
  }
  return out;
}

export function requirementsCost(req: Map<string, Dec>): Dec {
  let total = dec(0);
  for (const [code, qty] of req) total = total.plus(qty.times(catalogUnitCost(code)));
  return total;
}

export async function seedCatalog(db: PrismaClient, ref: ReferenceIds, today: Date): Promise<CatalogIds> {
  for (const [i, c] of PRODUCT_CATEGORIES.entries()) await db.productCategory.create({ data: { ...c, sortOrder: i } });
  const categoryIdBySlug = Object.fromEntries((await db.productCategory.findMany()).map((c) => [c.slug, c.id]));

  const productIdBySku: CatalogIds["productIdBySku"] = {};
  const variantsBySku: CatalogIds["variantsBySku"] = {};
  for (const p of PRODUCTS) {
    const product = await db.product.create({
      data: {
        sku: p.sku,
        slug: p.slug,
        name: p.name,
        shortDescription: p.shortDescription,
        description: p.description,
        categoryId: categoryIdBySlug[p.category]!,
        basePrice: p.basePrice,
        servings: p.servings,
        prepTimeHours: p.prepTimeHours,
        productionUnits: p.productionUnits,
        storageInstructions: p.storage,
        highlightedIngredients: p.highlighted,
        flavorTags: [...p.flavors],
        isFeatured: p.featured ?? false,
        isSeasonal: p.seasonal ?? false,
        isCustomizable: p.customizable ?? false,
        status: "PUBLISHED",
        publishedAt: today,
        allergens: { create: p.allergens.map((key) => ({ allergenId: ref.allergenIdByKey[key]! })) },
        options: { create: (p.options ?? []).map((o, idx) => ({ ...o, sortOrder: idx })) },
        priceHistory: { create: { newPrice: p.basePrice, reason: "Precio inicial", approvedById: ref.userIdByRole.admin, approvedAt: today } },
      },
    });
    productIdBySku[p.sku] = product.id;
    variantsBySku[p.sku] = [];
    for (const [idx, v] of p.variants.entries()) {
      const variant = await db.productVariant.create({ data: { productId: product.id, sku: `${p.sku}-V${idx + 1}`, name: v.name, servings: v.servings, priceDelta: v.priceDelta, isDefault: idx === 0, sortOrder: idx } });
      variantsBySku[p.sku]!.push({ id: variant.id, name: v.name, priceDelta: v.priceDelta, recipeScale: v.recipeScale, servings: v.servings });
    }
  }

  for (const c of INGREDIENT_CATEGORIES) await db.ingredientCategory.create({ data: { ...c } });
  const ingCatIdByName = Object.fromEntries((await db.ingredientCategory.findMany()).map((c) => [c.name, c.id]));
  const ingredientIdByCode: Record<string, string> = {};
  for (const ing of INGREDIENTS) {
    const created = await db.ingredient.create({
      data: { code: ing.code, name: ing.name, categoryId: ingCatIdByName[ing.category]!, baseUnitId: ref.unitIdByCode[ing.unit]!, purchaseUnitId: ref.unitIdByCode[ing.purchaseUnit]!, purchaseQuantity: ing.packQty, minStock: ing.minStock, maxStock: ing.minStock * 6, location: ing.location },
    });
    ingredientIdByCode[ing.code] = created.id;
    if (["paq", "caja"].includes(ing.purchaseUnit) || (ing.purchaseUnit === "pz" && ing.unit !== "pz")) {
      await db.unitConversion.create({ data: { ingredientId: created.id, fromUnitId: ref.unitIdByCode[ing.purchaseUnit]!, toUnitId: ref.unitIdByCode[ing.unit]!, factor: ing.packQty, isValidated: true } });
    }
  }

  const supplierIdByKey: Record<string, string> = {};
  for (const s of SUPPLIERS) {
    const supplier = await db.supplier.create({ data: { name: s.name, contactName: s.contactName, phone: s.phone, email: s.email, isDemo: true } });
    supplierIdByKey[s.key] = supplier.id;
    for (const [idx, code] of s.ingredients.entries()) {
      const ing = INGREDIENTS.find((i) => i.code === code)!;
      const preferred = SUPPLIERS.find((x) => (x.ingredients as readonly string[]).includes(code))?.key === s.key;
      // El segundo proveedor de un insumo cotiza un poco más caro: permite comparar precios.
      const price = preferred ? ing.packPrice : Math.round(ing.packPrice * 1.08);
      await db.supplierIngredient.create({ data: { supplierId: supplier.id, ingredientId: ingredientIdByCode[code]!, supplierSku: `${s.key.toUpperCase()}-${idx + 1}`, packQuantity: ing.packQty, packPrice: price, leadTimeDays: s.key === "huerta" ? 1 : 3, isPreferred: preferred } });
    }
  }

  const recipeVersionIdByCode: Record<string, string> = {};
  const recipeIdByCode: Record<string, string> = {};
  // Subrecetas primero: los productos las referencian.
  const ordered = [...RECIPES].sort((a, b) => (a.kind === b.kind ? 0 : a.kind === "SUBRECIPE" ? -1 : 1));
  for (const r of ordered) {
    const estimated = requirementsCost(recipeRequirements(r.code, 1, 1));
    const recipe = await db.recipe.create({
      data: { code: r.code, name: r.name, kind: r.kind, subrecipeType: r.subrecipeType ?? null, productId: r.product ? productIdBySku[r.product]! : null, variantId: r.product ? variantsBySku[r.product]![0]!.id : null, status: "ACTIVE" },
    });
    recipeIdByCode[r.code] = recipe.id;
    const version = await db.recipeVersion.create({
      data: {
        recipeId: recipe.id,
        version: 1,
        yieldQuantity: r.yieldQuantity,
        yieldUnit: r.yieldUnit,
        servings: r.servings ?? null,
        prepMinutes: r.prepMinutes,
        bakeMinutes: r.bakeMinutes,
        decorationMinutes: r.decorationMinutes,
        instructions: r.instructions,
        wastePercent: r.wastePercent ?? null,
        estimatedCost: estimated.toDecimalPlaces(4).toString(),
        ingredients: { create: r.ingredients.map((l) => ({ ingredientId: ingredientIdByCode[l.ingredient]!, quantity: l.quantity, unitId: ref.unitIdByCode[unitOf(l.ingredient)]!, isScalable: l.scalable !== false, isPackaging: l.packaging ?? false })) },
        components: { create: (r.components ?? []).map((c) => ({ subrecipeId: recipeIdByCode[c.subrecipe]!, quantity: c.quantity })) },
      },
    });
    await db.recipe.update({ where: { id: recipe.id }, data: { currentVersionId: version.id } });
    recipeVersionIdByCode[r.code] = version.id;
  }

  return { productIdBySku, variantsBySku, ingredientIdByCode, supplierIdByKey, recipeVersionIdByCode };
}

function unitOf(code: string): string {
  return INGREDIENTS.find((i) => i.code === code)!.unit;
}

export type { RecipeSeed };
