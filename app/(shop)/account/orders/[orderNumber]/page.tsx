import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth/session";
import { formatMoney } from "@/lib/money";
import { ORDER_STATUS_LABEL, ORDER_STATUS_TONE } from "@/lib/orders";
import { stripeConfigured } from "@/lib/payments/stripe";
import { getSettings } from "@/lib/settings";
import { COUNTRY_NAMES, firstParam, formatDateTime } from "@/lib/utils";
import { cancelOwnOrderAction, payOrderAction } from "@/app/actions/checkout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { OrderTimeline } from "@/components/account/order-timeline";

export const metadata: Metadata = { title: "Order details", robots: { index: false } };

export default async function OrderDetailPage({ params, searchParams }: PageProps<"/account/orders/[orderNumber]">) {
  const { orderNumber } = await params;
  const payment = firstParam((await searchParams).payment);
  const user = await requireUser(`/account/orders/${orderNumber}`);
  const [order, settings] = await Promise.all([
    db.order.findFirst({ where: { orderNumber, userId: user.id }, include: { items: true, events: { orderBy: { createdAt: "asc" } } } }),
    getSettings(),
  ]);
  if (!order) notFound();
  const canPayCard = order.status === "PENDING_PAYMENT" && order.paymentMethod === "STRIPE";
  const canCancel = order.status === "AWAITING_VERIFICATION" || order.status === "PENDING_PAYMENT";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link href="/account/orders" className="text-xs text-muted-foreground hover:text-foreground">
            ← All orders
          </Link>
          <h2 className="mt-1 font-serif text-2xl font-semibold">Order {order.orderNumber}</h2>
          <p className="text-sm text-muted-foreground">Placed {formatDateTime(order.createdAt)}</p>
        </div>
        <Badge tone={ORDER_STATUS_TONE[order.status]} className="text-xs">
          {ORDER_STATUS_LABEL[order.status]}
        </Badge>
      </div>

      {payment === "cancelled" && <p className="rounded-md border border-warning/30 bg-warning/5 px-3 py-2 text-sm text-warning">Payment was cancelled. You can try again below.</p>}
      {payment === "unavailable" && <p className="rounded-md border border-warning/30 bg-warning/5 px-3 py-2 text-sm text-warning">Card payments are not configured yet. Please contact us.</p>}

      {order.status === "AWAITING_VERIFICATION" && (
        <div className="rounded-md border border-warning/30 bg-warning/5 p-4 text-sm">
          <p className="font-medium text-warning">Awaiting age verification</p>
          <p className="mt-1 text-muted-foreground">This order contains age-restricted products. Our team will verify your age before payment is requested. No payment has been taken.</p>
        </div>
      )}
      {order.status === "PENDING_PAYMENT" && order.paymentMethod === "BANK_TRANSFER" && (
        <div className="rounded-md border border-accent/30 bg-accent/5 p-4 text-sm">
          <p className="font-medium">Pay by bank transfer</p>
          <p className="mt-1 whitespace-pre-line text-muted-foreground">{settings.bankTransferDetails}</p>
          <p className="mt-2">
            Reference: <strong>{order.orderNumber}</strong> · Amount: <strong>{formatMoney(order.total, order.currency)}</strong>
          </p>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {canPayCard && (
          <form action={payOrderAction}>
            <input type="hidden" name="orderNumber" value={order.orderNumber} />
            <Button type="submit" variant="accent" disabled={!stripeConfigured()}>
              Pay now {formatMoney(order.total, order.currency)}
            </Button>
          </form>
        )}
        {canCancel && (
          <form action={cancelOwnOrderAction}>
            <input type="hidden" name="orderNumber" value={order.orderNumber} />
            <Button type="submit" variant="outline">
              Cancel order
            </Button>
          </form>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="rounded-md border bg-card p-5 lg:col-span-2">
          <h3 className="mb-3 font-semibold">Items</h3>
          <ul className="divide-y text-sm">
            {order.items.map((i) => (
              <li key={i.id} className="flex justify-between gap-3 py-3">
                <div>
                  <p className="font-medium">{i.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {i.variantName ? `${i.variantName} · ` : ""}
                    {i.quantity} × {formatMoney(i.unitPrice, order.currency)} · SKU {i.sku}
                  </p>
                </div>
                <span className="font-semibold">{formatMoney(i.lineTotal, order.currency)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-3 space-y-1 border-t pt-3 text-sm">
            <div className="flex justify-between"><dt className="text-muted-foreground">Subtotal</dt><dd>{formatMoney(order.subtotal, order.currency)}</dd></div>
            {order.discountTotal > 0 && (
              <div className="flex justify-between text-accent"><dt>Discount {order.discountCode && `(${order.discountCode})`}</dt><dd>−{formatMoney(order.discountTotal, order.currency)}</dd></div>
            )}
            <div className="flex justify-between"><dt className="text-muted-foreground">Delivery</dt><dd>{order.shippingTotal ? formatMoney(order.shippingTotal, order.currency) : "Free"}</dd></div>
            <div className="flex justify-between text-base font-semibold"><dt>Total</dt><dd>{formatMoney(order.total, order.currency)}</dd></div>
          </dl>
        </section>
        <div className="space-y-6">
          <section className="rounded-md border bg-card p-5 text-sm">
            <h3 className="mb-2 font-semibold">Delivery to</h3>
            <p className="text-muted-foreground">
              {order.shipFullName}<br />
              {order.shipLine1}<br />
              {order.shipLine2 && <>{order.shipLine2}<br /></>}
              {order.shipCity} {order.shipPostalCode}<br />
              {COUNTRY_NAMES[order.shipCountry] ?? order.shipCountry}
            </p>
            <p className="mt-2 text-xs text-muted-foreground">Payment: {order.paymentMethod === "STRIPE" ? "Card" : "Bank transfer"}</p>
          </section>
          <section className="rounded-md border bg-card p-5">
            <h3 className="mb-3 text-sm font-semibold">Order tracking</h3>
            <OrderTimeline events={order.events} />
          </section>
        </div>
      </div>
    </div>
  );
}
