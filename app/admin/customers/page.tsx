import Link from "next/link";
import { db } from "@/lib/db";
import { firstParam, formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AdminHeader, Empty, Table, Td } from "@/components/admin/admin-ui";

export const metadata = { title: "Customers" };

export default async function AdminCustomers({ searchParams }: PageProps<"/admin/customers">) {
  const q = firstParam((await searchParams).q)?.trim();
  const users = await db.user.findMany({
    where: q ? { OR: [{ name: { contains: q, mode: "insensitive" } }, { email: { contains: q, mode: "insensitive" } }, { companyName: { contains: q, mode: "insensitive" } }] } : {},
    orderBy: { createdAt: "desc" },
    take: 200,
    include: { _count: { select: { orders: true } } },
  });
  return (
    <div>
      <AdminHeader title="Customers" description={`${users.length} account${users.length === 1 ? "" : "s"}`} />
      <form className="mb-4 flex max-w-md gap-2">
        <input name="q" defaultValue={q} placeholder="Name, email or company" className="h-9 flex-1 rounded-md border bg-card px-3 text-sm" />
        <Button size="sm" variant="outline" type="submit">
          Search
        </Button>
      </form>
      {users.length === 0 ? (
        <Empty>No customers found.</Empty>
      ) : (
        <Table head={["Name", "Joined", "Orders", "Age", "Trade", "Role"]}>
          {users.map((u) => (
            <tr key={u.id}>
              <Td>
                <Link href={`/admin/customers/${u.id}`} className="font-medium hover:text-accent">
                  {u.name}
                </Link>
                <p className="text-xs text-muted-foreground">{u.email}</p>
              </Td>
              <Td className="text-muted-foreground">{formatDate(u.createdAt)}</Td>
              <Td>{u._count.orders}</Td>
              <Td>
                <Badge tone={u.ageStatus === "VERIFIED" ? "success" : u.ageStatus === "REJECTED" ? "destructive" : "warning"}>{u.ageStatus}</Badge>
              </Td>
              <Td>{u.wholesaleStatus === "NONE" ? <span className="text-muted-foreground">—</span> : <Badge tone={u.wholesaleStatus === "APPROVED" ? "accent" : "muted"}>{u.wholesaleStatus}</Badge>}</Td>
              <Td>{u.role === "ADMIN" ? <Badge>Admin</Badge> : <span className="text-muted-foreground">Customer</span>}</Td>
            </tr>
          ))}
        </Table>
      )}
    </div>
  );
}
