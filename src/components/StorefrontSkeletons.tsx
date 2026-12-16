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
      className="relative grid grid-cols-1 overflow-hidden border-b border-[rgba(21,59,39,0.22)] bg-[#fffaf0] md:h-[calc(100svh-121px)] md:grid-cols-2 lg:grid-cols-[49%_51%]"
    >
      <div className="relative z-20 flex min-h-[380px] flex-col items-start justify-center gap-4 px-[22px] py-10 md:h-full md:min-h-0 md:px-[5vw] md:py-6 lg:px-[7vw]">
        <svg
          aria-hidden="true"
          viewBox="0 0 240 240"
          className="pointer-events-none absolute -right-14 -top-12 z-0 h-[280px] w-[280px] select-none opacity-35 md:-right-10 md:top-8 md:h-[360px] md:w-[360px]"
        >
          <polygon
            points="120,18 224,202 16,202"
            fill="#f5c52e"
            stroke="#f5c52e"
            strokeWidth="12"
            strokeLinejoin="round"
          />
        </svg>
        <svg
          aria-hidden="true"
          viewBox="0 0 240 240"
          className="pointer-events-none absolute -bottom-16 -left-16 z-0 h-[220px] w-[220px] select-none opacity-30 md:-bottom-14 md:-left-12 md:h-[290px] md:w-[290px]"
        >
          <polygon
            points="120,18 224,202 16,202"
            fill="#f5c52e"
            stroke="#f5c52e"
            strokeWidth="12"
            strokeLinejoin="round"
          />
        </svg>

        <div className="relative z-10 flex w-full flex-col items-start">
          <Shimmer className="mb-[18px] h-3.5 w-44 bg-green/25" />
          <div className="w-full max-w-[540px] space-y-2.5">
            <Shimmer className="h-12 w-5/6 bg-ink/12 md:h-16" />
            <Shimmer className="h-12 w-4/6 bg-ink/12 md:h-16" />
            <Shimmer className="h-12 w-2/5 bg-ink/12 md:h-16" />
          </div>
          <div className="my-5 w-full max-w-[480px] space-y-2 md:my-4">
            <Shimmer className="h-4 w-full" />
            <Shimmer className="h-4 w-4/5" />
          </div>
          <Shimmer className="h-14 w-52 bg-green/35 shadow-[5px_5px_0_rgba(21,59,39,0.12)]" />
        </div>
      </div>

      <div className="relative flex h-[380px] items-end justify-center px-4 pt-4 pb-0 sm:h-[460px] md:h-full md:min-h-0 md:px-8 md:pt-6 md:pb-0">
        <svg
          aria-hidden="true"
          viewBox="0 0 240 240"
          className="pointer-events-none absolute -right-10 -top-8 z-0 h-[280px] w-[280px] select-none opacity-40 md:right-4 md:top-6 md:h-[400px] md:w-[400px]"
        >
          <polygon
            points="120,18 224,202 16,202"
            fill="#f5c52e"
            stroke="#f5c52e"
            strokeWidth="12"
            strokeLinejoin="round"
          />
        </svg>
        <svg
          aria-hidden="true"
          viewBox="0 0 240 240"
          className="pointer-events-none absolute -bottom-12 -left-10 z-0 h-[220px] w-[220px] select-none opacity-35 md:bottom-4 md:left-4 md:h-[310px] md:w-[310px]"
        >
          <polygon
            points="120,18 224,202 16,202"
            fill="#f5c52e"
            stroke="#f5c52e"
            strokeWidth="12"
            strokeLinejoin="round"
          />
        </svg>

        <div className="relative z-10 flex h-full w-full items-end justify-center">
          <Shimmer className="h-[88%] w-[72%] max-w-[440px] rounded-t-3xl bg-ink/8" />
        </div>
        <div className="absolute right-[8%] top-[8%] z-20 h-[90px] w-[90px] rotate-9 animate-pulse rounded-full bg-teal/55 shadow-[4px_4px_0_rgba(21,59,39,0.14)] md:h-[112px] md:w-[112px]" />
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

export function CrowdPleaserSkeleton() {
  return (
    <section className="grid min-h-[650px] grid-cols-1 items-center justify-between gap-[60px] border-t-4 border-brand-green bg-light-green px-5 py-[75px] md:grid-cols-[40%_58%] md:px-[5%] md:py-20 lg:grid-cols-[42%_55%]">
      <div className="max-w-[510px] space-y-5">
        <Shimmer className="h-3 w-36 bg-green/25" />
        <div className="space-y-2.5">
          <Shimmer className="h-14 w-5/6 bg-ink/15 md:h-20" />
          <Shimmer className="h-14 w-1/2 bg-ink/15 md:h-20" />
        </div>
        <div className="space-y-2 pt-1">
          <Shimmer className="h-4 w-full" />
          <Shimmer className="h-4 w-4/5" />
        </div>
        <Shimmer className="h-14 w-56 bg-ink/25 shadow-[5px_5px_0_var(--color-warm-shadow)]" />
      </div>

      <div className="relative h-[420px] border-2 border-ink/25 bg-[#f5d06c]/75 shadow-[9px_9px_0_rgba(21,59,39,0.18)] md:h-[500px]">
        <Shimmer className="h-full w-full bg-ink/8" />
      </div>
    </section>
  );
}

export function NewsletterSkeleton() {
  return (
    <section className="grid grid-cols-1 items-end gap-[35px] bg-yellow px-5 py-[75px] md:grid-cols-2 md:gap-[8%] md:px-[5%]">
      <div className="space-y-4">
        <Shimmer className="h-3 w-36 bg-green/25" />
        <Shimmer className="h-14 w-4/5 bg-ink/15 md:h-20" />
        <Shimmer className="h-4 w-5/6 bg-ink/12" />
      </div>
      <div className="flex items-center justify-between border-b-2 border-ink/25 py-4">
        <Shimmer className="h-5 w-48 bg-ink/12" />
        <Shimmer className="h-5 w-6 bg-ink/15" />
      </div>
    </section>
  );
}

export function ProductDetailSkeleton() {
  return (
    <main className="bg-cream pb-28 md:pb-0">
      <section className="grid grid-cols-1 bg-paper md:grid-cols-2">
        <div className="relative flex flex-col-reverse items-center justify-center gap-4 p-0 md:min-h-[760px] md:flex-row md:items-start md:justify-center md:gap-4 md:px-8 md:py-10">
          <div className="flex shrink-0 flex-row items-center justify-center gap-3 px-4 pb-6 md:flex-col md:items-start md:justify-start md:p-0">
            {[0, 1, 2].map((i) => (
              <Shimmer
                key={i}
                className="h-20 w-20 rounded-md border-2 border-ink/15 md:h-24 md:w-24"
              />
            ))}
          </div>
          <Shimmer className="aspect-[4/5] w-full md:h-[680px] md:w-[460px]" />
        </div>

        <div className="flex flex-col justify-center bg-paper px-5 py-10 md:px-[6vw] md:py-16">
          <div className="mb-3 flex flex-wrap items-center gap-3">
            <Shimmer className="h-3.5 w-32 bg-green/25" />
            <Shimmer className="h-5 w-20 rounded-full bg-light-green" />
            <Shimmer className="h-3.5 w-24" />
          </div>
          <Shimmer className="h-14 w-4/5 md:h-16" />
          <Shimmer className="mt-3 h-4 w-48" />
          <Shimmer className="mt-6 h-10 w-36" />
          <div className="mt-6 flex flex-wrap gap-2">
            <Shimmer className="h-10 w-28" />
            <Shimmer className="h-10 w-28" />
          </div>
          <div className="mt-6 space-y-2">
            <Shimmer className="h-4 w-full" />
            <Shimmer className="h-4 w-11/12" />
            <Shimmer className="h-4 w-3/4" />
          </div>
          <div className="mt-8 flex flex-wrap gap-4">
            <Shimmer className="h-14 w-36" />
            <Shimmer className="h-14 flex-1 bg-green/35" />
            <Shimmer className="h-14 w-full bg-yellow/60" />
          </div>
        </div>
      </section>

      <ProductGridSkeleton count={4} surface="cream" />
    </main>
  );
}

