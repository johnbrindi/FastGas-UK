"use client";

import { useEffect, useState } from "react";
import type { CartLine } from "./cart-context";

export type ServerPricedLine = {
  productId: string;
  variantId: string | null;
  slug: string;
  name: string;
  variantName: string | null;
  image: string | null;
  unitPrice: number;
  regularPrice: number;
  quantity: number;
  lineTotal: number;
  available: number;
  wholesaleApplied: boolean;
};

export type ServerCart = {
  lines: ServerPricedLine[];
  issues: { productId: string; variantId: string | null; message: string }[];
  subtotal: number;
  shipping: number;
  total: number;
  currency: string;
  freeShippingThreshold: number;
  isWholesale: boolean;
};

/** Fetches authoritative pricing/stock for the cart from the server whenever the cart changes. */
export function useCartPricing(lines: CartLine[], enabled = true) {
  const [data, setData] = useState<ServerCart | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const key = JSON.stringify(lines.map((l) => [l.productId, l.variantId, l.quantity]));

  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true);
    fetch("/api/cart/price", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ lines: JSON.parse(key).map(([productId, variantId, quantity]: [string, string | null, number]) => ({ productId, variantId, quantity })) }),
      signal: controller.signal,
    })
      .then(async (r) => {
        if (!r.ok) throw new Error("Could not check your cart. Please try again.");
        setData(await r.json());
        setError(null);
      })
      .catch((e: Error) => {
        if (e.name !== "AbortError") setError(e.message);
      })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, [key, enabled]);

  return { data, loading, error };
}
