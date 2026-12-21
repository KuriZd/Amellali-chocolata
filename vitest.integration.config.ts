import "dotenv/config";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const testDatabaseUrl = process.env.DATABASE_URL_TEST;
if (!testDatabaseUrl) throw new Error("Define DATABASE_URL_TEST en .env para las pruebas de integración");
if (testDatabaseUrl === process.env.DATABASE_URL) throw new Error("DATABASE_URL_TEST debe apuntar a una base distinta de DATABASE_URL");

export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
      "server-only": fileURLToPath(new URL("./tests/stubs/server-only.ts", import.meta.url)),
    },
  },
  test: {
    environment: "node",
    include: ["tests/integration/**/*.test.ts"],
    globalSetup: ["tests/integration/global-setup.ts"],
    env: { DATABASE_URL: testDatabaseUrl, APP_ENV: "test", APP_URL: "http://localhost:3000", SESSION_TTL_HOURS: "12" },
    fileParallelism: false,
    testTimeout: 30_000,
    hookTimeout: 180_000,
  },
});
