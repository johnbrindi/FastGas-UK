import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cardPricing, type ProductCardData } from "@/lib/catalog";
import { formatMoney } from "@/lib/money";
import { AddToCartButton } from "./add-to-cart-button";

/** Compact product card used in homepage carousels. */
export function ProductTile({ product, currency, inGrid }: { product: ProductCardData; currency: string; inGrid?: boolean }) {
  const { current, original, hasOptions, inStock } = cardPricing(product);
  const image = product.images[0];
  const discount = original ? Math.round(((original - current) / original) * 100) : 0;
  return (
    <article className={`group flex flex-col overflow-hidden rounded-[4px] bg-white text-[#030303] ${inGrid ? "" : "w-[62%] shrink-0 snap-start min-[480px]:w-[42%] md:w-[30%] lg:w-[calc(25%-15px)]"}`}>
      <Link href={`/products/${product.slug}`} className="relative block aspect-square overflow-hidden bg-white">
        {image && (
          <Image
            src={image.url}
            alt={image.alt ?? product.name}
            fill
            sizes="(min-width: 1024px) 260px, (min-width: 768px) 30vw, (min-width: 480px) 45vw, 68vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        )}
        <span className="absolute left-2 top-2 flex flex-col items-start gap-1">
          {discount > 0 && <span className="rounded-sm bg-destructive px-1.5 py-0.5 text-[11px] font-bold text-white">-{discount}%</span>}
          {product.isNew && <span className="rounded-sm bg-accent px-1.5 py-0.5 text-[11px] font-semibold text-white">New</span>}
          {product.isBestseller && <span className="rounded-sm bg-[#0b0b10] px-1.5 py-0.5 text-[11px] font-semibold text-white">Bestseller</span>}
        </span>
        {!inStock && (
          <span className="absolute inset-x-0 bottom-0 bg-black/75 py-1 text-center text-[11px] font-semibold uppercase tracking-wider text-white">Out of stock</span>
        )}
      </Link>
      <div className="flex flex-1 flex-col px-2.5 pb-2.5 pt-3 sm:px-3 sm:pb-3">
        <h3 className="line-clamp-2 min-h-[2.7em] font-serif text-[13px] leading-[1.35] sm:text-sm">
          <Link href={`/products/${product.slug}`} className="hover:underline">
            {product.name}
          </Link>
        </h3>
        <div className="mt-auto flex items-end justify-between gap-2 pt-2.5">
          <div className="leading-tight">
            {original && <span className="block text-[10px] text-[#8d8d8d] line-through">{formatMoney(original, currency)}</span>}
            <span className="text-[13px] font-bold text-[#171717] sm:text-sm">
              {hasOptions && <span className="mr-1 text-xs font-normal text-[#666]">From</span>}
              {formatMoney(current, currency)}
            </span>
          </div>
          {hasOptions ? (
            <Link
              href={`/products/${product.slug}`}
              aria-label={`Choose options for ${product.name}`}
              className="flex size-8 shrink-0 items-center justify-center rounded-[4px] bg-[#f3f5f8] text-[#0b0b0b] transition-colors hover:bg-[#0b0b0b] hover:text-white"
            >
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          ) : (
            <AddToCartButton
              iconOnly
              disabled={!inStock}
              item={{ productId: product.id, variantId: null, name: product.name, variantName: null, slug: product.slug, image: image?.url ?? null, unitPrice: current }}
            />
          )}
        </div>
      </div>
    </article>
  );
}
