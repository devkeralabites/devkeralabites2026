"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState, type FormEvent } from "react";
import { Icon } from "@/components/Icon";
import { SnackImage } from "@/components/SnackImage";
import { formatRupees } from "@/data/products";
import type { OrderWithItems } from "@/lib/db";

const STATUS_STEPS = [
  "placed",
  "confirmed",
  "packed",
  "shipped",
  "delivered",
] as const;

async function fetchOrderRecord(targetOrder: string, targetContact: string) {
  const qs = targetContact.trim()
    ? `?contact=${encodeURIComponent(targetContact.trim())}`
    : "";
  const res = await fetch(
    `/api/orders/${encodeURIComponent(targetOrder.trim())}${qs}`,
  );
  const data = (await res.json()) as {
    order?: OrderWithItems;
    error?: string;
  };
  if (!res.ok || !data.order) {
    throw new Error(data.error || "Order not found.");
  }
  return data.order;
}

function OrdersContent() {
  const searchParams = useSearchParams();
  const initialOrder = searchParams.get("order") || "";

  const [orderNumber, setOrderNumber] = useState(initialOrder);
  const [contact, setContact] = useState("");
  const [order, setOrder] = useState<OrderWithItems | null>(null);
  const [loading, setLoading] = useState(Boolean(initialOrder));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!initialOrder.trim()) return;

    let active = true;
    fetchOrderRecord(initialOrder, "")
      .then((found) => {
        if (active) {
          setOrder(found);
          setError(null);
        }
      })
      .catch((err) => {
        if (active) {
          setOrder(null);
          setError(
            err instanceof Error ? err.message : "Could not load order.",
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [initialOrder]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!orderNumber.trim()) return;
    setLoading(true);
    setError(null);

    try {
      const found = await fetchOrderRecord(orderNumber, contact);
      setOrder(found);
    } catch (err) {
      setOrder(null);
      setError(
        err instanceof Error
          ? err.message
          : "Could not reach the server. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  const activeStepIndex = order
    ? Math.max(
        0,
        STATUS_STEPS.indexOf(
          order.orderStatus as (typeof STATUS_STEPS)[number],
        ),
      )
    : 0;

  return (
    <main className="bg-cream px-5 py-12 md:px-[5%] md:py-16">
      <div className="mx-auto max-w-3xl">
        <p className="mb-2 text-[11px] font-extrabold uppercase tracking-[0.18em] text-green">
          Live MySQL order lookup
        </p>
        <h1 className="font-display text-[clamp(48px,8vw,82px)] font-black uppercase leading-[0.91] tracking-[-0.045em] text-ink">
          Track your order.
        </h1>
        <p className="mt-3 max-w-xl text-base text-muted">
          Enter your Kerala Bites order number (e.g.,{" "}
          <strong className="text-ink">KB-261208-A1B2C3</strong>) to check live
          packing and shipping updates.
        </p>

        <form
          onSubmit={handleSubmit}
          className="mt-8 grid grid-cols-1 gap-4 border-2 border-ink bg-paper p-6 shadow-[6px_6px_0_var(--ink)] sm:grid-cols-[1fr_1fr_auto]"
        >
          <div>
            <label
              htmlFor="track-order-number"
              className="mb-1.5 block text-[11px] font-extrabold uppercase tracking-[0.1em] text-ink"
            >
              Order number *
            </label>
            <input
              id="track-order-number"
              type="text"
              required
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value)}
              placeholder="KB-261208-XXXXXX"
              className="min-h-12 w-full border border-ink bg-cream px-3 text-sm font-bold uppercase text-ink outline-none focus:border-green"
            />
          </div>

          <div>
            <label
              htmlFor="track-contact"
              className="mb-1.5 block text-[11px] font-extrabold uppercase tracking-[0.1em] text-ink"
            >
              Email or phone (optional)
            </label>
            <input
              id="track-contact"
              type="text"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder="arjun@example.com"
              className="min-h-12 w-full border border-ink bg-cream px-3 text-sm text-ink outline-none focus:border-green"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex min-h-12 items-center justify-center gap-3 self-end bg-green px-6 text-xs font-extrabold uppercase tracking-[0.08em] text-white shadow-[4px_4px_0_var(--ink)] disabled:opacity-50"
          >
            {loading ? "Checking..." : "Track"}
            <Icon name="arrow" size={16} className="brightness-0 invert" />
          </button>
        </form>

        {error && (
          <div
            role="alert"
            className="mt-6 border-2 border-ink bg-yellow p-5 text-sm font-bold text-ink shadow-[4px_4px_0_var(--ink)]"
          >
            {error}
          </div>
        )}

        {order && (
          <div className="mt-8 border-2 border-ink bg-paper p-6 shadow-[6px_6px_0_var(--ink)] md:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[rgba(21,59,39,0.22)] pb-5">
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-muted">
                  Order {order.orderNumber}
                </p>
                <h2 className="font-display text-4xl font-black uppercase text-ink">
                  Status: {order.orderStatus}
                </h2>
              </div>
              <span className="bg-light-green px-3 py-1.5 text-xs font-extrabold uppercase text-ink">
                {order.paymentMethod === "cod"
                  ? "Cash on Delivery"
                  : `Razorpay · ${order.paymentStatus}`}
              </span>
            </div>

            <div className="my-7 grid grid-cols-5 gap-2">
              {STATUS_STEPS.map((step, index) => {
                const done = index <= activeStepIndex;
                return (
                  <div key={step} className="text-center">
                    <div
                      className={`h-2.5 border border-ink ${
                        done ? "bg-green" : "bg-cream"
                      }`}
                    />
                    <span
                      className={`mt-2 block text-[10px] font-extrabold uppercase tracking-[0.08em] ${
                        done ? "text-ink" : "text-muted"
                      }`}
                    >
                      {step}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="divide-y divide-[rgba(21,59,39,0.16)] border-t border-[rgba(21,59,39,0.22)]">
              {order.items.map((item) => (
                <div
                  key={item.productId}
                  className="flex items-center gap-3 py-3"
                >
                  <div className="h-14 w-12 overflow-hidden border border-ink bg-cream">
                    <SnackImage
                      image={item.productImage}
                      alt={item.productName}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="flex-1">
                    <p className="font-display text-xl font-extrabold uppercase text-ink">
                      {item.productName}
                    </p>
                    <p className="text-xs text-muted">
                      {item.productSubtitle} × {item.quantity}
                    </p>
                  </div>
                  <strong className="text-sm font-bold text-ink">
                    {formatRupees(item.lineTotalInr)}
                  </strong>
                </div>
              ))}
            </div>

            <div className="mt-4 flex justify-between border-t border-[rgba(21,59,39,0.22)] pt-4 font-display text-2xl font-black uppercase text-ink">
              <span>Order Total</span>
              <span>{formatRupees(order.totalInr)}</span>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

export default function OrdersPage() {
  return (
    <Suspense
      fallback={
        <main className="bg-cream px-5 py-20 text-center md:px-[5%]">
          <p className="font-display text-3xl font-black uppercase text-ink">
            Loading order tracker...
          </p>
        </main>
      }
    >
      <OrdersContent />
    </Suspense>
  );
}
