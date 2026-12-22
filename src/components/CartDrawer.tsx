"use client";

import Link from "next/link";
import { useEffect } from "react";
import { formatRupees, type Product } from "@/data/products";
import { FREE_SHIPPING_THRESHOLD_INR, type OrderTotals } from "@/lib/pricing";
import { Icon } from "./Icon";
import { SnackImage } from "./SnackImage";

type CartDrawerProps = {
  open: boolean;
  cart: Record<number, number>;
  items: Product[];
  cartCount: number;
  totals: OrderTotals;
  onClose: () => void;
  onUpdateQuantity: (id: number, delta: number) => void;
  onRemoveItem: (id: number) => void;
};

export function CartDrawer({
  open,
  cart,
  items,
  cartCount,
  totals,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
}: CartDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  const remainingForFreeShipping = Math.max(
    0,
    FREE_SHIPPING_THRESHOLD_INR - totals.subtotalInr,
  );
  const shippingProgress = Math.min(
    100,
    Math.round((totals.subtotalInr / FREE_SHIPPING_THRESHOLD_INR) * 100),
  );

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-50 bg-[#0d2321]/58 backdrop-blur-[3px]"
          onClick={onClose}
          aria-hidden="true"
        />
      )}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Shopping bag"
        aria-hidden={!open}
        className={`fixed bottom-0 right-0 top-0 z-51 flex w-[min(470px,100vw)] flex-col bg-paper p-[22px] shadow-[-12px_0_40px_rgba(0,0,0,0.15)] transition-transform duration-320 ease-out md:p-[30px] ${
          open ? "translate-x-0" : "translate-x-[105%]"
        }`}
      >
        <div className="flex items-start justify-between border-b border-[rgba(21,59,39,0.22)] pb-5">
          <div>
            <p className="mb-2 text-[11px] font-extrabold uppercase tracking-[0.18em] text-green">
              Good choice
            </p>
            <h2 className="font-display text-[44px] font-black uppercase leading-[0.91] tracking-[-0.045em] text-ink">
              Your bag <span className="text-[20px]">({cartCount})</span>
            </h2>
          </div>
          <button
            type="button"
            className="border-0 bg-transparent p-2 text-ink"
            onClick={onClose}
            aria-label="Close cart"
          >
            <Icon name="close" />
          </button>
        </div>

        {items.length > 0 ? (
          <>
            <div className="border-b border-[rgba(21,59,39,0.22)] py-3">
              <p className="mb-2 text-xs font-bold uppercase tracking-[0.06em] text-ink">
                {remainingForFreeShipping === 0
                  ? "Free pan-India shipping unlocked!"
                  : `Add ${formatRupees(remainingForFreeShipping)} more for free shipping`}
              </p>
              <div className="h-2 w-full overflow-hidden border border-ink bg-cream">
                <div
                  className="h-full bg-green transition-all duration-300"
                  style={{ width: `${shippingProgress}%` }}
                />
              </div>
            </div>

            <div className="flex-1 overflow-auto pr-[5px]">
              {items.map((product) => {
                const quantity = cart[product.id] ?? 0;
                return (
                  <div
                    key={product.id}
                    className="grid grid-cols-[90px_1fr_auto] items-center gap-[15px] border-b border-[rgba(21,59,39,0.22)] py-5"
                  >
                    <Link
                      href={`/product/${product.slug}`}
                      onClick={onClose}
                      className="grid h-[110px] place-items-center overflow-hidden"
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
                        onClick={onClose}
                        className="font-display text-[22px] font-extrabold uppercase text-ink hover:text-green"
                      >
                        {product.name}
                      </Link>
                      <p className="mt-1 mb-3 text-sm text-muted">
                        {product.subtitle}
                      </p>
                      <div className="flex w-[88px] items-center justify-between border border-[rgba(21,59,39,0.22)]">
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(product.id, -1)}
                          aria-label={`Remove one ${product.name}, ${product.subtitle}`}
                          className="border-0 bg-transparent p-[7px] text-ink"
                        >
                          <Icon name="minus" size={15} />
                        </button>
                        <span className="text-[11px] font-bold text-ink">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(product.id, 1)}
                          aria-label={`Add one ${product.name}, ${product.subtitle}`}
                          className="border-0 bg-transparent p-[7px] text-ink"
                        >
                          <Icon name="plus" size={15} />
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-col items-end justify-between self-stretch py-0.5">
                      <button
                        type="button"
                        onClick={() => onRemoveItem(product.id)}
                        aria-label={`Delete ${product.name}, ${product.subtitle} from bag`}
                        title="Remove item"
                        className="border-0 bg-transparent p-1 text-muted transition-colors hover:text-ink"
                      >
                        <Icon name="trash" size={15} />
                      </button>
                      <strong className="text-xs font-bold text-ink">
                        {formatRupees(product.price * quantity)}
                      </strong>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="border-t border-[rgba(21,59,39,0.22)] pt-5">
              <div className="flex justify-between font-display text-[19px] font-extrabold uppercase text-ink">
                <span>Subtotal</span>
                <strong>{formatRupees(totals.subtotalInr)}</strong>
              </div>
              <div className="mt-1 mb-4 flex justify-between text-xs text-muted">
                <span>Shipping</span>
                <span>
                  {totals.shippingInr === 0
                    ? "FREE"
                    : formatRupees(totals.shippingInr)}
                </span>
              </div>
              <div className="flex flex-col gap-2.5">
                <Link
                  href="/checkout"
                  onClick={onClose}
                  className="inline-flex min-h-14 w-full items-center justify-center gap-[26px] bg-green px-6 font-sans text-xs font-extrabold uppercase tracking-[0.08em] text-white shadow-[5px_5px_0_var(--ink)] transition-all duration-200 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[7px_7px_0_var(--ink)]"
                >
                  Proceed to checkout{" "}
                  <Icon name="arrow" className="brightness-0 invert" />
                </Link>
                <Link
                  href="/cart"
                  onClick={onClose}
                  className="inline-flex min-h-11 w-full items-center justify-center border border-ink bg-transparent px-4 text-xs font-extrabold uppercase tracking-[0.08em] text-ink transition-colors duration-200 hover:bg-cream"
                >
                  View full bag
                </Link>
              </div>
            </div>
          </>
        ) : (
          <div className="m-auto flex flex-col items-center text-center">
            <div className="mb-[22px] grid h-[75px] w-[75px] place-items-center rounded-full bg-yellow">
              <Icon name="bag" size={34} />
            </div>
            <h3 className="font-display text-[30px] font-extrabold uppercase text-ink">
              Your bag is feeling light.
            </h3>
            <p className="mt-[9px] mb-[25px] text-[13px] text-ink">
              Add some crunch to get the party started.
            </p>
            <Link
              href="/shop"
              onClick={onClose}
              className="inline-flex min-h-14 items-center justify-center gap-[26px] bg-green px-6 font-sans text-xs font-extrabold uppercase tracking-[0.08em] text-white shadow-[5px_5px_0_var(--ink)] transition-all duration-200 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[7px_7px_0_var(--ink)]"
            >
              Shop flavors <Icon name="arrow" className="brightness-0 invert" />
            </Link>
          </div>
        )}
      </aside>
    </>
  );
}
