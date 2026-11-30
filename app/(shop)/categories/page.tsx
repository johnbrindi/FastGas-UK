import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getCategories } from "@/lib/catalog";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";

export const metadata: Metadata = { title: "Categories" };

export default async function CategoriesPage() {
  const categories = await getCategories();
  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Categories" }]} />
      <h1 className="mb-8 font-serif text-3xl font-bold md:text-4xl">All categories</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((c) => (
          <Link key={c.id} href={`/products?category=${c.slug}`} className="group flex overflow-hidden rounded-md border bg-card transition-shadow hover:shadow-md">
            <div className="relative w-32 shrink-0 bg-secondary">
              {c.imageUrl && <Image src={c.imageUrl} alt="" fill sizes="128px" className="object-contain p-2" />}
            </div>
            <div className="p-5">
              <h2 className="font-serif text-lg font-semibold group-hover:text-accent">{c.name}</h2>
              <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{c.description}</p>
              <p className="mt-3 text-xs font-medium text-muted-foreground">{c._count.products} products</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
