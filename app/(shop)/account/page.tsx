import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth/session";
import { formatMoney } from "@/lib/money";
import { ORDER_STATUS_LABEL, ORDER_STATUS_TONE } from "@/lib/orders";
import { formatDate, firstParam } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { ChangePasswordForm, ProfileForm } from "@/components/account/account-forms";

export const metadata: Metadata = { title: "My account" };

const AGE_LABEL = { UNVERIFIED: "Not yet verified", PENDING: "Verification pending", VERIFIED: "Verified", REJECTED: "Not approved" } as const;
const WHOLESALE_LABEL = { NONE: "Not applied", PENDING: "Application under review", APPROVED: "Approved trade account", REJECTED: "Application declined" } as const;

export default async function AccountPage({ searchParams }: PageProps<"/account">) {
  const user = await requireUser("/account");
  const denied = firstParam((await searchParams).denied);
  const recent = await db.order.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 3 });

  return (
    <div className="space-y-6">
      {denied && <p className="rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">You don&apos;t have permission to view that page.</p>}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-md border bg-card p-5">
          <p className="text-xs uppercase tracking-wider text-muted-foreground">Age verification</p>
          <p className="mt-1 font-semibold">{AGE_LABEL[user.ageStatus]}</p>
          <p className="mt-1 text-xs text-muted-foreground">Our team verifies age before restricted orders are approved for payment.</p>
        </div>
        <div className="rounded-md border bg-card p-5">
          <p className="text-xs uppercase tracking-wider text-muted-foreground">Trade account</p>
          <p className="mt-1 font-semibold">{WHOLESALE_LABEL[user.wholesaleStatus]}</p>
          {user.wholesaleStatus === "NONE" || user.wholesaleStatus === "REJECTED" ? (
            <Link href="/wholesale#apply" className="mt-1 inline-block text-xs font-medium text-accent hover:underline">
              Apply for trade pricing
            </Link>
          ) : null}
        </div>
      </div>

      <section className="rounded-md border bg-card p-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-serif text-xl font-semibold">Recent orders</h2>
          <Link href="/account/orders" className="text-sm text-accent hover:underline">
            View all
          </Link>
        </div>
        {recent.length ? (
          <ul className="divide-y text-sm">
            {recent.map((o) => (
              <li key={o.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <Link href={`/account/orders/${o.orderNumber}`} className="font-medium hover:text-accent">
                  {o.orderNumber}
                </Link>
                <span className="text-muted-foreground">{formatDate(o.createdAt)}</span>
                <Badge tone={ORDER_STATUS_TONE[o.status]}>{ORDER_STATUS_LABEL[o.status]}</Badge>
                <span className="font-semibold">{formatMoney(o.total, o.currency)}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">You haven&apos;t placed any orders yet.</p>
        )}
      </section>

      <section className="rounded-md border bg-card p-5">
        <h2 className="mb-4 font-serif text-xl font-semibold">Profile</h2>
        <ProfileForm
          user={{
            name: user.name,
            email: user.email,
            phone: user.phone ?? "",
            companyName: user.companyName ?? "",
            dateOfBirth: user.dateOfBirth ? user.dateOfBirth.toISOString().slice(0, 10) : null,
          }}
        />
      </section>

      <section className="rounded-md border bg-card p-5">
        <h2 className="mb-4 font-serif text-xl font-semibold">Change password</h2>
        <ChangePasswordForm />
      </section>
    </div>
  );
}
