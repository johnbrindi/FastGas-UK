import Link from "next/link";
import { db } from "@/lib/db";
import { firstParam, formatDateTime } from "@/lib/utils";
import { AdminHeader, Empty, Table, Td } from "@/components/admin/admin-ui";

export const metadata = { title: "Compliance log" };

const TYPES = ["AGE_DECLARED", "AGE_VERIFIED", "AGE_REJECTED", "AGE_STATUS_RESET", "USE_DECLARATION", "ORDER_HELD_FOR_VERIFICATION", "CHECKOUT_BLOCKED", "JURISDICTION_BLOCKED"];

export default async function AdminCompliance({ searchParams }: PageProps<"/admin/compliance">) {
  const type = firstParam((await searchParams).type);
  const events = await db.complianceEvent.findMany({
    where: type && TYPES.includes(type) ? { type } : {},
    orderBy: { createdAt: "desc" },
    take: 300,
    include: { user: { select: { id: true, name: true, email: true } }, order: { select: { id: true, orderNumber: true } } },
  });
  return (
    <div>
      <AdminHeader title="Compliance log" description="Audit trail of age declarations, verifications, eligibility declarations and blocked checkouts. Records are append-only." />
      <div className="mb-4 flex flex-wrap gap-1 text-xs">
        <Link href="/admin/compliance" className={`rounded-md border px-2 py-1 ${!type ? "bg-foreground text-background" : "bg-card"}`}>
          All
        </Link>
        {TYPES.map((t) => (
          <Link key={t} href={`/admin/compliance?type=${t}`} className={`rounded-md border px-2 py-1 ${type === t ? "bg-foreground text-background" : "bg-card"}`}>
            {t}
          </Link>
        ))}
      </div>
      {events.length === 0 ? (
        <Empty>No records.</Empty>
      ) : (
        <Table head={["When", "Event", "Customer", "Order", "Detail", "IP"]}>
          {events.map((e) => (
            <tr key={e.id}>
              <Td className="whitespace-nowrap text-muted-foreground">{formatDateTime(e.createdAt)}</Td>
              <Td className="font-medium">{e.type}</Td>
              <Td>
                {e.user ? (
                  <Link href={`/admin/customers/${e.user.id}`} className="hover:text-accent">
                    {e.user.email}
                  </Link>
                ) : (
                  "—"
                )}
              </Td>
              <Td>
                {e.order ? (
                  <Link href={`/admin/orders/${e.order.id}`} className="text-accent hover:underline">
                    {e.order.orderNumber}
                  </Link>
                ) : (
                  "—"
                )}
              </Td>
              <Td className="max-w-xs truncate font-mono text-xs text-muted-foreground">{e.detail ? JSON.stringify(e.detail) : ""}</Td>
              <Td className="text-xs text-muted-foreground">{e.ipAddress ?? "—"}</Td>
            </tr>
          ))}
        </Table>
      )}
    </div>
  );
}
