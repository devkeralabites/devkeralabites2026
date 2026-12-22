"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState, useSyncExternalStore } from "react";
import { Icon } from "@/components/Icon";
import { SnackImage } from "@/components/SnackImage";
import { openTrackOrderModal } from "@/components/TrackOrderModal";
import { useCart } from "@/context/CartContext";
import { formatRupees } from "@/data/products";
import type { OrderWithItems } from "@/lib/db";

const subscribeNoop = () => () => {};

function OrderSuccessContent() {
  const searchParams = useSearchParams();
  const orderNumber = searchParams.get("order") || "";
  const { getLastOrder } = useCart();

  const isClient = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  );

  const [fetchedOrder, setFetchedOrder] = useState<OrderWithItems | null>(null);
  const [loading, setLoading] = useState(Boolean(orderNumber));

  useEffect(() => {
    if (!orderNumber) return;

    let active = true;
    fetch(`/api/orders/${encodeURIComponent(orderNumber)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { order?: OrderWithItems } | null) => {
        if (active && data?.order) {
          setFetchedOrder(data.order);
        }
      })
      .catch(() => {
        // Keep session fallback if MySQL is not configured locally
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [orderNumber]);

  const fallbackOrder = isClient ? getLastOrder() : null;
  const order =
    fetchedOrder ??
    (fallbackOrder && (!orderNumber || fallbackOrder.orderNumber === orderNumber)
      ? fallbackOrder
      : null);

  if (loading && !order) {
    return (
      <main className="bg-cream px-5 py-20 text-center md:px-[5%]">
        <p className="font-display text-3xl font-black uppercase text-ink">
          Loading your order receipt...
        </p>
      </main>
    );
  }

  return (
    <main className="bg-cream px-5 py-12 md:px-[5%] md:py-16">
      <div className="mx-auto max-w-3xl border-2 border-ink bg-paper p-6 shadow-[8px_8px_0_var(--ink)] md:p-10">
        <div className="inline-block bg-yellow px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.14em] text-ink">
          Order confirmed
        </div>
        <h1 className="mt-4 font-display text-[clamp(44px,7vw,76px)] font-black uppercase leading-[0.91] tracking-[-0.04em] text-ink">
          Crunch is on the way!
        </h1>
        <p className="mt-3 text-base text-muted">
          Thank you for ordering from Kerala Bites. We’re packing your snacks
          fresh in Chathannoor, Kollam.
        </p>

        <div className="mt-6 grid grid-cols-1 gap-4 border-y border-[rgba(21,59,39,0.22)] py-5 text-sm sm:grid-cols-3">
          <div>
            <span className="block text-[10px] font-extrabold uppercase tracking-[0.14em] text-muted">
              Order Number
            </span>
            <strong className="font-display text-2xl font-black text-ink">
              {order?.orderNumber || orderNumber || "Confirmed"}
            </strong>
          </div>
          <div>
            <span className="block text-[10px] font-extrabold uppercase tracking-[0.14em] text-muted">
              Payment Status
            </span>
            <strong className="inline-block bg-light-green px-2.5 py-0.5 text-xs font-extrabold uppercase text-ink">
              {order?.paymentMethod === "cod"
                ? "Cash on Delivery"
                : order?.paymentStatus === "paid"
                  ? "Paid via Razorpay"
                  : "Razorpay Verified"}
            </strong>
          </div>
          <div>
            <span className="block text-[10px] font-extrabold uppercase tracking-[0.14em] text-muted">
              Total
            </span>
            <strong className="font-display text-2xl font-black text-green">
              {order ? formatRupees(order.totalInr) : "—"}
            </strong>
          </div>
        </div>

        {order && (
          <>
            {order.razorpayPaymentId && (
              <p className="mt-4 text-xs text-muted">
                Razorpay Payment ID:{" "}
                <strong className="text-ink">{order.razorpayPaymentId}</strong>
              </p>
            )}

            <div className="mt-6">
              <h2 className="mb-3 font-display text-2xl font-black uppercase text-ink">
                Items in your box
              </h2>
              <div className="divide-y divide-[rgba(21,59,39,0.16)] border-y border-[rgba(21,59,39,0.22)]">
                {order.items.map((item) => (
                  <div
                    key={item.productId}
                    className="flex items-center gap-4 py-3"
                  >
                    <div className="h-14 w-12 shrink-0 overflow-hidden border border-ink bg-cream">
                      <SnackImage
                        image={item.productImage}
                        alt={item.productName}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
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
            </div>

            <div className="mt-6 grid grid-cols-1 gap-4 bg-cream p-4 text-sm sm:grid-cols-2">
              <div>
                <span className="block text-[10px] font-extrabold uppercase tracking-[0.14em] text-muted">
                  Delivering to
                </span>
                <p className="mt-1 font-bold text-ink">{order.customerName}</p>
                <p className="text-muted">
                  {order.shippingAddress}, {order.city}, {order.state} -{" "}
                  {order.pincode}
                </p>
                <p className="text-muted">{order.customerPhone}</p>
              </div>
              <div className="space-y-1 text-right">
                <div className="flex justify-between">
                  <span className="text-muted">Subtotal</span>
                  <span>{formatRupees(order.subtotalInr)}</span>
                </div>
                {order.discountInr > 0 && (
                  <div className="flex justify-between text-green">
                    <span>Discount</span>
                    <span>-{formatRupees(order.discountInr)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-muted">Shipping</span>
                  <span>
                    {order.shippingInr === 0
                      ? "FREE"
                      : formatRupees(order.shippingInr)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-[rgba(21,59,39,0.22)] pt-1 font-bold text-ink">
                  <span>Total</span>
                  <span>{formatRupees(order.totalInr)}</span>
                </div>
              </div>
            </div>
          </>
        )}

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/shop"
            className="inline-flex min-h-13 items-center gap-4 bg-green px-6 text-xs font-extrabold uppercase tracking-[0.08em] text-white shadow-[5px_5px_0_var(--ink)]"
          >
            Continue shopping
            <Icon name="arrow" className="brightness-0 invert" />
          </Link>
          <button
            type="button"
            onClick={() => openTrackOrderModal(order?.orderNumber)}
            className="inline-flex min-h-13 items-center border border-ink bg-transparent px-6 text-xs font-extrabold uppercase tracking-[0.08em] text-ink hover:bg-cream"
          >
            Track order status
          </button>
        </div>
      </div>
    </main>
  );
}

export default function OrderSuccessPage() {
  return (
    <Suspense
      fallback={
        <main className="bg-cream px-5 py-20 text-center md:px-[5%]">
          <p className="font-display text-3xl font-black uppercase text-ink">
            Loading receipt...
          </p>
        </main>
      }
    >
      <OrderSuccessContent />
    </Suspense>
  );
}
