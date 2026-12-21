import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function PublicNotFound() {
  return (
    <div className="mx-auto max-w-[1280px] px-5 pt-16 md:px-10">
      <h1 className="text-[clamp(2.75rem,6vw,5rem)] leading-none font-normal">No encontramos esta página</h1>
      <p className="mt-6 max-w-[50ch] text-lg text-chocolate-soft">Es posible que el enlace haya cambiado o que el producto ya no esté publicado.</p>
      <div className="mt-10 flex flex-wrap gap-3">
        <Link href="/catalogo" className={buttonVariants()}>
          Ver el catálogo
        </Link>
        <Link href="/" className={buttonVariants({ variant: "secondary" })}>
          Ir a la portada
        </Link>
      </div>
    </div>
  );
}
