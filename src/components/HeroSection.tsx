"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { SiteContentItem } from "@/lib/db";
import { Icon } from "./Icon";
import { SnackImage } from "./SnackImage";

/** Animates heading text letter-by-letter from left into place without breaking words. */
function AnimatedHeroTitle({ text }: { text: string }) {
  const words = text.split(" ");
  const wordStarts = words.reduce<number[]>((acc, _word, idx) => {
    acc.push(idx === 0 ? 0 : acc[idx - 1] + words[idx - 1].length + 1);
    return acc;
  }, []);

  return (
    <>
      {words.map((word, wordIdx) => {
        const startOffset = wordStarts[wordIdx] ?? 0;
        return (
          <span
            key={`${word}-${wordIdx}`}
            className="mr-[0.22em] inline-block whitespace-nowrap last:mr-0"
          >
            {Array.from(word).map((char, charIdx) => (
              <span
                key={`${wordIdx}-${charIdx}`}
                className="hero-letter-in inline-block"
                style={{
                  animationDelay: `${(startOffset + charIdx) * 24}ms`,
                }}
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

export function HeroSection({ items }: { items: SiteContentItem[] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const count = items.length;
  const safeIndex = count > 0 ? activeIndex % count : 0;

  useEffect(() => {
    if (count <= 1 || paused) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % count);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [count, paused]);

  if (count === 0) return null;

  const content = items[safeIndex];
  const slideKey = `${content.contentKey}-${safeIndex}`;

  return (
    <section
      data-no-reveal="true"
      className="relative grid grid-cols-1 border-b border-[rgba(21,59,39,0.22)] bg-white md:h-[calc(100svh-121px)] md:grid-cols-2 md:overflow-hidden lg:grid-cols-[49%_51%]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="relative z-2 flex min-h-[380px] flex-col items-start justify-center overflow-hidden px-[22px] py-12 md:h-full md:min-h-0 md:px-[5vw] md:py-12 lg:px-[7vw]">
        {/* Slowly rotating yellow triangle background accents */}
        <svg
          aria-hidden="true"
          viewBox="0 0 240 240"
          className="hero-spin-slow pointer-events-none absolute -right-14 -top-12 z-0 h-[280px] w-[280px] select-none opacity-45 md:-right-10 md:top-8 md:h-[360px] md:w-[360px]"
        >
          <polygon
            points="120,18 224,202 16,202"
            fill="#f5c52e"
            stroke="#f5c52e"
            strokeWidth="12"
            strokeLinejoin="round"
          />
        </svg>
        <svg
          aria-hidden="true"
          viewBox="0 0 240 240"
          className="hero-spin-slow-reverse pointer-events-none absolute -bottom-16 -left-16 z-0 h-[220px] w-[220px] select-none opacity-40 md:-bottom-14 md:-left-12 md:h-[290px] md:w-[290px]"
        >
          <polygon
            points="120,18 224,202 16,202"
            fill="#f5c52e"
            stroke="#f5c52e"
            strokeWidth="12"
            strokeLinejoin="round"
          />
        </svg>

        <div
          key={slideKey}
          className="relative z-10 flex flex-col items-start"
        >
          {content.subtitle && (
            <p
              className="hero-slide-left mb-[18px] text-[11px] font-extrabold uppercase tracking-[0.18em] text-green"
              style={{ animationDelay: "40ms" }}
            >
              {content.subtitle}
            </p>
          )}
          {content.title && (
            <h1 className="max-w-[680px] font-display text-[clamp(52px,14vw,82px)] font-black uppercase leading-[0.92] tracking-[-0.04em] text-ink md:text-[clamp(64px,6.8vw,106px)]">
              <AnimatedHeroTitle text={content.title} />
            </h1>
          )}
          {content.body && (
            <p
              className="hero-slide-left my-6 max-w-[550px] text-[15px] leading-[1.65] text-ink md:my-[28px] md:text-[17px]"
              style={{ animationDelay: "260ms" }}
            >
              {content.body}
            </p>
          )}
          {content.ctaLabel && content.ctaHref && (
            <Link
              className="hero-slide-left inline-flex min-h-14 items-center justify-center gap-[22px] bg-green px-6 font-sans text-xs font-extrabold uppercase tracking-[0.08em] text-white shadow-[5px_5px_0_var(--ink)] transition-all duration-200 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[7px_7px_0_var(--ink)]"
              style={{ animationDelay: "360ms" }}
              href={content.ctaHref}
            >
              {content.ctaLabel} <Icon name="arrow" size={18} />
            </Link>
          )}
        </div>
      </div>

      <div className="relative order-first h-[380px] overflow-hidden bg-light-green sm:h-[460px] md:order-none md:h-full">
        {content.image && (
          <div key={slideKey} className="hero-image-fade absolute inset-0">
            <SnackImage
              image={content.image}
              alt={content.title || "Hero banner"}
              className="h-full w-full object-cover object-[center_56%]"
              eager
            />
          </div>
        )}
        <div className="absolute right-[8%] top-[8%] z-3 flex h-[90px] w-[90px] rotate-9 flex-col items-center justify-center gap-1 rounded-full bg-teal text-center font-display text-[25px] font-black uppercase leading-none text-white shadow-[4px_4px_0_var(--ink)] md:h-[112px] md:w-[112px] md:text-[31px]">
          <span>Made</span>
          <small className="text-[12px] leading-none tracking-[0.06em] md:text-[14px]">
            in Kerala
          </small>
        </div>
      </div>
    </section>
  );
}
