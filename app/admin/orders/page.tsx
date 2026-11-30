import Link from "next/link";
import type { OrderStatus, Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { formatMoney } from "@/lib/money";
import { ORDER_STATUS_LABEL, ORDER_STATUS_TONE } from "@/lib/orders";
import { firstParam, formatDateTime } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AdminHeader, Empty, TabLinks, Table, Td } from "@/components/admin/admin-ui";

export const metadata = { title: "Orders" };

export default async function AdminOrders({ searchParams }: PageProps<"/admin/orders">) {
  const sp = await searchParams;
  const status = firstParam(sp.status) as OrderStatus | undefined;
  const q = firstParam(sp.q)?.trim();
  const where: Prisma.OrderWhereInput = {
    ...(status && status in ORDER_STATUS_LABEL ? { status } : {}),
    ...(q ? { OR: [{ orderNumber: { contains: q, mode: "insensitive" } }, { email: { contains: q, mode: "insensitive" } }, { shipFullName: { contains: q, mode: "insensitive" } }] } : {}),
  };
  const [orders, counts] = await Promise.all([
    db.order.findMany({ where, orderBy: { createdAt: "desc" }, take: 200, include: { user: { select: { name: true, ageStatus: true } } } }),
    db.order.groupBy({ by: ["status"], _count: true }),
  ]);
  const count = (s: string) => counts.find((c) => c.status === s)?._count ?? 0;
  const tabs = [
    { key: "", href: "/admin/orders", label: "All" },
    ...(Object.keys(ORDER_STATUS_LABEL) as OrderStatus[]).map((s) => ({ key: s, href: `/admin/orders?status=${s}`, label: `${ORDER_STATUS_LABEL[s]} (${count(s)})` })),
  ];
  return (
    <div>
      <AdminHeader title="Orders" />
      <TabLinks tabs={tabs} active={status ?? ""} />
      <form className="mb-4 flex max-w-md gap-2">
        {status && <input type="hidden" name="status" value={status} />}
        <input name="q" defaultValue={q} placeholder="Order number, email or name" className="h-9 flex-1 rounded-md border bg-card px-3 text-sm" />
        <Button size="sm" variant="outline" type="submit">
          Search
        </Button>
      </form>
      {orders.length === 0 ? (
        <Empty>No orders found.</Empty>
      ) : (
        <Table head={["Order", "Customer", "Placed", "Payment", "Status", "Total"]}>
          {orders.map((o) => (
            <tr key={o.id}>
              <Td>
                <Link href={`/admin/orders/${o.id}`} className="font-medium text-accent hover:underline">
                  {o.orderNumber}
                </Link>
                {o.isWholesale && <Badge tone="outline" className="ml-2">Trade</Badge>}
              </Td>
              <Td>
                {o.user.name}
                <p className="text-xs text-muted-foreground">{o.email}</p>
              </Td>
              <Td className="whitespace-nowrap text-muted-foreground">{formatDateTime(o.createdAt)}</Td>
              <Td className="text-muted-foreground">{o.paymentMethod === "STRIPE" ? "Card" : "Bank transfer"}</Td>
              <Td>
                <Badge tone={ORDER_STATUS_TONE[o.status]}>{ORDER_STATUS_LABEL[o.status]}</Badge>
              </Td>
              <Td className="font-semibold tabular-nums">{formatMoney(o.total, o.currency)}</Td>
            </tr>
          ))}
        </Table>
      )}
    </div>
  );
}
