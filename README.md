# Atelier Lumière

Plataforma integral para una pastelería artesanal: tienda en línea, configurador de pasteles, pedidos, cotizaciones, CRM, pagos, inventario, recetas, costos, producción, comunicación y reportes.

**Estado:** fases 0 y 1 completas (fundamentos). Ver [`docs/PROGRESS.md`](docs/PROGRESS.md).

## Inicio rápido (Windows 11 + PowerShell + Docker Desktop)

```powershell
Copy-Item .env.example .env     # completa contraseñas, APP_SECRET y SEED_DEMO_PASSWORD
npm install
docker compose up -d
npm run db:migrate
npm run db:seed
npm run dev                     # http://localhost:3000 · panel en /admin
```

## Documentación

| Documento | Contenido |
|---|---|
| [AGENTS.md](AGENTS.md) | Guía rápida para continuar el desarrollo |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Capas, estructura y stack |
| [docs/DATABASE.md](docs/DATABASE.md) | Modelo, diagrama ER, restricciones y seed |
| [docs/BUSINESS_RULES.md](docs/BUSINESS_RULES.md) | Reglas de negocio y fórmulas |
| [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md) | Tokens, tipografía y componentes |
| [docs/SECURITY.md](docs/SECURITY.md) | Controles de seguridad |
| [docs/API.md](docs/API.md) | Endpoints y formato de respuesta |
| [docs/INTEGRATIONS.md](docs/INTEGRATIONS.md) | Servicios externos y su estado |
| [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) | Instalación, despliegue, respaldo y recuperación |
| [docs/TESTING.md](docs/TESTING.md) | Pruebas y últimos resultados |
| [docs/ROADMAP.md](docs/ROADMAP.md) · [docs/PROGRESS.md](docs/PROGRESS.md) | Plan y avance |
| [docs/DECISIONS.md](docs/DECISIONS.md) | Decisiones técnicas y suposiciones |
