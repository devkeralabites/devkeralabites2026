"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Icon } from "@/components/Icon";
import { ProductCard } from "@/components/ProductCard";
import { SnackImage } from "@/components/SnackImage";
import { useCart } from "@/context/CartContext";
import { formatRupees, signatureProducts } from "@/data/products";
import { FREE_SHIPPING_THRESHOLD_INR } from "@/lib/pricing";

export default function CartPage() {
  const {
    cart,
    cartItems,
    cartCount,
    promoCode,
    totals,
    addToCart,
    updateQuantity,
    removeFromCart,
    applyPromoCode,
    clearPromoCode,
  } = useCart();

  const [promoInput, setPromoInput] = useState(promoCode);

  const handlePromoSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    applyPromoCode(promoInput);
  };

  const remainingForFreeShipping = Math.max(
    0,
    FREE_SHIPPING_THRESHOLD_INR - (totals.subtotalInr - totals.discountInr),
  );
  const progress = Math.min(
    100,
    Math.round(
      ((totals.subtotalInr - totals.discountInr) / FREE_SHIPPING_THRESHOLD_INR) *
        100,
    ),
  );

  return (
    <main className="bg-cream px-5 py-12 md:px-[5%] md:py-16">
      <div className="mb-10 border-b border-[rgba(21,59,39,0.22)] pb-6">
        <p className="mb-2 text-[11px] font-extrabold uppercase tracking-[0.18em] text-green">
          Review your stash
        </p>
        <h1 className="font-display text-[clamp(48px,7vw,80px)] font-black uppercase leading-[0.91] tracking-[-0.045em] text-ink">
          Your bag ({cartCount})
        </h1>
      </div>

      {cartItems.length > 0 ? (
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_400px]">
          <div>
            <div className="mb-6 border-2 border-ink bg-paper p-4 shadow-[4px_4px_0_var(--ink)]">
              <div className="mb-2 flex items-center justify-between text-xs font-extrabold uppercase tracking-[0.07em] text-ink">
                <span>
                  {remainingForFreeShipping === 0
                    ? "Free pan-India shipping unlocked!"
                    : `Add ${formatRupees(remainingForFreeShipping)} more for free shipping`}
                </span>
                <span>{progress}%</span>
              </div>
              <div className="h-2.5 w-full border border-ink bg-cream">
                <div
                  className="h-full bg-green transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            <div className="divide-y divide-[rgba(21,59,39,0.22)] border-y border-[rgba(21,59,39,0.22)]">
              {cartItems.map((product) => {
                const qty = cart[product.id] ?? 0;
                return (
                  <div
                    key={product.id}
                    className="grid grid-cols-[88px_1fr] items-center gap-4 py-5 sm:grid-cols-[110px_1fr_auto_auto]"
                  >
                    <Link
                      href={`/product/${product.slug}`}
                      className="h-[120px] overflow-hidden border border-ink"
                      style={{ backgroundColor: product.accent }}
                    >
                      <SnackImage
                        image={product.image}
                        alt={product.name}
                        className="h-full w-full object-cover"
                      />
                    </Link>

                    <div>
                      <Link
                        href={`/product/${product.slug}`}
                        className="font-display text-2xl font-extrabold uppercase text-ink hover:text-green"
                      >
                        {product.name}
                      </Link>
                      <p className="mt-1 text-sm text-muted">
                        {product.subtitle}
                      </p>
                      <p className="mt-1 text-xs font-bold text-ink">
                        {formatRupees(product.price)} each
                      </p>
                      <button
                        type="button"
                        onClick={() => removeFromCart(product.id)}
                        className="mt-2 border-0 bg-transparent p-0 text-[11px] font-extrabold uppercase tracking-[0.08em] text-muted underline hover:text-ink"
                      >
                        Remove
                      </button>
                    </div>

                    <div className="flex w-[104px] items-center justify-between border border-ink bg-paper">
                      <button
                        type="button"
                        onClick={() => updateQuantity(product.id, -1)}
                        aria-label={`Decrease quantity of ${product.name}`}
                        className="p-2.5 text-ink hover:bg-yellow"
                      >
                        <Icon name="minus" size={14} />
                      </button>
                      <span className="text-xs font-extrabold text-ink">
                        {qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(product.id, 1)}
                        aria-label={`Increase quantity of ${product.name}`}
                        className="p-2.5 text-ink hover:bg-yellow"
                      >
                        <Icon name="plus" size={14} />
                      </button>
                    </div>

                    <strong className="text-right font-display text-2xl font-black text-ink">
                      {formatRupees(product.price * qty)}
                    </strong>
                  </div>
                );
              })}
            </div>
          </div>

          <aside className="h-fit border-2 border-ink bg-paper p-6 shadow-[7px_7px_0_var(--ink)]">
            <h2 className="border-b border-[rgba(21,59,39,0.22)] pb-4 font-display text-3xl font-black uppercase text-ink">
              Order summary
            </h2>

            <form onSubmit={handlePromoSubmit} className="mt-5">
              <label
                htmlFor="cart-promo"
                className="mb-2 block text-[11px] font-extrabold uppercase tracking-[0.12em] text-muted"
              >
                Promo code (try CRUNCH10 or KERALA50)
              </label>
              <div className="flex gap-2">
                <input
                  id="cart-promo"
                  type="text"
                  value={promoInput}
                  onChange={(event) => setPromoInput(event.target.value)}
                  placeholder="Enter code"
                  className="min-h-11 flex-1 border border-ink bg-cream px-3 text-xs font-bold uppercase text-ink outline-none"
                />
                {totals.appliedPromo ? (
                  <button
                    type="button"
                    onClick={() => {
                      clearPromoCode();
                      setPromoInput("");
                    }}
                    className="border border-ink bg-yellow px-4 text-xs font-extrabold uppercase text-ink"
                  >
                    Clear
                  </button>
                ) : (
                  <button
                    type="submit"
                    className="border border-ink bg-ink px-4 text-xs font-extrabold uppercase text-white"
                  >
                    Apply
                  </button>
                )}
              </div>
              {totals.promoMessage && (
                <p
                  className={`mt-2 text-xs font-bold ${
                    totals.appliedPromo ? "text-green" : "text-[#9a1b1b]"
                  }`}
                >
                  {totals.promoMessage}
                </p>
              )}
            </form>

            <dl className="mt-6 space-y-3 border-t border-[rgba(21,59,39,0.22)] pt-5 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted">Subtotal</dt>
                <dd className="font-bold text-ink">
                  {formatRupees(totals.subtotalInr)}
                </dd>
              </div>
              {totals.discountInr > 0 && (
                <div className="flex justify-between text-green">
                  <dt>Discount ({totals.appliedPromo})</dt>
                  <dd className="font-bold">
                    -{formatRupees(totals.discountInr)}
                  </dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-muted">Shipping</dt>
                <dd className="font-bold text-ink">
                  {totals.shippingInr === 0
                    ? "FREE"
                    : formatRupees(totals.shippingInr)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-[rgba(21,59,39,0.22)] pt-3 font-display text-2xl font-black uppercase text-ink">
                <dt>Total</dt>
                <dd>{formatRupees(totals.totalInr)}</dd>
              </div>
            </dl>

            <Link
              href="/checkout"
              className="mt-6 inline-flex min-h-14 w-full items-center justify-center gap-5 bg-green px-6 text-xs font-extrabold uppercase tracking-[0.08em] text-white shadow-[5px_5px_0_var(--ink)] transition-all duration-200 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[7px_7px_0_var(--ink)]"
            >
              Checkout with Razorpay
              <Icon name="arrow" className="brightness-0 invert" />
            </Link>

            <Link
              href="/shop"
              className="mt-3 inline-flex min-h-11 w-full items-center justify-center border border-ink bg-transparent text-xs font-extrabold uppercase tracking-[0.08em] text-ink hover:bg-cream"
            >
              Continue shopping
            </Link>
          </aside>
        </div>
      ) : (
        <div className="border-2 border-ink bg-paper p-10 text-center shadow-[6px_6px_0_var(--ink)]">
          <div className="mx-auto mb-5 grid h-20 w-20 place-items-center rounded-full bg-yellow">
            <Icon name="bag" size={34} />
          </div>
          <h2 className="font-display text-4xl font-black uppercase text-ink">
            Your bag is empty.
          </h2>
          <p className="mt-2 text-sm text-muted">
            Grab some golden banana chips or kanthari sticks to start your order.
          </p>
          <Link
            href="/shop"
            className="mt-6 inline-flex min-h-14 items-center gap-4 bg-green px-7 text-xs font-extrabold uppercase tracking-[0.08em] text-white shadow-[5px_5px_0_var(--ink)]"
          >
            Browse all snacks
            <Icon name="arrow" className="brightness-0 invert" />
          </Link>
        </div>
      )}

      <section className="mt-20 border-t border-[rgba(21,59,39,0.22)] pt-14">
        <h2 className="mb-8 font-display text-4xl font-black uppercase text-ink">
          Popular crunch picks
        </h2>
        <div className="grid grid-cols-2 gap-x-3 gap-y-7 md:grid-cols-3 md:gap-[18px]">
          {signatureProducts.slice(0, 3).map((item) => (
            <ProductCard
              key={item.id}
              product={item}
              onAdd={(p) => addToCart(p, 1, false)}
            />
          ))}
        </div>
      </section>
    </main>
  );
}

