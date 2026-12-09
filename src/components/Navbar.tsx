"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "./Icon";
import { SnackImage } from "./SnackImage";

type NavbarProps = {
  cartCount: number;
  onOpenMenu: () => void;
  onOpenCart: () => void;
};

const NAV_ITEMS = [
  { href: "/shop", label: "Shop snacks" },
  { href: "/story", label: "Our story" },
  { href: "/orders", label: "Track order" },
  { href: "/contact", label: "Contact" },
];

export function Navbar({ cartCount, onOpenMenu, onOpenCart }: NavbarProps) {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-30 grid h-[72px] grid-cols-[1fr_auto_1fr] items-center border-b border-[rgba(21,59,39,0.22)] bg-cream px-[18px] md:h-[86px] md:px-[5%]">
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
        aria-label="Kerala Bites home"
      >
        <SnackImage
          image="logo"
          alt="Kerala Bites"
          className="h-14 w-auto object-contain sm:h-[68px]"
          eager
        />
      </Link>

      <nav
        className="hidden gap-7 text-[13px] font-bold uppercase tracking-[0.06em] md:flex lg:gap-[34px]"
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

      <button
        type="button"
        className="flex items-center gap-[9px] justify-self-end border-0 bg-transparent text-[13px] font-bold uppercase tracking-[0.06em] text-ink transition-opacity duration-200 hover:opacity-75"
        onClick={onOpenCart}
        aria-label={`Open your bag (${cartCount} items)`}
      >
        <span className="hidden md:inline">Your bag</span>
        <Icon name="bag" />
        <span className="grid h-[23px] w-[23px] place-items-center rounded-full bg-green text-[11px] font-bold text-white">
          {cartCount}
        </span>
      </button>
    </header>
  );
}
