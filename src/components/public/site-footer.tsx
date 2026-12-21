import Link from "next/link";
import { groupBusinessHours } from "@/features/site/hours";
import type { PublicBusinessInfo } from "@/server/services/settings-service";
import { PRIMARY_NAV } from "./site-header";

const SOCIAL_LABELS: Record<string, string> = { instagram: "Instagram", facebook: "Facebook", tiktok: "TikTok", pinterest: "Pinterest" };

/** Solo muestra datos de contacto configurados en Información del negocio: nada inventado. */
export function SiteFooter({ info }: { info: PublicBusinessInfo }) {
  const hours = groupBusinessHours(info.hours);
  const socials = Object.entries(info.socialLinks);
  return (
    <footer className="mt-32 border-t border-beige-strong/70 bg-cream">
      <div className="mx-auto grid max-w-[1280px] gap-12 px-5 py-16 md:grid-cols-[1.4fr_1fr_1fr] md:px-10">
        <div>
          <p className="font-serif text-3xl">{info.businessName}</p>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-chocolate-soft">Pastelería por encargo. Pedimos al menos {info.minLeadTimeHours} horas de anticipación y un anticipo del {info.depositPercent} % para reservar la fecha.</p>
          <address className="mt-6 space-y-1 text-sm not-italic">
            {info.address ? <p>{info.address}</p> : null}
            {info.contactPhone ? (
              <p>
                <a href={`tel:${info.contactPhone.replace(/\s/g, "")}`} className="underline-offset-4 hover:underline">
                  {info.contactPhone}
                </a>
              </p>
            ) : null}
            {info.contactEmail ? (
              <p>
                <a href={`mailto:${info.contactEmail}`} className="underline-offset-4 hover:underline">
                  {info.contactEmail}
                </a>
              </p>
            ) : null}
          </address>
        </div>
        <div>
          <h2 className="font-sans text-sm font-semibold">Horario de atención</h2>
          <dl className="mt-4 space-y-1.5 text-sm">
            {hours.map((g) => (
              <div key={g.days} className="flex justify-between gap-6">
                <dt className="text-chocolate-soft">{g.days}</dt>
                <dd className="tabular-nums">{g.hours}</dd>
              </div>
            ))}
          </dl>
        </div>
        <nav aria-label="Pie de página">
          <h2 className="font-sans text-sm font-semibold">El atelier</h2>
          <ul className="mt-4 space-y-1.5 text-sm">
            {[...PRIMARY_NAV, { href: "/galeria", label: "Galería" }, { href: "/seguimiento", label: "Seguir mi pedido" }].map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="underline-offset-4 hover:underline">
                  {l.label}
                </Link>
              </li>
            ))}
            {socials.map(([network, url]) => (
              <li key={network}>
                <a href={url} rel="noopener noreferrer" target="_blank" className="underline-offset-4 hover:underline">
                  {SOCIAL_LABELS[network] ?? network}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="mx-auto flex max-w-[1280px] flex-wrap gap-x-8 gap-y-2 border-t border-beige-strong/50 px-5 py-6 text-xs text-chocolate-soft md:px-10">
        <p>
          © {new Date().getFullYear()} {info.businessName}
        </p>
        <Link href="/aviso-de-privacidad" className="underline-offset-4 hover:underline">
          Aviso de privacidad
        </Link>
        <Link href="/terminos" className="underline-offset-4 hover:underline">
          Términos y condiciones
        </Link>
      </div>
    </footer>
  );
}
