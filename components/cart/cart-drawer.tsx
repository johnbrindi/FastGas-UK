"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { ShoppingBag, X } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { useCart } from "./cart-context";
import { CartLines, CartTotals } from "./cart-lines";
import { useCartPricing } from "./use-cart-pricing";

export function CartDrawer() {
  const { lines, drawerOpen, setDrawerOpen } = useCart();
  const pathname = usePathname();
  const { data, loading } = useCartPricing(lines, drawerOpen && lines.length > 0);

  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname, setDrawerOpen]);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setDrawerOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [drawerOpen, setDrawerOpen]);

  return (
    <div className={drawerOpen ? "" : "pointer-events-none"} aria-hidden={!drawerOpen}>
      <div
        className={`fixed inset-0 z-50 bg-black/40 transition-opacity ${drawerOpen ? "opacity-100" : "opacity-0"}`}
        onClick={() => setDrawerOpen(false)}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Your cart"
        className={`fixed right-0 top-0 z-50 flex h-dvh w-full max-w-md flex-col bg-card shadow-xl transition-transform duration-300 ${
          drawerOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b px-5 py-4">
          <h2 className="font-serif text-xl font-semibold">Your Cart</h2>
          <button type="button" onClick={() => setDrawerOpen(false)} className="rounded p-1 hover:bg-secondary" aria-label="Close cart">
            <X className="size-5" />
          </button>
        </div>
        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
            <ShoppingBag className="size-10 text-muted-foreground" aria-hidden />
            <p className="text-muted-foreground">Your cart is empty</p>
            <ButtonLink href="/products" variant="primary">
              Continue Shopping
            </ButtonLink>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-5">
              <CartLines pricing={data} compact />
            </div>
            <div className="space-y-3 border-t px-5 py-4">
              {data ? <CartTotals pricing={data} /> : <p className="text-sm text-muted-foreground">{loading ? "Checking prices and stock…" : ""}</p>}
              <div className="grid grid-cols-2 gap-2">
                <ButtonLink href="/cart" variant="outline">
                  View cart
                </ButtonLink>
                <ButtonLink href="/checkout" variant="primary">
                  Checkout
                </ButtonLink>
              </div>
              <p className="text-center text-[11px] text-muted-foreground">18+ only · Culinary use only · Age verified before dispatch</p>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}

export function CartButton() {
  const { count, ready, setDrawerOpen } = useCart();
  return (
    <button
      type="button"
      onClick={() => setDrawerOpen(true)}
      className="relative rounded-md p-2 hover:bg-secondary"
      aria-label={`Open cart${ready ? `, ${count} item${count === 1 ? "" : "s"}` : ""}`}
    >
      <ShoppingBag className="size-5" />
      {ready && count > 0 && (
        <span className="absolute -right-0.5 -top-0.5 flex min-w-4.5 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold leading-4.5 text-accent-foreground">
          {count > 99 ? "99+" : count}
        </span>
      )}
    </button>
  );
}
