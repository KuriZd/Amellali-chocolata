# Reglas de negocio

Las reglas marcadas **[config]** se leen de `business_settings` / `cost_settings` y no se codifican. Las suposiciones están registradas en `docs/DECISIONS.md`.

## 1. Región y formato

- Idioma `es-MX`, moneda `MXN`, zona `America/Mexico_City`, fecha `DD/MM/AAAA`, sistema métrico. **[config]**
- Todos los importes y cantidades fraccionarias usan `Decimal` (Prisma `Decimal(12,4)` para cantidades/costos unitarios, `Decimal(12,2)` para importes). Se calcula con precisión completa y se redondea **solo al presentar** (half-up a 2 decimales).

## 2. Pedidos

### 2.1 Estados y transiciones

| Desde | Hacia permitido |
|---|---|
| RECEIVED (Recibido) | PENDING_QUOTE, PENDING_CONFIRMATION, CONFIRMED, CANCELLED |
| PENDING_QUOTE | PENDING_CONFIRMATION, CANCELLED |
| PENDING_CONFIRMATION | CONFIRMED, CANCELLED |
| CONFIRMED | IN_PREPARATION, CANCELLED |
| IN_PREPARATION | READY, CANCELLED |
| READY | OUT_FOR_DELIVERY, DELIVERED, CANCELLED |
| OUT_FOR_DELIVERY | DELIVERED, READY (reparto fallido) |
| DELIVERED | — (final) |
| CANCELLED | — (final) |

- Cada cambio crea un registro en `order_status_history` (usuario, fecha, nota) y en `audit_logs`.
- El Kanban y el calendario solo permiten movimientos de esta tabla; el servidor revalida.
- "Recibido", "Confirmado" y "Pagado" son ejes distintos: estado del pedido vs. estado del pago.

### 2.2 Folio y seguimiento

- Folio legible `AL-AAMMDD-XXXX` (4 caracteres de un alfabeto sin ambigüedades), único.
- El folio **no basta** para consultar: el seguimiento exige un `tracking_token` aleatorio de 32 bytes (enlace seguro) **o** folio + últimos 4 dígitos del teléfono, con rate limiting.

### 2.3 Fechas y capacidad

- Anticipación mínima por defecto: 48 h; productos con `prep_time_hours` mayor imponen el suyo. **[config]**
- Capacidad diaria expresada en "unidades de producción" (por defecto 1 por producto, ajustable por producto). **[config]** Los días bloqueados (`blocked_dates`) tienen capacidad 0.
- La confirmación de un pedido toma un bloqueo transaccional sobre la fila de `production_capacity` del día; si la suma comprometida excede la capacidad, se rechaza.

### 2.4 Precios

- El servidor recalcula precio y disponibilidad de cada línea; el precio enviado por el cliente se ignora.
- `order_items` guarda snapshot de nombre, variante, precio unitario y costo estimado. Los cambios posteriores del catálogo no alteran pedidos existentes.

## 3. Cotizaciones

- Estados: DRAFT → SENT → IN_REVIEW → APPROVED | REJECTED; SENT/IN_REVIEW → EXPIRED (por vigencia); APPROVED → CONVERTED.
- Cada edición después de SENT crea una nueva `quotation_versions` inmutable.
- Conversión a pedido: restricción única `orders.quotation_id`; la conversión es idempotente (si ya existe el pedido, se devuelve el existente).
- Los diseños especiales del configurador siempre entran como cotización y requieren aprobación administrativa del precio.

## 4. Pagos

- Estados: PENDING, PARTIALLY_PAID, PAID, REFUNDED, CANCELLED, derivados de la suma de `payments` confirmados menos `refunds`.
- Saldo pendiente = total del pedido − pagos confirmados + reembolsos.
- Anticipo requerido por defecto: 50 % del total. **[config]**
- No se almacenan datos de tarjeta. Los cobros en línea quedan detrás de un adaptador (Mercado Pago / Stripe) deshabilitado hasta tener credenciales.
- Un pago no puede exceder el saldo pendiente; un reembolso no puede exceder lo cobrado.

## 5. Inventario

- Stock disponible = stock físico utilizable (lotes `AVAILABLE` no vencidos) − stock reservado.
- Nunca se permite stock negativo: las salidas usan `SELECT … FOR UPDATE` sobre los lotes y validan cantidades dentro de la transacción.
- FEFO: las salidas consumen primero el lote con caducidad más próxima.
- Los lotes vencidos pasan a `EXPIRED` y quedan bloqueados para consumo y reserva.
- Movimientos inmutables: las correcciones son movimientos compensatorios (`ADJUSTMENT`) que referencian el original.
- Alerta de caducidad próxima: 7 días por defecto. **[config]**

### 5.1 Unidades

- Conversiones automáticas solo dentro de la misma dimensión: masa (kg↔g), volumen (L↔mL), conteo (docena↔pieza).
- Paquete/caja ↔ unidad y masa ↔ volumen requieren una equivalencia explícita por ingrediente (`unit_conversions.ingredient_id`).
- Ejemplo de referencia (prueba unitaria): 5 kg por $125 → $25/kg → $0.025/g → 300 g = $7.50.

### 5.2 Costo promedio ponderado

```
nuevo_costo = (exist_anterior × costo_anterior + cant_recibida × costo_compra) / (exist_anterior + cant_recibida)
```

Si `exist_anterior + cant_recibida = 0`, el costo promedio es el costo de compra. Los pedidos previos conservan su costo snapshot.

### 5.3 Flujo con pedidos (MASTER_PROMPT §12.3)

| Evento | Efecto |
|---|---|
| Confirmado | Valida capacidad e ingredientes; crea reservas (única por `order_item_id + ingredient_id`); crea orden de producción |
| En preparación | Registra consumo real (FEFO), descuenta físico, libera reserva correspondiente |
| Listo | Consumos adicionales, mermas, consolidación de costo real |
| Entregado | Cierra la orden, consolida rentabilidad |
| Cancelado | Libera reservas no consumidas; conserva consumos; registra merma si aplica |

Cada operación lleva una `idempotency_key` única; repetirla no duplica efectos.

## 6. Costos (MASTER_PROMPT §11)

```
costo_ingrediente = cantidad × costo_unitario
mano_de_obra      = horas × costo_hora
costo_total       = ingredientes + empaque + mano_de_obra + servicios + mermas + indirectos + personalizaciones
utilidad          = precio_venta − costo_total
margen_ventas %   = utilidad / precio_venta × 100        (precio_venta > 0)
recargo_costo %   = utilidad / costo_total × 100         (costo_total > 0)
precio_sugerido   = costo_total / (1 − margen_objetivo)  (0 ≤ margen_objetivo < 1)
costo_porción     = costo_total / porciones              (porciones > 0)
```

- La merma estimada se aplica **una sola vez**: como porcentaje de receta si la receta lo define; en caso contrario el porcentaje global. Nunca ambos.
- Subrecetas: cálculo recursivo con detección de ciclos; el costo de una subreceta se incorpora como componente, no se suman también sus ingredientes.
- Un cambio de costo nunca modifica precios públicos; genera un precio sugerido que requiere aprobación (`price_history.approved_by`).

## 7. Clientes

- Posible duplicado: mismo teléfono normalizado (E.164) o mismo correo en minúsculas.
- Las comunicaciones comerciales requieren `customer_consents` vigente por canal; las transaccionales (estado del pedido) no.

## 8. Comunicación y automatizaciones

- Nunca se marca un mensaje como enviado si el proveedor no confirmó; los adaptadores no configurados devuelven el estado `NOT_CONFIGURED`.
- Las reglas de automatización externas nacen desactivadas.
- Clave de idempotencia por ejecución: `regla + evento + destinatario`.
