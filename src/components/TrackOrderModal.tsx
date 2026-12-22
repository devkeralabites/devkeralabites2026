"use client";

import { useEffect, useState, type FormEvent } from "react";
import { formatRupees } from "@/data/products";
import type { OrderWithItems } from "@/lib/db";
import { Icon } from "./Icon";
import { SnackImage } from "./SnackImage";

const STATUS_STEPS = [
  "placed",
  "confirmed",
  "packed",
  "shipped",
  "delivered",
] as const;

const TRACK_ORDER_EVENT = "kb:open-track-order";

export function openTrackOrderModal(orderNumber?: string) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent<{ orderNumber?: string }>(TRACK_ORDER_EVENT, {
      detail: { orderNumber },
    }),
  );
}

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

export function TrackOrderModal() {
  const [open, setOpen] = useState(false);
  const [orderNumber, setOrderNumber] = useState("");
  const [contact, setContact] = useState("");
  const [order, setOrder] = useState<OrderWithItems | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const onOpen = (event: Event) => {
      const detail = (event as CustomEvent<{ orderNumber?: string }>).detail;
      const initial = detail?.orderNumber?.trim() || "";
      setOpen(true);
      setError(null);
      if (initial) {
        setOrderNumber(initial);
        setLoading(true);
        fetchOrderRecord(initial, "")
          .then((found) => {
            setOrder(found);
            setError(null);
          })
          .catch((err) => {
            setOrder(null);
            setError(
              err instanceof Error ? err.message : "Could not load order.",
            );
          })
          .finally(() => setLoading(false));
      }
    };

    window.addEventListener(TRACK_ORDER_EVENT, onOpen);
    return () => window.removeEventListener(TRACK_ORDER_EVENT, onOpen);
  }, []);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  if (!open) return null;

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
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Track your order"
    >
      <div
        className="fixed inset-0 bg-[#0d2321]/60 backdrop-blur-[3px]"
        onClick={() => setOpen(false)}
        aria-hidden="true"
      />

      <div className="relative z-10 max-h-[92vh] w-full max-w-[460px] overflow-y-auto bg-paper p-5 shadow-[0_20px_50px_rgba(13,35,33,0.22)] [scrollbar-width:none] [-ms-overflow-style:none] md:p-6 [&::-webkit-scrollbar]:hidden">
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Close track order popup"
          className="absolute right-4 top-4 z-20 flex h-9 w-9 items-center justify-center border border-ink bg-cream text-ink transition-colors hover:bg-yellow"
        >
          <Icon name="close" size={16} />
        </button>

        <p className="mb-1.5 text-[11px] font-extrabold uppercase tracking-[0.18em] text-green">
          Live order lookup
        </p>
        <h2 className="font-display text-3xl font-black uppercase leading-none text-ink md:text-4xl">
          Track your order.
        </h2>
        <p className="mt-2 text-xs leading-relaxed text-muted">
          Enter your order number (e.g.{" "}
          <strong className="text-ink">KB-261208-A1B2C3</strong>) to check live
          packing and shipping updates.
        </p>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          <div>
            <label
              htmlFor="popup-track-order-number"
              className="mb-1 block text-[11px] font-extrabold uppercase tracking-[0.08em] text-ink"
            >
              Order number *
            </label>
            <input
              id="popup-track-order-number"
              type="text"
              required
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value)}
              placeholder="KB-261208-A1B2C3"
              className="min-h-10 w-full border border-ink bg-cream px-3 text-sm font-bold uppercase text-ink outline-none placeholder:font-normal placeholder:normal-case focus:border-green"
            />
          </div>

          <div>
            <label
              htmlFor="popup-track-contact"
              className="mb-1 block text-[11px] font-extrabold uppercase tracking-[0.08em] text-ink"
            >
              Email or phone (optional)
            </label>
            <input
              id="popup-track-contact"
              type="text"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder="Enter email or phone"
              className="min-h-10 w-full border border-ink bg-cream px-3 text-sm text-ink outline-none focus:border-green"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex min-h-12 w-full items-center justify-center gap-3 bg-green px-6 text-xs font-extrabold uppercase tracking-[0.08em] text-white shadow-[5px_5px_0_var(--ink)] transition-all duration-200 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[7px_7px_0_var(--ink)] disabled:opacity-50"
          >
            {loading ? "Checking..." : "Track order"}
            <Icon name="arrow" size={16} className="brightness-0 invert" />
          </button>
        </form>

        {error && (
          <div
            role="alert"
            className="mt-4 border border-ink bg-yellow p-3.5 text-xs font-bold text-ink"
          >
            {error}
          </div>
        )}

        {order && (
          <div className="mt-5 border-t border-[rgba(21,59,39,0.22)] pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-muted">
                  Order {order.orderNumber}
                </p>
                <h3 className="font-display text-2xl font-black uppercase text-ink">
                  Status: {order.orderStatus}
                </h3>
              </div>
              <span className="bg-light-green px-2.5 py-1 text-[10px] font-extrabold uppercase text-ink">
                {order.paymentMethod === "cod"
                  ? "Cash on Delivery"
                  : `Razorpay · ${order.paymentStatus}`}
              </span>
            </div>

            <div className="my-4 grid grid-cols-5 gap-1.5">
              {STATUS_STEPS.map((step, index) => {
                const done = index <= activeStepIndex;
                return (
                  <div key={step} className="text-center">
                    <div
                      className={`h-2 border border-ink ${
                        done ? "bg-green" : "bg-cream"
                      }`}
                    />
                    <span
                      className={`mt-1.5 block text-[9px] font-extrabold uppercase tracking-[0.06em] ${
                        done ? "text-ink" : "text-muted"
                      }`}
                    >
                      {step}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="divide-y divide-[rgba(21,59,39,0.16)] border-t border-[rgba(21,59,39,0.16)]">
              {order.items.map((item) => (
                <div
                  key={item.productId}
                  className="flex items-center gap-3 py-2.5"
                >
                  <div className="h-12 w-10 shrink-0 overflow-hidden border border-ink bg-cream">
                    <SnackImage
                      image={item.productImage}
                      alt={item.productName}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display text-base font-extrabold uppercase text-ink">
                      {item.productName}
                    </p>
                    <p className="text-xs text-muted">
                      {item.productSubtitle} × {item.quantity}
                    </p>
                  </div>
                  <strong className="shrink-0 text-xs font-bold text-ink">
                    {formatRupees(item.lineTotalInr)}
                  </strong>
                </div>
              ))}
            </div>

            <div className="mt-3 flex justify-between border-t border-[rgba(21,59,39,0.22)] pt-3 font-display text-xl font-black uppercase text-ink">
              <span>Order Total</span>
              <span>{formatRupees(order.totalInr)}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

