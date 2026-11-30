"use client";

import { ShoppingBag } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { useCart } from "./cart-context";
import { CartLines, CartTotals } from "./cart-lines";
import { useCartPricing } from "./use-cart-pricing";

export function CartPageClient() {
  const { lines, ready, clear } = useCart();
  const { data, loading, error } = useCartPricing(lines, ready && lines.length > 0);

  if (!ready) return <div className="h-40 animate-pulse rounded-md bg-muted" aria-busy="true" />;

  if (lines.length === 0) {
    return (
      <div className="rounded-md border bg-card px-6 py-16 text-center">
        <ShoppingBag className="mx-auto size-10 text-muted-foreground" aria-hidden />
        <p className="mt-3 font-medium">Your cart is empty</p>
        <p className="mt-1 text-sm text-muted-foreground">Browse our range of culinary gas, whippers and accessories.</p>
        <ButtonLink href="/products" className="mt-6">
          Continue Shopping
        </ButtonLink>
      </div>
    );
  }

  const blocked = !data || data.lines.length === 0;
  return (
    <div className="grid gap-8 lg:grid-cols-3">
      <div className="rounded-md border bg-card p-5 lg:col-span-2">
        <CartLines pricing={data} />
        <button type="button" onClick={clear} className="mt-4 text-xs font-medium text-muted-foreground hover:text-destructive">
          Empty cart
        </button>
      </div>
      <aside className="h-fit space-y-4 rounded-md border bg-card p-5 lg:sticky lg:top-24">
        <h2 className="font-serif text-xl font-semibold">Order summary</h2>
        {error && <p className="text-sm text-destructive">{error}</p>}
        {data ? <CartTotals pricing={data} /> : <p className="text-sm text-muted-foreground">{loading ? "Checking prices and stock…" : ""}</p>}
        <ButtonLink href="/checkout" size="lg" className={`w-full ${blocked ? "pointer-events-none opacity-50" : ""}`} aria-disabled={blocked}>
          Proceed to checkout
        </ButtonLink>
        <p className="text-center text-xs text-muted-foreground">18+ only. Age verification is required before restricted items are dispatched.</p>
      </aside>
    </div>
  );
}
