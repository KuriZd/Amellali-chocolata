import { cn } from "@/lib/cn";

interface CartoucheProps {
  className?: string;
  /** Traza el óvalo al cargar (una sola vez; se omite con movimiento reducido). */
  animated?: boolean;
}

/** Óvalo doble de etiqueta de pastelería: el motivo gráfico de la marca. Decorativo. */
export function Cartouche({ className, animated = false }: CartoucheProps) {
  return (
    <svg viewBox="0 0 200 260" preserveAspectRatio="none" aria-hidden="true" className={cn("pointer-events-none absolute inset-0 h-full w-full", className)}>
      <ellipse cx="100" cy="130" rx="96" ry="126" fill="none" stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke" pathLength={1} className={cn(animated && "cartouche-draw")} />
      <ellipse cx="100" cy="130" rx="89" ry="119" fill="none" stroke="currentColor" strokeWidth="0.6" strokeOpacity="0.45" vectorEffect="non-scaling-stroke" pathLength={1} className={cn(animated && "cartouche-draw cartouche-draw-late")} />
    </svg>
  );
}
