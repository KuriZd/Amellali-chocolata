interface ProcessProps {
  depositPercent: number;
  leadTimeHours: number;
  hasDelivery: boolean;
}

/** Los pasos sí son una secuencia real del encargo, por eso van numerados. */
export function Process({ depositPercent, leadTimeHours, hasDelivery }: ProcessProps) {
  const steps = [
    { title: "Eliges o diseñas", body: "Agrega piezas del catálogo al carrito, o arma un pastel a tu medida en el configurador." },
    { title: "Confirmamos", body: `Revisamos la fecha y los detalles. Los pasteles personalizados reciben una cotización antes de confirmarse. Trabajamos con ${leadTimeHours} horas de anticipación como mínimo.` },
    { title: "Reservas con anticipo", body: `Un anticipo del ${depositPercent} % aparta tu fecha en nuestra producción. El resto se liquida antes de la entrega.` },
    { title: hasDelivery ? "Recoges o lo llevamos" : "Lo recoges", body: hasDelivery ? "Pasa por el atelier en el horario elegido o recíbelo en casa dentro de nuestras zonas de entrega." : "Pasa por el atelier en el horario que elegiste." },
  ];
  return (
    <section aria-labelledby="proceso" className="mx-auto max-w-[1280px] px-5 py-24 md:px-10">
      <h2 id="proceso" className="max-w-[18ch] text-[clamp(2.25rem,4vw,3.5rem)] leading-[1.05] font-normal">
        Cómo funciona un encargo
      </h2>
      <ol className="mt-14 grid gap-x-10 gap-y-12 md:grid-cols-2 lg:grid-cols-4">
        {steps.map((s, i) => (
          <li key={s.title} className="border-t border-chocolate/80 pt-5">
            <span className="font-serif text-4xl text-pink-deep tabular-nums">{i + 1}</span>
            <h3 className="mt-3 text-2xl">{s.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-chocolate-soft">{s.body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
