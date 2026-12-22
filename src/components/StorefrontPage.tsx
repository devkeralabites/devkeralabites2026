"use client";

import { useCart } from "@/context/CartContext";
import type { Product } from "@/data/products";
import type { HeroHighlightItem, SiteContentBundle } from "@/lib/db";
import { BackToTopButton } from "./BackToTopButton";
import { CrowdPleaserSection } from "./CrowdPleaserSection";
import { HeroHighlightsStrip } from "./HeroHighlightsStrip";
import { HeroSection } from "./HeroSection";
import { MarqueeBanner } from "./MarqueeBanner";
import { NewsletterSection } from "./NewsletterSection";
import { ProductsSection } from "./ProductsSection";
import { StorySection } from "./StorySection";

type StorefrontPageProps = {
  products: Product[];
  siteContent: SiteContentBundle;
  highlights: HeroHighlightItem[];
};

export function StorefrontPage({
  products,
  siteContent,
  highlights,
}: StorefrontPageProps) {
  const { addToCart } = useCart();

  const signatureProducts = products.filter((item) => item.isFeatured);
  const jarProducts = products.filter((item) => !item.isFeatured);
  const marqueeItems = (siteContent.bySection.marquee ?? [])
    .map((item) => item.title)
    .filter((label): label is string => Boolean(label));

  return (
    <main id="top">
      <HeroSection items={siteContent.bySection.hero ?? []} />
      <MarqueeBanner items={marqueeItems} />

      <ProductsSection
        id="shop"
        eyebrow="Pick your crunch"
        title="Meet the flavor fam."
        actionLabel="Explore snack jars"
        actionHref="/shop?category=jars"
        mobileViewAllHref="/shop?category=chips"
        items={signatureProducts}
        surface="white"
        onAdd={(product) => addToCart(product, 1, true)}
      />

      <HeroHighlightsStrip items={highlights} />

      <ProductsSection
        id="more-snacks"
        headingId="more-snacks-heading"
        eyebrow="The snack jar collection"
        title="More Kerala Bites."
        description="Spicy potato sticks, crisp jackfruit chips, and traditional sesame sweets."
        actionLabel="View full catalog"
        actionHref="/shop"
        mobileViewAllHref="/shop?category=jars"
        items={jarProducts}
        jars
        surface="paper"
        onAdd={(product) => addToCart(product, 1, true)}
      />

      <StorySection
        content={siteContent.byKey.home_story}
        principles={siteContent.bySection.principles ?? []}
      />
      <CrowdPleaserSection content={siteContent.byKey.crowd_pleaser} />
      <NewsletterSection content={siteContent.byKey.home_newsletter} />
      <BackToTopButton />
    </main>
  );
}
