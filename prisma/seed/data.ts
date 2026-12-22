/**
 * Datos de demostración. Todo es ficticio: nombres, correos (@ejemplo.test) y teléfonos (prefijo 55 0000…).
 * Cantidades en unidad base (g, ml, pz). Costos en MXN por unidad base.
 */

export const UNITS = [
  { code: "g", name: "Gramo", dimension: "MASS", factorToBase: "1" },
  { code: "kg", name: "Kilogramo", dimension: "MASS", factorToBase: "1000" },
  { code: "ml", name: "Mililitro", dimension: "VOLUME", factorToBase: "1" },
  { code: "l", name: "Litro", dimension: "VOLUME", factorToBase: "1000" },
  { code: "pz", name: "Pieza", dimension: "COUNT", factorToBase: "1" },
  { code: "doc", name: "Docena", dimension: "COUNT", factorToBase: "12" },
  { code: "paq", name: "Paquete", dimension: "COUNT", factorToBase: "1" },
  { code: "caja", name: "Caja", dimension: "COUNT", factorToBase: "1" },
] as const;

export const INGREDIENT_CATEGORIES = [
  { name: "Harinas y polvos", kind: "INGREDIENT" },
  { name: "Azúcares", kind: "INGREDIENT" },
  { name: "Lácteos y huevo", kind: "INGREDIENT" },
  { name: "Chocolates", kind: "INGREDIENT" },
  { name: "Frutas", kind: "INGREDIENT" },
  { name: "Frutos secos", kind: "INGREDIENT" },
  { name: "Saborizantes", kind: "INGREDIENT" },
  { name: "Decoración", kind: "ACCESSORY" },
  { name: "Empaque", kind: "PACKAGING" },
] as const;

export interface IngredientSeed {
  code: string;
  name: string;
  category: (typeof INGREDIENT_CATEGORIES)[number]["name"];
  unit: "g" | "ml" | "pz";
  purchaseUnit: "kg" | "l" | "pz" | "doc" | "paq" | "caja";
  /** Unidades base por presentación comercial. */
  packQty: number;
  /** Precio por presentación. */
  packPrice: number;
  minStock: number;
  /** Días de vida útil tras la recepción (null = no caduca). */
  shelfLifeDays: number | null;
  location: string;
}

export const INGREDIENTS: readonly IngredientSeed[] = [
  { code: "ING-001", name: "Harina de trigo", category: "Harinas y polvos", unit: "g", purchaseUnit: "kg", packQty: 5000, packPrice: 125, minStock: 4000, shelfLifeDays: 180, location: "Alacena A1" },
  { code: "ING-002", name: "Azúcar refinada", category: "Azúcares", unit: "g", purchaseUnit: "kg", packQty: 5000, packPrice: 140, minStock: 4000, shelfLifeDays: 365, location: "Alacena A1" },
  { code: "ING-003", name: "Azúcar glass", category: "Azúcares", unit: "g", purchaseUnit: "kg", packQty: 1000, packPrice: 48, minStock: 1500, shelfLifeDays: 365, location: "Alacena A2" },
  { code: "ING-004", name: "Huevo", category: "Lácteos y huevo", unit: "pz", purchaseUnit: "pz", packQty: 360, packPrice: 990, minStock: 60, shelfLifeDays: 21, location: "Refrigerador R1" },
  { code: "ING-005", name: "Mantequilla sin sal", category: "Lácteos y huevo", unit: "g", purchaseUnit: "kg", packQty: 1000, packPrice: 210, minStock: 2000, shelfLifeDays: 60, location: "Refrigerador R1" },
  { code: "ING-006", name: "Leche entera", category: "Lácteos y huevo", unit: "ml", purchaseUnit: "l", packQty: 1000, packPrice: 28, minStock: 4000, shelfLifeDays: 10, location: "Refrigerador R1" },
  { code: "ING-007", name: "Crema para batir", category: "Lácteos y huevo", unit: "ml", purchaseUnit: "l", packQty: 1000, packPrice: 95, minStock: 3000, shelfLifeDays: 20, location: "Refrigerador R2" },
  { code: "ING-008", name: "Queso crema", category: "Lácteos y huevo", unit: "g", purchaseUnit: "kg", packQty: 1360, packPrice: 230, minStock: 1500, shelfLifeDays: 45, location: "Refrigerador R2" },
  { code: "ING-009", name: "Leche condensada", category: "Lácteos y huevo", unit: "g", purchaseUnit: "pz", packQty: 387, packPrice: 32, minStock: 1200, shelfLifeDays: 270, location: "Alacena A3" },
  { code: "ING-010", name: "Leche evaporada", category: "Lácteos y huevo", unit: "ml", purchaseUnit: "pz", packQty: 360, packPrice: 24, minStock: 1100, shelfLifeDays: 270, location: "Alacena A3" },
  { code: "ING-011", name: "Chocolate amargo 70 %", category: "Chocolates", unit: "g", purchaseUnit: "kg", packQty: 1000, packPrice: 420, minStock: 1500, shelfLifeDays: 365, location: "Alacena B1" },
  { code: "ING-012", name: "Chocolate blanco", category: "Chocolates", unit: "g", purchaseUnit: "kg", packQty: 1000, packPrice: 380, minStock: 800, shelfLifeDays: 365, location: "Alacena B1" },
  { code: "ING-013", name: "Cacao en polvo", category: "Chocolates", unit: "g", purchaseUnit: "kg", packQty: 1000, packPrice: 260, minStock: 600, shelfLifeDays: 365, location: "Alacena B1" },
  { code: "ING-014", name: "Vainilla natural", category: "Saborizantes", unit: "ml", purchaseUnit: "l", packQty: 1000, packPrice: 650, minStock: 200, shelfLifeDays: 730, location: "Alacena B2" },
  { code: "ING-015", name: "Polvo para hornear", category: "Harinas y polvos", unit: "g", purchaseUnit: "kg", packQty: 1000, packPrice: 95, minStock: 300, shelfLifeDays: 365, location: "Alacena A2" },
  { code: "ING-016", name: "Sal fina", category: "Harinas y polvos", unit: "g", purchaseUnit: "kg", packQty: 1000, packPrice: 18, minStock: 200, shelfLifeDays: null, location: "Alacena A2" },
  { code: "ING-017", name: "Fresa fresca", category: "Frutas", unit: "g", purchaseUnit: "kg", packQty: 1000, packPrice: 70, minStock: 2000, shelfLifeDays: 5, location: "Refrigerador R3" },
  { code: "ING-018", name: "Frambuesa fresca", category: "Frutas", unit: "g", purchaseUnit: "kg", packQty: 1000, packPrice: 260, minStock: 1000, shelfLifeDays: 5, location: "Refrigerador R3" },
  { code: "ING-019", name: "Limón", category: "Frutas", unit: "pz", purchaseUnit: "pz", packQty: 50, packPrice: 60, minStock: 20, shelfLifeDays: 14, location: "Refrigerador R3" },
  { code: "ING-020", name: "Cereza en almíbar", category: "Frutas", unit: "g", purchaseUnit: "pz", packQty: 850, packPrice: 145, minStock: 500, shelfLifeDays: 365, location: "Alacena A3" },
  { code: "ING-021", name: "Almendra en polvo", category: "Frutos secos", unit: "g", purchaseUnit: "kg", packQty: 1000, packPrice: 390, minStock: 800, shelfLifeDays: 120, location: "Alacena B2" },
  { code: "ING-022", name: "Nuez pecana", category: "Frutos secos", unit: "g", purchaseUnit: "kg", packQty: 1000, packPrice: 420, minStock: 500, shelfLifeDays: 120, location: "Alacena B2" },
  { code: "ING-023", name: "Galleta María", category: "Harinas y polvos", unit: "g", purchaseUnit: "paq", packQty: 850, packPrice: 52, minStock: 850, shelfLifeDays: 240, location: "Alacena A3" },
  { code: "ING-024", name: "Grenetina en polvo", category: "Harinas y polvos", unit: "g", purchaseUnit: "kg", packQty: 500, packPrice: 210, minStock: 150, shelfLifeDays: 730, location: "Alacena B2" },
  { code: "ING-025", name: "Fondant blanco", category: "Decoración", unit: "g", purchaseUnit: "kg", packQty: 1000, packPrice: 160, minStock: 1000, shelfLifeDays: 365, location: "Decoración D1" },
  { code: "ING-026", name: "Colorante en gel", category: "Decoración", unit: "ml", purchaseUnit: "pz", packQty: 20, packPrice: 45, minStock: 40, shelfLifeDays: 730, location: "Decoración D1" },
  { code: "ING-027", name: "Caja para pastel 25 cm", category: "Empaque", unit: "pz", purchaseUnit: "paq", packQty: 25, packPrice: 450, minStock: 15, shelfLifeDays: null, location: "Bodega E1" },
  { code: "ING-028", name: "Base de cartón 25 cm", category: "Empaque", unit: "pz", purchaseUnit: "paq", packQty: 50, packPrice: 300, minStock: 20, shelfLifeDays: null, location: "Bodega E1" },
  { code: "ING-029", name: "Caja para 6 piezas", category: "Empaque", unit: "pz", purchaseUnit: "paq", packQty: 25, packPrice: 275, minStock: 15, shelfLifeDays: null, location: "Bodega E1" },
  { code: "ING-030", name: "Etiqueta de marca", category: "Empaque", unit: "pz", purchaseUnit: "caja", packQty: 500, packPrice: 350, minStock: 100, shelfLifeDays: null, location: "Bodega E2" },
  { code: "ING-031", name: "Vela decorativa", category: "Empaque", unit: "pz", purchaseUnit: "paq", packQty: 24, packPrice: 96, minStock: 24, shelfLifeDays: null, location: "Bodega E2" },
];

export const SUPPLIERS = [
  { key: "molino", name: "Molino del Valle (demo)", contactName: "Contacto Demo 1", phone: "+525500000101", email: "ventas@molino.ejemplo.test", ingredients: ["ING-001", "ING-002", "ING-003", "ING-015", "ING-016", "ING-023", "ING-024"] },
  { key: "lacteos", name: "Lácteos La Pradera (demo)", contactName: "Contacto Demo 2", phone: "+525500000102", email: "pedidos@pradera.ejemplo.test", ingredients: ["ING-004", "ING-005", "ING-006", "ING-007", "ING-008", "ING-009", "ING-010"] },
  { key: "cacao", name: "Cacao y Origen (demo)", contactName: "Contacto Demo 3", phone: "+525500000103", email: "hola@cacao.ejemplo.test", ingredients: ["ING-011", "ING-012", "ING-013", "ING-014", "ING-021", "ING-022"] },
  { key: "huerta", name: "Huerta Central (demo)", contactName: "Contacto Demo 4", phone: "+525500000104", email: "frutas@huerta.ejemplo.test", ingredients: ["ING-017", "ING-018", "ING-019", "ING-020", "ING-004"] },
  { key: "empaques", name: "Empaques Finos (demo)", contactName: "Contacto Demo 5", phone: "+525500000105", email: "ventas@empaques.ejemplo.test", ingredients: ["ING-025", "ING-026", "ING-027", "ING-028", "ING-029", "ING-030", "ING-031"] },
] as const;

export const PRODUCT_CATEGORIES = [
  { slug: "pasteles", name: "Pasteles" },
  { slug: "cupcakes", name: "Cupcakes" },
  { slug: "galletas", name: "Galletas" },
  { slug: "tartas", name: "Tartas" },
  { slug: "cheesecakes", name: "Cheesecakes" },
  { slug: "postres-individuales", name: "Postres individuales" },
  { slug: "pasteles-personalizados", name: "Pasteles personalizados" },
  { slug: "mesas-de-postres", name: "Mesas de postres" },
  { slug: "temporada", name: "Productos de temporada" },
] as const;

export type CategorySlug = (typeof PRODUCT_CATEGORIES)[number]["slug"];

export interface VariantSeed {
  name: string;
  servings: number | null;
  priceDelta: number;
  /** Multiplicador de la receta base para esta variante. */
  recipeScale: number;
}

export interface ProductSeed {
  sku: string;
  slug: string;
  name: string;
  category: CategorySlug;
  shortDescription: string;
  description: string;
  basePrice: number;
  servings: number | null;
  prepTimeHours: number;
  productionUnits: number;
  storage: string;
  highlighted: string;
  allergens: readonly string[];
  flavors: readonly string[];
  featured?: boolean;
  seasonal?: boolean;
  customizable?: boolean;
  variants: readonly VariantSeed[];
  options?: readonly { type: "FLAVOR" | "FILLING" | "FROSTING" | "DECORATION"; name: string; priceDelta: number }[];
  /** Clave de receta en RECIPES (null = se cotiza, sin receta estándar). */
  recipe: string | null;
}

const CAKE_SIZES: readonly VariantSeed[] = [
  { name: "Chico · 20 cm", servings: 10, priceDelta: 0, recipeScale: 1 },
  { name: "Mediano · 25 cm", servings: 16, priceDelta: 280, recipeScale: 1.6 },
  { name: "Grande · 30 cm", servings: 24, priceDelta: 560, recipeScale: 2.4 },
];
const SINGLE: readonly VariantSeed[] = [{ name: "Pieza", servings: 1, priceDelta: 0, recipeScale: 1 }];

export const PRODUCTS: readonly ProductSeed[] = [
  { sku: "PAS-001", slug: "pastel-chocolate-frambuesa", name: "Pastel de chocolate y frambuesa", category: "pasteles", shortDescription: "Bizcocho de cacao, ganache amarga y frambuesa fresca.", description: "Capas de bizcocho húmedo de cacao intercaladas con ganache de chocolate al 70 % y frambuesas frescas.", basePrice: 780, servings: 10, prepTimeHours: 48, productionUnits: 1, storage: "Refrigerar entre 2 y 6 °C. Consumir en 3 días.", highlighted: "Chocolate 70 %, frambuesa fresca", allergens: ["gluten", "huevo", "lacteos"], flavors: ["Chocolate", "Frutos rojos"], featured: true, variants: CAKE_SIZES, recipe: "REC-P01", options: [{ type: "DECORATION", name: "Frutos rojos extra", priceDelta: 120 }] },
  { sku: "PAS-002", slug: "pastel-vainilla-fresas", name: "Pastel de vainilla y fresas", category: "pasteles", shortDescription: "Bizcocho de vainilla, crema chantilly y fresa.", description: "Bizcocho de vainilla natural, crema batida ligera y fresas de temporada.", basePrice: 690, servings: 10, prepTimeHours: 48, productionUnits: 1, storage: "Refrigerar. Consumir en 2 días.", highlighted: "Vainilla natural, fresa fresca", allergens: ["gluten", "huevo", "lacteos"], flavors: ["Vainilla", "Fresa"], featured: true, variants: CAKE_SIZES, recipe: "REC-P02" },
  { sku: "PAS-003", slug: "pastel-tres-leches", name: "Pastel tres leches", category: "pasteles", shortDescription: "Clásico mexicano, húmedo y delicado.", description: "Bizcocho de vainilla bañado en tres leches y cubierto con crema batida.", basePrice: 650, servings: 10, prepTimeHours: 48, productionUnits: 1, storage: "Refrigerar. Consumir en 3 días.", highlighted: "Leche condensada, leche evaporada, crema", allergens: ["gluten", "huevo", "lacteos"], flavors: ["Vainilla", "Tres leches"], variants: CAKE_SIZES, recipe: "REC-P03", options: [{ type: "FLAVOR", name: "Cajeta", priceDelta: 60 }, { type: "FLAVOR", name: "Café", priceDelta: 60 }] },
  { sku: "PAS-004", slug: "selva-negra", name: "Selva negra", category: "pasteles", shortDescription: "Chocolate, crema y cereza.", description: "Bizcocho de chocolate, crema batida, cerezas y virutas de chocolate amargo.", basePrice: 740, servings: 10, prepTimeHours: 48, productionUnits: 1, storage: "Refrigerar. Consumir en 3 días.", highlighted: "Chocolate amargo, cereza", allergens: ["gluten", "huevo", "lacteos"], flavors: ["Chocolate", "Cereza"], variants: CAKE_SIZES, recipe: "REC-P04" },
  { sku: "CUP-001", slug: "cupcakes-vainilla", name: "Cupcakes de vainilla", category: "cupcakes", shortDescription: "Caja con 6 piezas y betún de mantequilla.", description: "Seis cupcakes de vainilla con betún de crema de mantequilla.", basePrice: 270, servings: 6, prepTimeHours: 24, productionUnits: 0.5, storage: "Temperatura ambiente fresca. Consumir en 2 días.", highlighted: "Vainilla natural, mantequilla", allergens: ["gluten", "huevo", "lacteos"], flavors: ["Vainilla"], featured: true, variants: [{ name: "Caja de 6", servings: 6, priceDelta: 0, recipeScale: 1 }, { name: "Caja de 12", servings: 12, priceDelta: 250, recipeScale: 2 }], recipe: "REC-P05" },
  { sku: "CUP-002", slug: "cupcakes-chocolate", name: "Cupcakes de chocolate", category: "cupcakes", shortDescription: "Caja con 6 piezas y ganache.", description: "Seis cupcakes de cacao coronados con ganache de chocolate amargo.", basePrice: 290, servings: 6, prepTimeHours: 24, productionUnits: 0.5, storage: "Temperatura ambiente fresca. Consumir en 2 días.", highlighted: "Cacao, chocolate 70 %", allergens: ["gluten", "huevo", "lacteos"], flavors: ["Chocolate"], variants: [{ name: "Caja de 6", servings: 6, priceDelta: 0, recipeScale: 1 }, { name: "Caja de 12", servings: 12, priceDelta: 270, recipeScale: 2 }], recipe: "REC-P06" },
  { sku: "GAL-001", slug: "galletas-mantequilla", name: "Galletas de mantequilla", category: "galletas", shortDescription: "Docena de galletas sablé.", description: "Galletas sablé de mantequilla con un toque de vainilla.", basePrice: 180, servings: 12, prepTimeHours: 24, productionUnits: 0.25, storage: "Lugar fresco y seco. Consumir en 10 días.", highlighted: "Mantequilla, vainilla", allergens: ["gluten", "huevo", "lacteos"], flavors: ["Mantequilla", "Vainilla"], variants: [{ name: "Docena", servings: 12, priceDelta: 0, recipeScale: 1 }], recipe: "REC-P07" },
  { sku: "GAL-002", slug: "macarons-surtidos", name: "Macarons surtidos", category: "galletas", shortDescription: "Caja con 12 macarons.", description: "Macarons de almendra con rellenos de ganache y frutos rojos.", basePrice: 360, servings: 12, prepTimeHours: 48, productionUnits: 0.5, storage: "Refrigerar. Consumir en 4 días.", highlighted: "Almendra, chocolate blanco", allergens: ["huevo", "lacteos", "frutos-secos"], flavors: ["Almendra", "Chocolate", "Frutos rojos"], featured: true, variants: [{ name: "Caja de 12", servings: 12, priceDelta: 0, recipeScale: 1 }], recipe: "REC-P08" },
  { sku: "TAR-001", slug: "tarta-limon", name: "Tarta de limón", category: "tartas", shortDescription: "Crema de limón y merengue tostado.", description: "Masa sablé, crema de limón y merengue italiano tostado.", basePrice: 520, servings: 8, prepTimeHours: 48, productionUnits: 0.75, storage: "Refrigerar. Consumir en 2 días.", highlighted: "Limón, mantequilla", allergens: ["gluten", "huevo", "lacteos"], flavors: ["Limón"], variants: [{ name: "22 cm", servings: 8, priceDelta: 0, recipeScale: 1 }], recipe: "REC-P09" },
  { sku: "TAR-002", slug: "tarta-frutos-rojos", name: "Tarta de frutos rojos", category: "tartas", shortDescription: "Crema pastelera y frutos rojos frescos.", description: "Masa sablé con crema pastelera de vainilla y fresas y frambuesas.", basePrice: 590, servings: 8, prepTimeHours: 48, productionUnits: 0.75, storage: "Refrigerar. Consumir en 2 días.", highlighted: "Fresa, frambuesa, vainilla", allergens: ["gluten", "huevo", "lacteos"], flavors: ["Frutos rojos", "Vainilla"], variants: [{ name: "22 cm", servings: 8, priceDelta: 0, recipeScale: 1 }], recipe: null },
  { sku: "CHE-001", slug: "cheesecake-frutos-rojos", name: "Cheesecake de frutos rojos", category: "cheesecakes", shortDescription: "Horneado, cremoso, con compota de frutos rojos.", description: "Cheesecake horneado sobre base de galleta con compota de fresa y frambuesa.", basePrice: 640, servings: 10, prepTimeHours: 48, productionUnits: 1, storage: "Refrigerar. Consumir en 4 días.", highlighted: "Queso crema, frutos rojos", allergens: ["gluten", "huevo", "lacteos"], flavors: ["Queso", "Frutos rojos"], featured: true, variants: [{ name: "20 cm", servings: 10, priceDelta: 0, recipeScale: 1 }], recipe: "REC-P10" },
  { sku: "CHE-002", slug: "cheesecake-vasco", name: "Cheesecake vasco", category: "cheesecakes", shortDescription: "Superficie caramelizada, centro cremoso.", description: "Cheesecake de horno alto con superficie tostada y centro suave.", basePrice: 620, servings: 10, prepTimeHours: 48, productionUnits: 1, storage: "Refrigerar. Consumir en 4 días.", highlighted: "Queso crema, crema", allergens: ["huevo", "lacteos"], flavors: ["Queso"], variants: [{ name: "20 cm", servings: 10, priceDelta: 0, recipeScale: 1 }], recipe: null },
  { sku: "IND-001", slug: "eclair-chocolate", name: "Éclair de chocolate", category: "postres-individuales", shortDescription: "Pasta choux, crema y glaseado de chocolate.", description: "Pasta choux rellena de crema pastelera de chocolate con glaseado brillante.", basePrice: 75, servings: 1, prepTimeHours: 24, productionUnits: 0.1, storage: "Refrigerar. Consumir el mismo día.", highlighted: "Chocolate 70 %", allergens: ["gluten", "huevo", "lacteos"], flavors: ["Chocolate"], variants: SINGLE, recipe: null },
  { sku: "IND-002", slug: "mousse-chocolate", name: "Mousse de chocolate", category: "postres-individuales", shortDescription: "Vaso individual de mousse aireada.", description: "Mousse de chocolate amargo con crema batida.", basePrice: 85, servings: 1, prepTimeHours: 24, productionUnits: 0.1, storage: "Refrigerar. Consumir en 2 días.", highlighted: "Chocolate 70 %, crema", allergens: ["huevo", "lacteos"], flavors: ["Chocolate"], variants: SINGLE, recipe: null },
  { sku: "PER-001", slug: "pastel-personalizado", name: "Pastel personalizado", category: "pasteles-personalizados", shortDescription: "Diseñado contigo, cotizado a la medida.", description: "Elige tamaño, sabor, relleno, cobertura y decoración. El precio final se confirma tras revisar el diseño.", basePrice: 950, servings: 15, prepTimeHours: 96, productionUnits: 2, storage: "Según sabores elegidos.", highlighted: "A elección", allergens: ["gluten", "huevo", "lacteos"], flavors: ["A elección"], customizable: true, variants: CAKE_SIZES, options: [{ type: "FLAVOR", name: "Vainilla", priceDelta: 0 }, { type: "FLAVOR", name: "Chocolate", priceDelta: 0 }, { type: "FLAVOR", name: "Limón", priceDelta: 0 }, { type: "FLAVOR", name: "Red velvet", priceDelta: 80 }, { type: "FLAVOR", name: "Zanahoria y nuez", priceDelta: 80 }, { type: "FILLING", name: "Crema de mantequilla", priceDelta: 0 }, { type: "FILLING", name: "Ganache de chocolate", priceDelta: 0 }, { type: "FILLING", name: "Frutos rojos", priceDelta: 90 }, { type: "FILLING", name: "Cajeta", priceDelta: 60 }, { type: "FROSTING", name: "Crema de mantequilla", priceDelta: 0 }, { type: "FROSTING", name: "Semidesnudo (naked)", priceDelta: 0 }, { type: "FROSTING", name: "Ganache", priceDelta: 120 }, { type: "FROSTING", name: "Fondant", priceDelta: 250 }, { type: "DECORATION", name: "Flores naturales", priceDelta: 300 }, { type: "DECORATION", name: "Topper personalizado", priceDelta: 180 }, { type: "DECORATION", name: "Figuras de fondant", priceDelta: 350 }, { type: "DECORATION", name: "Detalles en oro comestible", priceDelta: 220 }], recipe: null },
  { sku: "MES-001", slug: "mesa-de-postres", name: "Mesa de postres", category: "mesas-de-postres", shortDescription: "Selección de postres para eventos, por cotización.", description: "Mesa montada con postres individuales, pasteles y galletas según el número de invitados.", basePrice: 4500, servings: 40, prepTimeHours: 168, productionUnits: 6, storage: "Montaje el día del evento.", highlighted: "A elección", allergens: ["gluten", "huevo", "lacteos", "frutos-secos"], flavors: ["A elección"], customizable: true, variants: [{ name: "40 invitados", servings: 40, priceDelta: 0, recipeScale: 1 }, { name: "80 invitados", servings: 80, priceDelta: 3800, recipeScale: 2 }], options: [{ type: "FLAVOR", name: "Selección clásica", priceDelta: 0 }, { type: "FLAVOR", name: "Selección de chocolate", priceDelta: 0 }, { type: "FLAVOR", name: "Selección frutal", priceDelta: 0 }, { type: "DECORATION", name: "Montaje con flores naturales", priceDelta: 600 }, { type: "DECORATION", name: "Letrero personalizado", priceDelta: 250 }], recipe: null },
  { sku: "TEM-001", slug: "tronco-navideno", name: "Tronco navideño", category: "temporada", shortDescription: "Bûche de chocolate y castaña, edición de temporada.", description: "Bizcocho enrollado de cacao con ganache y crema de mantequilla.", basePrice: 720, servings: 10, prepTimeHours: 48, productionUnits: 1, storage: "Refrigerar. Consumir en 3 días.", highlighted: "Chocolate 70 %, mantequilla", allergens: ["gluten", "huevo", "lacteos"], flavors: ["Chocolate"], seasonal: true, featured: true, variants: [{ name: "30 cm", servings: 10, priceDelta: 0, recipeScale: 1 }], recipe: null },
];

export const ALLERGENS = [
  { key: "gluten", name: "Gluten" },
  { key: "huevo", name: "Huevo" },
  { key: "lacteos", name: "Lácteos" },
  { key: "frutos-secos", name: "Frutos secos" },
  { key: "soya", name: "Soya" },
] as const;

export interface RecipeLine {
  ingredient: string;
  quantity: number;
  packaging?: boolean;
  scalable?: boolean;
}

export interface RecipeSeed {
  code: string;
  name: string;
  kind: "PRODUCT" | "SUBRECIPE";
  subrecipeType?: "SPONGE" | "GANACHE" | "BUTTERCREAM" | "CREAM" | "SYRUP";
  product?: string;
  yieldQuantity: number;
  yieldUnit: string;
  servings?: number;
  prepMinutes: number;
  bakeMinutes: number;
  decorationMinutes: number;
  wastePercent?: number;
  ingredients: readonly RecipeLine[];
  components?: readonly { subrecipe: string; quantity: number }[];
  instructions: string;
}

export const RECIPES: readonly RecipeSeed[] = [
  { code: "SUB-01", name: "Bizcocho de vainilla", kind: "SUBRECIPE", subrecipeType: "SPONGE", yieldQuantity: 1200, yieldUnit: "g", prepMinutes: 20, bakeMinutes: 35, decorationMinutes: 0, ingredients: [{ ingredient: "ING-001", quantity: 300 }, { ingredient: "ING-002", quantity: 280 }, { ingredient: "ING-004", quantity: 6 }, { ingredient: "ING-005", quantity: 200 }, { ingredient: "ING-006", quantity: 200 }, { ingredient: "ING-014", quantity: 10 }, { ingredient: "ING-015", quantity: 12 }, { ingredient: "ING-016", quantity: 3 }], instructions: "Acremar mantequilla y azúcar, incorporar huevos, alternar secos y leche. Hornear a 170 °C." },
  { code: "SUB-02", name: "Bizcocho de chocolate", kind: "SUBRECIPE", subrecipeType: "SPONGE", yieldQuantity: 1250, yieldUnit: "g", prepMinutes: 20, bakeMinutes: 40, decorationMinutes: 0, ingredients: [{ ingredient: "ING-001", quantity: 260 }, { ingredient: "ING-002", quantity: 300 }, { ingredient: "ING-013", quantity: 70 }, { ingredient: "ING-004", quantity: 5 }, { ingredient: "ING-005", quantity: 180 }, { ingredient: "ING-006", quantity: 250 }, { ingredient: "ING-015", quantity: 12 }, { ingredient: "ING-016", quantity: 3 }], instructions: "Tamizar secos con cacao, emulsionar húmedos, integrar y hornear a 170 °C." },
  { code: "SUB-03", name: "Ganache de chocolate amargo", kind: "SUBRECIPE", subrecipeType: "GANACHE", yieldQuantity: 600, yieldUnit: "g", prepMinutes: 15, bakeMinutes: 0, decorationMinutes: 0, ingredients: [{ ingredient: "ING-011", quantity: 300 }, { ingredient: "ING-007", quantity: 300 }], instructions: "Verter crema caliente sobre el chocolate, emulsionar y reposar." },
  { code: "SUB-04", name: "Crema de mantequilla", kind: "SUBRECIPE", subrecipeType: "BUTTERCREAM", yieldQuantity: 800, yieldUnit: "g", prepMinutes: 15, bakeMinutes: 0, decorationMinutes: 0, ingredients: [{ ingredient: "ING-005", quantity: 400 }, { ingredient: "ING-003", quantity: 400 }, { ingredient: "ING-014", quantity: 5 }], instructions: "Batir mantequilla a punto pomada e incorporar azúcar glass en tandas." },
  { code: "SUB-05", name: "Crema batida estabilizada", kind: "SUBRECIPE", subrecipeType: "CREAM", yieldQuantity: 1000, yieldUnit: "g", prepMinutes: 10, bakeMinutes: 0, decorationMinutes: 0, ingredients: [{ ingredient: "ING-007", quantity: 900 }, { ingredient: "ING-003", quantity: 90 }, { ingredient: "ING-024", quantity: 6 }, { ingredient: "ING-014", quantity: 4 }], instructions: "Hidratar grenetina, montar la crema con azúcar y estabilizar." },
  { code: "REC-P01", name: "Pastel de chocolate y frambuesa 20 cm", kind: "PRODUCT", product: "PAS-001", yieldQuantity: 1, yieldUnit: "pz", servings: 10, prepMinutes: 30, bakeMinutes: 0, decorationMinutes: 40, components: [{ subrecipe: "SUB-02", quantity: 1250 }, { subrecipe: "SUB-03", quantity: 500 }], ingredients: [{ ingredient: "ING-018", quantity: 250 }, { ingredient: "ING-027", quantity: 1, packaging: true, scalable: false }, { ingredient: "ING-028", quantity: 1, packaging: true, scalable: false }, { ingredient: "ING-030", quantity: 1, packaging: true, scalable: false }], instructions: "Cortar el bizcocho en tres capas, rellenar con ganache y frambuesa, cubrir y decorar." },
  { code: "REC-P02", name: "Pastel de vainilla y fresas 20 cm", kind: "PRODUCT", product: "PAS-002", yieldQuantity: 1, yieldUnit: "pz", servings: 10, prepMinutes: 30, bakeMinutes: 0, decorationMinutes: 35, components: [{ subrecipe: "SUB-01", quantity: 1200 }, { subrecipe: "SUB-05", quantity: 700 }], ingredients: [{ ingredient: "ING-017", quantity: 400 }, { ingredient: "ING-027", quantity: 1, packaging: true, scalable: false }, { ingredient: "ING-028", quantity: 1, packaging: true, scalable: false }, { ingredient: "ING-030", quantity: 1, packaging: true, scalable: false }], instructions: "Capas de bizcocho con crema y fresa laminada; cubrir con crema." },
  { code: "REC-P03", name: "Pastel tres leches 20 cm", kind: "PRODUCT", product: "PAS-003", yieldQuantity: 1, yieldUnit: "pz", servings: 10, prepMinutes: 25, bakeMinutes: 0, decorationMinutes: 25, components: [{ subrecipe: "SUB-01", quantity: 1200 }, { subrecipe: "SUB-05", quantity: 500 }], ingredients: [{ ingredient: "ING-009", quantity: 387 }, { ingredient: "ING-010", quantity: 360 }, { ingredient: "ING-006", quantity: 250 }, { ingredient: "ING-027", quantity: 1, packaging: true, scalable: false }, { ingredient: "ING-028", quantity: 1, packaging: true, scalable: false }, { ingredient: "ING-030", quantity: 1, packaging: true, scalable: false }], instructions: "Bañar el bizcocho con la mezcla de tres leches, reposar y cubrir con crema." },
  { code: "REC-P04", name: "Selva negra 20 cm", kind: "PRODUCT", product: "PAS-004", yieldQuantity: 1, yieldUnit: "pz", servings: 10, prepMinutes: 30, bakeMinutes: 0, decorationMinutes: 40, components: [{ subrecipe: "SUB-02", quantity: 1250 }, { subrecipe: "SUB-05", quantity: 700 }], ingredients: [{ ingredient: "ING-020", quantity: 300 }, { ingredient: "ING-011", quantity: 80 }, { ingredient: "ING-027", quantity: 1, packaging: true, scalable: false }, { ingredient: "ING-028", quantity: 1, packaging: true, scalable: false }, { ingredient: "ING-030", quantity: 1, packaging: true, scalable: false }], instructions: "Rellenar con crema y cerezas, cubrir y decorar con virutas." },
  { code: "REC-P05", name: "Cupcakes de vainilla (6)", kind: "PRODUCT", product: "CUP-001", yieldQuantity: 6, yieldUnit: "pz", servings: 6, prepMinutes: 15, bakeMinutes: 0, decorationMinutes: 20, components: [{ subrecipe: "SUB-01", quantity: 480 }, { subrecipe: "SUB-04", quantity: 300 }], ingredients: [{ ingredient: "ING-029", quantity: 1, packaging: true, scalable: false }, { ingredient: "ING-030", quantity: 1, packaging: true, scalable: false }], instructions: "Hornear en capacillos y decorar con manga." },
  { code: "REC-P06", name: "Cupcakes de chocolate (6)", kind: "PRODUCT", product: "CUP-002", yieldQuantity: 6, yieldUnit: "pz", servings: 6, prepMinutes: 15, bakeMinutes: 0, decorationMinutes: 20, components: [{ subrecipe: "SUB-02", quantity: 500 }, { subrecipe: "SUB-03", quantity: 240 }], ingredients: [{ ingredient: "ING-029", quantity: 1, packaging: true, scalable: false }, { ingredient: "ING-030", quantity: 1, packaging: true, scalable: false }], instructions: "Hornear en capacillos y coronar con ganache." },
  { code: "REC-P07", name: "Galletas de mantequilla (12)", kind: "PRODUCT", product: "GAL-001", yieldQuantity: 12, yieldUnit: "pz", servings: 12, prepMinutes: 25, bakeMinutes: 14, decorationMinutes: 0, ingredients: [{ ingredient: "ING-001", quantity: 250 }, { ingredient: "ING-005", quantity: 170 }, { ingredient: "ING-003", quantity: 90 }, { ingredient: "ING-004", quantity: 1 }, { ingredient: "ING-014", quantity: 4 }, { ingredient: "ING-016", quantity: 2 }, { ingredient: "ING-029", quantity: 1, packaging: true, scalable: false }, { ingredient: "ING-030", quantity: 1, packaging: true, scalable: false }], instructions: "Arenar mantequilla con harina, unir con huevo, refrigerar, cortar y hornear a 160 °C." },
  { code: "REC-P08", name: "Macarons surtidos (12)", kind: "PRODUCT", product: "GAL-002", yieldQuantity: 12, yieldUnit: "pz", servings: 12, prepMinutes: 45, bakeMinutes: 16, decorationMinutes: 20, wastePercent: 8, components: [{ subrecipe: "SUB-03", quantity: 150 }], ingredients: [{ ingredient: "ING-021", quantity: 120 }, { ingredient: "ING-003", quantity: 120 }, { ingredient: "ING-004", quantity: 3 }, { ingredient: "ING-002", quantity: 100 }, { ingredient: "ING-012", quantity: 60 }, { ingredient: "ING-029", quantity: 1, packaging: true, scalable: false }, { ingredient: "ING-030", quantity: 1, packaging: true, scalable: false }], instructions: "Macaronage con merengue italiano, reposar, hornear a 145 °C y rellenar." },
  { code: "REC-P09", name: "Tarta de limón 22 cm", kind: "PRODUCT", product: "TAR-001", yieldQuantity: 1, yieldUnit: "pz", servings: 8, prepMinutes: 40, bakeMinutes: 25, decorationMinutes: 15, ingredients: [{ ingredient: "ING-001", quantity: 200 }, { ingredient: "ING-005", quantity: 180 }, { ingredient: "ING-003", quantity: 80 }, { ingredient: "ING-004", quantity: 6 }, { ingredient: "ING-019", quantity: 5 }, { ingredient: "ING-002", quantity: 220 }, { ingredient: "ING-028", quantity: 1, packaging: true, scalable: false }, { ingredient: "ING-027", quantity: 1, packaging: true, scalable: false }, { ingredient: "ING-030", quantity: 1, packaging: true, scalable: false }], instructions: "Hornear la masa en blanco, rellenar con crema de limón y terminar con merengue." },
  { code: "REC-P10", name: "Cheesecake de frutos rojos 20 cm", kind: "PRODUCT", product: "CHE-001", yieldQuantity: 1, yieldUnit: "pz", servings: 10, prepMinutes: 30, bakeMinutes: 60, decorationMinutes: 15, ingredients: [{ ingredient: "ING-023", quantity: 200 }, { ingredient: "ING-005", quantity: 80 }, { ingredient: "ING-008", quantity: 680 }, { ingredient: "ING-002", quantity: 180 }, { ingredient: "ING-004", quantity: 3 }, { ingredient: "ING-007", quantity: 200 }, { ingredient: "ING-017", quantity: 150 }, { ingredient: "ING-018", quantity: 100 }, { ingredient: "ING-027", quantity: 1, packaging: true, scalable: false }, { ingredient: "ING-028", quantity: 1, packaging: true, scalable: false }, { ingredient: "ING-030", quantity: 1, packaging: true, scalable: false }], instructions: "Base de galleta, relleno de queso horneado a baño maría y compota encima." },
];

const FIRST_NAMES = ["Ana", "Luis", "María", "Jorge", "Sofía", "Diego", "Valeria", "Andrés", "Camila", "Rodrigo", "Fernanda", "Emilio", "Regina", "Tomás", "Lucía", "Mateo", "Paula", "Santiago", "Ximena", "Iván"];
const LAST_NAMES = ["Demo Álvarez", "Demo Bravo", "Demo Castillo", "Demo Durán", "Demo Escobar", "Demo Fuentes", "Demo Galindo", "Demo Herrera", "Demo Ibarra", "Demo Juárez"];

export const CUSTOMERS = FIRST_NAMES.map((first, i) => ({
  name: `${first} ${LAST_NAMES[i % LAST_NAMES.length]}`,
  email: `cliente${String(i + 1).padStart(2, "0")}@ejemplo.test`,
  phone: `+5255000${String(10000 + i * 7).padStart(5, "0")}`,
}));

export const DEMO_USERS = [
  { email: "admin@ejemplo.test", name: "Administración Demo", role: "admin" },
  { email: "gerencia@ejemplo.test", name: "Gerencia Demo", role: "manager" },
  { email: "atencion@ejemplo.test", name: "Atención Demo", role: "customer_service" },
  { email: "produccion@ejemplo.test", name: "Producción Demo", role: "production" },
  { email: "almacen@ejemplo.test", name: "Almacén Demo", role: "warehouse" },
  { email: "reparto@ejemplo.test", name: "Reparto Demo", role: "delivery" },
] as const;

export const MESSAGE_TEMPLATES = [
  { key: "order_received", name: "Pedido recibido", channel: "EMAIL", subject: "Recibimos tu pedido {{folio}}", body: "Hola {{nombre}}, recibimos tu pedido {{folio}}. Te confirmaremos los detalles en breve.", variables: ["nombre", "folio"] },
  { key: "order_confirmed", name: "Pedido confirmado", channel: "WHATSAPP", subject: null, body: "Hola {{nombre}}, tu pedido {{folio}} está confirmado para el {{fecha}}. Consulta su avance aquí: {{enlace}}", variables: ["nombre", "folio", "fecha", "enlace"] },
  { key: "quote_sent", name: "Cotización enviada", channel: "EMAIL", subject: "Tu cotización {{folio}}", body: "Hola {{nombre}}, adjuntamos la cotización {{folio}}, vigente hasta el {{vigencia}}.", variables: ["nombre", "folio", "vigencia"] },
  { key: "payment_reminder", name: "Recordatorio de saldo", channel: "WHATSAPP", subject: null, body: "Hola {{nombre}}, tu pedido {{folio}} tiene un saldo pendiente de {{saldo}}.", variables: ["nombre", "folio", "saldo"] },
  { key: "order_ready", name: "Pedido listo", channel: "WHATSAPP", subject: null, body: "Hola {{nombre}}, tu pedido {{folio}} está listo.", variables: ["nombre", "folio"] },
] as const;
