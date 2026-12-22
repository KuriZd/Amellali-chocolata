import { formatMoney } from "@/lib/domain/money";
import type { DeliveryZoneInfo, PaymentOption } from "@/server/services/settings-service";

interface FaqProps {
  leadTimeHours: number;
  depositPercent: number;
  zones: DeliveryZoneInfo[];
  payments: PaymentOption[];
}

/** Las respuestas se arman con la configuración real del negocio, no con texto fijo. */
export function Faq({ leadTimeHours, depositPercent, zones, payments }: FaqProps) {
  const items = [
    { q: "¿Con cuánta anticipación debo pedir?", a: `Con al menos ${leadTimeHours} horas. Algunos pasteles necesitan más tiempo; lo verás en cada producto y el calendario solo te mostrará fechas que podemos cumplir.` },
    { q: "¿Cómo se aparta la fecha?", a: `Con un anticipo del ${depositPercent} % del total. Tu pedido queda recibido en cuanto lo envías y lo confirmamos al validar el anticipo.` },
    {
      q: "¿Hacen entregas a domicilio?",
      a: zones.length
        ? `Sí, en estas zonas: ${zones.map((z) => `${z.name} (${formatMoney(z.fee)}${z.minOrder ? `, pedido mínimo ${formatMoney(z.minOrder)}` : ""})`).join("; ")}. Al escribir tu código postal sabrás si tenemos cobertura.`
        : "Por ahora solo entregamos en el atelier.",
    },
    { q: "¿Qué formas de pago aceptan?", a: payments.length ? `${payments.map((p) => p.name).join(", ")}. Te enviaremos las indicaciones al confirmar tu pedido.` : "Te compartiremos las formas de pago al confirmar tu pedido." },
    { q: "¿Puedo pedir un pastel completamente a mi gusto?", a: "Sí. En «Diseña tu pastel» eliges tamaño, sabor, relleno, cobertura y decoración, y puedes adjuntar imágenes de referencia. Te enviamos una cotización antes de confirmar." },
    { q: "¿Cómo sé qué alérgenos contiene?", a: "Cada producto lista sus alérgenos e ingredientes destacados. Si tienes una alergia, indícalo en las notas del pedido y te contactamos antes de producir." },
  ];
  return (
    <section aria-labelledby="preguntas" className="mx-auto grid max-w-[1280px] gap-12 px-5 py-24 md:px-10 lg:grid-cols-[1fr_1.6fr]">
      <h2 id="preguntas" className="text-[clamp(2.25rem,4vw,3.5rem)] leading-[1.05] font-normal">
        Preguntas frecuentes
      </h2>
      <div className="divide-y divide-beige-strong border-y border-beige-strong">
        {items.map((item) => (
          <details key={item.q} className="group py-5">
            <summary className="flex cursor-pointer list-none items-start justify-between gap-6 font-serif text-xl [&::-webkit-details-marker]:hidden">
              {item.q}
              <span aria-hidden="true" className="mt-1 font-sans text-lg leading-none text-chocolate-soft transition-transform duration-300 group-open:rotate-45">
                +
              </span>
            </summary>
            <p className="mt-3 max-w-[62ch] text-sm leading-relaxed text-chocolate-soft">{item.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
