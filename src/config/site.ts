export const SITE = {
  name: "Atelier Lumière",
  description: "Pastelería artesanal de inspiración francesa.",
  locale: "es-MX",
} as const;

export const PRIMARY_NAV = [
  { href: "/catalogo", label: "Catálogo" },
  { href: "/personaliza", label: "Diseña tu pastel" },
  { href: "/nosotros", label: "Nosotros" },
  { href: "/contacto", label: "Contacto" },
] as const;
