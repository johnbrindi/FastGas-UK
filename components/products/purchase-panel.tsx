"use client";

import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import { formatMoney } from "@/lib/money";
import { cn } from "@/lib/utils";
import { AddToCartButton } from "./add-to-cart-button";

type Variant = { id: string; name: string; price: number; salePrice: number | null; stock: number };

export function PurchasePanel({
  product,
  variants,
  currency,
  wholesale,
}: {
  product: { id: string; name: string; slug: string; image: string | null; price: number; salePrice: number | null; stock: number };
  variants: Variant[];
  currency: string;
  wholesale: { price: number; minQty: number } | null;
}) {
  const firstAvailable = variants.find((v) => v.stock > 0) ?? variants[0];
  const [variantId, setVariantId] = useState<string | null>(firstAvailable?.id ?? null);
  const [qty, setQty] = useState(1);
  const variant = variants.find((v) => v.id === variantId) ?? null;
  const regular = variant ? variant.price : product.price;
  const sale = variant ? variant.salePrice : product.salePrice;
  const stock = variant ? variant.stock : product.stock;
  const wholesaleActive = !variant && wholesale && qty >= wholesale.minQty;
  const unit = wholesaleActive ? wholesale!.price : (sale ?? regular);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-baseline gap-3">
        <span className={cn("text-3xl font-semibold", (sale !== null || wholesaleActive) && "text-accent")}>{formatMoney(unit, currency)}</span>
        {(sale !== null && sale < regular) || wholesaleActive ? <span className="text-lg text-muted-foreground line-through">{formatMoney(regular, currency)}</span> : null}
        {wholesaleActive && <span className="rounded-sm bg-accent/10 px-2 py-0.5 text-xs font-semibold text-accent">Trade price</span>}
      </div>

      {wholesale && !variant && (
        <p className="rounded-md border border-accent/30 bg-accent/5 px-3 py-2 text-sm">
          Your trade price: <strong>{formatMoney(wholesale.price, currency)}</strong> each when ordering {wholesale.minQty}+ units.
        </p>
      )}

      {variants.length > 0 && (
        <fieldset>
          <legend className="mb-2 text-sm font-medium">Option</legend>
          <div className="flex flex-wrap gap-2">
            {variants.map((v) => (
              <button
                key={v.id}
                type="button"
                disabled={v.stock <= 0}
                onClick={() => {
                  setVariantId(v.id);
                  setQty(1);
                }}
                className={cn(
                  "rounded-md border px-3 py-2 text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-40",
                  v.id === variantId ? "border-foreground bg-foreground text-background" : "hover:border-foreground/40",
                )}
                aria-pressed={v.id === variantId}
              >
                {v.name}
                <span className="ml-2 text-xs opacity-70">{formatMoney(v.salePrice ?? v.price, currency)}</span>
              </button>
            ))}
          </div>
        </fieldset>
      )}

      <p className={cn("text-sm font-medium", stock > 0 ? "text-success" : "text-destructive")}>
        {stock > 0 ? (stock < 10 ? `Only ${stock} left in stock` : "In stock — dispatched after age verification") : "Out of stock"}
      </p>

      <div className="flex items-stretch gap-3">
        <div className="flex items-center rounded-md border">
          <button type="button" className="px-3 py-2.5 hover:bg-secondary disabled:opacity-40" onClick={() => setQty((q) => Math.max(1, q - 1))} disabled={qty <= 1} aria-label="Decrease quantity">
            <Minus className="size-4" />
          </button>
          <input
            type="number"
            min={1}
            max={Math.max(1, stock)}
            value={qty}
            onChange={(e) => setQty(Math.max(1, Math.min(stock || 1, Number(e.target.value) || 1)))}
            className="w-12 border-x bg-transparent text-center text-sm tabular-nums [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
            aria-label="Quantity"
          />
          <button type="button" className="px-3 py-2.5 hover:bg-secondary disabled:opacity-40" onClick={() => setQty((q) => Math.min(stock, q + 1))} disabled={qty >= stock} aria-label="Increase quantity">
            <Plus className="size-4" />
          </button>
        </div>
        <AddToCartButton
          size="lg"
          className="flex-1"
          quantity={qty}
          disabled={stock <= 0}
          item={{
            productId: product.id,
            variantId: variant?.id ?? null,
            name: product.name,
            variantName: variant?.name ?? null,
            slug: product.slug,
            image: product.image,
            unitPrice: unit,
          }}
        />
      </div>
    </div>
  );
}
