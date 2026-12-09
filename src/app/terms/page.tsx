import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "Terms of service for Kerala Bites online storefront.",
};

export default function TermsPage() {
  return (
    <main className="bg-cream px-5 py-14 md:px-[5%] md:py-20">
      <div className="mx-auto max-w-3xl border-2 border-ink bg-paper p-7 shadow-[6px_6px_0_var(--ink)] md:p-10">
        <p className="mb-2 text-[11px] font-extrabold uppercase tracking-[0.18em] text-green">
          Kerala Bites Policies
        </p>
        <h1 className="font-display text-5xl font-black uppercase text-ink">
          Terms of service
        </h1>
        <div className="mt-6 space-y-5 text-sm leading-relaxed text-ink">
          <p>
            All prices listed on Kerala Bites are in Indian Rupees (INR) and
            inclusive of applicable GST. Orders are confirmed upon successful
            Razorpay signature verification or Cash on Delivery confirmation.
          </p>
          <p>
            Promo codes (such as CRUNCH10 and KERALA50) apply according to the
            minimum cart subtotal and cannot be stacked on the same order.
          </p>
          <p>
            Operated by Kerala Bites (The Friends’ Food Company), Chathannoor,
            Kollam, Kerala.
          </p>
        </div>
      </div>
    </main>
  );
}

