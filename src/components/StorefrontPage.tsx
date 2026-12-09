"use client";

import { useCart } from "@/context/CartContext";
import { jarProducts, signatureProducts } from "@/data/products";
import { CrowdPleaserSection } from "./CrowdPleaserSection";
import { HeroSection } from "./HeroSection";
import { MarqueeBanner } from "./MarqueeBanner";
import { NewsletterSection } from "./NewsletterSection";
import { ProductsSection } from "./ProductsSection";
import { StorySection } from "./StorySection";

export function StorefrontPage() {
  const { addToCart } = useCart();

  return (
    <main id="top">
      <HeroSection />
      <MarqueeBanner />

      <ProductsSection
        id="shop"
        eyebrow="Pick your crunch"
        title="Meet the flavor fam."
        actionLabel="Explore snack jars"
        actionHref="/shop?category=jars"
        items={signatureProducts}
        surface="cream"
        onAdd={(product) => addToCart(product, 1, true)}
      />

      <ProductsSection
        id="more-snacks"
        headingId="more-snacks-heading"
        eyebrow="The snack jar collection"
        title="More Kerala Bites."
        description="Spicy potato sticks, crisp jackfruit chips, and traditional sesame sweets."
        actionLabel="View full catalog"
        actionHref="/shop"
        items={jarProducts}
        jars
        surface="paper"
        onAdd={(product) => addToCart(product, 1, true)}
      />

      <StorySection />
      <CrowdPleaserSection />
      <NewsletterSection />
    </main>
  );
}
