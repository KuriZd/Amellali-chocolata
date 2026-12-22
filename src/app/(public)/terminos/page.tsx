import type { Metadata } from "next";
import { ProsePage } from "@/components/public/prose-page";
import { getBusinessInfo } from "@/server/services/settings-service";

export const metadata: Metadata = { title: "Términos y condiciones", alternates: { canonical: "/terminos" } };

export default async function TermsPage() {
  const info = await getBusinessInfo();
  return (
    <ProsePage title="Términos y condiciones" lead={`Condiciones para pedidos y cotizaciones realizados en el sitio de ${info.businessName}.`}>
      <h2>Pedidos</h2>
      <p>Todos nuestros productos se elaboran por encargo. Un pedido enviado desde el sitio queda como recibido; se confirma cuando validamos la fecha, los productos y el anticipo. Los precios mostrados están en pesos mexicanos (MXN) y el precio que vale es el que calcula el sistema al enviar el pedido.</p>
      <h2>Anticipación y fechas</h2>
      <p>Pedimos al menos {info.minLeadTimeHours} horas de anticipación; algunos productos requieren más. Solo puedes elegir fechas y horarios que podemos cumplir según nuestro calendario de producción.</p>
      <h2>Anticipo y pago</h2>
      <p>Para reservar la fecha se requiere un anticipo del {info.depositPercent} % del total. El saldo se liquida antes o al momento de la entrega. Te enviaremos las indicaciones de pago al confirmar tu pedido.</p>
      <h2>Pasteles personalizados</h2>
      <p>Las solicitudes hechas en el configurador generan una cotización. El presupuesto que ves al diseñar es una estimación; el precio final se confirma en la cotización y tiene una vigencia de {info.quotationValidityDays} días.</p>
      <h2>Cambios y cancelaciones</h2>
      <p>Si necesitas cambiar o cancelar un pedido, contáctanos con tu folio lo antes posible. Las condiciones de cambio, cancelación y devolución del anticipo dependen del avance de la producción y se acuerdan contigo al confirmar el pedido.</p>
      <h2>Alérgenos</h2>
      <p>Cada producto indica sus alérgenos registrados. Nuestro taller maneja trigo, lácteos, huevo y frutos secos, por lo que no podemos garantizar la ausencia de trazas.</p>
    </ProsePage>
  );
}
