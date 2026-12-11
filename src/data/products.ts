export type ProductCategory = "chips" | "jars" | "sweets";
export type SpiceLevel = "mild" | "medium" | "fiery" | "sweet";

export type Product = {
  id: number;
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
  accent: string;
  badge?: string;
  stock: number;
  isFeatured: boolean;
  ingredients: string;
};

export function formatRupees(amount: number): string {
  return `₹${amount.toLocaleString("en-IN")}`;
}
