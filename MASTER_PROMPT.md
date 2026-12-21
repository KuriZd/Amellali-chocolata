# ATELIER LUMIÈRE — PLATAFORMA INTEGRAL DE GESTIÓN DE PASTELERÍA

## 1. ROL Y CONTEXTO

Actúa como un equipo multidisciplinario de desarrollo de software con experiencia en:

- Arquitectura de software.
- Desarrollo Full Stack Senior.
- Diseño UI/UX.
- Comercio electrónico.
- Sistemas ERP.
- Sistemas CRM.
- Gestión de inventarios.
- Automatización de procesos empresariales.
- Seguridad informática.
- Administración de bases de datos.
- DevOps.
- Animaciones y experiencias web interactivas.

Tu objetivo es diseñar y desarrollar una plataforma web integral para una pastelería artesanal denominada ATELIER LUMIÈRE.

El sistema deberá combinar una experiencia visual premium para los clientes con herramientas administrativas que permitan gestionar eficientemente todas las operaciones del negocio.

El proyecto debe estar preparado para evolucionar, mantenerse y desplegarse en un entorno de producción real.

Todo el contenido visible de la plataforma deberá estar en español de México.

Configuración regional inicial:

- Idioma: es-MX.
- Moneda: MXN.
- Zona horaria: America/Mexico_City.
- Formato de fecha: DD/MM/AAAA.
- Sistema de medición métrico.

Estos valores deberán poder modificarse desde la configuración del sistema.

---

## 2. REFERENCIA PRINCIPAL DE DISEÑO — FIGMA

Utiliza como referencia visual principal el siguiente proyecto:

https://www.figma.com/design/fi4xqlWmLXbE41ncupp5B0/Atelier-Lumi%C3%A8re-%E2%80%94-Pasteler%C3%ADa--Landing-?node-id=7-46&p=f&t=cfoSIQINCkcM44Z6-0

IMPORTANTE:

Debido a las limitaciones de consultas disponibles en Figma, realiza como máximo UNA ÚNICA CONSULTA al diseño mediante la integración disponible.

Antes de realizarla, planifica qué información necesitas obtener.

Aprovecha esa consulta para recuperar la mayor cantidad de información disponible sobre:

- Estructura visual.
- Distribución de componentes.
- Paleta de colores.
- Tipografías.
- Espaciados.
- Dimensiones.
- Jerarquías visuales.
- Bordes.
- Sombras.
- Recursos gráficos.
- Imágenes.
- Componentes reutilizables.
- Estilos de botones.
- Patrones de navegación.

Documenta y conserva localmente toda la información obtenida para reutilizarla durante el desarrollo.

No realices consultas adicionales a Figma sin autorización expresa.

Si la consulta falla o algunos recursos no están disponibles, continúa el desarrollo utilizando los recursos existentes y la dirección visual descrita en este documento.

No inventes información afirmando que proviene de Figma.

Respeta la identidad visual original y extiéndela de manera coherente hacia las funcionalidades que todavía no estén diseñadas.

---

## 3. OBJETIVOS GENERALES

La plataforma deberá permitir:

- Digitalizar la presencia comercial de la pastelería.
- Mostrar productos y servicios.
- Facilitar la realización de pedidos.
- Gestionar pasteles personalizados.
- Automatizar solicitudes de cotización.
- Centralizar la comunicación con los clientes.
- Administrar productos y categorías.
- Gestionar recetas y fichas técnicas.
- Controlar el inventario de ingredientes.
- Calcular costos de producción.
- Determinar la rentabilidad de cada producto.
- Administrar proveedores y compras.
- Organizar la producción.
- Controlar anticipos y pagos.
- Gestionar entregas.
- Obtener estadísticas e indicadores comerciales.
- Reducir procesos administrativos manuales.

La plataforma estará compuesta por dos interfaces principales:

1. Portal público para clientes.
2. Panel privado de administración.

Ambas interfaces deberán compartir el mismo backend, base de datos y reglas de negocio.

---

## 4. STACK TECNOLÓGICO

Utiliza tecnologías estables, compatibles entre sí y mantenidas activamente.

### Frontend

- Next.js con App Router.
- React.
- TypeScript en modo estricto.
- Tailwind CSS.
- shadcn/ui.
- Radix UI cuando sea necesario.
- Lucide React.
- Motion para animaciones.
- React Hook Form.
- Zod.
- TanStack Query.
- TanStack Table.
- Recharts.
- Zustand cuando sea necesario.
- dnd-kit para interacciones de arrastrar y soltar.

### Backend

- Node.js.
- TypeScript.
- Next.js Route Handlers.
- Servicios independientes de lógica de negocio.
- API REST.
- Prisma ORM.
- Auth.js o una alternativa compatible y mantenida.
- Validaciones del lado del servidor mediante Zod.

### Base de datos

- PostgreSQL.
- Migraciones versionadas.
- Relaciones y restricciones de integridad.
- Índices optimizados.
- Transacciones.
- Tipos decimales para cantidades y valores monetarios.

### Infraestructura

- Docker.
- Docker Compose.
- Almacenamiento de objetos compatible con S3.
- Redis y BullMQ cuando sean necesarios para procesamiento asíncrono.
- Servicio SMTP o proveedor de correo transaccional.
- Variables de entorno.
- Arquitectura preparada para despliegue en servidores Linux.

### Pruebas

- Vitest.
- React Testing Library.
- Playwright.

Antes de instalar dependencias, verifica su compatibilidad y selecciona versiones estables.

Evita dependencias redundantes, experimentales o innecesarias.

---

## 5. ARQUITECTURA DEL PROYECTO

Implementa una arquitectura modular basada en dominios y funcionalidades.

Utiliza inicialmente un monolito modular que permita separar servicios en el futuro si el crecimiento del sistema lo requiere.

Propuesta de estructura:

src/
├── app/
│   ├── (public)/
│   ├── (auth)/
│   ├── (admin)/
│   │   └── admin/
│   └── api/
├── components/
│   ├── ui/
│   ├── layout/
│   ├── shared/
│   └── animations/
├── features/
│   ├── auth/
│   ├── products/
│   ├── categories/
│   ├── orders/
│   ├── customers/
│   ├── quotations/
│   ├── inventory/
│   ├── recipes/
│   ├── production/
│   ├── suppliers/
│   ├── purchases/
│   ├── costs/
│   ├── payments/
│   ├── communication/
│   ├── notifications/
│   ├── automations/
│   ├── reports/
│   └── settings/
├── server/
│   ├── db/
│   ├── services/
│   ├── repositories/
│   ├── integrations/
│   ├── jobs/
│   └── security/
├── hooks/
├── lib/
├── types/
├── utils/
├── config/
└── styles/

prisma/
├── schema.prisma
├── migrations/
└── seed.ts

docs/
tests/
public/

La estructura puede adaptarse cuando exista una justificación técnica.

Mantén separadas las responsabilidades de presentación, validación, acceso a datos, autorización y lógica de negocio.

Evita componentes excesivamente grandes, código duplicado y lógica empresarial dentro de componentes visuales.

---

## 6. IDENTIDAD VISUAL Y EXPERIENCIA DE USUARIO

### 6.1. Dirección artística

La identidad debe transmitir:

- Elegancia.
- Exclusividad.
- Calidez.
- Artesanía.
- Sofisticación.
- Delicadeza.
- Calidad.
- Confianza.

Utiliza un estilo inspirado en pastelerías artesanales francesas contemporáneas, fotografía gastronómica editorial y experiencias digitales premium.

En caso de que Figma no proporcione información suficiente, utiliza como propuesta inicial:

- Marfil.
- Beige cálido.
- Blanco crema.
- Rosa empolvado.
- Marrón chocolate.
- Verde salvia.
- Dorado tenue como acento.

Selecciona tipografías serif elegantes para títulos y tipografías sans serif legibles para contenido y controles.

Centraliza los estilos mediante variables CSS y tokens de diseño reutilizables.

### 6.2. Criterios de diseño

- Diseño editorial.
- Fotografías gastronómicas realistas.
- Uso equilibrado del espacio en blanco.
- Jerarquías visuales claras.
- Composiciones asimétricas cuando aporten valor.
- Bordes y sombras sutiles.
- Iconografía consistente.
- Textos naturales y orientados a la marca.
- Diseño responsive.
- Accesibilidad.
- Contraste adecuado.

Evita:

- Interfaces genéricas.
- Exceso de degradados.
- Glassmorphism innecesario.
- Exceso de tarjetas.
- Bordes redondeados exagerados.
- Sombras excesivas.
- Animaciones invasivas.
- Emojis como sustitutos de iconos.
- Texto de relleno.
- Apariencia de plantilla predeterminada.

### 6.3. Animaciones e interacciones

Implementa animaciones premium mediante Motion y CSS.

Considera:

- Aparición progresiva de contenido.
- Animaciones al desplazarse.
- Revelado de fotografías.
- Transiciones suaves entre páginas.
- Microinteracciones en botones.
- Hover en fotografías de productos.
- Animaciones del carrito.
- Transiciones entre filtros.
- Apertura fluida de modales.
- Animaciones de elementos del dashboard.
- Indicadores de carga.
- Skeleton loaders.
- Efectos de profundidad discretos.
- Parallax sutil cuando aporte valor.

Las animaciones deberán mantener un rendimiento fluido, evitar desplazamientos inesperados y respetar prefers-reduced-motion.

---

# 7. PORTAL PÚBLICO

## 7.1. Barra de navegación

Implementar:

- Logotipo.
- Inicio.
- Catálogo.
- Pasteles personalizados.
- Nosotros.
- Galería.
- Contacto.
- Buscador.
- Carrito con contador dinámico.
- Seguimiento de pedidos.
- Botón principal para realizar un pedido.
- Menú móvil.

La navegación deberá adaptarse al desplazamiento y mantener una experiencia consistente en todos los dispositivos.

## 7.2. Hero principal

Crear una sección principal visualmente impactante con:

- Fotografía gastronómica de alta calidad.
- Título representativo de la marca.
- Descripción breve.
- Botón para explorar el catálogo.
- Botón para solicitar un pastel personalizado.
- Animaciones de entrada.

Respetar prioritariamente la composición de Figma.

## 7.3. Productos destacados

Mostrar productos administrables desde el panel privado.

Cada producto deberá incluir:

- Fotografía.
- Nombre.
- Descripción breve.
- Precio o precio inicial.
- Disponibilidad.
- Variantes.
- Acceso a detalles.
- Botón para agregar al carrito.

## 7.4. Catálogo

Implementar:

- Búsqueda en tiempo real.
- Filtros por categorías.
- Filtros por precios.
- Filtros por sabores.
- Filtros por disponibilidad.
- Ordenamiento.
- Paginación o carga progresiva.
- Productos de temporada.
- Productos relacionados.
- Estados vacíos.

Categorías iniciales configurables:

- Pasteles.
- Cupcakes.
- Galletas.
- Tartas.
- Cheesecakes.
- Postres individuales.
- Pasteles personalizados.
- Mesas de postres.
- Productos de temporada.

## 7.5. Detalle del producto

Cada producto tendrá una página individual con:

- Galería de imágenes.
- Descripción.
- Precio.
- Tamaños.
- Sabores.
- Rellenos.
- Coberturas.
- Número de porciones.
- Ingredientes relevantes.
- Alérgenos.
- Tiempo mínimo de preparación.
- Instrucciones de conservación.
- Selector de cantidad.
- Disponibilidad.
- Opciones de personalización.
- Productos relacionados.

El precio deberá actualizarse dinámicamente según las variantes seleccionadas.

## 7.6. Configurador de pasteles personalizados

Implementar un formulario interactivo organizado por pasos.

Paso 1. Selección del tipo de pastel.
Paso 2. Tamaño y número de porciones.
Paso 3. Sabor del bizcocho.
Paso 4. Relleno.
Paso 5. Cobertura.
Paso 6. Decoración y temática.
Paso 7. Mensaje personalizado.
Paso 8. Imágenes de referencia.
Paso 9. Fecha y método de entrega.
Paso 10. Datos del cliente y resumen.

Incluir:

- Indicador de progreso.
- Validación por cada paso.
- Presupuesto estimado cuando sea posible.
- Instrucciones adicionales.
- Guardado temporal del progreso.
- Resumen editable.
- Solicitud de cotización.

Los diseños especiales deberán ser revisados por administración antes de confirmar su precio definitivo.

## 7.7. Carrito de compras

Implementar:

- Carrito lateral y página completa.
- Persistencia del carrito.
- Modificación de cantidades.
- Eliminación de productos.
- Edición de variantes.
- Subtotales.
- Costos de entrega.
- Descuentos autorizados.
- Total.
- Validación de disponibilidad.
- Continuar comprando.
- Finalizar pedido.

Validar precios y disponibilidad nuevamente en el servidor.

## 7.8. Finalización del pedido

Permitir realizar pedidos sin obligar al cliente a crear una cuenta.

Solicitar únicamente los datos necesarios:

- Nombre.
- Teléfono.
- Correo electrónico.
- Método de entrega.
- Dirección cuando corresponda.
- Fecha y horario.
- Observaciones.
- Método de pago disponible.

Generar un folio único y una confirmación de recepción.

Distinguir entre pedido recibido, confirmado y pagado.

## 7.9. Seguimiento de pedidos

Permitir consultar un pedido mediante un enlace seguro o folio acompañado de un mecanismo de verificación.

Mostrar:

- Estado actual.
- Resumen de productos.
- Fecha de entrega.
- Historial de estados.
- Estado del pago.
- Saldo pendiente.
- Canal de contacto.

Nunca exponer información privada mediante un folio fácilmente adivinable.

## 7.10. Secciones adicionales

- Historia de la pastelería.
- Filosofía de la marca.
- Galería de trabajos.
- Proceso de elaboración.
- Preguntas frecuentes.
- Testimonios reales o datos de demostración identificados.
- Contacto.
- Redes sociales.
- Ubicación.
- Horarios.
- Políticas de pedidos.
- Aviso de privacidad.
- Términos y condiciones.
- Footer.

No inventar domicilios, teléfonos, testimonios o información comercial real.

---

# 8. PANEL DE ADMINISTRACIÓN

Desarrollar un portal privado accesible mediante /admin.

La interfaz administrativa deberá conservar la identidad de marca, priorizando la productividad, legibilidad y facilidad de uso.

## 8.1. Layout administrativo

Implementar:

- Sidebar colapsable.
- Barra superior.
- Breadcrumbs.
- Buscador global.
- Centro de notificaciones.
- Perfil de usuario.
- Cierre de sesión.
- Accesos rápidos.
- Tablas con búsqueda y filtros.
- Paginación.
- Modales.
- Paneles laterales.
- Confirmaciones para acciones destructivas.
- Notificaciones mediante toasts.
- Estados de carga y error.
- Diseño adaptable a tabletas y dispositivos móviles.

Utilizar la siguiente organización:

DASHBOARD

VENTAS
- Pedidos
- Cotizaciones
- Clientes
- Pagos

CATÁLOGO
- Productos
- Categorías
- Variantes
- Recetas

PRODUCCIÓN
- Calendario
- Órdenes de producción
- Calculadora de costos
- Simulador de rentabilidad

INVENTARIO
- Resumen
- Ingredientes
- Movimientos
- Lotes y caducidades
- Mermas
- Proveedores
- Compras
- Lista de compras

COMUNICACIÓN
- Conversaciones
- WhatsApp
- Correos
- Plantillas
- Automatizaciones

REPORTES
- Ventas
- Rentabilidad
- Inventario
- Producción
- Gastos

CONFIGURACIÓN
- Información del negocio
- Usuarios y permisos
- Parámetros de costos
- Integraciones
- Auditoría

## 8.2. Dashboard principal

Mostrar indicadores dinámicos obtenidos de la base de datos.

Indicadores comerciales:

- Ventas del día.
- Ventas del mes.
- Ingresos cobrados.
- Ticket promedio.
- Pedidos pendientes.
- Pedidos confirmados.
- Cotizaciones pendientes.
- Anticipos recibidos.
- Saldos pendientes.
- Utilidad estimada.

Indicadores operativos:

- Pedidos en preparación.
- Entregas próximas.
- Pedidos atrasados.
- Capacidad de producción.
- Ingredientes agotados.
- Ingredientes con stock bajo.
- Productos próximos a caducar.
- Mensajes sin responder.

Gráficas:

- Evolución de ventas.
- Comparativa entre periodos.
- Productos más vendidos.
- Productos más rentables.
- Distribución de pedidos.
- Ingresos por categoría.
- Costos de producción.
- Gastos en materias primas.

Agregar filtros por día, semana, mes, año y rango personalizado.

Los indicadores deberán actualizarse con datos reales y permitir navegar hacia sus registros de origen.

## 8.3. Gestión de productos

Implementar CRUD completo con:

- Nombre.
- SKU.
- Slug.
- Descripción.
- Categoría.
- Fotografías.
- Precio de venta.
- Variantes.
- Tamaños.
- Sabores.
- Rellenos.
- Coberturas.
- Porciones.
- Alérgenos.
- Receta asociada.
- Tiempo de preparación.
- Disponibilidad.
- Producto destacado.
- Producto de temporada.
- Estado de publicación.
- Fecha de creación y actualización.

Permitir duplicar productos y desactivarlos sin eliminar su historial.

Los cambios publicados deberán reflejarse en el catálogo público.

## 8.4. Gestión de pedidos

Implementar tres vistas:

- Tabla.
- Tablero Kanban.
- Detalle individual.

Estados iniciales:

- Recibido.
- Pendiente de cotización.
- Pendiente de confirmación.
- Confirmado.
- En preparación.
- Listo para entrega.
- En reparto.
- Entregado.
- Cancelado.

Cada pedido deberá incluir:

- Folio.
- Cliente.
- Canal de origen.
- Productos.
- Cantidades.
- Variantes.
- Personalizaciones.
- Referencias visuales.
- Fecha de creación.
- Fecha de entrega.
- Método de entrega.
- Dirección.
- Responsable.
- Subtotal.
- Descuentos.
- Total.
- Anticipos.
- Saldo pendiente.
- Estado del pago.
- Estado del pedido.
- Costos estimados.
- Costos reales.
- Observaciones internas.
- Historial de cambios.

Permitir crear pedidos manuales recibidos mediante WhatsApp, teléfono, redes sociales o sucursal.

Implementar reglas de transición de estados y registrar cada modificación.

El tablero Kanban deberá permitir arrastrar pedidos entre estados válidos y persistir los cambios en la base de datos.

## 8.5. Gestión de cotizaciones

Implementar:

- Creación desde solicitudes personalizadas.
- Creación manual.
- Selección de productos.
- Cálculo de ingredientes.
- Costos de producción.
- Mano de obra.
- Decoraciones adicionales.
- Descuentos.
- Margen de ganancia.
- Anticipo requerido.
- Vigencia.
- Generación de PDF.
- Envío mediante WhatsApp o correo.
- Historial de versiones.
- Aprobación.
- Rechazo.
- Conversión a pedido.

Estados:

- Borrador.
- Enviada.
- En revisión.
- Aprobada.
- Rechazada.
- Vencida.
- Convertida en pedido.

Evitar generar pedidos duplicados a partir de una misma cotización.

## 8.6. CRM y gestión de clientes

Registrar:

- Nombre.
- Teléfono.
- Correo electrónico.
- Direcciones.
- Fecha de cumpleaños opcional.
- Preferencias.
- Notas internas.
- Historial de pedidos.
- Historial de cotizaciones.
- Historial de comunicación.
- Total de compras.
- Frecuencia de compra.
- Consentimiento para comunicaciones comerciales.

Implementar búsqueda, filtros, detección de posibles duplicados y segmentación de clientes.

## 8.7. Gestión de pagos

Permitir administrar:

- Pagos completos.
- Anticipos.
- Pagos parciales.
- Transferencias.
- Efectivo.
- Comprobantes.
- Saldos pendientes.
- Reembolsos.
- Historial de movimientos.

Estados de pago:

- Pendiente.
- Parcialmente pagado.
- Pagado.
- Reembolsado.
- Cancelado.

Preparar una capa de integración futura con Mercado Pago o Stripe.

No almacenar datos completos de tarjetas bancarias.

No realizar cobros reales sin las credenciales, configuración y autorización correspondientes.

---

# 9. MÓDULO DE INVENTARIO

## 9.1. Gestión de ingredientes

Implementar un CRUD para materias primas, materiales de empaquetado y accesorios.

Ejemplos:

- Harina.
- Azúcar.
- Huevos.
- Mantequilla.
- Chocolate.
- Leche.
- Crema.
- Frutas.
- Fondant.
- Colorantes.
- Decoraciones.
- Cajas.
- Bases.
- Etiquetas.
- Velas.

Cada ingrediente deberá contener:

- Identificador.
- Código interno.
- Nombre.
- Descripción.
- Categoría.
- Imagen.
- Unidad base.
- Presentación de compra.
- Existencias físicas.
- Cantidad reservada.
- Cantidad disponible.
- Stock mínimo.
- Stock máximo.
- Costo promedio.
- Último costo de compra.
- Proveedores asociados.
- Ubicación.
- Estado.
- Lotes y caducidades asociados.

## 9.2. Unidades de medida

Implementar conversiones compatibles entre:

- Kilogramos y gramos.
- Litros y mililitros.
- Docenas y piezas.
- Paquetes y unidades.
- Cajas y unidades.

Permitir equivalencias personalizadas por ingrediente.

No convertir automáticamente entre masa y volumen sin una equivalencia específica validada para el ingrediente.

Ejemplo:

Compra de 5 kg de harina por $125 MXN.

Costo por kilogramo = $25.
Costo por gramo = $0.025.
Costo de 300 gramos = $7.50.

Mantener precisión decimal durante los cálculos y redondear al presentar importes monetarios.

## 9.3. Movimientos de inventario

Implementar un kardex digital con:

- Entradas por compras.
- Salidas por producción.
- Reservas.
- Liberación de reservas.
- Devoluciones.
- Ajustes.
- Mermas.
- Caducidades.
- Correcciones de inventario físico.

Cada movimiento debe registrar:

- Fecha y hora.
- Usuario.
- Ingrediente.
- Lote.
- Tipo de movimiento.
- Cantidad.
- Costo unitario.
- Existencias anteriores.
- Existencias posteriores.
- Motivo.
- Pedido u orden de producción relacionada.

Los movimientos confirmados deberán conservarse en el historial.

Las correcciones se realizarán mediante movimientos compensatorios.

## 9.4. Control de lotes y caducidades

Implementar:

- Número de lote.
- Fecha de recepción.
- Fecha de caducidad.
- Cantidad inicial.
- Cantidad restante.
- Proveedor.
- Costo.
- Ubicación.
- Estado del lote.

Aplicar FEFO, priorizando los lotes que caducan primero.

Bloquear los lotes vencidos o no aptos para consumo.

Generar alertas configurables de próximas caducidades.

## 9.5. Gestión de mermas

Permitir registrar:

- Desperdicios.
- Ingredientes caducados.
- Errores de preparación.
- Derrames.
- Productos dañados.
- Diferencias de inventario.
- Consumos adicionales.

Registrar cantidad, motivo, responsable, fecha y pérdida económica.

## 9.6. Proveedores y compras

Implementar:

- Registro de proveedores.
- Datos de contacto.
- Productos suministrados.
- Historial de compras.
- Comparación de precios.
- Órdenes de compra.
- Recepciones parciales.
- Facturas.
- Comprobantes.
- Variaciones de precios.

Al confirmar una recepción, actualizar inventario y costo promedio ponderado.

Fórmula:

Nuevo costo promedio =
((Existencia anterior × Costo promedio anterior)
+ (Cantidad recibida × Costo de compra))
/ (Existencia anterior + Cantidad recibida)

Mantener los costos históricos de los pedidos anteriores.

## 9.7. Lista inteligente de compras

Generar sugerencias de abastecimiento considerando:

- Inventario disponible.
- Stock mínimo.
- Reservas existentes.
- Producción programada.
- Demanda pendiente sin reservar.
- Compras pendientes de recepción.
- Caducidades.
- Presentaciones comerciales.

Evitar contabilizar dos veces una misma necesidad.

Permitir generar listas diarias, semanales y personalizadas.

Exportar a PDF, CSV y Excel.

---

# 10. RECETAS Y FICHAS TÉCNICAS

Cada producto podrá tener múltiples recetas según tamaño, presentación o variante.

Cada receta deberá incluir:

- Nombre.
- Descripción.
- Producto asociado.
- Variante.
- Rendimiento.
- Número de porciones.
- Ingredientes.
- Cantidades.
- Unidades.
- Tiempo de preparación.
- Tiempo de horneado.
- Tiempo de decoración.
- Instrucciones.
- Merma estimada.
- Empaquetado.
- Costo estimado.
- Versión.
- Estado.

Permitir crear subrecetas reutilizables:

- Bizcochos.
- Ganaches.
- Rellenos.
- Betunes.
- Cremas.
- Coberturas.
- Jarabes.

Las subrecetas deberán poder utilizarse en diferentes productos.

Implementar cálculo recursivo de ingredientes, evitando referencias circulares y duplicidad de costos.

Permitir recalcular cantidades según el rendimiento requerido.

Respetar excepciones de escalado configuradas.

Conservar versiones históricas para evitar que una modificación afecte los pedidos previamente confirmados.

---

# 11. CALCULADORA DE COSTOS DE PRODUCCIÓN

Desarrollar una calculadora automática conectada con inventario, recetas y productos.

Considerar:

- Ingredientes.
- Subrecetas.
- Rellenos.
- Coberturas.
- Decoraciones.
- Empaquetado.
- Mano de obra.
- Electricidad.
- Gas.
- Mermas.
- Gastos indirectos.
- Personalizaciones.

Permitir configurar:

- Costo por hora de trabajo.
- Costo por tiempo de utilización del horno.
- Costos de servicios.
- Criterios de distribución de gastos indirectos.
- Porcentaje de merma.
- Margen objetivo.

Implementar las siguientes fórmulas:

Costo de ingrediente =
Cantidad utilizada × Costo unitario

Costo de mano de obra =
Horas trabajadas × Costo por hora

Costo total =
Ingredientes + Empaquetado + Mano de obra
+ Servicios + Mermas + Gastos indirectos
+ Personalizaciones

Utilidad estimada =
Precio de venta - Costo total

Margen sobre ventas =
(Utilidad estimada / Precio de venta) × 100

Recargo sobre costo =
(Utilidad estimada / Costo total) × 100

Precio de venta sugerido =
Costo total / (1 - Margen objetivo decimal)

Costo por porción =
Costo total / Número de porciones

Validar denominadores, porcentajes y cantidades.

Evitar contabilizar una misma merma o gasto dos veces.

Mostrar:

- Desglose detallado.
- Costo total.
- Costo por porción.
- Precio de venta actual.
- Precio sugerido.
- Utilidad estimada.
- Margen de ganancia.
- Comparativa histórica.
- Gráfica de distribución de costos.

Diferenciar costos estimados de costos reales.

No modificar automáticamente los precios públicos cuando cambien los costos de los ingredientes.

Solicitar aprobación administrativa para publicar nuevos precios.

## 11.1. Simulador de rentabilidad

Crear una herramienta interactiva para simular:

- Cambios de precio de ingredientes.
- Cambios de cantidades.
- Diferentes tamaños.
- Diferentes rendimientos.
- Variaciones de mano de obra.
- Nuevos costos de empaquetado.
- Cambios de margen.
- Modificaciones del precio de venta.

Actualizar los resultados en tiempo real.

Permitir comparar escenario actual contra escenario simulado.

No persistir cambios hasta que el administrador lo confirme.

---

# 12. PRODUCCIÓN Y CALENDARIO

## 12.1. Calendario

Implementar vistas:

- Diaria.
- Semanal.
- Mensual.
- Agenda.

Mostrar:

- Pedidos programados.
- Fechas de elaboración.
- Horarios de entrega.
- Responsables.
- Prioridades.
- Capacidad de producción.
- Días bloqueados.
- Pedidos urgentes.
- Entregas próximas.

Permitir reprogramar mediante arrastrar y soltar con validación del servidor.

## 12.2. Órdenes de producción

Generar órdenes a partir de pedidos confirmados.

Cada orden deberá incluir:

- Pedido relacionado.
- Receta y versión.
- Ingredientes necesarios.
- Cantidades previstas.
- Cantidades reales.
- Responsable.
- Fecha de inicio.
- Fecha de finalización.
- Instrucciones.
- Estado.
- Costos estimados.
- Costos reales.

Permitir imprimir fichas de producción.

## 12.3. Integración automática con inventario

Implementar el siguiente flujo:

PEDIDO RECIBIDO
- Consultar disponibilidad.
- Estimar necesidades.

COTIZACIÓN
- Calcular costos.
- Estimar materiales.
- Calcular precio sugerido.

PEDIDO CONFIRMADO
- Validar capacidad de producción.
- Validar ingredientes.
- Reservar materiales.
- Crear orden de producción.

EN PREPARACIÓN
- Registrar consumo efectivo.
- Descontar existencias físicas.
- Liberar la parte correspondiente de la reserva.

LISTO PARA ENTREGA
- Registrar consumos adicionales.
- Ajustar diferencias.
- Registrar mermas.
- Consolidar costos.

ENTREGADO
- Finalizar la orden.
- Consolidar rentabilidad.

CANCELADO
- Liberar materiales reservados que no hayan sido consumidos.
- Conservar los consumos reales.
- Registrar desperdicios cuando corresponda.

Fórmula:

Stock disponible =
Stock físico utilizable - Stock reservado

Utilizar transacciones, control de concurrencia e idempotencia.

Evitar:

- Inventario negativo.
- Reservas duplicadas.
- Consumos duplicados.
- Sobreventa de ingredientes.
- Confirmación simultánea de pedidos que excedan la capacidad disponible.

Cuando falten ingredientes, generar una alerta y una propuesta de compra.

---

# 13. CENTRO DE COMUNICACIÓN

Implementar una bandeja centralizada de conversaciones.

Canales contemplados:

- WhatsApp Business Cloud API.
- Correo electrónico.
- Formularios de contacto.
- Mensajes internos asociados a pedidos.

La interfaz deberá incluir:

- Lista de conversaciones.
- Buscador.
- Filtros.
- Conversaciones pendientes.
- Conversaciones asignadas.
- Historial de mensajes.
- Archivos adjuntos.
- Información del cliente.
- Pedidos relacionados.
- Cotizaciones relacionadas.
- Respuestas rápidas.
- Plantillas.
- Notas internas.

Permitir:

- Responder mensajes.
- Asignar conversaciones.
- Marcar conversaciones como resueltas.
- Crear pedidos desde una conversación.
- Crear cotizaciones desde una conversación.
- Consultar el historial del cliente.

Distinguir entre mensajes internos y mensajes enviados al cliente.

Implementar adaptadores independientes para cada proveedor.

Si las integraciones no están configuradas, mostrar su estado real y permitir trabajar con datos de demostración identificados.

Nunca simular el envío exitoso de mensajes reales.

---

# 14. AUTOMATIZACIONES

Implementar un sistema basado en eventos.

Eventos iniciales:

- Nueva solicitud de pedido.
- Nueva solicitud de cotización.
- Cotización enviada.
- Cotización aprobada.
- Pedido confirmado.
- Anticipo registrado.
- Pago pendiente.
- Pedido en preparación.
- Pedido listo.
- Pedido enviado.
- Pedido entregado.
- Pedido cancelado.
- Inventario bajo.
- Ingrediente agotado.
- Caducidad próxima.
- Nueva compra recibida.

Permitir configurar:

- Evento desencadenante.
- Condiciones.
- Canal.
- Destinatario.
- Plantilla.
- Tiempo de espera.
- Estado activo o inactivo.

Implementar:

- Cola de trabajos.
- Reintentos controlados.
- Prevención de duplicados.
- Registro de resultados.
- Registro de errores.
- Reprocesamiento autorizado.
- Historial de ejecuciones.

Respetar el consentimiento del cliente y las restricciones de cada proveedor.

Las automatizaciones externas deberán permanecer desactivadas hasta completar su configuración.

Dejar preparada la arquitectura para integrar n8n mediante webhooks autenticados.

---

# 15. REPORTES Y ESTADÍSTICAS

Implementar reportes de:

VENTAS
- Ventas por periodo.
- Ingresos cobrados.
- Ticket promedio.
- Productos más vendidos.
- Ventas por categoría.
- Ventas por canal.
- Cancelaciones.
- Anticipos.
- Saldos pendientes.

RENTABILIDAD
- Costo por producto.
- Utilidad por producto.
- Margen de ganancia.
- Costos estimados contra reales.
- Evolución de costos.
- Productos menos rentables.

INVENTARIO
- Valor de existencias.
- Consumo de ingredientes.
- Rotación de inventario.
- Ingredientes agotados.
- Caducidades.
- Historial de compras.
- Pérdidas por mermas.

PRODUCCIÓN
- Pedidos elaborados.
- Tiempo promedio de preparación.
- Cumplimiento de entregas.
- Capacidad utilizada.
- Carga de trabajo.

CLIENTES
- Clientes nuevos.
- Clientes recurrentes.
- Frecuencia de compra.
- Conversión de cotizaciones.
- Canales de contacto.

Permitir filtros dinámicos, gráficas interactivas y exportaciones a PDF, CSV y Excel.

Definir claramente el método de cálculo de cada indicador.

---

# 16. ROLES Y PERMISOS

Implementar control de acceso basado en roles y permisos (RBAC).

ADMINISTRADOR
- Acceso completo.
- Usuarios.
- Configuración.
- Costos.
- Reportes.
- Integraciones.
- Auditoría.

GERENCIA
- Indicadores.
- Reportes.
- Productos.
- Inventarios.
- Precios.
- Producción.
- Compras.

ATENCIÓN AL CLIENTE
- Clientes.
- Pedidos.
- Cotizaciones.
- Conversaciones.
- Seguimiento.

PRODUCCIÓN
- Órdenes de producción.
- Recetas.
- Ingredientes necesarios.
- Consumos.
- Mermas.
- Calendario.

ALMACÉN
- Inventario.
- Proveedores.
- Compras.
- Recepciones.
- Lotes.
- Ajustes autorizados.

REPARTO
- Pedidos asignados.
- Datos necesarios para entrega.
- Actualización de estados permitidos.

Permitir configurar permisos granulares para:

- Consultar.
- Crear.
- Modificar.
- Desactivar.
- Aprobar.
- Exportar.
- Consultar costos.
- Consultar utilidades.
- Ajustar inventario.

Aplicar autorización en el backend para cada recurso y acción.

Utilizar el principio de mínimo privilegio.

---

# 17. BASE DE DATOS

Diseñar un modelo relacional normalizado que contemple como mínimo las siguientes entidades.

SEGURIDAD

- users
- roles
- permissions
- user_roles
- role_permissions
- sessions
- audit_logs

CATÁLOGO

- products
- product_categories
- product_variants
- product_images
- product_options
- product_allergens
- price_history

CLIENTES

- customers
- customer_addresses
- customer_preferences
- customer_notes
- customer_consents

PEDIDOS

- orders
- order_items
- order_customizations
- order_attachments
- order_status_history
- deliveries

COTIZACIONES

- quotations
- quotation_items
- quotation_versions
- quotation_status_history

PAGOS

- payments
- payment_methods
- payment_transactions
- refunds

INVENTARIO

- ingredients
- ingredient_categories
- measurement_units
- unit_conversions
- inventory_lots
- inventory_movements
- inventory_reservations
- waste_records

RECETAS

- recipes
- recipe_versions
- recipe_ingredients
- recipe_components

PROVEEDORES

- suppliers
- supplier_ingredients
- purchase_orders
- purchase_items
- purchase_receipts
- purchase_receipt_items

PRODUCCIÓN

- production_orders
- production_consumptions
- production_costs
- production_schedules
- production_capacity
- cost_settings

COMUNICACIÓN

- conversations
- messages
- message_attachments
- message_templates
- notifications

AUTOMATIZACIONES

- automation_rules
- automation_executions
- webhook_events

CONFIGURACIÓN

- business_settings
- business_hours
- blocked_dates
- delivery_zones
- integrations
- media_files

Definir:

- Llaves primarias.
- Llaves foráneas.
- Restricciones.
- Índices.
- Relaciones.
- Reglas de eliminación.
- Campos de auditoría.
- Fechas de creación y actualización.
- Desactivación lógica cuando corresponda.
- Identificadores únicos.
- Restricciones de idempotencia.

Utilizar Decimal para importes, costos y cantidades fraccionarias.

Conservar snapshots históricos de precios, recetas y costos asociados a pedidos.

Generar el diagrama entidad-relación antes de finalizar la implementación de la base de datos.

---

# 18. SEGURIDAD

Implementar seguridad desde el inicio del desarrollo.

- Autenticación segura.
- Hash de contraseñas mediante Argon2id o alternativa robusta compatible.
- Cookies HttpOnly.
- Cookies Secure en producción.
- Configuración adecuada de SameSite.
- Protección CSRF.
- Protección XSS.
- Consultas parametrizadas.
- Control de acceso por recurso.
- Rate limiting.
- Validación del lado del servidor.
- Content Security Policy.
- Encabezados de seguridad.
- Gestión de secretos mediante variables de entorno.
- Protección de rutas administrativas.
- Registro de accesos.
- Registro de acciones sensibles.
- Manejo centralizado de errores.
- Validación de webhooks.
- Prevención de procesamiento duplicado.
- Recuperación segura de contraseñas.
- Expiración y revocación de sesiones.

Para archivos adjuntos:

- Validar extensiones permitidas.
- Validar tipo MIME.
- Validar contenido real.
- Limitar tamaño.
- Generar nombres únicos.
- Evitar ejecución de archivos.
- Almacenar documentos privados con acceso restringido.
- Utilizar enlaces temporales para recursos privados.

Nunca incluir credenciales reales dentro del código.

Nunca exponer información sensible en respuestas de error o registros.

Los datos públicos y privados deberán estar claramente separados.

---

# 19. CONFIGURACIÓN GENERAL

Crear un módulo que permita administrar:

- Nombre comercial.
- Logotipo.
- Información de contacto.
- Dirección.
- Redes sociales.
- Horarios.
- Días laborales.
- Fechas bloqueadas.
- Capacidad de producción.
- Anticipación mínima.
- Métodos de entrega.
- Costos de envío.
- Zonas de cobertura.
- Métodos de pago.
- Porcentaje de anticipo.
- Moneda.
- Zona horaria.
- Parámetros de costos.
- Márgenes objetivo.
- Plantillas de mensajes.
- Integraciones.
- Automatizaciones.
- Usuarios.
- Permisos.

No hardcodear reglas comerciales que deban ser configurables.

---

# 20. SEO, RENDIMIENTO Y ACCESIBILIDAD

Implementar:

- Metadata dinámica.
- Sitemap.
- Robots.txt.
- Open Graph.
- URLs amigables.
- Datos estructurados cuando correspondan.
- Optimización de imágenes.
- Lazy loading.
- Compresión.
- Carga eficiente de fuentes.
- Estrategias de caché.
- Invalidación de caché al actualizar productos.
- Componentes de servidor cuando sean apropiados.
- Navegación mediante teclado.
- Etiquetas semánticas.
- Textos alternativos.
- Estados de foco visibles.
- Contraste adecuado.
- Compatibilidad con lectores de pantalla.

Evitar indexar el panel administrativo y páginas privadas.

Verificar la experiencia en resoluciones móviles, tabletas, laptops y monitores de escritorio.

---

# 21. DATOS DE DEMOSTRACIÓN

Crear un seed reproducible para desarrollo local.

Incluir como mínimo:

- 15 productos.
- 6 categorías.
- 30 ingredientes.
- 10 recetas.
- 5 subrecetas.
- 5 proveedores.
- 20 clientes ficticios.
- 30 pedidos en diferentes estados.
- 10 cotizaciones.
- Movimientos de inventario.
- Lotes con diferentes caducidades.
- Registros de compras.
- Conversaciones de demostración.
- Datos para gráficas.
- Usuarios de prueba por rol.

Los datos deberán ser coherentes y estar relacionados entre sí.

No utilizar información personal real.

Separar claramente los datos de demostración del entorno de producción.

No depender permanentemente de datos hardcodeados ni de archivos JSON para la persistencia definitiva.

---

# 22. PRUEBAS Y CRITERIOS DE ACEPTACIÓN

Implementar pruebas unitarias, de integración y de extremo a extremo.

Verificar como mínimo los siguientes escenarios:

1. Crear un producto desde administración y visualizarlo en el catálogo.
2. Modificar el precio de un ingrediente y recalcular los costos estimados.
3. Crear una receta con subrecetas.
4. Crear un pedido desde la tienda.
5. Visualizarlo en el panel administrativo.
6. Generar una cotización.
7. Convertir una cotización aprobada en pedido.
8. Reservar ingredientes.
9. Evitar reservas duplicadas.
10. Registrar consumos reales.
11. Cancelar un pedido y liberar sus reservas.
12. Registrar una compra y actualizar el costo promedio.
13. Bloquear ingredientes caducados.
14. Registrar mermas.
15. Calcular correctamente el margen de ganancia.
16. Registrar pagos parciales.
17. Validar saldos pendientes.
18. Impedir pedidos que excedan la capacidad de producción.
19. Validar permisos de cada rol.
20. Impedir accesos no autorizados.
21. Verificar que los pedidos históricos conserven sus precios.
22. Verificar que los procesos concurrentes no generen sobreventa.
23. Verificar que las automatizaciones no dupliquen mensajes.
24. Verificar el funcionamiento responsive.
25. Verificar el manejo de servicios externos no configurados.

Ejecutar:

- Linter.
- Comprobación de tipos.
- Pruebas unitarias.
- Pruebas de integración.
- Pruebas E2E.
- Build de producción.
- Revisión de dependencias.

Corregir los errores detectados antes de considerar completada una fase.

No afirmar que una prueba fue exitosa si no se ejecutó.

---

# 23. DOCKER Y DESPLIEGUE

Preparar el proyecto para ejecutarse mediante Docker Compose.

Contemplar los siguientes servicios:

- Aplicación Next.js.
- PostgreSQL.
- Redis cuando sea necesario.
- Worker para tareas asíncronas.
- Almacenamiento compatible con S3 para desarrollo local.
- Servidor SMTP de pruebas para desarrollo.

Implementar:

- Dockerfile multi-stage.
- Usuario sin privilegios.
- Healthchecks.
- Volúmenes persistentes.
- Redes internas.
- Variables de entorno.
- Límites de recursos configurables.
- Rotación de logs.
- Separación entre desarrollo y producción.
- Configuración de respaldos.
- Procedimiento de restauración.
- Migraciones controladas.

Entregar:

- Dockerfile.
- compose.yaml.
- .dockerignore.
- .env.example.
- README.md.
- Guía de instalación.
- Guía de despliegue.
- Guía de respaldo y recuperación.

El entorno local deberá poder utilizarse desde Windows 11 con PowerShell y Docker Desktop.

No ejecutar despliegues públicos ni operaciones destructivas en producción sin autorización.

---

# 24. DOCUMENTACIÓN Y CONTEXTO DEL PROYECTO

Mantener actualizados los siguientes documentos:

docs/ARCHITECTURE.md
docs/DATABASE.md
docs/DESIGN_SYSTEM.md
docs/BUSINESS_RULES.md
docs/API.md
docs/SECURITY.md
docs/INTEGRATIONS.md
docs/DEPLOYMENT.md
docs/TESTING.md
docs/ROADMAP.md
docs/PROGRESS.md
docs/DECISIONS.md

Crear también un archivo AGENTS.md en la raíz del proyecto con:

- Contexto general.
- Arquitectura.
- Convenciones.
- Comandos disponibles.
- Reglas de negocio fundamentales.
- Restricciones de diseño.
- Restricción de consultas a Figma.
- Estado actual del desarrollo.
- Instrucciones para continuar el trabajo en sesiones posteriores.

Antes de continuar una sesión, consulta la documentación local existente para evitar repetir análisis y consumir contexto innecesariamente.

---

# 25. PLAN DE DESARROLLO POR FASES

Trabaja de manera incremental y conserva el progreso entre fases.

## FASE 0 — Análisis y planificación

- Revisar el repositorio existente.
- Realizar la única consulta permitida a Figma si aún no se ha realizado.
- Documentar el sistema de diseño.
- Definir arquitectura.
- Diseñar modelo entidad-relación.
- Definir reglas de negocio.
- Crear roadmap.
- Documentar decisiones.

## FASE 1 — Fundamentos

- Inicializar proyecto.
- Configurar TypeScript.
- Configurar Tailwind CSS.
- Configurar componentes.
- Configurar PostgreSQL.
- Configurar Prisma.
- Configurar Docker.
- Configurar autenticación.
- Crear migraciones iniciales.
- Crear datos de demostración.

## FASE 2 — Portal público

- Landing page.
- Navbar.
- Hero.
- Catálogo.
- Detalle de producto.
- Galería.
- Formularios.
- Carrito.
- Configurador de pasteles.
- Diseño responsive.
- Animaciones.

## FASE 3 — Administración

- Layout administrativo.
- Sidebar.
- Dashboard.
- Autenticación y permisos.
- Gestión de productos.
- Categorías.
- Variantes.
- Gestión de imágenes.
- Configuración.

## FASE 4 — Pedidos y clientes

- Gestión de pedidos.
- Kanban.
- CRM.
- Cotizaciones.
- Pagos.
- Anticipos.
- Seguimiento público.
- Generación de PDF.

## FASE 5 — Inventario

- Ingredientes.
- Unidades de medida.
- Conversiones.
- Proveedores.
- Compras.
- Lotes.
- Caducidades.
- Kardex.
- Mermas.
- Lista de compras.

## FASE 6 — Recetas y costos

- Recetas.
- Subrecetas.
- Fichas técnicas.
- Versionado.
- Calculadora de costos.
- Simulador de rentabilidad.
- Precios sugeridos.
- Costos históricos.

## FASE 7 — Producción

- Calendario.
- Capacidad de producción.
- Órdenes de producción.
- Reservas.
- Consumo de ingredientes.
- Integración automática con pedidos.
- Costos reales.

## FASE 8 — Comunicación

- Centro de conversaciones.
- Plantillas.
- Correos.
- WhatsApp Business.
- Notificaciones.
- Webhooks.
- Automatizaciones.
- Procesamiento asíncrono.

## FASE 9 — Reportes

- Indicadores reales.
- Gráficas.
- Reportes de ventas.
- Rentabilidad.
- Inventario.
- Producción.
- Exportaciones.

## FASE 10 — Validación y despliegue

- Pruebas integrales.
- Revisión de seguridad.
- Optimización de rendimiento.
- Accesibilidad.
- Revisión responsive.
- Build de producción.
- Validación de contenedores.
- Documentación final.
- Preparación del paquete de despliegue.

---

# 26. REGLAS DE EJECUCIÓN PARA EL AGENTE

1. Analiza el proyecto existente antes de modificar archivos.

2. Respeta el trabajo previamente realizado.

3. No reemplaces componentes funcionales sin una justificación técnica.

4. No realices consultas adicionales a Figma.

5. Trabaja directamente sobre el repositorio disponible.

6. Implementa código completo, funcional y mantenible.

7. Evita pseudocódigo e implementaciones vacías.

8. No dejes botones decorativos que aparenten funcionalidades inexistentes.

9. No utilices datos simulados para ocultar funcionalidades incompletas.

10. No inventes resultados de pruebas ni integraciones exitosas.

11. No expongas credenciales.

12. No utilices tipos any indiscriminadamente.

13. No implementes lógica de autorización únicamente en el frontend.

14. No dupliques componentes, consultas o reglas de negocio.

15. Mantén los componentes pequeños y reutilizables.

16. Utiliza nombres descriptivos y consistentes.

17. Mantén el código limpio y evita líneas en blanco innecesarias.

18. No instales dependencias sin evaluar su utilidad.

19. Cuando una integración requiera credenciales externas, prepara su implementación y continúa con las demás tareas independientes.

20. No ejecutes operaciones destructivas, envíos reales de mensajes, cobros o publicaciones sin autorización.

21. Documenta las decisiones técnicas relevantes.

22. Continúa de manera autónoma entre fases cuando las dependencias estén resueltas.

23. Si una decisión comercial no está definida, utiliza una configuración editable y documenta la suposición.

24. Si el contexto disponible está por agotarse, actualiza docs/PROGRESS.md antes de detenerte.

25. Conserva la identidad visual durante todo el desarrollo.

26. No sacrifiques la calidad visual del portal público por la complejidad del backend.

27. No sacrifiques la usabilidad del panel administrativo por efectos estéticos.

28. Prioriza la integridad de los datos, la seguridad y la trazabilidad.

29. Antes de considerar terminada una funcionalidad, verifica su persistencia y su integración con los módulos relacionados.

30. Entrega una solución que pueda mantenerse y ampliarse posteriormente.

---

# 27. FORMATO DE SEGUIMIENTO DEL DESARROLLO

Al finalizar cada fase, actualiza la documentación y proporciona un resumen que incluya:

- Fase completada.
- Funcionalidades implementadas.
- Archivos creados.
- Archivos modificados.
- Migraciones realizadas.
- Dependencias agregadas.
- Pruebas ejecutadas.
- Resultados obtenidos.
- Problemas encontrados.
- Correcciones realizadas.
- Funcionalidades pendientes.
- Decisiones tomadas.
- Variables de entorno necesarias.
- Comandos para ejecutar y comprobar los cambios.
- Siguiente fase.

Mantén una lista de progreso mediante casillas de verificación.

Distingue claramente entre:

- Implementado y probado.
- Implementado pendiente de validación.
- Pendiente de credenciales.
- Pendiente de desarrollo.
- Bloqueado por una dependencia externa.

---

# 28. RESULTADO FINAL ESPERADO

El resultado deberá ser una plataforma profesional, funcional, segura, escalable y visualmente sobresaliente.

Atelier Lumière deberá integrar en un mismo sistema:

- Tienda en línea.
- Catálogo administrable.
- Configurador de pasteles.
- Gestión de pedidos.
- Cotizaciones.
- CRM.
- Gestión de pagos.
- Inventario.
- Recetas.
- Calculadora de costos.
- Simulador de rentabilidad.
- Gestión de proveedores.
- Control de compras.
- Calendario de producción.
- Control de mermas.
- Comunicación con clientes.
- Automatizaciones.
- Reportes.
- Administración de usuarios.
- Seguridad.
- Auditoría.

El flujo completo deberá permitir que un cliente solicite un pastel, reciba una cotización, confirme su pedido, se programen los trabajos de producción, se reserven los ingredientes, se registren los consumos, se gestionen los pagos, se comunique el avance y finalmente se determine la rentabilidad real del pedido.

COMIENZA CON LA FASE 0.

Analiza el entorno existente, establece la arquitectura y documenta el plan de implementación.

Después continúa con la implementación progresiva de las fases, verificando cada una antes de avanzar.

No te limites a responder con una propuesta o explicación teórica.

Construye el proyecto.