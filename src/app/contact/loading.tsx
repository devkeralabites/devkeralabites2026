export default function ContactLoading() {
  return (
    <main className="bg-cream">
      <section className="border-b border-[rgba(21,59,39,0.22)] bg-light-green px-5 py-14 md:px-[5%] md:py-20">
        <div className="mb-3 h-3 w-36 animate-pulse bg-green/25" />
        <div className="h-14 w-80 animate-pulse bg-ink/15 md:h-20 md:w-[440px]" />
        <div className="mt-4 h-4 w-full max-w-xl animate-pulse bg-ink/12" />
      </section>
      <section className="grid grid-cols-1 gap-8 px-5 py-14 md:grid-cols-2 md:px-[5%]">
        <div className="h-80 border-2 border-ink/15 bg-paper p-6" />
        <div className="h-80 border-2 border-ink/15 bg-paper p-6 shadow-[6px_6px_0_rgba(21,59,39,0.12)]" />
      </section>
    </main>
  );
}

