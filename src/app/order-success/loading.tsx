export default function OrderSuccessLoading() {
  return (
    <main className="min-h-[70vh] bg-cream px-5 py-14 md:px-[5%]">
      <div className="mx-auto max-w-2xl border-2 border-ink/15 bg-paper p-8 shadow-[6px_6px_0_rgba(21,59,39,0.12)]">
        <div className="space-y-4">
          <div className="h-6 w-32 animate-pulse bg-light-green" />
          <div className="h-12 w-3/4 animate-pulse bg-ink/12" />
          <div className="h-24 w-full animate-pulse bg-ink/10" />
          <div className="h-12 w-48 animate-pulse bg-green/35" />
        </div>
      </div>
    </main>
  );
}

