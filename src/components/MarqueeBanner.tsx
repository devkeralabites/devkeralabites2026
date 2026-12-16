export function MarqueeBanner({ items }: { items: string[] }) {
  if (items.length === 0) return null;

  const repeated = [...items, ...items, ...items, ...items];

  return (
    <div
      className="overflow-hidden whitespace-nowrap border-b border-ink bg-yellow py-4"
      aria-label="Product qualities"
    >
      <div className="marquee-track font-display text-[17px] font-extrabold uppercase tracking-[0.08em] text-ink">
        {repeated.map((label, index) => (
          <span
            key={`${label}-${index}`}
            className="inline-flex items-center gap-[38px]"
          >
            <span>{label}</span>
            <b className="text-green" aria-hidden="true">
              ✦
            </b>
          </span>
        ))}
      </div>
    </div>
  );
}
