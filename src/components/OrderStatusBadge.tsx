"use client";

const STEPS = ["placed", "confirmed", "packed", "shipped", "delivered"] as const;

const STATUS_STYLES: Record<string, string> = {
  placed: "bg-cream text-ink border-ink",
  confirmed: "bg-light-green text-ink border-green",
  packed: "bg-yellow text-ink border-ink",
  shipped: "bg-teal text-white border-ink",
  delivered: "bg-green text-white border-ink",
  cancelled: "bg-[#fff0f0] text-[#9a1b1b] border-[#9a1b1b]",
};

export function OrderStatusBadge({ status }: { status: string }) {
  const key = status.toLowerCase();
  const style = STATUS_STYLES[key] || "bg-cream text-ink border-ink";
  return (
    <span
      className={`inline-flex items-center border px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.1em] ${style}`}
    >
      {key}
    </span>
  );
}

export function OrderStatusTracker({ status }: { status: string }) {
  const current = status.toLowerCase();
  if (current === "cancelled") {
    return (
      <p className="mt-3 text-xs font-bold uppercase tracking-[0.08em] text-[#9a1b1b]">
        This order was cancelled.
      </p>
    );
  }

  const activeIndex = Math.max(
    0,
    STEPS.indexOf(current as (typeof STEPS)[number]),
  );

  return (
    <div className="mt-4 grid grid-cols-5 gap-1.5">
      {STEPS.map((step, index) => {
        const done = index <= activeIndex;
        return (
          <div key={step} className="flex flex-col gap-1">
            <div
              className={`h-2 w-full border border-ink transition-colors ${
                done ? "bg-green" : "bg-cream"
              }`}
            />
            <span
              className={`text-[9px] font-extrabold uppercase tracking-[0.06em] sm:text-[10px] ${
                done ? "text-ink" : "text-muted/60"
              }`}
            >
              {step}
            </span>
          </div>
        );
      })}
    </div>
  );
}

