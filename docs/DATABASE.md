# Base de datos

PostgreSQL 17 · Prisma 7 (`prisma/schema.prisma`) · migraciones versionadas en `prisma/migrations/`.

## 1. Convenciones

- Tablas `snake_case` en plural; modelos Prisma en `PascalCase`.
- Identificadores UUID v7 (`uuid(7)`): ordenables por tiempo y no adivinables.
- `Decimal(12,2)` importes; `Decimal(14,4)` cantidades; `Decimal(14,6)` costos unitarios por unidad base.
- `created_at` / `updated_at` con zona horaria (`timestamptz(3)`).
- Desactivación lógica con `is_active` en catálogos, ingredientes, proveedores, clientes y usuarios. No se borran registros con historial.
- Registros de demostración marcados con `is_demo = true` y correos `@ejemplo.test`.
- Snapshots históricos: `order_items` (nombre, variante, precio, costo estimado, versión de receta), `quotation_versions.snapshot`, `price_history`, `inventory_movements.unit_cost`.

## 2. Migraciones

| Migración | Contenido |
|---|---|
| `20261221090832_init` | Todas las tablas, enums, índices y llaves foráneas |
| `20261221090900_integrity_checks` | Restricciones `CHECK` no expresables en Prisma (ver §4) |
| `20261221095703_checkout_and_quote_attachments` | `orders.preferred_payment_method_id` (método elegido en el checkout) y tabla `quotation_attachments` (imágenes de referencia de cotizaciones) |
| `20261221095849_product_flavor_tags` | `products.flavor_tags text[]` para el filtro de sabor del catálogo |
| `20261221100312_quotation_idempotency` | `quotations.idempotency_key` único: las solicitudes del configurador no se duplican al reenviarse |

Desarrollo: `npm run db:migrate`. Producción: `npm run db:deploy` (servicio `migrate` en Compose).

## 3. Diagrama entidad-relación

Dividido por dominio para que sea legible. Solo se muestran llaves y relaciones principales.

### 3.1 Seguridad

```mermaid
erDiagram
  users ||--o{ user_roles : tiene
  roles ||--o{ user_roles : asigna
  roles ||--o{ role_permissions : concede
  permissions ||--o{ role_permissions : ""
  users ||--o{ sessions : abre
  users ||--o{ password_reset_tokens : solicita
  users ||--o{ audit_logs : genera
```

### 3.2 Catálogo, pedidos, cotizaciones y pagos

```mermaid
erDiagram
  product_categories ||--o{ products : agrupa
  products ||--o{ product_variants : ofrece
  products ||--o{ product_images : muestra
  products ||--o{ product_options : permite
  products ||--o{ product_allergens : declara
  allergens ||--o{ product_allergens : ""
  products ||--o{ price_history : registra
  customers ||--o{ customer_addresses : tiene
  customers ||--o{ customer_consents : otorga
  customers ||--o{ orders : realiza
  customers ||--o{ quotations : solicita
  quotations ||--o| orders : "se convierte en (único)"
  quotations ||--o{ quotation_items : contiene
  quotations ||--o{ quotation_versions : versiona
  quotations ||--o{ quotation_status_history : registra
  orders ||--o{ order_items : contiene
  order_items ||--o| order_customizations : personaliza
  order_items }o--o| recipe_versions : "snapshot de receta"
  orders ||--o{ order_status_history : registra
  orders ||--o| deliveries : entrega
  delivery_zones ||--o{ deliveries : cubre
  orders ||--o{ payments : recibe
  payment_methods ||--o{ payments : ""
  payments ||--o{ payment_transactions : ""
  payments ||--o{ refunds : ""
```

### 3.3 Inventario, compras, recetas y producción

```mermaid
erDiagram
  ingredient_categories ||--o{ ingredients : agrupa
  measurement_units ||--o{ ingredients : "unidad base"
  ingredients ||--o{ unit_conversions : "equivalencias propias"
  ingredients ||--o{ inventory_lots : "lotes (FEFO)"
  ingredients ||--o{ inventory_movements : kardex
  inventory_lots ||--o{ inventory_movements : ""
  ingredients ||--o{ inventory_reservations : reserva
  order_items ||--o{ inventory_reservations : "única por ingrediente"
  ingredients ||--o{ waste_records : merma
  suppliers ||--o{ supplier_ingredients : surte
  ingredients ||--o{ supplier_ingredients : ""
  suppliers ||--o{ purchase_orders : recibe
  purchase_orders ||--o{ purchase_items : contiene
  purchase_orders ||--o{ purchase_receipts : "recepciones parciales"
  purchase_receipts ||--o{ purchase_receipt_items : ""
  purchase_receipt_items ||--o| inventory_lots : crea
  recipes ||--o{ recipe_versions : versiona
  recipe_versions ||--o{ recipe_ingredients : usa
  recipe_versions ||--o{ recipe_components : "subrecetas"
  recipes ||--o{ recipe_components : "usada en"
  orders ||--o{ production_orders : genera
  recipe_versions ||--o{ production_orders : ""
  production_orders ||--o{ production_consumptions : consume
  production_orders ||--o{ production_costs : "estimado / real"
  production_orders ||--o{ production_schedules : agenda
```

### 3.4 Comunicación, automatizaciones y configuración

```mermaid
erDiagram
  customers ||--o{ conversations : ""
  orders ||--o{ conversations : ""
  conversations ||--o{ messages : contiene
  messages ||--o{ message_attachments : ""
  media_files ||--o{ message_attachments : ""
  message_templates ||--o{ messages : ""
  message_templates ||--o{ automation_rules : usa
  automation_rules ||--o{ automation_executions : "idempotentes"
  users ||--o{ notifications : recibe
```

Tablas sin relaciones: `domain_events` (outbox), `webhook_events` (único por proveedor + id externo), `business_settings`, `business_hours`, `blocked_dates`, `production_capacity`, `cost_settings`, `integrations`.

## 4. Restricciones de integridad e idempotencia

| Regla | Mecanismo |
|---|---|
| Sin inventario negativo | `CHECK physical_stock >= 0`, `reserved_stock >= 0`, `remaining_quantity BETWEEN 0 AND initial_quantity`, `stock_after >= 0` |
| Reservas no duplicadas | `UNIQUE (order_item_id, ingredient_id)` en `inventory_reservations` |
| No consumir/liberar de más | `CHECK consumed + released <= quantity` |
| Cotización → un solo pedido | `UNIQUE orders.quotation_id` |
| Movimientos, pagos, reembolsos, recepciones, consumos sin duplicar | `UNIQUE idempotency_key` |
| Webhooks sin reprocesar | `UNIQUE (provider, external_id)` |
| Automatizaciones sin mensajes duplicados | `UNIQUE automation_executions.idempotency_key` |
| Correcciones de kardex | `compensates_id` único: un movimiento solo puede compensarse una vez |
| Importes válidos | `CHECK amount > 0` en pagos y reembolsos; importes de pedido `>= 0` |
| Porcentajes válidos | `CHECK` en `cost_settings` (merma y margen en [0, 100)) |
| Concurrencia optimista | columna `version` en `orders` e `ingredients` |

## 5. Índices relevantes

- FEFO: `inventory_lots (ingredient_id, status, expires_at)`.
- Kardex: `inventory_movements (ingredient_id, created_at)`.
- Tablero y calendario: `orders (status, delivery_date)`, `orders (delivery_date)`.
- Catálogo público: `products (category_id, status)`, `products (status, is_featured)`.
- Bandeja: `conversations (status, last_message_at)`.

## 6. Datos de demostración

`npm run db:seed` (`prisma/seed/`). Vacía las tablas y recrea datos coherentes:

- 17 productos en 9 categorías, variantes y opciones; 31 insumos; 5 subrecetas y 10 recetas versionadas con costo estimado.
- 5 proveedores; compras programadas según la vida útil de cada insumo, una recepción parcial y una orden en tránsito.
- 21 clientes (incluye un posible duplicado intencional), 30 pedidos en los 9 estados, 10 cotizaciones (2 convertidas), pagos, anticipos y un reembolso.
- Inventario simulado con las reglas reales: FEFO, caducidades, reservas, consumos de producción, mermas y costo promedio ponderado. El kardex encadena existencias anteriores y posteriores.
- 8 conversaciones; los mensajes salientes quedan como `NOT_CONFIGURED`, nunca como enviados.
- 6 usuarios, uno por rol (`admin@`, `gerencia@`, `atencion@`, `produccion@`, `almacen@`, `reparto@ejemplo.test`), con la contraseña de `SEED_DEMO_PASSWORD`.

Las fechas se calculan respecto al día de ejecución; la estructura y los importes son deterministas (semilla fija). El seed se niega a correr con `APP_ENV=production` o contra hosts no locales.
