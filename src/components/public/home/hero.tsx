import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Cartouche } from "@/components/public/cartouche";

interface HeroProps {
  nextDate: { weekday: string; day: string; month: string } | null;
  leadTimeHours: number;
}

export function Hero({ nextDate, leadTimeHours }: HeroProps) {
  return (
    <section className="mx-auto grid max-w-[1280px] items-center gap-14 px-5 pt-12 pb-24 md:px-10 lg:grid-cols-[1.35fr_1fr] lg:pt-20 lg:pb-32">
      <div>
        <h1 className="max-w-[14ch] text-[clamp(3rem,7.2vw,6.25rem)] leading-[0.98] font-normal">Pasteles hechos a mano, para tu fecha</h1>
        <p className="mt-8 max-w-[46ch] text-lg leading-relaxed text-chocolate-soft">Elige del catálogo o diseña tu pastel paso a paso. Lo horneamos por encargo, para el día y la hora que necesitas.</p>
        <div className="mt-10 flex flex-wrap gap-3">
          <Link href="/catalogo" className={buttonVariants({ size: "lg" })}>
            Ver el catálogo
          </Link>
          <Link href="/personaliza" className={buttonVariants({ size: "lg", variant: "secondary" })}>
            Diseñar mi pastel
          </Link>
        </div>
      </div>
      <div className="relative mx-auto grid aspect-[200/260] w-full max-w-[340px] place-items-center text-chocolate lg:mr-0">
        <Cartouche animated />
        <div className="rise-in px-10 text-center">
          {nextDate ? (
            <>
              <p className="font-serif text-xl italic">Próxima entrega disponible</p>
              <p className="mt-5 font-serif text-lg capitalize">{nextDate.weekday}</p>
              <p className="mt-1 mb-2 font-serif text-[clamp(5rem,12vw,7.5rem)] leading-none tabular-nums">{nextDate.day}</p>
              <p className="font-serif text-2xl">de {nextDate.month}</p>
              <p className="mt-6 text-xs leading-relaxed text-chocolate-soft">Encargos con {leadTimeHours} horas de anticipación</p>
            </>
          ) : (
            <>
              <p className="font-serif text-xl italic">Agenda llena por ahora</p>
              <p className="mt-4 text-sm leading-relaxed text-chocolate-soft">Escríbenos y buscamos una fecha contigo.</p>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
