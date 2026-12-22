import { describe, expect, it } from "vitest";
import { detectImageKind, MAX_IMAGE_BYTES, validateImageUpload } from "@/server/security/uploads";

const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0]);
const jpg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 0]);
const webp = new Uint8Array([0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50]);

describe("validación de imágenes por contenido", () => {
  it("detecta JPG, PNG y WebP por firma", () => {
    expect(detectImageKind(png)?.ext).toBe("png");
    expect(detectImageKind(jpg)?.ext).toBe("jpg");
    expect(detectImageKind(webp)?.ext).toBe("webp");
  });

  it("rechaza contenido que no es imagen aunque se declare como tal", () => {
    const html = new TextEncoder().encode("<script>alert(1)</script>");
    expect(validateImageUpload(html, "image/png")).toEqual({ ok: false, reason: "Solo se aceptan imágenes JPG, PNG o WebP" });
  });

  it("rechaza MIME declarado distinto al real, vacíos y archivos grandes", () => {
    expect(validateImageUpload(png, "image/jpeg").ok).toBe(false);
    expect(validateImageUpload(new Uint8Array(), "image/png").ok).toBe(false);
    const big = new Uint8Array(MAX_IMAGE_BYTES + 1);
    big.set(png);
    expect(validateImageUpload(big, "image/png").ok).toBe(false);
  });
});
