export default function CheckoutLoading() {
  return (
    <main className="min-h-[75vh] bg-cream px-5 py-12 md:px-[5%]">
      <div className="mx-auto max-w-6xl space-y-8">
        <div className="space-y-2">
          <div className="h-3 w-32 animate-pulse bg-green/25" />
          <div className="h-14 w-64 animate-pulse bg-ink/12" />
        </div>
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.35fr_1fr]">
          <div className="space-y-4 border-2 border-ink/15 bg-paper p-6">
            <div className="h-6 w-48 animate-pulse bg-ink/12" />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="h-12 w-full animate-pulse bg-ink/10" />
              ))}
            </div>
            <div className="h-12 w-full animate-pulse bg-ink/10" />
          </div>
          <div className="space-y-4 border-2 border-ink/15 bg-paper p-6 shadow-[6px_6px_0_rgba(21,59,39,0.12)]">
            <div className="h-6 w-40 animate-pulse bg-ink/12" />
            <div className="h-24 w-full animate-pulse bg-ink/10" />
            <div className="h-14 w-full animate-pulse bg-green/35" />
          </div>
        </div>
      </div>
    </main>
  );
}

