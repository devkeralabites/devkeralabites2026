export default function AccountLoading() {
  return (
    <main className="min-h-[70vh] bg-cream px-5 py-14 md:px-[5%]">
      <div className="mx-auto max-w-5xl space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-ink/20 pb-6">
          <div className="space-y-2">
            <div className="h-3 w-28 animate-pulse bg-green/25" />
            <div className="h-12 w-64 animate-pulse bg-ink/12" />
            <div className="h-3.5 w-48 animate-pulse bg-ink/10" />
          </div>
          <div className="h-10 w-28 animate-pulse bg-ink/12" />
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {[0, 1].map((i) => (
            <div
              key={i}
              className="space-y-4 border-2 border-ink/15 bg-paper p-6 shadow-[6px_6px_0_rgba(21,59,39,0.12)]"
            >
              <div className="h-6 w-40 animate-pulse bg-ink/12" />
              <div className="h-16 w-full animate-pulse bg-ink/10" />
              <div className="h-16 w-full animate-pulse bg-ink/10" />
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}

