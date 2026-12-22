import type { Metadata } from "next";
import Link from "next/link";
import { CatalogFiltersForm } from "@/components/public/catalog-filters";
import { ProductCard } from "@/components/public/product-card";
import { buttonVariants } from "@/components/ui/button";
import { catalogQuery, parseCatalogFilters } from "@/features/catalog/schemas";
import { listCatalog, listCategories, listFlavors } from "@/server/repositories/catalog-repository";

export const metadata: Metadata = {
  title: "Catálogo",
  description: "Pasteles, tartas, postres individuales y mesas de postres por encargo. Consulta precios, porciones y alérgenos.",
  alternates: { canonical: "/catalogo" },
};

export default async function CatalogPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const filters = parseCatalogFilters(await searchParams);
  const [page, categories, flavors] = await Promise.all([listCatalog(filters), listCategories(), listFlavors()]);
  const isFiltered = catalogQuery({ ...filters, pagina: 1 }) !== "";
  const category = categories.find((c) => c.slug === filters.categoria);
  return (
    <div className="mx-auto max-w-[1280px] px-5 pt-10 pb-12 md:px-10">
      <header className="max-w-3xl">
        <h1 className="text-[clamp(2.75rem,6vw,5rem)] leading-none font-normal">{category ? category.name : "Catálogo"}</h1>
        <p className="mt-5 text-chocolate-soft" aria-live="polite">
          {page.total === 1 ? "1 producto" : `${page.total} productos`}
          {filters.q ? ` para «${filters.q}»` : ""}
        </p>
      </header>
      <div className="mt-12 grid gap-12 lg:grid-cols-[250px_1fr] lg:gap-16">
        <aside aria-label="Filtros">
          <details className="group lg:hidden">
            <summary className="flex cursor-pointer list-none items-center justify-between border-y border-beige-strong py-3 text-sm font-medium [&::-webkit-details-marker]:hidden">
              Filtrar y ordenar
              <span aria-hidden="true" className="transition-transform group-open:rotate-45">
                +
              </span>
            </summary>
            <div className="pt-6">
              <CatalogFiltersForm filters={filters} categories={categories} flavors={flavors} idPrefix="fm" />
            </div>
          </details>
          <div className="hidden lg:block">
            <CatalogFiltersForm filters={filters} categories={categories} flavors={flavors} idPrefix="fd" />
          </div>
        </aside>
        <section aria-label="Productos">
          {page.items.length === 0 ? (
            <div className="max-w-md border-t border-beige-strong pt-8">
              <h2 className="text-3xl">No hay productos con esos filtros</h2>
              <p className="mt-3 text-sm leading-relaxed text-chocolate-soft">Prueba con otra búsqueda o quita algún filtro. Si buscas algo que no está en el catálogo, puedes diseñarlo con nosotros.</p>
              <div className="mt-6 flex flex-wrap gap-3">
                {isFiltered ? (
                  <Link href="/catalogo" className={buttonVariants({ variant: "secondary" })}>
                    Quitar filtros
                  </Link>
                ) : null}
                <Link href="/personaliza" className={buttonVariants()}>
                  Diseñar mi pastel
                </Link>
              </div>
            </div>
          ) : (
            <>
              <div className="grid gap-x-8 gap-y-14 sm:grid-cols-2 xl:grid-cols-3">
                {page.items.map((p) => (
                  <ProductCard key={p.id} product={p} headingLevel="h2" />
                ))}
              </div>
              {page.page < page.pageCount ? (
                <div className="mt-16 flex justify-center">
                  <Link href={`/catalogo${catalogQuery({ ...filters, pagina: page.page + 1 })}`} scroll={false} className={buttonVariants({ variant: "secondary" })}>
                    Ver más productos
                  </Link>
                </div>
              ) : null}
            </>
          )}
        </section>
      </div>
    </div>
  );
}
