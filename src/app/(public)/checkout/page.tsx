import type { Metadata } from "next";
import { CheckoutForm } from "@/features/checkout/components/checkout-form";
import { getBusinessInfo, listDeliveryZones, listOfflinePaymentMethods } from "@/server/services/settings-service";

export const metadata: Metadata = { title: "Finalizar pedido", robots: { index: false } };

export default async function CheckoutPage() {
  const [info, payments, zones] = await Promise.all([getBusinessInfo(), listOfflinePaymentMethods(), listDeliveryZones()]);
  return (
    <div className="mx-auto max-w-[1280px] px-5 pt-10 md:px-10">
      <h1 className="text-[clamp(2.75rem,6vw,5rem)] leading-none font-normal">Finalizar pedido</h1>
      <p className="mt-5 mb-12 max-w-[60ch] text-chocolate-soft">Revisa tus datos, elige cuándo lo necesitas y cómo pagarás el anticipo del {info.depositPercent} %. Recibirás un folio para seguir tu pedido.</p>
      <CheckoutForm paymentMethods={payments} timeZone={info.timezone} hasDeliveryZones={zones.length > 0} />
    </div>
  );
}
