/**
 * Idempotent seed: inserts starter catalogue/content only when records don't already exist.
 * It never updates or deletes existing rows, so it is safe to re-run against a live database.
 *
 *   npm run db:seed
 *   ADMIN_EMAIL=you@example.com ADMIN_PASSWORD='...' npm run db:seed
 */
import { PrismaClient, type Prisma } from "@prisma/client";
import bcrypt from "bcryptjs";
import { randomBytes } from "node:crypto";

const db = new PrismaClient();
const fgImg = (f: string) => `/images/fastgas/${f}`;

const categories = [
  { slug: "fastgas", name: "FastGas", description: "Authentic FastGas 670g & 2000g Food-Grade L942 Cream Charger Tanks, Wholesale Cases & Full Pallets.", imageUrl: fgImg("fastgas-670g-cylinder.jpg"), sortOrder: 1 },
  { slug: "smartwhips", name: "Smartwhips", description: "Authentically Food-Grade N942 Nitrous Oxide Tanks from FastGas, SmartWhip & Creamy.", imageUrl: fgImg("smartwhip-640g-cylinder.jpg"), sortOrder: 2 },
  { slug: "cream-chargers", name: "Cream Chargers", description: "Professional 8g food-grade N2O cream chargers in retail boxes and trade cartons.", imageUrl: fgImg("mosa-box24.png"), sortOrder: 3 },
  { slug: "cream-deluxe", name: "Cream Deluxe", description: "Authentic 666g & 2000g Food-Grade L942 Cream Charger Tanks, Wholesale Cases & Full Pallets.", imageUrl: fgImg("cream-deluxe-666g-cylinder.jpg"), sortOrder: 4 },
  { slug: "nitrous-oxide", name: "Nitrous Oxide", description: "Authentically Food-Grade N942 Nitrous Oxide Tanks from FastGas, SmartWhip & Creamy.", imageUrl: fgImg("nitrous-oxide-bulk-wholesale.png"), sortOrder: 5 },
];

const brands = [
  { slug: "fastgas", name: "FastGas" },
  { slug: "smartwhip", name: "SmartWhip" },
  { slug: "cream-deluxe", name: "Cream Deluxe" },
  { slug: "mosa", name: "Mosa" },
  { slug: "goldwhip", name: "GoldWhip" },
  { slug: "exotic-whip", name: "Exotic Whip" },
];

type SeedProduct = {
  sku: string;
  slug: string;
  name: string;
  category: string;
  brand: string;
  short: string;
  description: string;
  price: number;
  salePrice?: number;
  wholesalePrice?: number;
  wholesaleMinQty?: number;
  wholesaleAvailable?: boolean;
  stock: number;
  featured?: boolean;
  bestseller?: boolean;
  isNew?: boolean;
  ageRestricted?: boolean;
  soldCount?: number;
  images: string[];
  specs: [string, string][];
  variants?: { name: string; sku: string; price: number; salePrice?: number; stock: number }[];
};

const N2O_SPECS: [string, string][] = [
  ["Gas", "Nitrous oxide (N2O), food additive E942"],
  ["Purity", "99.9% culinary grade"],
  ["Intended use", "Whipped cream, mousses, espumas, cold infusions"],
  ["Age restriction", "18+ only — ID may be requested"],
];

const products: SeedProduct[] = [
  // ── FastGas Cylinders ─────────────────────────────────────────────────────
  {
    sku: "FG-670G", slug: "fastgas-original-nitrous-oxide-cylinder", name: "FastGas Original 670g Nitrous Oxide Cylinder",
    category: "fastgas", brand: "fastgas",
    short: "High-purity FastGas 670g food-grade N2O cylinder for cream whippers and culinary infusions.",
    description: "The FastGas Original 670g cylinder delivers consistent food-grade nitrous oxide (E942) for professional cream whippers, espumas and culinary infusions.\n\n## Why FastGas?\nDirectly sourced from the manufacturer, every cylinder is pressure-tested and certified for culinary use.\n\n## Usage\nConnect via a compatible regulator to your cream whipper. Never inhale. Store upright below 50°C.",
    price: 11095, salePrice: 10999, stock: 450, featured: true, bestseller: true, soldCount: 892,
    images: [fgImg("fastgas-670g-cylinder.jpg"), fgImg("fastgas-670g.jpg")],
    specs: [...N2O_SPECS, ["Net weight", "670g N2O"], ["Volume", "approx. 500L gas"]],
  },
  {
    sku: "FG-2000G", slug: "fastgas-original-2000g-nitrous-oxide-cream-charger-cylinder", name: "FastGas Original 2000g Nitrous Oxide Cream Charger Cylinder",
    category: "fastgas", brand: "fastgas",
    short: "High-capacity 2000g FastGas N2O cylinder — perfect for high-volume professional kitchens.",
    description: "The FastGas Original 2000g is the go-to cylinder for professional kitchens that go through hundreds of chargers a week.\n\n## Specification\n- 2000g of food-grade N2O (E942)\n- Aluminium cylinder\n- Compatible with all standard regulators",
    price: 10099, salePrice: 9995, stock: 300, featured: true, bestseller: true, soldCount: 654,
    images: [fgImg("fastgas-original-2000g.png")],
    specs: [...N2O_SPECS, ["Net weight", "2000g N2O"], ["Cylinder", "Aluminium"]],
  },
  {
    sku: "FG-PALLET-670G", slug: "fastgas-670g-full-pallet-75-cases-450-cylinders", name: "FastGas 670g Full Pallet (75 Cases / 450 Cylinders)",
    category: "fastgas", brand: "fastgas",
    short: "Full Euro pallet of FastGas 670g cylinders — 75 cases / 450 cylinders. UK & Europe.",
    description: "Full Euro pallet supply of FastGas 670g cylinders for UK and European trade partners.\n\n- 75 cases per pallet\n- 450 cylinders total\n- Priority wholesale pricing\n- Delivery by pallet network with tail-lift service",
    price: 314500, wholesalePrice: 299500, wholesaleMinQty: 1, wholesaleAvailable: true, stock: 12, featured: true, soldCount: 48,
    images: [fgImg("fastgas-pallet-75cases.jpg"), fgImg("nitrous-oxide-pallets.png")],
    specs: [...N2O_SPECS, ["Contents", "75 cases / 450 x 670g cylinders"], ["Delivery", "Pallet network, tail-lift required"]],
  },
  // ── SmartWhip Cylinders ───────────────────────────────────────────────────
  {
    sku: "SW-640G", slug: "smartwhip-640g-nitrous-oxide-cream-charger-cylinder", name: "Smartwhip 640g Nitrous Oxide Cream Charger Cylinder",
    category: "smartwhips", brand: "smartwhip",
    short: "Smartwhip 640g food-grade N2O cylinder — compact, reliable, compatible with all major whippers.",
    description: "The Smartwhip 640g is the compact powerhouse of the N2O cylinder range. Designed for portability without sacrificing capacity.\n\n- 640g food-grade N2O\n- Universal valve thread\n- Works with all Smartwhip-compatible cream whippers",
    price: 11099, salePrice: 10999, stock: 380, featured: true, bestseller: true, soldCount: 710,
    images: [fgImg("smartwhip-640g.webp"), fgImg("smartwhip-640g-cylinder.jpg")],
    specs: [...N2O_SPECS, ["Net weight", "640g N2O"], ["Valve", "Universal thread"]],
  },
  {
    sku: "SW-640G-CASE6", slug: "smartwhip-640g-cream-chargers-pack-of-6", name: "Smartwhip 640g Nitrous Oxide Cylinders - Case of 6",
    category: "smartwhips", brand: "smartwhip",
    short: "Case of 6 Smartwhip 640g N2O cylinders. Best value for regular professional use.",
    description: "Six Smartwhip 640g food-grade N2O cylinders in a protective case. Ideal for cafes, restaurants and culinary professionals.\n\n- 6 x 640g cylinders\n- Protective carry case\n- Best value per cylinder",
    price: 5500, wholesalePrice: 4800, wholesaleMinQty: 2, wholesaleAvailable: true, stock: 200, bestseller: true, soldCount: 445,
    images: [fgImg("smartwhip-640g-case6.png")],
    specs: [...N2O_SPECS, ["Contents", "6 x 640g cylinders"], ["Packing", "Protective carry case"]],
  },
  {
    sku: "SW-640G-PALLET", slug: "smartwhip-640g-full-pallet-75-cases-450-cylinders", name: "Smartwhip 640g Full Pallet (75 Cases / 450 Cylinders) UK & Europe",
    category: "smartwhips", brand: "smartwhip",
    short: "Full Euro pallet of Smartwhip 640g N2O cylinders. 75 cases / 450 cylinders. UK & European trade.",
    description: "Full pallet supply of Smartwhip 640g cylinders for wholesale and distribution. UK and European trade partners.\n\n- 75 cases / 450 cylinders\n- Pallet delivery included\n- Priority trade pricing",
    price: 314500, wholesalePrice: 299500, wholesaleMinQty: 1, wholesaleAvailable: true, stock: 10, soldCount: 32,
    images: [fgImg("smartwhip-640g-pallet.webp"), fgImg("nitrous-oxide-bulk-wholesale.png")],
    specs: [...N2O_SPECS, ["Contents", "75 cases / 450 x 640g cylinders"], ["Delivery", "Pallet network"]],
  },
  // ── Cream Deluxe ──────────────────────────────────────────────────────────
  {
    sku: "CDL-666G", slug: "cream-deluxe-gold-666g-cream-charger", name: "Cream Deluxe Gold 666g Nitrous Oxide Cylinder",
    category: "cream-deluxe", brand: "cream-deluxe",
    short: "Cream Deluxe Gold 666g food-grade N2O cylinder — premium ultra-lightweight aluminium design.",
    description: "Upgrade to the ultra-lightweight aluminium Cream Deluxe Gold 666g. A favourite for professionals who demand reliability and style.\n\n- 666g food-grade N2O (E942)\n- Premium aluminium design\n- Compatible with all major cream whippers",
    price: 11099, salePrice: 10999, stock: 320, featured: true, bestseller: true, soldCount: 580,
    images: [fgImg("cream-deluxe-666g.png"), fgImg("cream-deluxe-666g-cylinder.jpg")],
    specs: [...N2O_SPECS, ["Net weight", "666g N2O"], ["Cylinder", "Aluminium, premium finish"]],
  },
  {
    sku: "CDL-2000G", slug: "cream-deluxe-special-edition-gold-maxxi-2000g-cream-charger", name: "Cream Deluxe Special Edition Gold Maxxi 2000g Cream Charger",
    category: "cream-deluxe", brand: "cream-deluxe",
    short: "A limited, high-capacity catering classic. Experience the Cream Deluxe Gold Maxxi Special Edition.",
    description: "A limited high-capacity Special Edition Gold Maxxi 2000g cylinder. The ultimate in culinary N2O for professional kitchens and high-volume catering operations.\n\n- 2000g food-grade N2O\n- Special Edition Gold design\n- Limited availability",
    price: 10095, salePrice: 9999, stock: 180, featured: true, bestseller: true, soldCount: 420,
    images: [fgImg("cream-deluxe-special-2000g.png"), fgImg("cream-deluxe-special.png")],
    specs: [...N2O_SPECS, ["Net weight", "2000g N2O"], ["Edition", "Special Edition Gold Maxxi"]],
  },
  {
    sku: "CDL-PALLET-666G", slug: "cream-deluxe-sixth-wave-cdl-666g-full-pallet-75-cases-450-cylinders", name: "Cream Deluxe Sixth Wave (CDL) 666g Full Pallet (75 Cases / 450 Cylinders)",
    category: "cream-deluxe", brand: "cream-deluxe",
    short: "Full pallet of Cream Deluxe Sixth Wave CDL 666g. 75 Cases / 450 cylinders, UK & European supply.",
    description: "Full Euro pallet of Cream Deluxe Sixth Wave 666g cylinders for wholesale distribution across UK and Europe.\n\n- 75 cases / 450 cylinders per pallet\n- CDL Sixth Wave design\n- Priority wholesale pricing",
    price: 265000, wholesalePrice: 249500, wholesaleMinQty: 1, wholesaleAvailable: true, stock: 8, soldCount: 24,
    images: [fgImg("cream-deluxe-666g.png"), fgImg("nitrous-oxide-pallets.png")],
    specs: [...N2O_SPECS, ["Contents", "75 cases / 450 x 666g cylinders"]],
  },
  // ── Mosa Cream Chargers ───────────────────────────────────────────────────
  {
    sku: "MOSA-BOX24", slug: "mosa-cream-chargers-box-of-24-food-grade-n2o-cartridges", name: "Mosa Cream Chargers (Box of 24)",
    category: "cream-chargers", brand: "mosa",
    short: "Prepare fresh whipped cream, mousses, espumas and coffee infusions with Mosa 8g N2O chargers.",
    description: "Mosa Cream Chargers are the professional standard for restaurants and cafes worldwide. Each 8g charger is filled with 99.9% food-grade N2O (E942).\n\n## Box of 24\nIdeal for cafes, home bakers and hospitality operations.\n\n## Compatibility\nFits all standard cream whippers with a universal thread.",
    price: 10000, salePrice: 9995, stock: 500, featured: true, bestseller: true, soldCount: 950,
    images: [fgImg("mosa-box24.png"), fgImg("mosa-chargers-box24.jpg")],
    specs: [...N2O_SPECS, ["Contents", "24 x 8g chargers"], ["Material", "Recyclable steel"]],
  },
  {
    sku: "MOSA-600", slug: "mosa-cream-chargers-600-case", name: "Mosa Cream Chargers (600 Case)",
    category: "cream-chargers", brand: "mosa",
    short: "Full case of 600 Mosa 8g N2O cream chargers for trade and professional use.",
    description: "A full trade case of 600 Mosa cream chargers — the choice for hotels, banqueting kitchens and distributors.",
    price: 220000, wholesalePrice: 195000, wholesaleMinQty: 1, wholesaleAvailable: true, stock: 30, soldCount: 65,
    images: [fgImg("mosa-cream-chargers-600case.png")],
    specs: [...N2O_SPECS, ["Contents", "600 x 8g chargers"], ["Material", "Recyclable steel"]],
  },
  // ── GoldWhip ──────────────────────────────────────────────────────────────
  {
    sku: "GW-640G", slug: "goldwhip-640g-cream-charger-cylinders-food-grade-n2o", name: "GoldWhip 640g Cream Charger Cylinders - Food-Grade N2O (E942)",
    category: "nitrous-oxide", brand: "goldwhip",
    short: "GoldWhip 640g food-grade N2O cylinders — premium quality for professional culinary use.",
    description: "GoldWhip 640g cylinders are designed for the culinary professional who demands consistent pressure and flavour-neutral nitrous oxide.\n\n- 640g food-grade N2O (E942)\n- Durable aluminium construction\n- Universal thread compatibility",
    price: 2300, stock: 250, featured: true, soldCount: 320,
    images: [fgImg("goldwhip-640g.jpg")],
    specs: [...N2O_SPECS, ["Net weight", "640g N2O"]],
  },
  // ── Exotic Whip ───────────────────────────────────────────────────────────
  {
    sku: "EW-666G", slug: "exotic-whip-limited-edition-666g-cream-charger", name: "Exotic Whip Limited Edition 666g",
    category: "nitrous-oxide", brand: "exotic-whip",
    short: "Bring a tropical aesthetic to your kitchen with the Exotic Whip Limited Edition 666g.",
    description: "The Exotic Whip Limited Edition 666g is a visually striking, high-performance N2O cylinder. Limited stock — order while available.\n\n- 666g food-grade N2O\n- Limited Edition tropical design\n- Professional-grade quality",
    price: 10099, salePrice: 9999, stock: 150, featured: true, bestseller: true, soldCount: 280,
    images: [fgImg("exotic-whip-666g.png")],
    specs: [...N2O_SPECS, ["Net weight", "666g N2O"], ["Edition", "Limited Edition"]],
  },
  // ── Wholesale Nitrous Oxide Pallets ───────────────────────────────────────
  {
    sku: "NO-PALLET-WHOLESALE", slug: "nitrous-oxide-pallet", name: "Nitrous Oxide Bulk & Wholesale Supply - UK & European Trade Partner",
    category: "nitrous-oxide", brand: "fastgas",
    short: "Wholesale N2O pallet supply for UK & European trade partners. Multiple brands available.",
    description: "Wholesale N2O pallet supply for UK & European trade partners. We supply full pallets of FastGas, SmartWhip, Cream Deluxe and other leading brands.\n\n## What's included\n- 75 Cases / 450 Cylinders per pallet\n- Multiple brands available\n- UK & European delivery\n- Dedicated trade desk support",
    price: 314500, wholesalePrice: 299500, wholesaleMinQty: 1, wholesaleAvailable: true, stock: 20, featured: true, soldCount: 115,
    images: [fgImg("nitrous-oxide-pallets.png"), fgImg("nitrous-oxide-bulk-wholesale.png")],
    specs: [...N2O_SPECS, ["Contents", "75 cases / 450 cylinders"], ["Brands available", "FastGas, Smartwhip, Cream Deluxe"], ["Delivery", "Pallet network, UK & Europe"]],
  },
];

const faqs = [
  ["Ordering", "Do I need to be 18 to order?", "Yes. Every customer must be 18 or over. We record your date of birth at registration, and orders containing age-restricted products are held until our team has verified your age before payment is taken and before anything is dispatched."],
  ["Ordering", "What can these products be used for?", "Our nitrous oxide products are sold strictly for culinary and catering use — whipping cream and making mousses, espumas and infusions. We will cancel orders and close accounts where we have reason to believe products are intended for any other purpose."],
  ["Ordering", "Why was my order placed on hold?", "Orders containing age-restricted items wait in 'Awaiting verification' until we confirm the account holder is over 18. You'll see the status change in your account, and you can pay once it moves to 'Pending payment'."],
  ["Delivery", "How quickly do you deliver?", "Verified orders placed before 2pm on a working day are usually dispatched the same day with tracked delivery. Trade cases and pallets ship separately by pallet network."],
  ["Delivery", "Where do you deliver?", "We only deliver to the countries listed at checkout. Orders to other destinations are blocked automatically."],
  ["Wholesale", "How do I get trade pricing?", "Create an account and submit a wholesale application from the Wholesale page. Once approved, trade prices are applied automatically when you order at least the minimum quantity shown on each product."],
  ["Products", "How many chargers is a 615g cylinder equivalent to?", "Roughly 75 standard 8g chargers. Cylinders must always be used with a pressure regulator connected to a cream whipper."],
  ["Safety", "How should I store chargers and cylinders?", "Store upright in a cool, dry place below 50°C, away from direct sunlight and out of reach of children. Never puncture, heat or modify a charger or cylinder."],
];

const pages: { slug: string; title: string; type?: "PAGE" | "POST"; excerpt?: string; body: string }[] = [
  { slug: "about", title: "About FastGas UK", body: "FastGas UK supplies culinary gas, cream whippers and accessories to professional kitchens, cafés and caterers.\n\n## Our approach\nWe sell only to adults, only for culinary use, and we verify age before any restricted product is dispatched." },
  { slug: "terms", title: "Terms of Service", body: "These terms govern purchases from FastGas UK.\n\n## Eligibility\nYou must be at least 18 years old and purchasing for lawful culinary or catering use.\n\n## Orders\nWe may refuse or cancel any order where we cannot verify age or where we reasonably suspect the products are not intended for culinary use.\n\n## Pricing\nPrices are shown including applicable taxes. Trade prices apply only to approved wholesale accounts.\n\n(Have these terms reviewed by a qualified solicitor before launch.)" },
  { slug: "privacy", title: "Privacy & Data Protection", body: "We collect the information needed to process orders, verify age and meet our legal obligations.\n\n## What we store\nAccount details, date of birth, delivery addresses, order history and a record of age/eligibility checks.\n\n## Payments\nCard payments are processed by our payment provider. We never store card numbers.\n\n(Have this policy reviewed before launch.)" },
  { slug: "refunds", title: "Refund & Return Policy", body: "Unopened, undamaged accessories may be returned within 14 days.\n\n## Gas products\nFor safety reasons, chargers and cylinders cannot be returned once dispatched unless faulty." },
  { slug: "age-policy", title: "Statutory Age Policy (18+)", body: "We do not sell age-restricted products to anyone under 18.\n\n## How we check\n1. Date of birth is recorded when you register — under-18s cannot create an account.\n2. At checkout you confirm you are 18+ and that products are for culinary use.\n3. Orders with restricted products are held until our team verifies your age. Each check is recorded in an audit log.\n4. Couriers may request ID on delivery." },
  { slug: "compliance", title: "Compliance & Responsible Supply", body: "Nitrous oxide is a controlled substance in the UK. It is lawful to supply it for legitimate purposes such as catering, but it is an offence to supply it where the seller knows or is reckless as to whether it will be inhaled.\n\n## What we do\nWe sell only for culinary use, never market products for any other purpose, verify age, restrict delivery destinations and refuse suspicious orders.\n\n## Before trading\nThe operator must confirm the legal requirements for each jurisdiction served." },
  { slug: "shipping", title: "Logistics & Shipping", body: "Verified orders are dispatched with tracked delivery.\n\n## Costs\nStandard delivery is a flat fee, free above the threshold shown in your cart. Trade orders use pallet or courier rates." },
  { slug: "wholesale-moq", title: "Wholesale MOQ Standards", body: "Each trade product shows a minimum order quantity (MOQ). Trade pricing applies automatically when your approved account orders at least the MOQ." },
  { slug: "choosing-a-cream-whipper", type: "POST", title: "Choosing the right cream whipper for your kitchen", excerpt: "0.5L or 1L? Steel or aluminium? A quick guide for cafés and pastry teams.", body: "The right whipper depends on how much cream you go through per service.\n\n## 0.5L\nGood for cafés and smaller batches. One 8g charger per fill.\n\n## 1L\nThe standard for restaurants. Two chargers per fill, or connect a regulated cylinder.\n\n## Cleaning\nDisassemble fully after each service and replace gaskets regularly." },
  { slug: "storing-chargers-safely", type: "POST", title: "Storing chargers and cylinders safely", excerpt: "Simple storage rules that keep your team safe and your gas in good condition.", body: "Keep chargers and cylinders upright, below 50°C and away from direct sunlight.\n\n## Never\nPuncture, heat or modify a charger, or connect a cylinder to anything other than a regulator and whipper." },
];

async function main() {
  // Settings (insert only when missing)
  const settings: Record<string, Prisma.InputJsonValue> = {
    storeName: "FastGas UK",
    currency: "GBP",
    allowedCountries: ["GB", "IE"],
    shippingFlat: 695,
    freeShippingThreshold: 15000,
    wholesaleShippingFlat: 4500,
    requireIdVerification: true,
    minimumAge: 18,
    supportEmail: "",
    supportPhone: "",
    whatsappNumber: "+44 7343 053226",
    bankTransferDetails: "Bank details will be provided by our team once your order is approved.",
    testimonials: [
      {
        name: "Jennifer T.",
        location: "Manchester",
        quote: "\"Absolutely seamless service! I needed a replacement gas canister quickly before a weekend family barbecue, and buyfastgas.uk delivered exactly as promised. The ordering process was incredibly straightforward, and the delivery arrived right on time. It's hard to find such reliable service these days. I will definitely be using them again!\"",
      },
      {
        name: "Matteo R",
        location: "Milano",
        quote: "\"Servizio davvero eccellente e velocissimo! Ero un po' scettico sull'ordinare dal Regno Unito, ma la spedizione è stata rapidissima e senza alcun tipo di problema. Il prodotto è di ottima qualità e il prezzo è super conveniente rispetto a quello che trovo qui a livello locale. Molto consigliato per chi cerca affidabilità e convenienza!\"",
      },
      {
        name: "Directeur Logistique",
        location: "Bruxelles",
        quote: "\"Pour notre entreprise, la régularité et la fiabilité de l'approvisionnement sont cruciales. buyfastgas.uk a parfaitement répondu à nos attentes. La commande en gros a été traitée rapidement, le suivi de livraison était transparent et la facturation impeccable. Un partenaire professionnel avec qui nous allons continuer à travailler pour nos futurs volumes.\"",
      },
    ],
  };
  for (const [key, value] of Object.entries(settings)) {
    await db.siteSetting.upsert({ where: { key }, create: { key, value }, update: { value } });
  }

  for (const c of categories) await db.category.upsert({ where: { slug: c.slug }, create: c, update: {} });
  for (const b of brands) await db.brand.upsert({ where: { slug: b.slug }, create: b, update: {} });
  const catMap = Object.fromEntries((await db.category.findMany()).map((c) => [c.slug, c.id]));
  const brandMap = Object.fromEntries((await db.brand.findMany()).map((b) => [b.slug, b.id]));

  let created = 0;
  for (const p of products) {
    const exists = await db.product.findFirst({ where: { OR: [{ sku: p.sku }, { slug: p.slug }] } });
    if (exists) continue;
    await db.product.create({
      data: {
        sku: p.sku,
        slug: p.slug,
        name: p.name,
        shortDescription: p.short,
        description: p.description,
        categoryId: catMap[p.category],
        brandId: brandMap[p.brand],
        price: p.price,
        salePrice: p.salePrice ?? null,
        wholesalePrice: p.wholesalePrice ?? null,
        wholesaleMinQty: p.wholesaleMinQty ?? 1,
        wholesaleAvailable: p.wholesaleAvailable ?? false,
        stock: p.stock,
        isFeatured: p.featured ?? false,
        isBestseller: p.bestseller ?? false,
        isNew: p.isNew ?? false,
        ageRestricted: p.ageRestricted ?? true,
        soldCount: p.soldCount ?? 0,
        specifications: p.specs.map(([label, value]) => ({ label, value })),
        images: { create: p.images.map((url, i) => ({ url, alt: p.name, sortOrder: i })) },
        variants: p.variants ? { create: p.variants.map((v, i) => ({ ...v, salePrice: v.salePrice ?? null, sortOrder: i })) } : undefined,
      },
    });
    created++;
  }

  if ((await db.faq.count()) === 0) {
    await db.faq.createMany({ data: faqs.map(([category, question, answer], i) => ({ category, question, answer, sortOrder: i })) });
  }
  for (const pg of pages) {
    await db.contentPage.upsert({
      where: { slug: pg.slug },
      create: { slug: pg.slug, title: pg.title, body: pg.body, excerpt: pg.excerpt, type: pg.type ?? "PAGE" },
      update: {},
    });
  }
  if ((await db.banner.count()) === 0) {
    await db.banner.createMany({
      data: [
        { placement: "ANNOUNCEMENT", title: "Pay with Crypto & get -5% discount", linkUrl: "/products", linkLabel: "Shop now", sortOrder: 0 },
        { placement: "ANNOUNCEMENT", title: "Instant transfer with Revolut", linkUrl: "/products", linkLabel: "Order now", sortOrder: 1 },
        { placement: "ANNOUNCEMENT", title: "Free tracked delivery on orders over £150", linkUrl: "/products", linkLabel: "Shop now", sortOrder: 2 },
        { placement: "HERO", title: "FastGas Nitrous Oxide: Premium CreamChargers for Sale", subtitle: "Order high-purity FastGas 670g, 2000g, and Smartwhip cylinders with guaranteed 48-hour delivery across the UK, Ireland, and Europe.", linkUrl: "/products", linkLabel: "Shop Retail", imageUrl: "/images/fastgas/fastgas-hero.png", sortOrder: 0 },
      ],
    });
  }
  if ((await db.discount.count()) === 0) {
    await db.discount.create({ data: { code: "WELCOME10", description: "10% off your first order", type: "PERCENT", value: 10, minSubtotal: 2000 } });
  }

  // Admin account
  const adminEmail = (process.env.ADMIN_EMAIL ?? "admin@sellinggas.local").toLowerCase();
  // Only create an admin when the store has none, so re-seeding never adds a second admin account.
  const existingAdmin = await db.user.findFirst({ where: { OR: [{ email: adminEmail }, { role: "ADMIN" }] } });
  if (!existingAdmin) {
    const password = process.env.ADMIN_PASSWORD ?? randomBytes(9).toString("base64url");
    await db.user.create({
      data: {
        email: adminEmail,
        name: "Store Admin",
        passwordHash: await bcrypt.hash(password, 12),
        role: "ADMIN",
        ageStatus: "VERIFIED",
        ageVerifiedAt: new Date(),
        ageVerificationMethod: "seed:admin",
      },
    });
    console.log(`\nAdmin account created:\n  email:    ${adminEmail}\n  password: ${password}\n  (change it after first login)\n`);
  } else {
    console.log(`An admin account already exists (${existingAdmin.email}) — left unchanged.`);
  }

  console.log(`Seed complete. ${created} new products inserted.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
