import Image from "next/image";
import Link from "next/link";
import { cardPricing, type ProductCardData } from "@/lib/catalog";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Price } from "@/components/ui/price";
import { AddToCartButton } from "./add-to-cart-button";

export function ProductCard({ product, currency }: { product: ProductCardData; currency: string }) {
  const { current, original, hasOptions, inStock } = cardPricing(product);
  const image = product.images[0];
  const discount = original ? Math.round(((original - current) / original) * 100) : 0;

  return (
    <article className="group flex flex-col overflow-hidden rounded-md border bg-card transition-shadow hover:shadow-lg">
      <Link href={`/products/${product.slug}`} className="relative block aspect-square overflow-hidden bg-secondary">
        {image ? (
          <Image
            src={image.url}
            alt={image.alt ?? product.name}
            fill
            sizes="(min-width: 1280px) 300px, (min-width: 768px) 33vw, 50vw"
            className="object-contain p-4 transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-xs text-muted-foreground">No image</div>
        )}
        <div className="absolute left-2 top-2 flex flex-col items-start gap-1">
          {product.isNew && <Badge tone="accent">New</Badge>}
          {product.isBestseller && <Badge>Bestseller</Badge>}
          {product.isFeatured && !product.isNew && !product.isBestseller && <Badge tone="outline" className="bg-card">Featured</Badge>}
          {discount > 0 && <Badge tone="sale">-{discount}%</Badge>}
        </div>
        {!inStock && (
          <span className="absolute inset-x-0 bottom-0 bg-foreground/80 py-1 text-center text-[11px] font-semibold uppercase tracking-wider text-background">
            Out of stock
          </span>
        )}
      </Link>
      <div className="flex flex-1 flex-col p-4">
        {product.category && <p className="mb-1 text-[11px] uppercase tracking-wider text-muted-foreground">{product.category.name}</p>}
        <h3 className="line-clamp-2 text-sm font-semibold leading-snug">
          <Link href={`/products/${product.slug}`} className="hover:text-accent">
            {product.name}
          </Link>
        </h3>
        {product.shortDescription && <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground">{product.shortDescription}</p>}
        {product.wholesaleAvailable && <p className="mt-2 text-[11px] font-medium text-accent">Trade pricing available</p>}
        <div className="mt-auto pt-3">
          <Price current={current} original={original} currency={currency} from={hasOptions} />
          <div className="mt-3">
            {hasOptions ? (
              <ButtonLink href={`/products/${product.slug}`} variant="outline" size="sm" className="w-full">
                Choose options
              </ButtonLink>
            ) : (
              <AddToCartButton
                size="sm"
                className="w-full"
                disabled={!inStock}
                item={{
                  productId: product.id,
                  variantId: null,
                  name: product.name,
                  variantName: null,
                  slug: product.slug,
                  image: image?.url ?? null,
                  unitPrice: current,
                }}
              />
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

export function ProductGrid({ products, currency }: { products: ProductCardData[]; currency: string }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
      {products.map((p) => (
        <ProductCard key={p.id} product={p} currency={currency} />
      ))}
    </div>
  );
}
