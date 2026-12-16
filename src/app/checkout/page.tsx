"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import Script from "next/script";
import { useEffect, useState, type FormEvent } from "react";
import { Icon } from "@/components/Icon";
import { SnackImage } from "@/components/SnackImage";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { formatRupees } from "@/data/products";
import type { OrderWithItems, UserAddress } from "@/lib/db";

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => RazorpayInstance;
  }
}

type RazorpayOptions = {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill: {
    name: string;
    email: string;
    contact: string;
  };
  theme: {
    color: string;
  };
  handler: (response: {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
  }) => void;
  modal?: {
    ondismiss?: () => void;
  };
};

type RazorpayInstance = {
  open: () => void;
  on: (event: string, handler: (resp: { error?: { description?: string } }) => void) => void;
};

const INDIAN_STATES = [
  "Kerala",
  "Tamil Nadu",
  "Karnataka",
  "Maharashtra",
  "Delhi",
  "Telangana",
  "Andhra Pradesh",
  "Gujarat",
  "West Bengal",
  "Rajasthan",
  "Uttar Pradesh",
  "Other",
];

export default function CheckoutPage() {
  const router = useRouter();
  const { user } = useAuth();
  const {
    cart,
    cartItems,
    totals,
    clearCart,
    saveLastOrder,
  } = useCart();

  const [savedAddresses, setSavedAddresses] = useState<UserAddress[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(
    null,
  );
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("Kerala");
  const [pincode, setPincode] = useState("");
  const [notes, setNotes] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"razorpay" | "cod">(
    "razorpay",
  );
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [razorpayLoaded, setRazorpayLoaded] = useState(false);

  const applySavedAddress = (addr: UserAddress) => {
    setSelectedAddressId(addr.id);
    setCustomerName(addr.fullName);
    setCustomerPhone(addr.phone);
    setShippingAddress(addr.streetAddress);
    setCity(addr.city);
    setState(addr.state);
    setPincode(addr.pincode);
  };

  useEffect(() => {
    if (!user) return;
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      setCustomerEmail((prev) => prev || user.email);
      setCustomerName((prev) => prev || user.name);
      if (user.phone) setCustomerPhone((prev) => prev || user.phone || "");
    });
    fetch("/api/account/addresses", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { addresses?: UserAddress[] } | null) => {
        if (!active || !data?.addresses?.length) return;
        setSavedAddresses(data.addresses);
        const def =
          data.addresses.find((a) => a.isDefault) ?? data.addresses[0];
        if (def) {
          applySavedAddress(def);
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [user]);

  const lineItemsPayload = cartItems.map((product) => ({
    productId: product.id,
    quantity: cart[product.id] ?? 1,
  }));

  const buildClientFallbackOrder = (
    orderNumber: string,
    method: "razorpay" | "cod",
    paymentStatus: "paid" | "pending",
    razorpayOrderId: string | null,
    razorpayPaymentId: string | null,
  ): OrderWithItems => ({
    orderNumber,
    customerName,
    customerEmail,
    customerPhone,
    shippingAddress,
    city,
    state,
    pincode,
    notes: notes || null,
    promoCode: null,
    subtotalInr: totals.subtotalInr,
    shippingInr: totals.shippingInr,
    discountInr: totals.discountInr,
    totalInr: totals.totalInr,
    paymentMethod: method,
    paymentStatus,
    orderStatus: "confirmed",
    razorpayOrderId,
    razorpayPaymentId,
    createdAt: new Date().toISOString(),
    items: cartItems.map((product) => {
      const qty = cart[product.id] ?? 1;
      return {
        productId: product.id,
        productSlug: product.slug,
        productName: product.name,
        productSubtitle: product.subtitle,
        productImage: product.image,
        unitPriceInr: product.price,
        quantity: qty,
        lineTotalInr: product.price * qty,
      };
    }),
  });

  const handleCheckout = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting || cartItems.length === 0) return;

    setSubmitting(true);
    setErrorMessage(null);

    const payload = {
      customerName,
      customerEmail,
      customerPhone,
      shippingAddress,
      city,
      state,
      pincode,
      notes,
      items: lineItemsPayload,
    };

    try {
      if (paymentMethod === "cod") {
        const res = await fetch("/api/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = (await res.json()) as {
          orderNumber?: string;
          order?: OrderWithItems;
          error?: string;
        };

        if (!res.ok || !data.orderNumber) {
          setErrorMessage(data.error || "Could not place your order.");
          setSubmitting(false);
          return;
        }

        const saved =
          data.order ||
          buildClientFallbackOrder(data.orderNumber, "cod", "pending", null, null);
        saveLastOrder(saved);
        clearCart();
        router.push(`/order-success?order=${encodeURIComponent(data.orderNumber)}`);
        return;
      }

      if (!razorpayLoaded || !window.Razorpay) {
        setErrorMessage(
          "Razorpay checkout script is still loading. Please try again in a moment.",
        );
        setSubmitting(false);
        return;
      }

      const orderRes = await fetch("/api/razorpay/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const orderData = (await orderRes.json()) as {
        orderNumber?: string;
        razorpayOrderId?: string;
        amountPaise?: number;
        currency?: string;
        keyId?: string;
        error?: string;
      };

      if (
        !orderRes.ok ||
        !orderData.razorpayOrderId ||
        !orderData.keyId ||
        !orderData.orderNumber
      ) {
        setErrorMessage(
          orderData.error || "Unable to initialize Razorpay payment.",
        );
        setSubmitting(false);
        return;
      }

      const createdOrderNumber = orderData.orderNumber;
      const rzp = new window.Razorpay({
        key: orderData.keyId,
        amount: orderData.amountPaise || totals.totalInr * 100,
        currency: orderData.currency || "INR",
        name: "Kerala Bites",
        description: `Order ${createdOrderNumber}`,
        order_id: orderData.razorpayOrderId,
        prefill: {
          name: customerName,
          email: customerEmail,
          contact: customerPhone,
        },
        theme: {
          color: "#006a2c",
        },
        modal: {
          ondismiss: () => {
            setSubmitting(false);
          },
        },
        handler: async (response) => {
          try {
            const verifyRes = await fetch("/api/razorpay/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                ...response,
                orderNumber: createdOrderNumber,
              }),
            });

            const verifyData = (await verifyRes.json()) as {
              verified?: boolean;
              order?: OrderWithItems | null;
              error?: string;
            };

            if (!verifyRes.ok || !verifyData.verified) {
              setErrorMessage(
                verifyData.error ||
                  "Payment verification failed. Please contact support with your payment ID.",
              );
              setSubmitting(false);
              return;
            }

            const finalOrder =
              verifyData.order ||
              buildClientFallbackOrder(
                createdOrderNumber,
                "razorpay",
                "paid",
                response.razorpay_order_id,
                response.razorpay_payment_id,
              );
            saveLastOrder(finalOrder);
            clearCart();
            router.push(
              `/order-success?order=${encodeURIComponent(createdOrderNumber)}`,
            );
          } catch {
            setErrorMessage(
              "Network error verifying your payment. Please check order status.",
            );
            setSubmitting(false);
          }
        },
      });

      rzp.on("payment.failed", (resp) => {
        setErrorMessage(
          resp.error?.description ||
            "Payment failed or was declined. Please retry.",
        );
        setSubmitting(false);
      });

      rzp.open();
    } catch {
      setErrorMessage("Network error while creating order. Please retry.");
      setSubmitting(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <main className="bg-cream px-5 py-20 text-center md:px-[5%]">
        <div className="mx-auto max-w-xl border-2 border-ink bg-paper p-10 shadow-[6px_6px_0_var(--ink)]">
          <h1 className="font-display text-5xl font-black uppercase text-ink">
            Your bag is empty
          </h1>
          <p className="mt-3 text-sm text-muted">
            Add some Kerala chips or snack jars before checking out.
          </p>
          <Link
            href="/shop"
            className="mt-6 inline-flex min-h-14 items-center gap-4 bg-green px-6 text-xs font-extrabold uppercase tracking-[0.08em] text-white shadow-[5px_5px_0_var(--ink)]"
          >
            Shop snacks
            <Icon name="arrow" className="brightness-0 invert" />
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="bg-cream px-5 pt-12 pb-44 md:px-[5%] md:py-16">
      <Script
        src="https://checkout.razorpay.com/v1/checkout.js"
        strategy="afterInteractive"
        onLoad={() => setRazorpayLoaded(true)}
        onReady={() => setRazorpayLoaded(true)}
      />

      <div className="mb-10 border-b border-[rgba(21,59,39,0.22)] pb-6">
        <p className="mb-2 text-[11px] font-extrabold uppercase tracking-[0.18em] text-green">
          Secure checkout · MySQL &amp; Razorpay
        </p>
        <h1 className="font-display text-[clamp(48px,7vw,78px)] font-black uppercase leading-[0.91] tracking-[-0.045em] text-ink">
          Complete your order.
        </h1>
      </div>

      <form
        id="checkout-form"
        onSubmit={handleCheckout}
        className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_420px]"
      >
        <div className="space-y-8">
          <section className="border-2 border-ink bg-paper p-6 shadow-[6px_6px_0_var(--ink)] md:p-8">
            <h2 className="mb-6 font-display text-3xl font-black uppercase text-ink">
              1. Delivery details
            </h2>

            {savedAddresses.length > 0 && (
              <div className="mb-6 border-b border-[rgba(21,59,39,0.18)] pb-5">
                <p className="mb-2.5 text-[11px] font-extrabold uppercase tracking-[0.14em] text-green">
                  Select a saved address
                </p>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {savedAddresses.map((addr) => {
                    const active = selectedAddressId === addr.id;
                    return (
                      <button
                        key={addr.id}
                        type="button"
                        onClick={() => applySavedAddress(addr)}
                        className={`border-2 p-3 text-left transition-all ${
                          active
                            ? "border-green bg-light-green shadow-[3px_3px_0_var(--ink)]"
                            : "border-ink bg-cream hover:bg-yellow/35"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] font-extrabold uppercase tracking-[0.1em] text-green">
                            {addr.label}
                          </span>
                          {addr.isDefault && (
                            <span className="text-[9px] font-extrabold uppercase text-muted">
                              Default
                            </span>
                          )}
                        </div>
                        <p className="mt-1 truncate text-xs font-bold text-ink">
                          {addr.fullName}
                        </p>
                        <p className="truncate text-[11px] text-muted">
                          {addr.streetAddress}, {addr.city} - {addr.pincode}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label
                  htmlFor="customerName"
                  className="mb-1.5 block text-xs font-extrabold uppercase tracking-[0.08em] text-ink"
                >
                  Full name *
                </label>
                <input
                  id="customerName"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Enter your full name"
                  className="min-h-12 w-full border border-ink bg-cream px-3.5 text-sm text-ink outline-none placeholder:text-xs placeholder:text-muted/70 focus:border-green"
                />
              </div>

              <div>
                <label
                  htmlFor="customerEmail"
                  className="mb-1.5 block text-xs font-extrabold uppercase tracking-[0.08em] text-ink"
                >
                  Email address *
                </label>
                <input
                  id="customerEmail"
                  type="email"
                  required
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="Enter your email address"
                  className="min-h-12 w-full border border-ink bg-cream px-3.5 text-sm text-ink outline-none placeholder:text-xs placeholder:text-muted/70 focus:border-green"
                />
              </div>

              <div>
                <label
                  htmlFor="customerPhone"
                  className="mb-1.5 block text-xs font-extrabold uppercase tracking-[0.08em] text-ink"
                >
                  Phone number *
                </label>
                <input
                  id="customerPhone"
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="Enter your phone number"
                  className="min-h-12 w-full border border-ink bg-cream px-3.5 text-sm text-ink outline-none placeholder:text-xs placeholder:text-muted/70 focus:border-green"
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="shippingAddress"
                  className="mb-1.5 block text-xs font-extrabold uppercase tracking-[0.08em] text-ink"
                >
                  Street address / House / Apartment *
                </label>
                <input
                  id="shippingAddress"
                  type="text"
                  required
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  placeholder="Enter your street address"
                  className="min-h-12 w-full border border-ink bg-cream px-3.5 text-sm text-ink outline-none placeholder:text-xs placeholder:text-muted/70 focus:border-green"
                />
              </div>

              <div>
                <label
                  htmlFor="city"
                  className="mb-1.5 block text-xs font-extrabold uppercase tracking-[0.08em] text-ink"
                >
                  City *
                </label>
                <input
                  id="city"
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Enter your city"
                  className="min-h-12 w-full border border-ink bg-cream px-3.5 text-sm text-ink outline-none placeholder:text-xs placeholder:text-muted/70 focus:border-green"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="state"
                    className="mb-1.5 block text-xs font-extrabold uppercase tracking-[0.08em] text-ink"
                  >
                    State *
                  </label>
                  <select
                    id="state"
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    className="min-h-12 w-full border border-ink bg-cream px-2.5 text-sm text-ink outline-none focus:border-green"
                  >
                    {INDIAN_STATES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="pincode"
                    className="mb-1.5 block text-xs font-extrabold uppercase tracking-[0.08em] text-ink"
                  >
                    PIN Code *
                  </label>
                  <input
                    id="pincode"
                    type="text"
                    inputMode="numeric"
                    pattern="\d{6}"
                    maxLength={6}
                    required
                    value={pincode}
                    onChange={(e) =>
                      setPincode(e.target.value.replace(/\D/g, ""))
                    }
                    placeholder="Enter PIN code"
                    className="min-h-12 w-full border border-ink bg-cream px-3.5 text-sm text-ink outline-none placeholder:text-xs placeholder:text-muted/70 focus:border-green"
                  />
                </div>
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="notes"
                  className="mb-1.5 block text-xs font-extrabold uppercase tracking-[0.08em] text-ink"
                >
                  Delivery notes (optional)
                </label>
                <textarea
                  id="notes"
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Enter delivery notes"
                  className="w-full border border-ink bg-cream p-3 text-sm text-ink outline-none placeholder:text-xs placeholder:text-muted/70 focus:border-green"
                />
              </div>
            </div>
          </section>

          <section className="border-2 border-ink bg-paper p-6 shadow-[6px_6px_0_var(--ink)] md:p-8">
            <h2 className="mb-6 font-display text-3xl font-black uppercase text-ink">
              2. Payment method
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label
                className={`flex cursor-pointer flex-col justify-between border-2 p-4 transition-all ${
                  paymentMethod === "razorpay"
                    ? "border-green bg-light-green shadow-[4px_4px_0_var(--ink)]"
                    : "border-ink bg-cream"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="inline-block bg-yellow px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.08em] text-ink">
                      Recommended
                    </span>
                    <h3 className="mt-2 font-display text-2xl font-black uppercase text-ink">
                      Razorpay Online
                    </h3>
                  </div>
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === "razorpay"}
                    onChange={() => setPaymentMethod("razorpay")}
                    className="mt-1 h-4 w-4 accent-green"
                  />
                </div>
                <p className="mt-2 text-xs text-muted">
                  UPI (GPay, PhonePe, Paytm), Credit/Debit Cards, NetBanking &amp;
                  Wallets.
                </p>
              </label>

              <label
                className={`flex cursor-pointer flex-col justify-between border-2 p-4 transition-all ${
                  paymentMethod === "cod"
                    ? "border-green bg-light-green shadow-[4px_4px_0_var(--ink)]"
                    : "border-ink bg-cream"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="inline-block bg-paper px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.08em] text-ink">
                      Pay on arrival
                    </span>
                    <h3 className="mt-2 font-display text-2xl font-black uppercase text-ink">
                      Cash on Delivery
                    </h3>
                  </div>
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === "cod"}
                    onChange={() => setPaymentMethod("cod")}
                    className="mt-1 h-4 w-4 accent-green"
                  />
                </div>
                <p className="mt-2 text-xs text-muted">
                  Pay by cash or UPI QR at your doorstep when the courier arrives.
                </p>
              </label>
            </div>
          </section>
        </div>

        <aside className="h-fit border-2 border-ink bg-paper p-6 shadow-[7px_7px_0_var(--ink)] lg:sticky lg:top-[110px] lg:self-start">
          <h2 className="border-b border-[rgba(21,59,39,0.22)] pb-4 font-display text-3xl font-black uppercase text-ink">
            Order summary
          </h2>

          <div className="max-h-72 divide-y divide-[rgba(21,59,39,0.14)] overflow-y-auto py-2">
            {cartItems.map((product) => {
              const qty = cart[product.id] ?? 1;
              return (
                <div
                  key={product.id}
                  className="flex items-center gap-3 py-3"
                >
                  <div
                    className="h-14 w-12 shrink-0 overflow-hidden border border-ink"
                    style={{ backgroundColor: product.accent }}
                  >
                    <SnackImage
                      image={product.image}
                      alt={product.name}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display text-lg font-extrabold uppercase text-ink">
                      {product.name}
                    </p>
                    <p className="text-xs text-muted">
                      {product.weightLabel} × {qty}
                    </p>
                  </div>
                  <strong className="text-sm font-bold text-ink">
                    {formatRupees(product.price * qty)}
                  </strong>
                </div>
              );
            })}
          </div>

          <dl className="mt-4 space-y-2.5 border-t border-[rgba(21,59,39,0.22)] pt-4 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted">Subtotal</dt>
              <dd className="font-bold text-ink">
                {formatRupees(totals.subtotalInr)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">Shipping</dt>
              <dd className="font-bold text-ink">
                {totals.shippingInr === 0
                  ? "FREE"
                  : formatRupees(totals.shippingInr)}
              </dd>
            </div>
            <div className="flex justify-between border-t border-[rgba(21,59,39,0.22)] pt-3 font-display text-3xl font-black uppercase text-ink">
              <dt>Total</dt>
              <dd>{formatRupees(totals.totalInr)}</dd>
            </div>
          </dl>

          {errorMessage && (
            <div
              role="alert"
              className="mt-4 border-2 border-[#9a1b1b] bg-[#fff0f0] p-3 text-xs font-bold text-[#9a1b1b]"
            >
              {errorMessage}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="mt-6 inline-flex min-h-14 w-full items-center justify-center gap-4 bg-green px-6 font-sans text-xs font-extrabold uppercase tracking-[0.08em] text-white shadow-[5px_5px_0_var(--ink)] transition-all duration-200 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[7px_7px_0_var(--ink)] disabled:opacity-60"
          >
            {submitting
              ? "Processing..."
              : paymentMethod === "razorpay"
                ? `Pay ${formatRupees(totals.totalInr)} with Razorpay`
                : `Place COD order · ${formatRupees(totals.totalInr)}`}
            <Icon name="arrow" className="brightness-0 invert" />
          </button>

          <p className="mt-3 text-center text-[11px] text-muted">
            256-bit SSL encrypted · Verified via Razorpay HMAC signature
          </p>
        </aside>
      </form>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[rgba(21,59,39,0.22)] bg-white/95 px-5 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] backdrop-blur-sm md:hidden">
        <div className="mx-auto flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-muted">
              {paymentMethod === "razorpay"
                ? "Total · Razorpay"
                : "Total · Cash on Delivery"}
            </p>
            <p className="font-display text-2xl font-black leading-none text-ink md:text-3xl">
              {formatRupees(totals.totalInr)}
            </p>
          </div>

          <button
            type="submit"
            form="checkout-form"
            disabled={submitting}
            className="inline-flex min-h-12 shrink-0 items-center justify-center gap-3 bg-green px-6 font-sans text-xs font-extrabold uppercase tracking-[0.08em] text-white shadow-[4px_4px_0_var(--ink)] transition-all duration-200 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0_var(--ink)] disabled:opacity-60 md:min-h-14 md:px-8"
          >
            {submitting
              ? "Processing..."
              : paymentMethod === "razorpay"
                ? "Pay now"
                : "Place COD order"}
            <Icon name="arrow" className="brightness-0 invert" />
          </button>
        </div>
      </div>
    </main>
  );
}

