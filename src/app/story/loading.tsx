import {
  MarqueeSkeleton,
  StorySectionSkeleton,
} from "@/components/StorefrontSkeletons";

export default function StoryLoading() {
  return (
    <main>
      <StorySectionSkeleton />
      <MarqueeSkeleton />
      <section className="bg-cream px-5 py-16 md:px-[5%] md:py-24">
        <div className="mb-3 h-3 w-28 animate-pulse bg-ink/12" />
        <div className="mb-12 h-14 w-96 animate-pulse bg-ink/12" />
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="space-y-4 border-2 border-ink/15 bg-paper p-7"
            >
              <div className="h-10 w-12 animate-pulse bg-ink/12" />
              <div className="h-7 w-4/5 animate-pulse bg-ink/12" />
              <div className="space-y-2">
                <div className="h-3.5 w-full animate-pulse bg-ink/10" />
                <div className="h-3.5 w-5/6 animate-pulse bg-ink/10" />
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}

