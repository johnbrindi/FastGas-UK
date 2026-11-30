import Image from "next/image";
import Link from "next/link";
import { BadgeCheck, Building2, ShieldCheck, Truck } from "lucide-react";
import { db } from "@/lib/db";
import { getCategories, getFeaturedProducts } from "@/lib/catalog";
import { getSettings } from "@/lib/settings";
import { ButtonLink } from "@/components/ui/button";
import { ProductGrid } from "@/components/products/product-card";
import { ComplianceNotice } from "@/components/layout/compliance-notice";
import { FaqList } from "@/components/layout/faq-list";

export default async function HomePage() {
  const [settings, featured, categories, hero, faqs] = await Promise.all([
    getSettings(),
    getFeaturedProducts(8),
    getCategories(),
    db.banner.findFirst({ where: { placement: "HERO", isActive: true }, orderBy: { sortOrder: "asc" } }),
    db.faq.findMany({ where: { isPublished: true }, orderBy: { sortOrder: "asc" }, take: 5 }),
  ]);

  return (
    <>
      <section className="relative overflow-hidden bg-foreground text-background">
        {hero?.imageUrl && <Image src={hero.imageUrl} alt="" fill priority sizes="100vw" className="object-cover object-right opacity-90" />}
        <div className="relative mx-auto max-w-7xl px-4 py-20 md:py-28">
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.3em] text-[#a89cf5]">Professional culinary supply</p>
          <h1 className="max-w-2xl font-serif text-4xl font-bold leading-tight md:text-6xl">{hero?.title ?? "Professional culinary gas, done properly"}</h1>
          {hero?.subtitle && <p className="mt-5 max-w-xl text-base text-background/70 md:text-lg">{hero.subtitle}</p>}
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href={hero?.linkUrl ?? "/products"} variant="accent" size="lg">
              {hero?.linkLabel ?? "Shop the range"}
            </ButtonLink>
            <ButtonLink href="/wholesale" size="lg" className="border border-background/30 bg-transparent hover:bg-background/10">
              Trade accounts
            </ButtonLink>
          </div>
        </div>
      </section>

      <section className="border-b bg-card">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-6 text-sm md:grid-cols-4">
          {[
            { icon: Truck, title: "Tracked delivery", text: "Fast dispatch once verified" },
            { icon: ShieldCheck, title: "Age verified", text: "18+ checks on every order" },
            { icon: BadgeCheck, title: "Culinary grade", text: "99.9% E942 food-grade N2O" },
            { icon: Building2, title: "Trade pricing", text: "For approved businesses" },
          ].map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex items-center gap-3">
              <Icon className="size-6 shrink-0 text-accent" aria-hidden />
              <div>
                <p className="font-semibold">{title}</p>
                <p className="text-xs text-muted-foreground">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14">
        <div className="mb-6 flex items-end justify-between gap-4">
          <h2 className="font-serif text-3xl font-semibold">Shop by category</h2>
          <Link href="/categories" className="text-sm font-medium text-accent hover:underline">
            View all
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
          {categories.map((c) => (
            <Link key={c.id} href={`/products?category=${c.slug}`} className="group overflow-hidden rounded-md border bg-card text-center transition-shadow hover:shadow-md">
              <div className="relative aspect-square bg-secondary">
                {c.imageUrl && <Image src={c.imageUrl} alt="" fill sizes="200px" className="object-contain p-3 transition-transform group-hover:scale-105" />}
              </div>
              <p className="px-2 py-3 text-sm font-medium">{c.name}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-14">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <h2 className="font-serif text-3xl font-semibold">Featured products</h2>
            <p className="mt-1 text-sm text-muted-foreground">Kitchen favourites, chosen by our trade desk.</p>
          </div>
          <Link href="/products" className="text-sm font-medium text-accent hover:underline">
            Shop all
          </Link>
        </div>
        <ProductGrid products={featured} currency={settings.currency} />
        <ComplianceNotice className="mt-8" />
      </section>

      <section className="bg-secondary">
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-14 md:grid-cols-2">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.3em] text-accent">Wholesale</p>
            <h2 className="font-serif text-3xl font-semibold">Supplying a kitchen, café or catering business?</h2>
            <p className="mt-3 text-muted-foreground">
              Approved trade accounts get wholesale pricing, case and pallet quantities and a dedicated trade desk. Applications are reviewed by our team.
            </p>
          </div>
          <div className="flex gap-3 md:justify-end">
            <ButtonLink href="/wholesale" size="lg">
              Explore wholesale
            </ButtonLink>
            <ButtonLink href="/wholesale#apply" size="lg" variant="outline">
              Apply now
            </ButtonLink>
          </div>
        </div>
      </section>

      {faqs.length > 0 && (
        <section className="mx-auto max-w-3xl px-4 py-14">
          <h2 className="mb-6 text-center font-serif text-3xl font-semibold">Frequently asked questions</h2>
          <FaqList faqs={faqs} />
          <p className="mt-6 text-center">
            <Link href="/faq" className="text-sm font-medium text-accent hover:underline">
              View all FAQs
            </Link>
          </p>
        </section>
      )}
    </>
  );
}
