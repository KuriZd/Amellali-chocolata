/** DTO serializables (sin Decimal) para componentes de cliente. Los importes viajan como string. */
export interface CategoryDTO {
  id: string;
  slug: string;
  name: string;
  productCount: number;
}

export interface ProductImageDTO {
  url: string;
  alt: string;
}

export interface ProductCardDTO {
  id: string;
  slug: string;
  name: string;
  shortDescription: string | null;
  categorySlug: string;
  categoryName: string;
  fromPrice: string;
  hasVariants: boolean;
  isAvailable: boolean;
  isSeasonal: boolean;
  isCustomizable: boolean;
  servings: number | null;
  image: ProductImageDTO | null;
}

export interface VariantDTO {
  id: string;
  name: string;
  servings: number | null;
  priceDelta: string;
  isDefault: boolean;
}

export type OptionTypeDTO = "SIZE" | "FLAVOR" | "FILLING" | "FROSTING" | "DECORATION";

export interface OptionDTO {
  id: string;
  type: OptionTypeDTO;
  name: string;
  priceDelta: string;
}

export interface ProductDetailDTO extends ProductCardDTO {
  description: string | null;
  basePrice: string;
  prepTimeHours: number;
  storageInstructions: string | null;
  highlightedIngredients: string | null;
  allergens: string[];
  variants: VariantDTO[];
  options: OptionDTO[];
  images: ProductImageDTO[];
}

export const OPTION_TYPE_LABELS: Record<OptionTypeDTO, string> = {
  SIZE: "Tamaño",
  FLAVOR: "Sabor",
  FILLING: "Relleno",
  FROSTING: "Cobertura",
  DECORATION: "Decoración",
};
