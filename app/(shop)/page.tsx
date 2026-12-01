import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Bitcoin,
  ChevronDown,
  Clock,
  CreditCard,
  ExternalLink,
  FileCheck,
  MailOpen,
  MapPin,
  PackageCheck,
  Quote,
  Search,
  Send,
  ShieldAlert,
  ShieldCheck,
  Star,
  Truck,
  Zap,
} from "lucide-react";
import { db } from "@/lib/db";
import { productCardSelect } from "@/lib/catalog";
import { formatMoney } from "@/lib/money";
import { getSettings } from "@/lib/settings";
import { formatDate } from "@/lib/utils";
import { ButtonLink } from "@/components/ui/button";
import { Carousel } from "@/components/ui/carousel";
import { ProductTile } from "@/components/products/product-tile";
import { ComplianceNotice } from "@/components/layout/compliance-notice";

function SectionHead({
  kicker,
  title,
  href,
  linkLabel,
  id,
  dark = true,
}: {
  kicker?: string;
  title: string;
  href?: string;
  linkLabel?: string;
  id?: string;
  dark?: boolean;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        {kicker && (
          <p
            className={
              dark
                ? "text-[11px] font-semibold uppercase tracking-[0.25em] text-[#7dc47d] sm:text-xs"
                : "text-[11px] font-bold uppercase tracking-[0.25em] text-[#493ba6] sm:text-xs"
            }
          >
            {kicker}
          </p>
        )}
        <h2
          id={id}
          className={
            dark
              ? "mt-2 font-serif text-2xl font-semibold leading-tight text-white sm:text-3xl md:text-4xl"
              : "mt-2 font-serif text-2xl font-semibold leading-tight text-[#111] sm:text-3xl md:text-4xl"
          }
        >
          {title}
        </h2>
      </div>
      {href && (
        <Link
          href={href}
          className={
            dark
              ? "group inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-white/70 hover:text-white"
              : "group inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#493ba6] hover:text-[#372b85]"
          }
        >
          {linkLabel}{" "}
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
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
    db.product.findMany({
      where: { isActive: true },
      orderBy: [{ isFeatured: "desc" }, { isBestseller: "desc" }, { createdAt: "desc" }],
      take: 10,
      select: productCardSelect,
    }),
    db.banner.findFirst({ where: { placement: "HERO", isActive: true }, orderBy: { sortOrder: "asc" } }),
    db.faq.findMany({ where: { isPublished: true }, orderBy: { sortOrder: "asc" }, take: 6 }),
    db.contentPage.findMany({ where: { type: "POST", isPublished: true }, orderBy: { createdAt: "desc" }, take: 3 }),
    db.product.count({ where: { isActive: true } }),
  ]);

  const categories = rows.filter((c) => c.products.length > 0);

  // Exact reference FAQs from buyfastgas.uk as reliable default if database is empty
  const defaultFaqs = [
    {
      id: "faq-1",
      question: "What is the difference between Cream Deluxe Gold and Black Cobra?",
      answer:
        "Cream Deluxe Gold (2000g) is our high-capacity professional cylinder designed for maximum efficiency. The Black Cobra (666g) is a limited edition, premium-grade cylinder refined for higher purity and a sleek aesthetic, perfect for high-end catering.",
    },
    {
      id: "faq-2",
      question: "How fast is delivery within the UK?",
      answer:
        "We offer 'Fast Gas' delivery! Most UK orders are processed and shipped within 24 hours. We provide tracked shipping so you can monitor your cylinders from our warehouse to your kitchen.",
    },
    {
      id: "faq-3",
      question: "How does the GreatWhip Maxxi 3.3L compare to standard tanks?",
      answer:
        "The GreatWhip Maxxi 3.3L is the giant of the industry. It contains 2000g+ of N2O, equivalent to over 250 standard 8g chargers. It is built for high-output environments like busy coffee shops or catering events where downtime for tank swaps isn't an option.",
    },
    {
      id: "faq-4",
      question: "Do I need a specific nozzle for the 640g Smartwhip Silver?",
      answer:
        "Every Smartwhip Silver cylinder comes with a basic plastic release nozzle. However, for professional use and to prevent 'freezing' of the valve, we recommend using a Pressure Regulator and Hose connected to a metal dispenser.",
    },
    {
      id: "faq-5",
      question: "Is there an age requirement to buy cream chargers in the UK?",
      answer:
        "Yes. In accordance with UK law, you must be 18 years or older to purchase Nitrous Oxide. These products are sold strictly for culinary use. We perform age verification on all orders to ensure compliance with the Psychoactive Substances Act.",
    },
  ];

  const displayFaqs = faqs.length > 0 ? faqs : defaultFaqs;

  // Exact reference blog articles from buyfastgas.uk
  const defaultBlogPosts = [
    {
      id: "blog-1",
      title: 'The Auditory Architecture: Decoding the "Wawa" Phenomenon in the Nitrous Oxide Experience',
      slug: "the-auditory-architecture-decoding-the-wawa-phenomenon-in-the-nitrous-oxide-experience",
      excerpt:
        'The "wawa" sound is a profound auditory distortion commonly experienced during the peak of culinary creation and gas expansion...',
      author: "Edouard Levrand",
      createdAt: new Date("2026-05-18"),
      imageUrl: "/images/fastgas/nitrous-oxide-experience.webp",
    },
    {
      id: "blog-2",
      title: 'The Auditory Architecture: Decoding the Rhythmic "Wawa" of the Nitrous Oxide Experience',
      slug: "the-auditory-architecture-decoding-the-rhythmic-wawa-of-the-nitrous-oxide-experience",
      excerpt:
        'The rhythmic auditory distortion caused by high-pressure gas expansion and acoustic perception in culinary foam science...',
      author: "Edouard Levrand",
      createdAt: new Date("2026-06-22"),
      imageUrl: "/images/fastgas/fastgas-category-nitrous.png",
    },
    {
      id: "blog-3",
      title: "Clouds and Slow Hours: The Art of a Gentle Evening",
      slug: "clouds-and-slow-hours-the-art-of-a-gentle-evening",
      excerpt:
        "A great evening is like a quiet song. It begins with the bright hum of arrival, moves through the spark of conversation, and ends in the warm stillness...",
      author: "Edouard Levrand",
      createdAt: new Date("2026-11-07"),
      imageUrl: "/images/fastgas/fastgas-collection.jpg",
    },
  ];

  const displayPosts = posts.length >= 3 ? posts : defaultBlogPosts;

  const testimonialImages = [
    "/images/fastgas/testimonial-jennifer.jpg",
    "/images/fastgas/testimonial-matteo.jpg",
    "/images/fastgas/testimonial-directeur.jpg",
  ];

  return (
    <div className="flex flex-col">
      {/* =========================================================================
          SECTION 1: HERO (DARK #050a0e / #0e0c0b)
          ========================================================================= */}
      <section className="relative flex min-h-[75vh] sm:min-h-[85vh] flex-col items-center justify-center overflow-hidden bg-[#050a0e] text-white">
        {hero?.imageUrl && (
          <Image
            src={hero.imageUrl}
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover object-center"
          />
        )}
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-b from-[#050a0e]/85 via-[#050a0e]/70 to-[#0e0c0b]"
        />

        <div className="relative z-10 mx-auto flex max-w-5xl flex-col items-center px-4 py-16 text-center sm:py-24 md:py-32">
          <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.25em] text-white/60 sm:text-xs">
            FastGas UK
          </p>
          <h1 className="max-w-4xl font-serif text-3xl font-bold leading-[1.15] text-white sm:text-5xl md:text-6xl lg:text-7xl">
            {hero?.title ?? "FastGas Nitrous Oxide: Premium CreamChargers for Sale"}
          </h1>
          <p className="mt-5 max-w-2xl text-sm leading-relaxed text-white/80 sm:text-lg">
            {hero?.subtitle ??
              "Order high-purity FastGas 670g, 2000g, and Smartwhip cylinders with guaranteed 48-hour delivery across the UK, Ireland, and Europe."}
          </p>

          <div className="mt-8 flex w-full max-w-xs flex-col gap-3 min-[420px]:max-w-none min-[420px]:flex-row min-[420px]:justify-center">
            <ButtonLink
              href={hero?.linkUrl ?? "/products"}
              size="lg"
              className="bg-white px-7 text-[#0e0c0b] hover:bg-white/90 font-medium"
            >
              {hero?.linkLabel ?? "Shop Retail"} →
            </ButtonLink>
            <ButtonLink
              href="/wholesale"
              size="lg"
              className="border border-white/40 bg-transparent px-7 text-white hover:bg-white/10 font-medium"
            >
              Wholesale Orders
            </ButtonLink>
          </div>

          <ul className="mt-12 flex flex-wrap items-center justify-center gap-4 text-xs font-semibold uppercase tracking-[0.15em] text-white/70 sm:gap-6 sm:text-sm">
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

      {/* =========================================================================
          SECTION 2: INTRO STATEMENT & EXPLORE COLLECTIONS (WHITE)
          ========================================================================= */}
      <section className="bg-white text-[#111] overflow-hidden">
        {/* Intro paragraph */}
        <div className="mx-auto max-w-4xl px-4 py-12 sm:py-20 text-center">
          <p className="text-sm leading-relaxed text-[#555] sm:text-base sm:leading-loose text-justify md:text-center">
            <strong>FastGas</strong> is the gold standard for precision-engineered nitrous oxide, and at{" "}
            <strong>buyfastgas.uk</strong>, we make it simpler than ever to access professional-grade cylinders.
            Whether you are a B2C culinary enthusiast or a B2B hospitality partner, our platform offers the most
            popular brands including <strong>Smartwhip</strong>, <strong>Cream Deluxe</strong>, and{" "}
            <strong>FastGas</strong> at unbeatable market prices. We specialize in high-purity N2O solutions that
            guarantee consistent results, backed by a logistical infrastructure that ensures 48h shipping as
            standard, with same-day priority options for urgent requirements.
          </p>
        </div>

        {/* Explore Collections */}
        <div className="mx-auto max-w-7xl px-4 pb-14 sm:pb-20 border-t border-gray-100 pt-10 sm:pt-14">
          <SectionHead
            kicker="Browse by specialized category"
            title="Explore Collections"
            href="/categories"
            linkLabel="View All"
            dark={false}
          />
          <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-5">
            {categories.map((c) => (
              <Link
                key={c.id}
                href={`/products?category=${c.slug}`}
                className="group flex flex-col overflow-hidden rounded-xl border border-gray-200/80 bg-white p-3 shadow-sm transition hover:border-[#493ba6]/40 hover:shadow-md"
              >
                <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-gray-50">
                  {c.imageUrl && (
                    <Image
                      src={c.imageUrl}
                      alt={c.name}
                      fill
                      sizes="(min-width: 1024px) 220px, (min-width: 640px) 33vw, 50vw"
                      className="object-contain p-2 transition-transform duration-500 group-hover:scale-105"
                    />
                  )}
                </div>
                <div className="mt-3 flex flex-1 flex-col justify-between">
                  <div>
                    <h3 className="font-serif text-base font-semibold text-[#111] group-hover:text-[#493ba6] sm:text-lg">
                      {c.name}
                    </h3>
                    <p className="mt-0.5 line-clamp-1 text-xs text-gray-500">{c._count.products} products</p>
                  </div>
                  <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-[#493ba6]">
                    View Products{" "}
                    <ArrowRight className="size-3 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 3: OUR RANGES (01-05 CATEGORY ROWS) (DARK #0e0c0b)
          ========================================================================= */}
      <section aria-labelledby="ranges" className="bg-[#0e0c0b] text-white py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4">
          <SectionHead
            kicker="Our ranges"
            title="Shop by category"
            href="/products"
            linkLabel="All products"
            id="ranges"
            dark={true}
          />
          <div className="mt-8 divide-y divide-[#201d1b]">
            {categories.map((c, i) => (
              <div
                key={c.id}
                className="grid gap-4 py-8 sm:gap-5 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-8 lg:py-10"
              >
                {/* Left Category Card */}
                <Link
                  href={`/products?category=${c.slug}`}
                  className="group relative flex min-h-[220px] flex-col justify-end overflow-hidden rounded-xl border border-white/10 bg-black p-5 sm:min-h-[260px] lg:min-h-[360px]"
                >
                  {c.imageUrl && (
                    <Image
                      src={c.imageUrl}
                      alt=""
                      fill
                      sizes="(min-width: 1024px) 240px, 100vw"
                      className="object-cover opacity-60 transition duration-700 group-hover:scale-105"
                    />
                  )}
                  <span
                    aria-hidden
                    className="absolute inset-0 bg-gradient-to-t from-black via-black/80 to-transparent"
                  />
                  <span
                    aria-hidden
                    className="absolute left-5 top-4 font-serif text-5xl font-bold text-white/20 sm:text-6xl"
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="relative">
                    <span className="mb-2 block size-2 rounded-full bg-[#7dc47d]" aria-hidden />
                    <span className="block font-serif text-xl font-semibold leading-tight text-white sm:text-2xl">
                      {c.name}
                    </span>
                    {c.description && (
                      <span className="mt-2 line-clamp-3 block text-xs leading-relaxed text-white/70 sm:text-sm">
                        {c.description}
                      </span>
                    )}
                    <span className="mt-4 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.15em] text-[#7dc47d]">
                      VOIR TOUT{" "}
                      <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" aria-hidden />
                    </span>
                  </span>
                </Link>

                {/* Right Product Carousel */}
                <Carousel label={`${c.name} products`} dark={true}>
                  {c.products.map((p) => (
                    <ProductTile key={p.id} product={p} currency={settings.currency} />
                  ))}
                </Carousel>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 4: BUILT FOR CUSTOMERS & MODERN GASTRONOMY & BESTSELLERS & HOW TO ORDER (WHITE)
          ========================================================================= */}
      <section className="bg-white text-[#111]">
        {/* Why Choose Us / Built for Customers & Retailers */}
        <div className="mx-auto max-w-7xl px-4 pt-16 sm:pt-24 pb-12">
          <div className="mx-auto max-w-2xl text-center">
            <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-[#493ba6] mb-3">
              Why Choose Us
            </h4>
            <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl text-[#111] tracking-tight">
              Built for Customers &amp; Retailers
            </h2>
          </div>
          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 max-w-5xl mx-auto">
            <div className="flex flex-col items-center text-center p-6 rounded-xl border border-gray-100 bg-[#fafafa] hover:bg-gray-100/70 transition-colors duration-300 shadow-sm">
              <div className="w-14 h-14 rounded-full bg-white shadow-sm border border-gray-200/60 flex items-center justify-center mb-5 text-[#111]">
                <Zap className="size-7 text-[#493ba6]" />
              </div>
              <h3 className="text-lg font-medium mb-2 text-[#111]">Lightning Fast Speed</h3>
              <p className="text-sm leading-relaxed text-gray-600">
                Orders processed within 24 hours. Priority shipping for wholesale partners.
              </p>
            </div>

            <div className="flex flex-col items-center text-center p-6 rounded-xl border border-gray-100 bg-[#fafafa] hover:bg-gray-100/70 transition-colors duration-300 shadow-sm">
              <div className="w-14 h-14 rounded-full bg-white shadow-sm border border-gray-200/60 flex items-center justify-center mb-5 text-[#111]">
                <ShieldCheck className="size-7 text-[#493ba6]" />
              </div>
              <h3 className="text-lg font-medium mb-2 text-[#111]">Authenticity Guaranteed</h3>
              <p className="text-sm leading-relaxed text-gray-600">
                Sourced directly from manufacturers. 100% genuine products, every time.
              </p>
            </div>

            <div className="flex flex-col items-center text-center p-6 rounded-xl border border-gray-100 bg-[#fafafa] hover:bg-gray-100/70 transition-colors duration-300 shadow-sm">
              <div className="w-14 h-14 rounded-full bg-white shadow-sm border border-gray-200/60 flex items-center justify-center mb-5 text-[#111]">
                <Bitcoin className="size-7 text-orange-500" />
              </div>
              <h3 className="text-lg font-medium mb-2 text-[#111]">Crypto Discounts</h3>
              <p className="text-sm leading-relaxed text-gray-600">
                Save up to 5% instantly on all orders paid with Bitcoin, Ethereum or USDT.
              </p>
            </div>
          </div>
        </div>

        {/* FastGas Nitrous Oxide Solutions for Modern Gastronomy */}
        <div className="mx-auto max-w-4xl px-4 py-12 sm:py-16 text-center border-t border-gray-100">
          <h2 className="font-serif text-2xl sm:text-4xl md:text-5xl text-[#111] leading-tight mb-8">
            FastGas Nitrous Oxide Solutions for Modern Gastronomy
          </h2>
          <div className="space-y-6 text-sm sm:text-base leading-relaxed text-gray-700 text-justify md:text-center">
            <p>
              When you choose to <strong>order FastGas</strong>, you are investing in a product designed for
              efficiency. Traditional 8g bulbs are a thing of the past; our range of <strong>FastGas 640g</strong>,{" "}
              <strong>670g</strong>, and the massive <strong>2000g (2kg) FastGas cylinders</strong> allow for a
              seamless workflow in high-pressure environments. These larger formats reduce wastage by up to 20%
              and are fully compatible with standard pressure regulators, ensuring you have total control over
              your culinary creations.
            </p>

            <div className="pt-2 text-center">
              <h3 className="font-serif text-xl sm:text-2xl font-semibold text-[#111] mb-2">
                The Best Prices on the Market for Top-Tier Brands
              </h3>
              <p className="text-gray-600">
                We don&apos;t just sell gas; we provide a curated selection of the industry&apos;s most reliable names.
              </p>
            </div>

            <ul className="mx-auto max-w-xl space-y-2 text-left text-sm sm:text-base text-gray-700 bg-gray-50 p-6 rounded-xl border border-gray-200/70">
              <li className="flex items-start gap-2">
                <span className="text-[#493ba6] font-bold">•</span>
                <span>
                  <strong>FastGas:</strong> Known for its iconic blue cylinders and high-purity food-grade N2O.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-[#493ba6] font-bold">•</span>
                <span>
                  <strong>Smartwhip:</strong> The pioneer of the large-format cylinder, offering unrivaled pressure
                  consistency.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-[#493ba6] font-bold">•</span>
                <span>
                  <strong>Cream Deluxe:</strong> A premium alternative favored by high-end cocktail bars and dessert
                  parlors.
                </span>
              </li>
            </ul>

            <div className="pt-2 text-center">
              <h3 className="font-serif text-xl sm:text-2xl font-semibold text-[#111] mb-2">
                Reliable 48h Shipping to UK and Ireland
              </h3>
              <p className="text-gray-600">
                Logistics is the backbone of our service. We understand that &quot;out of stock&quot; means &quot;out of
                business&quot; for our professional clients. That is why we maintain a massive inventory of FastGas for
                sale in our UK-based warehouses. We guarantee 48-hour delivery to London, Manchester, Dublin, and
                beyond. For those requiring immediate replenishment, our same-day priority delivery service ensures
                your order is prioritized in the dispatch queue.
              </p>
            </div>

            <div className="pt-2 text-center">
              <h3 className="font-serif text-xl sm:text-2xl font-semibold text-[#111] mb-2">
                B2B Wholesale and International Reach
              </h3>
              <p className="text-gray-600">
                While we are a favorite for UK home chefs, our wholesale FastGas capabilities extend globally. We supply
                pallets and crates to distributors in Ireland and internationally, managing all compliance and customs
                documentation to ensure a seamless cross-border supply chain.
              </p>
            </div>
          </div>
        </div>

        {/* Bestsellers Section (White / Light Background with Carousel dark={false}) */}
        {featured.length > 0 && (
          <div className="bg-[#fbfbfb] border-y border-gray-200/60 py-12 sm:py-20">
            <div className="mx-auto max-w-7xl px-4">
              <SectionHead
                kicker="Featured Selection"
                title="Bestsellers"
                href="/products"
                linkLabel="View all"
                dark={false}
              />
              <Carousel label="Bestsellers" className="mt-8" dark={false}>
                {featured.map((p) => (
                  <ProductTile key={p.id} product={p} currency={settings.currency} showFullButton />
                ))}
              </Carousel>
            </div>
          </div>
        )}

        {/* How to Order (4 responsive steps) */}
        <div className="mx-auto max-w-7xl px-4 py-16 sm:py-24">
          <div className="text-center mb-14">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#493ba6] mb-3">
              Simple Process
            </p>
            <h2 className="font-serif text-3xl sm:text-5xl text-[#111] tracking-tight">
              How to Order
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            {[
              {
                num: "01",
                icon: Search,
                title: "Browse & Select",
                text: "Browse the product catalog and available variants.",
              },
              {
                num: "02",
                icon: Send,
                title: "Submit Request",
                text: "Submit a manual order request via our wholesale form.",
              },
              {
                num: "03",
                icon: MailOpen,
                title: "Receive Invoice",
                text: "Receive precise payment details from our team via email.",
              },
              {
                num: "04",
                icon: PackageCheck,
                title: "Order Processed",
                text: "Order is confirmed and processed manually for shipping.",
              },
            ].map(({ num, icon: Icon, title, text }) => (
              <div key={num} className="group relative flex flex-col items-start p-6 rounded-xl border border-gray-200/80 bg-white shadow-sm hover:border-[#493ba6]/40 transition-colors">
                <div className="relative mb-5 flex size-16 items-center justify-center rounded-full border-2 border-gray-200 bg-white group-hover:border-[#493ba6] transition-colors shadow-sm">
                  <Icon className="size-7 text-[#111] group-hover:text-[#493ba6] transition-colors" />
                </div>
                <span className="absolute right-6 top-5 font-serif text-5xl font-bold text-gray-200 select-none">
                  {num}
                </span>
                <h3 className="font-serif text-xl font-semibold text-[#111] mb-2">{title}</h3>
                <p className="text-sm leading-relaxed text-gray-600">{text}</p>
              </div>
            ))}
          </div>

          {/* Available Discounts */}
          <div className="mt-16 sm:mt-20">
            <div className="text-center mb-8">
              <h3 className="font-serif text-2xl sm:text-3xl text-[#111]">
                Available Discounts
              </h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-3xl mx-auto">
              <div className="p-6 rounded-xl border border-[#493ba6]/20 bg-[#493ba6]/5 shadow-sm">
                <Bitcoin className="size-8 text-orange-500 mb-4" />
                <h4 className="font-serif text-2xl font-semibold mb-2 text-[#111]">Crypto - 5%</h4>
                <p className="text-sm text-gray-600">
                  Instant discount with BTC, ETH or USDT.
                </p>
              </div>

              <div className="p-6 rounded-xl border border-gray-200 bg-white shadow-sm">
                <CreditCard className="size-8 text-blue-600 mb-4" />
                <h4 className="font-serif text-2xl font-semibold mb-2 text-[#111]">Revolut - 2%</h4>
                <p className="text-sm text-gray-600">
                  Enjoy a 2% discount for Revolut transfers.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 5: STATS & TESTIMONIALS (DARK #090807)
          ========================================================================= */}
      <section className="bg-[#090807] text-white py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4">
          {/* Stats Row */}
          <div className="grid grid-cols-3 gap-2 sm:gap-8 pb-12 sm:pb-20 border-b border-white/10 text-center">
            <div>
              <p className="font-serif text-3xl sm:text-5xl lg:text-6xl font-bold text-white mb-1">5K+</p>
              <p className="text-[10px] sm:text-sm text-white/60 uppercase tracking-widest">Customers</p>
            </div>
            <div>
              <p className="font-serif text-3xl sm:text-5xl lg:text-6xl font-bold text-white mb-1">48H</p>
              <p className="text-[10px] sm:text-sm text-white/60 uppercase tracking-widest">Shipping</p>
            </div>
            <div>
              <p className="font-serif text-3xl sm:text-5xl lg:text-6xl font-bold text-white mb-1">24/7</p>
              <p className="text-[10px] sm:text-sm text-white/60 uppercase tracking-widest">Support</p>
            </div>
          </div>

          {/* Testimonials Header */}
          <div className="text-center mt-12 sm:mt-16 mb-10 sm:mb-14">
            <p className="text-xs uppercase tracking-[0.2em] text-[#a78bfa] mb-3 font-semibold">
              Testimonials
            </p>
            <h2 className="font-serif text-3xl sm:text-5xl tracking-tight text-white">
              Trusted by Thousands
            </h2>
          </div>

          {/* 3 Testimonials */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            {settings.testimonials.slice(0, 3).map((t, i) => (
              <div
                key={t.name + i}
                className="group flex flex-col overflow-hidden rounded-xl border border-white/10 bg-white/[0.03] transition-colors duration-500 hover:border-[#6b5ad4]/40"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-white/10 bg-black">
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
            ))}
          </div>

          {/* 4 Bottom Compliance/Trust Items */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 mt-16 pt-10 border-t border-white/10">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-white/10 rounded-full shrink-0">
                <ShieldAlert className="size-4 sm:size-5 text-[#a78bfa]" />
              </div>
              <div>
                <h4 className="font-serif text-sm sm:text-base mb-0.5 text-white">21+ Only</h4>
                <p className="text-xs text-white/60">Age verification required.</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="p-2 bg-white/10 rounded-full shrink-0">
                <ShieldCheck className="size-4 sm:size-5 text-[#a78bfa]" />
              </div>
              <div>
                <h4 className="font-serif text-sm sm:text-base mb-0.5 text-white">Policy</h4>
                <p className="text-xs text-white/60">Handled according to site policy.</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="p-2 bg-white/10 rounded-full shrink-0">
                <Truck className="size-4 sm:size-5 text-[#a78bfa]" />
              </div>
              <div>
                <h4 className="font-serif text-sm sm:text-base mb-0.5 text-white">UK Shipping</h4>
                <p className="text-xs text-white/60">Domestic shipping eligible.</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="p-2 bg-white/10 rounded-full shrink-0">
                <Clock className="size-4 sm:size-5 text-[#a78bfa]" />
              </div>
              <div>
                <h4 className="font-serif text-sm sm:text-base mb-0.5 text-white">24/7 Support</h4>
                <p className="text-xs text-white/60">Available for orders.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 6: FAQ & DISTRIBUTION HUB & LATEST INSIGHTS (WHITE)
          ========================================================================= */}
      <section className="bg-white text-[#111]">
        {/* FAQ Accordion */}
        <div id="faq" className="mx-auto max-w-3xl px-4 py-16 sm:py-24">
          <div className="text-center mb-10">
            <p className="text-xs uppercase tracking-[0.2em] text-[#493ba6] mb-3 font-semibold">
              Frequently Asked Questions
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#111]">
              Everything You Need to Know
            </h2>
          </div>

          <div className="space-y-4">
            {displayFaqs.map((f) => (
              <details
                key={f.id}
                className="group rounded-xl border border-gray-200/80 bg-white p-5 shadow-sm transition hover:border-[#493ba6]/40"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium text-base text-[#111] [&::-webkit-details-marker]:hidden">
                  <span>{f.question}</span>
                  <ChevronDown className="size-5 shrink-0 text-[#493ba6] transition-transform group-open:rotate-180" />
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-gray-600 border-t border-gray-100 pt-3">
                  {f.answer}
                </p>
              </details>
            ))}
          </div>

          <div className="mt-8 text-center">
            <Link
              href="/faq"
              className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#493ba6] hover:underline"
            >
              View all FAQs →
            </Link>
          </div>
        </div>

        {/* Internal Network & Distribution Hub */}
        <div className="border-y border-neutral-200 bg-neutral-50 py-10 px-4 sm:px-8">
          <div className="mx-auto max-w-7xl">
            <div className="flex items-center gap-2 mb-6 border-b border-neutral-200 pb-2">
              <MapPin className="size-4 text-neutral-400" />
              <h3 className="text-[11px] uppercase tracking-[0.2em] font-bold text-neutral-500">
                Internal Network &amp; Distribution Hub
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8">
              {/* Column 1: Categories */}
              <div className="flex flex-col gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 mb-1">
                  Categories
                </span>
                <Link href="/products?category=fastgas" className="text-xs text-neutral-600 hover:text-[#493ba6] transition truncate">
                  FastGas in London
                </Link>
                <Link href="/products?category=smartwhips" className="text-xs text-neutral-600 hover:text-[#493ba6] transition truncate">
                  Smartwhips in Birmingham
                </Link>
                <Link href="/products?category=cream-chargers" className="text-xs text-neutral-600 hover:text-[#493ba6] transition truncate">
                  Cream Chargers in Manchester
                </Link>
                <Link href="/products?category=cream-deluxe" className="text-xs text-neutral-600 hover:text-[#493ba6] transition truncate">
                  Cream Deluxe in Liverpool
                </Link>
                <Link href="/products?category=nitrous-oxide" className="text-xs text-neutral-600 hover:text-[#493ba6] transition truncate">
                  Nitrous Oxide in Leeds
                </Link>
              </div>

              {/* Column 2: Local Delivery */}
              <div className="flex flex-col gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 mb-1">
                  Local Delivery
                </span>
                <Link href="/products" className="text-xs text-neutral-600 hover:text-[#493ba6] transition truncate">
                  Nitrous Oxide Pallets in Leeds
                </Link>
                <Link href="/products" className="text-xs text-neutral-600 hover:text-[#493ba6] transition truncate">
                  FastGas 2000g Cylinders in Glasgow
                </Link>
                <Link href="/products" className="text-xs text-neutral-600 hover:text-[#493ba6] transition truncate">
                  Nitrous Oxide 2kg Bulk in Newcastle
                </Link>
                <Link href="/products" className="text-xs text-neutral-600 hover:text-[#493ba6] transition truncate">
                  CDL Nitrous Oxide in Nottingham
                </Link>
                <Link href="/products" className="text-xs text-neutral-600 hover:text-[#493ba6] transition truncate">
                  FastGas Nitrous Oxide in Bristol
                </Link>
              </div>

              {/* Column 3 & 4: Expert Guides */}
              <div className="flex flex-col gap-2 md:col-span-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 mb-1">
                  Expert Guides
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2">
                  <Link href="/products" className="text-xs font-medium text-neutral-700 hover:text-[#493ba6] transition truncate">
                    • Nitrous Oxide 2kg (2000g) Bulk &amp; Wholesale Pallets
                  </Link>
                  <Link href="/wholesale" className="text-xs font-medium text-neutral-700 hover:text-[#493ba6] transition truncate">
                    • Nitrous Oxide Bulk &amp; Wholesale Supply
                  </Link>
                  <Link href="/products" className="text-xs font-medium text-neutral-700 hover:text-[#493ba6] transition truncate">
                    • Nitrous Oxide Canisters
                  </Link>
                  <Link href="/products" className="text-xs font-medium text-neutral-700 hover:text-[#493ba6] transition truncate">
                    • Nitrous Oxide Cream Charger
                  </Link>
                  <Link href="/wholesale" className="text-xs font-medium text-neutral-700 hover:text-[#493ba6] transition truncate">
                    • Nitrous Oxide Pallet
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Latest Industry Insights (Blog Articles) */}
        <div className="mx-auto max-w-7xl px-4 py-16 sm:py-24">
          <SectionHead
            kicker="More to explore"
            title="Latest Industry Insights"
            href="/blog"
            linkLabel="Explore all articles"
            dark={false}
          />
          <p className="mt-1 text-sm text-gray-500">
            Stay ahead with expert guides on culinary trends.
          </p>

          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayPosts.map((p, i) => (
              <Link
                key={p.id}
                href={`/blog/${p.slug}`}
                className="group flex flex-col overflow-hidden rounded-xl border border-gray-200/80 bg-white shadow-sm transition hover:border-[#493ba6]/40 hover:shadow-md"
              >
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-gray-100">
                  <Image
                    src={("imageUrl" in p && p.imageUrl) || defaultBlogPosts[i % 3].imageUrl}
                    alt={p.title}
                    fill
                    sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                    className="object-cover transition duration-500 group-hover:scale-105"
                  />
                  <div className="absolute left-3 top-3 rounded-full bg-black/60 px-2.5 py-0.5 text-[10px] font-semibold text-white backdrop-blur-sm">
                    {formatDate(p.createdAt)}
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <h3 className="font-serif text-lg font-semibold leading-snug text-[#111] group-hover:text-[#493ba6] transition">
                    {p.title}
                  </h3>
                  {p.excerpt && (
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-gray-600">
                      {p.excerpt}
                    </p>
                  )}
                  <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-xs font-semibold uppercase tracking-wider text-[#493ba6]">
                    Read article <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Legal Compliance Notice */}
        <div className="mx-auto max-w-3xl px-4 pb-16">
          <ComplianceNotice />
        </div>
      </section>
    </div>
  );
}
