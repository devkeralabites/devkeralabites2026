"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { SiteContentItem } from "@/lib/db";
import { Icon } from "./Icon";
import { SnackImage } from "./SnackImage";

export function CrowdPleaserSection({
  content,
}: {
  content?: SiteContentItem;
}) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const parallaxImgRef = useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = useState(false);

  // Replayable entrance animation on every visit
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          setInView(entry.isIntersecting);
        }
      },
      { threshold: 0.18 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Subtle vertical parallax on the framed photo while scrolling past
  useEffect(() => {
    const section = sectionRef.current;
    const imgLayer = parallaxImgRef.current;
    if (!section || !imgLayer) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    let rafId = 0;
    const update = () => {
      rafId = 0;
      const rect = section.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const centerOffset = (rect.top + rect.height / 2 - vh / 2) / vh;
      const shiftY = Math.max(-24, Math.min(24, centerOffset * 34));
      imgLayer.style.transform = `translate3d(0, ${shiftY.toFixed(1)}px, 0) scale(1.08)`;
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [content?.image]);

  if (!content) return null;

  const titleWords = (content.title ?? "").trim().split(/\s+/).filter(Boolean);
  const bodyDelay = Math.min(480, titleWords.length * 75 + 120);
  const ctaDelay = bodyDelay + 120;

  return (
    <section
      ref={sectionRef}
      data-no-reveal="true"
      className="grid min-h-[650px] grid-cols-1 items-center justify-between gap-[60px] overflow-x-hidden border-t-4 border-brand-green bg-light-green px-5 py-[75px] md:grid-cols-[40%_58%] md:px-[5%] md:py-20 lg:grid-cols-[42%_55%]"
    >
      <div className="max-w-[510px] text-ink">
        {content.subtitle && (
          <div className="mb-[18px] flex items-center gap-3">
            <span
              className={`inline-block h-[2px] bg-green transition-all duration-700 ease-out ${
                inView ? "w-7 opacity-100" : "w-0 opacity-0"
              }`}
            />
            <p
              className={`text-[11px] font-extrabold uppercase tracking-[0.18em] text-green transition-all duration-600 ease-out ${
                inView
                  ? "translate-x-0 opacity-100"
                  : "-translate-x-3 opacity-0"
              }`}
            >
              {content.subtitle}
            </p>
          </div>
        )}

        {titleWords.length > 0 && (
          <h2 className="flex flex-wrap gap-x-[0.22em] gap-y-[0.04em] font-display text-[clamp(52px,6vw,84px)] font-black uppercase leading-[0.91] tracking-[-0.045em] text-ink">
            {titleWords.map((word, idx) => (
              <span key={`${word}-${idx}`} className="inline-block overflow-hidden py-0.5">
                <span
                  style={{
                    transitionDelay: inView ? `${80 + idx * 75}ms` : "0ms",
                  }}
                  className={`inline-block transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    inView ? "translate-y-0" : "translate-y-[115%]"
                  }`}
                >
                  {word}
                </span>
              </span>
            ))}
          </h2>
        )}

        {content.body && (
          <p
            style={{ transitionDelay: inView ? `${bodyDelay}ms` : "0ms" }}
            className={`my-[25px] max-w-[460px] text-base leading-[1.65] text-ink transition-all duration-700 ease-out ${
              inView ? "translate-y-0 opacity-100" : "translate-y-5 opacity-0"
            }`}
          >
            {content.body}
          </p>
        )}

        {content.ctaLabel && content.ctaHref && (
          <div
            style={{ transitionDelay: inView ? `${ctaDelay}ms` : "0ms" }}
            className={`transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              inView
                ? "scale-100 translate-y-0 opacity-100"
                : "scale-95 translate-y-4 opacity-0"
            }`}
          >
            <Link
              className="inline-flex min-h-14 items-center justify-center gap-[26px] bg-ink px-6 font-sans text-xs font-extrabold uppercase tracking-[0.08em] text-white shadow-[5px_5px_0_var(--color-warm-shadow)] transition-all duration-200 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[7px_7px_0_var(--color-warm-shadow)]"
              href={content.ctaHref}
            >
              {content.ctaLabel}{" "}
              <Icon name="arrow" className="brightness-0 invert" />
            </Link>
          </div>
        )}
      </div>

      {content.image && (
        <div
          style={{ transitionDelay: inView ? "140ms" : "0ms" }}
          className={`relative grid h-[420px] place-items-center overflow-hidden border-2 border-ink bg-[#f5d06c] transition-all duration-800 ease-[cubic-bezier(0.22,1,0.36,1)] md:h-[500px] ${
            inView
              ? "rotate-0 scale-100 opacity-100 shadow-[9px_9px_0_var(--ink)]"
              : "rotate-2 scale-90 opacity-0 shadow-[0_0_0_var(--ink)]"
          }`}
        >
          <div
            ref={parallaxImgRef}
            className="absolute inset-0 h-full w-full will-change-transform"
          >
            <SnackImage
              image={content.image}
              alt={content.title || "Featured banner"}
              className="h-full w-full object-cover object-center"
            />
          </div>
        </div>
      )}
    </section>
  );
}
