# AGENTS — Atelier Lumière

Guía para agentes y personas que continúan el desarrollo. La especificación completa está en `MASTER_PROMPT.md`; este archivo resume lo necesario para trabajar sin repetir análisis.

## Contexto

Plataforma integral para una pastelería artesanal: portal público (tienda, configurador de pasteles, seguimiento) y panel `/admin` (pedidos, CRM, cotizaciones, pagos, inventario, recetas, costos, producción, comunicación, reportes). Todo el contenido visible en español de México (es-MX, MXN, America/Mexico_City, DD/MM/AAAA).

## Antes de empezar una sesión

1. Leer `docs/PROGRESS.md` (estado y siguiente paso) y `docs/DECISIONS.md`.
2. Consultar el documento del área a tocar: `ARCHITECTURE`, `DATABASE`, `BUSINESS_RULES`, `DESIGN_SYSTEM`, `SECURITY`, `API`, `INTEGRATIONS`, `TESTING`, `DEPLOYMENT`.
3. Levantar infraestructura: `docker compose up -d` (Docker Desktop debe estar en ejecución).
4. Al terminar o si el contexto se agota: actualizar `docs/PROGRESS.md`.

## Restricción de Figma

La única consulta permitida **ya se realizó y falló** (`docs/design/FIGMA_QUERY.md`). **No consultar Figma** sin autorización expresa del responsable. No atribuir a Figma ningún valor de diseño.

## Arquitectura (resumen)

Monolito modular Next.js 16 (App Router) + Prisma 7 + PostgreSQL 17.

- `src/app` — rutas: `(public)`, `(auth)`, `(admin)/admin`, `api`.
- `src/features/<dominio>` — esquemas Zod y componentes por dominio.
- `src/server/services` — casos de uso (transacciones, idempotencia, auditoría).
- `src/server/security` — contraseñas, sesiones, RBAC, CSRF, rate limiting.
- `src/lib/domain` — cálculos puros (dinero, unidades, costos, estados, folios). Reutilizar, no duplicar.
- `src/config/permissions.ts` — catálogo RBAC, fuente única.
- `src/proxy.ts` — equivalente de `middleware.ts` en Next 16 (filtro optimista + CSP con nonce).
- `prisma/seed/` — seed de demostración; `ledger.ts` es la referencia del comportamiento de inventario.

Orden obligatorio en Route Handlers: **sesión → permiso → Zod → servicio → `ok()`/`fail()`**. Mutaciones: `assertSameOrigin`.

## Convenciones

- TypeScript estricto, sin `any`; tipos explícitos en funciones exportadas.
- Montos y cantidades con `Decimal` (`src/lib/domain/decimal.ts`); redondear solo al presentar.
- Sin hex en componentes: usar tokens (`bg-ivory`, `text-chocolate`, …).
- Textos de UI en español; código y nombres en inglés.
- Archivos de 200–400 líneas; componentes pequeños; sin lógica de negocio en componentes visuales.
- No codificar reglas comerciales configurables: leer `business_settings` / `cost_settings`.
- Commits periódicos con formato `tipo: descripción`, **sin marcas de coautoría o colaboración**.

## Comandos

| Comando | Uso |
|---|---|
| `npm run dev` | Servidor de desarrollo (puerto 3000) |
| `npm run build` / `npm start` | Build y servidor de producción |
| `npm run lint` · `npm run typecheck` | Calidad estática |
| `npm test` | Pruebas unitarias |
| `npm run test:integration` | Integración contra `atelier_test` |
| `npm run test:e2e` | Playwright (requiere build y seed) |
| `npm run db:migrate` · `npm run db:deploy` | Migraciones (desarrollo / producción) |
| `npm run db:seed` | Datos de demostración (solo local) |
| `npm run db:studio` | Explorador de datos |

## Reglas de negocio fundamentales

- Transiciones de pedido solo según `ORDER_TRANSITIONS`; cada cambio queda en historial y auditoría.
- Estado del pedido ≠ estado del pago. Saldo = total − pagos confirmados + reembolsos.
- El servidor recalcula precios; los pedidos guardan snapshots (precio, receta, costo).
- Stock disponible = físico utilizable − reservado. Nunca negativo. FEFO. Lotes vencidos bloqueados.
- Kardex inmutable: correcciones con movimientos compensatorios.
- Toda operación repetible lleva `idempotency_key`.
- Costos: fórmulas en `src/lib/domain/costing.ts`; merma una sola vez; los cambios de costo no alteran precios públicos sin aprobación.
- Integraciones no configuradas devuelven `NOT_CONFIGURED`; nunca simular envíos ni cobros.

## Restricciones de diseño

Editorial, francés contemporáneo, mucho espacio en blanco, serif para títulos. Evitar degradados, glassmorphism, exceso de tarjetas, radios grandes, sombras fuertes, emojis como iconos y texto de relleno. Respetar `prefers-reduced-motion`. Contraste verificado en `docs/DESIGN_SYSTEM.md`.

## Estado actual

Fases 0, 1 y 2 completas y verificadas. Siguiente: **fase 3 — panel administrativo: layout, dashboard, productos y configuración** (ver `docs/ROADMAP.md` y `docs/PROGRESS.md`).

Credenciales de demostración: usuarios `*@ejemplo.test` (ver `docs/DATABASE.md` §6) con la contraseña definida en `SEED_DEMO_PASSWORD` del `.env` local.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
