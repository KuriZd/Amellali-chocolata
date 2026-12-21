import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { trackingTokenSchema } from "@/features/tracking/schemas";
import { formatDateLong, formatTime } from "@/lib/datetime";
import { formatMoney } from "@/lib/domain/money";
import { NotFoundError } from "@/lib/errors";
import { getTrackingByToken, type TrackingView } from "@/server/services/tracking-service";
import { getBusinessInfo } from "@/server/services/settings-service";

export const metadata: Metadata = { title: "Estado de tu pedido", robots: { index: false, follow: false }, referrer: "no-referrer" };

type Props = { params: Promise<{ token: string }>; searchParams: Promise<{ nuevo?: string }> };

async function load(token: string): Promise<TrackingView> {
  if (!trackingTokenSchema.safeParse(token).success) notFound();
  try {
    return await getTrackingByToken(token);
  } catch (error) {
    if (error instanceof NotFoundError) notFound();
    throw error;
  }
}

export default async function TrackingPage({ params, searchParams }: Props) {
  const [{ token }, { nuevo }] = await Promise.all([params, searchParams]);
  const [order, info] = await Promise.all([load(token), getBusinessInfo()]);
  const tz = info.timezone;
  const isNew = nuevo === "1";
  const isCancelled = order.status === "CANCELLED";

  return (
    <div className="mx-auto max-w-[1280px] px-5 pt-10 md:px-10">
      {isNew ? (
        <div role="status" className="mb-12 max-w-3xl border-l-2 border-sage-deep bg-cream px-6 py-5">
          <p className="font-serif text-2xl">Recibimos tu pedido, {order.customerFirstName}.</p>
          <p className="mt-2 text-sm leading-relaxed text-chocolate-soft">Te contactaremos para confirmarlo y acordar el anticipo. Guarda esta página o tu folio para consultar el estado cuando quieras.</p>
        </div>
      ) : null}
      <p className="text-chocolate-soft">Folio</p>
      <h1 className="font-serif text-[clamp(2.5rem,5vw,4rem)] leading-none font-normal tracking-normal tabular-nums">{order.folio}</h1>

      <div className="mt-12 grid gap-14 lg:grid-cols-[1.4fr_1fr] lg:gap-20">
        <div className="space-y-12">
          <section aria-labelledby="tr-estado" className="border-t border-chocolate/80 pt-6">
            <h2 id="tr-estado" className="text-sm font-medium text-chocolate-soft">
              Estado actual
            </h2>
            <p className={isCancelled ? "mt-2 font-serif text-4xl text-danger" : "mt-2 font-serif text-4xl"}>{order.statusLabel}</p>
            <p className="mt-3 text-sm text-chocolate-soft">
              {order.deliveryMethod === "DELIVERY" ? "Entrega a domicilio" : "Recoger en el atelier"} el {formatDateLong(order.deliveryDate, tz)}
              {order.deliveryWindow ? `, de ${order.deliveryWindow}` : `, a las ${formatTime(order.deliveryDate, tz)}`}.
            </p>
          </section>
          <section aria-labelledby="tr-historial">
            <h2 id="tr-historial" className="text-2xl">
              Historial
            </h2>
            <ol className="mt-5 space-y-0 border-l border-beige-strong">
              {order.history.map((h, i) => (
                <li key={`${h.label}-${i}`} className="relative pb-6 pl-6 last:pb-0">
                  <span aria-hidden="true" className={i === order.history.length - 1 ? "absolute top-1.5 -left-[5px] size-2.5 rounded-full bg-chocolate" : "absolute top-1.5 -left-[4px] size-2 rounded-full bg-beige-strong"} />
                  <p className="text-sm font-medium">{h.label}</p>
                  <p className="text-xs text-chocolate-soft tabular-nums">
                    {formatDateLong(h.at, tz)}, {formatTime(h.at, tz)}
                  </p>
                </li>
              ))}
            </ol>
          </section>
          <section aria-labelledby="tr-productos">
            <h2 id="tr-productos" className="text-2xl">
              Productos
            </h2>
            <ul className="mt-4 divide-y divide-beige-strong border-y border-beige-strong text-sm">
              {order.items.map((item, i) => (
                <li key={`${item.name}-${i}`} className="flex justify-between gap-4 py-3">
                  <span>
                    {item.quantity} × {item.name}
                    {item.variant ? <span className="block text-chocolate-soft">{item.variant}</span> : null}
                  </span>
                  <span className="tabular-nums">{formatMoney(item.lineTotal)}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>
        <aside aria-label="Pago" className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <h2 className="text-3xl">Pago</h2>
          <dl className="space-y-2.5 text-sm">
            <div className="flex justify-between">
              <dt>Subtotal</dt>
              <dd className="tabular-nums">{formatMoney(order.subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt>Envío</dt>
              <dd className="tabular-nums">{formatMoney(order.deliveryFee)}</dd>
            </div>
            <div className="flex justify-between border-t border-beige-strong pt-3 font-serif text-2xl">
              <dt>Total</dt>
              <dd className="tabular-nums">{formatMoney(order.total)}</dd>
            </div>
            <div className="flex justify-between">
              <dt>Anticipo requerido</dt>
              <dd className="tabular-nums">{formatMoney(order.depositRequired)}</dd>
            </div>
            <div className="flex justify-between">
              <dt>Pagado</dt>
              <dd className="tabular-nums">{formatMoney(order.amountPaid)}</dd>
            </div>
            <div className="flex justify-between font-medium">
              <dt>Saldo pendiente</dt>
              <dd className="tabular-nums">{formatMoney(order.balance)}</dd>
            </div>
          </dl>
          <p className="text-sm">
            Estado del pago: <span className="font-medium">{order.paymentStatusLabel}</span>
          </p>
          {order.paymentMethod ? (
            <p className="text-sm leading-relaxed text-chocolate-soft">
              Forma de pago elegida: {order.paymentMethod.name}.{order.paymentMethod.instructions ? ` ${order.paymentMethod.instructions}` : ""}
            </p>
          ) : null}
          <p className="border-t border-beige-strong pt-6 text-sm text-chocolate-soft">
            ¿Necesitas cambiar algo?{" "}
            <Link href="/contacto" className="text-chocolate underline underline-offset-4">
              Escríbenos
            </Link>{" "}
            con tu folio.
          </p>
        </aside>
      </div>
    </div>
  );
}
