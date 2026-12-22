"use client";

import Link from "next/link";
import type { SiteContentItem } from "@/lib/db";
import { SnackImage } from "./SnackImage";
import { openTrackOrderModal } from "./TrackOrderModal";

export function Footer({
  brand,
}: {
  brand?: SiteContentItem;
  footerLogo?: SiteContentItem;
}) {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-ink px-5 pt-[70px] pb-24 text-white md:px-[5%] md:pb-[25px]">
      <div className="grid grid-cols-2 gap-10 pb-[70px] md:grid-cols-[2fr_repeat(3,1fr)]">
        <Link
          className="col-span-2 mb-[25px] inline-flex min-h-11 items-center justify-self-start md:col-span-1 md:mb-0"
          href="/"
          aria-label={brand?.title || "Home"}
        >
          <SnackImage
            image="/logo/Kerala%20Bites%20Friends%E2%80%99%20Food%20Logo.png"
            alt={brand?.title || "Brand logo"}
            className="h-auto w-36 object-contain sm:w-44"
          />
        </Link>

        <div className="flex flex-col items-start gap-3 text-xs">
          <h4 className="mb-2 text-[10px] font-bold uppercase tracking-[0.14em] text-footer-heading">
            Snack shop
          </h4>
          <Link className="transition-opacity duration-200 hover:opacity-58" href="/shop">
            All flavors
          </Link>
          <Link
            className="transition-opacity duration-200 hover:opacity-58"
            href="/shop?category=chips"
          >
            Banana chips
          </Link>
          <Link
            className="transition-opacity duration-200 hover:opacity-58"
            href="/shop?category=jars"
          >
            Snack jars
          </Link>
          <button
            type="button"
            onClick={() => openTrackOrderModal()}
            className="border-0 bg-transparent p-0 text-left text-xs text-white transition-opacity duration-200 hover:opacity-58"
          >
            Track order
          </button>
        </div>

        <div className="flex flex-col items-start gap-3 text-xs">
          <h4 className="mb-2 text-[10px] font-bold uppercase tracking-[0.14em] text-footer-heading">
            Good stuff
          </h4>
          <Link className="transition-opacity duration-200 hover:opacity-58" href="/story">
            Our story
          </Link>
          <Link
            className="transition-opacity duration-200 hover:opacity-58"
            href="/story#principles"
          >
            Why crunch?
          </Link>
          <Link
            className="transition-opacity duration-200 hover:opacity-58"
            href="/shipping-returns"
          >
            Shipping &amp; returns
          </Link>
          <Link className="transition-opacity duration-200 hover:opacity-58" href="/privacy">
            Privacy policy
          </Link>
        </div>

        <div className="flex flex-col items-start gap-3 text-xs">
          <h4 className="mb-2 text-[10px] font-bold uppercase tracking-[0.14em] text-footer-heading">
            Say hey
          </h4>
          {brand?.ctaLabel && brand?.ctaHref && (
            <a
              className="transition-opacity duration-200 hover:opacity-58"
              href={brand.ctaHref}
            >
              {brand.ctaLabel}
            </a>
          )}
          <Link className="transition-opacity duration-200 hover:opacity-58" href="/contact">
            Contact &amp; bulk orders
          </Link>
          <Link className="transition-opacity duration-200 hover:opacity-58" href="/terms">
            Terms of service
          </Link>
        </div>
      </div>

      <div className="flex flex-col items-center justify-between gap-2 border-t border-white/20 pt-[22px] text-center text-[10px] uppercase tracking-[0.07em] text-white/55 md:flex-row md:text-left">
        <span>
          © {year} {brand?.title}
          {brand?.subtitle ? ` · ${brand.subtitle}` : ""}
        </span>
        {brand?.body && <span>{brand.body}</span>}
      </div>
    </footer>
  );
}
