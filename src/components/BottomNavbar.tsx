"use client";

import { ArrowUp, Home, ShoppingBag, User } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

type BottomNavbarProps = {
  cartCount: number;
  cartOpen: boolean;
  onOpenCart: () => void;
};

export function BottomNavbar({
  cartCount,
  cartOpen,
  onOpenCart,
}: BottomNavbarProps) {
  const pathname = usePathname();
  const { user, openAuthModal } = useAuth();

  // Product detail page has its own sticky mobile checkout bar at the bottom
  if (pathname?.startsWith("/product/")) {
    return null;
  }

  const isHome = pathname === "/";
  const isAccount = pathname === "/account";

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const itemBase =
    "relative flex h-11 flex-1 items-center justify-center rounded-full transition-all duration-200";
  const activeClass =
    "bg-white/25 text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.35)]";
  const idleClass = "text-white/90 hover:bg-white/15 hover:text-white";

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="fixed inset-x-4 bottom-[max(14px,env(safe-area-inset-bottom))] z-40 mx-auto max-w-[420px] md:hidden"
    >
      <div className="flex items-center justify-between gap-1 rounded-full border border-white/35 bg-black/35 p-1.5 shadow-[0_12px_36px_rgba(0,0,0,0.22),inset_0_1px_1px_rgba(255,255,255,0.4)] backdrop-blur-2xl backdrop-saturate-150">
        <Link
          href="/"
          aria-label="Home"
          className={`${itemBase} ${isHome && !cartOpen ? activeClass : idleClass}`}
        >
          <Home size={20} strokeWidth={isHome ? 2.4 : 1.9} />
        </Link>

        <button
          type="button"
          onClick={onOpenCart}
          aria-label={`Open your bag (${cartCount} items)`}
          className={`${itemBase} border-0 ${cartOpen ? activeClass : idleClass}`}
        >
          <span className="relative inline-flex items-center justify-center">
            <ShoppingBag size={20} strokeWidth={2} />
            {cartCount > 0 && (
              <span className="absolute -right-2 -top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-brand-green px-1 text-[10px] font-extrabold leading-none text-white">
                {cartCount}
              </span>
            )}
          </span>
        </button>

        {user ? (
          <Link
            href="/account"
            aria-label={`Account (${user.name})`}
            className={`${itemBase} ${isAccount && !cartOpen ? activeClass : idleClass}`}
          >
            <span className="relative inline-flex items-center justify-center">
              <User size={20} strokeWidth={isAccount ? 2.4 : 1.9} />
              <span
                className="absolute -right-1 -top-0.5 h-2 w-2 rounded-full bg-brand-green ring-2 ring-[#121614]"
                aria-hidden="true"
              />
            </span>
          </Link>
        ) : (
          <button
            type="button"
            onClick={openAuthModal}
            aria-label="Sign in or create account"
            className={`${itemBase} border-0 ${idleClass}`}
          >
            <User size={20} strokeWidth={1.9} />
          </button>
        )}

        <button
          type="button"
          onClick={scrollToTop}
          aria-label="Scroll to top"
          className={`${itemBase} border-0 ${idleClass}`}
        >
          <ArrowUp size={20} strokeWidth={2} />
        </button>
      </div>
    </nav>
  );
}

