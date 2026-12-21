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

### Portal público (fase 2)

Todas las mutaciones verifican el origen (`assertSameOrigin`), validan con Zod y responden con el sobre estándar. Ningún endpoint confía en precios enviados por el cliente.

| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| `POST` | `/api/cart/quote` | Público | Body `{ lines: [{ productId, variantId, optionIds, quantity }], postalCode? }`. Recalcula precios, marca líneas no comprables (`issue`), costo de envío por código postal, anticipo y fechas/ventanas disponibles. No persiste nada |
| `POST` | `/api/orders` | Público | Checkout sin cuenta (`checkoutSchema`). Requiere `idempotencyKey` (UUID): reenviar devuelve el mismo pedido. 201 `{ folio, trackingToken }`. 409 si un producto cambió o la fecha ya no está disponible; 422 si el envío no tiene cobertura, no alcanza el mínimo o el método de pago no está disponible |
| `POST` | `/api/tracking/lookup` | Público, 10 intentos / 15 min por IP | Body `{ folio, phoneLast4 }`. Responde `{ token }`; error genérico 404 si no coincide (no revela si el folio existe) |
| `GET` | `/api/configurator/availability?productId=` | Público | Fechas (AAAA-MM-DD) con capacidad y anticipación suficientes para un producto personalizable |
| `POST` | `/api/uploads/reference-images` | Público, 20 / h por IP | `multipart/form-data` con `file`. JPG/PNG/WebP validados por firma de bytes, ≤ 5 MB, bucket privado. 201 `{ id, name }`. 503 `NOT_CONFIGURED` si no hay almacenamiento S3 |
| `POST` | `/api/quotation-requests` | Público | Solicitud del configurador (`quotationRequestSchema`) → cotización `DRAFT` con presupuesto estimado, conversación y adjuntos. Idempotente. 201 `{ folio, estimatedTotal }` |
| `POST` | `/api/contact` | Público, 5 / h por IP | Formulario de contacto → conversación `WEB_FORM`. Campo trampa `website` debe llegar vacío |

Rutas no-API relevantes: `/sitemap.xml` y `/robots.txt` se generan por petición (usan la base y el `APP_URL` del entorno de ejecución). `/seguimiento/[token]` es `noindex` y `no-referrer`.

Los endpoints de los módulos administrativos se documentan aquí conforme se implementan (fases 3–9).
