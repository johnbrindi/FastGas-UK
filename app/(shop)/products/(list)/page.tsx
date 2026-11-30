import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { SORT_OPTIONS, getCategories, getProducts, type SortValue } from "@/lib/catalog";
import { toMinor } from "@/lib/money";
import { getSettings } from "@/lib/settings";
import { firstParam } from "@/lib/utils";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { ComplianceNotice } from "@/components/layout/compliance-notice";
import { ProductGrid } from "@/components/products/product-card";
import { FilterSidebar, MobileFilters, SortSelect } from "@/components/products/filters";

export const metadata: Metadata = {
  title: "Shop Culinary Gas, Cream Chargers & Whippers",
  description: "Browse cream chargers, regulated culinary cylinders, cream whippers and accessories. Trade pricing for approved businesses.",
};

export default async function ProductsPage({ searchParams }: PageProps<"/products">) {
  const sp = await searchParams;
  const q = firstParam(sp.q)?.trim() || undefined;
  const categorySlug = firstParam(sp.category) || undefined;
  const sortParam = firstParam(sp.sort);
  const sort = SORT_OPTIONS.some((o) => o.value === sortParam) ? (sortParam as SortValue) : "featured";
  const page = Math.max(1, Number(firstParam(sp.page)) || 1);
  const min = toMinor(firstParam(sp.min)) ?? undefined;
  const max = toMinor(firstParam(sp.max)) ?? undefined;

  const [settings, categories, result] = await Promise.all([
    getSettings(),
    getCategories(),
    getProducts({
      q,
      category: categorySlug,
      min,
      max,
      inStock: firstParam(sp.inStock) === "1",
      wholesale: firstParam(sp.wholesale) === "1",
      sort,
      page,
    }),
  ]);
  const category = categories.find((c) => c.slug === categorySlug);
  const currencySymbol = (0).toLocaleString("en-GB", { style: "currency", currency: settings.currency }).replace(/[\d.,\s]/g, "");
  const filterCats = categories.map((c) => ({ slug: c.slug, name: c.name, count: c._count.products }));

  const pageHref = (p: number) => {
    const next = new URLSearchParams();
    for (const [k, v] of Object.entries(sp)) {
      const val = firstParam(v);
      if (val && k !== "page") next.set(k, val);
    }
    if (p > 1) next.set("page", String(p));
    return `/products${next.size ? `?${next}` : ""}`;
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Products", href: category ? "/products" : undefined }, ...(category ? [{ label: category.name }] : [])]} />
      <header className="mb-6 max-w-3xl">
        <h1 className="font-serif text-3xl font-bold md:text-4xl">{category?.name ?? (q ? `Search: “${q}”` : "Professional Gas Solutions")}</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground md:text-base">
          {category?.description ??
            "Culinary-grade chargers, regulated cylinders, whippers and accessories for professional kitchens and catering. Trade pricing and case quantities are available for approved business accounts."}
        </p>
      </header>
      <ComplianceNotice className="mb-8" />

      <div className="flex gap-8">
        <Suspense>
          <FilterSidebar categories={filterCats} currencySymbol={currencySymbol} total={result.total} />
        </Suspense>
        <div className="min-w-0 flex-1">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Suspense>
                <MobileFilters categories={filterCats} currencySymbol={currencySymbol} total={result.total} />
              </Suspense>
              <p className="text-sm text-muted-foreground">
                <span className="font-semibold text-foreground">{result.total}</span> products
              </p>
            </div>
            <Suspense>
              <SortSelect options={SORT_OPTIONS} />
            </Suspense>
          </div>

          {result.products.length ? (
            <ProductGrid products={result.products} currency={settings.currency} />
          ) : (
            <div className="rounded-md border bg-card px-6 py-16 text-center">
              <p className="font-medium">No products match your filters.</p>
              <Link href="/products" className="mt-2 inline-block text-sm font-medium text-accent hover:underline">
                Clear filters
              </Link>
            </div>
          )}

          {result.pageCount > 1 && (
            <nav className="mt-10 flex items-center justify-center gap-1" aria-label="Pagination">
              {Array.from({ length: result.pageCount }, (_, i) => i + 1).map((p) => (
                <Link
                  key={p}
                  href={pageHref(p)}
                  aria-current={p === result.page ? "page" : undefined}
                  className={`flex size-9 items-center justify-center rounded-md border text-sm ${p === result.page ? "bg-foreground text-background" : "bg-card hover:bg-secondary"}`}
                >
                  {p}
                </Link>
              ))}
            </nav>
          )}
        </div>
      </div>
    </div>
  );
}
