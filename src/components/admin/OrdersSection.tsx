"use client";

import { useMemo, useState } from "react";
import { OrderStatusBadge } from "@/components/OrderStatusBadge";
import { formatRupees } from "@/data/products";
import type { OrderWithItems } from "@/lib/db";
import { AdminStatCard } from "./charts";
import type { NotifyFn } from "./types";
import {
  AdminCard,
  AdminEmptyState,
  AdminLoadingState,
  AdminSelect,
} from "./ui";

const STATUS_OPTIONS = [
  "placed",
  "confirmed",
  "packed",
  "shipped",
  "delivered",
  "cancelled",
] as const;

type OrdersSectionProps = {
  orders: OrderWithItems[];
  loading: boolean;
  onOrderUpdated: (updated: OrderWithItems) => void;
  notify: NotifyFn;
};

export function OrdersSection({
  orders,
  loading,
  onOrderUpdated,
  notify,
}: OrdersSectionProps) {
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [updatingOrder, setUpdatingOrder] = useState<string | null>(null);

  const stats = useMemo(() => {
    let revenue = 0;
    let paidRevenue = 0;
    let pendingCount = 0;
    let placedCount = 0;
    let shippedCount = 0;
    let deliveredCount = 0;
    let cancelledCount = 0;

    for (const o of orders) {
      if (o.orderStatus !== "cancelled") revenue += o.totalInr;
      if (o.paymentStatus === "paid") paidRevenue += o.totalInr;
      if (o.orderStatus === "placed") placedCount += 1;
      if (o.orderStatus === "shipped") shippedCount += 1;
      if (
        o.orderStatus === "placed" ||
        o.orderStatus === "confirmed" ||
        o.orderStatus === "packed" ||
        o.orderStatus === "shipped"
      ) {
        pendingCount += 1;
      }
      if (o.orderStatus === "delivered") deliveredCount += 1;
      if (o.orderStatus === "cancelled") cancelledCount += 1;
    }

    return {
      revenue,
      paidRevenue,
      pendingCount,
      placedCount,
      shippedCount,
      deliveredCount,
      cancelledCount,
    };
  }, [orders]);

  const filteredOrders = useMemo(
    () =>
      statusFilter === "all"
        ? orders
        : orders.filter((order) => order.orderStatus === statusFilter),
    [orders, statusFilter],
  );

  const handleStatusChange = async (orderNumber: string, nextStatus: string) => {
    setUpdatingOrder(orderNumber);
    try {
      const res = await fetch(
        `/api/admin/orders/${encodeURIComponent(orderNumber)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: nextStatus }),
        },
      );
      const data = (await res.json()) as {
        order?: OrderWithItems;
        error?: string;
      };
      if (!res.ok || !data.order) {
        notify("error", data.error || "Could not update order status.");
      } else {
        onOrderUpdated(data.order);
        notify(
          "success",
          `Order ${orderNumber} updated to "${nextStatus}". Customer notified.`,
        );
      }
    } catch {
      notify("error", "Network error while updating order status.");
    } finally {
      setUpdatingOrder(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AdminStatCard
          label="Total Orders"
          value={orders.length}
          sublabel={`In progress: ${stats.pendingCount} · Delivered: ${stats.deliveredCount}`}
        />
        <AdminStatCard
          label="Order Revenue"
          value={formatRupees(stats.revenue)}
          sublabel={`Paid: ${formatRupees(stats.paidRevenue)}`}
          accent="green"
        />
        <AdminStatCard
          label="Active Fulfillment"
          value={stats.pendingCount}
          sublabel={`Placed: ${stats.placedCount} · Shipped: ${stats.shippedCount}`}
          accent={stats.pendingCount > 0 ? "yellow" : "default"}
        />
        <AdminStatCard
          label="Delivered Orders"
          value={stats.deliveredCount}
          sublabel={`Cancelled: ${stats.cancelledCount}`}
          accent={stats.cancelledCount > 0 ? "red" : "green"}
        />
      </div>

      <div className="flex flex-wrap gap-2">
        {(["all", ...STATUS_OPTIONS] as const).map((status) => {
          const active = statusFilter === status;
          const count =
            status === "all"
              ? orders.length
              : orders.filter((o) => o.orderStatus === status).length;
          return (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-medium capitalize transition-colors ${
                active
                  ? "border-green bg-green text-white"
                  : "border-ink/15 bg-white text-ink hover:bg-cream"
              }`}
            >
              {status} ({count})
            </button>
          );
        })}
      </div>

      {loading ? (
        <AdminLoadingState label="Loading orders..." />
      ) : filteredOrders.length === 0 ? (
        <AdminEmptyState message="No orders found for this filter." />
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => (
            <AdminCard key={order.orderNumber}>
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-ink/10 pb-4">
                <div>
                  <p className="text-base font-semibold text-ink">
                    {order.orderNumber}
                  </p>
                  <p className="mt-1 text-xs text-muted">
                    {order.customerName} · {order.customerEmail} ·{" "}
                    {order.customerPhone}
                  </p>
                  <p className="mt-0.5 text-xs text-muted/85">
                    {order.shippingAddress}, {order.city}, {order.state} -{" "}
                    {order.pincode}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <OrderStatusBadge status={order.orderStatus} />
                  <AdminSelect
                    value={order.orderStatus}
                    disabled={updatingOrder === order.orderNumber}
                    onChange={(e) =>
                      void handleStatusChange(order.orderNumber, e.target.value)
                    }
                    aria-label={`Update status for order ${order.orderNumber}`}
                    className="w-auto text-xs font-medium capitalize"
                  >
                    {STATUS_OPTIONS.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </AdminSelect>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-4 text-xs">
                <div className="space-y-1 text-muted">
                  {order.items.map((item) => (
                    <p key={`${order.orderNumber}-${item.productId}`}>
                      <strong className="font-medium text-ink">
                        {item.productName}
                      </strong>{" "}
                      × {item.quantity} ({formatRupees(item.lineTotalInr)})
                    </p>
                  ))}
                </div>
                <div className="text-right">
                  <p className="text-[11px] font-medium uppercase text-muted">
                    {order.paymentMethod} · {order.paymentStatus}
                  </p>
                  <p className="mt-0.5 text-lg font-semibold text-green">
                    {formatRupees(order.totalInr)}
                  </p>
                </div>
              </div>
            </AdminCard>
          ))}
        </div>
      )}
    </div>
  );
}

