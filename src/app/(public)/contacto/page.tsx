import type { Metadata } from "next";
import { ContactForm } from "@/features/contact/components/contact-form";
import { groupBusinessHours } from "@/features/site/hours";
import { getBusinessInfo } from "@/server/services/settings-service";

export const metadata: Metadata = { title: "Contacto", description: "Escríbenos para dudas, pedidos especiales o celebraciones.", alternates: { canonical: "/contacto" } };

export default async function ContactPage() {
  const info = await getBusinessInfo();
  const whatsapp = info.whatsappNumber?.replace(/\D/g, "");
  return (
    <div className="mx-auto max-w-[1280px] px-5 pt-10 md:px-10">
      <h1 className="text-[clamp(2.75rem,6vw,5rem)] leading-none font-normal">Contacto</h1>
      <div className="mt-12 grid gap-14 lg:grid-cols-[1fr_1.5fr] lg:gap-20">
        <div className="space-y-10">
          <p className="max-w-[42ch] text-lg leading-relaxed text-chocolate-soft">¿Dudas sobre un pedido, una celebración grande o un pastel especial? Escríbenos y te respondemos en horario de atención.</p>
          <dl className="space-y-5 text-sm">
            {info.contactEmail ? (
              <div>
                <dt className="font-medium">Correo</dt>
                <dd>
                  <a href={`mailto:${info.contactEmail}`} className="underline-offset-4 hover:underline">
                    {info.contactEmail}
                  </a>
                </dd>
              </div>
            ) : null}
            {info.contactPhone ? (
              <div>
                <dt className="font-medium">Teléfono</dt>
                <dd>
                  <a href={`tel:${info.contactPhone.replace(/\s/g, "")}`} className="underline-offset-4 hover:underline">
                    {info.contactPhone}
                  </a>
                </dd>
              </div>
            ) : null}
            {whatsapp ? (
              <div>
                <dt className="font-medium">WhatsApp</dt>
                <dd>
                  <a href={`https://wa.me/${whatsapp}`} rel="noopener noreferrer" target="_blank" className="underline-offset-4 hover:underline">
                    Abrir conversación
                  </a>
                </dd>
              </div>
            ) : null}
            {info.address ? (
              <div>
                <dt className="font-medium">Dirección</dt>
                <dd>{info.address}</dd>
              </div>
            ) : null}
            <div>
              <dt className="font-medium">Horario</dt>
              {groupBusinessHours(info.hours).map((g) => (
                <dd key={g.days} className="tabular-nums">
                  {g.days}: {g.hours}
                </dd>
              ))}
            </div>
          </dl>
        </div>
        <ContactForm />
      </div>
    </div>
  );
}
