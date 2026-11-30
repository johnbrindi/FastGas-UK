"use server";

import { redirect } from "next/navigation";
import { rateLimit, tooMany } from "@/lib/rate-limit";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/session";
import { logComplianceEvent, meetsMinimumAge } from "@/lib/compliance";
import { markOrderPaid, newOrderNumber } from "@/lib/orders";
import { getStripe, stripeConfigured } from "@/lib/payments/stripe";
import { priceCart, resolveDiscount, shippingFor, type CartLineInput } from "@/lib/pricing";
import { getSettings } from "@/lib/settings";
import { checkoutSchema, fieldErrors, formObject, type FormState } from "@/lib/validation";

export type CheckoutState = FormState & { orderNumber?: string };

class StockError extends Error {}

export async function placeOrderAction(_: CheckoutState, fd: FormData): Promise<CheckoutState> {
  const user = await getCurrentUser();
  if (!user) return { message: "Please sign in to place your order." };
  const limited = rateLimit(`order:${user.id}`, 10, 10 * 60 * 1000);
  if (!limited.ok) return { message: tooMany(limited.retryAfterSec) };

  const parsed = checkoutSchema.safeParse(formObject(fd, ["saveAddress", "confirmAge", "confirmCulinaryUse", "confirmNoMisuse"]));
  if (!parsed.success) return { errors: fieldErrors(parsed.error), message: "Please check the highlighted fields." };
  const data = parsed.data;
  const settings = await getSettings();

  // --- Eligibility checks (server-side, audited) ---
  if (!settings.allowedCountries.includes(data.country)) {
    await logComplianceEvent({ type: "JURISDICTION_BLOCKED", userId: user.id, detail: { country: data.country } });
    return { errors: { country: "We can't deliver to this country." } };
  }
  const fullUser = await db.user.findUniqueOrThrow({ where: { id: user.id }, select: { dateOfBirth: true, ageStatus: true } });
  if (fullUser.ageStatus === "REJECTED") {
    await logComplianceEvent({ type: "CHECKOUT_BLOCKED", userId: user.id, detail: { reason: "age_rejected" } });
    return { message: "We're unable to accept orders from this account. Please contact us." };
  }
  if (!meetsMinimumAge(fullUser.dateOfBirth, settings.minimumAge)) {
    await logComplianceEvent({ type: "CHECKOUT_BLOCKED", userId: user.id, detail: { reason: "age_not_established" } });
    return { message: `You must be ${settings.minimumAge} or over. Please add your date of birth in your account before ordering.` };
  }

  // --- Re-price the cart from the database ---
  let lines: CartLineInput[];
  try {
    lines = JSON.parse(data.cart);
    if (!Array.isArray(lines)) throw new Error();
  } catch {
    return { message: "Your cart could not be read. Please refresh and try again." };
  }
  const priced = await priceCart(lines, user);
  if (priced.lines.length === 0) return { message: "Your cart is empty or its items are no longer available." };
  if (priced.issues.length) {
    return { message: `Your cart has changed: ${priced.issues.map((i) => i.message).join(" ")} Please review your cart and try again.` };
  }

  const { discount, amount: discountTotal, error: discountError } = await resolveDiscount(data.discountCode, priced.subtotal);
  if (discountError) return { errors: { discountCode: discountError } };
  const shippingTotal = shippingFor(priced.subtotal - discountTotal, settings, priced.isWholesale);
  const total = priced.subtotal - discountTotal + shippingTotal;
  const containsRestricted = priced.lines.some((l) => l.ageRestricted);
  const holdForVerification = containsRestricted && settings.requireIdVerification && user.ageStatus !== "VERIFIED";
  if (data.paymentMethod === "STRIPE" && !stripeConfigured()) {
    return { errors: { paymentMethod: "Card payments aren't available yet. Please choose bank transfer." } };
  }

  let order;
  try {
    order = await db.$transaction(
      async (tx) => {
        // Reserve stock atomically; fails if another order took it first.
        for (const line of priced.lines) {
          const res = line.variantId
            ? await tx.productVariant.updateMany({ where: { id: line.variantId, stock: { gte: line.quantity } }, data: { stock: { decrement: line.quantity } } })
            : await tx.product.updateMany({ where: { id: line.productId, stock: { gte: line.quantity } }, data: { stock: { decrement: line.quantity } } });
          if (res.count !== 1) throw new StockError(`${line.name} no longer has enough stock.`);
          await tx.product.update({ where: { id: line.productId }, data: { soldCount: { increment: line.quantity } } });
        }
        if (discount) {
          const used = await tx.discount.updateMany({
            where: { id: discount.id, ...(discount.maxUses !== null ? { usedCount: { lt: discount.maxUses } } : {}) },
            data: { usedCount: { increment: 1 } },
          });
          if (used.count !== 1) throw new StockError("That discount code has just been fully redeemed.");
        }
        const status = holdForVerification ? "AWAITING_VERIFICATION" : "PENDING_PAYMENT";
        const created = await tx.order.create({
          data: {
            orderNumber: newOrderNumber(),
            userId: user.id,
            status,
            email: data.email,
            phone: data.phone,
            shipFullName: data.fullName,
            shipLine1: data.line1,
            shipLine2: data.line2,
            shipCity: data.city,
            shipRegion: data.region,
            shipPostalCode: data.postalCode,
            shipCountry: data.country,
            subtotal: priced.subtotal,
            discountTotal,
            shippingTotal,
            total,
            currency: settings.currency,
            discountCode: discount?.code ?? null,
            paymentMethod: data.paymentMethod,
            isWholesale: priced.isWholesale,
            customerNote: data.customerNote,
            items: {
              create: priced.lines.map((l) => ({
                productId: l.productId,
                variantId: l.variantId,
                name: l.name,
                variantName: l.variantName,
                sku: l.sku,
                unitPrice: l.unitPrice,
                quantity: l.quantity,
                lineTotal: l.lineTotal,
              })),
            },
            events: {
              create: {
                status,
                note: holdForVerification ? "Order received — held until the customer's age is verified." : "Order received.",
              },
            },
            payments: { create: { method: data.paymentMethod, amount: total, currency: settings.currency } },
          },
        });
        await logComplianceEvent({
          tx,
          type: "USE_DECLARATION",
          userId: user.id,
          orderId: created.id,
          detail: { confirmAge: true, confirmCulinaryUse: true, confirmNoMisuse: true, country: data.country },
        });
        if (holdForVerification) {
          await logComplianceEvent({ tx, type: "ORDER_HELD_FOR_VERIFICATION", userId: user.id, orderId: created.id });
        }
        return created;
      },
      { timeout: 30000, maxWait: 10000 },
    );
  } catch (e) {
    if (e instanceof StockError) return { message: e.message };
    console.error("placeOrder failed", e);
    return { message: "We couldn't place your order. Please try again." };
  }

  if (data.saveAddress) {
    const hasDefault = await db.address.count({ where: { userId: user.id, isDefault: true } });
    await db.address.create({
      data: {
        userId: user.id,
        fullName: data.fullName,
        line1: data.line1,
        line2: data.line2,
        city: data.city,
        region: data.region,
        postalCode: data.postalCode,
        country: data.country,
        phone: data.phone,
        isDefault: hasDefault === 0,
      },
    });
  }
  if (!user.phone) await db.user.update({ where: { id: user.id }, data: { phone: data.phone } });

  return { ok: true, orderNumber: order.orderNumber };
}

/** Starts a Stripe Checkout session for an order that is ready for payment. */
export async function payOrderAction(fd: FormData) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const orderNumber = String(fd.get("orderNumber") ?? "");
  const order = await db.order.findFirst({ where: { orderNumber, userId: user.id } });
  if (!order) redirect("/account/orders");
  if (order.status !== "PENDING_PAYMENT" || order.paymentMethod !== "STRIPE") redirect(`/account/orders/${orderNumber}`);
  if (!stripeConfigured()) redirect(`/account/orders/${orderNumber}?payment=unavailable`);

  const settings = await getSettings();
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const session = await getStripe().checkout.sessions.create({
    mode: "payment",
    customer_email: order.email,
    client_reference_id: order.id,
    metadata: { orderId: order.id, orderNumber: order.orderNumber },
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: order.currency.toLowerCase(),
          unit_amount: order.total,
          product_data: { name: `${settings.storeName} order ${order.orderNumber}` },
        },
      },
    ],
    success_url: `${base}/checkout/success?order=${order.orderNumber}&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${base}/account/orders/${order.orderNumber}?payment=cancelled`,
  });
  await db.payment.updateMany({ where: { orderId: order.id, status: "PENDING", method: "STRIPE" }, data: { providerRef: session.id } });
  redirect(session.url!);
}

/** Called from the success page so payment is confirmed even if the webhook hasn't arrived yet. */
export async function confirmStripeSession(sessionId: string, userId: string) {
  if (!stripeConfigured()) return;
  const session = await getStripe().checkout.sessions.retrieve(sessionId);
  const orderId = session.metadata?.orderId;
  if (!orderId || session.payment_status !== "paid") return;
  const order = await db.order.findFirst({ where: { id: orderId, userId } });
  if (!order) return;
  await markOrderPaid(order.id, session.id, session.amount_total ?? 0, session.currency ?? "");
}

export async function cancelOwnOrderAction(fd: FormData) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const orderNumber = String(fd.get("orderNumber") ?? "");
  const order = await db.order.findFirst({ where: { orderNumber, userId: user.id } });
  if (order && ["AWAITING_VERIFICATION", "PENDING_PAYMENT"].includes(order.status)) {
    const { changeOrderStatus } = await import("@/lib/orders");
    await changeOrderStatus(order.id, "CANCELLED", "Cancelled by customer");
  }
  redirect(`/account/orders/${orderNumber}`);
}
