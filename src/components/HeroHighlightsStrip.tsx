"use client";

import { useEffect, useRef, useState } from "react";
import type { HeroHighlightItem } from "@/lib/db";
import { SnackImage } from "./SnackImage";

type HeroHighlightsStripProps = {
  items: HeroHighlightItem[];
};

export function HeroHighlightsStrip({ items }: HeroHighlightsStripProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        setInView(entry.isIntersecting);
      },
      { threshold: 0.2 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  if (items.length === 0) return null;

  return (
    <section
      ref={sectionRef}
      data-no-reveal="true"
      aria-label="Why Kerala Bites"
      className="relative overflow-hidden border-b border-[rgba(21,59,39,0.22)] bg-[#049D34] px-5 py-7 text-white md:px-[5%] md:py-9"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            "repeating-linear-gradient(115deg, transparent 0px, transparent 22px, rgba(255,255,255,0.18) 22px, rgba(255,255,255,0.18) 24px)",
        }}
      />
      <div className="relative z-10 mx-auto flex max-w-6xl flex-wrap items-start justify-center gap-x-8 gap-y-6 sm:gap-x-10 md:flex-nowrap md:justify-between lg:gap-x-12">
        {items.map((item, index) => {
          const hideOddLastOnMobile =
            items.length % 2 === 1 && index === items.length - 1;
          return (
            <div
              key={item.id}
              className={`${hideOddLastOnMobile ? "hidden md:flex" : "flex"} min-w-[110px] max-w-[160px] flex-1 flex-col items-center gap-2.5 text-center`}
            >
              <div
                style={{ transitionDelay: inView ? `${index * 85}ms` : "0ms" }}
                className={`flex h-14 w-14 items-center justify-center transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] md:h-16 md:w-16 ${
                  inView
                    ? "translate-y-0 scale-100 opacity-100"
                    : "translate-y-3 scale-75 opacity-0"
                }`}
              >
                <SnackImage
                  image={item.image}
                  alt={item.name}
                  className="h-full w-full object-contain"
                />
              </div>
              <p
                style={{
                  transitionDelay: inView ? `${index * 85 + 60}ms` : "0ms",
                }}
                className={`text-xs font-semibold leading-snug tracking-[0.02em] text-white transition-all duration-500 ease-out md:text-sm ${
                  inView
                    ? "translate-y-0 opacity-100"
                    : "translate-y-2 opacity-0"
                }`}
              >
                {item.name}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}

