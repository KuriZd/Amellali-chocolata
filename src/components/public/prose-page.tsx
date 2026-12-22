import type { ReactNode } from "react";

/** Página de texto largo (legales, nosotros) con medida de línea cómoda. */
export function ProsePage({ title, lead, children }: { title: string; lead?: string; children: ReactNode }) {
  return (
    <article className="mx-auto max-w-[1280px] px-5 pt-10 md:px-10">
      <h1 className="max-w-[16ch] text-[clamp(2.75rem,6vw,5rem)] leading-none font-normal">{title}</h1>
      {lead ? <p className="mt-6 max-w-[56ch] text-lg leading-relaxed text-chocolate-soft">{lead}</p> : null}
      <div className="mt-14 max-w-[68ch] space-y-5 leading-relaxed text-chocolate-soft [&_h2]:mt-12 [&_h2]:mb-3 [&_h2]:text-3xl [&_h2]:text-chocolate [&_strong]:font-medium [&_strong]:text-chocolate [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5">{children}</div>
    </article>
  );
}
