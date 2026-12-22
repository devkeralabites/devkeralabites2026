import type { Metadata } from "next";
import Link from "next/link";
import { HeroHighlightsStrip } from "@/components/HeroHighlightsStrip";
import { Icon } from "@/components/Icon";
import { MarqueeBanner } from "@/components/MarqueeBanner";
import { SnackImage } from "@/components/SnackImage";
import { getHeroHighlightsFromDb, getSiteContentFromDb } from "@/lib/db";

export const metadata: Metadata = {
  title: "Our Story & Why Crunch",
  description:
    "How Kerala Bites brings Mom’s Chathannoor recipes, pure coconut oil, and bold Kerala flavours to your snack shelf.",
};

export const dynamic = "force-dynamic";

export default async function StoryPage() {
  const [siteContent, highlights] = await Promise.all([
    getSiteContentFromDb(),
    getHeroHighlightsFromDb(),
  ]);
  const storyHero = siteContent.byKey.story_hero;
  const principles = siteContent.bySection.principles ?? [];
  const faqs = siteContent.bySection.faq ?? [];
  const marqueeItems = (siteContent.bySection.marquee ?? [])
    .map((item) => item.title)
    .filter((label): label is string => Boolean(label));

  return (
    <main>
      {storyHero && (
        <section
          data-no-reveal="true"
          className="grid min-h-[calc(100svh-107px)] grid-cols-1 items-center gap-8 bg-teal px-5 py-10 text-white md:h-[calc(100svh-121px)] md:grid-cols-2 md:gap-8 md:overflow-hidden md:px-[5%] md:py-4 lg:grid-cols-[44%_56%]"
        >
          <div>
            {storyHero.subtitle && (
              <p
                className="hero-slide-left mb-4 text-[11px] font-extrabold uppercase tracking-[0.18em] text-yellow"
                style={{ animationDelay: "80ms" }}
              >
                {storyHero.subtitle}
              </p>
            )}
            {storyHero.title && (
              <h1
                className="hero-slide-left font-display text-[clamp(44px,7.5vw,88px)] font-black uppercase leading-[0.9] tracking-[-0.045em] text-white"
                style={{ animationDelay: "200ms" }}
              >
                {storyHero.title}
              </h1>
            )}
            {storyHero.body && (
              <p
                className="hero-slide-left mt-5 max-w-xl text-sm leading-relaxed text-white/80 md:text-base"
                style={{ animationDelay: "340ms" }}
              >
                {storyHero.body}
              </p>
            )}
            <div
              className="hero-slide-left mt-7 flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:justify-center md:justify-start"
              style={{ animationDelay: "480ms" }}
            >
              {storyHero.ctaLabel && storyHero.ctaHref && (
                <Link
                  href={storyHero.ctaHref}
                  className="inline-flex min-h-14 w-full items-center justify-center gap-4 bg-yellow px-6 text-xs font-extrabold uppercase tracking-[0.08em] text-ink shadow-[5px_5px_0_#0d2321] sm:w-auto"
                >
                  {storyHero.ctaLabel} <Icon name="arrow" size={18} />
                </Link>
              )}
              <Link
                href="/contact"
                className="group inline-flex min-h-14 w-full items-center justify-center gap-4 border border-white px-6 text-xs font-extrabold uppercase tracking-[0.08em] text-white hover:bg-white hover:text-ink sm:w-auto"
              >
                Bulk &amp; party orders
              </Link>
            </div>
          </div>

          {storyHero.image && (
            <div className="relative -mx-5 flex h-full w-[calc(100%+2.5rem)] items-center justify-center md:mx-0 md:w-full">
              <div className="flex h-full w-full items-center justify-center">
                <SnackImage
                  image={storyHero.image}
                  alt={storyHero.title || "Kerala Bites story"}
                  className="h-auto max-h-[82svh] w-full scale-105 object-contain md:h-full md:max-h-full md:scale-100"
                  eager
                />
              </div>
            </div>
          )}
        </section>
      )}

      <MarqueeBanner items={marqueeItems} />

      {principles.length > 0 && (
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
            {principles.map((item) => (
              <article
                key={item.contentKey}
                className="border-2 border-ink bg-paper p-7 shadow-[6px_6px_0_var(--ink)]"
              >
                <span className="font-display text-5xl font-black text-green">
                  {item.subtitle}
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
      )}

      <HeroHighlightsStrip items={highlights} />

      {faqs.length > 0 && (
        <section className="border-t border-[rgba(21,59,39,0.22)] bg-paper px-5 py-16 md:px-[5%] md:py-24">
          <div className="mx-auto max-w-4xl">
            <p className="mb-3 text-[11px] font-extrabold uppercase tracking-[0.18em] text-green">
              Frequently asked
            </p>
            <h2 className="mb-10 font-display text-[clamp(40px,5vw,64px)] font-black uppercase leading-[0.92] text-ink">
              Snack shelf FAQ.
            </h2>
            <div className="divide-y divide-[rgba(21,59,39,0.22)] border-y border-[rgba(21,59,39,0.22)]">
              {faqs.map((faq) => (
                <details key={faq.contentKey} className="group py-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-2xl font-extrabold uppercase text-ink">
                    <span>{faq.title}</span>
                    <span className="text-xl text-green transition-transform group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <p className="mt-3 text-sm leading-relaxed text-muted">
                    {faq.body}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
