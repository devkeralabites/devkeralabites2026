import type { Metadata } from "next";
import { ShopCatalogClient } from "@/components/ShopCatalogClient";
import { getCatalogProducts } from "@/lib/db";

export const metadata: Metadata = {
  title: "Shop All Kerala Snacks",
  description:
    "Browse Kerala Bites banana chips, spicy potato sticks, jackfruit chips, maduraseva, and traditional sesame sweets.",
};

export const dynamic = "force-dynamic";

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string }>;
}) {
  const params = await searchParams;
  const products = await getCatalogProducts();

  return (
    <main>
      <ShopCatalogClient
        key={`${params.category || "all"}-${params.q || ""}`}
        products={products}
        initialCategory={params.category || "all"}
        initialQuery={params.q || ""}
      />
    </main>
  );
}

