"use client";

import type { ReactNode } from "react";
import { useCart } from "@/context/CartContext";
import { AnnouncementBar } from "./AnnouncementBar";
import { CartDrawer } from "./CartDrawer";
import { Footer } from "./Footer";
import { MobileMenuDrawer } from "./MobileMenuDrawer";
import { Navbar } from "./Navbar";

export function StoreShell({ children }: { children: ReactNode }) {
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
  } = useCart();

  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden">
      <AnnouncementBar />
      <Navbar
        cartCount={cartCount}
        onOpenMenu={() => setMenuOpen(true)}
        onOpenCart={() => setCartOpen(true)}
      />

      <div className="flex-1">{children}</div>

      <Footer />

      <MobileMenuDrawer open={menuOpen} onClose={() => setMenuOpen(false)} />

      <CartDrawer
        open={cartOpen}
        cart={cart}
        items={cartItems}
        cartCount={cartCount}
        totals={totals}
        onClose={() => setCartOpen(false)}
        onUpdateQuantity={updateQuantity}
      />
    </div>
  );
}

