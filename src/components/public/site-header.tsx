"use client";

import { Menu, Search, ShoppingBag, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useState } from "react";
import { cartCount, useCart } from "@/features/cart/store";
import { cn } from "@/lib/cn";
import { useHydrated } from "@/lib/client/use-hydrated";

export const PRIMARY_NAV = [
  { href: "/catalogo", label: "Catálogo" },
  { href: "/personaliza", label: "Diseña tu pastel" },
  { href: "/nosotros", label: "Nosotros" },
  { href: "/contacto", label: "Contacto" },
] as const;

function CartLink({ className }: { className?: string }) {
  const hydrated = useHydrated();
  const count = useCart((s) => cartCount(s.lines));
  const shown = hydrated ? count : 0;
  return (
    <Link href="/carrito" className={cn("inline-flex items-center gap-2 text-sm", className)} aria-label={shown ? `Carrito, ${shown} ${shown === 1 ? "producto" : "productos"}` : "Carrito vacío"}>
      <ShoppingBag aria-hidden="true" className="size-[18px]" strokeWidth={1.5} />
      <span className="hidden sm:inline">Carrito</span>
      {shown > 0 ? <span className="min-w-5 rounded-full bg-chocolate px-1.5 text-center text-xs leading-5 text-ivory tabular-nums">{shown}</span> : null}
    </Link>
  );
}

function SearchForm({ id, autoFocus }: { id: string; autoFocus?: boolean }) {
  return (
    <form action="/catalogo" method="get" role="search" className="flex items-center gap-3 border-b border-chocolate/40 focus-within:border-chocolate">
      <label htmlFor={id} className="sr-only">
        Buscar en el catálogo
      </label>
      <Search aria-hidden="true" className="size-4 shrink-0 text-chocolate-soft" strokeWidth={1.5} />
      <input id={id} name="q" type="search" placeholder="Buscar pasteles, tartas, sabores…" autoFocus={autoFocus} maxLength={80} className="h-11 w-full bg-transparent text-base placeholder:text-chocolate-soft/80 focus:outline-none" />
    </form>
  );
}

export function SiteHeader({ businessName }: { businessName: string }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [openFor, setOpenFor] = useState<"menu" | "search" | null>(null);
  const [lastPath, setLastPath] = useState(pathname);
  const menuId = useId();
  const searchId = useId();

  // Cerrar paneles al navegar (ajuste de estado durante el render, patrón recomendado por React).
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpenFor(null);
  }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!openFor) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpenFor(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openFor]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className={cn("sticky top-0 z-40 transition-[background-color,border-color] duration-500", scrolled || openFor ? "border-b border-beige-strong/70 bg-ivory/95 backdrop-blur-[2px]" : "border-b border-transparent bg-ivory")}>
      <div className={cn("mx-auto flex max-w-[1280px] items-center gap-8 px-5 transition-[height] duration-500 md:px-10", scrolled ? "h-16" : "h-20")}>
        <Link href="/" className="mr-auto font-serif text-[1.6rem] leading-none tracking-tight">
          {businessName}
        </Link>
        <nav aria-label="Principal" className="hidden lg:block">
          <ul className="flex items-center gap-8 text-sm">
            {PRIMARY_NAV.map((item) => (
              <li key={item.href}>
                <Link href={item.href} aria-current={isActive(item.href) ? "page" : undefined} className="underline-offset-[6px] decoration-gold hover:underline aria-[current=page]:underline">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-5">
          <button type="button" onClick={() => setOpenFor(openFor === "search" ? null : "search")} aria-expanded={openFor === "search"} aria-controls={searchId} className="hidden items-center gap-2 text-sm lg:inline-flex">
            <Search aria-hidden="true" className="size-[18px]" strokeWidth={1.5} />
            <span className="sr-only">Buscar</span>
          </button>
          <Link href="/seguimiento" className="hidden text-sm lg:inline">
            Seguir mi pedido
          </Link>
          <CartLink />
          <button type="button" onClick={() => setOpenFor(openFor === "menu" ? null : "menu")} aria-expanded={openFor === "menu"} aria-controls={menuId} className="inline-flex size-10 items-center justify-center lg:hidden">
            {openFor === "menu" ? <X aria-hidden="true" className="size-5" strokeWidth={1.5} /> : <Menu aria-hidden="true" className="size-5" strokeWidth={1.5} />}
            <span className="sr-only">{openFor === "menu" ? "Cerrar menú" : "Abrir menú"}</span>
          </button>
        </div>
      </div>
      {openFor === "search" ? (
        <div id={searchId} className="mx-auto hidden max-w-[1280px] px-5 pb-6 md:px-10 lg:block">
          <div className="max-w-xl">
            <SearchForm id={`${searchId}-q`} autoFocus />
          </div>
        </div>
      ) : null}
      {openFor === "menu" ? (
        <div id={menuId} className="border-t border-beige-strong/70 px-5 pt-4 pb-8 lg:hidden">
          <SearchForm id={`${menuId}-q`} />
          <nav aria-label="Menú móvil" className="mt-6">
            <ul className="space-y-1">
              {[...PRIMARY_NAV, { href: "/seguimiento", label: "Seguir mi pedido" }].map((item) => (
                <li key={item.href}>
                  <Link href={item.href} aria-current={isActive(item.href) ? "page" : undefined} className="block py-2.5 font-serif text-3xl aria-[current=page]:text-pink-deep">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
