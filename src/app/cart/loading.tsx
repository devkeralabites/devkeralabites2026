export default function CartLoading() {
  return (
    <main className="min-h-[70vh] bg-cream px-5 py-14 md:px-[5%]">
      <div className="mx-auto max-w-5xl space-y-8">
        <div className="space-y-2">
          <div className="h-3 w-24 animate-pulse bg-green/25" />
          <div className="h-14 w-56 animate-pulse bg-ink/12" />
        </div>
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.5fr_1fr]">
          <div className="space-y-4">
            {[0, 1].map((i) => (
              <div
                key={i}
                className="flex gap-4 border-2 border-ink/15 bg-paper p-4"
              >
                <div className="h-24 w-20 shrink-0 animate-pulse bg-ink/10" />
                <div className="flex-1 space-y-2.5">
                  <div className="h-5 w-48 animate-pulse bg-ink/12" />
                  <div className="h-3.5 w-32 animate-pulse bg-ink/10" />
                  <div className="h-9 w-28 animate-pulse bg-ink/10" />
                </div>
              </div>
            ))}
          </div>
          <div className="h-64 border-2 border-ink/15 bg-paper p-6 shadow-[6px_6px_0_rgba(21,59,39,0.12)]">
            <div className="space-y-4">
              <div className="h-6 w-36 animate-pulse bg-ink/12" />
              <div className="h-4 w-full animate-pulse bg-ink/10" />
              <div className="h-4 w-5/6 animate-pulse bg-ink/10" />
              <div className="mt-6 h-14 w-full animate-pulse bg-green/35" />
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

