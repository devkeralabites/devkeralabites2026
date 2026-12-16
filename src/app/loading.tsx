import {
  CrowdPleaserSkeleton,
  HeroSkeleton,
  MarqueeSkeleton,
  NewsletterSkeleton,
  ProductGridSkeleton,
  StorySectionSkeleton,
} from "@/components/StorefrontSkeletons";

export default function HomeLoading() {
  return (
    <main>
      <HeroSkeleton />
      <MarqueeSkeleton />
      <ProductGridSkeleton count={6} surface="white" />
      <ProductGridSkeleton count={4} surface="paper" />
      <StorySectionSkeleton />
      <CrowdPleaserSkeleton />
      <NewsletterSkeleton />
    </main>
  );
}

