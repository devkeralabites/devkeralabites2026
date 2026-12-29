import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductDetailClient } from "@/components/ProductDetailClient";
import { getCatalogProducts, getProductBySlugFromDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlugFromDb(slug);
  if (!product) {
    return { title: "Product not found" };
  }
  return {
    title: `${product.name} (${product.weightLabel})`,
    description: product.description,
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const allProducts = await getCatalogProducts();
  const product =
    allProducts.find((item) => item.slug === slug) ??
    (await getProductBySlugFromDb(slug));

  if (!product) {
    notFound();
  }

  const related = allProducts
    .filter((item) => item.id !== product.id)
    .slice(0, 4);

  return <ProductDetailClient product={product} related={related} />;
}

