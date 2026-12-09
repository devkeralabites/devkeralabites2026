import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/Icon";
import { MarqueeBanner } from "@/components/MarqueeBanner";
import { SnackImage } from "@/components/SnackImage";

export const metadata: Metadata = {
  title: "Our Story & Why Crunch",
  description:
    "How Kerala Bites brings Mom’s Chathannoor recipes, pure coconut oil, and bold Kerala flavours to your snack shelf.",
};

const STORY_PRINCIPLES = [
  {
    number: "01",
    title: "Traditional Kerala recipes",
    body: "Every batch starts with hand-selected Nendran bananas, palm jaggery, and freshly ground spices sourced from trusted farms around Kollam.",
  },
  {
    number: "02",
    title: "No weird stuff",
    body: "Pure coconut oil, sea salt, turmeric, and real chillies—zero artificial colours, zero synthetic flavour dust, and zero preservatives.",
  },
  {
    number: "03",
    title: "Maximum crunch",
    body: "Small-batch frying and immediate nitrogen-sealed packing lock in crispness from our Chathannoor kitchen straight to your doorstep.",
  },
];

const FAQS = [
  {
    q: "What oil do you fry your banana chips in?",
    a: "Our traditional Kerala banana chips, kanthari chips, and jackfruit chips are cooked in 100% pure coconut oil for authentic aroma and snap.",
  },
  {
    q: "How long do snacks stay crunchy after delivery?",
    a: "Unopened packs stay fresh and crisp for 60–90 days. Once opened, store them in an airtight jar (or enjoy our resealable jar collection).",
  },
  {
    q: "Do you ship outside Kerala?",
    a: "Yes! We dispatch pan-India from Chathannoor, Kollam within 24 hours of order confirmation. Orders ₹499 and above ship free.",
  },
  {
    q: "Which payment methods are supported?",
    a: "We accept UPI (GPay, PhonePe, Paytm), Credit/Debit cards, and NetBanking through Razorpay, plus Cash on Delivery across serviceable PIN codes.",
  },
];

export default function StoryPage() {
  return (
    <main>
      <section className="grid grid-cols-1 items-center gap-12 bg-teal px-5 py-16 text-white md:grid-cols-2 md:px-[5%] md:py-24">
        <div>
          <p className="mb-4 text-[11px] font-extrabold uppercase tracking-[0.18em] text-yellow">
            The Friends’ Food Company · Kerala, India
          </p>
          <h1 className="font-display text-[clamp(52px,8vw,92px)] font-black uppercase leading-[0.9] tracking-[-0.045em] text-white">
            Mom’s recipe.{" "}
            <em className="italic text-yellow">Loved worldwide.</em>
          </h1>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-white/80">
            Kerala Bites started in Chathannoor, Kollam with a simple obsession:
            bottle the unmistakable crunch of home-kitchen Nendran banana chips,
            fiery kanthari, and warm jaggery sweets without cutting corners.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              href="/shop"
              className="inline-flex min-h-14 items-center gap-4 bg-yellow px-6 text-xs font-extrabold uppercase tracking-[0.08em] text-ink shadow-[5px_5px_0_#0d2321]"
            >
              Shop all snacks <Icon name="arrow" size={18} />
            </Link>
            <Link
              href="/contact"
              className="group inline-flex min-h-14 items-center gap-4 border border-white px-6 text-xs font-extrabold uppercase tracking-[0.08em] text-white hover:bg-white hover:text-ink"
            >
              Bulk &amp; party orders
            </Link>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-md">
          <SnackImage
            image="banana-story"
            alt="Bowl of golden Kerala Bites banana chips"
            className="h-auto w-full object-contain"
            eager
          />
        </div>
      </section>

      <MarqueeBanner />

      <section
        id="principles"
        className="bg-cream px-5 py-16 md:px-[5%] md:py-24"
      >
        <p className="mb-3 text-[11px] font-extrabold uppercase tracking-[0.18em] text-green">
          Why crunch?
        </p>
        <h2 className="mb-12 max-w-2xl font-display text-[clamp(44px,6vw,74px)] font-black uppercase leading-[0.91] tracking-[-0.04em] text-ink">
          Three rules we never break.
        </h2>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {STORY_PRINCIPLES.map((item) => (
            <article
              key={item.number}
              className="border-2 border-ink bg-paper p-7 shadow-[6px_6px_0_var(--ink)]"
            >
              <span className="font-display text-5xl font-black text-green">
                {item.number}
              </span>
              <h3 className="mt-4 font-display text-3xl font-extrabold uppercase text-ink">
                {item.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                {item.body}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="border-t border-[rgba(21,59,39,0.22)] bg-paper px-5 py-16 md:px-[5%] md:py-24">
        <div className="mx-auto max-w-4xl">
          <p className="mb-3 text-[11px] font-extrabold uppercase tracking-[0.18em] text-green">
            Frequently asked
          </p>
          <h2 className="mb-10 font-display text-[clamp(40px,5vw,64px)] font-black uppercase leading-[0.92] text-ink">
            Snack shelf FAQ.
          </h2>
          <div className="divide-y divide-[rgba(21,59,39,0.22)] border-y border-[rgba(21,59,39,0.22)]">
            {FAQS.map((faq) => (
              <details key={faq.q} className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-2xl font-extrabold uppercase text-ink">
                  <span>{faq.q}</span>
                  <span className="text-xl text-green group-open:rotate-45 transition-transform">
                    +
                  </span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-muted">
                  {faq.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}

