import type { Metadata } from "next";
import { ProsePage } from "@/components/public/prose-page";
import { getBusinessInfo } from "@/server/services/settings-service";

export const metadata: Metadata = { title: "Aviso de privacidad", alternates: { canonical: "/aviso-de-privacidad" } };

export default async function PrivacyPage() {
  const info = await getBusinessInfo();
  const contact = info.contactEmail ?? "los medios de contacto publicados en este sitio";
  return (
    <ProsePage title="Aviso de privacidad" lead={`${info.businessName} es responsable del tratamiento de los datos personales que nos proporcionas en este sitio.`}>
      <h2>Datos que recabamos</h2>
      <p>Nombre, teléfono, correo electrónico y, si eliges envío a domicilio, la dirección de entrega. En el configurador también recibimos las imágenes de referencia que decidas compartir.</p>
      <h2>Para qué los usamos</h2>
      <ul>
        <li>Registrar, confirmar, producir y entregar tu pedido o cotización.</li>
        <li>Comunicarnos contigo sobre el estado del pedido, el anticipo y el pago.</li>
        <li>Atender los mensajes que nos envías por el formulario de contacto.</li>
      </ul>
      <p>
        Solo si lo autorizas al marcar la casilla correspondiente, usaremos tu correo o WhatsApp para enviarte novedades y promociones. Puedes retirar ese consentimiento en cualquier momento escribiendo a <strong>{contact}</strong>.
      </p>
      <h2>Con quién los compartimos</h2>
      <p>No vendemos tus datos. Solo los compartimos con proveedores que necesitamos para operar (por ejemplo, alojamiento del sitio o servicios de entrega), y únicamente para cumplir tu pedido.</p>
      <h2>Tus derechos</h2>
      <p>
        Puedes solicitar el acceso, rectificación, cancelación u oposición al tratamiento de tus datos (derechos ARCO) escribiendo a <strong>{contact}</strong> con tu nombre y el folio de tu pedido, si lo tienes.
      </p>
      <h2>Almacenamiento en tu navegador</h2>
      <p>Guardamos tu carrito y el avance del configurador en el almacenamiento local de tu navegador para que no pierdas lo que elegiste. No usamos cookies de publicidad ni de seguimiento.</p>
    </ProsePage>
  );
}
