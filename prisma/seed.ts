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
const img = (f: string) => `/images/products/${f}.svg`;

const categories = [
  { slug: "cream-chargers", name: "Cream Chargers", description: "8g culinary-grade N2O chargers for cream whippers, in retail boxes and trade cartons.", imageUrl: "/images/categories/cream-chargers.svg", sortOrder: 1 },
  { slug: "cylinders-regulators", name: "Cylinders & Regulators", description: "High-capacity culinary cylinders paired with pressure regulators for professional kitchens.", imageUrl: "/images/categories/cylinders.svg", sortOrder: 2 },
  { slug: "cream-whippers", name: "Cream Whippers", description: "Stainless-steel and aluminium whippers for cream, mousses, espumas and infusions.", imageUrl: "/images/categories/whippers.svg", sortOrder: 3 },
  { slug: "soda-co2", name: "Soda & CO2", description: "CO2 chargers for soda siphons and carbonated drinks.", imageUrl: "/images/categories/soda.svg", sortOrder: 4 },
  { slug: "accessories", name: "Accessories", description: "Decorating nozzles, cleaning kits, hoses and replacement parts.", imageUrl: "/images/categories/accessories.svg", sortOrder: 5 },
  { slug: "trade-packs", name: "Trade Packs", description: "Case and pallet quantities for approved catering and hospitality accounts.", imageUrl: "/images/categories/trade.svg", sortOrder: 6 },
];

const brands = [
  { slug: "sellinggas", name: "sellingGas" },
  { slug: "sellinggas-pro", name: "sellingGas Pro" },
  { slug: "kitchenline", name: "KitchenLine" },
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
  {
    sku: "SG-CH-024", slug: "cream-chargers-8g-box-of-24", name: "Cream Chargers 8g — Box of 24", category: "cream-chargers", brand: "sellinggas",
    short: "Recyclable steel 8g chargers with universal thread, filled with 99.9% culinary-grade N2O (E942).",
    description: "A compact box of 24 recyclable steel cream chargers for standard cream whippers.\n\nEach charger contains 8g of 99.9% pure culinary-grade nitrous oxide (E942) with no added oil, giving clean, neutral-tasting results for whipped cream, mousses and espumas.\n\n## Usage\nUse one charger per 0.5L whipper or two per 1L whipper. Always follow the whipper manufacturer's instructions and store chargers below 50°C.",
    price: 1499, salePrice: 1199, stock: 240, featured: true, bestseller: true, soldCount: 412, images: [img("chargers-24")],
    specs: [...N2O_SPECS, ["Contents", "24 × 8g chargers"], ["Material", "Recyclable steel"]],
  },
  {
    sku: "SG-CH-050", slug: "cream-chargers-8g-box-of-50", name: "Cream Chargers 8g — Box of 50", category: "cream-chargers", brand: "sellinggas",
    short: "Mid-size box of 50 culinary chargers — ideal for cafés and dessert bars.",
    description: "Fifty 8g culinary-grade N2O chargers in a single box, sized for busy cafés, dessert bars and pastry sections.\n\n## Usage\nOne charger per 0.5L whipper. Dispose of empty steel chargers in metal recycling.",
    price: 2799, salePrice: 2399, wholesalePrice: 1899, wholesaleMinQty: 10, wholesaleAvailable: true, stock: 180, featured: true, soldCount: 268, images: [img("chargers-50")],
    specs: [...N2O_SPECS, ["Contents", "50 × 8g chargers"]],
  },
  {
    sku: "SG-CH-100", slug: "pro-cream-chargers-8g-box-of-100", name: "Pro Cream Chargers 8g — Box of 100", category: "cream-chargers", brand: "sellinggas-pro",
    short: "Professional bulk box of 100 chargers with consistent fill weight for high-volume kitchens.",
    description: "Our Pro line is weight-checked for a consistent fill, so every batch of cream comes out the same.\n\n## Who it's for\nHotels, banqueting kitchens and patisseries that go through a whipper's worth of cream every service.",
    price: 4999, wholesalePrice: 3699, wholesaleMinQty: 6, wholesaleAvailable: true, stock: 95, bestseller: true, soldCount: 198, images: [img("chargers-100")],
    specs: [...N2O_SPECS, ["Contents", "100 × 8g chargers"]],
  },
  {
    sku: "SG-CH-600", slug: "trade-carton-600-cream-chargers", name: "Trade Carton — 600 Cream Chargers", category: "trade-packs", brand: "sellinggas-pro",
    short: "Six boxes of 100 chargers in one trade carton. Wholesale pricing available for approved accounts.",
    description: "A trade carton containing six boxes of 100 Pro cream chargers.\n\nApproved wholesale customers see trade pricing automatically when ordering the minimum quantity.",
    price: 26999, wholesalePrice: 19999, wholesaleMinQty: 2, wholesaleAvailable: true, stock: 40, soldCount: 61, images: [img("chargers-600"), img("trade-case")],
    specs: [...N2O_SPECS, ["Contents", "6 × 100 × 8g chargers"], ["Carton weight", "Approx. 21kg"]],
  },
  {
    sku: "SG-CY-615R", slug: "culinary-cylinder-615g-with-regulator", name: "Culinary N2O Cylinder 615g + Pressure Regulator", category: "cylinders-regulators", brand: "sellinggas",
    short: "615g culinary cylinder supplied with a pressure regulator and food-safe hose for filling whippers.",
    description: "A 615g culinary-grade N2O cylinder — the equivalent of roughly 75 standard 8g chargers — supplied with a pressure regulator and food-safe filling hose so it can be connected safely to a cream whipper.\n\n## Safety\nOnly ever dispense through a regulator into a whipper. Never connect a cylinder directly to anything else. Store upright, away from heat.",
    price: 4499, salePrice: 3999, wholesalePrice: 3299, wholesaleMinQty: 6, wholesaleAvailable: true, stock: 70, featured: true, bestseller: true, soldCount: 330, images: [img("cylinder-615-regulator"), img("cylinder-615"), img("regulator")],
    specs: [...N2O_SPECS, ["Net weight", "615g N2O"], ["Includes", "Pressure regulator, filling hose"], ["Valve", "M10 × 1"]],
    variants: [
      { name: "Single cylinder + regulator", sku: "SG-CY-615R-1", price: 4499, salePrice: 3999, stock: 50 },
      { name: "Refill cylinder only", sku: "SG-CY-615R-REFILL", price: 3299, salePrice: 2999, stock: 120 },
    ],
  },
  {
    sku: "SG-CY-2KG", slug: "pro-culinary-cylinder-2kg-with-regulator", name: "Pro Culinary N2O Cylinder 2kg + Regulator", category: "cylinders-regulators", brand: "sellinggas-pro",
    short: "High-capacity 2kg cylinder with regulator for banqueting and production kitchens.",
    description: "Built for production kitchens that would otherwise go through hundreds of chargers a week. Supplied with a heavy-duty pressure regulator.\n\n## Restrictions\nAvailable to approved trade accounts only in quantity; retail orders are limited and held for age verification before dispatch.",
    price: 11999, wholesalePrice: 9499, wholesaleMinQty: 4, wholesaleAvailable: true, stock: 25, isNew: true, soldCount: 44, images: [img("cylinder-2kg")],
    specs: [...N2O_SPECS, ["Net weight", "2kg N2O"], ["Cylinder", "Aluminium, refillable via supplier exchange"]],
  },
  {
    sku: "KL-REG-01", slug: "pressure-regulator-with-hose", name: "Pressure Regulator with Food-Safe Hose", category: "cylinders-regulators", brand: "kitchenline",
    short: "Replacement regulator with gauge and 1.5m food-safe hose for culinary cylinders.",
    description: "Brass-bodied regulator with an easy-read gauge and 1.5m braided food-safe hose. Compatible with M10 culinary cylinders and standard whipper heads.",
    price: 3499, stock: 60, isNew: true, ageRestricted: false, soldCount: 52, images: [img("regulator")],
    specs: [["Thread", "M10 × 1"], ["Gauge", "0–20 bar"], ["Hose", "1.5m braided, food-safe"]],
  },
  {
    sku: "KL-WH-050", slug: "stainless-cream-whipper-0-5l", name: "Stainless Steel Cream Whipper 0.5L", category: "cream-whippers", brand: "kitchenline",
    short: "Dishwasher-safe 0.5L whipper with three decorating nozzles.",
    description: "A robust 18/8 stainless-steel whipper with a silicone gasket and three decorating tips. Ideal for cafés and home bakers making smaller batches.",
    price: 3999, salePrice: 3499, stock: 55, featured: true, ageRestricted: false, soldCount: 140, images: [img("whipper-500"), img("nozzles")],
    specs: [["Capacity", "0.5L"], ["Material", "18/8 stainless steel"], ["Chargers per fill", "1 × 8g"]],
  },
  {
    sku: "KL-WH-100", slug: "stainless-cream-whipper-1l", name: "Stainless Steel Cream Whipper 1L", category: "cream-whippers", brand: "kitchenline",
    short: "Professional 1L whipper for cream, espumas and cold-brew infusions.",
    description: "The workhorse of the pastry section. Full stainless body, all-metal head and three decorating nozzles.",
    price: 5499, salePrice: 4799, stock: 48, featured: true, bestseller: true, ageRestricted: false, soldCount: 205, images: [img("whipper-1000"), img("nozzles")],
    specs: [["Capacity", "1L"], ["Material", "18/8 stainless steel"], ["Chargers per fill", "2 × 8g"]],
    variants: [
      { name: "Brushed steel", sku: "KL-WH-100-STEEL", price: 5499, salePrice: 4799, stock: 30 },
      { name: "Matte black", sku: "KL-WH-100-BLACK", price: 5799, salePrice: 4999, stock: 18 },
    ],
  },
  {
    sku: "KL-WH-100B", slug: "matte-black-cream-whipper-1l", name: "Matte Black Cream Whipper 1L", category: "cream-whippers", brand: "kitchenline",
    short: "Front-of-house 1L whipper in a scratch-resistant matte black finish.",
    description: "Same internals as our steel 1L whipper, finished in a matte black coating for open kitchens and bars.",
    price: 5799, stock: 0, isNew: true, ageRestricted: false, soldCount: 37, images: [img("whipper-1000-black")],
    specs: [["Capacity", "1L"], ["Finish", "Matte black"]],
  },
  {
    sku: "KL-CO2-010", slug: "co2-soda-chargers-box-of-10", name: "CO2 Soda Chargers — Box of 10", category: "soda-co2", brand: "kitchenline",
    short: "8g CO2 chargers for soda siphons and sparkling drinks.",
    description: "Ten 8g food-grade CO2 chargers for soda siphons. Not for use in cream whippers.",
    price: 899, stock: 300, ageRestricted: false, soldCount: 96, images: [img("co2-chargers")],
    specs: [["Gas", "CO2 (E290)"], ["Contents", "10 × 8g"]],
  },
  {
    sku: "KL-NZ-SET", slug: "stainless-decorating-nozzle-set", name: "Stainless Decorating Nozzle Set (4 pcs)", category: "accessories", brand: "kitchenline",
    short: "Four stainless-steel tips — tulip, star, straight and fine star.",
    description: "Replacement and upgrade nozzles that fit all standard whipper heads.",
    price: 1299, salePrice: 999, stock: 150, ageRestricted: false, soldCount: 88, images: [img("nozzles")],
    specs: [["Pieces", "4"], ["Material", "Stainless steel"]],
  },
  {
    sku: "KL-CLEAN", slug: "whipper-cleaning-kit", name: "Whipper Cleaning Brush Kit", category: "accessories", brand: "kitchenline",
    short: "Brushes and spare gaskets to keep whippers hygienic.",
    description: "Two cleaning brushes sized for whipper valves and nozzles, plus three spare silicone gaskets.",
    price: 899, stock: 120, ageRestricted: false, soldCount: 64, images: [img("cleaning-kit")],
    specs: [["Includes", "2 brushes, 3 gaskets"]],
  },
  {
    sku: "SG-TR-CASE", slug: "trade-case-615g-cylinders-6", name: "Trade Case — 6 × 615g Cylinders", category: "trade-packs", brand: "sellinggas",
    short: "Six refill cylinders in a trade case. One regulator per case is recommended.",
    description: "A trade case of six 615g culinary refill cylinders for approved catering accounts. Dispatched only after business and age verification.",
    price: 18999, wholesalePrice: 15999, wholesaleMinQty: 1, wholesaleAvailable: true, stock: 20, soldCount: 22, images: [img("trade-case"), img("cylinder-615")],
    specs: [...N2O_SPECS, ["Contents", "6 × 615g cylinders"]],
  },
  {
    sku: "SG-TR-PALLET", slug: "trade-pallet-cream-chargers", name: "Trade Pallet — Cream Chargers", category: "trade-packs", brand: "sellinggas-pro",
    short: "Full pallet of charger trade cartons for distributors and large caterers. Approved trade accounts only.",
    description: "Pallet quantities are supplied only to approved wholesale accounts after business verification. Delivery is by pallet network and requires a tail-lift or loading bay.",
    price: 399900, wholesalePrice: 329900, wholesaleMinQty: 1, wholesaleAvailable: true, stock: 4, soldCount: 3, images: [img("pallet")],
    specs: [...N2O_SPECS, ["Contents", "40 trade cartons (24,000 chargers)"], ["Delivery", "Pallet network, 2–4 working days"]],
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
  { slug: "about", title: "About sellingGas CM", body: "sellingGas CM supplies culinary gas, cream whippers and accessories to professional kitchens, cafés and caterers.\n\n## Our approach\nWe sell only to adults, only for culinary use, and we verify age before any restricted product is dispatched." },
  { slug: "terms", title: "Terms of Service", body: "These terms govern purchases from sellingGas CM.\n\n## Eligibility\nYou must be at least 18 years old and purchasing for lawful culinary or catering use.\n\n## Orders\nWe may refuse or cancel any order where we cannot verify age or where we reasonably suspect the products are not intended for culinary use.\n\n## Pricing\nPrices are shown including applicable taxes. Trade prices apply only to approved wholesale accounts.\n\n(Have these terms reviewed by a qualified solicitor before launch.)" },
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
    storeName: "sellingGas CM",
    currency: "GBP",
    allowedCountries: ["GB"],
    shippingFlat: 695,
    freeShippingThreshold: 15000,
    wholesaleShippingFlat: 4500,
    requireIdVerification: true,
    minimumAge: 18,
    supportEmail: "",
    supportPhone: "",
    bankTransferDetails: "Bank details will be provided by our team once your order is approved.",
  };
  for (const [key, value] of Object.entries(settings)) {
    await db.siteSetting.upsert({ where: { key }, create: { key, value }, update: {} });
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
        { placement: "ANNOUNCEMENT", title: "Free tracked delivery on orders over £150", linkUrl: "/products", linkLabel: "Shop now", sortOrder: 0 },
        { placement: "ANNOUNCEMENT", title: "Trade accounts: apply for wholesale pricing", linkUrl: "/wholesale", linkLabel: "Apply", sortOrder: 1 },
        { placement: "HERO", title: "Professional culinary gas, done properly", subtitle: "Cream chargers, regulated cylinders and whippers for professional kitchens — age-verified and dispatched fast.", linkUrl: "/products", linkLabel: "Shop the range", imageUrl: "/images/banners/hero.svg", sortOrder: 0 },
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
