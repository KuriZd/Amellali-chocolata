# Seguridad

Estado por control (MASTER_PROMPT §18). ✅ implementado y probado · 🟡 implementado sin prueba automatizada · ⏳ pendiente.

| Control | Estado | Implementación |
|---|---|---|
| Hash de contraseñas | ✅ | Argon2id (m=19 MiB, t=2, p=1) — `src/server/security/password.ts` |
| Sesiones revocables con expiración | ✅ | Token opaco de 256 bits; solo su SHA-256 en `sessions`; expiración deslizante; revocación por usuario — `session.ts` |
| Cookies HttpOnly / Secure / SameSite | ✅ | `al_session`: HttpOnly, SameSite=Lax, Secure en producción |
| Protección CSRF | ✅ | Validación de `Origin` / `Sec-Fetch-Site` en Route Handlers mutantes — `csrf.ts` |
| Rate limiting | ✅ | Login: 5 intentos / 15 min por IP + correo (memoria; Redis en fase 8) |
| Enumeración de usuarios | ✅ | Mensaje genérico y verificación contra hash ficticio cuando el usuario no existe |
| RBAC en backend | ✅ | Permisos `recurso:acción` desde BD; `requireApiPermission` / `requirePagePermission` |
| Rutas administrativas | ✅ | `proxy.ts` (filtro optimista) + validación de sesión en el layout de `/admin` |
| CSP | ✅ | Nonce por petición, `strict-dynamic`, `frame-ancestors 'none'` — `src/proxy.ts` (ver D-009) |
| Encabezados de seguridad | ✅ | HSTS, nosniff, X-Frame-Options, Referrer-Policy, Permissions-Policy — `next.config.ts` |
| No indexar privado | ✅ | `robots.txt`, `X-Robots-Tag` y metadata `noindex` en `/admin` y `/login` |
| Consultas parametrizadas | ✅ | Prisma; el único SQL dinámico (TRUNCATE del seed y pruebas) usa nombres del catálogo del sistema |
| Errores sin filtrar datos | ✅ | `fail()` centraliza respuestas; los 500 no exponen mensajes internos |
| Variables de entorno validadas | ✅ | `src/config/env.ts` (Zod); el mensaje lista nombres, nunca valores |
| Auditoría de accesos | ✅ | `audit_logs`: `auth.login`, `auth.login_failed`, `auth.logout` |
| Auditoría de acciones sensibles | 🟡 | `recordAudit()` disponible; se conecta en cada módulo (fases 3+) |
| Recuperación de contraseña | ⏳ | Tabla `password_reset_tokens` lista; flujo en fase 3 (requiere SMTP) |
| Validación de webhooks | ⏳ | `webhook_events` único por proveedor; firma HMAC en fase 8 |
| Archivos adjuntos | ⏳ | `media_files` con visibilidad; validación MIME/contenido, nombres únicos y URLs firmadas en fase 3 |
| Rate limiting distribuido | ⏳ | Implementación Redis de `RateLimiter` en fase 8 |

## Notas operativas

- Nunca se incluyen credenciales en el código. `.env` está en `.gitignore`; `.env.example` solo contiene marcadores.
- `SEED_DEMO_PASSWORD` es obligatoria para el seed y solo aplica a usuarios de demostración.
- Detrás de un proxy inverso, `X-Forwarded-For` debe ser establecido por el proxy propio (no se confía en clientes directos).
- `npm audit`: 0 vulnerabilidades al 21/12/2026. `effect` se fija a 3.22.6 mediante `overrides` porque `@prisma/config@7.10.1` fija una versión con ReDoS (D-010).
