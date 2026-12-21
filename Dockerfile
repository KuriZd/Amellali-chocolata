# syntax=docker/dockerfile:1.7

ARG NODE_VERSION=22-alpine

FROM node:${NODE_VERSION} AS base
RUN apk add --no-cache libc6-compat
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

# Instalación de dependencias y generación de Prisma.
FROM base AS deps
COPY package.json package-lock.json prisma.config.ts ./
COPY prisma ./prisma
RUN --mount=type=cache,target=/root/.npm \
    DATABASE_URL="postgresql://build:build@127.0.0.1:5432/build?schema=public" \
    npm ci

# Compilación de Next.js.
FROM deps AS builder
COPY . .
RUN mkdir -p public \
    && DATABASE_URL="postgresql://build:build@127.0.0.1:5432/build?schema=public" \
       npx prisma generate \
    && DATABASE_URL="postgresql://build:build@127.0.0.1:5432/build?schema=public" \
       APP_URL="http://localhost:3000" \
       npm run build \
    && rm -f .next/standalone/.env .next/standalone/.env.production

# Ejecución controlada de migraciones.
FROM deps AS migrator
CMD ["npx", "prisma", "migrate", "deploy"]

# Imagen final de ejecución.
FROM base AS runner
ENV NODE_ENV=production
RUN addgroup -S -g 1001 nodejs \
    && adduser -S -u 1001 -G nodejs nextjs
COPY --from=builder --chown=nextjs:nodejs /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
USER nextjs
EXPOSE 3000
ENV PORT=3000 HOSTNAME=0.0.0.0
CMD ["node", "server.js"]