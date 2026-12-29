"use client";

import Link from "next/link";
import { useState } from "react";
import { formatRupees, type Product } from "@/data/products";
import { Icon } from "./Icon";
import { SnackImage } from "./SnackImage";

type ProductCardProps = {
  product: Product;
  jars?: boolean;
  onAdd: (product: Product) => void;
};

export function ProductCard({
  product,
  jars = false,
  onAdd,
}: ProductCardProps) {
  const variants =
    product.variants && product.variants.length > 0
      ? product.variants
      : [
          {
            weightLabel: product.weightLabel,
            price: product.price,
            compareAtPrice: product.compareAtPrice,
            stock: product.stock,
          },
        ];
  const [selectedIdx, setSelectedIdx] = useState(0);
  const activeVariant = variants[selectedIdx] ?? variants[0];

  const handleAdd = () => {
    onAdd({
      ...product,
      weightLabel: activeVariant.weightLabel,
      price: activeVariant.price,
      compareAtPrice: activeVariant.compareAtPrice,
      stock: activeVariant.stock,
    });
  };

  return (
    <article className="group flex flex-1 flex-col">
      <Link
        href={`/product/${product.slug}`}
        className={`relative block overflow-hidden transition-transform duration-300 group-hover:-translate-y-1 ${
          jars ? "aspect-square" : "aspect-[370/490]"
        }`}
        style={{ backgroundColor: product.accent }}
      >
        {product.badge && (
          <span className="absolute left-3.5 top-3.5 z-2 rounded-full bg-paper px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.08em] text-ink">
            {product.badge}
          </span>
        )}
        <SnackImage
          image={product.image}
          alt={`${product.name} — ${product.subtitle}`}
          className="h-full w-full object-cover transition-transform duration-400 group-hover:scale-[1.03]"
        />
      </Link>

      <div
        className={`flex items-start justify-between gap-2.5 pt-4 ${
          variants.length > 1 ? "pb-3" : "pb-[18px]"
        }`}
      >
        <div>
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.08em] text-muted">
            {product.productCode}
          </p>
          <Link href={`/product/${product.slug}`} className="hover:text-green">
            <h3 className="font-display text-[clamp(20px,5vw,25px)] font-extrabold uppercase leading-none text-ink transition-colors group-hover:text-green md:text-[27px] md:leading-tight">
              {product.name}
            </h3>
          </Link>
          <p className="mt-1 text-sm text-muted">
            {variants.length > 1
              ? `${product.subtitle.split("·")[0].trim()} · ${activeVariant.weightLabel}`
              : product.subtitle}
          </p>
        </div>
        <div className="flex items-baseline gap-2 pt-0 md:pt-[7px]">
          <strong className="text-sm font-bold text-ink">
            {formatRupees(activeVariant.price)}
          </strong>
          {activeVariant.compareAtPrice && (
            <span className="text-xs text-muted line-through">
              {formatRupees(activeVariant.compareAtPrice)}
            </span>
          )}
        </div>
      </div>

      {variants.length > 1 && (
        <div className="mb-3 flex flex-wrap gap-1.5">
          {variants.map((v, idx) => {
            const active = idx === selectedIdx;
            return (
              <button
                key={v.weightLabel}
                type="button"
                onClick={() => setSelectedIdx(idx)}
                className={`border px-2 py-1 text-[10px] font-extrabold uppercase tracking-[0.06em] transition-colors ${
                  active
                    ? "border-ink bg-ink text-white"
                    : "border-ink/25 bg-paper text-ink hover:border-ink"
                }`}
              >
                {v.weightLabel}
              </button>
            );
          })}
        </div>
      )}

      <button
        type="button"
        disabled={activeVariant.stock === 0}
        className="group/btn mt-auto flex min-h-11 w-full items-center justify-between gap-1 bg-green px-3 py-2.5 font-sans text-sm font-extrabold uppercase tracking-normal text-white shadow-[5px_5px_0_var(--ink)] transition-all duration-200 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[7px_7px_0_var(--ink)] focus-visible:outline-2 focus-visible:outline-green focus-visible:outline-offset-[3px] disabled:cursor-not-allowed disabled:opacity-55 md:px-4 md:py-3.5 md:tracking-[0.08em]"
        onClick={handleAdd}
        aria-label={`Add ${product.name}, ${activeVariant.weightLabel}, to bag`}
      >
        <span>{activeVariant.stock === 0 ? "Out of stock" : "Add to bag"}</span>
        <Icon name="cart" size={18} className="brightness-0 invert" />
      </button>
    </article>
  );
}
