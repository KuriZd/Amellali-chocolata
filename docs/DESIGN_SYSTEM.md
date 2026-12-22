# Sistema de diseño — Atelier Lumière

> **Origen:** la única consulta a Figma falló (ver `docs/design/FIGMA_QUERY.md`). Todos los valores siguientes son una propuesta derivada de MASTER_PROMPT §6 y **no provienen de Figma**. Cuando exista información de Figma autorizada, sustituir los tokens en `src/styles/tokens.css` sin cambiar sus nombres.

## 1. Principios

- Editorial y sereno: mucho aire, jerarquías claras, fotografía protagonista.
- Artesanal francés contemporáneo: serif de alto contraste en títulos, sans serif sobria en contenido.
- Contención: bordes finos (1px), radios pequeños (2–6px), sombras muy suaves y solo para elevar capas flotantes (carrito, modales, menús).
- Sin degradados decorativos, sin glassmorphism, sin emojis como iconos (se usa Lucide con trazo 1.5).
- El panel administrativo usa los mismos tokens con mayor densidad y prioridad en legibilidad.

## 2. Color

Tokens definidos en `src/styles/tokens.css` y expuestos a Tailwind v4 mediante `@theme`.

| Token | Hex | Uso |
|---|---|---|
| `ivory` | `#FBF7F0` | Fondo general |
| `cream` | `#FFFDF9` | Superficies (tarjetas, paneles, inputs) |
| `beige` | `#EDE3D3` | Fondos de sección alternos, separadores fuertes |
| `beige-strong` | `#D9C9B1` | Bordes, divisores |
| `pink` | `#E9C9C3` | Rosa empolvado: fondos de acento, badges |
| `pink-deep` | `#9C5F57` | Texto/acento rosado sobre claro (AA) |
| `chocolate` | `#3A2820` | Texto principal, botón primario, fondo del footer |
| `chocolate-soft` | `#6B5246` | Texto secundario |
| `sage` | `#8E9F86` | Acento verde salvia decorativo |
| `sage-deep` | `#4F5F4A` | Estados de éxito / disponible (texto) |
| `gold` | `#B08D57` | Dorado tenue: líneas, ornamentos, foco sobre fondo oscuro |
| `gold-deep` | `#8A6A38` | Texto dorado sobre ivory/cream (AA) |
| `danger` | `#A13D35` | Errores, acciones destructivas |
| `warning` | `#8A5B0C` | Advertencias (stock bajo, caducidad próxima) |

### Contraste verificado (WCAG 2.1, calculado el 21/12/2026)

| Primer plano / fondo | ivory | cream | beige | chocolate |
|---|---|---|---|---|
| chocolate | 13.07 | 13.74 | 10.99 | — |
| chocolate-soft | 6.73 | 7.08 | 5.66 | — |
| gold-deep | 4.68 | 4.92 | 3.94 ✗ | — |
| pink-deep | 4.70 | 4.94 | 3.95 ✗ | — |
| sage-deep | 6.41 | 6.74 | 5.39 | — |
| danger | 6.08 | 6.39 | 5.11 | — |
| warning | 5.49 | 5.77 | 4.61 | — |
| ivory | — | — | — | 13.07 |
| gold | 2.89 ✗ | 3.04 ✗ | — | 4.52 |
| pink | — | — | — | 9.05 |

Reglas: `gold-deep` y `pink-deep` solo como texto sobre `ivory`/`cream`. `gold` como texto solo sobre `chocolate`. `gold` y `pink` sobre claros solo como elementos decorativos (no informativos).

## 3. Tipografía

| Rol | Familia | Carga |
|---|---|---|
| Display / títulos | Cormorant Garamond (400, 500, 600; itálica 400) | `next/font/google`, variable `--font-serif` |
| Texto y controles | Manrope (400, 500, 600) | `next/font/google`, variable `--font-sans` |

Escala (rem, base 16px):

| Token | Tamaño | Interlineado | Uso |
|---|---|---|---|
| `display` | clamp(2.75rem, 6vw, 5.5rem) | 1.02 | Hero |
| `h1` | clamp(2.25rem, 4vw, 3.5rem) | 1.08 | Título de página |
| `h2` | clamp(1.75rem, 3vw, 2.5rem) | 1.15 | Secciones |
| `h3` | 1.5rem | 1.25 | Subsecciones |
| `eyebrow` | 0.75rem, `tracking 0.2em`, mayúsculas, sans 600 | 1.4 | Antetítulos |
| `body-lg` | 1.125rem | 1.7 | Párrafos editoriales |
| `body` | 1rem | 1.6 | Texto general |
| `small` | 0.875rem | 1.5 | Metadatos, admin denso |

## 4. Espaciado, radios, sombras

- Escala de espaciado: la de Tailwind (múltiplos de 4px). Secciones públicas: `py-24` escritorio / `py-16` móvil.
- Contenedor público: `max-w-[1280px]`, márgenes laterales `px-6 md:px-10`.
- Radios: `--radius-sm: 2px`, `--radius: 4px`, `--radius-lg: 6px`. Nunca píldoras salvo badges.
- Sombras: `--shadow-soft: 0 1px 2px rgb(58 40 32 / 0.04), 0 8px 24px -12px rgb(58 40 32 / 0.12)`; `--shadow-float: 0 24px 48px -24px rgb(58 40 32 / 0.25)`.
- Bordes: `1px solid var(--color-beige-strong)`.

## 5. Componentes base

| Componente | Variantes | Notas |
|---|---|---|
| Button | `primary` (chocolate/ivory), `secondary` (borde chocolate), `ghost`, `link`, `danger`; tamaños `sm`, `md`, `lg` | Microinteracción: desplazamiento de subrayado / ligera elevación; foco `ring-2 ring-gold` con offset |
| Input / Textarea / Select | — | Fondo `cream`, borde `beige-strong`, foco borde `chocolate` |
| Badge | `neutral`, `pink`, `sage`, `gold`, `warning`, `danger` | Mayúsculas pequeñas |
| Eyebrow + Heading | — | Patrón editorial: antetítulo dorado + título serif |
| Card de producto | — | Imagen 4:5, revelado en hover (zoom 1.04, 600ms), sin borde, texto debajo |

Los componentes viven en `src/components/ui/` (primitivas estilo shadcn/ui sobre Radix cuando hay comportamiento) y se estilizan con los tokens, nunca con hex en línea.

## 6. Movimiento

- Librería: `motion` (Motion for React) + transiciones CSS.
- Duraciones: 150ms (micro), 300ms (UI), 600–900ms (revelados editoriales).
- Curva principal: `cubic-bezier(0.22, 1, 0.36, 1)` (`--ease-editorial`).
- Revelado al desplazar: no se usa en el portal (ver §9); se reserva para casos puntuales que lo justifiquen.
- `prefers-reduced-motion: reduce` desactiva desplazamientos y parallax; se conservan solo cambios de opacidad.

## 7. Iconografía e imágenes

- Iconos: `lucide-react`, `strokeWidth={1.5}`, tamaño 18–20px.
- Fotografías: proporciones 4:5 (producto), 3:2 (editorial), 16:9 (hero). Siempre `next/image` con `alt` descriptivo en español.
- Mientras no existan fotografías propias, se usan marcadores neutros identificados como tales; no se inventan fotos atribuidas a la marca.
- **Ilustración de producto** (`ProductVisual`): cuando un producto no tiene fotografía se muestra una etiqueta ilustrada (monograma en serif cursiva dentro del óvalo doble, sobre un fondo tonal por categoría) con `role="img"` y `aria-label="Ilustración de …"`. No imita una foto. Al cargar fotos en `product_images` se usan automáticamente.

## 8. Motivo de marca: el óvalo (cartouche)

Inspirado en las etiquetas de caja de pastelería. Es el único elemento ornamental: aparece en la portada (enmarca la próxima fecha de entrega real, calculada con la agenda) y en las ilustraciones de producto. No se usa en otros componentes para no diluirlo.

## 9. Decisiones del portal público (fase 2)

- Composición alineada a la izquierda, sin tarjetas con sombra: los productos se separan por espacio en blanco; las listas por filetes `beige-strong`.
- Sin rótulos en mayúsculas sobre los títulos; la jerarquía la dan tamaño y la serif.
- Numeración solo donde hay una secuencia real (pasos del encargo, pasos del configurador).
- Cifras: Cormorant usa cifras de estilo antiguo; en títulos y textos serif se fuerzan cifras alineadas (fechas, folios, importes).
- Movimiento: una sola entrada orquestada en la portada (aparición del óvalo y de la fecha). Sin revelados al desplazar en cada sección. Se respeta `prefers-reduced-motion`.
- CSP: no se usan atributos `style` en línea (la política de producción los bloquearía); barras de progreso y estados se resuelven con clases.
