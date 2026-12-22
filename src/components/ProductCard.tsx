"use client";

import Link from "next/link";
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
  return (
    <article className="group flex h-full min-w-0 flex-col">
      <Link
        href={`/product/${product.slug}`}
        className={`relative grid w-full place-items-center overflow-hidden ${
          jars ? "aspect-[7/10]" : "aspect-[1080/1580]"
        }`}
        style={{ backgroundColor: product.accent }}
        aria-label={`View ${product.name} — ${product.subtitle}`}
      >
        {product.badge && (
          <span className="absolute left-2 top-2 z-3 rounded-[20px] bg-paper px-2 py-[5px] text-xs font-extrabold uppercase tracking-[0.09em] text-ink md:left-3.5 md:top-3.5 md:px-[11px] md:py-2 md:text-[9px]">
            {product.badge}
          </span>
        )}
        <SnackImage
          image={product.image}
          alt={`${product.name} — ${product.subtitle}`}
          className="absolute inset-0 h-full w-full object-cover object-[center_51%] transition-transform duration-350 group-hover:scale-[1.035]"
        />
      </Link>

      <div
        className={`flex flex-1 flex-col justify-between gap-1 px-0 pt-3 pb-2.5 md:flex-row md:gap-2 md:px-0.5 md:pt-[18px] md:pb-3 ${
          jars ? "flex-wrap" : ""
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
          <p className="mt-1 text-sm text-muted">{product.subtitle}</p>
        </div>
        <div className="flex items-baseline gap-2 pt-0 md:pt-[7px]">
          <strong className="text-sm font-bold text-ink">
            {formatRupees(product.price)}
          </strong>
          {product.compareAtPrice && (
            <span className="text-xs text-muted line-through">
              {formatRupees(product.compareAtPrice)}
            </span>
          )}
        </div>
      </div>

      <button
        type="button"
        className="group/btn mt-auto flex min-h-11 w-full items-center justify-between gap-1 bg-green px-3 py-2.5 font-sans text-sm font-extrabold uppercase tracking-normal text-white shadow-[5px_5px_0_var(--ink)] transition-all duration-200 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[7px_7px_0_var(--ink)] focus-visible:outline-2 focus-visible:outline-green focus-visible:outline-offset-[3px] md:px-4 md:py-3.5 md:tracking-[0.08em]"
        onClick={() => onAdd(product)}
        aria-label={`Add ${product.name}, ${product.subtitle}, to bag`}
      >
        <span>Add to bag</span>
        <Icon name="cart" size={18} className="brightness-0 invert" />
      </button>
    </article>
  );
}
