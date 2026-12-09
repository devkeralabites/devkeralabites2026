import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How Kerala Bites collects and protects customer order and payment details.",
};

export default function PrivacyPage() {
  return (
    <main className="bg-cream px-5 py-14 md:px-[5%] md:py-20">
      <div className="mx-auto max-w-3xl border-2 border-ink bg-paper p-7 shadow-[6px_6px_0_var(--ink)] md:p-10">
        <p className="mb-2 text-[11px] font-extrabold uppercase tracking-[0.18em] text-green">
          Kerala Bites Policies
        </p>
        <h1 className="font-display text-5xl font-black uppercase text-ink">
          Privacy policy
        </h1>
        <div className="mt-6 space-y-5 text-sm leading-relaxed text-ink">
          <p>
            We collect only the customer name, email, phone number, and delivery
            address needed to fulfill and track your snack orders in our MySQL
            storefront database.
          </p>
          <p>
            Online card, UPI, and NetBanking payments are processed directly by
            Razorpay over encrypted channels. Kerala Bites never stores raw card
            numbers, CVVs, or UPI PINs on its servers—only Razorpay order/payment
            reference IDs and verified signatures.
          </p>
          <p>
            For data deletion or privacy requests, reach out to our team at{" "}
            <a href="/contact" className="font-bold text-green underline">
              /contact
            </a>{" "}
            or call +91 99957 99177.
          </p>
        </div>
      </div>
    </main>
  );
}

