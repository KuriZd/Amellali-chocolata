import "dotenv/config";
import { execSync } from "node:child_process";
import pg from "pg";

/** Recrea el esquema de la base de pruebas y aplica las migraciones versionadas. */
export default async function setup(): Promise<void> {
  const url = process.env.DATABASE_URL_TEST;
  if (!url) throw new Error("DATABASE_URL_TEST no definida");
  if (!new URL(url).pathname.endsWith("_test")) throw new Error("Por seguridad, la base de pruebas debe terminar en _test");
  const client = new pg.Client({ connectionString: url });
  await client.connect();
  await client.query("DROP SCHEMA IF EXISTS public CASCADE; CREATE SCHEMA public;");
  await client.end();
  execSync("npx prisma migrate deploy", { env: { ...process.env, DATABASE_URL: url }, stdio: "pipe" });
}
