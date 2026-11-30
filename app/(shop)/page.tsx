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
  Headset,
  PackageCheck,
  Quote,
  ShieldCheck,
  ShoppingBag,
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

const eyebrow = "text-[11px] font-semibold uppercase tracking-[0.3em] text-[#b3a8f7] sm:text-xs";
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
    <div className="bg-[#0b0b10] text-white">
      {/* 1. Hero + trust pills */}
      <section className="relative overflow-hidden">
        {hero?.imageUrl && <Image src={hero.imageUrl} alt="" fill priority sizes="100vw" className="object-cover object-right opacity-60 md:opacity-90" />}
        <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-[#0b0b10] via-[#0b0b10]/85 to-transparent" />
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:py-20 md:py-28">
          <p className={eyebrow + " mb-4"}>Professional culinary supply</p>
          <h1 className="max-w-2xl font-serif text-[2.1rem] font-bold leading-[1.1] min-[400px]:text-4xl md:text-6xl">{hero?.title ?? "Professional culinary gas, done properly"}</h1>
          {hero?.subtitle && <p className="mt-5 max-w-xl text-base text-white/70 md:text-lg">{hero.subtitle}</p>}
          <div className="mt-8 flex flex-col gap-3 min-[420px]:flex-row">
            <ButtonLink href={hero?.linkUrl ?? "/products"} variant="accent" size="lg">
              {hero?.linkLabel ?? "Shop retail"}
            </ButtonLink>
            <ButtonLink href="/wholesale" size="lg" className="border border-white/30 bg-transparent text-white hover:bg-white/10">
              Wholesale orders
            </ButtonLink>
          </div>
          <ul className="mt-8 flex flex-wrap gap-2">
            {["Food-grade E942", "Age-verified orders", "Tracked UK delivery"].map((t) => (
              <li key={t} className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-white/85 backdrop-blur">
                <CircleCheck className="size-3.5 text-[#b3a8f7]" aria-hidden /> {t}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 2. Trust strip */}
      <section className="border-y border-white/10 bg-[#111118]">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-x-4 gap-y-5 px-4 py-6 text-sm md:grid-cols-4">
          {[
            { icon: Truck, title: "Tracked delivery", text: "Fast dispatch once verified" },
            { icon: ShieldCheck, title: "Age verified", text: `${settings.minimumAge}+ checks on every order` },
            { icon: BadgeCheck, title: "Culinary grade", text: "99.9% E942 food-grade N2O" },
            { icon: Headset, title: "Real support", text: whatsapp ? "Chat with us on WhatsApp" : "Our team is here to help" },
          ].map(({ icon: Icon, title, text }) => (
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

      {/* 3. Intro + why choose us */}
      <section className="mx-auto max-w-7xl px-4 pt-14 sm:pt-20">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
          <div>
            <p className={eyebrow}>Why {settings.storeName}</p>
            <h2 className={sectionTitle}>Supplying kitchens that can&apos;t afford to run out</h2>
            <p className="mt-4 text-sm leading-relaxed text-white/65 sm:text-base">
              Cream chargers, regulated cylinders, whippers and accessories for restaurants, cafés, bakeries and caterers, with retail packs for home cooks and case or
              pallet quantities for the trade.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              { icon: Zap, title: "Fast dispatch", text: "Verified orders are packed and dispatched quickly with tracking." },
              { icon: BadgeCheck, title: "Genuine stock", text: "Food-grade products sourced from established manufacturers." },
              { icon: Building2, title: "Trade ready", text: "Wholesale pricing, bulk quantities and a dedicated trade desk." },
            ].map(({ icon: Icon, title, text }) => (
              <div key={title} className="rounded-md border border-white/10 bg-[#15151d] p-5">
                <Icon className="size-6 text-[#b3a8f7]" aria-hidden />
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
            <Link key={c.id} href={`/products?category=${c.slug}`} className="group overflow-hidden rounded-md border border-white/10 bg-[#15151d] transition hover:border-white/30">
              <div className="relative aspect-square bg-white/[0.03]">
                {c.imageUrl && <Image src={c.imageUrl} alt="" fill sizes="(min-width: 1024px) 200px, (min-width: 768px) 33vw, 50vw" className="object-contain p-4 transition-transform duration-500 group-hover:scale-105" />}
              </div>
              <div className="p-3 sm:p-4">
                <p className="font-serif text-base font-semibold leading-tight sm:text-lg">{c.name}</p>
                <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.15em] text-[#b3a8f7]">
                  {c._count.products} products <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden />
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 5. Featured selection */}
      {featured.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pt-14 sm:pt-20">
          <SectionHead kicker="Bestsellers" title="Featured selection" href="/products" linkLabel="View all" />
          <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
            {featured.map((p) => (
              <ProductTile key={p.id} product={p} currency={settings.currency} inGrid />
            ))}
          </div>
        </section>
      )}

      {/* 6. Category rows */}
      <section aria-labelledby="ranges" className="mx-auto max-w-7xl px-4 pt-14 sm:pt-20">
        <SectionHead kicker="Our ranges" title="Shop by category" href="/products" linkLabel="All products" id="ranges" />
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

      {/* 7. How to order */}
      <section className="border-y border-white/10 bg-[#111118]">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:py-20">
          <SectionHead kicker="Simple process" title="How to order" />
          <ol className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
            {steps.map(({ icon: Icon, title, text }, i) => (
              <li key={title} className="relative">
                {i < steps.length - 1 && <span aria-hidden className="absolute left-28 right-4 top-6 hidden h-px bg-gradient-to-r from-white/20 to-transparent lg:block" />}
                <div className="flex items-center gap-3">
                  <span className="relative flex size-12 items-center justify-center rounded-full border border-white/15 bg-[#0b0b10]">
                    <Icon className="size-5 text-[#b3a8f7]" aria-hidden />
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
            <div key={title} className="relative overflow-hidden rounded-md border border-white/10 bg-gradient-to-br from-[#1d1838] to-[#15151d] p-6">
              <div aria-hidden className="pointer-events-none absolute -right-10 -top-10 size-32 rounded-full bg-accent/20 blur-2xl" />
              <Icon className="relative size-7 text-[#b3a8f7]" aria-hidden />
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
            <div key={s.label} className="bg-[#111118] p-5 text-center sm:p-7">
              <dt className="sr-only">{s.label}</dt>
              <dd className="font-serif text-3xl font-bold sm:text-4xl">{s.value}</dd>
              <dd className="mt-1 text-xs uppercase tracking-[0.15em] text-white/55">{s.label}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* 10. Testimonials (only genuine reviews entered by staff) */}
      {settings.testimonials.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pt-14 sm:pt-20">
          <SectionHead kicker="Reviews" title="What our customers say" />
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {settings.testimonials.slice(0, 6).map((t) => (
              <figure key={t.name + t.quote} className="flex flex-col rounded-md border border-white/10 bg-[#15151d] p-6">
                <Quote className="size-6 text-[#b3a8f7]" aria-hidden />
                <blockquote className="mt-4 flex-1 text-sm leading-relaxed text-white/80">{t.quote}</blockquote>
                <figcaption className="mt-5 flex items-center gap-3 border-t border-white/10 pt-4">
                  <span className="flex size-9 items-center justify-center rounded-full bg-accent/30 text-sm font-semibold">{t.name.charAt(0).toUpperCase()}</span>
                  <span>
                    <span className="block text-sm font-semibold">{t.name}</span>
                    {t.location && <span className="block text-xs text-white/50">{t.location}</span>}
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      {/* 11. Latest insights */}
      {posts.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pt-14 sm:pt-20">
          <SectionHead kicker="Blog" title="Latest industry insights" href="/blog" linkLabel="Explore all articles" />
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {posts.map((p, i) => (
              <Link key={p.id} href={`/blog/${p.slug}`} className="group flex flex-col overflow-hidden rounded-md border border-white/10 bg-[#15151d] transition hover:border-white/30">
                <div className={`relative h-32 bg-gradient-to-br ${["from-[#2a2260] to-[#15151d]", "from-[#1d3a4a] to-[#15151d]", "from-[#4a1d2e] to-[#15151d]"][i % 3]}`}>
                  <span aria-hidden className="absolute bottom-3 left-5 font-serif text-5xl font-bold text-white/10">{String(i + 1).padStart(2, "0")}</span>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <p className="text-xs text-white/50">{formatDate(p.createdAt)}</p>
                  <h3 className="mt-2 font-serif text-xl font-semibold leading-snug group-hover:text-[#b3a8f7]">{p.title}</h3>
                  {p.excerpt && <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-white/60">{p.excerpt}</p>}
                  <span className="mt-auto inline-flex items-center gap-2 pt-4 text-xs font-semibold uppercase tracking-[0.2em] text-[#b3a8f7]">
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
        <div className="relative overflow-hidden rounded-lg border border-white/10 bg-gradient-to-br from-[#1d1838] via-[#15151d] to-[#0b0b10] p-6 sm:p-10">
          <div aria-hidden className="pointer-events-none absolute -right-20 -top-20 size-64 rounded-full bg-accent/30 blur-3xl" />
          <div className="relative grid items-center gap-6 md:grid-cols-[1fr_auto]">
            <div>
              <p className={eyebrow}>Wholesale</p>
              <h2 className="mt-2 font-serif text-2xl font-semibold sm:text-3xl">Supplying a kitchen, café or catering business?</h2>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/65 sm:text-base">
                Approved trade accounts get wholesale pricing, case and pallet quantities and a dedicated trade desk. Applications are reviewed by our team.
              </p>
            </div>
            <div className="flex flex-col gap-3 min-[420px]:flex-row md:flex-col lg:flex-row">
              <ButtonLink href="/wholesale#apply" size="lg" className="bg-white text-[#0b0b10] hover:bg-white/90">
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
