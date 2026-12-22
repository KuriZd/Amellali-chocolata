# Pruebas

## Comandos

| Comando | Qué ejecuta | Requiere |
|---|---|---|
| `npm run lint` | ESLint (config Next + TypeScript, `no-explicit-any` como error) | — |
| `npm run typecheck` | `tsc --noEmit` en modo estricto | Cliente Prisma generado |
| `npm test` | Vitest — `tests/unit` | — |
| `npm run test:integration` | Vitest — `tests/integration` contra `DATABASE_URL_TEST` (se recrea el esquema y se aplican migraciones) | PostgreSQL en Docker |
| `npm run build` | Build de producción | Red (descarga de fuentes de Google en build) |
| `npm run test:e2e` | Playwright (Chromium escritorio + Pixel 7) sobre `next start` en el puerto 3100 | Build previo, base de desarrollo con seed, `SEED_DEMO_PASSWORD` |
| `npm audit` | Revisión de dependencias | Red |

Salvaguardas: la base de integración debe terminar en `_test` y ser distinta de `DATABASE_URL`; si no, las pruebas se niegan a correr.

## Última ejecución (21/12/2026)

| Verificación | Resultado |
|---|---|
| Lint | ✅ 0 errores, 0 advertencias |
| Typecheck | ✅ sin errores |
| Unitarias | ✅ 42/42 (9 archivos) |
| Integración | ✅ 26/26 (3 archivos; `storefront.test.ts` cubre carrito, pedido web, idempotencia, snapshots, fechas, envío, seguimiento, configurador y contacto) |
| Build de producción | ✅ |
| E2E | ✅ 23/23 + 1 omitida a propósito (12 escenarios × escritorio y Pixel 7; el menú desplegable solo se prueba en móvil) |
| `npm audit` | ✅ 0 vulnerabilidades |
| Consistencia del seed (SQL) | ✅ 14/14 verificaciones (stock vs lotes, cadena de kardex, reservas, pagos, historial, capacidad) |
| Respaldo y restauración | ✅ `pg_dump` → `pg_restore` en base temporal, conteos idénticos |

## Cobertura de escenarios de aceptación (MASTER_PROMPT §22)

| # | Escenario | Estado |
|---|---|---|
| 9 | Evitar reservas duplicadas | ✅ restricción probada (integración); lógica de servicio en fase 7 |
| 15 | Calcular correctamente el margen | ✅ unitarias de fórmulas |
| 12 | Actualizar costo promedio | ✅ unitarias de la fórmula; flujo de recepción en fase 5 |
| 19 | Validar permisos de cada rol | ✅ unitarias del catálogo + integración con BD |
| 20 | Impedir accesos no autorizados | ✅ integración (credenciales, usuario inactivo, sesión vencida/revocada) + E2E |
| 24 | Responsive | ✅ E2E sin desbordamiento horizontal en 6 páginas públicas en escritorio y móvil; menú móvil accesible |
| 1 | Crear pedido desde la tienda | ✅ integración + E2E (carrito → checkout → seguimiento) |
| 2 | Solicitar cotización personalizada | ✅ integración + E2E (configurador de 10 pasos) |
| — | Recalcular precio en servidor / no confiar en el cliente | ✅ integración (precio manipulado ignorado, snapshot histórico) |
| — | Idempotencia de pedidos y cotizaciones | ✅ integración (envíos concurrentes con la misma clave) |
| 7, 22, 23 | Duplicados de conversión, sobreventa, mensajes | 🟡 restricciones de BD probadas; flujos en fases 4, 7, 8 |
| Resto | — | ⏳ se cubren en la fase del módulo correspondiente |

## Convenciones

- Nombres de prueba en español describiendo el comportamiento.
- Patrón Arrange-Act-Assert; cada archivo de integración limpia la base en `beforeAll`.
- `server-only` se sustituye por un stub en Vitest (`tests/stubs/server-only.ts`).
