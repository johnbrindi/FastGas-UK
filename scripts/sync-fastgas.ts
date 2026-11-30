import { PrismaClient, type Prisma } from "@prisma/client";

const db = new PrismaClient();

const fgImg = (f: string) => `/images/fastgas/${f}`;

async function main() {
  console.log("=== Syncing FastGas UK catalogue and content ===");

  // 1. Settings
  const settings: Record<string, Prisma.InputJsonValue> = {
    storeName: "FastGas UK",
    currency: "GBP",
    allowedCountries: ["GB", "IE"],
    shippingFlat: 695,
    freeShippingThreshold: 15000,
    wholesaleShippingFlat: 4500,
    requireIdVerification: true,
    minimumAge: 18,
    supportEmail: "support@buyfastgas.uk",
    supportPhone: "+44 7343 053226",
    whatsappNumber: "+44 7343 053226",
    bankTransferDetails: "Bank details will be provided by our team once your order is approved.",
    testimonials: [
      {
        name: "Jennifer T.",
        location: "Manchester",
        quote: "“Absolutely seamless service! I needed a replacement gas canister quickly before a weekend family barbecue, and buyfastgas.uk delivered exactly as promised. The ordering process was incredibly straightforward, and the delivery arrived right on time. It’s hard to find such reliable service these days. I will definitely be using them again!”",
      },
      {
        name: "Matteo R",
        location: "Milano",
        quote: "“Servizio davvero eccellente e velocissimo! Ero un po' scettico sull'ordinare dal Regno Unito, ma la spedizione è stata rapidissima e senza alcun tipo di problema. Il prodotto è di ottima qualità e il prezzo è super conveniente rispetto a quello che trovo qui a livello locale. Molto consigliato per chi cerca affidabilità e convenienza!”",
      },
      {
        name: "Directeur Logistique",
        location: "Bruxelles",
        quote: "“Pour notre entreprise, la régularité et la fiabilité de l'approvisionnement sont cruciales. buyfastgas.uk a parfaitement répondu à nos attentes. La commande en gros a été traitée rapidement, le suivi de livraison était transparent et la facturation impeccable. Un partenaire professionnel avec qui nous allons continuer à travailler pour nos futurs volumes.”",
      },
    ],
  };

  for (const [key, value] of Object.entries(settings)) {
    await db.siteSetting.upsert({
      where: { key },
      create: { key, value },
      update: { value },
    });
  }
  console.log("Updated siteSettings.");

  // 2. Banners
  await db.banner.deleteMany({});
  await db.banner.createMany({
    data: [
      {
        placement: "ANNOUNCEMENT",
        title: "Pay with Crypto & get -5% discount",
        linkUrl: "/products",
        linkLabel: "Shop now",
        sortOrder: 0,
        isActive: true,
      },
      {
        placement: "ANNOUNCEMENT",
        title: "Instant transfer with Revolut",
        linkUrl: "/products",
        linkLabel: "Order now",
        sortOrder: 1,
        isActive: true,
      },
      {
        placement: "HERO",
        title: "FastGas Nitrous Oxide: Premium CreamChargers for Sale",
        subtitle:
          "Order high-purity FastGas 670g, 2000g, and Smartwhip cylinders with guaranteed 48-hour delivery across the UK, Ireland, and Europe.",
        linkUrl: "/products",
        linkLabel: "Shop Retail",
        imageUrl: fgImg("fastgas-hero.png"),
        sortOrder: 0,
        isActive: true,
      },
    ],
  });
  console.log("Updated banners.");

  // 3. Brands
  const brands = [
    { slug: "fastgas", name: "FastGas" },
    { slug: "smartwhip", name: "SmartWhip" },
    { slug: "cream-deluxe", name: "Cream Deluxe" },
    { slug: "mosa", name: "Mosa" },
    { slug: "goldwhip", name: "GoldWhip" },
    { slug: "exotic-whip", name: "Exotic Whip" },
  ];
  for (const b of brands) {
    await db.brand.upsert({ where: { slug: b.slug }, create: b, update: { name: b.name } });
  }

  // 4. Categories matching FastGas UK collections
  const categories = [
    {
      slug: "fastgas",
      name: "FastGas",
      description: "Authentic FastGas 670g & 2000g Food-Grade E942 Cream Charger Tanks, Wholesale Cases & Full Pallets.",
      imageUrl: fgImg("fastgas-670g-cylinder.jpg"),
      sortOrder: 1,
    },
    {
      slug: "smartwhips",
      name: "Smartwhips",
      description: "Authentically Food-Grade E942 Nitrous Oxide Tanks from FastGas, SmartWhip & Creamy.",
      imageUrl: fgImg("smartwhip-640g-cylinder.jpg"),
      sortOrder: 2,
    },
    {
      slug: "cream-chargers",
      name: "Cream Chargers",
      description: "Professional 8g food-grade N2O cream chargers in retail boxes and trade cartons.",
      imageUrl: fgImg("mosa-box24.png"),
      sortOrder: 3,
    },
    {
      slug: "cream-deluxe",
      name: "Cream Deluxe",
      description: "Authentic 666g & 2000g Food-Grade E942 Cream Charger Tanks, Wholesale Cases & Full Pallets.",
      imageUrl: fgImg("cream-deluxe-666g-cylinder.jpg"),
      sortOrder: 4,
    },
    {
      slug: "nitrous-oxide",
      name: "Nitrous Oxide",
      description: "Authentically Food-Grade E942 Nitrous Oxide Tanks from FastGas, SmartWhip & Creamy.",
      imageUrl: fgImg("nitrous-oxide-bulk-wholesale.png"),
      sortOrder: 5,
    },
  ];

  for (const c of categories) {
    await db.category.upsert({
      where: { slug: c.slug },
      create: c,
      update: { name: c.name, description: c.description, imageUrl: c.imageUrl, sortOrder: c.sortOrder },
    });
  }

  const catMap = Object.fromEntries((await db.category.findMany()).map((c) => [c.slug, c.id]));
  const brandMap = Object.fromEntries((await db.brand.findMany()).map((b) => [b.slug, b.id]));

  // 5. Products from buyfastgas.uk
  const N2O_SPECS: [string, string][] = [
    ["Gas", "Nitrous oxide (N2O), food additive E942"],
    ["Purity", "99.9% food-grade"],
    ["Intended use", "Whipped cream, mousses, espumas, cold infusions"],
    ["Age restriction", "18+ only — ID may be requested"],
  ];

  const productsList = [
    // ── Bestsellers & Featured ────────────────────────────────────────────────
    {
      sku: "NO-PALLET-EURO",
      slug: "nitrous-oxide-pallet",
      name: "Nitrous Oxide Pallets – Wholesale Euro Pallet Supply (UK & Europe)",
      category: "nitrous-oxide",
      brand: "fastgas",
      short: "Full Euro Pallet supply of 450 nitrous oxide cylinders (75 cases). Guaranteed priority trade dispatch.",
      description: "Full Euro pallet supply of premium food-grade Nitrous Oxide for UK and European trade partners.\n\n- 75 cases / 450 cylinders per pallet\n- High-purity E942 certified gas\n- Delivery by pallet network with tail-lift",
      price: 314500,
      wholesalePrice: 299500,
      wholesaleMinQty: 1,
      wholesaleAvailable: true,
      stock: 20,
      featured: true,
      bestseller: true,
      images: [fgImg("nitrous-oxide-pallets.png"), fgImg("nitrous-oxide-bulk-wholesale.png")],
      specs: [...N2O_SPECS, ["Contents", "75 cases / 450 cylinders"]],
    },
    {
      sku: "MOSA-BOX-24",
      slug: "mosa-cream-chargers-box-of-24-food-grade-n2o-cartridges",
      name: "Mosa Cream Chargers (Box of 24)",
      category: "cream-chargers",
      brand: "mosa",
      short: "Prepare fresh whipped cream, mousses, espumas and cold infusions with Mosa 8g N2O chargers. Only £100 + 12 Free Balloons.",
      description: "Mosa 8g cream chargers are crafted from recyclable steel with universal thread fitting. Filled with pure food-grade nitrous oxide (E942).\n\nIncludes 12 free decorative balloons.",
      price: 10000,
      stock: 500,
      featured: true,
      bestseller: true,
      images: [fgImg("mosa-chargers-box24.jpg"), fgImg("mosa-box24.png")],
      specs: [...N2O_SPECS, ["Contents", "24 × 8g chargers + 12 free balloons"]],
    },
    {
      sku: "CDL-GOLD-666G",
      slug: "cream-deluxe-gold-666g-cream-charger",
      name: "Cream Deluxe Gold 666g Nitrous Oxide Cream Charger Cylinder + 12 Free Decorative Balloons",
      category: "cream-deluxe",
      brand: "cream-deluxe",
      short: "Upgrade to the ultra-lightweight aluminium Cream Deluxe Gold 666g cylinder. Only £110.99 + Free Balloons.",
      description: "Upgrade to the ultra-lightweight aluminium Cream Deluxe Gold 666g. A favourite for culinary professionals who demand reliability, performance and style.\n\nIncludes 12 free decorative balloons.",
      price: 11099,
      stock: 350,
      featured: true,
      bestseller: true,
      images: [fgImg("cream-deluxe-special-2000g.png"), fgImg("cream-deluxe-666g-cylinder.jpg")],
      specs: [...N2O_SPECS, ["Net weight", "666g N2O"], ["Cylinder", "Aluminium"]],
    },
    {
      sku: "CDL-SP-2000G",
      slug: "cream-deluxe-special-edition-gold-maxxi-2000g-cream-charger",
      name: "Cream Deluxe Special Edition Gold Maxxi 2000g Cream Charger Cylinder + 12 Free Decorative Balloons",
      category: "cream-deluxe",
      brand: "cream-deluxe",
      short: "A limited, high-capacity catering classic. Experience the Cream Deluxe Special Edition Gold Maxxi 2000g. Only £100.95.",
      description: "The Cream Deluxe Special Edition Gold Maxxi 2000g delivers maximum catering volume in an exclusive gold chassis.\n\nIncludes 12 free decorative balloons.",
      price: 10095,
      stock: 200,
      featured: true,
      bestseller: true,
      images: [fgImg("cream-deluxe-special.png"), fgImg("cream-deluxe-special-2000g.png")],
      specs: [...N2O_SPECS, ["Net weight", "2000g N2O"], ["Edition", "Special Edition Gold Maxxi"]],
    },
    {
      sku: "EW-LTD-666G",
      slug: "exotic-whip-limited-edition-666g-cream-charger",
      name: "Exotic Whip Limited Edition 666g Cream Charger Cylinder + 12 Free Decorative Balloons",
      category: "nitrous-oxide",
      brand: "exotic-whip",
      short: "Bring a tropical aesthetic to your kitchen with the Exotic Whip Limited Edition 666g. Only £100.99.",
      description: "The Exotic Whip Limited Edition 666g delivers top-tier food-grade gas with vibrant tropical styling. Limited batch.\n\nIncludes 12 free decorative balloons.",
      price: 10099,
      stock: 180,
      featured: true,
      bestseller: true,
      images: [fgImg("exotic-whip-666g.png")],
      specs: [...N2O_SPECS, ["Net weight", "666g N2O"]],
    },
    {
      sku: "FG-666G-PK6",
      slug: "fast-gas-666g-cream-chargers-pack-of-6",
      name: "Fast Gas 666g Nitrous Oxide Cream Chargers (Pack of 6) + 12 Free Decorative Balloons",
      category: "fastgas",
      brand: "fastgas",
      short: "Stock up with this high-capacity pack of 6 Fast Gas 666g cylinders. Only £110.95.",
      description: "Pack of 6 Fast Gas 666g cylinders for continuous service in restaurants, bakeries and cocktail bars.\n\nIncludes 12 free decorative balloons.",
      price: 11095,
      wholesalePrice: 9995,
      wholesaleMinQty: 2,
      wholesaleAvailable: true,
      stock: 220,
      featured: true,
      bestseller: true,
      images: [fgImg("cream-deluxe-666g.png")],
      specs: [...N2O_SPECS, ["Contents", "6 × 666g cylinders"]],
    },
    {
      sku: "SW-640G-PK6",
      slug: "smartwhip-640g-cream-chargers-pack-of-6",
      name: "Smartwhip 640g Nitrous Oxide Cream Chargers (Pack of 6) + 12 Free Decorative Balloons",
      category: "smartwhips",
      brand: "smartwhip",
      short: "Convenient 6-pack of Smartwhip 640g cylinders with universal valve fitting. Only £110.99.",
      description: "The Smartwhip 640g 6-pack is the ideal solution for regular professional kitchen use.\n\nIncludes 12 free decorative balloons.",
      price: 11099,
      wholesalePrice: 9999,
      wholesaleMinQty: 2,
      wholesaleAvailable: true,
      stock: 240,
      featured: true,
      bestseller: true,
      images: [fgImg("smartwhip-640g-case6.png")],
      specs: [...N2O_SPECS, ["Contents", "6 × 640g cylinders"]],
    },

    // ── FastGas Range ─────────────────────────────────────────────────────────
    {
      sku: "FG-670G-ORIG",
      slug: "fastgas-original-nitrous-oxide-cylinder",
      name: "FastGas Original 670g Nitrous Oxide Cylinder",
      category: "fastgas",
      brand: "fastgas",
      short: "Authentic FastGas 670g culinary cylinder with universal valve.",
      description: "The original FastGas 670g cylinder for professional gastronomy and barista setups.",
      price: 2300,
      stock: 450,
      images: [fgImg("fastgas-670g-cylinder.jpg"), fgImg("fastgas-670g.jpg")],
      specs: [...N2O_SPECS, ["Net weight", "670g N2O"]],
    },
    {
      sku: "FG-2000G-ORIG",
      slug: "fastgas-original-2000g-nitrous-oxide-cream-charger-cylinder",
      name: "FastGas Original 2000g Nitrous Oxide Cream Charger Cylinder",
      category: "fastgas",
      brand: "fastgas",
      short: "Authentic 2000g (2kg) FastGas XXL culinary cylinder for heavy-duty kitchen service.",
      description: "High capacity 2000g aluminium tank designed for high volume culinary preparation.",
      price: 5500,
      stock: 300,
      images: [fgImg("fastgas-original-2000g.png")],
      specs: [...N2O_SPECS, ["Net weight", "2000g N2O"]],
    },
    {
      sku: "FG-PALLET-75",
      slug: "fastgas-670g-full-pallet-75-cases-450-cylinders",
      name: "FastGas 670g Full Pallet (75 Cases / 450 Cylinders)",
      category: "fastgas",
      brand: "fastgas",
      short: "Full Euro Pallet of 450 FastGas 670g cylinders. Trade partner pricing.",
      description: "Full wholesale Euro pallet containing 75 cases (450 cylinders) of authentic FastGas 670g.",
      price: 314500,
      wholesalePrice: 299500,
      wholesaleMinQty: 1,
      wholesaleAvailable: true,
      stock: 12,
      images: [fgImg("fastgas-pallet-75cases.jpg"), fgImg("fastgas-pallet.jpg")],
      specs: [...N2O_SPECS, ["Contents", "75 cases / 450 cylinders"]],
    },

    // ── Smartwhips Range ──────────────────────────────────────────────────────
    {
      sku: "SW-PALLET-75",
      slug: "smartwhip-640g-full-pallet-75-cases-450-cylinders",
      name: "Smartwhip 640g Full Pallet (75 Cases / 450 Cylinders) UK & Europe",
      category: "smartwhips",
      brand: "smartwhip",
      short: "Wholesale pallet of 450 Smartwhip 640g cylinders for UK & European delivery.",
      description: "Euro pallet containing 75 cases / 450 cylinders of Smartwhip 640g.",
      price: 314500,
      wholesalePrice: 299500,
      wholesaleMinQty: 1,
      wholesaleAvailable: true,
      stock: 10,
      images: [fgImg("smartwhip-640g-pallet.webp")],
      specs: [...N2O_SPECS, ["Contents", "75 cases / 450 cylinders"]],
    },
    {
      sku: "SW-CYL-640G",
      slug: "smartwhip-640g-nitrous-oxide-cream-charger-cylinder",
      name: "Smartwhip 640g Nitrous Oxide Cream Charger Cylinder",
      category: "smartwhips",
      brand: "smartwhip",
      short: "Authentic Smartwhip 640g food-grade N2O cylinder.",
      description: "Smartwhip 640g cylinder designed for optimal pressure and clean culinary dispensing.",
      price: 2500,
      stock: 380,
      images: [fgImg("smartwhip-640g.webp"), fgImg("smartwhip-640g-cylinder.jpg")],
      specs: [...N2O_SPECS, ["Net weight", "640g N2O"]],
    },
    {
      sku: "SW-CASE-6",
      slug: "smartwhip-640g-nitrous-oxide-cylinders-case-of-6",
      name: "Smartwhip 640g Nitrous Oxide Cylinders – Case of 6",
      category: "smartwhips",
      brand: "smartwhip",
      short: "Wholesale box containing 6 × 640g Smartwhip cylinders.",
      description: "Case of 6 Smartwhip 640g food-grade cylinders.",
      price: 12500,
      wholesalePrice: 11000,
      wholesaleMinQty: 2,
      wholesaleAvailable: true,
      stock: 180,
      images: [fgImg("smartwhip-640g-case6.png")],
      specs: [...N2O_SPECS, ["Contents", "6 × 640g cylinders"]],
    },

    // ── Cream Deluxe Range ────────────────────────────────────────────────────
    {
      sku: "CDL-CASE-6",
      slug: "cream-deluxe-sixth-wave-cdl-666g-case-of-6-nitrous-oxide-cylinders",
      name: "Cream Deluxe Sixth Wave (CDL) 666g Nitrous Oxide Cylinders – Case of 6 (Wholesale Box)",
      category: "cream-deluxe",
      brand: "cream-deluxe",
      short: "Case of 6 Cream Deluxe Sixth Wave CDL 666g cylinders.",
      description: "Wholesale box of 6 Cream Deluxe Sixth Wave 666g culinary tanks.",
      price: 12500,
      wholesalePrice: 11000,
      wholesaleMinQty: 2,
      wholesaleAvailable: true,
      stock: 150,
      images: [fgImg("fastgas-cdl-sixthwave.jpg")],
      specs: [...N2O_SPECS, ["Contents", "6 × 666g cylinders"]],
    },
    {
      sku: "CDL-2000G-XXL",
      slug: "cream-deluxe-sixth-wave-cdl-2000g-2kg-xxl-nitrous-oxide-cylinder",
      name: "Cream Deluxe Sixth Wave (CDL) 2000g / 2kg XXL Nitrous Oxide Cylinder",
      category: "cream-deluxe",
      brand: "cream-deluxe",
      short: "2000g (2kg) XXL Nitrous Oxide cylinder from Cream Deluxe Sixth Wave.",
      description: "High-capacity 2kg Cream Deluxe Sixth Wave cylinder.",
      price: 5500,
      stock: 210,
      images: [fgImg("fastgas-long-cylinder.jpg")],
      specs: [...N2O_SPECS, ["Net weight", "2000g N2O"]],
    },
    {
      sku: "CDL-PALLET-75",
      slug: "cream-deluxe-sixth-wave-cdl-666g-full-pallet-75-cases-450-cylinders",
      name: "Cream Deluxe Sixth Wave (CDL) 666g Full Pallet (75 Cases / 450 Cylinders)",
      category: "cream-deluxe",
      brand: "cream-deluxe",
      short: "Full Euro Pallet of Cream Deluxe Sixth Wave CDL 666g (75 cases / 450 cylinders).",
      description: "Full wholesale Euro pallet of Cream Deluxe Sixth Wave 666g cylinders.",
      price: 265000,
      wholesalePrice: 249500,
      wholesaleMinQty: 1,
      wholesaleAvailable: true,
      stock: 8,
      images: [fgImg("nitrous-oxide-pallets.png")],
      specs: [...N2O_SPECS, ["Contents", "75 cases / 450 cylinders"]],
    },
    {
      sku: "CDL-CYL-666G",
      slug: "cream-deluxe-sixth-wave-cdl-666g-nitrous-oxide-cylinder",
      name: "Cream Deluxe Sixth Wave (CDL) 666g Nitrous Oxide Cylinder",
      category: "cream-deluxe",
      brand: "cream-deluxe",
      short: "Single Cream Deluxe Sixth Wave 666g cylinder.",
      description: "Single unit of authentic Cream Deluxe Sixth Wave (CDL) 666g.",
      price: 2500,
      stock: 310,
      images: [fgImg("cream-deluxe-666g-cylinder.jpg")],
      specs: [...N2O_SPECS, ["Net weight", "666g N2O"]],
    },

    // ── Nitrous Oxide Range ───────────────────────────────────────────────────
    {
      sku: "CDL-PALLET-2000G",
      slug: "cream-deluxe-sixth-wave-cdl-2000g-2kg-full-pallet-bulk-wholesale",
      name: "Cream Deluxe Sixth Wave (CDL) 2000g / 2kg Nitrous Oxide Cylinders – Full Bulk & Wholesale Pallet",
      category: "nitrous-oxide",
      brand: "cream-deluxe",
      short: "Full bulk wholesale pallet of Cream Deluxe Sixth Wave 2000g (2kg) cylinders.",
      description: "Full Euro pallet containing Cream Deluxe Sixth Wave 2000g XXL cylinders.",
      price: 265000,
      wholesalePrice: 249500,
      wholesaleMinQty: 1,
      wholesaleAvailable: true,
      stock: 7,
      images: [fgImg("fastgas-pallet.jpg")],
      specs: [...N2O_SPECS, ["Net weight", "2000g per cylinder"]],
    },
    {
      sku: "NO-BULK-WHOLESALE",
      slug: "nitrous-oxide-bulk-wholesale-uk-europe",
      name: "Nitrous Oxide Bulk & Wholesale Supply – UK & European Trade Partner",
      category: "nitrous-oxide",
      brand: "fastgas",
      short: "Direct manufacturer supply for UK & European distribution partners.",
      description: "Multi-brand wholesale pallet supply of food-grade E942 nitrous oxide.",
      price: 314500,
      wholesalePrice: 299500,
      wholesaleMinQty: 1,
      wholesaleAvailable: true,
      stock: 25,
      images: [fgImg("nitrous-oxide-bulk-wholesale.png")],
      specs: [...N2O_SPECS, ["Supply", "UK & European Trade Partner"]],
    },
    {
      sku: "FG-PALLET-2000G",
      slug: "fastgas-2000g-2kg-full-pallet-bulk-wholesale-nitrous-oxide",
      name: "FastGas 2000g (2kg) Nitrous Oxide Cylinders – Full Bulk & Wholesale Pallet (UK, Ireland & Europe)",
      category: "nitrous-oxide",
      brand: "fastgas",
      short: "Full pallet of FastGas 2000g XXL cylinders.",
      description: "Euro pallet of FastGas 2000g food-grade cylinders for high-turnover operations.",
      price: 314500,
      wholesalePrice: 299500,
      wholesaleMinQty: 1,
      wholesaleAvailable: true,
      stock: 9,
      images: [fgImg("fastgas-pallet2.png")],
      specs: [...N2O_SPECS, ["Net weight", "2000g per cylinder"]],
    },
    {
      sku: "GW-CYL-640G",
      slug: "goldwhip-640g-cream-charger-cylinders-food-grade-n2o-e942",
      name: "GoldWhip 640g Cream Charger Cylinders – Food-Grade N2O (E942)",
      category: "cream-chargers",
      brand: "goldwhip",
      short: "GoldWhip 640g food-grade N2O cylinder.",
      description: "High-quality GoldWhip 640g cream charger cylinder.",
      price: 2300,
      stock: 260,
      images: [fgImg("goldwhip-640g.jpg")],
      specs: [...N2O_SPECS, ["Net weight", "640g N2O"]],
    },
    {
      sku: "MOSA-CASE-600",
      slug: "mosa-cream-chargers-600-case-food-grade-n2o-cartridges",
      name: "Mosa Cream Chargers (600 Case)",
      category: "cream-chargers",
      brand: "mosa",
      short: "Full trade case of 600 Mosa 8g N2O cream chargers.",
      description: "Professional case containing 600 Mosa cream chargers for catering establishments.",
      price: 22000,
      wholesalePrice: 19500,
      wholesaleMinQty: 1,
      wholesaleAvailable: true,
      stock: 35,
      images: [fgImg("mosa-cream-chargers-600case.png")],
      specs: [...N2O_SPECS, ["Contents", "600 × 8g chargers"]],
    },
  ];

  // Upsert all products
  for (const p of productsList) {
    const existing = await db.product.findFirst({
      where: { OR: [{ sku: p.sku }, { slug: p.slug }] },
    });

    const categoryId = catMap[p.category];
    const brandId = brandMap[p.brand];

    if (!categoryId || !brandId) {
      console.warn(`Skipping ${p.sku}: category ${p.category} or brand ${p.brand} not found`);
      continue;
    }

    if (existing) {
      await db.product.update({
        where: { id: existing.id },
        data: {
          name: p.name,
          shortDescription: p.short,
          description: p.description,
          categoryId,
          brandId,
          price: p.price,
          wholesalePrice: p.wholesalePrice ?? null,
          wholesaleMinQty: p.wholesaleMinQty ?? 1,
          wholesaleAvailable: p.wholesaleAvailable ?? false,
          stock: p.stock,
          isFeatured: p.featured ?? false,
          isBestseller: p.bestseller ?? false,
          isActive: true,
          specifications: p.specs.map(([label, value]) => ({ label, value })),
        },
      });
      // Replace images
      await db.productImage.deleteMany({ where: { productId: existing.id } });
      await db.productImage.createMany({
        data: p.images.map((url, i) => ({
          productId: existing.id,
          url,
          alt: p.name,
          sortOrder: i,
        })),
      });
    } else {
      await db.product.create({
        data: {
          sku: p.sku,
          slug: p.slug,
          name: p.name,
          shortDescription: p.short,
          description: p.description,
          categoryId,
          brandId,
          price: p.price,
          wholesalePrice: p.wholesalePrice ?? null,
          wholesaleMinQty: p.wholesaleMinQty ?? 1,
          wholesaleAvailable: p.wholesaleAvailable ?? false,
          stock: p.stock,
          isFeatured: p.featured ?? false,
          isBestseller: p.bestseller ?? false,
          isNew: false,
          ageRestricted: true,
          soldCount: 100,
          isActive: true,
          specifications: p.specs.map(([label, value]) => ({ label, value })),
          images: {
            create: p.images.map((url, i) => ({
              url,
              alt: p.name,
              sortOrder: i,
            })),
          },
        },
      });
    }
  }

  // Deactivate any old placeholder products not in productsList
  const validSlugs = productsList.map((p) => p.slug);
  const deactivated = await db.product.updateMany({
    where: { slug: { notIn: validSlugs } },
    data: { isActive: false },
  });
  console.log(`Deactivated ${deactivated.count} old template products.`);

  // Deactivate old empty categories not in our 5 categories
  const validCatSlugs = categories.map((c) => c.slug);
  await db.category.deleteMany({
    where: {
      slug: { notIn: validCatSlugs },
      products: { none: {} },
    },
  });

  console.log("=== FastGas UK sync complete! ===");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
