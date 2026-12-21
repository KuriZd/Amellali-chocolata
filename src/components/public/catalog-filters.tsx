import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import type { CatalogFilters } from "@/features/catalog/schemas";
import type { CategoryDTO } from "@/features/catalog/types";

const SORT_LABELS: Record<CatalogFilters["orden"], string> = { destacados: "Destacados", "precio-asc": "Precio: menor a mayor", "precio-desc": "Precio: mayor a menor", nombre: "Nombre" };

interface CatalogFiltersProps {
  filters: CatalogFilters;
  categories: CategoryDTO[];
  flavors: string[];
  idPrefix: string;
}

/** Formulario GET: funciona sin JavaScript y deja la búsqueda en la URL (compartible). */
export function CatalogFiltersForm({ filters, categories, flavors, idPrefix }: CatalogFiltersProps) {
  return (
    <form action="/catalogo" method="get" className="space-y-6">
      <div className="space-y-2">
        <label htmlFor={`${idPrefix}-q`} className="text-sm font-medium">
          Buscar
        </label>
        <Input id={`${idPrefix}-q`} name="q" type="search" defaultValue={filters.q} maxLength={80} placeholder="Nombre o sabor" />
      </div>
      <div className="space-y-2">
        <label htmlFor={`${idPrefix}-cat`} className="text-sm font-medium">
          Categoría
        </label>
        <Select id={`${idPrefix}-cat`} name="categoria" defaultValue={filters.categoria ?? ""}>
          <option value="">Todas</option>
          {categories.map((c) => (
            <option key={c.id} value={c.slug}>
              {c.name} ({c.productCount})
            </option>
          ))}
        </Select>
      </div>
      <div className="space-y-2">
        <label htmlFor={`${idPrefix}-sabor`} className="text-sm font-medium">
          Sabor
        </label>
        <Select id={`${idPrefix}-sabor`} name="sabor" defaultValue={filters.sabor ?? ""}>
          <option value="">Todos</option>
          {flavors.map((f) => (
            <option key={f} value={f}>
              {f}
            </option>
          ))}
        </Select>
      </div>
      <fieldset>
        <legend className="text-sm font-medium">Precio (MXN)</legend>
        <div className="mt-2 grid grid-cols-2 gap-3">
          <div>
            <label htmlFor={`${idPrefix}-min`} className="sr-only">
              Precio mínimo
            </label>
            <Input id={`${idPrefix}-min`} name="min" type="number" inputMode="numeric" min={0} step={50} placeholder="Mínimo" defaultValue={filters.min} />
          </div>
          <div>
            <label htmlFor={`${idPrefix}-max`} className="sr-only">
              Precio máximo
            </label>
            <Input id={`${idPrefix}-max`} name="max" type="number" inputMode="numeric" min={0} step={50} placeholder="Máximo" defaultValue={filters.max} />
          </div>
        </div>
      </fieldset>
      <div className="space-y-2.5 text-sm">
        <label className="flex items-center gap-2.5">
          <input type="checkbox" name="disponible" value="1" defaultChecked={filters.disponible === "1"} className="size-4 accent-chocolate" />
          Solo disponibles
        </label>
        <label className="flex items-center gap-2.5">
          <input type="checkbox" name="temporada" value="1" defaultChecked={filters.temporada === "1"} className="size-4 accent-chocolate" />
          De temporada
        </label>
      </div>
      <div className="space-y-2">
        <label htmlFor={`${idPrefix}-orden`} className="text-sm font-medium">
          Ordenar por
        </label>
        <Select id={`${idPrefix}-orden`} name="orden" defaultValue={filters.orden}>
          {Object.entries(SORT_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </Select>
      </div>
      <div className="flex items-center gap-4">
        <Button type="submit">Aplicar filtros</Button>
        <Link href="/catalogo" className="text-sm underline-offset-4 hover:underline">
          Quitar filtros
        </Link>
      </div>
    </form>
  );
}
