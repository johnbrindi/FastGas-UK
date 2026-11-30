import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { formatMoney } from "@/lib/money";
import { NEXT_STATUSES, ORDER_STATUS_LABEL, ORDER_STATUS_TONE } from "@/lib/orders";
import { COUNTRY_NAMES, formatDate, formatDateTime } from "@/lib/utils";
import { markBankTransferPaidAction, setAgeStatusAction, updateOrderStatusAction } from "@/app/actions/admin";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/submit-button";
import { ActionForm, AdminField } from "@/components/admin/action-form";
import { AdminHeader, Panel } from "@/components/admin/admin-ui";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { OrderTimeline } from "@/components/account/order-timeline";

export const metadata = { title: "Order" };

export default async function AdminOrderDetail({ params }: PageProps<"/admin/orders/[id]">) {
  const { id } = await params;
  const order = await db.order.findUnique({
    where: { id },
    include: {
      items: true,
      payments: { orderBy: { createdAt: "asc" } },
      events: { orderBy: { createdAt: "asc" } },
      user: true,
      complianceEvents: { orderBy: { createdAt: "asc" } },
    },
  });
  if (!order) notFound();
  const next = NEXT_STATUSES[order.status];
  const c = order.currency;

  return (
    <div className="space-y-6">
      <AdminHeader
        title={`Order ${order.orderNumber}`}
        description={`Placed ${formatDateTime(order.createdAt)}`}
        actions={<Badge tone={ORDER_STATUS_TONE[order.status]} className="text-xs">{ORDER_STATUS_LABEL[order.status]}</Badge>}
      />

      {order.status === "AWAITING_VERIFICATION" && (
        <Panel className="border-warning/50 bg-warning/5" title="Age verification required">
          <p className="text-sm text-muted-foreground">
            This order contains age-restricted products and the customer is <strong>{order.user.ageStatus.toLowerCase()}</strong>. Verify the customer&apos;s age (e.g. ID check via your
            verification provider, or a document check) before releasing it for payment. Verifying the customer releases all of their held orders.
          </p>
          <p className="mt-2 text-sm">
            Declared date of birth: <strong>{order.user.dateOfBirth ? formatDate(order.user.dateOfBirth) : "not provided"}</strong>
          </p>
          <div className="mt-4 flex flex-wrap items-end gap-2">
            <form action={setAgeStatusAction} className="flex flex-wrap items-end gap-2">
              <input type="hidden" name="userId" value={order.userId} />
              <input type="hidden" name="status" value="VERIFIED" />
              <label className="text-xs">
                <span className="mb-1 block text-muted-foreground">Verification method</span>
                <Input name="method" placeholder="e.g. passport check, Yoti" className="h-9 w-56" />
              </label>
              <Button type="submit" variant="accent" size="sm" className="h-9">
                Mark customer as age verified
              </Button>
            </form>
            <form action={setAgeStatusAction}>
              <input type="hidden" name="userId" value={order.userId} />
              <input type="hidden" name="status" value="REJECTED" />
              <ConfirmButton variant="destructive" size="sm" className="h-9" message="Reject this customer's age verification? Their open orders will be cancelled.">
                Reject
              </ConfirmButton>
            </form>
          </div>
        </Panel>
      )}

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          <Panel title="Items">
            <ul className="divide-y text-sm">
              {order.items.map((i) => (
                <li key={i.id} className="flex justify-between gap-3 py-2.5">
                  <div>
                    {i.productId ? (
                      <Link href={`/admin/products/${i.productId}`} className="font-medium hover:text-accent">
                        {i.name}
                      </Link>
                    ) : (
                      <span className="font-medium">{i.name}</span>
                    )}
                    <p className="text-xs text-muted-foreground">
                      {i.variantName ? `${i.variantName} · ` : ""}SKU {i.sku} · {i.quantity} × {formatMoney(i.unitPrice, c)}
                    </p>
                  </div>
                  <span className="font-semibold tabular-nums">{formatMoney(i.lineTotal, c)}</span>
                </li>
              ))}
            </ul>
            <dl className="mt-3 space-y-1 border-t pt-3 text-sm">
              <div className="flex justify-between"><dt className="text-muted-foreground">Subtotal</dt><dd>{formatMoney(order.subtotal, c)}</dd></div>
              {order.discountTotal > 0 && <div className="flex justify-between"><dt className="text-muted-foreground">Discount ({order.discountCode})</dt><dd>−{formatMoney(order.discountTotal, c)}</dd></div>}
              <div className="flex justify-between"><dt className="text-muted-foreground">Delivery</dt><dd>{formatMoney(order.shippingTotal, c)}</dd></div>
              <div className="flex justify-between text-base font-semibold"><dt>Total</dt><dd>{formatMoney(order.total, c)}</dd></div>
            </dl>
          </Panel>

          <Panel title="Update status">
            {next.length === 0 ? (
              <p className="text-sm text-muted-foreground">This order is closed.</p>
            ) : (
              <ActionForm action={updateOrderStatusAction} className="grid gap-3 sm:grid-cols-3">
                <input type="hidden" name="id" value={order.id} />
                <AdminField name="status" label="New status">
                  <Select id="status" name="status">
                    {next.map((s) => (
                      <option key={s} value={s}>
                        {ORDER_STATUS_LABEL[s]}
                      </option>
                    ))}
                  </Select>
                </AdminField>
                <AdminField name="note" label="Note (shown to customer)" className="sm:col-span-2">
                  <Input id="note" name="note" placeholder="e.g. Tracking number RM123456789GB" />
                </AdminField>
                <div>
                  <SubmitButton pendingText="Updating…">Update status</SubmitButton>
                </div>
              </ActionForm>
            )}
            {order.status === "PENDING_PAYMENT" && order.paymentMethod === "BANK_TRANSFER" && (
              <form action={markBankTransferPaidAction} className="mt-4 border-t pt-4">
                <input type="hidden" name="id" value={order.id} />
                <ConfirmButton variant="accent" message={`Confirm you have received ${formatMoney(order.total, c)} by bank transfer for ${order.orderNumber}?`}>
                  Mark bank transfer received
                </ConfirmButton>
              </form>
            )}
          </Panel>

          <Panel title="Compliance records">
            {order.complianceEvents.length ? (
              <ul className="space-y-2 text-sm">
                {order.complianceEvents.map((e) => (
                  <li key={e.id} className="rounded border bg-background px-3 py-2">
                    <span className="font-medium">{e.type}</span> <span className="text-xs text-muted-foreground">· {formatDateTime(e.createdAt)} · IP {e.ipAddress ?? "—"}</span>
                    {e.detail ? <pre className="mt-1 overflow-x-auto text-xs text-muted-foreground">{JSON.stringify(e.detail)}</pre> : null}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">No records.</p>
            )}
          </Panel>
        </div>

        <div className="space-y-6">
          <Panel title="Customer">
            <p className="text-sm font-medium">
              <Link href={`/admin/customers/${order.userId}`} className="hover:text-accent">
                {order.user.name}
              </Link>
            </p>
            <p className="text-sm text-muted-foreground">{order.email}</p>
            <p className="text-sm text-muted-foreground">{order.phone}</p>
            <div className="mt-2 flex flex-wrap gap-1">
              <Badge tone={order.user.ageStatus === "VERIFIED" ? "success" : "warning"}>Age: {order.user.ageStatus}</Badge>
              {order.isWholesale && <Badge tone="outline">Trade order</Badge>}
            </div>
          </Panel>
          <Panel title="Delivery address">
            <p className="text-sm text-muted-foreground">
              {order.shipFullName}<br />
              {order.shipLine1}<br />
              {order.shipLine2 && <>{order.shipLine2}<br /></>}
              {order.shipCity} {order.shipRegion}<br />
              {order.shipPostalCode}<br />
              {COUNTRY_NAMES[order.shipCountry] ?? order.shipCountry}
            </p>
            {order.customerNote && <p className="mt-3 rounded bg-secondary p-2 text-xs">Note: {order.customerNote}</p>}
          </Panel>
          <Panel title="Payments">
            <ul className="space-y-1 text-sm">
              {order.payments.map((p) => (
                <li key={p.id} className="flex justify-between">
                  <span>{p.method === "STRIPE" ? "Card" : "Bank transfer"}</span>
                  <Badge tone={p.status === "SUCCEEDED" ? "success" : p.status === "FAILED" ? "destructive" : "muted"}>{p.status}</Badge>
                </li>
              ))}
            </ul>
          </Panel>
          <Panel title="Timeline">
            <OrderTimeline events={order.events} />
          </Panel>
        </div>
      </div>
    </div>
  );
}
