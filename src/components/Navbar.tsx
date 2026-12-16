"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import type { SiteContentItem } from "@/lib/db";
import { Icon } from "./Icon";
import { SnackImage } from "./SnackImage";

type NavbarProps = {
  cartCount: number;
  brand?: SiteContentItem;
  onOpenMenu: () => void;
  onOpenCart: () => void;
};

const NAV_ITEMS = [
  { href: "/shop", label: "Shop snacks" },
  { href: "/story", label: "Our story" },
  { href: "/orders", label: "Track order" },
  { href: "/contact", label: "Contact" },
];

export function Navbar({
  cartCount,
  brand,
  onOpenMenu,
  onOpenCart,
}: NavbarProps) {
  const pathname = usePathname();
  const { user, openAuthModal } = useAuth();

  return (
    <header className="sticky top-0 z-30 grid h-[72px] grid-cols-[1fr_auto_1fr] items-center bg-white px-[18px] md:h-[86px] md:px-[5%]">
      <button
        type="button"
        className="-ml-2 justify-self-start border-0 bg-transparent p-2 text-ink md:hidden"
        onClick={onOpenMenu}
        aria-label="Open menu"
      >
        <Icon name="menu" />
      </button>

      <Link
        className="inline-flex min-h-11 items-center justify-self-center md:justify-self-start"
        href="/"
        aria-label={`${brand?.title || "Home"}`}
      >
        <SnackImage
          image="/logo/logo.webp"
          alt={brand?.title || "Brand logo"}
          className="h-14 w-auto object-contain sm:h-[68px]"
          eager
        />
      </Link>

      <nav
        className="hidden gap-7 font-display text-[17px] font-extrabold uppercase tracking-[0.06em] md:flex lg:gap-[34px]"
        aria-label="Main navigation"
      >
        {NAV_ITEMS.map((item) => {
          const active =
            pathname === item.href ||
            (item.href !== "/" && pathname?.startsWith(`${item.href}/`));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`transition-opacity duration-200 hover:opacity-55 ${
                active ? "border-b-2 border-green pb-0.5 text-green" : ""
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="flex items-center gap-4 justify-self-end md:gap-5">
        {user ? (
          <Link
            href="/account"
            title={`Account (${user.name})`}
            aria-label={`Account (${user.name})`}
            className={`relative inline-flex min-h-11 items-center justify-center p-1 text-ink transition-opacity duration-200 hover:opacity-70 ${
              pathname === "/account" ? "text-green" : ""
            }`}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              className="h-[22px] w-[22px] shrink-0"
            >
              <circle
                cx="12"
                cy="8.5"
                r="4"
                stroke="currentColor"
                strokeWidth="1.9"
              />
              <path
                d="M4.5 19.5C5.6 16.3 8.5 14.5 12 14.5C15.5 14.5 18.4 16.3 19.5 19.5"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
              />
            </svg>
            <span
              className="absolute right-0.5 top-2 h-2 w-2 rounded-full bg-green"
              aria-hidden="true"
            />
          </Link>
        ) : (
          <button
            type="button"
            onClick={openAuthModal}
            title="Sign in or create account"
            aria-label="Sign in or create account"
            className="inline-flex min-h-11 items-center justify-center border-0 bg-transparent p-1 text-ink transition-opacity duration-200 hover:opacity-70"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              className="h-[22px] w-[22px] shrink-0"
            >
              <circle
                cx="12"
                cy="8.5"
                r="4"
                stroke="currentColor"
                strokeWidth="1.9"
              />
              <path
                d="M4.5 19.5C5.6 16.3 8.5 14.5 12 14.5C15.5 14.5 18.4 16.3 19.5 19.5"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
              />
            </svg>
          </button>
        )}

        <button
          type="button"
          className="flex items-center gap-[9px] border-0 bg-transparent text-[13px] font-bold uppercase tracking-[0.06em] text-ink transition-opacity duration-200 hover:opacity-75"
          onClick={onOpenCart}
          title={`Your bag (${cartCount} items)`}
          aria-label={`Open your bag (${cartCount} items)`}
        >
          <Icon name="bag" />
          <span className="grid h-[23px] w-[23px] place-items-center rounded-full bg-green text-[11px] font-bold text-white">
            {cartCount}
          </span>
        </button>
      </div>
    </header>
  );
}
