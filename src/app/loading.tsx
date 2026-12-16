import {
  HeroSkeleton,
  MarqueeSkeleton,
  ProductGridSkeleton,
  StorySectionSkeleton,
} from "@/components/StorefrontSkeletons";

export default function HomeLoading() {
  return (
    <main>
      <HeroSkeleton />
      <MarqueeSkeleton />
      <ProductGridSkeleton count={6} surface="white" />
      <StorySectionSkeleton />
    </main>
  );
}

