import { StorefrontPage } from "@/components/StorefrontPage";
import {
  getCatalogProducts,
  getHeroHighlightsFromDb,
  getSiteContentFromDb,
} from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [products, siteContent, highlights] = await Promise.all([
    getCatalogProducts(),
    getSiteContentFromDb(),
    getHeroHighlightsFromDb(),
  ]);

  return (
    <StorefrontPage
      products={products}
      siteContent={siteContent}
      highlights={highlights}
    />
  );
}
