import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Shipping & Returns",
  description: "Shipping timelines, free delivery threshold, and freshness guarantee for Kerala Bites.",
};

export default function ShippingReturnsPage() {
  return (
    <main className="bg-cream px-5 py-14 md:px-[5%] md:py-20">
      <div className="mx-auto max-w-3xl border-2 border-ink bg-paper p-7 shadow-[6px_6px_0_var(--ink)] md:p-10">
        <p className="mb-2 text-[11px] font-extrabold uppercase tracking-[0.18em] text-green">
          Kerala Bites Policies
        </p>
        <h1 className="font-display text-5xl font-black uppercase text-ink">
          Shipping &amp; returns
        </h1>
        <div className="mt-6 space-y-5 text-sm leading-relaxed text-ink">
          <p>
            <strong>Dispatch time:</strong> All orders placed before 2:00 PM IST
            are packed fresh in Chathannoor, Kollam and dispatched within 24
            business hours.
          </p>
          <p>
            <strong>Shipping rates:</strong> Free pan-India shipping on orders
            above ₹499 (after discounts). Orders below ₹499 carry a flat ₹49
            shipping fee.
          </p>
          <p>
            <strong>Damaged or wrong items:</strong> Because snacks are
            perishable food items, opened packs cannot be returned. However, if a
            parcel arrives damaged, tampered with, or missing an item, share an
            unboxing photo within 48 hours via{" "}
            <a href="/contact" className="font-bold text-green underline">
              Contact Us
            </a>{" "}
            or call +91 99957 99177 for an immediate replacement or Razorpay
            refund.
          </p>
        </div>
      </div>
    </main>
  );
}

