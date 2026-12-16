import type { Metadata } from "next";
import { MarqueeBanner } from "@/components/MarqueeBanner";
import { ShopCatalogClient } from "@/components/ShopCatalogClient";
import { getCatalogProducts, getSiteContentFromDb } from "@/lib/db";

export const metadata: Metadata = {
  title: "Shop All Kerala Snacks",
  description:
    "Browse Kerala Bites banana chips, spicy potato sticks, jackfruit chips, maduraseva, and traditional sesame sweets.",
};

export const dynamic = "force-dynamic";

function AnimatedLetters({
  text,
  startOffset = 0,
}: {
  text: string;
  startOffset?: number;
}) {
  const words = text.split(" ");
  const wordStarts = words.reduce<number[]>((acc, _word, idx) => {
    acc.push(idx === 0 ? startOffset : acc[idx - 1] + words[idx - 1].length + 1);
    return acc;
  }, []);

  return (
    <>
      {words.map((word, wordIdx) => {
        const wordStart = wordStarts[wordIdx] ?? startOffset;
        return (
          <span
            key={`${word}-${wordIdx}`}
            className="mr-[0.22em] inline-block whitespace-nowrap last:mr-0"
          >
            {Array.from(word).map((char, charIdx) => (
              <span
                key={`${wordIdx}-${charIdx}`}
                className="hero-letter-in inline-block"
                style={{ animationDelay: `${(wordStart + charIdx) * 32}ms` }}
              >
                {char}
              </span>
            ))}
          </span>
        );
      })}
    </>
  );
}

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const params = await searchParams;
  const [products, siteContent] = await Promise.all([
    getCatalogProducts(),
    getSiteContentFromDb(),
  ]);
  const marqueeItems = (siteContent.bySection.marquee ?? [])
    .map((item) => item.title)
    .filter((label): label is string => Boolean(label));

  return (
    <main>
      <section
        data-no-reveal="true"
        className="border-b border-[rgba(21,59,39,0.22)] bg-light-green px-5 py-14 md:px-[5%] md:py-20"
      >
        <p
          className="hero-slide-left mb-3 text-[11px] font-extrabold uppercase tracking-[0.18em] text-green"
          style={{ animationDelay: "40ms" }}
        >
          Small-batch Kerala pantry
        </p>
        <h1 className="max-w-3xl font-display text-[clamp(52px,10vw,96px)] font-black uppercase leading-[0.9] tracking-[-0.045em] text-ink">
          <AnimatedLetters text="Shop all" startOffset={0} />{" "}
          <em className="italic text-green">
            <AnimatedLetters text="crunch." startOffset={9} />
          </em>
        </h1>
        <p
          className="hero-slide-left mt-4 max-w-xl text-base leading-relaxed text-ink"
          style={{ animationDelay: "420ms" }}
        >
          Cooked in pure coconut oil in Chathannoor, Kerala. Free shipping across
          India on orders above ₹499.
        </p>
      </section>

      <MarqueeBanner items={marqueeItems} />

      <ShopCatalogClient
        products={products}
        initialCategory={params.category || "all"}
      />
    </main>
  );
}

