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
import type { Product } from "@/data/products";
import type { OrderWithItems } from "@/lib/db";
import { calculateOrderTotals, type OrderTotals } from "@/lib/pricing";

const STORAGE_KEY = "keralabites_cart_v1";
const LAST_ORDER_KEY = "keralabites_last_order_v1";
const STORE_EVENT = "keralabites-cart-change";

const EMPTY_CART: Record<string, number> = {};
let cachedCartRaw: string | null = null;
let cachedCartObj: Record<string, number> = EMPTY_CART;

export type CartLine = {
  key: string;
  product: Product;
  weightLabel: string;
  price: number;
  compareAtPrice?: number;
  stock: number;
  quantity: number;
};

export function makeCartKey(productId: number, weightLabel?: string): string {
  const cleanWeight = weightLabel?.trim();
  return cleanWeight ? `${productId}::${cleanWeight}` : String(productId);
}

function parseCartKey(key: string): { productId: number; weightLabel: string } {
  const sepIdx = key.indexOf("::");
  if (sepIdx === -1) {
    return { productId: Number(key), weightLabel: "" };
  }
  return {
    productId: Number(key.slice(0, sepIdx)),
    weightLabel: key.slice(sepIdx + 2),
  };
}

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

function getCartSnapshot(): Record<string, number> {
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
    const sanitized: Record<string, number> = {};
    for (const [key, qty] of Object.entries(parsed)) {
      const { productId } = parseCartKey(key);
      if (
        Number.isInteger(productId) &&
        productId > 0 &&
        typeof qty === "number" &&
        qty > 0
      ) {
        sanitized[key] = Math.min(50, Math.floor(qty));
      }
    }
    cachedCartObj = sanitized;
    return cachedCartObj;
  } catch {
    return EMPTY_CART;
  }
}

function getServerCartSnapshot(): Record<string, number> {
  return EMPTY_CART;
}

function writeCartStorage(nextCart: Record<string, number>) {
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

type CartContextValue = {
  products: Product[];
  cart: Record<string, number>;
  cartLines: CartLine[];
  cartItems: Product[];
  cartCount: number;
  totals: OrderTotals;
  cartOpen: boolean;
  menuOpen: boolean;
  setCartOpen: (open: boolean) => void;
  setMenuOpen: (open: boolean) => void;
  addToCart: (product: Product, quantity?: number, openDrawer?: boolean) => void;
  updateQuantity: (keyOrId: string | number, delta: number) => void;
  removeFromCart: (keyOrId: string | number) => void;
  clearCart: () => void;
  saveLastOrder: (order: OrderWithItems) => void;
  getLastOrder: () => OrderWithItems | null;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({
  children,
  products,
}: {
  children: ReactNode;
  products: Product[];
}) {
  const cart = useSyncExternalStore(
    subscribeStore,
    getCartSnapshot,
    getServerCartSnapshot,
  );

  const [cartOpen, setCartOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const productById = useMemo(
    () => new Map(products.map((p) => [p.id, p])),
    [products],
  );

  const cartLines = useMemo<CartLine[]>(() => {
    const lines: CartLine[] = [];
    for (const [key, quantity] of Object.entries(cart)) {
      if (!quantity || quantity <= 0) continue;
      const { productId, weightLabel } = parseCartKey(key);
      const product = productById.get(productId);
      if (!product) continue;

      const variants =
        product.variants && product.variants.length > 0
          ? product.variants
          : [
              {
                weightLabel: product.weightLabel,
                price: product.price,
                compareAtPrice: product.compareAtPrice,
                stock: product.stock,
              },
            ];
      const matched =
        (weightLabel
          ? variants.find((v) => v.weightLabel === weightLabel)
          : undefined) ?? variants[0];

      lines.push({
        key,
        product,
        weightLabel: matched.weightLabel,
        price: matched.price,
        compareAtPrice: matched.compareAtPrice,
        stock: matched.stock,
        quantity,
      });
    }
    return lines;
  }, [cart, productById]);

  const cartItems = useMemo(
    () =>
      cartLines.map((line) => ({
        ...line.product,
        weightLabel: line.weightLabel,
        price: line.price,
        compareAtPrice: line.compareAtPrice,
        stock: line.stock,
      })),
    [cartLines],
  );

  const cartCount = useMemo(
    () => cartLines.reduce((sum, line) => sum + line.quantity, 0),
    [cartLines],
  );

  const totals = useMemo(() => {
    const lines = cartLines.map((line) => ({
      unitPriceInr: line.price,
      quantity: line.quantity,
    }));
    return calculateOrderTotals(lines);
  }, [cartLines]);

  const addToCart = useCallback(
    (product: Product, quantity = 1, openDrawer = true) => {
      const key = makeCartKey(product.id, product.weightLabel);
      const current = getCartSnapshot();
      const next = {
        ...current,
        [key]: Math.min(50, (current[key] || 0) + quantity),
      };
      writeCartStorage(next);
      if (openDrawer) setCartOpen(true);
    },
    [],
  );

  const updateQuantity = useCallback(
    (keyOrId: string | number, delta: number) => {
      const targetKey = String(keyOrId);
      const current = getCartSnapshot();
      const nextQty = Math.min(
        50,
        Math.max(0, (current[targetKey] || 0) + delta),
      );
      const updated = { ...current, [targetKey]: nextQty };
      if (nextQty === 0) {
        delete updated[targetKey];
      }
      writeCartStorage(updated);
    },
    [],
  );

  const removeFromCart = useCallback((keyOrId: string | number) => {
    const targetKey = String(keyOrId);
    const current = getCartSnapshot();
    const updated = { ...current };
    delete updated[targetKey];
    writeCartStorage(updated);
  }, []);

  const clearCart = useCallback(() => {
    writeCartStorage({});
  }, []);

  const saveLastOrder = useCallback((order: OrderWithItems) => {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(LAST_ORDER_KEY, JSON.stringify(order));
    } catch {
      // Ignore storage errors
    }
  }, []);

  const getLastOrder = useCallback((): OrderWithItems | null => {
    if (typeof window === "undefined") return null;
    try {
      const raw = window.localStorage.getItem(LAST_ORDER_KEY);
      return raw ? (JSON.parse(raw) as OrderWithItems) : null;
    } catch {
      return null;
    }
  }, []);

  const value = useMemo(
    () => ({
      products,
      cart,
      cartLines,
      cartItems,
      cartCount,
      totals,
      cartOpen,
      menuOpen,
      setCartOpen,
      setMenuOpen,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      saveLastOrder,
      getLastOrder,
    }),
    [
      products,
      cart,
      cartLines,
      cartItems,
      cartCount,
      totals,
      cartOpen,
      menuOpen,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      saveLastOrder,
      getLastOrder,
    ],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return ctx;
}
