import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { getEnv } from "@/config/env";

export default async function robots(): Promise<MetadataRoute.Robots> {
  // Se genera en cada petición: usa la base de datos y el APP_URL del entorno de ejecución, no del build.
  await connection();
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/login", "/api", "/carrito", "/checkout", "/seguimiento/"] }],
    sitemap: `${getEnv().APP_URL}/sitemap.xml`,
  };
}
