import "server-only";
import type { Prisma } from "@/generated/prisma/client";
import { CATALOG_PAGE_SIZE, type CatalogFilters } from "@/features/catalog/schemas";
import type { CategoryDTO, ProductCardDTO, ProductDetailDTO } from "@/features/catalog/types";
import { dec } from "@/lib/domain/decimal";
import { db } from "@/server/db/client";

/** Solo productos visibles para el público: publicados y activos. */
const PUBLIC_WHERE = { status: "PUBLISHED", isActive: true } as const satisfies Prisma.ProductWhereInput;

const cardInclude = {
  category: { select: { slug: true, name: true } },
  variants: { where: { isActive: true }, select: { priceDelta: true } },
  images: { orderBy: { sortOrder: "asc" }, take: 1, select: { url: true, alt: true } },
} as const satisfies Prisma.ProductInclude;

type CardRow = Prisma.ProductGetPayload<{ include: typeof cardInclude }>;

function toCard(p: CardRow): ProductCardDTO {
  const minDelta = p.variants.reduce((min, v) => (v.priceDelta.lessThan(min) ? v.priceDelta : min), p.variants[0]?.priceDelta ?? dec(0));
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    shortDescription: p.shortDescription,
    categorySlug: p.category.slug,
    categoryName: p.category.name,
    fromPrice: dec(p.basePrice).plus(dec(minDelta)).toFixed(2),
    hasVariants: p.variants.length > 1,
    isAvailable: p.isAvailable,
    isSeasonal: p.isSeasonal,
    isCustomizable: p.isCustomizable,
    servings: p.servings,
    image: p.images[0] ?? null,
  };
}

function buildWhere(f: CatalogFilters): Prisma.ProductWhereInput {
  const and: Prisma.ProductWhereInput[] = [PUBLIC_WHERE];
  if (f.q) and.push({ OR: [{ name: { contains: f.q, mode: "insensitive" } }, { shortDescription: { contains: f.q, mode: "insensitive" } }, { flavorTags: { has: f.q } }] });
  if (f.categoria) and.push({ category: { slug: f.categoria, isActive: true } });
  if (f.sabor) and.push({ flavorTags: { has: f.sabor } });
  if (f.min !== undefined) and.push({ basePrice: { gte: f.min } });
  if (f.max !== undefined) and.push({ basePrice: { lte: f.max } });
  if (f.disponible) and.push({ isAvailable: true });
  if (f.temporada) and.push({ isSeasonal: true });
  return { AND: and };
}

const ORDER_BY: Record<CatalogFilters["orden"], Prisma.ProductOrderByWithRelationInput[]> = {
  destacados: [{ isFeatured: "desc" }, { category: { sortOrder: "asc" } }, { name: "asc" }],
  "precio-asc": [{ basePrice: "asc" }, { name: "asc" }],
  "precio-desc": [{ basePrice: "desc" }, { name: "asc" }],
  nombre: [{ name: "asc" }],
};

export interface CatalogPage {
  items: ProductCardDTO[];
  total: number;
  page: number;
  pageCount: number;
}

/** Devuelve las páginas 1..N acumuladas (carga progresiva con "Ver más"). */
export async function listCatalog(f: CatalogFilters): Promise<CatalogPage> {
  const where = buildWhere(f);
  const [total, rows] = await Promise.all([
    db.product.count({ where }),
    db.product.findMany({ where, include: cardInclude, orderBy: ORDER_BY[f.orden], take: f.pagina * CATALOG_PAGE_SIZE }),
  ]);
  return { items: rows.map(toCard), total, page: f.pagina, pageCount: Math.max(1, Math.ceil(total / CATALOG_PAGE_SIZE)) };
}

export async function listFeatured(limit = 6): Promise<ProductCardDTO[]> {
  const rows = await db.product.findMany({ where: { ...PUBLIC_WHERE, isFeatured: true }, include: cardInclude, orderBy: [{ isSeasonal: "desc" }, { name: "asc" }], take: limit });
  return rows.map(toCard);
}

export async function listSeasonal(limit = 4): Promise<ProductCardDTO[]> {
  const rows = await db.product.findMany({ where: { ...PUBLIC_WHERE, isSeasonal: true }, include: cardInclude, orderBy: { name: "asc" }, take: limit });
  return rows.map(toCard);
}

export async function listCategories(): Promise<CategoryDTO[]> {
  const rows = await db.productCategory.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" }, include: { _count: { select: { products: { where: PUBLIC_WHERE } } } } });
  return rows.filter((c) => c._count.products > 0).map((c) => ({ id: c.id, slug: c.slug, name: c.name, productCount: c._count.products }));
}

export async function listFlavors(): Promise<string[]> {
  const rows = await db.product.findMany({ where: PUBLIC_WHERE, select: { flavorTags: true } });
  return [...new Set(rows.flatMap((r) => r.flavorTags))].filter((f) => f !== "A elección").sort((a, b) => a.localeCompare(b, "es"));
}

export async function getProductBySlug(slug: string): Promise<ProductDetailDTO | null> {
  const p = await db.product.findFirst({
    where: { ...PUBLIC_WHERE, slug },
    include: {
      ...cardInclude,
      variants: { where: { isActive: true }, orderBy: { sortOrder: "asc" } },
      images: { orderBy: { sortOrder: "asc" }, select: { url: true, alt: true } },
      options: { where: { isActive: true }, orderBy: [{ type: "asc" }, { sortOrder: "asc" }] },
      allergens: { include: { allergen: true } },
    },
  });
  if (!p) return null;
  return {
    ...toCard(p),
    description: p.description,
    basePrice: p.basePrice.toFixed(2),
    prepTimeHours: p.prepTimeHours,
    storageInstructions: p.storageInstructions,
    highlightedIngredients: p.highlightedIngredients,
    allergens: p.allergens.map((a) => a.allergen.name),
    variants: p.variants.map((v) => ({ id: v.id, name: v.name, servings: v.servings, priceDelta: v.priceDelta.toFixed(2), isDefault: v.isDefault })),
    options: p.options.map((o) => ({ id: o.id, type: o.type, name: o.name, priceDelta: o.priceDelta.toFixed(2) })),
    images: p.images,
  };
}

/** Relacionados: misma categoría primero, luego sabores compartidos. */
export async function listRelated(productId: string, categorySlug: string, limit = 4): Promise<ProductCardDTO[]> {
  const same = await db.product.findMany({ where: { ...PUBLIC_WHERE, id: { not: productId }, category: { slug: categorySlug } }, include: cardInclude, take: limit, orderBy: { isFeatured: "desc" } });
  if (same.length >= limit) return same.map(toCard);
  const source = await db.product.findUnique({ where: { id: productId }, select: { flavorTags: true } });
  const others = await db.product.findMany({
    where: { ...PUBLIC_WHERE, id: { notIn: [productId, ...same.map((s) => s.id)] }, flavorTags: { hasSome: source?.flavorTags ?? [] } },
    include: cardInclude,
    take: limit - same.length,
  });
  return [...same, ...others].map(toCard);
}

export async function listPublicSlugs(): Promise<{ slug: string; updatedAt: Date }[]> {
  return db.product.findMany({ where: PUBLIC_WHERE, select: { slug: true, updatedAt: true } });
}

export interface GalleryImage {
  url: string;
  alt: string;
  productName: string;
  productSlug: string;
}

/** Fotografías reales cargadas en productos publicados (no hay imágenes de relleno). */
export async function listGalleryImages(limit = 36): Promise<GalleryImage[]> {
  const rows = await db.productImage.findMany({ where: { product: PUBLIC_WHERE }, include: { product: { select: { name: true, slug: true } } }, orderBy: [{ product: { name: "asc" } }, { sortOrder: "asc" }], take: limit });
  return rows.map((r) => ({ url: r.url, alt: r.alt || r.product.name, productName: r.product.name, productSlug: r.product.slug }));
}
