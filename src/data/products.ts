export type ProductCategory = "chips" | "jars" | "sweets";
export type SpiceLevel = "mild" | "medium" | "fiery" | "sweet";

export type ProductVariant = {
  id?: number;
  weightLabel: string;
  price: number;
  compareAtPrice?: number;
  stock: number;
};

export type Product = {
  id: number;
  productCode: string;
  slug: string;
  name: string;
  subtitle: string;
  description: string;
  category: ProductCategory;
  spiceLevel: SpiceLevel;
  weightLabel: string;
  price: number;
  compareAtPrice?: number;
  image: string;
  images: string[];
  variants: ProductVariant[];
  accent: string;
  badge?: string;
  stock: number;
  isFeatured: boolean;
  ingredients: string;
};

export function formatRupees(amount: number): string {
  return `₹${amount.toLocaleString("en-IN")}`;
}
