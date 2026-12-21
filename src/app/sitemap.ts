import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { getEnv } from "@/config/env";
import { listPublicSlugs } from "@/server/repositories/catalog-repository";

const STATIC_PATHS = ["", "/catalogo", "/personaliza", "/nosotros", "/galeria", "/contacto", "/seguimiento", "/aviso-de-privacidad", "/terminos"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Se genera en cada petición: usa la base de datos y el APP_URL del entorno de ejecución, no del build.
  await connection();
  const base = getEnv().APP_URL;
  const products = await listPublicSlugs();
  return [
    ...STATIC_PATHS.map((path) => ({ url: `${base}${path}`, changeFrequency: "weekly" as const, priority: path === "" ? 1 : 0.6 })),
    ...products.map((p) => ({ url: `${base}/catalogo/${p.slug}`, lastModified: p.updatedAt, changeFrequency: "weekly" as const, priority: 0.8 })),
  ];
}
