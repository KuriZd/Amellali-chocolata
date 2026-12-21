import Image from "next/image";
import type { ProductImageDTO } from "@/features/catalog/types";
import { cn } from "@/lib/cn";
import { Cartouche } from "./cartouche";

const TONES = ["bg-pink/45 text-pink-deep", "bg-sage/25 text-sage-deep", "bg-beige text-chocolate-soft", "bg-gold/20 text-gold-deep"] as const;

function toneFor(seed: string): (typeof TONES)[number] {
  let h = 0;
  for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return TONES[h % TONES.length]!;
}

const SKIP = new Set(["de", "del", "la", "el", "los", "las", "y", "con"]);
function monogram(name: string): string {
  const word = name.split(/\s+/).find((w) => !SKIP.has(w.toLowerCase())) ?? name;
  return word.charAt(0).toUpperCase();
}

interface ProductVisualProps {
  name: string;
  categoryName: string;
  categorySlug: string;
  image?: ProductImageDTO | null;
  className?: string;
  sizes?: string;
  priority?: boolean;
}

/**
 * Fotografía del producto cuando existe; si no, una etiqueta ilustrada (monograma en óvalo)
 * que no pretende ser una foto. Ver docs/DESIGN_SYSTEM.md §Imágenes.
 */
export function ProductVisual({ name, categoryName, categorySlug, image, className, sizes = "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw", priority }: ProductVisualProps) {
  if (image) {
    return (
      <div className={cn("relative aspect-[4/5] overflow-hidden bg-beige", className)}>
        <Image src={image.url} alt={image.alt || name} fill sizes={sizes} priority={priority} unoptimized className="object-cover" />
      </div>
    );
  }
  return (
    <div role="img" aria-label={`Ilustración de ${name}`} className={cn("relative grid aspect-[4/5] place-items-center overflow-hidden", toneFor(categorySlug), className)}>
      <div className="relative grid aspect-[200/260] w-[58%] place-items-center">
        <Cartouche />
        <div className="text-center">
          <span className="block font-serif text-[clamp(3.5rem,9vw,6rem)] leading-none italic">{monogram(name)}</span>
          <span className="mt-3 block font-serif text-base italic opacity-80">{categoryName}</span>
        </div>
      </div>
    </div>
  );
}
