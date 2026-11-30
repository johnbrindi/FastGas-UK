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
}: {
  item: Omit<CartLine, "quantity">;
  quantity?: number;
  disabled?: boolean;
  className?: string;
  size?: "sm" | "md" | "lg";
  label?: string;
}) {
  const { add } = useCart();
  const [added, setAdded] = useState(false);
  return (
    <Button
      type="button"
      size={size}
      className={className}
      disabled={disabled}
      onClick={() => {
        add(item, quantity);
        setAdded(true);
        setTimeout(() => setAdded(false), 1500);
      }}
    >
      {added ? <Check className="size-4" aria-hidden /> : <ShoppingCart className="size-4" aria-hidden />}
      {disabled ? "Out of stock" : added ? "Added" : label}
    </Button>
  );
}
