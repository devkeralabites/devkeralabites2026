import { StorefrontPage } from "@/components/StorefrontPage";
import { getCatalogProducts, getSiteContentFromDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [products, siteContent] = await Promise.all([
    getCatalogProducts(),
    getSiteContentFromDb(),
  ]);

  return <StorefrontPage products={products} siteContent={siteContent} />;
}
