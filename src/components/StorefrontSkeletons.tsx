function Shimmer({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse bg-ink/10 ${className}`}
    />
  );
}

export function HeroSkeleton() {
  return (
    <section
      data-no-reveal="true"
      className="grid grid-cols-1 border-b border-[rgba(21,59,39,0.22)] bg-white md:h-[calc(100svh-121px)] md:grid-cols-2 lg:grid-cols-[49%_51%]"
    >
      <div className="flex min-h-[380px] flex-col items-start justify-center gap-5 px-[22px] py-12 md:h-full md:px-[5vw] lg:px-[7vw]">
        <Shimmer className="h-3.5 w-44" />
        <div className="w-full max-w-[540px] space-y-3">
          <Shimmer className="h-14 w-5/6 md:h-20" />
          <Shimmer className="h-14 w-4/6 md:h-20" />
          <Shimmer className="h-14 w-2/5 md:h-20" />
        </div>
        <div className="w-full max-w-[460px] space-y-2 pt-2">
          <Shimmer className="h-4 w-full" />
          <Shimmer className="h-4 w-4/5" />
        </div>
        <Shimmer className="mt-2 h-14 w-52" />
      </div>

      <div className="relative order-first h-[380px] bg-light-green/70 sm:h-[460px] md:order-none md:h-full">
        <Shimmer className="h-full w-full" />
        <div className="absolute right-[8%] top-[8%] h-[90px] w-[90px] animate-pulse rounded-full bg-teal/50 md:h-[112px] md:w-[112px]" />
      </div>
    </section>
  );
}

export function MarqueeSkeleton() {
  return (
    <div className="border-b border-ink bg-yellow px-[5%] py-4">
      <div className="flex items-center justify-between gap-8 overflow-hidden">
        {Array.from({ length: 5 }).map((_, i) => (
          <Shimmer key={i} className="h-4 w-36 shrink-0 bg-ink/15" />
        ))}
      </div>
    </div>
  );
}

export function ProductGridSkeleton({
  count = 6,
  surface = "white",
}: {
  count?: number;
  surface?: "white" | "paper" | "cream";
}) {
  const bg =
    surface === "paper"
      ? "bg-paper"
      : surface === "cream"
        ? "bg-cream"
        : "bg-white";

  return (
    <section className={`${bg} px-5 py-16 md:px-[5%] md:py-24`}>
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-3">
          <Shimmer className="h-3 w-36" />
          <Shimmer className="h-12 w-72 md:h-16 md:w-96" />
        </div>
        <Shimmer className="h-5 w-36" />
      </div>

      <div className="grid grid-cols-2 gap-x-3 gap-y-7 md:grid-cols-3 md:gap-[18px]">
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} className="flex flex-col">
            <Shimmer className="aspect-[1080/1580] w-full" />
            <div className="mt-3 flex items-start justify-between gap-2">
              <div className="space-y-1.5">
                <Shimmer className="h-6 w-32" />
                <Shimmer className="h-3.5 w-24" />
              </div>
              <Shimmer className="h-5 w-12" />
            </div>
            <Shimmer className="mt-3 h-11 w-full" />
          </div>
        ))}
      </div>
    </section>
  );
}

export function StorySectionSkeleton() {
  return (
    <section className="grid grid-cols-1 items-center gap-[55px] bg-teal px-5 py-[75px] md:grid-cols-2 md:px-[5%] md:py-[120px] lg:grid-cols-[46%_46%]">
      <div className="grid place-items-center">
        <div className="h-[min(84vw,380px)] w-[min(84vw,380px)] animate-pulse bg-white/15 md:h-[min(36vw,460px)] md:w-[min(36vw,460px)]" />
      </div>
      <div className="space-y-5">
        <div className="h-3 w-36 animate-pulse bg-yellow/40" />
        <div className="space-y-3">
          <div className="h-12 w-5/6 animate-pulse bg-white/20" />
          <div className="h-12 w-3/5 animate-pulse bg-white/20" />
        </div>
        <div className="space-y-2">
          <div className="h-4 w-full animate-pulse bg-white/15" />
          <div className="h-4 w-4/5 animate-pulse bg-white/15" />
        </div>
        <div className="space-y-3 border-t border-white/20 pt-4">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-6 w-2/3 animate-pulse bg-white/15"
            />
          ))}
        </div>
        <div className="h-12 w-44 animate-pulse bg-white/20" />
      </div>
    </section>
  );
}

export function ProductDetailSkeleton() {
  return (
    <main className="bg-cream px-5 py-10 md:px-[5%] md:py-16">
      <Shimmer className="mb-8 h-4 w-40" />
      <div className="grid grid-cols-1 gap-10 md:grid-cols-2">
        <Shimmer className="aspect-square w-full border-2 border-ink/15" />
        <div className="space-y-5">
          <Shimmer className="h-5 w-24 rounded-full" />
          <Shimmer className="h-14 w-4/5" />
          <Shimmer className="h-4 w-48" />
          <Shimmer className="h-9 w-28" />
          <div className="space-y-2 pt-2">
            <Shimmer className="h-4 w-full" />
            <Shimmer className="h-4 w-11/12" />
            <Shimmer className="h-4 w-3/4" />
          </div>
          <div className="flex gap-3 pt-4">
            <Shimmer className="h-14 w-32" />
            <Shimmer className="h-14 flex-1" />
          </div>
          <Shimmer className="h-24 w-full" />
        </div>
      </div>
    </main>
  );
}

