# Instalación, despliegue, respaldo y recuperación

## 1. Instalación local (Windows 11 + PowerShell + Docker Desktop)

Requisitos: Node.js ≥ 22.12, Docker Desktop en ejecución.

```powershell
Copy-Item .env.example .env          # completar contraseñas y secretos
npm install                          # genera también el cliente Prisma
docker compose up -d                 # postgres, redis, minio, mailpit
npm run db:migrate                   # aplica migraciones
npm run db:seed                      # datos de demostración (requiere SEED_DEMO_PASSWORD)
npm run dev                          # http://localhost:3000
```

Notas de Windows:

- Si el puerto de PostgreSQL falla con "access permissions", Hyper-V lo reservó. Consulta `netsh interface ipv4 show excludedportrange protocol=tcp` y usa otro en `POSTGRES_PORT` (el `.env` local usa `55432`), actualizando `DATABASE_URL` y `DATABASE_URL_TEST`.
- `docker/postgres/init/01-test-db.sql` crea `atelier_test` solo al inicializar un volumen nuevo. Con un volumen existente: `docker exec atelier-lumiere-postgres-1 psql -U atelier -d atelier -c "CREATE DATABASE atelier_test"`.

Servicios locales: Mailpit `http://localhost:8025`, consola MinIO `http://localhost:9001`.

## 2. Aplicación en contenedor

```powershell
docker compose --profile app up -d --build
```

- `migrate` ejecuta `prisma migrate deploy` una vez y termina; `app` espera a que concluya.
- `app`: imagen multi-stage (`Dockerfile`, etapa `runner`), salida `standalone`, usuario sin privilegios `nextjs` (uid 1001), healthcheck sobre `/api/health`.
- Límites de memoria configurables: `APP_MEMORY_LIMIT`, `POSTGRES_MEMORY_LIMIT`.
- Registros con rotación (`json-file`, 10 MB × 3).
- Los puertos se publican solo en `127.0.0.1`.

## 3. Producción (Linux)

1. Servidor con Docker Engine y Compose v2; proxy inverso con TLS (Caddy o Nginx) hacia `127.0.0.1:3000`, que establezca `X-Forwarded-For`.
2. `.env` con `APP_ENV=production`, `APP_URL=https://dominio`, secretos fuertes y credenciales reales solo de las integraciones habilitadas.
3. `docker compose --profile app up -d --build`. No ejecutar `db:seed` (se niega con `APP_ENV=production`).
4. Verificar `curl -fsS https://dominio/api/health`.

Pendiente para fase 10: `compose.prod.yaml` sin MinIO/Mailpit, servicio `worker`, y la decisión sobre PostgreSQL gestionado.

No se realizan despliegues públicos sin autorización expresa.

## 4. Respaldo

Formato personalizado de `pg_dump` (comprimido, restaurable selectivamente):

```powershell
New-Item -ItemType Directory -Force backups | Out-Null
$stamp = Get-Date -Format "yyyyMMdd-HHmm"
docker exec atelier-lumiere-postgres-1 pg_dump -U atelier -d atelier -Fc -f /tmp/atelier.dump
docker cp atelier-lumiere-postgres-1:/tmp/atelier.dump "backups/atelier-$stamp.dump"
```

Recomendaciones: respaldo diario con retención de 14 días y una copia fuera del servidor. Los respaldos contienen datos personales: almacenarlos cifrados. Los volúmenes `minio-data` (archivos) se respaldan aparte.

## 5. Recuperación

Restaurar primero en una base vacía distinta y validar antes de sustituir la productiva:

```powershell
docker cp backups/atelier-AAAAMMDD-HHMM.dump atelier-lumiere-postgres-1:/tmp/restore.dump
docker exec atelier-lumiere-postgres-1 createdb -U atelier atelier_restore
docker exec atelier-lumiere-postgres-1 pg_restore -U atelier -d atelier_restore --no-owner /tmp/restore.dump
docker exec atelier-lumiere-postgres-1 psql -U atelier -d atelier_restore -c "SELECT count(*) FROM orders"
```

Para sustituir la base activa: detener `app`, renombrar bases (`ALTER DATABASE … RENAME TO …`) y volver a iniciar. Esta operación es destructiva y requiere autorización.
