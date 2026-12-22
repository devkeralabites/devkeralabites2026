import { ProductGridSkeleton } from "@/components/StorefrontSkeletons";

export default function ShopLoading() {
  return (
    <main>
      <ProductGridSkeleton count={8} surface="cream" />
    </main>
  );
}

