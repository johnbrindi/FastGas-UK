import type { Metadata } from "next";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/session";
import { logoutAction } from "@/app/actions/auth";
import { AdminNav } from "@/components/admin/admin-nav";

export const metadata: Metadata = { title: { default: "Admin", template: "%s | Admin" }, robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  const [held, apps, enquiries] = await Promise.all([
    db.order.count({ where: { status: "AWAITING_VERIFICATION" } }),
    db.wholesaleApplication.count({ where: { status: "PENDING" } }),
    db.enquiry.count({ where: { status: "NEW" } }),
  ]);
  return (
    <div className="min-h-dvh lg:flex">
      <AdminNav badges={{ "/admin/orders": held, "/admin/wholesale": apps + enquiries }} />
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-end gap-3 border-b bg-card px-6 py-3 text-sm">
          <span className="text-muted-foreground">{admin.email}</span>
          <form action={logoutAction}>
            <button type="submit" className="text-muted-foreground hover:text-destructive">
              Sign out
            </button>
          </form>
        </div>
        <div className="p-4 md:p-8">{children}</div>
      </div>
    </div>
  );
}
