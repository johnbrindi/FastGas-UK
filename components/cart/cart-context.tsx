"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export type CartLine = {
  productId: string;
  variantId: string | null;
  quantity: number;
  // Display hints only — prices are always recalculated on the server.
  name: string;
  variantName: string | null;
  slug: string;
  image: string | null;
  unitPrice: number;
};

type CartContextValue = {
  lines: CartLine[];
  ready: boolean;
  count: number;
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  add: (line: Omit<CartLine, "quantity">, quantity?: number) => void;
  setQuantity: (productId: string, variantId: string | null, quantity: number) => void;
  remove: (productId: string, variantId: string | null) => void;
  replace: (lines: CartLine[]) => void;
  clear: () => void;
};

const STORAGE_KEY = "sg_cart_v1";
const CartContext = createContext<CartContextValue | null>(null);

const same = (a: { productId: string; variantId: string | null }, productId: string, variantId: string | null) =>
  a.productId === productId && (a.variantId ?? null) === (variantId ?? null);

function readStorage(): CartLine[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((l) => l && typeof l.productId === "string" && l.quantity > 0) : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    // Load persisted cart after hydration to avoid server/client markup mismatch.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLines(readStorage());
    setReady(true);
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) setLines(readStorage());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    if (ready) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
  }, [lines, ready]);

  const add = useCallback((line: Omit<CartLine, "quantity">, quantity = 1) => {
    setLines((prev) => {
      const existing = prev.find((l) => same(l, line.productId, line.variantId));
      if (existing) {
        return prev.map((l) => (same(l, line.productId, line.variantId) ? { ...l, ...line, quantity: Math.min(999, l.quantity + quantity) } : l));
      }
      return [...prev, { ...line, quantity }];
    });
    setDrawerOpen(true);
  }, []);

  const setQuantity = useCallback((productId: string, variantId: string | null, quantity: number) => {
    setLines((prev) =>
      quantity <= 0
        ? prev.filter((l) => !same(l, productId, variantId))
        : prev.map((l) => (same(l, productId, variantId) ? { ...l, quantity: Math.min(999, quantity) } : l)),
    );
  }, []);

  const remove = useCallback((productId: string, variantId: string | null) => {
    setLines((prev) => prev.filter((l) => !same(l, productId, variantId)));
  }, []);

  // Stable identity (and a no-op when already empty) so effects depending on it can't loop.
  const clear = useCallback(() => setLines((prev) => (prev.length ? [] : prev)), []);

  const value = useMemo<CartContextValue>(
    () => ({
      lines,
      ready,
      count: lines.reduce((s, l) => s + l.quantity, 0),
      drawerOpen,
      setDrawerOpen,
      add,
      setQuantity,
      remove,
      replace: setLines,
      clear,
    }),
    [lines, ready, drawerOpen, add, setQuantity, remove, clear],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
