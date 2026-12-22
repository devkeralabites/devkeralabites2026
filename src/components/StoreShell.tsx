"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { useCart } from "@/context/CartContext";
import type { SiteContentBundle } from "@/lib/db";
import { AnnouncementBar } from "./AnnouncementBar";
import { AuthModal } from "./AuthModal";
import { BottomNavbar } from "./BottomNavbar";
import { CartDrawer } from "./CartDrawer";
import { Footer } from "./Footer";
import { MobileMenuDrawer } from "./MobileMenuDrawer";
import { Navbar } from "./Navbar";
import { ScrollRevealObserver } from "./ScrollRevealObserver";
import { TrackOrderModal } from "./TrackOrderModal";

export function StoreShell({
  children,
  siteContent,
}: {
  children: ReactNode;
  siteContent: SiteContentBundle;
}) {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const isAdminRoute =
    pathname === "/admin" || Boolean(pathname?.startsWith("/admin/"));
  const brand = siteContent.byKey.brand_identity;
  const footerLogo = siteContent.byKey.footer_logo;
  const announcement = siteContent.byKey.announcement_bar;
  const {
    cart,
    cartItems,
    cartCount,
    totals,
    cartOpen,
    menuOpen,
    setCartOpen,
    setMenuOpen,
    updateQuantity,
    removeFromCart,
  } = useCart();

  if (isAdminRoute) {
    return (
      <div className="flex min-h-screen flex-col overflow-x-clip">
        <div className="flex-1">{children}</div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col overflow-x-clip">
      <AnnouncementBar content={announcement} />
      <Navbar
        cartCount={cartCount}
        brand={brand}
        onOpenMenu={() => setMenuOpen(true)}
        onOpenCart={() => setCartOpen(true)}
      />

      <ScrollRevealObserver />
      <div className={isHome ? "flex-1" : "flex-1 pb-24 md:pb-0"}>
        {children}
      </div>

      {isHome ? (
        <Footer brand={brand} footerLogo={footerLogo} />
      ) : (
        <div className="hidden md:block">
          <Footer brand={brand} footerLogo={footerLogo} />
        </div>
      )}

      <MobileMenuDrawer
        open={menuOpen}
        brand={brand}
        onClose={() => setMenuOpen(false)}
      />

      <AuthModal />

      <TrackOrderModal />

      <CartDrawer
        open={cartOpen}
        cart={cart}
        items={cartItems}
        cartCount={cartCount}
        totals={totals}
        onClose={() => setCartOpen(false)}
        onUpdateQuantity={updateQuantity}
        onRemoveItem={removeFromCart}
      />

      <BottomNavbar
        cartCount={cartCount}
        cartOpen={cartOpen}
        onOpenCart={() => setCartOpen(true)}
      />
    </div>
  );
}

