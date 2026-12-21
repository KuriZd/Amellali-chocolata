import { SiteFooter } from "@/components/public/site-footer";
import { SiteHeader } from "@/components/public/site-header";
import { getBusinessInfo } from "@/server/services/settings-service";

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const info = await getBusinessInfo();
  return (
    <>
      <a href="#contenido" className="sr-only z-50 bg-chocolate px-4 py-2 text-ivory focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
        Saltar al contenido
      </a>
      <SiteHeader businessName={info.businessName} />
      <main id="contenido">{children}</main>
      <SiteFooter info={info} />
    </>
  );
}
