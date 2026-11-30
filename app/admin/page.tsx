import Link from "next/link";
import { AlertTriangle, Building2, Clock, PoundSterling, ShoppingCart, Users } from "lucide-react";
import { db } from "@/lib/db";
import { formatMoney } from "@/lib/money";
import { ORDER_STATUS_LABEL, ORDER_STATUS_TONE } from "@/lib/orders";
import { getSettings } from "@/lib/settings";
import { daysAgo, formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { AdminHeader, Panel, Table, Td } from "@/components/admin/admin-ui";

const PAID: ("PAID" | "PROCESSING" | "SHIPPED" | "DELIVERED")[] = ["PAID", "PROCESSING", "SHIPPED", "DELIVERED"];

export default async function AdminDashboard() {
  const since = daysAgo(30);
  const [settings, revenue, revenue30, orders30, held, customers, pendingApps, lowStock, recent] = await Promise.all([
    getSettings(),
    db.order.aggregate({ where: { status: { in: PAID } }, _sum: { total: true }, _count: true }),
    db.order.aggregate({ where: { status: { in: PAID }, createdAt: { gte: since } }, _sum: { total: true } }),
    db.order.count({ where: { createdAt: { gte: since } } }),
    db.order.count({ where: { status: "AWAITING_VERIFICATION" } }),
    db.user.count({ where: { role: "CUSTOMER" } }),
    db.wholesaleApplication.count({ where: { status: "PENDING" } }),
    db.product.findMany({ where: { isActive: true, stock: { lte: 10 }, variants: { none: {} } }, orderBy: { stock: "asc" }, take: 8, select: { id: true, name: true, stock: true } }),
    db.order.findMany({ orderBy: { createdAt: "desc" }, take: 8, include: { user: { select: { name: true } } } }),
  ]);
  const c = settings.currency;
  const stats = [
    { label: "Revenue (paid orders)", value: formatMoney(revenue._sum.total ?? 0, c), sub: `${revenue._count} orders`, icon: PoundSterling },
    { label: "Revenue, last 30 days", value: formatMoney(revenue30._sum.total ?? 0, c), sub: `${orders30} orders placed`, icon: ShoppingCart },
    { label: "Awaiting age verification", value: String(held), sub: "orders on hold", icon: Clock, href: "/admin/orders?status=AWAITING_VERIFICATION", alert: held > 0 },
    { label: "Customers", value: String(customers), sub: `${pendingApps} trade applications pending`, icon: Users, href: "/admin/customers" },
  ];

  return (
    <div className="space-y-6">
      <AdminHeader title="Dashboard" description={`Overview of ${settings.storeName}`} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ label, value, sub, icon: Icon, href, alert }) => {
          const inner = (
            <div className={`rounded-md border bg-card p-5 ${alert ? "border-warning/50" : ""}`}>
              <div className="flex items-center justify-between text-muted-foreground">
                <p className="text-xs uppercase tracking-wider">{label}</p>
                <Icon className={`size-4 ${alert ? "text-warning" : ""}`} aria-hidden />
              </div>
              <p className="mt-2 text-2xl font-semibold tabular-nums">{value}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">{sub}</p>
            </div>
          );
          return href ? (
            <Link key={label} href={href} className="block hover:opacity-90">
              {inner}
            </Link>
          ) : (
            <div key={label}>{inner}</div>
          );
        })}
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <h2 className="mb-3 font-semibold">Recent orders</h2>
          <Table head={["Order", "Customer", "Date", "Status", "Total"]}>
            {recent.map((o) => (
              <tr key={o.id}>
                <Td>
                  <Link href={`/admin/orders/${o.id}`} className="font-medium text-accent hover:underline">
                    {o.orderNumber}
                  </Link>
                </Td>
                <Td>{o.user.name}</Td>
                <Td className="text-muted-foreground">{formatDate(o.createdAt)}</Td>
                <Td>
                  <Badge tone={ORDER_STATUS_TONE[o.status]}>{ORDER_STATUS_LABEL[o.status]}</Badge>
                </Td>
                <Td className="font-semibold tabular-nums">{formatMoney(o.total, o.currency)}</Td>
              </tr>
            ))}
            {recent.length === 0 && (
              <tr>
                <Td className="text-muted-foreground">No orders yet.</Td>
              </tr>
            )}
          </Table>
        </div>
        <div className="space-y-6">
          <Panel title="Low stock" actions={<AlertTriangle className="size-4 text-warning" aria-hidden />}>
            {lowStock.length ? (
              <ul className="divide-y text-sm">
                {lowStock.map((p) => (
                  <li key={p.id} className="flex justify-between gap-3 py-2">
                    <Link href={`/admin/products/${p.id}`} className="truncate hover:text-accent">
                      {p.name}
                    </Link>
                    <span className={p.stock === 0 ? "font-semibold text-destructive" : "text-warning"}>{p.stock}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">All products are well stocked.</p>
            )}
          </Panel>
          <Panel title="Trade desk" actions={<Building2 className="size-4 text-muted-foreground" aria-hidden />}>
            <p className="text-sm">
              <strong>{pendingApps}</strong> wholesale application{pendingApps === 1 ? "" : "s"} awaiting review.
            </p>
            <Link href="/admin/wholesale" className="mt-2 inline-block text-sm font-medium text-accent hover:underline">
              Review applications
            </Link>
          </Panel>
        </div>
      </div>
    </div>
  );
}
