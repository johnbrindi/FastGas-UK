import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/session";
import { formatMoney } from "@/lib/money";
import { ORDER_STATUS_LABEL, ORDER_STATUS_TONE } from "@/lib/orders";
import { ageOn, COUNTRY_NAMES, formatDate, formatDateTime } from "@/lib/utils";
import { setAgeStatusAction, setUserRoleAction, setWholesaleStatusAction } from "@/app/actions/admin";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/form";
import { AdminHeader, Panel } from "@/components/admin/admin-ui";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { ResetLinkForm } from "@/components/admin/reset-link-form";

export const metadata = { title: "Customer" };

export default async function AdminCustomerDetail({ params }: PageProps<"/admin/customers/[id]">) {
  const { id } = await params;
  const [me, user] = await Promise.all([
    getCurrentUser(),
    db.user.findUnique({
      where: { id },
      include: {
        orders: { orderBy: { createdAt: "desc" }, take: 20 },
        addresses: true,
        wholesaleApplications: { orderBy: { createdAt: "desc" } },
        complianceEvents: { orderBy: { createdAt: "desc" }, take: 30 },
      },
    }),
  ]);
  if (!user) notFound();
  const isSelf = me?.id === user.id;

  return (
    <div className="space-y-6">
      <AdminHeader title={user.name} description={`${user.email} · joined ${formatDate(user.createdAt)}`} />
      <div className="grid gap-6 xl:grid-cols-3">
        <div className="space-y-6">
          <Panel title="Age verification">
            <p className="text-sm">
              Status: <Badge tone={user.ageStatus === "VERIFIED" ? "success" : user.ageStatus === "REJECTED" ? "destructive" : "warning"}>{user.ageStatus}</Badge>
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              Declared DOB: {user.dateOfBirth ? `${formatDate(user.dateOfBirth)} (age ${ageOn(user.dateOfBirth)})` : "not provided"}
            </p>
            {user.ageVerifiedAt && (
              <p className="text-sm text-muted-foreground">
                Verified {formatDateTime(user.ageVerifiedAt)} via {user.ageVerificationMethod}
              </p>
            )}
            <form action={setAgeStatusAction} className="mt-4 space-y-2">
              <input type="hidden" name="userId" value={user.id} />
              <Input name="method" placeholder="Verification method (e.g. passport check)" />
              <div className="flex flex-wrap gap-2">
                <Button type="submit" name="status" value="VERIFIED" size="sm" variant="accent">
                  Mark verified
                </Button>
                <Button type="submit" name="status" value="UNVERIFIED" size="sm" variant="outline">
                  Reset
                </Button>
                <Button type="submit" name="status" value="REJECTED" size="sm" variant="destructive">
                  Reject
                </Button>
              </div>
            </form>
          </Panel>

          <Panel title="Trade account">
            <p className="text-sm">
              Status: <Badge tone={user.wholesaleStatus === "APPROVED" ? "accent" : "muted"}>{user.wholesaleStatus}</Badge>
              {user.companyName && <span className="ml-2 text-muted-foreground">{user.companyName}</span>}
            </p>
            <form action={setWholesaleStatusAction} className="mt-3 flex flex-wrap gap-2">
              <input type="hidden" name="userId" value={user.id} />
              <Button type="submit" name="status" value="APPROVED" size="sm" variant="outline">
                Approve trade pricing
              </Button>
              <Button type="submit" name="status" value="NONE" size="sm" variant="ghost">
                Remove
              </Button>
            </form>
          </Panel>

          <Panel title="Role">
            <p className="text-sm">{user.role === "ADMIN" ? "Administrator" : "Customer"}</p>
            {isSelf ? (
              <p className="mt-2 text-xs text-muted-foreground">You can&apos;t change your own role.</p>
            ) : (
              <form action={setUserRoleAction} className="mt-3">
                <input type="hidden" name="userId" value={user.id} />
                <input type="hidden" name="role" value={user.role === "ADMIN" ? "CUSTOMER" : "ADMIN"} />
                <ConfirmButton size="sm" variant="outline" message={user.role === "ADMIN" ? "Remove admin access?" : "Grant full admin access to this user?"}>
                  {user.role === "ADMIN" ? "Remove admin access" : "Make admin"}
                </ConfirmButton>
              </form>
            )}
          </Panel>

          <Panel title="Password reset">
            <p className="mb-3 text-sm text-muted-foreground">Customers who forget their password contact you on WhatsApp. Create a link here and send it to them.</p>
            <ResetLinkForm userId={user.id} />
          </Panel>

          <Panel title="Addresses">
            {user.addresses.length ? (
              <ul className="space-y-2 text-sm text-muted-foreground">
                {user.addresses.map((a) => (
                  <li key={a.id}>
                    {a.fullName}, {a.line1}, {a.city} {a.postalCode}, {COUNTRY_NAMES[a.country] ?? a.country}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">None saved.</p>
            )}
          </Panel>
        </div>

        <div className="space-y-6 xl:col-span-2">
          <Panel title="Orders">
            {user.orders.length ? (
              <ul className="divide-y text-sm">
                {user.orders.map((o) => (
                  <li key={o.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                    <Link href={`/admin/orders/${o.id}`} className="font-medium text-accent hover:underline">
                      {o.orderNumber}
                    </Link>
                    <span className="text-muted-foreground">{formatDate(o.createdAt)}</span>
                    <Badge tone={ORDER_STATUS_TONE[o.status]}>{ORDER_STATUS_LABEL[o.status]}</Badge>
                    <span className="font-semibold">{formatMoney(o.total, o.currency)}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">No orders.</p>
            )}
          </Panel>
          <Panel title="Compliance history">
            {user.complianceEvents.length ? (
              <ul className="space-y-2 text-sm">
                {user.complianceEvents.map((e) => (
                  <li key={e.id} className="rounded border bg-background px-3 py-2">
                    <span className="font-medium">{e.type}</span>
                    <span className="text-xs text-muted-foreground"> · {formatDateTime(e.createdAt)}</span>
                    {e.detail ? <pre className="mt-1 overflow-x-auto text-xs text-muted-foreground">{JSON.stringify(e.detail)}</pre> : null}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">No records.</p>
            )}
          </Panel>
        </div>
      </div>
    </div>
  );
}
