import type { Metadata } from "next";
import { TrackingLookupForm } from "@/features/tracking/components/tracking-lookup-form";

export const metadata: Metadata = { title: "Seguir mi pedido", description: "Consulta el estado de tu pedido con tu folio y tu teléfono.", alternates: { canonical: "/seguimiento" } };

export default function TrackingLookupPage() {
  return (
    <div className="mx-auto max-w-[1280px] px-5 pt-10 md:px-10">
      <h1 className="text-[clamp(2.75rem,6vw,5rem)] leading-none font-normal">Seguir mi pedido</h1>
      <p className="mt-5 mb-12 max-w-[52ch] text-chocolate-soft">Escribe el folio de tu pedido y los últimos cuatro dígitos del teléfono con que lo registraste.</p>
      <TrackingLookupForm />
    </div>
  );
}
