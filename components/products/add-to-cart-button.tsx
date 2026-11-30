"use client";

import { Check, ShoppingCart } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useCart, type CartLine } from "@/components/cart/cart-context";

export function AddToCartButton({
  item,
  quantity = 1,
  disabled,
  className,
  size = "md",
  label = "Add to Cart",
  iconOnly,
}: {
  item: Omit<CartLine, "quantity">;
  quantity?: number;
  disabled?: boolean;
  className?: string;
  size?: "sm" | "md" | "lg";
  label?: string;
  /** Compact round icon button (used on carousel tiles). */
  iconOnly?: boolean;
}) {
  const { add } = useCart();
  const [added, setAdded] = useState(false);
  const onClick = () => {
    add(item, quantity);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };
  if (iconOnly) {
    return (
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        aria-label={disabled ? `${item.name} is out of stock` : added ? `${item.name} added to cart` : `Add ${item.name} to cart`}
        className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-[4px] bg-[#f3f5f8] text-[#0b0b0b] transition-colors hover:bg-[#0b0b0b] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
      >
        {added ? <Check className="size-4" aria-hidden /> : <ShoppingCart className="size-4" aria-hidden />}
      </button>
    );
  }
  return (
    <Button
      type="button"
      size={size}
      className={className}
      disabled={disabled}
      onClick={onClick}
    >
      {added ? <Check className="size-4" aria-hidden /> : <ShoppingCart className="size-4" aria-hidden />}
      {disabled ? "Out of stock" : added ? "Added" : label}
    </Button>
  );
}
