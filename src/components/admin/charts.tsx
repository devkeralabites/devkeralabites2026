"use client";

import { AdminCard } from "./ui";

export function AdminStatCard({
  label,
  value,
  sublabel,
  accent = "default",
}: {
  label: string;
  value: string | number;
  sublabel?: string;
  accent?: "default" | "green" | "yellow" | "red";
}) {
  const valueClass = {
    default: "text-ink",
    green: "text-green",
    yellow: "text-amber-700",
    red: "text-red-600",
  }[accent];

  return (
    <AdminCard className="p-4">
      <p className="text-xs font-medium text-muted">{label}</p>
      <p className={`mt-1.5 text-2xl font-bold tracking-tight ${valueClass}`}>
        {value}
      </p>
      {sublabel && <p className="mt-1 text-[11px] text-muted">{sublabel}</p>}
    </AdminCard>
  );
}

export function AdminBarChart({
  title,
  subtitle,
  data,
  formatValue = (v) => String(v),
  barColor = "#006a2c",
  emptyMessage = "No database records yet for this period.",
}: {
  title: string;
  subtitle?: string;
  data: Array<{ label: string; value: number; secondary?: string }>;
  formatValue?: (val: number) => string;
  barColor?: string;
  emptyMessage?: string;
}) {
  const max = Math.max(1, ...data.map((d) => d.value));

  return (
    <AdminCard>
      <div className="mb-4 flex items-baseline justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-ink">{title}</h3>
          {subtitle && <p className="text-xs text-muted">{subtitle}</p>}
        </div>
        {data.length > 0 && (
          <span className="text-xs font-medium text-muted">
            Peak: {formatValue(Math.max(...data.map((d) => d.value)))}
          </span>
        )}
      </div>

      {data.length === 0 ? (
        <div className="flex h-44 items-center justify-center rounded-none border border-dashed border-ink/15 bg-cream/35 px-4 text-center text-xs text-muted">
          {emptyMessage}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <div className="flex h-48 min-w-[320px] items-end gap-2 pt-6">
            {data.map((point) => {
              const pct = Math.max(4, Math.round((point.value / max) * 100));
              const shortLabel =
                point.label.length === 10
                  ? point.label.slice(5)
                  : point.label;
              return (
                <div
                  key={point.label}
                  className="group relative flex h-full flex-1 flex-col items-center justify-end gap-1.5"
                >
                  <div className="pointer-events-none absolute -top-1 hidden whitespace-nowrap rounded-none bg-ink px-2 py-0.5 text-[10px] font-medium text-white shadow group-hover:block">
                    {point.label}: {formatValue(point.value)}
                    {point.secondary ? ` (${point.secondary})` : ""}
                  </div>
                  <div className="flex h-full w-full items-end justify-center">
                    <div
                      className="w-full max-w-[36px] rounded-none transition-opacity group-hover:opacity-85"
                      style={{
                        height: `${pct}%`,
                        backgroundColor: barColor,
                      }}
                    />
                  </div>
                  <span className="max-w-full truncate text-[10px] text-muted">
                    {shortLabel}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </AdminCard>
  );
}

export function AdminProgressRow({
  label,
  valueLabel,
  percent,
  color = "#006a2c",
}: {
  label: string;
  valueLabel: string;
  percent: number;
  color?: string;
}) {
  const safePct = Math.min(100, Math.max(0, percent));
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="truncate font-medium text-ink">{label}</span>
        <span className="shrink-0 text-muted">{valueLabel}</span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-none bg-cream">
        <div
          className="h-full rounded-none transition-all"
          style={{ width: `${safePct}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );
}

