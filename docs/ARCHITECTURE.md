# Arquitectura

## 1. Visión general

Monolito modular en Next.js (App Router) con dos interfaces —portal público y panel `/admin`— que comparten backend, base de datos y reglas de negocio. Los módulos de dominio están aislados para poder extraerse como servicios si el crecimiento lo exige.

```
Navegador ──► Next.js (RSC + Route Handlers) ──► Servicios de dominio ──► Repositorios (Prisma) ──► PostgreSQL
                       │                                   │
                       │                                   └──► Eventos de dominio ──► Cola (BullMQ/Redis) ──► Worker
                       └──► proxy.ts (filtro de rutas, cabeceras)                                  │
                                                                                                    └──► Adaptadores (SMTP, WhatsApp, S3, pagos)
```

## 2. Capas y responsabilidades

| Capa | Ubicación | Responsabilidad | No debe |
|---|---|---|---|
| Presentación | `src/app`, `src/components`, `src/features/*/components` | Renderizar, recoger entrada, estados de carga/error | Contener reglas de negocio o acceso a datos |
| Validación | `src/features/*/schemas.ts` (Zod) | Esquemas compartidos cliente/servidor | Depender de Prisma |
| API | `src/app/api/**/route.ts` | Autenticar, autorizar, validar, delegar en servicios, mapear errores | Contener lógica de negocio |
| Servicios | `src/server/services/*` | Casos de uso, transacciones, idempotencia, emisión de eventos | Conocer HTTP o React |
| Dominio puro | `src/lib/domain/*` | Cálculos deterministas (costos, conversiones, transiciones) sin E/S | Acceder a BD |
| Repositorios | `src/server/repositories/*` | Consultas Prisma reutilizables | Aplicar autorización |
| Seguridad | `src/server/security/*` | Contraseñas, sesiones, RBAC, CSRF, rate limiting | — |
| Integraciones | `src/server/integrations/*` | Adaptadores por proveedor con estado "no configurado" real | Simular envíos exitosos |
| Trabajos | `src/server/jobs/*` + `worker/` | Procesamiento asíncrono con reintentos | — |

Regla: un Route Handler o Server Action siempre sigue el orden **sesión → permiso → validación Zod → servicio → respuesta**. La autorización nunca vive solo en el frontend.

## 3. Estructura de directorios

Sigue MASTER_PROMPT §5. Adaptaciones justificadas:

- `src/proxy.ts`: en Next.js 16 el antiguo `middleware.ts` se llama `proxy.ts`. Solo hace filtrado optimista (cookie presente) y cabeceras; la verificación real de sesión ocurre en el servidor.
- `src/lib/domain/`: funciones puras de cálculo compartidas por servicios, seed y pruebas.
- `prisma.config.ts` en la raíz (requerido por Prisma 7).
- `worker/`: punto de entrada del proceso worker (fase 8).

## 4. Stack y versiones (verificadas el 21/12/2026)

| Pieza | Versión | Nota |
|---|---|---|
| Node.js | 22 LTS | Imagen `node:22-alpine` |
| Next.js | 16.5.x | App Router, Turbopack |
| React | 19.x | |
| TypeScript | 6.0.x | `eslint-config-next@16.5` exige `<6.1`; TS 7 queda descartado por ahora |
| Tailwind CSS | 4.3.x | Configuración CSS-first (`@theme`) |
| Prisma | 7.10.x | Cliente `prisma-client` + `@prisma/adapter-pg`. El CLI 8 está en RC: descartado |
| Zod | 4.x | |
| ESLint | 9.x | v10 aún sin soporte completo en plugins de Next |
| Vitest / Playwright | 5.x / 1.66.x | |
| Argon2 | `@node-rs/argon2` 2.x | Argon2id |

## 5. Flujo de autenticación

Sesiones opacas en base de datos (ver `docs/DECISIONS.md` D-004):

1. `POST /api/auth/login` → rate limit por IP+correo → verificación Argon2id → token aleatorio de 32 bytes.
2. Se guarda `sha256(token)` en `sessions` con expiración; el token viaja solo en cookie `al_session` (HttpOnly, SameSite=Lax, Secure en producción).
3. `getCurrentSession()` valida, renueva la expiración deslizante y carga roles/permisos.
4. Revocación: borrar la fila (logout, cambio de contraseña, desactivación del usuario).

## 6. Eventos y asincronía

Los servicios registran eventos de dominio (`order.confirmed`, `inventory.low_stock`, …) en la misma transacción (patrón outbox, tabla `domain_events`). El worker los publica en BullMQ y ejecuta reglas de automatización con clave de idempotencia. Hasta la fase 8, los eventos se registran pero no se despachan.

## 7. Entornos

| Entorno | Base de datos | Datos |
|---|---|---|
| Desarrollo | PostgreSQL en Docker Compose | Seed de demostración (`APP_ENV=development`) |
| Pruebas | PostgreSQL efímero (`DATABASE_URL_TEST`) | Fixtures por prueba |
| Producción | PostgreSQL gestionado o en Compose de producción | El seed de demostración se niega a ejecutarse si `APP_ENV=production` |
