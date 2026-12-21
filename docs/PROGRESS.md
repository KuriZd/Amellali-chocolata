# Progreso

Leyenda: ✅ implementado y probado · 🟡 implementado pendiente de validación · 🔒 pendiente de credenciales · ⏳ pendiente de desarrollo · ⛔ bloqueado por dependencia externa.

**Última actualización:** 21/12/2026 · **Fase actual:** 1 completa · **Siguiente:** fase 2 (portal público).

---

## Fase 0 — Análisis y planificación ✅

- [x] Revisión del repositorio: solo contenía `MASTER_PROMPT.md` (sin trabajo previo en ramas ni en el checkout principal).
- [x] Consulta única a Figma — **fallida** ("nothing selected"). ⛔ No se reintenta sin autorización (`docs/design/FIGMA_QUERY.md`).
- [x] Sistema de diseño derivado de MASTER_PROMPT §6 con contraste WCAG verificado (`docs/DESIGN_SYSTEM.md`).
- [x] Arquitectura (`docs/ARCHITECTURE.md`), reglas de negocio (`docs/BUSINESS_RULES.md`), decisiones (`docs/DECISIONS.md`).
- [x] Modelo entidad-relación (`docs/DATABASE.md`).
- [x] Roadmap (`docs/ROADMAP.md`).

## Fase 1 — Fundamentos ✅

- [x] Next.js 16.5 + React 19 + TypeScript 6 estricto (`noUncheckedIndexedAccess`).
- [x] Tailwind 4 con tokens CSS (`src/styles/tokens.css`), fuentes Cormorant Garamond + Manrope.
- [x] Primitivas UI: `Button`, `Input`, `Label`.
- [x] PostgreSQL 17 en Docker Compose (más Redis, MinIO, Mailpit); Dockerfile multi-stage con usuario sin privilegios y healthcheck.
- [x] Prisma 7: esquema completo de MASTER_PROMPT §17 (74 tablas), 2 migraciones (inicial + CHECK de integridad).
- [x] Autenticación: sesiones en BD, Argon2id, cookies seguras, rate limiting, CSRF, auditoría de accesos.
- [x] RBAC: 6 roles y 96 permisos granulares (`src/config/permissions.ts`), aplicados en backend.
- [x] `proxy.ts`: filtro de `/admin`, CSP con nonce, `noindex`.
- [x] Dominio puro: decimales, dinero, unidades, costos, transiciones de pedido, folios.
- [x] Seed reproducible y coherente (ver `docs/DATABASE.md` §6).
- [x] Páginas: `/` (portada provisional), `/login`, `/admin` (mínimo), `/admin/acceso-denegado`, `/robots.txt`, `/api/health`.
- [x] Pruebas: 27 unitarias, 13 de integración, 10 E2E; lint, typecheck, build, audit (ver `docs/TESTING.md`).
- [x] Respaldo/restauración documentado y verificado.

### Resumen de cierre de fase 1

| Campo | Detalle |
|---|---|
| Migraciones | `20261221090832_init`, `20261221090900_integrity_checks` |
| Dependencias | next, react, react-dom, @prisma/client, @prisma/adapter-pg, pg, zod, @node-rs/argon2, motion, lucide-react, clsx, tailwind-merge, class-variance-authority, decimal.js, server-only · dev: typescript, tailwindcss, eslint, eslint-config-next, prisma, tsx, vitest, @testing-library/*, jsdom, @playwright/test, dotenv |
| Problemas encontrados | Figma sin capa seleccionada; Docker Desktop se cerró dos veces al iniciar; puerto 5433 reservado por Hyper-V; fechas de creación futuras en el seed; selector ambiguo en E2E (anunciador de rutas de Next); página estática incompatible con CSP con nonce; vulnerabilidad en `effect` |
| Correcciones | Registro sin reintento (D-001); reinicio de Docker; puerto 55432 (D-011); fechas acotadas al presente; selector dentro del formulario; renderizado dinámico (D-009); override de `effect` (D-010) |
| Variables de entorno | Ver `.env.example`. Mínimas: `APP_ENV`, `APP_URL`, `DATABASE_URL`, `DATABASE_URL_TEST`, `POSTGRES_*`, `SEED_DEMO_PASSWORD` |

## Fase 2 — Portal público ⏳

- [ ] Servicios de lectura del catálogo (productos publicados, categorías, filtros, búsqueda) con caché e invalidación.
- [ ] Layout público: navbar adaptable al scroll, menú móvil, buscador, contador de carrito, footer.
- [ ] Landing: hero, destacados, historia, filosofía, proceso, galería, FAQ, testimonios de demostración identificados, contacto.
- [ ] Catálogo con filtros, ordenamiento, carga progresiva y estados vacíos.
- [ ] Detalle de producto con precio dinámico por variantes/opciones.
- [ ] Carrito (lateral y página) persistente, revalidado en servidor.
- [ ] Checkout sin cuenta → servicio de creación de pedidos (folio, token, capacidad, snapshots).
- [ ] Configurador de pasteles por pasos → cotización.
- [ ] Seguimiento de pedido por enlace seguro o folio + verificación.
- [ ] Páginas legales, SEO (metadata, sitemap, Open Graph, datos estructurados).
- [ ] Animaciones con Motion y `prefers-reduced-motion`.

## Fases 3–10 ⏳

Ver `docs/ROADMAP.md`.

## Pendientes transversales

- 🔒 WhatsApp, Mercado Pago, Stripe: requieren credenciales.
- ⛔ Información visual de Figma: requiere autorizar una nueva consulta con una capa seleccionada.
- ⏳ Fotografías reales de producto: no existen recursos; no se inventarán fotos atribuidas a la marca.
- ⏳ Datos comerciales reales (dirección, teléfonos, redes, horarios): se capturan en Configuración; no se inventan.
