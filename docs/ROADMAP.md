# Roadmap

Fases de MASTER_PROMPT §25. El detalle del avance está en `docs/PROGRESS.md`.

| Fase | Alcance | Estado |
|---|---|---|
| 0 | Análisis, diseño, arquitectura, ER, reglas, decisiones | ✅ Completa (Figma fallido, ver D-001) |
| 1 | Proyecto, TS, Tailwind, PostgreSQL, Prisma, Docker, autenticación, migraciones, seed | ✅ Completa |
| 2 | Portal público: landing, navbar, hero, catálogo, detalle, galería, carrito, configurador, responsive, animaciones | ✅ Completa |
| 3 | Admin: layout, sidebar, dashboard, permisos, productos, categorías, variantes, imágenes, configuración | ⏭ Siguiente |
| 4 | Pedidos (tabla, Kanban, detalle), CRM, cotizaciones, pagos, anticipos, seguimiento público, PDF | Pendiente |
| 5 | Inventario: ingredientes, unidades, proveedores, compras, lotes, kardex, mermas, lista de compras | Pendiente |
| 6 | Recetas, subrecetas, versionado, calculadora de costos, simulador, precios sugeridos | Pendiente |
| 7 | Producción: calendario, capacidad, órdenes, reservas, consumos, integración con pedidos | Pendiente |
| 8 | Comunicación, plantillas, correo, WhatsApp, notificaciones, webhooks, automatizaciones, worker | Pendiente |
| 9 | Reportes, gráficas y exportaciones | Pendiente |
| 10 | Validación integral, seguridad, rendimiento, accesibilidad, contenedores, documentación final | Pendiente |

## Orden de dependencias relevante

- La fase 2 necesita servicios de lectura de catálogo y el servicio de creación de pedidos (validación de precios en servidor, folio, token de seguimiento, capacidad).
- Las fases 5–7 reutilizan las reglas ya implementadas en `src/lib/domain` (unidades, costos) y deben replicar en servicios transaccionales el comportamiento del simulador del seed (`prisma/seed/ledger.ts`): FEFO, kardex encadenado e idempotencia.
