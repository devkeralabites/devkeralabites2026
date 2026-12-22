"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { SiteContentItem } from "@/lib/db";
import { Icon } from "./Icon";
import { SnackImage } from "./SnackImage";

type StorySectionProps = {
  content?: SiteContentItem;
  principles: SiteContentItem[];
};

export function StorySection({ content, principles }: StorySectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const imageWrapRef = useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = useState(false);

  // Replayable one-by-one entrance for right-side content on every visit
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          setInView(entry.isIntersecting);
        }
      },
      { threshold: 0.15 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Scroll-scrubbed left-to-right image motion:
  // tracks scroll 1:1 — stops wherever scrolling stops, reaches real position as you scroll down,
  // and moves back to the left as you scroll up.
  useEffect(() => {
    const section = sectionRef.current;
    const imgWrap = imageWrapRef.current;
    if (!section || !imgWrap) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reducedMotion) {
      imgWrap.style.transform = "translate3d(0%, 0, 0)";
      return;
    }

    let rafId = 0;

    const updateImagePosition = () => {
      rafId = 0;
      const rect = section.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const startY = vh;
      const endY = vh * 0.15;
      const progress = Math.min(
        1,
        Math.max(0, (startY - rect.top) / Math.max(1, startY - endY)),
      );
      const translatePct = -100 * (1 - progress);
      imgWrap.style.transform = `translate3d(${translatePct.toFixed(2)}%, 0, 0)`;
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateImagePosition);
      }
    };

    updateImagePosition();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [content?.image]);

  if (!content) return null;

  const revealClass = inView
    ? "opacity-100 translate-y-0"
    : "opacity-0 translate-y-6";

  const baseStepDelay = 110;
  const ctaDelay = 300 + principles.length * 110 + 80;

  return (
    <section
      ref={sectionRef}
      id="story"
      data-no-reveal="true"
      className="grid grid-cols-1 items-center justify-between gap-[55px] overflow-x-hidden bg-teal px-5 py-[75px] text-white md:grid-cols-2 md:px-[5%] md:py-[130px] lg:grid-cols-[46%_46%]"
    >
      <div className="relative grid min-h-[400px] place-items-center md:min-h-[520px] lg:min-h-[640px]">
        {content.image && (
          <div
            ref={imageWrapRef}
            style={{
              transform: "translate3d(-100%, 0, 0)",
            }}
            className="relative h-[min(94vw,460px)] w-[min(94vw,460px)] overflow-hidden will-change-transform md:h-[min(46vw,640px)] md:w-[min(46vw,640px)]"
          >
            <SnackImage
              image={content.image}
              alt={content.title || "Story image"}
              className="h-full w-full object-contain"
            />
          </div>
        )}
        <div
          style={{ transitionDelay: inView ? "260ms" : "0ms" }}
          className={`absolute bottom-[4%] left-0 hidden -rotate-7 font-sans text-base font-bold italic leading-[1.2] text-note-lime transition-all duration-700 ease-out md:block ${revealClass}`}
        >
          Born from a<br />
          serious snack
          <br />
          obsession →
        </div>
      </div>

      <div className="max-w-[610px]">
        {content.subtitle && (
          <p
            style={{ transitionDelay: inView ? "0ms" : "0ms" }}
            className={`mb-[18px] text-[11px] font-extrabold uppercase tracking-[0.18em] text-yellow transition-all duration-700 ease-out ${revealClass}`}
          >
            {content.subtitle}
          </p>
        )}
        {content.title && (
          <h2
            style={{ transitionDelay: inView ? `${baseStepDelay}ms` : "0ms" }}
            className={`font-display text-[clamp(52px,6vw,84px)] font-black uppercase leading-[0.91] tracking-[-0.045em] text-white transition-all duration-700 ease-out ${revealClass}`}
          >
            {content.title}
          </h2>
        )}
        {content.body && (
          <p
            style={{
              transitionDelay: inView ? `${baseStepDelay * 2}ms` : "0ms",
            }}
            className={`my-[30px] max-w-[565px] text-sm leading-[1.75] text-white/78 transition-all duration-700 ease-out md:text-base ${revealClass}`}
          >
            {content.body}
          </p>
        )}

        {principles.length > 0 && (
          <div id="why" className="mb-[35px] border-t border-white/25">
            {principles.map((item, idx) => (
              <div
                key={item.contentKey}
                style={{
                  transitionDelay: inView ? `${300 + idx * 110}ms` : "0ms",
                }}
                className={`group cursor-default border-b border-white/25 py-[17px] text-xs font-bold uppercase tracking-[0.1em] transition-all duration-700 ease-out hover:border-yellow/60 ${revealClass}`}
              >
                <div className="flex origin-left gap-7 transition-transform duration-300 ease-out group-hover:translate-x-1.5 group-hover:scale-[1.06]">
                  <strong className="text-yellow">{item.subtitle}</strong>
                  <span>{item.title}</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {content.ctaLabel && content.ctaHref && (
          <div
            style={{ transitionDelay: inView ? `${ctaDelay}ms` : "0ms" }}
            className={`transition-all duration-700 ease-out ${revealClass}`}
          >
            <Link
              className="group inline-flex min-h-[53px] items-center gap-[30px] border border-white bg-transparent px-[22px] font-sans text-[11px] font-extrabold uppercase tracking-[0.08em] text-white transition-colors duration-200 hover:bg-white hover:text-ink"
              href={content.ctaHref}
            >
              {content.ctaLabel}{" "}
              <Icon
                name="arrow"
                className="brightness-0 invert group-hover:brightness-100 group-hover:invert-0"
              />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
