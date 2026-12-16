import {
  MarqueeSkeleton,
  ProductGridSkeleton,
} from "@/components/StorefrontSkeletons";

export default function ShopLoading() {
  return (
    <main>
      <section className="border-b border-[rgba(21,59,39,0.22)] bg-light-green px-5 py-14 md:px-[5%] md:py-20">
        <div className="mb-3 h-3 w-40 animate-pulse bg-ink/15" />
        <div className="h-16 w-80 animate-pulse bg-ink/15 md:h-20 md:w-[440px]" />
        <div className="mt-4 h-4 w-full max-w-xl animate-pulse bg-ink/12" />
      </section>
      <MarqueeSkeleton />
      <ProductGridSkeleton count={6} surface="cream" />
    </main>
  );
}

