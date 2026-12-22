# Registro de decisiones

Formato: contexto → decisión → consecuencias. Las suposiciones comerciales (S-*) son valores editables desde configuración.

## D-001 · Sistema de diseño sin Figma (21/12/2026)
- **Contexto:** la única consulta permitida a Figma falló ("nothing selected").
- **Decisión:** no reintentar sin autorización; construir los tokens a partir de MASTER_PROMPT §6, centralizados en `src/styles/tokens.css`.
- **Consecuencias:** si se autoriza una nueva consulta, solo se ajustan valores de tokens; los nombres se mantienen.

## D-002 · Prisma 7 estable con adaptador `pg`
- **Contexto:** la etiqueta `latest` del CLI `prisma` apunta a 8.0.0-rc; `@prisma/client` estable es 7.10.1.
- **Decisión:** fijar `prisma` y `@prisma/client` en 7.10.x, generador `prisma-client` con salida en `src/generated/prisma` y `@prisma/adapter-pg`.
- **Consecuencias:** requiere `prisma.config.ts`; actualizar a 8 cuando sea estable.

## D-003 · TypeScript 6.0 y ESLint 9
- **Contexto:** `eslint-config-next@16.5` declara `typescript <6.1`; ESLint 10 no está soportado por todos sus plugins.
- **Decisión:** TypeScript 6.0.x en modo estricto, ESLint 9.

## D-004 · Sesiones propias en base de datos en lugar de Auth.js
- **Contexto:** Auth.js v5 sigue en beta (`5.0.0-beta.32`) y su proveedor de credenciales desaconseja sesiones de base de datos; se requieren expiración, revocación, auditoría de accesos y Argon2id.
- **Decisión:** sesiones opacas (token aleatorio de 32 bytes, se guarda solo su SHA-256), cookie HttpOnly/SameSite=Lax/Secure, expiración deslizante, Argon2id con `@node-rs/argon2`. Patrón documentado públicamente (guía de Lucia / OWASP Session Management).
- **Consecuencias:** sin dependencia beta; si en el futuro se requieren proveedores OAuth para clientes, se evaluará Auth.js estable.

## D-005 · CSRF
- **Decisión:** cookies `SameSite=Lax` + verificación de cabecera `Origin` (o `Sec-Fetch-Site`) en toda petición mutante a `/api/*`. Las Server Actions de Next ya validan origen.

## D-006 · Rate limiting
- **Decisión:** interfaz `RateLimiter` con implementación en memoria (desarrollo/una instancia) y Redis (producción, fase 8). Login: 5 intentos / 15 min por IP+correo.

## D-007 · Seed de demostración
- **Decisión:** seed determinista (generador pseudoaleatorio con semilla fija) que se niega a correr con `APP_ENV=production`. Todos los registros de demostración llevan `is_demo = true` o correos `@ejemplo.test`.

## D-008 · npm como gestor de paquetes
- **Contexto:** es el único gestor instalado en el equipo de desarrollo (Windows 11).

## Suposiciones comerciales
- **S-001** Anticipación mínima: 48 h.
- **S-002** Anticipo requerido: 50 %.
- **S-003** Capacidad diaria: 12 unidades de producción; domingos cerrado.
- **S-004** Alerta de caducidad: 7 días.
- **S-005** Margen objetivo: 60 % sobre ventas; merma global 5 %; costo por hora de trabajo $85 MXN; costo de horno $18 MXN/h.
- **S-006** Métodos de pago iniciales: efectivo y transferencia. Pagos en línea deshabilitados.
- **S-007** Entrega: recolección en sucursal (sin costo) y envío a domicilio por zonas configurables.

## D-009 · CSP con nonce y renderizado dinámico
- **Contexto:** la CSP estricta (`'nonce-…' 'strict-dynamic'`) generada en `src/proxy.ts` solo se aplica a los scripts de Next en páginas renderizadas por petición; una página estática quedaría bloqueada en producción.
- **Decisión:** el layout raíz llama a `connection()`, por lo que todas las rutas se renderizan dinámicamente.
- **Consecuencias:** se pierde el prerenderizado estático del portal. En la fase 2/10 se evaluará SRI (`experimental.sri`) o caché de datos para recuperar rendimiento en el catálogo sin relajar la CSP.

## D-010 · Override de `effect` por vulnerabilidad en el CLI de Prisma
- **Contexto:** `@prisma/config@7.10.1` fija `effect@3.20.0` (ReDoS, severidad alta). `npm audit fix` propone degradar Prisma a 6.12.
- **Decisión:** `overrides.effect = 3.22.6` (misma versión mayor, corregida). Verificado: `prisma validate`, `migrate status`, `generate` y el seed funcionan.
- **Consecuencias:** retirar el override cuando Prisma publique una versión que dependa de `effect` corregido.

## D-011 · Puerto local de PostgreSQL
- **Contexto:** en Windows, Hyper-V reserva rangos de puertos (5433 quedó bloqueado).
- **Decisión:** el `.env` local publica PostgreSQL en `55432`; el valor es configurable con `POSTGRES_PORT`.

## D-012 · Carrito en el navegador, cotizado en el servidor
- **Decisión:** el carrito vive en `localStorage` (zustand `persist`) sin cuenta ni cookie. Cada cambio se cotiza con `POST /api/cart/quote`; el pedido se crea con `POST /api/orders`, que vuelve a recalcular todo. El nombre y precio guardados en el navegador son solo referencia visual.
- **Consecuencias:** el carrito no se comparte entre dispositivos (aceptable para checkout sin cuenta).

## D-013 · El pedido web nace como RECIBIDO sin comprometer capacidad
- **Contexto:** MASTER_PROMPT pide validar capacidad al pedir; la reserva de materiales y capacidad pertenece a la confirmación (fase 7).
- **Decisión:** el checkout valida anticipación, días cerrados/bloqueados y capacidad restante como **verificación blanda**; la capacidad y los materiales se comprometen de forma transaccional al confirmar el pedido en el panel.
- **Consecuencias:** dos pedidos simultáneos pueden ver el mismo hueco; la confirmación (fase 7) es el punto que impide la sobreventa.

## D-014 · Sin cajón lateral de carrito
- **Decisión:** al agregar un producto se muestra una confirmación en línea con enlace a `/carrito`, en lugar de un cajón modal. Evita un diálogo modal adicional (gestión de foco y nueva dependencia) y mantiene la página de carrito como único lugar de edición.

## D-015 · Sin testimonios en la portada
- **Contexto:** no hay testimonios reales ni tabla para gestionarlos; MASTER_PROMPT prohíbe inventarlos.
- **Decisión:** la sección se omite hasta contar con testimonios reales con consentimiento (se agregará con su modelo y administración).

## D-016 · Pedidos y cotizaciones sin cobro en línea
- **Decisión:** el checkout solo ofrece métodos activos sin pasarela (`is_online = false`). No se simula ningún cobro; el anticipo se registra desde el panel (fase 4). Las pasarelas quedan `NOT_CONFIGURED` hasta tener credenciales.
