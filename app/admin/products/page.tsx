import Image from "next/image";
import Link from "next/link";
import { Plus } from "lucide-react";
import { db } from "@/lib/db";
import { formatMoney, toMajor } from "@/lib/money";
import { getSettings } from "@/lib/settings";
import { firstParam } from "@/lib/utils";
import { quickUpdateProductAction } from "@/app/actions/admin";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { AdminHeader, Empty, Table, Td } from "@/components/admin/admin-ui";

export const metadata = { title: "Products" };

export default async function AdminProducts({ searchParams }: PageProps<"/admin/products">) {
  const sp = await searchParams;
  const q = firstParam(sp.q)?.trim();
  const deleted = firstParam(sp.deleted);
  const [settings, products] = await Promise.all([
    getSettings(),
    db.product.findMany({
      where: q ? { OR: [{ name: { contains: q, mode: "insensitive" } }, { sku: { contains: q, mode: "insensitive" } }] } : {},
      orderBy: { updatedAt: "desc" },
      include: { category: { select: { name: true } }, images: { take: 1, orderBy: { sortOrder: "asc" } }, _count: { select: { variants: true } } },
    }),
  ]);
  return (
    <div>
      <AdminHeader
        title="Products"
        description={`${products.length} product${products.length === 1 ? "" : "s"}`}
        actions={
          <ButtonLink href="/admin/products/new">
            <Plus className="size-4" /> New product
          </ButtonLink>
        }
      />
      {deleted && <p className="mb-4 rounded-md border border-success/30 bg-success/5 px-3 py-2 text-sm text-success">Product deleted.</p>}
      <form className="mb-4 flex max-w-md gap-2">
        <input name="q" defaultValue={q} placeholder="Search by name or SKU" className="h-9 flex-1 rounded-md border bg-card px-3 text-sm" />
        <Button size="sm" variant="outline" type="submit">
          Search
        </Button>
      </form>
      {products.length === 0 ? (
        <Empty>No products found.</Empty>
      ) : (
        <Table head={["", "Product", "Category", "Price", "Stock", "Status", "Quick edit"]}>
          {products.map((p) => (
            <tr key={p.id}>
              <Td>
                <div className="relative size-10 overflow-hidden rounded bg-secondary">
                  {p.images[0] && <Image src={p.images[0].url} alt="" fill sizes="40px" className="object-contain" />}
                </div>
              </Td>
              <Td>
                <Link href={`/admin/products/${p.id}`} className="font-medium hover:text-accent">
                  {p.name}
                </Link>
                <p className="text-xs text-muted-foreground">
                  {p.sku}
                  {p._count.variants ? ` · ${p._count.variants} variants` : ""}
                </p>
              </Td>
              <Td className="text-muted-foreground">{p.category?.name ?? "—"}</Td>
              <Td className="whitespace-nowrap tabular-nums">
                {formatMoney(p.salePrice ?? p.price, settings.currency)}
                {p.salePrice !== null && <span className="ml-1 text-xs text-muted-foreground line-through">{formatMoney(p.price, settings.currency)}</span>}
              </Td>
              <Td className={p.stock === 0 && !p._count.variants ? "font-semibold text-destructive" : ""}>{p._count.variants ? "per variant" : p.stock}</Td>
              <Td>
                <div className="flex flex-wrap gap-1">
                  {p.isActive ? <Badge tone="success">Live</Badge> : <Badge tone="muted">Hidden</Badge>}
                  {p.isFeatured && <Badge tone="outline">Featured</Badge>}
                </div>
              </Td>
              <Td>
                <form action={quickUpdateProductAction} className="flex items-center gap-1.5">
                  <input type="hidden" name="id" value={p.id} />
                  <input name="price" defaultValue={toMajor(p.price)} aria-label={`Price for ${p.name}`} className="h-8 w-20 rounded border bg-card px-2 text-xs" />
                  {!p._count.variants && <input name="stock" defaultValue={p.stock} aria-label={`Stock for ${p.name}`} className="h-8 w-16 rounded border bg-card px-2 text-xs" />}
                  <Button size="sm" variant="outline" type="submit">
                    Save
                  </Button>
                </form>
              </Td>
            </tr>
          ))}
        </Table>
      )}
    </div>
  );
}
