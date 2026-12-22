"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Product } from "@/data/products";
import { Icon } from "./Icon";
import { ProductCard } from "./ProductCard";

type ProductsSectionProps = {
  id: string;
  headingId?: string;
  eyebrow: string;
  title: string;
  description?: string;
  actionLabel?: string;
  actionHref?: string;
  mobileViewAllHref?: string;
  items: Product[];
  jars?: boolean;
  surface?: "cream" | "paper" | "white";
  onAdd: (product: Product) => void;
};

export function ProductsSection({
  id,
  headingId,
  eyebrow,
  title,
  description,
  actionLabel,
  actionHref,
  mobileViewAllHref,
  items,
  jars = false,
  surface = "cream",
  onAdd,
}: ProductsSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [visitKey, setVisitKey] = useState(0);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        if (entry.isIntersecting) {
          setInView(true);
          setVisitKey((prev) => prev + 1);
        } else {
          setInView(false);
        }
      },
      { threshold: 0.08 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const sectionBg =
    surface === "paper"
      ? "bg-paper"
      : surface === "white"
        ? "bg-white"
        : "bg-cream";

  const gridClass = jars
    ? "grid grid-cols-2 gap-x-3 gap-y-7 md:grid-cols-3 md:gap-x-[18px] xl:grid-cols-4"
    : "grid grid-cols-2 gap-x-3 gap-y-6 md:grid-cols-3 md:gap-x-[18px] md:gap-y-[35px] lg:grid-cols-4 lg:gap-[18px]";

  return (
    <section
      ref={sectionRef}
      id={id}
      data-no-reveal="true"
      aria-labelledby={headingId}
      className={`px-5 py-[75px] md:px-[5%] md:py-[110px] ${sectionBg}`}
    >
      <div
        key={`header-${visitKey}`}
        className={`mb-[45px] flex items-start justify-between md:items-end ${
          inView ? "hero-slide-left" : "opacity-0"
        }`}
      >
        <div>
          <p className="mb-[18px] text-[11px] font-extrabold uppercase tracking-[0.18em] text-green">
            {eyebrow}
          </p>
          <h2
            id={headingId}
            className="font-display text-[clamp(52px,6vw,84px)] font-black uppercase leading-[0.91] tracking-[-0.045em] text-ink"
          >
            {title}
          </h2>
          {description && (
            <p className="mt-4 max-w-xl text-base leading-relaxed text-ink">
              {description}
            </p>
          )}
        </div>

        {actionLabel && actionHref && (
          <Link
            href={actionHref}
            className="hidden min-h-11 items-center gap-2.5 text-xs font-extrabold uppercase tracking-[0.08em] text-ink transition-opacity duration-200 hover:opacity-65 md:inline-flex"
          >
            {actionLabel} <Icon name="arrow" size={18} />
          </Link>
        )}
      </div>

      <div className={gridClass}>
        {items.map((product, index) => (
          <div
            key={`${product.id}-${visitKey}`}
            className={inView ? "product-card-in flex flex-col" : "flex flex-col opacity-0"}
            style={
              inView
                ? { animationDelay: `${Math.min(index, 7) * 85}ms` }
                : undefined
            }
          >
            <ProductCard product={product} jars={jars} onAdd={onAdd} />
          </div>
        ))}
      </div>

      {(mobileViewAllHref || actionHref) && (
        <div className="mt-8 flex justify-center md:hidden">
          <Link
            href={mobileViewAllHref || actionHref!}
            className="inline-flex min-h-13 items-center justify-center gap-[22px] bg-yellow px-6 font-sans text-xs font-extrabold uppercase tracking-[0.08em] text-ink shadow-[5px_5px_0_var(--ink)] transition-all duration-200 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[7px_7px_0_var(--ink)]"
          >
            View all <Icon name="arrow" size={18} />
          </Link>
        </div>
      )}
    </section>
  );
}
