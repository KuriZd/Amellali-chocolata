import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../../src/generated/prisma/client";
import { seedCatalog } from "./catalog";
import { todayAnchor } from "./dates";
import { simulateInventory } from "./inventory-sim";
import { planOrders } from "./orders-plan";
import { seedReference } from "./reference";
import { createRng } from "./rng";
import { seedSales } from "./sales";
import { writeInventory } from "./write-inventory";

const SEED = 20261221;

function assertSafeEnvironment(databaseUrl: string): void {
  if (process.env.APP_ENV === "production" || process.env.NODE_ENV === "production") {
    throw new Error("El seed de demostración no puede ejecutarse en producción.");
  }
  const host = new URL(databaseUrl).hostname;
  if (!["localhost", "127.0.0.1", "postgres"].includes(host) && process.env.SEED_ALLOW_REMOTE !== "true") {
    throw new Error(`El seed solo se ejecuta contra bases locales (host actual: ${host}). Usa SEED_ALLOW_REMOTE=true bajo tu responsabilidad.`);
  }
}

/** Vacía todas las tablas de la aplicación (no la de migraciones) para que el seed sea reproducible. */
async function truncateAll(db: PrismaClient): Promise<void> {
  const tables = await db.$queryRaw<{ tablename: string }[]>`SELECT tablename FROM pg_tables WHERE schemaname = 'public' AND tablename <> '_prisma_migrations'`;
  if (tables.length === 0) return;
  const list = tables.map((t) => `"public"."${t.tablename.replaceAll('"', '""')}"`).join(", ");
  await db.$executeRawUnsafe(`TRUNCATE TABLE ${list} RESTART IDENTITY CASCADE`);
}

async function main(): Promise<void> {
  const databaseUrl = process.env.DATABASE_URL;
  const demoPassword = process.env.SEED_DEMO_PASSWORD;
  if (!databaseUrl) throw new Error("DATABASE_URL es obligatoria");
  if (!demoPassword || demoPassword.length < 12) throw new Error("Define SEED_DEMO_PASSWORD (mínimo 12 caracteres) en .env");
  assertSafeEnvironment(databaseUrl);

  const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: databaseUrl }) });
  try {
    const now = new Date();
    const today = todayAnchor(now);
    const rng = createRng(SEED);
    await truncateAll(db);
    const ref = await seedReference(db, demoPassword, today);
    const catalog = await seedCatalog(db, ref, today);
    const customerCount = 20;
    const orders = planOrders(rng, catalog, today, now, customerCount);
    const sim = simulateInventory(rng, catalog, orders, today, now, { warehouse: ref.userIdByRole.warehouse!, production: ref.userIdByRole.production! });
    const customerIds = await seedSales(db, rng, ref, catalog, orders, sim, today, now);
    await writeInventory(db, sim, catalog, ref);
    const counts = {
      productos: await db.product.count(),
      categorias: await db.productCategory.count(),
      ingredientes: await db.ingredient.count(),
      recetas: await db.recipe.count({ where: { kind: "PRODUCT" } }),
      subrecetas: await db.recipe.count({ where: { kind: "SUBRECIPE" } }),
      proveedores: await db.supplier.count(),
      clientes: customerIds.length,
      pedidos: await db.order.count(),
      cotizaciones: await db.quotation.count(),
      lotes: await db.inventoryLot.count(),
      movimientos: await db.inventoryMovement.count(),
      compras: await db.purchaseOrder.count(),
      comprasUrgentes: sim.emergencyReceipts,
      conversaciones: await db.conversation.count(),
      usuarios: await db.user.count(),
    };
    console.warn("[seed] datos de demostración creados:", counts);
  } finally {
    await db.$disconnect();
  }
}

main().catch((error: unknown) => {
  console.error("[seed] falló:", error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
