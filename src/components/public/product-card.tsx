import Link from "next/link";
import type { ProductCardDTO } from "@/features/catalog/types";
import { formatMoney } from "@/lib/domain/money";
import { ProductVisual } from "./product-visual";

export function ProductCard({ product, headingLevel = "h3" }: { product: ProductCardDTO; headingLevel?: "h2" | "h3" }) {
  const Heading = headingLevel;
  const price = product.isCustomizable ? `Desde ${formatMoney(product.fromPrice)}, a cotizar` : `${product.hasVariants ? "Desde " : ""}${formatMoney(product.fromPrice)}`;
  return (
    <article className="group relative">
      <ProductVisual name={product.name} categoryName={product.categoryName} categorySlug={product.categorySlug} image={product.image} className="transition-[filter] duration-500 group-hover:brightness-[0.97]" />
      <div className="mt-4 flex items-baseline justify-between gap-4">
        <Heading className="text-2xl leading-tight">
          <Link href={`/catalogo/${product.slug}`} className="after:absolute after:inset-0 focus-visible:outline-none group-has-[:focus-visible]:underline">
            {product.name}
          </Link>
        </Heading>
        <p className="shrink-0 text-sm text-chocolate-soft tabular-nums">{price}</p>
      </div>
      {product.shortDescription ? <p className="mt-1.5 max-w-[42ch] text-sm leading-relaxed text-chocolate-soft">{product.shortDescription}</p> : null}
      {!product.isAvailable ? <p className="mt-2 text-sm text-warning">Agotado por ahora</p> : product.isSeasonal ? <p className="mt-2 text-sm text-sage-deep">De temporada</p> : null}
    </article>
  );
}
