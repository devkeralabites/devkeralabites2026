"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { catalog, type Product } from "@/data/products";
import type { OrderWithItems } from "@/lib/db";
import { calculateOrderTotals, type OrderTotals } from "@/lib/pricing";

const STORAGE_KEY = "keralabites_cart_v1";
const PROMO_STORAGE_KEY = "keralabites_promo_v1";
const LAST_ORDER_KEY = "keralabites_last_order_v1";
const STORE_EVENT = "keralabites-cart-change";

const EMPTY_CART: Record<number, number> = {};
let cachedCartRaw: string | null = null;
let cachedCartObj: Record<number, number> = EMPTY_CART;

function subscribeStore(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = () => callback();
  window.addEventListener("storage", handler);
  window.addEventListener(STORE_EVENT, handler);
  return () => {
    window.removeEventListener("storage", handler);
    window.removeEventListener(STORE_EVENT, handler);
  };
}

function getCartSnapshot(): Record<number, number> {
  if (typeof window === "undefined") return EMPTY_CART;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedCartRaw) return cachedCartObj;
    cachedCartRaw = raw;
    if (!raw) {
      cachedCartObj = EMPTY_CART;
      return cachedCartObj;
    }
    const parsed = JSON.parse(raw) as Record<string, number>;
    const sanitized: Record<number, number> = {};
    for (const [key, qty] of Object.entries(parsed)) {
      const id = Number(key);
      if (Number.isInteger(id) && typeof qty === "number" && qty > 0) {
        sanitized[id] = Math.min(50, Math.floor(qty));
      }
    }
    cachedCartObj = sanitized;
    return cachedCartObj;
  } catch {
    return EMPTY_CART;
  }
}

function getServerCartSnapshot(): Record<number, number> {
  return EMPTY_CART;
}

function getPromoSnapshot(): string {
  if (typeof window === "undefined") return "";
  try {
    return window.localStorage.getItem(PROMO_STORAGE_KEY) ?? "";
  } catch {
    return "";
  }
}

function getServerPromoSnapshot(): string {
  return "";
}

function writeCartStorage(nextCart: Record<number, number>) {
  if (typeof window === "undefined") return;
  try {
    const raw = JSON.stringify(nextCart);
    cachedCartRaw = raw;
    cachedCartObj = nextCart;
    window.localStorage.setItem(STORAGE_KEY, raw);
    window.dispatchEvent(new Event(STORE_EVENT));
  } catch {
    // Ignore storage errors
  }
}

function writePromoStorage(code: string) {
  if (typeof window === "undefined") return;
  try {
    if (code) {
      window.localStorage.setItem(PROMO_STORAGE_KEY, code);
    } else {
      window.localStorage.removeItem(PROMO_STORAGE_KEY);
    }
    window.dispatchEvent(new Event(STORE_EVENT));
  } catch {
    // Ignore storage errors
  }
}

type CartContextValue = {
  cart: Record<number, number>;
  cartItems: Product[];
  cartCount: number;
  promoCode: string;
  totals: OrderTotals;
  cartOpen: boolean;
  menuOpen: boolean;
  setCartOpen: (open: boolean) => void;
  setMenuOpen: (open: boolean) => void;
  addToCart: (product: Product, quantity?: number, openDrawer?: boolean) => void;
  updateQuantity: (productId: number, delta: number) => void;
  removeFromCart: (productId: number) => void;
  clearCart: () => void;
  applyPromoCode: (code: string) => void;
  clearPromoCode: () => void;
  saveLastOrder: (order: OrderWithItems) => void;
  getLastOrder: () => OrderWithItems | null;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const cart = useSyncExternalStore(
    subscribeStore,
    getCartSnapshot,
    getServerCartSnapshot,
  );
  const promoCode = useSyncExternalStore(
    subscribeStore,
    getPromoSnapshot,
    getServerPromoSnapshot,
  );

  const [cartOpen, setCartOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const cartItems = useMemo(
    () => catalog.filter((product) => Boolean(cart[product.id])),
    [cart],
  );

  const cartCount = useMemo(
    () => Object.values(cart).reduce((sum, quantity) => sum + quantity, 0),
    [cart],
  );

  const totals = useMemo(() => {
    const lines = cartItems.map((product) => ({
      unitPriceInr: product.price,
      quantity: cart[product.id] ?? 0,
    }));
    return calculateOrderTotals(lines, promoCode);
  }, [cart, cartItems, promoCode]);

  const addToCart = useCallback(
    (product: Product, quantity = 1, openDrawer = true) => {
      const current = getCartSnapshot();
      const next = {
        ...current,
        [product.id]: Math.min(50, (current[product.id] || 0) + quantity),
      };
      writeCartStorage(next);
      if (openDrawer) setCartOpen(true);
    },
    [],
  );

  const updateQuantity = useCallback((productId: number, delta: number) => {
    const current = getCartSnapshot();
    const nextQty = Math.min(
      50,
      Math.max(0, (current[productId] || 0) + delta),
    );
    const updated = { ...current, [productId]: nextQty };
    if (!nextQty) delete updated[productId];
    writeCartStorage(updated);
  }, []);

  const removeFromCart = useCallback((productId: number) => {
    const current = getCartSnapshot();
    const updated = { ...current };
    delete updated[productId];
    writeCartStorage(updated);
  }, []);

  const clearCart = useCallback(() => {
    writeCartStorage({});
    writePromoStorage("");
  }, []);

  const applyPromoCode = useCallback((code: string) => {
    writePromoStorage(code.trim().toUpperCase());
  }, []);

  const clearPromoCode = useCallback(() => {
    writePromoStorage("");
  }, []);

  const saveLastOrder = useCallback((order: OrderWithItems) => {
    try {
      sessionStorage.setItem(LAST_ORDER_KEY, JSON.stringify(order));
    } catch {
      // Ignore storage errors
    }
  }, []);

  const getLastOrder = useCallback((): OrderWithItems | null => {
    try {
      const raw = sessionStorage.getItem(LAST_ORDER_KEY);
      return raw ? (JSON.parse(raw) as OrderWithItems) : null;
    } catch {
      return null;
    }
  }, []);

  const value: CartContextValue = {
    cart,
    cartItems,
    cartCount,
    promoCode,
    totals,
    cartOpen,
    menuOpen,
    setCartOpen,
    setMenuOpen,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    applyPromoCode,
    clearPromoCode,
    saveLastOrder,
    getLastOrder,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within a CartProvider.");
  }
  return ctx;
}
