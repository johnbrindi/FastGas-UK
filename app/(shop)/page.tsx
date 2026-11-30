import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Banknote,
  Building2,
  CircleCheck,
  ClipboardCheck,
  CreditCard,
  ExternalLink,
  FileCheck,
  Headset,
  PackageCheck,
  Quote,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
  Zap,
} from "lucide-react";
import { db } from "@/lib/db";
import { productCardSelect } from "@/lib/catalog";
import { formatMoney } from "@/lib/money";
import { getSettings } from "@/lib/settings";
import { formatDate } from "@/lib/utils";
import { whatsappLink } from "@/lib/whatsapp";
import { ButtonLink } from "@/components/ui/button";
import { Carousel } from "@/components/ui/carousel";
import { ProductTile } from "@/components/products/product-tile";
import { ComplianceNotice } from "@/components/layout/compliance-notice";
import { FaqList } from "@/components/layout/faq-list";

const eyebrow = "text-[11px] font-semibold uppercase tracking-[0.3em] text-[#7dc47d] sm:text-xs";
const sectionTitle = "mt-2 font-serif text-3xl font-semibold leading-tight sm:text-4xl";
const moreLink = "group inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-white/70 hover:text-white";

function SectionHead({ kicker, title, href, linkLabel, id }: { kicker: string; title: string; href?: string; linkLabel?: string; id?: string }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className={eyebrow}>{kicker}</p>
        <h2 id={id} className={sectionTitle}>
          {title}
        </h2>
      </div>
      {href && (
        <Link href={href} className={moreLink}>
          {linkLabel} <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
        </Link>
      )}
    </div>
  );
}

export default async function HomePage() {
  const [settings, rows, featured, hero, faqs, posts, productCount] = await Promise.all([
    getSettings(),
    db.category.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        imageUrl: true,
        _count: { select: { products: { where: { isActive: true } } } },
        products: {
          where: { isActive: true },
          orderBy: [{ isFeatured: "desc" }, { isBestseller: "desc" }, { createdAt: "desc" }],
          take: 10,
          select: productCardSelect,
        },
      },
    }),
    // Featured first, then bestsellers/newest, so the grid is always full.
    db.product.findMany({
      where: { isActive: true },
      orderBy: [{ isFeatured: "desc" }, { isBestseller: "desc" }, { createdAt: "desc" }],
      take: 8,
      select: productCardSelect,
    }),
    db.banner.findFirst({ where: { placement: "HERO", isActive: true }, orderBy: { sortOrder: "asc" } }),
    db.faq.findMany({ where: { isPublished: true }, orderBy: { sortOrder: "asc" }, take: 5 }),
    db.contentPage.findMany({ where: { type: "POST", isPublished: true }, orderBy: { createdAt: "desc" }, take: 3 }),
    db.product.count({ where: { isActive: true } }),
  ]);
  const categories = rows.filter((c) => c.products.length > 0);
  const whatsapp = whatsappLink(settings.whatsappNumber, `Hi ${settings.storeName}, I have a question.`);

  const steps = [
    { icon: ShoppingBag, title: "Browse & select", text: "Choose products and quantities, or apply for trade pricing." },
    { icon: ClipboardCheck, title: "Place your order", text: "Check out with your delivery address and the required declarations." },
    { icon: ShieldCheck, title: "Age verification", text: `Our team confirms every customer is ${settings.minimumAge}+ before payment.` },
    { icon: PackageCheck, title: "Pay & dispatch", text: "Pay by card or bank transfer and track your order to the door." },
  ];
  const saves = [
    {
      icon: Truck,
      title: settings.freeShippingThreshold > 0 ? `Free delivery over ${formatMoney(settings.freeShippingThreshold, settings.currency)}` : "Tracked delivery",
      text: `Standard tracked delivery is ${formatMoney(settings.shippingFlat, settings.currency)} below that.`,
    },
    { icon: Building2, title: "Trade pricing", text: "Approved businesses see wholesale prices and case or pallet quantities." },
    { icon: CreditCard, title: "Card or bank transfer", text: "Pay securely by card at checkout, or by bank transfer once approved." },
  ];

  return (
    <div className="bg-[#0e0c0b] text-white">
      {/* 1. Hero + trust pills */}
      <section className="relative overflow-hidden min-h-[75vh] flex items-center justify-center">
        {hero?.imageUrl && <Image src={hero.imageUrl} alt="" fill priority sizes="100vw" className="object-cover object-center" />}
        <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-[#0e0c0b]/75 via-[#0e0c0b]/65 to-[#0e0c0b]/90" />
        <div className="relative z-10 mx-auto flex max-w-5xl flex-col items-center px-4 py-20 text-center sm:py-28 md:py-36">
          <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.25em] text-white/60 sm:text-xs">FastGas UK</p>
          <h1 className="max-w-4xl font-serif text-3xl font-bold leading-[1.15] text-white sm:text-5xl md:text-6xl lg:text-7xl">
            {hero?.title ?? "FastGas Nitrous Oxide: Premium CreamChargers for Sale"}
          </h1>
          <p className="mt-5 max-w-2xl text-sm leading-relaxed text-white/80 sm:text-lg">
            {hero?.subtitle ?? "Order high-purity FastGas 670g, 2000g, and Smartwhip cylinders with guaranteed 48-hour delivery across the UK, Ireland, and Europe."}
          </p>
          <div className="mt-8 flex flex-col gap-3 min-[420px]:flex-row">
            <ButtonLink href={hero?.linkUrl ?? "/products"} size="lg" className="bg-white px-7 text-[#0e0c0b] hover:bg-white/90 font-medium">
              {hero?.linkLabel ?? "Shop Retail"} →
            </ButtonLink>
            <ButtonLink href="/wholesale" size="lg" className="border border-white/40 bg-transparent px-7 text-white hover:bg-white/10 font-medium">
              Wholesale Orders
            </ButtonLink>
          </div>
          <ul className="mt-12 flex flex-wrap items-center justify-center gap-6 text-xs font-semibold uppercase tracking-[0.15em] text-white/70 sm:text-sm">
            {[
              { icon: Star, label: "SHOP PREMIUM" },
              { icon: Zap, label: "SHIPS IN 24 HOURS" },
              { icon: ShieldCheck, label: "FREE REPLACEMENT GUARANTEE" },
            ].map(({ icon: Icon, label }) => (
              <li key={label} className="inline-flex items-center gap-2">
                <Icon className="size-4 text-[#7dc47d]" aria-hidden /> {label}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 2. Trust strip */}
      <section className="border-y border-white/10 bg-[#090807]">
        <div className="mx-auto grid max-w-7xl grid-cols-3 gap-x-4 gap-y-5 px-4 py-6 text-sm md:grid-cols-3">
          {[
            { icon: ShieldCheck, title: "Shop Premium", text: "Genuine food-grade E942 products" },
            { icon: Truck, title: "Ships in 24 Hours", text: "Fast dispatch once verified" },
            { icon: PackageCheck, title: "Free Replacement Guarantee", text: "We've got you covered" },
          ].map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex items-center gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-white/5">
                <Icon className="size-5 text-[#7dc47d]" aria-hidden />
              </span>
              <div className="min-w-0">
                <p className="font-semibold leading-tight">{title}</p>
                <p className="mt-0.5 text-xs leading-snug text-white/55">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Intro + why choose us */}
      <section className="mx-auto max-w-7xl px-4 pt-14 sm:pt-20">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
          <div>
            <p className={eyebrow}>FastGas UK Solutions</p>
            <h2 className={sectionTitle}>Built for Customers &amp; Retailers</h2>
            <p className="mt-4 text-sm leading-relaxed text-white/65 sm:text-base">
              FastGas UK supplies high-purity food-grade N2O cylinders, cream chargers and accessories. Direct sourcing from manufacturers means genuine stock, competitive pricing, and fast 48-hour delivery across the UK, Ireland, and Europe.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              { icon: Zap, title: "Lightning Fast Speed", text: "Orders processed within 24 hours. Priority shipping for wholesale partners." },
              { icon: BadgeCheck, title: "Authenticity Guaranteed", text: "Sourced directly from manufacturers. 100% genuine products, every time." },
              { icon: Building2, title: "Trade Ready", text: "Wholesale pricing, bulk quantities and a dedicated trade desk for businesses." },
            ].map(({ icon: Icon, title, text }) => (
              <div key={title} className="rounded-md border border-[#292423] bg-black p-5">
                <Icon className="size-6 text-[#7dc47d]" aria-hidden />
                <h3 className="mt-4 font-semibold">{title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-white/60">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Explore collections */}
      <section className="mx-auto max-w-7xl px-4 pt-14 sm:pt-20">
        <SectionHead kicker="Collections" title="Explore collections" href="/categories" linkLabel="View all" />
        <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-6">
          {rows.map((c) => (
            <Link key={c.id} href={`/products?category=${c.slug}`} className="group overflow-hidden rounded-md border border-[#292423] bg-black transition hover:border-white/30">
              <div className="relative aspect-square bg-white/[0.03]">
                {c.imageUrl && <Image src={c.imageUrl} alt="" fill sizes="(min-width: 1024px) 200px, (min-width: 768px) 33vw, 50vw" className="object-contain p-4 transition-transform duration-500 group-hover:scale-105" />}
              </div>
              <div className="p-3 sm:p-4">
                <p className="font-serif text-base font-semibold leading-tight sm:text-lg">{c.name}</p>
                <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.15em] text-[#7dc47d]">
                  {c._count.products} products <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden />
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 5. Bestsellers carousel */}
      {featured.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pt-14 sm:pt-20">
          <SectionHead kicker="Featured Selection" title="Bestsellers" href="/products" linkLabel="View all" />
          <Carousel label="Bestsellers" className="mt-8">
            {featured.map((p) => (
              <ProductTile key={p.id} product={p} currency={settings.currency} showFullButton />
            ))}
          </Carousel>
        </section>
      )}

      {/* 6. Category rows */}
      <section aria-labelledby="ranges" className="mx-auto max-w-7xl px-4 pt-14 sm:pt-20">
        <SectionHead kicker="Our ranges" title="Shop by category" href="/products" linkLabel="All products" id="ranges" />
        <div className="mt-8 divide-y divide-[#161b26]">
          {categories.map((c, i) => (
            <div key={c.id} className="grid gap-4 py-8 sm:gap-5 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-9 lg:py-9">
              <Link
                href={`/products?category=${c.slug}`}
                className="group relative flex min-h-[290px] flex-col justify-end overflow-hidden rounded-md border border-[#292423] bg-black p-5 sm:min-h-[260px] lg:min-h-[360px]"
              >
                {c.imageUrl && (
                  <Image src={c.imageUrl} alt="" fill sizes="(min-width: 1024px) 220px, 100vw" className="object-cover transition duration-700 group-hover:scale-105" />
                )}
                <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-black via-black/85 to-black/10" />
                <span aria-hidden className="absolute left-5 top-4 font-serif text-6xl font-bold text-white/30">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="relative">
                  <span className="mb-3 block size-1.5 rounded-full bg-[#7dc47d]" aria-hidden />
                  <span className="block font-serif text-2xl font-semibold leading-tight text-white">{c.name}</span>
                  {c.description && <span className="mt-2 line-clamp-3 block text-sm leading-relaxed text-white/70">{c.description}</span>}
                  <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.15em] text-[#7dc47d]">
                    VOIR TOUT <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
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

      {/* 7. How to order */}
      <section className="border-y border-white/10 bg-[#090807]">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:py-20">
          <SectionHead kicker="Simple process" title="How to order" />
          <ol className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
            {steps.map(({ icon: Icon, title, text }, i) => (
              <li key={title} className="relative">
                {i < steps.length - 1 && <span aria-hidden className="absolute left-28 right-4 top-6 hidden h-px bg-gradient-to-r from-white/20 to-transparent lg:block" />}
                <div className="flex items-center gap-3">
                  <span className="relative flex size-12 items-center justify-center rounded-full border border-white/15 bg-[#0e0c0b]">
                    <Icon className="size-5 text-[#7dc47d]" aria-hidden />
                  </span>
                  <span className="font-serif text-3xl font-bold text-white/15">{String(i + 1).padStart(2, "0")}</span>
                </div>
                <h3 className="mt-4 font-semibold">{title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-white/60">{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 8. Ways to save & pay */}
      <section className="mx-auto max-w-7xl px-4 pt-14 sm:pt-20">
        <SectionHead kicker="Pricing" title="Ways to save & pay" />
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {saves.map(({ icon: Icon, title, text }) => (
            <div key={title} className="relative overflow-hidden rounded-md border border-white/10 bg-gradient-to-br from-[#1a1715] to-[#000] p-6">
              <div aria-hidden className="pointer-events-none absolute -right-10 -top-10 size-32 rounded-full bg-[#7dc47d]/10 blur-2xl" />
              <Icon className="relative size-7 text-[#7dc47d]" aria-hidden />
              <h3 className="relative mt-4 text-lg font-semibold">{title}</h3>
              <p className="relative mt-1.5 text-sm leading-relaxed text-white/60">{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 9. Stats */}
      <section className="mx-auto max-w-7xl px-4 pt-14 sm:pt-20">
        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-md border border-white/10 bg-white/10 md:grid-cols-4">
          {[
            { value: `${productCount}+`, label: "Products available" },
            { value: String(rows.length), label: "Specialist categories" },
            { value: `${settings.minimumAge}+`, label: "Age check on every order" },
            { value: "E942", label: "Food-grade certified gas" },
          ].map((s) => (
            <div key={s.label} className="bg-[#090807] p-5 text-center sm:p-7">
              <dt className="sr-only">{s.label}</dt>
              <dd className="font-serif text-3xl font-bold sm:text-4xl">{s.value}</dd>
              <dd className="mt-1 text-xs uppercase tracking-[0.15em] text-white/55">{s.label}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* 10. Testimonials matching buyfastgas.uk */}
      {settings.testimonials.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pt-14 sm:pt-20">
          <SectionHead kicker="Testimonials" title="Trusted by Thousands" />
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {settings.testimonials.slice(0, 3).map((t, i) => {
              const testimonialImages = [
                "/images/fastgas/testimonial-jennifer.jpg",
                "/images/fastgas/testimonial-matteo.jpg",
                "/images/fastgas/testimonial-directeur.jpg",
              ];
              return (
                <div
                  key={t.name + t.quote}
                  className="group flex flex-col overflow-hidden rounded-xl border border-white/10 bg-white/[0.02] transition-colors duration-500 hover:border-[#6b5ad4]/40"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-white/10">
                    <Image
                      src={testimonialImages[i] ?? testimonialImages[0]}
                      alt={t.name}
                      fill
                      sizes="(min-width: 768px) 33vw, 100vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-[#6b5ad4] px-2.5 py-1 text-[10px] font-bold text-white shadow-lg">
                      <FileCheck className="size-3" /> VERIFIED PROOF
                    </div>
                  </div>
                  <div className="flex flex-1 flex-col p-6 sm:p-7">
                    <Quote className="size-6 text-[#a78bfa] opacity-60" aria-hidden />
                    <p className="mt-4 flex-1 text-sm italic leading-relaxed text-white/80">{t.quote}</p>
                    <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4">
                      <div>
                        <p className="font-serif text-base font-bold tracking-wide text-white">{t.name}</p>
                        {t.location && (
                          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#a78bfa]">
                            {t.location}
                          </p>
                        )}
                      </div>
                      <ExternalLink className="size-4 text-white/30 transition-colors group-hover:text-[#a78bfa]" />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* 11. Latest insights */}
      {posts.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pt-14 sm:pt-20">
          <SectionHead kicker="Blog" title="Latest industry insights" href="/blog" linkLabel="Explore all articles" />
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {posts.map((p, i) => (
              <Link key={p.id} href={`/blog/${p.slug}`} className="group flex flex-col overflow-hidden rounded-md border border-[#292423] bg-black transition hover:border-white/30">
                <div className={`relative h-32 bg-gradient-to-br ${["from-[#1f2b1f] to-[#000]", "from-[#14202e] to-[#000]", "from-[#2e1a14] to-[#000]"][i % 3]}`}>
                  <span aria-hidden className="absolute bottom-3 left-5 font-serif text-5xl font-bold text-white/10">{String(i + 1).padStart(2, "0")}</span>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <p className="text-xs text-white/50">{formatDate(p.createdAt)}</p>
                  <h3 className="mt-2 font-serif text-xl font-semibold leading-snug group-hover:text-[#7dc47d]">{p.title}</h3>
                  {p.excerpt && <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-white/60">{p.excerpt}</p>}
                  <span className="mt-auto inline-flex items-center gap-2 pt-4 text-xs font-semibold uppercase tracking-[0.2em] text-[#7dc47d]">
                    Read article <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* 12. Wholesale CTA */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:py-20">
        <div className="relative overflow-hidden rounded-lg border border-white/10 bg-gradient-to-br from-[#1a1715] via-[#000] to-[#0e0c0b] p-6 sm:p-10">
          <div aria-hidden className="pointer-events-none absolute -right-20 -top-20 size-64 rounded-full bg-[#7dc47d]/10 blur-3xl" />
          <div className="relative grid items-center gap-6 md:grid-cols-[1fr_auto]">
            <div>
              <p className={eyebrow}>Wholesale</p>
              <h2 className="mt-2 font-serif text-2xl font-semibold sm:text-3xl">Supplying a kitchen, café or catering business?</h2>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/65 sm:text-base">
                Approved trade accounts get wholesale pricing, case and pallet quantities and a dedicated trade desk. Applications are reviewed by our team.
              </p>
            </div>
            <div className="flex flex-col gap-3 min-[420px]:flex-row md:flex-col lg:flex-row">
              <ButtonLink href="/wholesale#apply" size="lg" className="bg-white text-[#0e0c0b] hover:bg-white/90">
                Apply for trade
              </ButtonLink>
              {whatsapp ? (
                <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="inline-flex h-12 items-center justify-center gap-2 rounded-md border border-white/30 px-6 text-sm font-medium hover:bg-white/10">
                  <Banknote className="size-4" aria-hidden /> Ask for a quote
                </a>
              ) : (
                <ButtonLink href="/contact" size="lg" className="border border-white/30 bg-transparent text-white hover:bg-white/10">
                  Ask for a quote
                </ButtonLink>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 13. FAQ + compliance (light) */}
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
