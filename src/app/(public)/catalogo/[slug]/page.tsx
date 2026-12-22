import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/public/json-ld";
import { ProductCard } from "@/components/public/product-card";
import { ProductVisual } from "@/components/public/product-visual";
import { buttonVariants } from "@/components/ui/button";
import { getEnv } from "@/config/env";
import { ProductPurchase } from "@/features/catalog/components/product-purchase";
import { formatMoney } from "@/lib/domain/money";
import { getProductBySlug, listRelated } from "@/server/repositories/catalog-repository";

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const product = await getProductBySlug((await params).slug);
  if (!product) return { title: "Producto no encontrado" };
  return {
    title: product.name,
    description: product.shortDescription ?? undefined,
    alternates: { canonical: `/catalogo/${product.slug}` },
    openGraph: { title: product.name, description: product.shortDescription ?? undefined, type: "website", images: product.image ? [product.image.url] : undefined },
  };
}

function formatPrep(hours: number): string {
  if (hours < 24) return `${hours} horas`;
  const days = Math.round(hours / 24);
  return days === 1 ? "1 día" : `${days} días`;
}

export default async function ProductPage({ params }: Params) {
  const product = await getProductBySlug((await params).slug);
  if (!product) notFound();
  const related = await listRelated(product.id, product.categorySlug, 3);
  const facts = [
    product.servings ? { term: "Porciones", value: `${product.servings} aprox.` } : null,
    { term: "Anticipación", value: formatPrep(product.prepTimeHours) },
    product.highlightedIngredients ? { term: "Ingredientes destacados", value: product.highlightedIngredients } : null,
    { term: "Alérgenos", value: product.allergens.length ? product.allergens.join(", ") : "Sin alérgenos registrados. Consúltanos si tienes alguna alergia." },
    product.storageInstructions ? { term: "Conservación", value: product.storageInstructions } : null,
  ].filter((f) => f !== null);

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Product",
          name: product.name,
          description: product.shortDescription ?? product.description ?? undefined,
          category: product.categoryName,
          url: `${getEnv().APP_URL}/catalogo/${product.slug}`,
          offers: { "@type": "Offer", priceCurrency: "MXN", price: product.fromPrice, availability: product.isAvailable ? "https://schema.org/PreOrder" : "https://schema.org/OutOfStock" },
        }}
      />
      <div className="mx-auto max-w-[1280px] px-5 pt-8 md:px-10">
        <nav aria-label="Ruta de navegación" className="text-sm text-chocolate-soft">
          <ol className="flex flex-wrap gap-2">
            <li>
              <Link href="/catalogo" className="underline-offset-4 hover:underline">
                Catálogo
              </Link>
              <span aria-hidden="true"> /</span>
            </li>
            <li>
              <Link href={`/catalogo?categoria=${product.categorySlug}`} className="underline-offset-4 hover:underline">
                {product.categoryName}
              </Link>
              <span aria-hidden="true"> /</span>
            </li>
            <li aria-current="page" className="text-chocolate">
              {product.name}
            </li>
          </ol>
        </nav>
        <div className="mt-8 grid gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-20">
          <div className="lg:sticky lg:top-24 lg:self-start">
            <ProductVisual name={product.name} categoryName={product.categoryName} categorySlug={product.categorySlug} image={product.image} priority sizes="(min-width: 1024px) 55vw, 100vw" />
          </div>
          <div>
            <h1 className="text-[clamp(2.75rem,5vw,4.25rem)] leading-[1.02] font-normal">{product.name}</h1>
            {product.description ? <p className="mt-6 max-w-[56ch] text-lg leading-relaxed text-chocolate-soft">{product.description}</p> : null}
            <div className="mt-10">
              {product.isCustomizable ? (
                <div className="space-y-4 border-t border-beige-strong pt-6">
                  <p className="font-serif text-3xl">Desde {formatMoney(product.fromPrice)}</p>
                  <p className="max-w-[52ch] text-sm leading-relaxed text-chocolate-soft">Este pastel se diseña a tu medida. Elige tamaño, sabores y decoración; te enviamos una cotización antes de confirmar.</p>
                  <Link href={`/personaliza?tipo=${product.id}`} className={buttonVariants({ size: "lg", className: "w-full" })}>
                    Diseñar este pastel
                  </Link>
                </div>
              ) : (
                <ProductPurchase product={product} />
              )}
            </div>
            <dl className="mt-12 divide-y divide-beige-strong border-y border-beige-strong text-sm">
              {facts.map((f) => (
                <div key={f.term} className="grid gap-1 py-4 sm:grid-cols-[180px_1fr] sm:gap-6">
                  <dt className="font-medium">{f.term}</dt>
                  <dd className="leading-relaxed text-chocolate-soft">{f.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
      {related.length > 0 ? (
        <section aria-labelledby="relacionados" className="mx-auto mt-28 max-w-[1280px] px-5 md:px-10">
          <h2 id="relacionados" className="text-[clamp(2rem,3.5vw,3rem)] font-normal">
            También te puede gustar
          </h2>
          <div className="mt-10 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      ) : null}
    </>
  );
}
