"use client";

import { AdminCard } from "./ui";

function Bar({ className = "" }: { className?: string }) {
  return (
    <div
      className={`animate-pulse rounded-none bg-ink/10 ${className}`}
      aria-hidden="true"
    />
  );
}

export function AdminAppSkeleton() {
  return (
    <div className="flex min-h-screen bg-cream/55">
      <aside className="hidden w-64 shrink-0 border-r border-ink/15 bg-ink p-5 lg:block">
        <div className="space-y-2 border-b border-white/10 pb-4">
          <div className="h-4 w-32 animate-pulse rounded-none bg-white/15" />
          <div className="h-3 w-40 animate-pulse rounded-none bg-white/10" />
        </div>
        <div className="mt-6 space-y-6">
          {[3, 5, 4].map((rows, gIdx) => (
            <div key={gIdx} className="space-y-2">
              <div className="h-2.5 w-24 animate-pulse rounded-none bg-footer-heading/30" />
              {Array.from({ length: rows }).map((_, i) => (
                <div
                  key={i}
                  className="h-8 w-full animate-pulse rounded-none bg-white/8"
                />
              ))}
            </div>
          ))}
        </div>
      </aside>
      <div className="flex flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-ink/12 bg-white px-6 py-4">
          <div className="space-y-1.5">
            <Bar className="h-5 w-44" />
            <Bar className="h-3 w-64" />
          </div>
          <div className="flex gap-2">
            <Bar className="h-8 w-20 rounded-none" />
            <Bar className="h-8 w-20 rounded-none" />
          </div>
        </header>
        <main className="w-full flex-1 px-5 py-6 md:px-8">
          <OverviewSkeleton />
        </main>
      </div>
    </div>
  );
}

export function StatCardsSkeleton({
  count = 4,
  colsClass = "sm:grid-cols-2 xl:grid-cols-4",
}: {
  count?: number;
  colsClass?: string;
}) {
  return (
    <div className={`grid grid-cols-1 gap-4 ${colsClass}`}>
      {Array.from({ length: count }).map((_, i) => (
        <AdminCard key={i} className="p-4">
          <Bar className="h-3 w-28" />
          <Bar className="mt-3 h-7 w-24" />
          <Bar className="mt-2 h-2.5 w-36" />
        </AdminCard>
      ))}
    </div>
  );
}

function ChartCardSkeleton() {
  return (
    <AdminCard>
      <div className="mb-4 flex items-center justify-between">
        <div className="space-y-1.5">
          <Bar className="h-4 w-44" />
          <Bar className="h-3 w-56" />
        </div>
        <Bar className="h-3 w-20" />
      </div>
      <div className="flex h-48 items-end gap-3 pt-4">
        {[40, 68, 52, 85, 60, 74, 48, 90, 64, 55].map((h, i) => (
          <div key={i} className="flex h-full flex-1 flex-col justify-end gap-2">
            <div
              className="w-full animate-pulse rounded-none bg-ink/10"
              style={{ height: `${h}%` }}
            />
            <Bar className="mx-auto h-2 w-7" />
          </div>
        ))}
      </div>
    </AdminCard>
  );
}

export function OverviewSkeleton() {
  return (
    <div className="space-y-6">
      <StatCardsSkeleton count={8} />
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <ChartCardSkeleton />
        </div>
        <AdminCard className="space-y-4">
          <div className="flex items-center justify-between">
            <Bar className="h-4 w-36" />
            <Bar className="h-7 w-16 rounded-none" />
          </div>
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="space-y-1.5">
              <div className="flex justify-between">
                <Bar className="h-3 w-20" />
                <Bar className="h-3 w-24" />
              </div>
              <Bar className="h-2 w-full rounded-none" />
            </div>
          ))}
        </AdminCard>
      </div>
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {[0, 1].map((card) => (
          <AdminCard key={card} className="space-y-3">
            <div className="flex items-center justify-between">
              <Bar className="h-4 w-36" />
              <Bar className="h-7 w-24 rounded-none" />
            </div>
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="flex items-center justify-between border-t border-ink/8 pt-3"
              >
                <div className="space-y-1.5">
                  <Bar className="h-3.5 w-32" />
                  <Bar className="h-2.5 w-44" />
                </div>
                <Bar className="h-5 w-16 rounded-none" />
              </div>
            ))}
          </AdminCard>
        ))}
      </div>
    </div>
  );
}

export function SalesRevenueSkeleton() {
  return (
    <div className="space-y-6">
      <AdminCard className="p-4">
        <div className="grid grid-cols-1 items-end gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {[0, 1, 2].map((i) => (
            <div key={i} className="space-y-1.5">
              <Bar className="h-3 w-16" />
              <Bar className="h-9 w-full rounded-none" />
            </div>
          ))}
          <div className="flex justify-end gap-2 lg:col-span-2">
            <Bar className="h-9 w-28 rounded-none" />
          </div>
        </div>
      </AdminCard>
      <StatCardsSkeleton count={4} />
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <ChartCardSkeleton />
        <ChartCardSkeleton />
      </div>
      <AdminCard className="space-y-3">
        <Bar className="h-4 w-40" />
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="flex items-center justify-between border-t border-ink/8 pt-3"
          >
            <Bar className="h-3 w-24" />
            <Bar className="h-3 w-16" />
            <Bar className="h-3 w-20" />
          </div>
        ))}
      </AdminCard>
    </div>
  );
}

export function OrdersSkeleton() {
  return (
    <div className="space-y-4">
      {Array.from({ length: 3 }).map((_, i) => (
        <AdminCard key={i} className="space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-ink/10 pb-4">
            <div className="space-y-2">
              <Bar className="h-4 w-36" />
              <Bar className="h-3 w-64" />
              <Bar className="h-3 w-52" />
            </div>
            <div className="flex items-center gap-3">
              <Bar className="h-6 w-20 rounded-none" />
              <Bar className="h-9 w-28 rounded-none" />
            </div>
          </div>
          <div className="flex items-center justify-between">
            <div className="space-y-1.5">
              <Bar className="h-3 w-48" />
              <Bar className="h-3 w-40" />
            </div>
            <div className="space-y-1.5 text-right">
              <Bar className="ml-auto h-3 w-24" />
              <Bar className="ml-auto h-5 w-20" />
            </div>
          </div>
        </AdminCard>
      ))}
    </div>
  );
}

export function TableRowsSkeleton({
  rows = 6,
  withThumb = false,
}: {
  rows?: number;
  withThumb?: boolean;
}) {
  return (
    <AdminCard className="overflow-hidden p-0">
      <div className="border-b border-ink/10 bg-cream/45 px-4 py-3">
        <div className="flex items-center justify-between gap-4">
          <Bar className="h-3 w-28" />
          <Bar className="h-3 w-20" />
          <Bar className="h-3 w-20" />
          <Bar className="h-3 w-20" />
          <Bar className="h-3 w-24" />
        </div>
      </div>
      <div className="divide-y divide-ink/10">
        {Array.from({ length: rows }).map((_, i) => (
          <div
            key={i}
            className="flex items-center justify-between gap-4 px-4 py-3.5"
          >
            <div className="flex flex-1 items-center gap-3">
              {withThumb && <Bar className="h-12 w-12 shrink-0 rounded-none" />}
              <div className="space-y-1.5">
                <Bar className="h-3.5 w-36" />
                <Bar className="h-2.5 w-28" />
              </div>
            </div>
            <Bar className="hidden h-3 w-16 sm:block" />
            <Bar className="h-3.5 w-14" />
            <Bar className="hidden h-5 w-20 rounded-none md:block" />
            <div className="flex gap-2">
              <Bar className="h-7 w-14 rounded-none" />
              <Bar className="h-7 w-14 rounded-none" />
            </div>
          </div>
        ))}
      </div>
    </AdminCard>
  );
}

export function CategoriesSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: 3 }).map((_, i) => (
        <AdminCard key={i} className="space-y-4">
          <div className="flex items-start justify-between">
            <div className="space-y-1.5">
              <Bar className="h-4 w-32" />
              <Bar className="h-3 w-16" />
            </div>
            <Bar className="h-5 w-14 rounded-none" />
          </div>
          <div className="space-y-1.5">
            <Bar className="h-3 w-full" />
            <Bar className="h-3 w-4/5" />
          </div>
          <Bar className="h-3 w-28" />
          <div className="flex gap-2 border-t border-ink/10 pt-3">
            <Bar className="h-8 w-14 rounded-none" />
            <Bar className="h-8 w-16 rounded-none" />
          </div>
        </AdminCard>
      ))}
    </div>
  );
}

export function ContentSectionSkeleton() {
  return (
    <div className="space-y-8">
      {[0, 1].map((g) => (
        <div key={g} className="space-y-3">
          <div className="flex items-center justify-between border-b border-ink/15 pb-2.5">
            <div className="space-y-1.5">
              <Bar className="h-4 w-40" />
              <Bar className="h-3 w-64" />
            </div>
            <Bar className="h-8 w-20 rounded-none" />
          </div>
          {[0, 1].map((i) => (
            <AdminCard key={i}>
              <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                <div className="flex flex-1 gap-4">
                  {g === 0 && <Bar className="h-24 w-32 shrink-0 rounded-none" />}
                  <div className="flex-1 space-y-2">
                    <Bar className="h-5 w-16 rounded-none" />
                    <Bar className="h-4 w-56" />
                    <Bar className="h-3 w-full max-w-md" />
                  </div>
                </div>
                <div className="flex gap-2">
                  <Bar className="h-8 w-16 rounded-none" />
                  <Bar className="h-8 w-16 rounded-none" />
                </div>
              </div>
            </AdminCard>
          ))}
        </div>
      ))}
    </div>
  );
}

export function SettingsSkeleton() {
  return (
    <div className="space-y-6">
      {[0, 1].map((g) => (
        <AdminCard key={g} className="space-y-4">
          <Bar className="h-4 w-36" />
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="space-y-1.5">
                <Bar className="h-3 w-28" />
                <Bar className="h-9 w-full rounded-none" />
              </div>
            ))}
          </div>
        </AdminCard>
      ))}
    </div>
  );
}

