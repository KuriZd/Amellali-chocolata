# Progreso

Leyenda: ✅ implementado y probado · 🟡 implementado pendiente de validación · 🔒 pendiente de credenciales · ⏳ pendiente de desarrollo · ⛔ bloqueado por dependencia externa.

**Última actualización:** 21/12/2026 · **Fase actual:** 2 completa · **Siguiente:** fase 3 (panel administrativo: layout, dashboard, productos y configuración).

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

## Fase 2 — Portal público ✅

- [x] Repositorio de catálogo: solo productos publicados y activos; filtros (búsqueda, categoría, sabor, precio, disponibilidad, temporada), orden y carga progresiva; destacados, temporada, relacionados.
- [x] Layout público: encabezado adaptable al scroll, búsqueda, menú móvil accesible, contador de carrito, enlace de seguimiento; pie con datos configurados (nada inventado) y horarios agrupados.
- [x] Portada: hero con la próxima fecha de entrega real, selección de la casa, temporada, oficio, proceso del encargo, FAQ armada con la configuración, llamada a contacto. Sin testimonios (D-015).
- [x] Catálogo con filtros por GET (funcionan sin JavaScript), estado vacío útil y "Ver más".
- [x] Ficha de producto: precio dinámico por tamaño y opciones, porciones, anticipación, ingredientes, alérgenos, conservación, relacionados, JSON-LD. Los personalizables llevan al configurador.
- [x] Carrito persistente cotizado en servidor (D-012, D-014).
- [x] Checkout sin cuenta (react-hook-form + Zod compartido): datos, recoger/envío con cobertura por CP, fecha y ventana disponibles, método de pago, notas, consentimientos. Servicio transaccional e idempotente con snapshots, folio, token, historial, evento de dominio y auditoría (D-013, D-016).
- [x] Seguimiento: token seguro de 43 caracteres o folio + últimos 4 dígitos (límite de intentos, error genérico); la página del pedido funciona como confirmación.
- [x] Configurador de 10 pasos: validación por paso con los esquemas del servidor, autoguardado local, presupuesto estimado, resumen editable, imágenes de referencia privadas → cotización `DRAFT` + conversación.
- [x] Contacto → conversación en bandeja (límite por IP, campo trampa). Nosotros, galería (solo fotos reales; estado vacío honesto), aviso de privacidad, términos, 404.
- [x] SEO: metadatos por página, canonical, Open Graph, JSON-LD (Bakery, Product), `sitemap.xml` y `robots.txt` dinámicos.
- [x] Movimiento: una sola entrada en la portada; `prefers-reduced-motion` respetado.

### Resumen de cierre de fase 2

| Campo | Detalle |
|---|---|
| Migraciones | `20261221095703_checkout_and_quote_attachments`, `20261221095849_product_flavor_tags`, `20261221100312_quotation_idempotency` |
| Dependencias nuevas | zustand, react-hook-form, @hookform/resolvers, @aws-sdk/client-s3 |
| Pruebas | Unitarias 42/42 · integración 26/26 · E2E 23/23 (+1 omitida a propósito) · lint 0 · typecheck OK · build OK · audit 0 · carga de imagen verificada contra el almacenamiento S3 local (válida, contenido falso y otro origen) |
| Problemas encontrados | `migrate dev` no interactivo con índice único nuevo; `migrate dev` de Prisma 7 no regenera el cliente; sitemap prerenderizado consultaba la BD en el build; constante importada desde un módulo cliente en un componente de servidor; trazo animado del óvalo mal renderizado en Chromium; cifras de estilo antiguo de Cormorant en fechas e importes; `watch` de react-hook-form incompatible con React Compiler |
| Correcciones | Migración generada con `migrate diff` y aplicada con `migrate deploy`; `prisma generate` explícito; sitemap/robots con `connection()`; `PRIMARY_NAV` movida a `config/site.ts`; animación de opacidad en lugar de trazo; cifras alineadas en la serif; `useWatch` |
| Variables de entorno | Para imágenes de referencia en local: `S3_ACCESS_KEY_ID=atelier-dev` y `S3_SECRET_ACCESS_KEY=atelier-dev-secret` (valores por defecto del servicio de Compose). Sin ellas, la carga responde `NOT_CONFIGURED` y el configurador lo indica |

### Pendientes conocidos de la fase 2

- 🟡 Textos legales (aviso de privacidad y términos): base redactada con las reglas del sistema; requieren revisión legal antes de producción.
- 🟡 Rendimiento: todas las páginas se renderizan por petición por la CSP con nonce (D-009); evaluar caché de datos del catálogo en la fase 10.
- ⏳ Notificaciones al cliente al recibir pedido o cotización: se generan eventos de dominio (`order.received`, `quotation.requested`, `contact.received`); el envío real depende de la fase 8 y de credenciales.

## Fases 3–10 ⏳

Ver `docs/ROADMAP.md`.

## Pendientes transversales

- 🔒 WhatsApp, Mercado Pago, Stripe: requieren credenciales.
- ⛔ Información visual de Figma: requiere autorizar una nueva consulta con una capa seleccionada.
- ⏳ Fotografías reales de producto: no existen recursos; se muestran ilustraciones identificadas como tales y se usan las fotos en cuanto se carguen en `product_images`.
- ⏳ Datos comerciales reales (dirección, teléfonos, redes, horarios): se capturan en Configuración; no se inventan.
