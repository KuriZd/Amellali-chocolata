# API REST

Base: `/api`. JSON en ambos sentidos. Toda petición mutante exige el mismo origen (CSRF) y, salvo las públicas, sesión y permiso.

## Formato de respuesta

```jsonc
// Éxito
{ "success": true, "data": { ... }, "meta": { "total": 0, "page": 1, "limit": 20 } }
// Error
{ "success": false, "error": { "code": "VALIDATION_ERROR", "message": "Texto para el usuario", "details": { "fields": { "email": "..." } } } }
```

| Código | HTTP | Uso |
|---|---|---|
| `VALIDATION_ERROR` | 422 | Falla de esquema Zod |
| `UNAUTHORIZED` | 401 | Sin sesión o credenciales inválidas |
| `FORBIDDEN` | 403 | Sin permiso u origen no permitido |
| `NOT_FOUND` | 404 | Recurso inexistente |
| `CONFLICT` | 409 | Transición inválida, duplicado, capacidad excedida |
| `RATE_LIMITED` | 429 | Incluye cabecera `Retry-After` |
| `INTERNAL_ERROR` | 500 | Mensaje genérico; detalle solo en registros del servidor |

## Endpoints implementados

| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| `GET` | `/api/health` | Público | `{"status":"ok"}` o 503 si la base no responde. Usado por el healthcheck de Docker |
| `POST` | `/api/auth/login` | Público, rate limited | Body `{ email, password }`. Crea sesión y cookie `al_session`. Responde `{ redirectTo }` |
| `POST` | `/api/auth/logout` | Con o sin sesión | Revoca la sesión actual y borra la cookie |

Los endpoints de cada módulo se documentan aquí conforme se implementan (fases 2–9).
