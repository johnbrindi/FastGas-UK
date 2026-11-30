import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BadgeCheck, Building2, ShieldCheck, Truck } from "lucide-react";
import { db } from "@/lib/db";
import { productCardSelect } from "@/lib/catalog";
import { getSettings } from "@/lib/settings";
import { ButtonLink } from "@/components/ui/button";
import { Carousel } from "@/components/ui/carousel";
import { ProductTile } from "@/components/products/product-tile";
import { ComplianceNotice } from "@/components/layout/compliance-notice";
import { FaqList } from "@/components/layout/faq-list";

const TRUST = [
  { icon: Truck, title: "Tracked delivery", text: "Fast dispatch once verified" },
  { icon: ShieldCheck, title: "Age verified", text: "18+ checks on every order" },
  { icon: BadgeCheck, title: "Culinary grade", text: "99.9% E942 food-grade N2O" },
  { icon: Building2, title: "Trade pricing", text: "For approved businesses" },
];

export default async function HomePage() {
  const [settings, rows, hero, faqs] = await Promise.all([
    getSettings(),
    db.category.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        imageUrl: true,
        products: {
          where: { isActive: true },
          orderBy: [{ isFeatured: "desc" }, { isBestseller: "desc" }, { createdAt: "desc" }],
          take: 10,
          select: productCardSelect,
        },
      },
    }),
    db.banner.findFirst({ where: { placement: "HERO", isActive: true }, orderBy: { sortOrder: "asc" } }),
    db.faq.findMany({ where: { isPublished: true }, orderBy: { sortOrder: "asc" }, take: 5 }),
  ]);
  const categories = rows.filter((c) => c.products.length > 0);

  return (
    <div className="bg-[#0b0b10] text-white">
      {/* Hero */}
      <section className="relative overflow-hidden">
        {hero?.imageUrl && <Image src={hero.imageUrl} alt="" fill priority sizes="100vw" className="object-cover object-right opacity-60 md:opacity-90" />}
        <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-[#0b0b10] via-[#0b0b10]/85 to-transparent" />
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:py-20 md:py-28">
          <p className="mb-4 text-[11px] font-semibold uppercase tracking-[0.3em] text-[#b3a8f7] sm:text-xs">Professional culinary supply</p>
          <h1 className="max-w-2xl font-serif text-[2.1rem] font-bold leading-[1.1] min-[400px]:text-4xl md:text-6xl">{hero?.title ?? "Professional culinary gas, done properly"}</h1>
          {hero?.subtitle && <p className="mt-5 max-w-xl text-base text-white/70 md:text-lg">{hero.subtitle}</p>}
          <div className="mt-8 flex flex-col gap-3 min-[420px]:flex-row">
            <ButtonLink href={hero?.linkUrl ?? "/products"} variant="accent" size="lg">
              {hero?.linkLabel ?? "Shop the range"}
            </ButtonLink>
            <ButtonLink href="/wholesale" size="lg" className="border border-white/30 bg-transparent text-white hover:bg-white/10">
              Trade accounts
            </ButtonLink>
          </div>
        </div>
      </section>

      {/* Trust strip */}
      <section className="border-y border-white/10 bg-[#111118]">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-x-4 gap-y-5 px-4 py-6 text-sm md:grid-cols-4">
          {TRUST.map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex items-center gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-white/5">
                <Icon className="size-5 text-[#b3a8f7]" aria-hidden />
              </span>
              <div className="min-w-0">
                <p className="font-semibold leading-tight">{title}</p>
                <p className="mt-0.5 text-xs leading-snug text-white/55">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Category showcase */}
      <section aria-labelledby="ranges" className="mx-auto max-w-7xl px-4 pt-14 sm:pt-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-[#b3a8f7] sm:text-xs">Our ranges</p>
            <h2 id="ranges" className="mt-2 font-serif text-3xl font-semibold sm:text-4xl">
              Shop by category
            </h2>
          </div>
          <Link href="/products" className="group inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-white/70 hover:text-white">
            All products <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
          </Link>
        </div>

        <div className="mt-8 divide-y divide-white/10">
          {categories.map((c, i) => (
            <div key={c.id} className="grid gap-4 py-8 sm:gap-5 lg:grid-cols-[250px_minmax(0,1fr)] lg:py-10">
              <Link
                href={`/products?category=${c.slug}`}
                className="group relative flex min-h-[150px] flex-col justify-end overflow-hidden rounded-md border border-white/10 bg-[#15151d] p-5 lg:min-h-0"
              >
                {c.imageUrl && (
                  <Image src={c.imageUrl} alt="" fill sizes="250px" className="object-cover opacity-20 transition duration-500 group-hover:scale-105 group-hover:opacity-30" />
                )}
                <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-[#15151d] via-[#15151d]/90 to-[#15151d]/40" />
                <span aria-hidden className="absolute right-4 top-3 font-serif text-5xl font-bold text-white/10 lg:left-5 lg:right-auto lg:top-5 lg:text-6xl">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="relative">
                  <span className="mb-3 block h-1 w-6 rounded-full bg-accent" aria-hidden />
                  <span className="block font-serif text-2xl font-semibold leading-tight">{c.name}</span>
                  {c.description && <span className="mt-2 line-clamp-2 block text-sm leading-relaxed text-white/60 lg:line-clamp-4">{c.description}</span>}
                  <span className="mt-4 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#b3a8f7]">
                    View all <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
                  </span>
                </span>
              </Link>
              <Carousel label={`${c.name} products`}>
                {c.products.map((p) => (
                  <ProductTile key={p.id} product={p} currency={settings.currency} />
                ))}
              </Carousel>
            </div>
          ))}
        </div>
      </section>

      {/* Wholesale */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:py-16">
        <div className="relative overflow-hidden rounded-lg border border-white/10 bg-gradient-to-br from-[#1d1838] via-[#15151d] to-[#0b0b10] p-6 sm:p-10">
          <div aria-hidden className="pointer-events-none absolute -right-20 -top-20 size-64 rounded-full bg-accent/30 blur-3xl" />
          <div className="relative grid items-center gap-6 md:grid-cols-[1fr_auto]">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-[#b3a8f7] sm:text-xs">Wholesale</p>
              <h2 className="mt-2 font-serif text-2xl font-semibold sm:text-3xl">Supplying a kitchen, café or catering business?</h2>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/65 sm:text-base">
                Approved trade accounts get wholesale pricing, case and pallet quantities and a dedicated trade desk. Applications are reviewed by our team.
              </p>
            </div>
            <div className="flex flex-col gap-3 min-[420px]:flex-row">
              <ButtonLink href="/wholesale" size="lg" className="bg-white text-[#0b0b10] hover:bg-white/90">
                Explore wholesale
              </ButtonLink>
              <ButtonLink href="/wholesale#apply" size="lg" className="border border-white/30 bg-transparent text-white hover:bg-white/10">
                Apply now
              </ButtonLink>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ + compliance (light) */}
      <section className="bg-background text-foreground">
        <div className="mx-auto max-w-3xl px-4 py-14 sm:py-16">
          {faqs.length > 0 && (
            <>
              <h2 className="mb-6 text-center font-serif text-3xl font-semibold">Frequently asked questions</h2>
              <FaqList faqs={faqs} />
              <p className="mt-6 text-center">
                <Link href="/faq" className="text-sm font-medium text-accent hover:underline">
                  View all FAQs
                </Link>
              </p>
            </>
          )}
          <ComplianceNotice className="mt-10" />
        </div>
      </section>
    </div>
  );
}
