"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Animates every <section> inside <main> as it enters the viewport on page
 * load and route navigation, respecting prefers-reduced-motion.
 */
export function ScrollRevealObserver() {
  const pathname = usePathname();

  useEffect(() => {
    if (
      typeof window === "undefined" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const sections = Array.from(
      document.querySelectorAll<HTMLElement>("main section"),
    );
    if (sections.length === 0) return;

    const revealed = new WeakSet<HTMLElement>();

    const reveal = (el: HTMLElement, delayMs = 0) => {
      if (revealed.has(el)) return;
      revealed.add(el);
      if (delayMs > 0) {
        el.style.transitionDelay = `${delayMs}ms`;
      }
      el.dataset.reveal = "visible";
    };

    // Only hide sections that are below the fold; never hide above-the-fold hero content
    const belowFoldSections = sections.filter((section) => {
      if (section.dataset.noReveal === "true") return false;
      const rect = section.getBoundingClientRect();
      return rect.top >= window.innerHeight * 0.92;
    });

    if (belowFoldSections.length === 0) return;

    belowFoldSections.forEach((section) => {
      section.dataset.reveal = "hidden";
      section.style.transitionDelay = "";
    });

    const observer = new IntersectionObserver(
      (entries) => {
        let batchIndex = 0;
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const el = entry.target as HTMLElement;
            reveal(el, batchIndex * 70);
            batchIndex += 1;
            observer.unobserve(el);
          }
        });
      },
      {
        threshold: 0.06,
        rootMargin: "0px 0px -32px 0px",
      },
    );

    const frameId = window.requestAnimationFrame(() => {
      belowFoldSections.forEach((section) => observer.observe(section));
    });

    return () => {
      window.cancelAnimationFrame(frameId);
      observer.disconnect();
    };
  }, [pathname]);

  return null;
}

