"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useCart } from "@/context/CartContext";
import { formatRupees, type Product } from "@/data/products";
import { Icon } from "./Icon";
import { ProductCard } from "./ProductCard";
import { SnackImage } from "./SnackImage";

type ProductDetailClientProps = {
  product: Product;
  related: Product[];
};

const SPICE_LABELS: Record<Product["spiceLevel"], string> = {
  mild: "Classic & Mild",
  medium: "Balanced Pepper / Tang",
  fiery: "Fiery Kanthari Heat",
  sweet: "Traditional Jaggery Sweet",
};

export function ProductDetailClient({
  product,
  related,
}: ProductDetailClientProps) {
  const router = useRouter();
  const { addToCart } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [activeVariantIdx, setActiveVariantIdx] = useState(0);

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
  const activeVariant = variants[activeVariantIdx] ?? variants[0];

  const gallery =
    product.images && product.images.length > 0
      ? product.images
      : [product.image];
  const currentImage = gallery[activeImageIdx] ?? product.image;

  const selectedProduct: Product = {
    ...product,
    weightLabel: activeVariant.weightLabel,
    price: activeVariant.price,
    compareAtPrice: activeVariant.compareAtPrice,
    stock: activeVariant.stock,
  };

  const handleBuyNow = () => {
    addToCart(selectedProduct, quantity, false);
    router.push("/checkout");
  };

  return (
    <main className="bg-cream pb-28 md:pb-0">
      <section className="grid grid-cols-1 bg-paper md:grid-cols-2 md:gap-10 md:px-[5%]">
        <div className="relative flex flex-col-reverse items-center justify-center gap-4 overflow-hidden px-5 pt-5 pb-2 md:min-h-[760px] md:flex-row md:items-start md:justify-center md:gap-4 md:px-0 md:py-10">
          <div className="flex shrink-0 flex-row items-center justify-center gap-3 pb-4 md:flex-col md:items-start md:justify-start md:p-0">
            {gallery.map((imgUrl, idx) => (
              <button
                key={`${imgUrl}-${idx}`}
                type="button"
                onClick={() => setActiveImageIdx(idx)}
                aria-label={`View image ${idx + 1}`}
                aria-pressed={idx === activeImageIdx}
                className={`h-20 w-20 shrink-0 cursor-pointer overflow-hidden rounded-md border-2 bg-cream transition-all md:h-24 md:w-24 ${
                  idx === activeImageIdx
                    ? "border-green ring-2 ring-green/30"
                    : "border-ink/20 opacity-75 hover:border-ink/50 hover:opacity-100"
                }`}
              >
                <SnackImage
                  image={imgUrl}
                  alt={`${product.name} thumbnail ${idx + 1}`}
                  className="h-full w-full object-cover"
                />
              </button>
            ))}
          </div>

          <div className="flex w-full items-center justify-center md:w-auto md:max-w-[calc(100%-7rem)]">
            <SnackImage
              image={currentImage}
              alt={`${product.name} — ${product.subtitle}`}
              className="h-auto w-full rounded-lg object-contain md:h-[680px] md:w-auto md:max-w-full md:rounded-none"
              eager
            />
          </div>
        </div>

        <div className="flex flex-col justify-center bg-paper px-5 py-8 md:px-0 md:py-12">
          <div className="mb-3 flex flex-wrap items-center gap-2.5">
            <span className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-green">
              {product.category === "chips"
                ? "Kerala Banana Chips"
                : product.category === "jars"
                  ? "Snack Jar Collection"
                  : product.category === "sweets"
                    ? "Traditional Sweets"
                    : product.category.replace(/-/g, " ")}
            </span>
            <span className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-muted">
              · {product.productCode}
            </span>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.08em] ${
                activeVariant.stock > 0
                  ? "bg-light-green text-ink"
                  : "bg-red-100 text-red-700"
              }`}
            >
              {activeVariant.stock > 0 ? "In stock" : "Out of stock"}
            </span>
          </div>

          <h1 className="font-display text-[clamp(42px,5.5vw,68px)] font-black uppercase leading-[0.92] tracking-[-0.04em] text-ink">
            {product.name}
          </h1>

          <div className="mt-4 flex flex-wrap items-baseline gap-3 border-b border-[rgba(21,59,39,0.16)] pb-5">
            <strong className="font-display text-4xl font-black text-ink">
              {formatRupees(activeVariant.price)}
            </strong>
            {activeVariant.compareAtPrice && (
              <span className="text-base text-muted line-through">
                {formatRupees(activeVariant.compareAtPrice)}
              </span>
            )}
            <span className="text-xs font-bold uppercase tracking-[0.08em] text-muted">
              Incl. of all taxes
            </span>
          </div>

          <div className="mt-5">
            <p className="mb-2 text-[11px] font-extrabold uppercase tracking-[0.14em] text-muted">
              Pack Weight
            </p>
            <div className="flex flex-wrap gap-2">
              {variants.map((v, idx) => {
                const selected = idx === activeVariantIdx;
                return (
                  <button
                    key={v.weightLabel}
                    type="button"
                    onClick={() => setActiveVariantIdx(idx)}
                    className={`cursor-pointer border px-3.5 py-2 text-xs font-extrabold uppercase tracking-[0.06em] transition-colors ${
                      selected
                        ? "border-ink bg-ink text-white"
                        : "border-ink/30 bg-white text-ink hover:border-ink"
                    }`}
                  >
                    {v.weightLabel} · {formatRupees(v.price)}
                  </button>
                );
              })}
            </div>
          </div>

          {product.description && (
            <p className="mt-5 max-w-xl text-sm leading-relaxed text-ink/90 md:text-base">
              {product.description}
            </p>
          )}

          <div className="mt-6 space-y-3">
            <div className="flex items-center gap-3">
              <div className="flex h-13 shrink-0 items-center border border-ink bg-cream">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="flex h-full w-11 items-center justify-center border-0 bg-transparent text-ink hover:bg-yellow"
                >
                  <Icon name="minus" size={16} />
                </button>
                <span className="w-9 text-center text-sm font-extrabold text-ink">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                  aria-label="Increase quantity"
                  className="flex h-full w-11 items-center justify-center border-0 bg-transparent text-ink hover:bg-yellow"
                >
                  <Icon name="plus" size={16} />
                </button>
              </div>

              <button
                type="button"
                disabled={activeVariant.stock === 0}
                onClick={() => addToCart(selectedProduct, quantity, true)}
                className="inline-flex min-h-13 flex-1 items-center justify-center gap-3 bg-green px-6 font-sans text-xs font-extrabold uppercase tracking-[0.08em] text-white shadow-[5px_5px_0_var(--ink)] transition-all duration-200 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[7px_7px_0_var(--ink)] disabled:cursor-not-allowed disabled:opacity-55"
              >
                {activeVariant.stock === 0
                  ? "Out of stock"
                  : `Add to bag · ${formatRupees(activeVariant.price * quantity)}`}
                <Icon name="plus" size={18} className="brightness-0 invert" />
              </button>
            </div>

            <button
              type="button"
              disabled={activeVariant.stock === 0}
              onClick={handleBuyNow}
              className="inline-flex min-h-13 w-full items-center justify-center gap-3 border-2 border-ink bg-yellow px-6 font-sans text-xs font-extrabold uppercase tracking-[0.08em] text-ink shadow-[5px_5px_0_var(--ink)] transition-all duration-200 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[7px_7px_0_var(--ink)] disabled:cursor-not-allowed disabled:opacity-55"
            >
              Buy now
              <Icon name="arrow" size={18} />
            </button>
          </div>

          <div className="mt-8 border-t border-[rgba(21,59,39,0.2)] pt-5">
            <div className="grid grid-cols-2 gap-3">
              <div className="border border-ink/15 bg-cream/60 p-3.5">
                <span className="block text-[10px] font-extrabold uppercase tracking-[0.12em] text-muted">
                  Flavor Profile
                </span>
                <span className="mt-1 block text-xs font-bold text-ink md:text-sm">
                  {SPICE_LABELS[product.spiceLevel]}
                </span>
              </div>
              <div className="border border-ink/15 bg-cream/60 p-3.5">
                <span className="block text-[10px] font-extrabold uppercase tracking-[0.12em] text-muted">
                  Pack Weight
                </span>
                <span className="mt-1 block text-xs font-bold text-ink md:text-sm">
                  {activeVariant.weightLabel}
                </span>
              </div>
            </div>
            {product.ingredients && (
              <div className="mt-3 border border-ink/15 bg-cream/60 p-3.5">
                <span className="block text-[10px] font-extrabold uppercase tracking-[0.12em] text-muted">
                  Ingredients
                </span>
                <p className="mt-1 text-xs leading-relaxed text-ink md:text-sm">
                  {product.ingredients}
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="px-5 py-16 md:px-[5%] md:py-24">
          <div className="mb-10 flex items-end justify-between">
            <div>
              <p className="mb-2 text-[11px] font-extrabold uppercase tracking-[0.18em] text-green">
                Pair it with
              </p>
              <h2 className="font-display text-[clamp(40px,5vw,64px)] font-black uppercase leading-[0.91] tracking-[-0.04em] text-ink">
                More from the shelf.
              </h2>
            </div>
            <Link
              href="/shop"
              className="hidden items-center gap-2 text-xs font-extrabold uppercase tracking-[0.08em] text-ink transition-opacity duration-200 hover:opacity-65 md:inline-flex"
            >
              All snacks <Icon name="arrow" size={16} />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-x-3 gap-y-7 md:grid-cols-4 md:gap-[18px]">
            {related.map((item) => (
              <ProductCard
                key={item.id}
                product={item}
                jars={item.category === "jars"}
                onAdd={(p) => addToCart(p, 1, true)}
              />
            ))}
          </div>
        </section>
      )}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[rgba(21,59,39,0.22)] bg-white/95 px-5 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] backdrop-blur-sm md:hidden">
        <div className="mx-auto flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="truncate font-display text-xl font-black uppercase leading-none text-ink md:text-2xl">
              {product.name}
            </p>
            <p className="mt-1 text-xs font-extrabold text-green">
              {formatRupees(activeVariant.price * quantity)}
              {quantity > 1
                ? ` · Qty ${quantity}`
                : ` · ${activeVariant.weightLabel}`}
            </p>
          </div>

          <button
            type="button"
            onClick={handleBuyNow}
            className="inline-flex min-h-12 shrink-0 items-center justify-center gap-3 bg-green px-6 font-sans text-xs font-extrabold uppercase tracking-[0.08em] text-white shadow-[4px_4px_0_var(--ink)] transition-all duration-200 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0_var(--ink)] md:min-h-14 md:px-8"
          >
            Checkout · {formatRupees(activeVariant.price * quantity)}
            <Icon name="arrow" className="brightness-0 invert" />
          </button>
        </div>
      </div>
    </main>
  );
}

