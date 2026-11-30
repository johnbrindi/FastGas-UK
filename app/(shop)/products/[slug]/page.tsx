import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AlertTriangle, PackageCheck, ShieldCheck, Truck } from "lucide-react";
import { getProductBySlug, getRelatedProducts } from "@/lib/catalog";
import { getCurrentUser } from "@/lib/auth/session";
import { SAFETY_NOTICE } from "@/lib/compliance";
import { formatMoney } from "@/lib/money";
import { getSettings } from "@/lib/settings";
import { Badge } from "@/components/ui/badge";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { RichText } from "@/components/ui/rich-text";
import { ProductGallery } from "@/components/products/product-gallery";
import { ProductGrid } from "@/components/products/product-card";
import { PurchasePanel } from "@/components/products/purchase-panel";

export async function generateMetadata({ params }: PageProps<"/products/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Product not found" };
  return {
    title: product.name,
    description: product.shortDescription ?? undefined,
    openGraph: { title: product.name, description: product.shortDescription ?? undefined },
  };
}

export default async function ProductPage({ params }: PageProps<"/products/[slug]">) {
  const { slug } = await params;
  const [product, settings, user] = await Promise.all([getProductBySlug(slug), getSettings(), getCurrentUser()]);
  if (!product) notFound();
  const related = await getRelatedProducts(product.id, product.categoryId);
  const specs = Array.isArray(product.specifications) ? (product.specifications as { label: string; value: string }[]) : [];
  const showWholesale = user?.wholesaleStatus === "APPROVED" && product.wholesaleAvailable && product.wholesalePrice !== null;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    sku: product.sku,
    description: product.shortDescription,
    brand: product.brand ? { "@type": "Brand", name: product.brand.name } : undefined,
    offers: {
      "@type": "Offer",
      priceCurrency: settings.currency,
      price: ((product.salePrice ?? product.price) / 100).toFixed(2),
      availability: product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    },
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Products", href: "/products" },
          ...(product.category ? [{ label: product.category.name, href: `/products?category=${product.category.slug}` }] : []),
          { label: product.name },
        ]}
      />
      <div className="grid gap-10 lg:grid-cols-2">
        <ProductGallery images={product.images} name={product.name} />
        <div>
          <div className="mb-3 flex flex-wrap gap-1.5">
            {product.isNew && <Badge tone="accent">New</Badge>}
            {product.isBestseller && <Badge>Bestseller</Badge>}
            {product.ageRestricted && <Badge tone="destructive">18+ only</Badge>}
            {product.wholesaleAvailable && <Badge tone="outline">Trade available</Badge>}
          </div>
          <h1 className="font-serif text-3xl font-bold leading-tight md:text-4xl">{product.name}</h1>
          <p className="mt-2 text-xs text-muted-foreground">
            SKU {product.sku}
            {product.brand && <> · {product.brand.name}</>}
          </p>
          {product.shortDescription && <p className="mt-4 leading-relaxed text-muted-foreground">{product.shortDescription}</p>}

          <div className="mt-6 rounded-md border bg-card p-5">
            <PurchasePanel
              product={{
                id: product.id,
                name: product.name,
                slug: product.slug,
                image: product.images[0]?.url ?? null,
                price: product.price,
                salePrice: product.salePrice,
                stock: product.stock,
              }}
              variants={product.variants.map((v) => ({ id: v.id, name: v.name, price: v.price, salePrice: v.salePrice, stock: v.stock }))}
              currency={settings.currency}
              wholesale={showWholesale ? { price: product.wholesalePrice!, minQty: product.wholesaleMinQty } : null}
            />
            {product.wholesaleAvailable && !showWholesale && (
              <p className="mt-4 text-xs text-muted-foreground">
                Trade pricing is available to approved wholesale accounts.{" "}
                <a href="/wholesale#apply" className="font-medium text-accent hover:underline">
                  Apply for a trade account
                </a>
              </p>
            )}
          </div>

          {product.ageRestricted && (
            <div className="mt-4 flex gap-2.5 rounded-md border border-destructive/20 bg-destructive/5 p-4 text-sm text-destructive">
              <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />
              <p>{SAFETY_NOTICE}</p>
            </div>
          )}

          <ul className="mt-6 grid gap-3 text-sm sm:grid-cols-3">
            <li className="flex items-center gap-2">
              <Truck className="size-4 text-accent" aria-hidden />
              {settings.freeShippingThreshold > 0 ? `Free delivery over ${formatMoney(settings.freeShippingThreshold, settings.currency)}` : "Tracked delivery"}
            </li>
            <li className="flex items-center gap-2">
              <ShieldCheck className="size-4 text-accent" aria-hidden />
              Age verified before dispatch
            </li>
            <li className="flex items-center gap-2">
              <PackageCheck className="size-4 text-accent" aria-hidden />
              Secure packaging
            </li>
          </ul>
        </div>
      </div>

      <div className="mt-14 grid gap-10 lg:grid-cols-3">
        <section className="lg:col-span-2">
          <h2 className="mb-4 font-serif text-2xl font-semibold">Description</h2>
          {product.description ? <RichText text={product.description} /> : <p className="text-muted-foreground">No description yet.</p>}
        </section>
        {specs.length > 0 && (
          <section>
            <h2 className="mb-4 font-serif text-2xl font-semibold">Specifications</h2>
            <dl className="divide-y rounded-md border bg-card text-sm">
              {specs.map((s, i) => (
                <div key={i} className="grid grid-cols-5 gap-3 px-4 py-3">
                  <dt className="col-span-2 text-muted-foreground">{s.label}</dt>
                  <dd className="col-span-3 font-medium">{s.value}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}
      </div>

      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="mb-6 font-serif text-2xl font-semibold">You may also need</h2>
          <ProductGrid products={related} currency={settings.currency} />
        </section>
      )}
    </div>
  );
}
