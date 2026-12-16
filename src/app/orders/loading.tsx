export default function OrdersLoading() {
  return (
    <main className="min-h-[70vh] bg-cream px-5 py-14 md:px-[5%]">
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="space-y-2">
          <div className="h-3 w-28 animate-pulse bg-green/25" />
          <div className="h-14 w-72 animate-pulse bg-ink/12" />
        </div>
        <div className="space-y-4 border-2 border-ink/15 bg-paper p-6 shadow-[6px_6px_0_rgba(21,59,39,0.12)]">
          <div className="h-12 w-full animate-pulse bg-ink/10" />
          <div className="h-12 w-40 animate-pulse bg-green/35" />
        </div>
      </div>
    </main>
  );
}

