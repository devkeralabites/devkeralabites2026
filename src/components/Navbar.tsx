"use client";

import { Search, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { formatRupees } from "@/data/products";
import type { SiteContentItem } from "@/lib/db";
import { Icon } from "./Icon";
import { SnackImage } from "./SnackImage";
import { openTrackOrderModal } from "./TrackOrderModal";

type NavbarProps = {
  cartCount: number;
  brand?: SiteContentItem;
  onOpenMenu: () => void;
  onOpenCart: () => void;
};

const NAV_ITEMS = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop snacks" },
  { href: "/story", label: "Our story" },
];

const SEARCH_PLACEHOLDERS = [
  "Banana Chips",
  "Kerala Maduraseva",
  "Jackfruit Chips",
  "Potato Pudina Stick",
  "Sesame Sweets",
];

export function Navbar({
  cartCount,
  brand,
  onOpenMenu,
  onOpenCart,
}: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, openAuthModal } = useAuth();
  const { products } = useCart();
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [placeholderIdx, setPlaceholderIdx] = useState(0);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const suggestions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return products
      .filter((item) => {
        const hay = `${item.name} ${item.subtitle} ${item.description} ${item.category}`.toLowerCase();
        return hay.includes(q);
      })
      .slice(0, 6);
  }, [products, searchQuery]);

  useEffect(() => {
    if (!searchOpen) return;
    const id = window.setTimeout(() => searchInputRef.current?.focus(), 60);
    return () => window.clearTimeout(id);
  }, [searchOpen]);

  useEffect(() => {
    if (!searchOpen || searchQuery.length > 0) return;
    const timer = window.setInterval(() => {
      setPlaceholderIdx((prev) => (prev + 1) % SEARCH_PLACEHOLDERS.length);
    }, 2400);
    return () => window.clearInterval(timer);
  }, [searchOpen, searchQuery]);

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    setSearchOpen(false);
    router.push(trimmed ? `/shop?q=${encodeURIComponent(trimmed)}` : "/shop");
  };

  return (
    <header className="sticky top-0 z-30 bg-white">
      <div className="grid h-[72px] grid-cols-[1fr_auto_1fr] items-center px-[18px] md:h-[86px] md:px-[5%]">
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
                active ? "text-[#091b12]" : "text-ink/70"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
        <button
          type="button"
          onClick={() => openTrackOrderModal()}
          className="border-0 bg-transparent p-0 font-display text-[17px] font-extrabold uppercase tracking-[0.06em] text-ink/70 transition-opacity duration-200 hover:opacity-55"
        >
          Track order
        </button>
        <Link
          href="/contact"
          className={`transition-opacity duration-200 hover:opacity-55 ${
            pathname === "/contact" || pathname?.startsWith("/contact/")
              ? "text-[#091b12]"
              : "text-ink/70"
          }`}
        >
          Contact
        </Link>
      </nav>

      <div className="flex items-center gap-3 justify-self-end md:gap-5">
        <button
          type="button"
          onClick={() => setSearchOpen((prev) => !prev)}
          title="Search snacks"
          aria-label="Search snacks"
          aria-expanded={searchOpen}
          className="inline-flex min-h-11 items-center justify-center border-0 bg-transparent p-1 text-ink transition-opacity duration-200 hover:opacity-70"
        >
          <Search size={20} strokeWidth={2} />
        </button>
        {user ? (
          <Link
            href="/account"
            title={`Account (${user.name})`}
            aria-label={`Account (${user.name})`}
            className={`relative hidden min-h-11 items-center justify-center p-1 text-ink transition-opacity duration-200 hover:opacity-70 md:inline-flex ${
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
            className="hidden min-h-11 items-center justify-center border-0 bg-transparent p-1 text-ink transition-opacity duration-200 hover:opacity-70 md:inline-flex"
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
          className="hidden min-h-11 items-center justify-center border-0 bg-transparent p-1 text-ink transition-opacity duration-200 hover:opacity-75 md:inline-flex"
          onClick={onOpenCart}
          title={`Your bag (${cartCount} items)`}
          aria-label={`Open your bag (${cartCount} items)`}
        >
          <span className="relative inline-flex h-[26px] w-[26px] items-center justify-center">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              className="h-full w-full shrink-0"
            >
              <path
                d="M6 7.5H18L19.2 20.5H4.8L6 7.5Z"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              <path
                d="M9 7.5V6C9 4.34315 10.3431 3 12 3C13.6569 3 15 4.34315 15 6V7.5"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
            <span className="pointer-events-none absolute inset-0 flex items-center justify-center pt-[5px] text-[10px] font-extrabold leading-none text-ink">
              {cartCount}
            </span>
          </span>
        </button>
      </div>
      </div>

      <div
        aria-hidden={!searchOpen}
        className={`grid transition-all duration-300 ease-out ${
          searchOpen
            ? "grid-rows-[1fr] opacity-100"
            : "pointer-events-none grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="overflow-hidden">
          <div className="bg-paper px-4 py-3 md:px-[5%]">
            <form
              onSubmit={handleSearchSubmit}
              className="mx-auto flex max-w-2xl items-center gap-1.5 rounded-full bg-white p-1.5 shadow-[0_6px_20px_rgba(21,59,39,0.08)]"
            >
              <div className="relative min-w-0 flex-1">
                <Search
                  size={16}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-green"
                />
                <input
                  ref={searchInputRef}
                  type="search"
                  tabIndex={searchOpen ? 0 : -1}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  aria-label="Search snacks"
                  className="h-9 w-full rounded-full border-0 bg-transparent pl-9 pr-2 text-xs text-ink outline-none sm:text-sm"
                />
                {!searchQuery && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 left-9 right-2 flex items-center gap-1 overflow-hidden text-xs text-muted sm:text-sm"
                  >
                    <span className="shrink-0">Search</span>
                    <span
                      key={placeholderIdx}
                      className="search-hint-roll block truncate font-medium text-ink/75"
                    >
                      {SEARCH_PLACEHOLDERS[placeholderIdx]}
                    </span>
                  </div>
                )}
              </div>
              <button
                type="submit"
                tabIndex={searchOpen ? 0 : -1}
                className="h-9 shrink-0 rounded-full border-0 bg-green px-4 text-[11px] font-extrabold uppercase tracking-[0.08em] text-white transition-colors hover:bg-ink sm:px-5"
              >
                Search
              </button>
              <button
                type="button"
                tabIndex={searchOpen ? 0 : -1}
                onClick={() => setSearchOpen(false)}
                aria-label="Close search"
                className="grid h-9 w-9 shrink-0 place-items-center rounded-full border-0 bg-cream/70 text-ink transition-colors hover:bg-cream"
              >
                <X size={16} />
              </button>
            </form>

            {searchQuery.trim().length > 0 && (
              <div className="mx-auto mt-2.5 max-w-2xl overflow-hidden rounded-2xl bg-white shadow-[0_10px_28px_rgba(21,59,39,0.12)]">
                {suggestions.length > 0 ? (
                  <div className="divide-y divide-ink/10">
                    {suggestions.map((item) => (
                      <Link
                        key={item.id}
                        href={`/product/${item.slug}`}
                        onClick={() => setSearchOpen(false)}
                        className="flex items-center gap-3 px-3.5 py-2.5 transition-colors hover:bg-cream"
                      >
                        <div
                          className="h-11 w-11 shrink-0 overflow-hidden"
                          style={{ backgroundColor: item.accent }}
                        >
                          <SnackImage
                            image={item.image}
                            alt={item.name}
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-display text-base font-extrabold uppercase text-ink">
                            {item.name}
                          </p>
                          <p className="truncate text-xs text-muted">
                            {item.subtitle}
                          </p>
                        </div>
                        <span className="shrink-0 text-xs font-extrabold text-ink">
                          {formatRupees(item.price)}
                        </span>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <p className="px-4 py-3 text-xs font-medium text-muted">
                    No snacks found for &ldquo;{searchQuery.trim()}&rdquo;
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
