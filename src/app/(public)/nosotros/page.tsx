import type { Metadata } from "next";
import Link from "next/link";
import { ProsePage } from "@/components/public/prose-page";
import { getBusinessInfo, listDeliveryZones } from "@/server/services/settings-service";

export const metadata: Metadata = { title: "Nosotros", description: "Cómo trabajamos: pastelería por encargo, con fecha y horario para cada pedido.", alternates: { canonical: "/nosotros" } };

export default async function AboutPage() {
  const [info, zones] = await Promise.all([getBusinessInfo(), listDeliveryZones()]);
  return (
    <ProsePage title="Cómo trabajamos" lead={`${info.businessName} es una pastelería de inspiración francesa que trabaja por encargo.`}>
      <h2>Por encargo, con fecha</h2>
      <p>No horneamos para llenar una vitrina. Cada pedido entra a nuestro calendario de producción con su fecha y su horario, y a partir de ahí planeamos compras, horneado y decoración. Por eso pedimos al menos {info.minLeadTimeHours} horas de anticipación y limitamos cuántos pedidos aceptamos por día.</p>
      <h2>Lo que verás en cada producto</h2>
      <p>Porciones aproximadas, tiempo de preparación, ingredientes destacados, alérgenos y cómo conservarlo. Si tienes una alergia o una restricción, escríbela en las notas del pedido y te contactamos antes de producir.</p>
      <h2>Pasteles a tu medida</h2>
      <p>
        En <Link href="/personaliza" className="text-chocolate underline underline-offset-4">Diseña tu pastel</Link> eliges tamaño, sabor, relleno, cobertura y decoración, y puedes compartir imágenes de referencia. Revisamos cada solicitud y te enviamos una cotización antes de confirmar.
      </p>
      <h2>Entregas</h2>
      <p>{zones.length ? `Puedes recoger tu pedido en el atelier o recibirlo en casa dentro de nuestras zonas de entrega (${zones.map((z) => z.name).join(", ")}).` : "Por ahora las entregas son en el atelier, en el horario que elijas al hacer tu pedido."}</p>
    </ProsePage>
  );
}
