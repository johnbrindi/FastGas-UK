import "server-only";
import { cache } from "react";
import type { Prisma } from "@prisma/client";
import { db } from "./db";

export const PAGE_SIZE = 12;

export const SORT_OPTIONS = [
  { value: "featured", label: "Featured" },
  { value: "newest", label: "Newest" },
  { value: "popular", label: "Most popular" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
] as const;

export type SortValue = (typeof SORT_OPTIONS)[number]["value"];

export type ProductFilters = {
  q?: string;
  category?: string;
  min?: number; // minor units
  max?: number;
  inStock?: boolean;
  wholesale?: boolean;
  sort?: SortValue;
  page?: number;
};

export const productCardSelect = {
  id: true,
  name: true,
  slug: true,
  shortDescription: true,
  price: true,
  salePrice: true,
  stock: true,
  isFeatured: true,
  isBestseller: true,
  isNew: true,
  wholesaleAvailable: true,
  images: { orderBy: { sortOrder: "asc" }, take: 1, select: { url: true, alt: true } },
  variants: { select: { price: true, salePrice: true, stock: true } },
  category: { select: { name: true, slug: true } },
} satisfies Prisma.ProductSelect;

export type ProductCardData = Prisma.ProductGetPayload<{ select: typeof productCardSelect }>;

function buildWhere(f: ProductFilters): Prisma.ProductWhereInput {
  const where: Prisma.ProductWhereInput = { isActive: true };
  const and: Prisma.ProductWhereInput[] = [];
  if (f.q) {
    const q = f.q.trim().slice(0, 100);
    and.push({
      OR: [
        { name: { contains: q, mode: "insensitive" } },
        { shortDescription: { contains: q, mode: "insensitive" } },
        { description: { contains: q, mode: "insensitive" } },
        { sku: { contains: q, mode: "insensitive" } },
        { brand: { name: { contains: q, mode: "insensitive" } } },
      ],
    });
  }
  if (f.category) and.push({ category: { slug: f.category } });
  if (f.inStock) and.push({ OR: [{ stock: { gt: 0 } }, { variants: { some: { stock: { gt: 0 } } } }] });
  if (f.wholesale) and.push({ wholesaleAvailable: true });
  if (and.length) where.AND = and;
  return where;
}

/** Effective "from" price used for display, price filtering and price sorting. */
function effectivePrice(p: { price: number; salePrice: number | null; variants: { price: number; salePrice: number | null }[] }) {
  const prices = [p.salePrice ?? p.price, ...p.variants.map((v) => v.salePrice ?? v.price)];
  return Math.min(...prices);
}

export async function getProducts(f: ProductFilters) {
  const where = buildWhere(f);
  const page = Math.max(1, f.page ?? 1);
  const sort = f.sort ?? "featured";

  // Price filters/sorting operate on the effective (sale/variant) price, so they are applied in a
  // second pass over the matching id/price set. The catalogue is small enough for this to be cheap;
  // for very large catalogues, denormalise an `effectivePrice` column instead.
  const candidates = await db.product.findMany({
    where,
    select: {
      id: true,
      price: true,
      salePrice: true,
      isFeatured: true,
      isBestseller: true,
      soldCount: true,
      createdAt: true,
      variants: { select: { price: true, salePrice: true } },
    },
  });

  let rows = candidates.map((c) => ({ ...c, eff: effectivePrice(c) }));
  if (f.min !== undefined) rows = rows.filter((r) => r.eff >= f.min!);
  if (f.max !== undefined) rows = rows.filter((r) => r.eff <= f.max!);

  rows.sort((a, b) => {
    switch (sort) {
      case "price-asc":
        return a.eff - b.eff;
      case "price-desc":
        return b.eff - a.eff;
      case "newest":
        return b.createdAt.getTime() - a.createdAt.getTime();
      case "popular":
        return b.soldCount - a.soldCount || Number(b.isBestseller) - Number(a.isBestseller);
      default:
        return (
          Number(b.isFeatured) - Number(a.isFeatured) ||
          Number(b.isBestseller) - Number(a.isBestseller) ||
          b.createdAt.getTime() - a.createdAt.getTime()
        );
    }
  });

  const total = rows.length;
  const pageIds = rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).map((r) => r.id);
  const products = await db.product.findMany({ where: { id: { in: pageIds } }, select: productCardSelect });
  const ordered = pageIds.map((id) => products.find((p) => p.id === id)!).filter(Boolean);
  return { products: ordered, total, page, pageCount: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
}

export function getCategories() {
  return db.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: { _count: { select: { products: { where: { isActive: true } } } } },
  });
}

export function getFeaturedProducts(limit = 8) {
  return db.product.findMany({
    where: { isActive: true, isFeatured: true },
    orderBy: [{ isBestseller: "desc" }, { createdAt: "desc" }],
    take: limit,
    select: productCardSelect,
  });
}

export const getProductBySlug = cache((slug: string) =>
  db.product.findFirst({
    where: { slug, isActive: true },
    include: {
      images: { orderBy: { sortOrder: "asc" } },
      variants: { orderBy: { sortOrder: "asc" } },
      category: true,
      brand: true,
    },
  }),
);

export function getRelatedProducts(productId: string, categoryId: string | null, limit = 4) {
  return db.product.findMany({
    where: { isActive: true, id: { not: productId }, ...(categoryId ? { categoryId } : {}) },
    orderBy: [{ isFeatured: "desc" }, { soldCount: "desc" }],
    take: limit,
    select: productCardSelect,
  });
}

export function cardPricing(p: ProductCardData) {
  const options = [
    { price: p.price, sale: p.salePrice },
    ...p.variants.map((v) => ({ price: v.price, sale: v.salePrice })),
  ];
  const cheapest = options.reduce((best, o) => ((o.sale ?? o.price) < (best.sale ?? best.price) ? o : best));
  const inStock = p.stock > 0 || p.variants.some((v) => v.stock > 0);
  return {
    current: cheapest.sale ?? cheapest.price,
    original: cheapest.sale !== null && cheapest.sale < cheapest.price ? cheapest.price : null,
    hasOptions: p.variants.length > 0,
    inStock,
  };
}
