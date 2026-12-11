"use client";

import { useState, type FormEvent } from "react";
import { formatRupees } from "@/data/products";
import type { SalesAndPerformanceData } from "@/lib/admin-db";
import { AdminBarChart, AdminStatCard } from "./charts";
import type { NotifyFn } from "./types";
import {
  AdminButton,
  AdminCard,
  AdminField,
  AdminInput,
  AdminLoadingState,
  AdminSelect,
} from "./ui";

const MONTHS = [
  { value: "1", label: "January" },
  { value: "2", label: "February" },
  { value: "3", label: "March" },
  { value: "4", label: "April" },
  { value: "5", label: "May" },
  { value: "6", label: "June" },
  { value: "7", label: "July" },
  { value: "8", label: "August" },
  { value: "9", label: "September" },
  { value: "10", label: "October" },
  { value: "11", label: "November" },
  { value: "12", label: "December" },
];

type SalesRevenueSectionProps = {
  data: SalesAndPerformanceData | null;
  loading: boolean;
  onChange: (next: SalesAndPerformanceData) => void;
  notify: NotifyFn;
};

export function SalesRevenueSection({
  data,
  loading,
  onChange,
  notify,
}: SalesRevenueSectionProps) {
  const [year, setYear] = useState("");
  const [month, setMonth] = useState("");
  const [date, setDate] = useState("");
  const [filtering, setFiltering] = useState(false);

  const runFilter = async (nextYear: string, nextMonth: string, nextDate: string) => {
    setFiltering(true);
    try {
      const qs = new URLSearchParams();
      if (nextDate) {
        qs.set("date", nextDate);
      } else {
        if (nextYear) qs.set("year", nextYear);
        if (nextMonth) qs.set("month", nextMonth);
      }
      const query = qs.toString();
      const res = await fetch(`/api/admin/reports${query ? `?${query}` : ""}`, {
        cache: "no-store",
      });
      if (!res.ok) {
        notify("error", "Could not apply sales filter.");
      } else {
        const json = (await res.json()) as { reports?: SalesAndPerformanceData };
        if (json.reports) onChange(json.reports);
      }
    } catch {
      notify("error", "Network error while filtering sales.");
    } finally {
      setFiltering(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void runFilter(year, month, date);
  };

  const handleReset = () => {
    setYear("");
    setMonth("");
    setDate("");
    void runFilter("", "", "");
  };

  if (loading && !data) {
    return <AdminLoadingState label="Loading sales & revenue reports..." />;
  }
  if (!data) {
    return <AdminLoadingState label="No sales data loaded." />;
  }

  const { summary, dailyRevenue, monthlyRevenue, availableYears } = data;
  const hasFilter = Boolean(year || month || date);

  return (
    <div className="space-y-6">
      <AdminCard className="p-4">
        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 items-end gap-3 sm:grid-cols-2 lg:grid-cols-5"
        >
          <AdminField label="Year">
            <AdminSelect
              value={year}
              onChange={(e) => {
                setYear(e.target.value);
                if (e.target.value) setDate("");
              }}
            >
              <option value="">All Years</option>
              {availableYears.map((y) => (
                <option key={y} value={String(y)}>
                  {y}
                </option>
              ))}
            </AdminSelect>
          </AdminField>

          <AdminField label="Month">
            <AdminSelect
              value={month}
              onChange={(e) => {
                setMonth(e.target.value);
                if (e.target.value) setDate("");
              }}
            >
              <option value="">All Months</option>
              {MONTHS.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </AdminSelect>
          </AdminField>

          <AdminField label="Specific Date">
            <AdminInput
              type="date"
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
                if (e.target.value) {
                  setYear("");
                  setMonth("");
                }
              }}
            />
          </AdminField>

          <div className="flex gap-2 lg:col-span-2 lg:justify-end">
            <AdminButton type="submit" variant="primary" disabled={filtering}>
              {filtering ? "Filtering..." : "Apply Filter"}
            </AdminButton>
            {hasFilter && (
              <AdminButton
                variant="secondary"
                disabled={filtering}
                onClick={handleReset}
              >
                Reset
              </AdminButton>
            )}
          </div>
        </form>
      </AdminCard>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AdminStatCard
          label="Gross Revenue (Non-Cancelled)"
          value={formatRupees(summary.grossRevenueInr)}
          sublabel={`${summary.totalOrders} total orders`}
          accent="green"
        />
        <AdminStatCard
          label="Collected (Paid)"
          value={formatRupees(summary.paidRevenueInr)}
          sublabel={`Pending: ${formatRupees(summary.pendingRevenueInr)}`}
        />
        <AdminStatCard
          label="Average Order Value"
          value={formatRupees(summary.averageOrderValueInr)}
          sublabel={`Failed payments: ${formatRupees(summary.failedRevenueInr)}`}
        />
        <AdminStatCard
          label="Total Units Sold"
          value={summary.totalUnitsSold.toLocaleString("en-IN")}
          sublabel="Across all non-cancelled orders"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <AdminBarChart
          title={hasFilter ? "Daily Revenue (Filtered)" : "Daily Revenue (Last 30 Days)"}
          subtitle="Grouped by order creation date"
          data={dailyRevenue.map((d) => ({
            label: d.label,
            value: d.revenueInr,
            secondary: `${d.orders} orders`,
          }))}
          formatValue={(v) => formatRupees(v)}
          emptyMessage="No sales recorded for this period."
        />
        <AdminBarChart
          title={hasFilter ? "Monthly Revenue (Filtered)" : "Monthly Revenue (Last 12 Months)"}
          subtitle="Month-over-month sales totals"
          data={monthlyRevenue.map((m) => ({
            label: m.label,
            value: m.revenueInr,
            secondary: `${m.orders} orders`,
          }))}
          formatValue={(v) => formatRupees(v)}
          barColor="#153b27"
          emptyMessage="No monthly revenue data for this period."
        />
      </div>

      <AdminCard>
        <h3 className="mb-3 text-sm font-semibold text-ink">
          Monthly Breakdown Table
        </h3>
        {monthlyRevenue.length === 0 ? (
          <p className="py-6 text-center text-xs text-muted">
            No monthly order records for this filter.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-ink/10 text-muted">
                <tr>
                  <th className="py-2 pr-4 font-semibold">Month</th>
                  <th className="py-2 pr-4 font-semibold">Orders</th>
                  <th className="py-2 text-right font-semibold">Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/10">
                {monthlyRevenue.map((row) => (
                  <tr key={row.label}>
                    <td className="py-2.5 pr-4 font-medium text-ink">
                      {row.label}
                    </td>
                    <td className="py-2.5 pr-4 text-muted">{row.orders}</td>
                    <td className="py-2.5 text-right font-semibold text-green">
                      {formatRupees(row.revenueInr)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </AdminCard>
    </div>
  );
}
