import { SITE } from "@/config/site";

/** Portada provisional: la landing completa se construye en la fase 2 (ver docs/ROADMAP.md). */
export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-[1280px] flex-col justify-center px-6 md:px-10">
      <p className="eyebrow">Pastelería artesanal</p>
      <h1 className="mt-6 max-w-3xl text-[clamp(2.75rem,6vw,5.5rem)] leading-[1.02]">{SITE.name}</h1>
      <p className="mt-6 max-w-xl text-lg leading-relaxed text-chocolate-soft">
        Estamos preparando nuestra tienda en línea. Muy pronto podrás conocer el catálogo y solicitar tu pastel.
      </p>
    </main>
  );
}
