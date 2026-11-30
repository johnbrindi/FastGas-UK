"use client";

import Image from "next/image";
import Link from "next/link";
import { AlertTriangle, Minus, Plus, Trash2 } from "lucide-react";
import { formatMoney } from "@/lib/money";
import { useCart } from "./cart-context";
import type { ServerCart } from "./use-cart-pricing";

export function CartLines({ pricing, compact }: { pricing: ServerCart | null; compact?: boolean }) {
  const { lines, setQuantity, remove } = useCart();
  const currency = pricing?.currency ?? "GBP";

  return (
    <div className="space-y-3">
      {pricing?.issues.map((issue, i) => (
        <div key={i} className="flex items-start gap-2 rounded-md border border-warning/30 bg-warning/5 px-3 py-2 text-xs text-warning">
          <AlertTriangle className="mt-0.5 size-3.5 shrink-0" aria-hidden />
          <span>{issue.message}</span>
        </div>
      ))}
      <ul className="divide-y divide-border">
        {lines.map((line) => {
          const server = pricing?.lines.find((l) => l.productId === line.productId && l.variantId === line.variantId);
          const unavailable = pricing && !server;
          const unit = server?.unitPrice ?? line.unitPrice;
          const max = server?.available ?? 999;
          return (
            <li key={`${line.productId}:${line.variantId}`} className="flex gap-3 py-3">
              <Link href={`/products/${line.slug}`} className="relative size-20 shrink-0 overflow-hidden rounded-md border bg-secondary">
                {line.image && <Image src={line.image} alt={line.name} fill sizes="80px" className="object-contain p-1" />}
              </Link>
              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex justify-between gap-2">
                  <div className="min-w-0">
                    <Link href={`/products/${line.slug}`} className="line-clamp-2 text-sm font-medium hover:text-accent">
                      {line.name}
                    </Link>
                    {line.variantName && <p className="text-xs text-muted-foreground">{line.variantName}</p>}
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {formatMoney(unit, currency)} each
                      {server?.wholesaleApplied && <span className="ml-1 font-medium text-accent">· trade price</span>}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => remove(line.productId, line.variantId)}
                    className="h-fit rounded p-1 text-muted-foreground hover:bg-secondary hover:text-destructive"
                    aria-label={`Remove ${line.name}`}
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
                <div className="mt-auto flex items-center justify-between pt-2">
                  {unavailable ? (
                    <span className="text-xs font-medium text-destructive">Unavailable — please remove</span>
                  ) : (
                    <div className="flex items-center rounded-md border">
                      <button
                        type="button"
                        className="p-1.5 hover:bg-secondary disabled:opacity-40"
                        onClick={() => setQuantity(line.productId, line.variantId, line.quantity - 1)}
                        aria-label="Decrease quantity"
                      >
                        <Minus className="size-3.5" />
                      </button>
                      <span className="w-8 text-center text-sm tabular-nums" aria-live="polite">
                        {line.quantity}
                      </span>
                      <button
                        type="button"
                        className="p-1.5 hover:bg-secondary disabled:opacity-40"
                        disabled={line.quantity >= max}
                        onClick={() => setQuantity(line.productId, line.variantId, line.quantity + 1)}
                        aria-label="Increase quantity"
                      >
                        <Plus className="size-3.5" />
                      </button>
                    </div>
                  )}
                  {!compact || server ? (
                    <span className="text-sm font-semibold tabular-nums">
                      {formatMoney(server ? server.lineTotal : unit * line.quantity, currency)}
                    </span>
                  ) : null}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function CartTotals({ pricing }: { pricing: ServerCart }) {
  const remaining = pricing.freeShippingThreshold > 0 ? pricing.freeShippingThreshold - pricing.subtotal : 0;
  return (
    <dl className="space-y-1.5 text-sm">
      <div className="flex justify-between">
        <dt className="text-muted-foreground">Subtotal</dt>
        <dd className="tabular-nums">{formatMoney(pricing.subtotal, pricing.currency)}</dd>
      </div>
      <div className="flex justify-between">
        <dt className="text-muted-foreground">Delivery</dt>
        <dd className="tabular-nums">{pricing.shipping === 0 ? "Free" : formatMoney(pricing.shipping, pricing.currency)}</dd>
      </div>
      {remaining > 0 && (
        <p className="text-xs text-accent">Spend {formatMoney(remaining, pricing.currency)} more for free delivery.</p>
      )}
      <div className="flex justify-between border-t pt-2 text-base font-semibold">
        <dt>Total</dt>
        <dd className="tabular-nums">{formatMoney(pricing.total, pricing.currency)}</dd>
      </div>
      <p className="text-xs text-muted-foreground">Discount codes can be applied at checkout.</p>
    </dl>
  );
}
