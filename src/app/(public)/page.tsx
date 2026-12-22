import type { Metadata } from "next";
import Link from "next/link";
import { Faq } from "@/components/public/home/faq";
import { Hero } from "@/components/public/home/hero";
import { Process } from "@/components/public/home/process";
import { JsonLd } from "@/components/public/json-ld";
import { ProductCard } from "@/components/public/product-card";
import { buttonVariants } from "@/components/ui/button";
import { SITE } from "@/config/site";
import { getEnv } from "@/config/env";
import { fromLocalDateTime } from "@/lib/datetime";
import { dec } from "@/lib/domain/decimal";
import { listFeatured, listSeasonal } from "@/server/repositories/catalog-repository";
import { getAvailability } from "@/server/services/scheduling-service";
import { getBusinessInfo, listDeliveryZones, listOfflinePaymentMethods } from "@/server/services/settings-service";

export const metadata: Metadata = { title: { absolute: `${SITE.name} · Pastelería artesanal por encargo` }, alternates: { canonical: "/" } };

async function nextDeliveryDate(timeZone: string) {
  const [first] = await getAvailability(0, dec(1));
  if (!first) return null;
  const date = fromLocalDateTime(first.date, "12:00", timeZone);
  const part = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("es-MX", { timeZone, ...o }).format(date);
  return { weekday: part({ weekday: "long" }), day: part({ day: "numeric" }), month: part({ month: "long" }) };
}

export default async function HomePage() {
  const info = await getBusinessInfo();
  const [featured, seasonal, zones, payments, nextDate] = await Promise.all([listFeatured(6), listSeasonal(9), listDeliveryZones(), listOfflinePaymentMethods(), nextDeliveryDate(info.timezone)]);
  const appUrl = getEnv().APP_URL;
  const seasonalOnly = seasonal.filter((p) => !featured.some((f) => f.id === p.id)).slice(0, 3);
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Bakery",
          name: info.businessName,
          url: appUrl,
          ...(info.contactEmail ? { email: info.contactEmail } : {}),
          ...(info.contactPhone ? { telephone: info.contactPhone } : {}),
          ...(info.address ? { address: info.address } : {}),
          currenciesAccepted: info.currency,
        }}
      />
      <Hero nextDate={nextDate} leadTimeHours={info.minLeadTimeHours} />

      {featured.length > 0 ? (
        <section aria-labelledby="seleccion" className="mx-auto max-w-[1280px] px-5 py-24 md:px-10">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <h2 id="seleccion" className="max-w-[16ch] text-[clamp(2.25rem,4vw,3.5rem)] leading-[1.05] font-normal">
              Selección de la casa
            </h2>
            <Link href="/catalogo" className="text-sm underline underline-offset-[6px] decoration-gold hover:decoration-chocolate">
              Ver todo el catálogo
            </Link>
          </div>
          <div className="mt-12 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      ) : null}

      <section aria-labelledby="oficio" className="bg-cream">
        <div className="mx-auto grid max-w-[1280px] gap-10 px-5 py-24 md:px-10 lg:grid-cols-[1fr_1fr] lg:gap-20">
          <h2 id="oficio" className="text-[clamp(2.25rem,4vw,3.5rem)] leading-[1.05] font-normal">
            Horneamos para una fecha, no para la vitrina
          </h2>
          <div className="space-y-5 text-lg leading-relaxed text-chocolate-soft lg:pt-3">
            <p>Cada pedido entra a nuestro calendario de producción con su propia fecha y horario. Por eso pedimos anticipación: así compramos, horneamos y decoramos a tiempo para tu entrega.</p>
            <p>En cada producto encontrarás porciones, ingredientes destacados, alérgenos y cómo conservarlo.</p>
            <Link href="/nosotros" className="inline-block text-base text-chocolate underline underline-offset-[6px] decoration-gold hover:decoration-chocolate">
              Conoce el atelier
            </Link>
          </div>
        </div>
      </section>

      {seasonalOnly.length > 0 ? (
        <section aria-labelledby="temporada" className="mx-auto max-w-[1280px] px-5 py-24 md:px-10">
          <h2 id="temporada" className="text-[clamp(2.25rem,4vw,3.5rem)] leading-[1.05] font-normal">
            De temporada
          </h2>
          <div className="mt-12 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            {seasonalOnly.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      ) : null}

      <Process depositPercent={info.depositPercent} leadTimeHours={info.minLeadTimeHours} hasDelivery={zones.length > 0} />
      <Faq leadTimeHours={info.minLeadTimeHours} depositPercent={info.depositPercent} zones={zones} payments={payments} />

      <section aria-labelledby="contacto-cta" className="mx-auto max-w-[1280px] px-5 pt-12 md:px-10">
        <div className="border-t border-chocolate/80 pt-12 md:flex md:items-end md:justify-between md:gap-10">
          <h2 id="contacto-cta" className="max-w-[20ch] text-[clamp(2rem,3.5vw,3rem)] leading-[1.08] font-normal">
            ¿Tienes una celebración en mente? Cuéntanos.
          </h2>
          <div className="mt-8 flex flex-wrap gap-3 md:mt-0">
            <Link href="/personaliza" className={buttonVariants({ size: "lg" })}>
              Diseñar mi pastel
            </Link>
            <Link href="/contacto" className={buttonVariants({ size: "lg", variant: "secondary" })}>
              Escribirnos
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
