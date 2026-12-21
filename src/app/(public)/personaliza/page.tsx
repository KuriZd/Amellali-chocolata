import type { Metadata } from "next";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Configurator } from "@/features/configurator/components/configurator";
import { getConfiguratorCatalog } from "@/server/services/configurator-service";
import { getBusinessInfo } from "@/server/services/settings-service";

export const metadata: Metadata = {
  title: "Diseña tu pastel",
  description: "Elige tamaño, sabor, relleno, cobertura y decoración, adjunta ideas y recibe una cotización.",
  alternates: { canonical: "/personaliza" },
};

export default async function ConfiguratorPage({ searchParams }: { searchParams: Promise<{ tipo?: string }> }) {
  const [{ tipo }, products, info] = await Promise.all([searchParams, getConfiguratorCatalog(), getBusinessInfo()]);
  return (
    <div className="mx-auto max-w-[1280px] px-5 pt-10 md:px-10">
      <h1 className="text-[clamp(2.75rem,6vw,5rem)] leading-none font-normal">Diseña tu pastel</h1>
      <p className="mt-5 mb-14 max-w-[58ch] text-chocolate-soft">Arma tu pastel en diez pasos. Al final recibirás un folio y te enviaremos la cotización con el precio definitivo.</p>
      {products.length > 0 ? (
        <Configurator products={products} timeZone={info.timezone} depositPercent={info.depositPercent} initialProductId={tipo} />
      ) : (
        <div className="max-w-md">
          <p className="text-chocolate-soft">Por ahora no tenemos pasteles personalizables disponibles. Escríbenos y lo platicamos.</p>
          <Link href="/contacto" className={buttonVariants({ className: "mt-6" })}>
            Escribirnos
          </Link>
        </div>
      )}
    </div>
  );
}
