# Integraciones externas

Todas nacen con estado `NOT_CONFIGURED` en la tabla `integrations`. Los secretos viven solo en variables de entorno; la tabla guarda configuración no sensible y el último diagnóstico. Ninguna integración simula éxito: si no está configurada, la UI muestra su estado real y las operaciones devuelven `NOT_CONFIGURED`.

| Integración | Variables | Estado | Fase |
|---|---|---|---|
| PostgreSQL | `DATABASE_URL` | ✅ Operativa (Docker local) | 1 |
| SMTP (Mailpit en desarrollo) | `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM` | ⏳ Servicio en Compose; adaptador pendiente | 8 |
| Almacenamiento S3 (MinIO en desarrollo) | `S3_ENDPOINT`, `S3_REGION`, `S3_BUCKET_PUBLIC`, `S3_BUCKET_PRIVATE`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY` | ⏳ Servicio en Compose; adaptador pendiente | 3 |
| Redis / BullMQ | `REDIS_URL` | ⏳ Servicio en Compose; cola y worker pendientes | 8 |
| WhatsApp Business Cloud API | `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_ACCESS_TOKEN`, `WHATSAPP_APP_SECRET`, `WHATSAPP_VERIFY_TOKEN` | 🔒 Pendiente de credenciales | 8 |
| Mercado Pago | `MERCADOPAGO_ACCESS_TOKEN` | 🔒 Pendiente de credenciales; método de pago desactivado | 4 |
| Stripe | `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | 🔒 Pendiente de credenciales; método de pago desactivado | 4 |
| n8n | `N8N_WEBHOOK_SECRET` | ⏳ Webhooks autenticados por HMAC | 8 |
| Figma | — | ❌ Consulta única fallida (ver `docs/design/FIGMA_QUERY.md`) | 0 |

## Contrato de adaptadores (fase 8)

Cada proveedor implementa una interfaz por canal (`MessageChannelAdapter`, `PaymentProviderAdapter`, `StorageAdapter`) con `getStatus()` y operaciones que devuelven un resultado explícito (`SENT`, `FAILED`, `NOT_CONFIGURED`). Los webhooks entrantes se registran en `webhook_events` antes de procesarse, con firma verificada y clave única `(provider, external_id)`.
