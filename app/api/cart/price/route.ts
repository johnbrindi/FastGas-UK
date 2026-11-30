import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth/session";
import { priceCart, shippingFor } from "@/lib/pricing";
import { getSettings } from "@/lib/settings";

const body = z.object({
  lines: z
    .array(z.object({ productId: z.string().min(1).max(50), variantId: z.string().max(50).nullable().optional(), quantity: z.number().int().min(1).max(999) }))
    .max(100),
});

export async function POST(request: Request) {
  const parsed = body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid cart" }, { status: 400 });
  const [user, settings] = await Promise.all([getCurrentUser(), getSettings()]);
  const priced = await priceCart(parsed.data.lines, user);
  const shipping = shippingFor(priced.subtotal, settings, priced.isWholesale);
  return NextResponse.json({
    lines: priced.lines.map(({ ageRestricted: _a, sku: _s, ...l }) => l),
    issues: priced.issues,
    subtotal: priced.subtotal,
    shipping,
    total: priced.subtotal + shipping,
    currency: settings.currency,
    freeShippingThreshold: priced.isWholesale ? 0 : settings.freeShippingThreshold,
    isWholesale: priced.isWholesale,
  });
}
