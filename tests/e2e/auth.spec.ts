import { expect, test } from "@playwright/test";

const password = process.env.SEED_DEMO_PASSWORD ?? "";

test.describe("acceso al panel", () => {
  test.skip(!password, "Define SEED_DEMO_PASSWORD y ejecuta el seed antes de las pruebas E2E");

  test("redirige al login sin sesión", async ({ page }) => {
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByRole("heading", { name: "Atelier Lumière" })).toBeVisible();
  });

  test("muestra un error genérico con credenciales inválidas", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel("Correo electrónico").fill("admin@ejemplo.test");
    await page.getByLabel("Contraseña").fill("incorrecta-123");
    await page.getByRole("button", { name: "Iniciar sesión" }).click();
    await expect(page.locator("form").getByRole("alert")).toHaveText("Correo o contraseña incorrectos");
  });

  test("inicia y cierra sesión con un usuario de demostración", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel("Correo electrónico").fill("gerencia@ejemplo.test");
    await page.getByLabel("Contraseña").fill(password);
    await page.getByRole("button", { name: "Iniciar sesión" }).click();
    await expect(page).toHaveURL(/\/admin$/);
    await expect(page.getByRole("heading", { name: /Hola, Gerencia Demo/ })).toBeVisible();
    await page.getByRole("button", { name: "Cerrar sesión" }).click();
    await expect(page).toHaveURL(/\/login$/);
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/login$/);
  });

  test("la API rechaza peticiones de otro origen", async ({ request }) => {
    const res = await request.post("/api/auth/login", { headers: { origin: "https://malicioso.test" }, data: { email: "admin@ejemplo.test", password } });
    expect(res.status()).toBe(403);
  });
});

test("la portada envía CSP con nonce y no se indexa el panel", async ({ request }) => {
  const home = await request.get("/");
  expect(home.headers()["content-security-policy"]).toMatch(/script-src 'self' 'nonce-/);
  expect(home.headers()["x-frame-options"]).toBe("DENY");
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toContain("Disallow: /admin");
});
