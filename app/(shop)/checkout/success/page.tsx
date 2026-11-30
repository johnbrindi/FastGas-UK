import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, Clock } from "lucide-react";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth/session";
import { formatMoney } from "@/lib/money";
import { ORDER_STATUS_LABEL } from "@/lib/orders";
import { firstParam } from "@/lib/utils";
import { confirmStripeSession } from "@/app/actions/checkout";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = { title: "Order received", robots: { index: false } };

export default async function SuccessPage({ searchParams }: PageProps<"/checkout/success">) {
  const sp = await searchParams;
  const user = await requireUser();
  const orderNumber = firstParam(sp.order);
  const sessionId = firstParam(sp.session_id);
  if (sessionId) {
    try {
      await confirmStripeSession(sessionId, user.id);
    } catch (e) {
      console.error("Stripe confirmation failed", e);
    }
  }
  const order = orderNumber ? await db.order.findFirst({ where: { orderNumber, userId: user.id } }) : null;
  if (!order) notFound();
  const held = order.status === "AWAITING_VERIFICATION";

  return (
    <div className="mx-auto max-w-xl px-4 py-16 text-center">
      {held ? <Clock className="mx-auto size-12 text-warning" aria-hidden /> : <CheckCircle2 className="mx-auto size-12 text-success" aria-hidden />}
      <h1 className="mt-4 font-serif text-3xl font-bold">{order.status === "PAID" ? "Payment received" : "Order received"}</h1>
      <p className="mt-2 text-muted-foreground">
        Order <strong className="text-foreground">{order.orderNumber}</strong> · {formatMoney(order.total, order.currency)}
      </p>
      <p className="mt-1 text-sm">
        Status: <strong>{ORDER_STATUS_LABEL[order.status]}</strong>
      </p>
      <div className="mt-6 rounded-md border bg-card p-5 text-left text-sm leading-relaxed text-muted-foreground">
        {held ? (
          <p>
            Your order contains age-restricted products, so our team will verify your age before it can be paid for and dispatched. We&apos;ll be in touch at{" "}
            <strong className="text-foreground">{order.email}</strong>. You can follow progress in your account.
          </p>
        ) : order.status === "PENDING_PAYMENT" ? (
          <p>
            {order.paymentMethod === "STRIPE"
              ? "Your order is approved for payment. Open the order in your account and choose “Pay now” to complete card payment."
              : "Your order is approved. Bank transfer details are shown on the order page in your account."}
          </p>
        ) : (
          <p>Thank you — we&apos;ll email you when your order ships.</p>
        )}
      </div>
      <div className="mt-8 flex justify-center gap-3">
        <ButtonLink href={`/account/orders/${order.orderNumber}`}>View order</ButtonLink>
        <ButtonLink href="/products" variant="outline">
          Continue shopping
        </ButtonLink>
      </div>
      <p className="mt-6 text-xs text-muted-foreground">
        Questions? <Link href="/contact" className="text-accent hover:underline">Contact us</Link>.
      </p>
    </div>
  );
}
