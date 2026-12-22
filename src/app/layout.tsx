import type { Metadata } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import { connection } from "next/server";
import { getEnv } from "@/config/env";
import { SITE } from "@/config/site";
import "@/styles/globals.css";

const cormorant = Cormorant_Garamond({ subsets: ["latin"], weight: ["400", "500", "600"], style: ["normal", "italic"], variable: "--font-cormorant", display: "swap" });
const manrope = Manrope({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-manrope", display: "swap" });

export function generateMetadata(): Metadata {
  return {
    metadataBase: new URL(getEnv().APP_URL),
    title: { default: SITE.name, template: `%s · ${SITE.name}` },
    description: SITE.description,
    openGraph: { siteName: SITE.name, locale: "es_MX", type: "website" },
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // La CSP con nonce por petición (src/proxy.ts) exige renderizado dinámico. Ver docs/DECISIONS.md D-009.
  await connection();
  return (
    <html lang="es-MX" className={`${cormorant.variable} ${manrope.variable}`}>
      <body>{children}</body>
    </html>
  );
}
