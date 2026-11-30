import "server-only";
import { db } from "./db";
import type { SiteSettings } from "./settings";

export type CartLineInput = { productId: string; variantId?: string | null; quantity: number };

export type PricedLine = {
  productId: string;
  variantId: string | null;
  slug: string;
  name: string;
  variantName: string | null;
  sku: string;
  image: string | null;
  unitPrice: number;
  regularPrice: number;
  quantity: number;
  lineTotal: number;
  available: number;
  ageRestricted: boolean;
  wholesaleApplied: boolean;
};

export type CartIssue = { productId: string; variantId: string | null; message: string };

type PricingUser = { wholesaleStatus: string } | null;

/**
 * Re-prices a cart entirely on the server from current database records.
 * Never trust prices sent from the browser.
 */
export async function priceCart(lines: CartLineInput[], user: PricingUser) {
  const clean = lines
    .filter((l) => l && typeof l.productId === "string" && Number.isInteger(l.quantity) && l.quantity > 0)
    .slice(0, 100);
  const productIds = [...new Set(clean.map((l) => l.productId))];
  const products = await db.product.findMany({
    where: { id: { in: productIds } },
    include: { variants: true, images: { orderBy: { sortOrder: "asc" }, take: 1 } },
  });
  const isWholesale = user?.wholesaleStatus === "APPROVED";
  const priced: PricedLine[] = [];
  const issues: CartIssue[] = [];

  for (const line of clean) {
    const variantId = line.variantId || null;
    const product = products.find((p) => p.id === line.productId);
    if (!product || !product.isActive) {
      issues.push({ productId: line.productId, variantId, message: "This product is no longer available." });
      continue;
    }
    const variant = variantId ? product.variants.find((v) => v.id === variantId) : null;
    if (variantId && !variant) {
      issues.push({ productId: product.id, variantId, message: `${product.name}: the selected option is no longer available.` });
      continue;
    }
    const available = variant ? variant.stock : product.stock;
    if (available <= 0) {
      issues.push({ productId: product.id, variantId, message: `${product.name} is out of stock.` });
      continue;
    }
    let quantity = Math.min(line.quantity, 999);
    if (quantity > available) {
      issues.push({ productId: product.id, variantId, message: `Only ${available} of ${product.name} available — quantity adjusted.` });
      quantity = available;
    }
    const regularPrice = variant ? variant.price : product.price;
    let unitPrice = variant ? (variant.salePrice ?? variant.price) : (product.salePrice ?? product.price);
    let wholesaleApplied = false;
    if (
      !variant &&
      isWholesale &&
      product.wholesaleAvailable &&
      product.wholesalePrice !== null &&
      quantity >= product.wholesaleMinQty
    ) {
      unitPrice = product.wholesalePrice;
      wholesaleApplied = true;
    }
    priced.push({
      productId: product.id,
      variantId: variant?.id ?? null,
      slug: product.slug,
      name: product.name,
      variantName: variant?.name ?? null,
      sku: variant?.sku ?? product.sku,
      image: product.images[0]?.url ?? null,
      unitPrice,
      regularPrice,
      quantity,
      lineTotal: unitPrice * quantity,
      available,
      ageRestricted: product.ageRestricted,
      wholesaleApplied,
    });
  }

  const subtotal = priced.reduce((s, l) => s + l.lineTotal, 0);
  return { lines: priced, issues, subtotal, isWholesale };
}

export function shippingFor(subtotal: number, settings: SiteSettings, wholesale: boolean): number {
  if (subtotal === 0) return 0;
  if (wholesale) return settings.wholesaleShippingFlat;
  if (settings.freeShippingThreshold > 0 && subtotal >= settings.freeShippingThreshold) return 0;
  return settings.shippingFlat;
}

export async function resolveDiscount(code: string | null | undefined, subtotal: number) {
  if (!code) return { discount: null, amount: 0, error: null as string | null };
  const discount = await db.discount.findUnique({ where: { code: code.trim().toUpperCase() } });
  const now = new Date();
  if (!discount || !discount.isActive) return { discount: null, amount: 0, error: "That discount code is not valid." };
  if (discount.startsAt && discount.startsAt > now) return { discount: null, amount: 0, error: "That discount code is not active yet." };
  if (discount.endsAt && discount.endsAt < now) return { discount: null, amount: 0, error: "That discount code has expired." };
  if (discount.maxUses !== null && discount.usedCount >= discount.maxUses)
    return { discount: null, amount: 0, error: "That discount code has been fully redeemed." };
  if (subtotal < discount.minSubtotal) return { discount: null, amount: 0, error: "Your order does not meet the minimum spend for this code." };
  const amount =
    discount.type === "PERCENT" ? Math.round((subtotal * Math.min(discount.value, 100)) / 100) : Math.min(discount.value, subtotal);
  return { discount, amount, error: null };
}
