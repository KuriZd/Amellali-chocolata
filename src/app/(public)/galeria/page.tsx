import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { listGalleryImages } from "@/server/repositories/catalog-repository";

export const metadata: Metadata = { title: "Galería", description: "Fotografías de nuestros pasteles y postres.", alternates: { canonical: "/galeria" } };

export default async function GalleryPage() {
  const images = await listGalleryImages();
  return (
    <div className="mx-auto max-w-[1280px] px-5 pt-10 md:px-10">
      <h1 className="text-[clamp(2.75rem,6vw,5rem)] leading-none font-normal">Galería</h1>
      {images.length === 0 ? (
        <div className="mt-10 max-w-lg">
          <p className="text-lg leading-relaxed text-chocolate-soft">Todavía no publicamos fotografías de nuestros trabajos. Mientras tanto, en el catálogo encontrarás la descripción, porciones y precio de cada pieza.</p>
          <Link href="/catalogo" className={buttonVariants({ className: "mt-8" })}>
            Ver el catálogo
          </Link>
        </div>
      ) : (
        <ul className="mt-12 columns-1 gap-6 sm:columns-2 lg:columns-3">
          {images.map((img) => (
            <li key={img.url} className="mb-6 break-inside-avoid">
              <Link href={`/catalogo/${img.productSlug}`} className="group block">
                <Image src={img.url} alt={img.alt} width={800} height={1000} unoptimized className="h-auto w-full bg-beige" />
                <span className="mt-2 block text-sm text-chocolate-soft group-hover:text-chocolate">{img.productName}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
