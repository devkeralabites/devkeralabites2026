"use client";

import { OrderStatusBadge } from "@/components/OrderStatusBadge";
import { formatRupees } from "@/data/products";
import type { OverviewDashboardData } from "@/lib/admin-db";
import {
  AdminBarChart,
  AdminProgressRow,
  AdminStatCard,
} from "./charts";
import type { AdminSectionId } from "./types";
import {
  AdminBadge,
  AdminButton,
  AdminCard,
  AdminLoadingState,
} from "./ui";

type OverviewSectionProps = {
  data: OverviewDashboardData | null;
  loading: boolean;
  onNavigate: (section: AdminSectionId) => void;
};

export function OverviewSection({
  data,
  loading,
  onNavigate,
}: OverviewSectionProps) {
  if (loading && !data) {
    return <AdminLoadingState label="Loading dashboard overview..." />;
  }
  if (!data) {
    return <AdminLoadingState label="No overview data loaded." />;
  }

  const { kpis, dailySeries, statusBreakdown, recentOrders, lowStockProducts } =
    data;
  const totalOrdersForPct = Math.max(1, kpis.totalOrders);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AdminStatCard
          label="Total Revenue"
          value={formatRupees(kpis.totalRevenueInr)}
          sublabel={`Paid: ${formatRupees(kpis.paidRevenueInr)}`}
          accent="green"
        />
        <AdminStatCard
          label="Total Orders"
          value={kpis.totalOrders}
          sublabel={`Active: ${kpis.pendingOrders} · Delivered: ${kpis.deliveredOrders}`}
        />
        <AdminStatCard
          label="Average Order Value"
          value={formatRupees(kpis.averageOrderValueInr)}
          sublabel={`Cancelled: ${kpis.cancelledOrders}`}
        />
        <AdminStatCard
          label="Registered Customers"
          value={kpis.totalCustomers}
          sublabel={`Subscribers: ${kpis.newsletterCount} · Inquiries: ${kpis.contactCount}`}
        />
        <AdminStatCard
          label="Catalog Products"
          value={kpis.totalProducts}
          sublabel={`Low stock (≤${kpis.lowStockThreshold}): ${kpis.lowStockCount}`}
        />
        <AdminStatCard
          label="Out of Stock"
          value={kpis.outOfStockCount}
          sublabel="Products needing restock"
          accent={kpis.outOfStockCount > 0 ? "red" : "green"}
        />
        <AdminStatCard
          label="Newsletter Subscribers"
          value={kpis.newsletterCount}
          sublabel="Subscribed emails"
        />
        <AdminStatCard
          label="Contact Inquiries"
          value={kpis.contactCount}
          sublabel="Messages received"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <AdminBarChart
            title="Revenue Trend (Last 14 Days)"
            subtitle="Live daily revenue from MySQL orders"
            data={dailySeries.map((d) => ({
              label: d.label,
              value: d.revenueInr,
              secondary: `${d.orders} orders`,
            }))}
            formatValue={(v) => formatRupees(v)}
            emptyMessage="No orders recorded in the last 14 days."
          />
        </div>

        <AdminCard>
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-ink">
              Order Status Breakdown
            </h3>
            <AdminButton onClick={() => onNavigate("orders")}>
              View All
            </AdminButton>
          </div>
          {statusBreakdown.length === 0 ? (
            <p className="py-10 text-center text-xs text-muted">
              No orders in database yet.
            </p>
          ) : (
            <div className="space-y-3.5">
              {statusBreakdown.map((item) => (
                <AdminProgressRow
                  key={item.status}
                  label={item.status.toUpperCase()}
                  valueLabel={`${item.count} (${formatRupees(item.revenueInr)})`}
                  percent={Math.round((item.count / totalOrdersForPct) * 100)}
                  color={item.status === "cancelled" ? "#dc2626" : "#006a2c"}
                />
              ))}
            </div>
          )}
        </AdminCard>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <AdminCard>
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-ink">Recent Orders</h3>
            <AdminButton onClick={() => onNavigate("orders")}>
              Manage Orders
            </AdminButton>
          </div>
          {recentOrders.length === 0 ? (
            <p className="py-8 text-center text-xs text-muted">
              No orders placed yet.
            </p>
          ) : (
            <div className="divide-y divide-ink/10">
              {recentOrders.map((order) => (
                <div
                  key={order.orderNumber}
                  className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs"
                >
                  <div>
                    <p className="font-semibold text-ink">
                      {order.orderNumber}
                    </p>
                    <p className="text-muted">
                      {order.customerName} ·{" "}
                      {new Date(order.createdAt).toLocaleDateString("en-IN")}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <OrderStatusBadge status={order.orderStatus} />
                    <span className="font-semibold text-green">
                      {formatRupees(order.totalInr)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </AdminCard>

        <AdminCard>
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-ink">
              Low Stock Alerts (≤ {kpis.lowStockThreshold})
            </h3>
            <AdminButton onClick={() => onNavigate("inventory")}>
              Manage Inventory
            </AdminButton>
          </div>
          {lowStockProducts.length === 0 ? (
            <p className="py-8 text-center text-xs text-muted">
              All products are above the low-stock threshold.
            </p>
          ) : (
            <div className="divide-y divide-ink/10">
              {lowStockProducts.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between gap-3 py-2.5 text-xs"
                >
                  <div>
                    <p className="font-semibold text-ink">{p.name}</p>
                    <p className="text-muted">
                      {p.subtitle} · {p.category}
                    </p>
                  </div>
                  <AdminBadge tone={p.stock === 0 ? "red" : "yellow"}>
                    {p.stock === 0 ? "Out of stock" : `${p.stock} left`}
                  </AdminBadge>
                </div>
              ))}
            </div>
          )}
        </AdminCard>
      </div>
    </div>
  );
}

