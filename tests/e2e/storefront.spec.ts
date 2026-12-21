import { expect, test, type Page } from "@playwright/test";

/** Flujos del portal público sobre el seed de demostración (npm run db:seed). */

async function open(page: Page, path: string) {
  await page.goto(path);
  await page.waitForLoadState("networkidle");
}

test.describe("portal público", () => {
  test("la portada muestra la próxima fecha disponible y lleva al catálogo", async ({ page }) => {
    await open(page, "/");
    await expect(page.getByRole("heading", { level: 1, name: "Pasteles hechos a mano, para tu fecha" })).toBeVisible();
    await expect(page.getByText("Próxima entrega disponible")).toBeVisible();
    await page.getByRole("link", { name: "Ver el catálogo" }).first().click();
    await expect(page).toHaveURL(/\/catalogo$/);
    await expect(page.getByText(/\d+ productos/)).toBeVisible();
  });

  test("filtra el catálogo por búsqueda y muestra un estado vacío útil", async ({ page }) => {
    await open(page, "/catalogo?q=cheesecake");
    await expect(page.getByRole("heading", { level: 2, name: "Cheesecake de frutos rojos" })).toBeVisible();
    await open(page, "/catalogo?q=zzzz-inexistente");
    await expect(page.getByRole("heading", { name: "No hay productos con esos filtros" })).toBeVisible();
  });

  test("compra completa: carrito, checkout y seguimiento", async ({ page }) => {
    await open(page, "/catalogo/cheesecake-frutos-rojos");
    await page.getByRole("button", { name: "Agregar al carrito" }).click();
    await expect(page.getByText("Agregado al carrito.")).toBeVisible();
    await page.getByRole("link", { name: "Ver carrito" }).click();
    await expect(page.getByRole("heading", { level: 2, name: "Cheesecake de frutos rojos" })).toBeVisible();
    await page.getByRole("link", { name: "Continuar con el pedido" }).click();

    await expect(page.getByRole("heading", { name: "Finalizar pedido" })).toBeVisible();
    await page.getByRole("button", { name: "Enviar pedido" }).click();
    await expect(page.getByText("Ingresa tu nombre")).toBeVisible();

    await page.getByLabel("Nombre completo").fill("Prueba E2E");
    await page.getByLabel("Teléfono").fill("55 4321 9876");
    await page.getByLabel("Correo electrónico").fill("e2e@ejemplo.test");
    await expect(page.getByLabel("Fecha")).toBeEnabled();
    await page.getByLabel("Fecha").selectOption({ index: 1 });
    await page.locator('label:has(input[name="co-slot"])').first().click();
    await page.getByLabel(/Transferencia bancaria/).check();
    await page.getByLabel(/Acepto el aviso de privacidad/).check();
    await page.getByRole("button", { name: "Enviar pedido" }).click();

    await expect(page).toHaveURL(/\/seguimiento\/[A-Za-z0-9_-]{43}\?nuevo=1$/);
    await expect(page.getByText("Recibimos tu pedido, Prueba.")).toBeVisible();
    const folio = (await page.getByRole("heading", { level: 1 }).textContent())?.trim() ?? "";
    expect(folio).toMatch(/^AL-\d{6}-[2-9A-HJ-NP-Z]{4}$/);
    await expect(page.getByText("Recibido").first()).toBeVisible();

    await open(page, "/seguimiento");
    await page.getByLabel("Folio del pedido").fill(folio);
    await page.getByLabel("Últimos 4 dígitos de tu teléfono").fill("0000");
    await page.getByRole("button", { name: "Ver mi pedido" }).click();
    await expect(page.locator("form").getByRole("alert")).toContainText("No encontramos un pedido con esos datos");
    await page.getByLabel("Últimos 4 dígitos de tu teléfono").fill("9876");
    await page.getByRole("button", { name: "Ver mi pedido" }).click();
    await expect(page.getByRole("heading", { level: 1, name: folio })).toBeVisible();
  });

  test("configurador: valida cada paso y envía la solicitud de cotización", async ({ page }) => {
    await open(page, "/personaliza");
    const next = page.getByRole("button", { name: "Continuar" });
    await next.click();
    await expect(page.getByRole("alert").first()).toHaveText("Elige un tipo de pastel");

    await page.locator("label", { hasText: "Pastel personalizado" }).click();
    await next.click();
    await page.locator('label:has(input[name="cfg-size"])').first().click();
    await expect(page.getByText(/Anticipo aproximado/)).toBeVisible();
    for (let i = 0; i < 4; i++) await next.click();
    await next.click();
    await expect(page.getByText("Describe la temática o el estilo")).toBeVisible();
    await page.getByLabel("Temática o estilo").fill("Floral en tonos pastel");
    await next.click();
    await page.getByLabel(/Mensaje sobre el pastel/).fill("Feliz cumpleaños");
    await next.click();
    await next.click();
    await expect(page.getByLabel("Fecha del evento")).toBeEnabled();
    await page.getByLabel("Fecha del evento").selectOption({ index: 1 });
    await next.click();

    await expect(page.getByRole("heading", { name: "Revisa tu diseño" })).toBeVisible();
    await expect(page.getByText("Floral en tonos pastel")).toBeVisible();
    await page.getByLabel("Nombre completo").fill("Cotización E2E");
    await page.getByLabel("Teléfono").fill("5512340000");
    await page.getByLabel("Correo electrónico").fill("cotiza-e2e@ejemplo.test");
    await page.getByLabel(/Acepto el aviso de privacidad/).check();
    await page.getByRole("button", { name: "Solicitar cotización" }).click();
    await expect(page.getByText("Recibimos tu solicitud")).toBeVisible();
    await expect(page.getByText(/CT-\d{6}-[2-9A-HJ-NP-Z]{4}/)).toBeVisible();
  });

  test("contacto: valida y registra el mensaje", async ({ page }) => {
    await open(page, "/contacto");
    await page.getByRole("button", { name: "Enviar mensaje" }).click();
    await expect(page.getByText("Ingresa tu nombre")).toBeVisible();
    await page.getByLabel("Nombre", { exact: true }).fill("Contacto E2E");
    await page.getByLabel("Correo electrónico").fill("contacto-e2e@ejemplo.test");
    await page.getByLabel("Asunto").fill("Pastel para boda");
    await page.getByLabel("Mensaje").fill("Quisiera cotizar un pastel de tres pisos para abril.");
    await page.getByLabel(/Acepto el aviso de privacidad/).check();
    await page.getByRole("button", { name: "Enviar mensaje" }).click();
    await expect(page.getByText("Mensaje enviado")).toBeVisible();
  });

  test("sin desbordamiento horizontal y con menú accesible en móvil", async ({ page, isMobile }) => {
    for (const path of ["/", "/catalogo", "/catalogo/pastel-chocolate-frambuesa", "/personaliza", "/contacto", "/carrito"]) {
      await open(page, path);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow, `desbordamiento en ${path}`).toBeLessThanOrEqual(0);
    }
    test.skip(!isMobile, "El menú desplegable solo existe en móvil");
    await open(page, "/");
    const toggle = page.getByRole("button", { name: "Abrir menú" });
    await toggle.click();
    await expect(page.getByRole("button", { name: "Cerrar menú" })).toHaveAttribute("aria-expanded", "true");
    await page.getByRole("navigation", { name: "Menú móvil" }).getByRole("link", { name: "Nosotros" }).click();
    await expect(page).toHaveURL(/\/nosotros$/);
    await expect(page.getByRole("navigation", { name: "Menú móvil" })).toBeHidden();
  });

  test("sitemap y robots apuntan a las rutas públicas", async ({ request }) => {
    const sitemap = await (await request.get("/sitemap.xml")).text();
    expect(sitemap).toContain("/catalogo/cheesecake-frutos-rojos");
    const robots = await (await request.get("/robots.txt")).text();
    expect(robots).toContain("Disallow: /admin");
    expect(robots).toContain("Sitemap:");
  });
});
