import { z } from "zod";

export const CATALOG_SORTS = ["destacados", "precio-asc", "precio-desc", "nombre"] as const;
export type CatalogSort = (typeof CATALOG_SORTS)[number];
export const CATALOG_PAGE_SIZE = 9;

const optionalText = z.string().trim().max(80).optional().transform((v) => (v ? v : undefined));
const emptyToUndefined = (v: unknown) => (v === "" || v === null ? undefined : v);
const optionalMoney = z.preprocess(emptyToUndefined, z.coerce.number().min(0).max(1_000_000).optional()).catch(undefined);

/** Filtros del catálogo desde la URL; valores inválidos se ignoran en lugar de fallar. */
export const catalogFilterSchema = z.object({
  q: optionalText,
  categoria: optionalText,
  sabor: optionalText,
  min: optionalMoney,
  max: optionalMoney,
  disponible: z.enum(["1"]).optional().catch(undefined),
  temporada: z.enum(["1"]).optional().catch(undefined),
  orden: z.enum(CATALOG_SORTS).default("destacados").catch("destacados"),
  pagina: z.coerce.number().int().min(1).max(50).default(1).catch(1),
});

export type CatalogFilters = z.infer<typeof catalogFilterSchema>;

export function parseCatalogFilters(params: Record<string, string | string[] | undefined>): CatalogFilters {
  const flat = Object.fromEntries(Object.entries(params).map(([k, v]) => [k, Array.isArray(v) ? v[0] : v]));
  return catalogFilterSchema.parse(flat);
}

/** Serializa filtros a query string omitiendo valores por defecto. */
export function catalogQuery(f: Partial<CatalogFilters>): string {
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(f)) {
    if (v === undefined || v === "" || (k === "orden" && v === "destacados") || (k === "pagina" && v === 1)) continue;
    params.set(k, String(v));
  }
  const qs = params.toString();
  return qs ? `?${qs}` : "";
}
