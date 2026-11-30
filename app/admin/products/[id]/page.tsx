import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { db } from "@/lib/db";
import { firstParam } from "@/lib/utils";
import { deleteProductAction } from "@/app/actions/admin";
import { AdminHeader } from "@/components/admin/admin-ui";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { ProductForm } from "@/components/admin/product-form";

export const metadata = { title: "Edit product" };

export default async function EditProductPage({ params, searchParams }: PageProps<"/admin/products/[id]">) {
  const { id } = await params;
  const created = firstParam((await searchParams).created);
  const [product, categories, brands] = await Promise.all([
    db.product.findUnique({ where: { id }, include: { images: { orderBy: { sortOrder: "asc" } }, variants: { orderBy: { sortOrder: "asc" } } } }),
    db.category.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
    db.brand.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);
  if (!product) notFound();
  const specs = Array.isArray(product.specifications) ? (product.specifications as { label: string; value: string }[]) : [];
  return (
    <div>
      <AdminHeader
        title={product.name}
        description={`SKU ${product.sku}`}
        actions={
          <>
            <Link href={`/products/${product.slug}`} target="_blank" className="inline-flex h-10 items-center gap-1.5 rounded-md border bg-card px-4 text-sm hover:bg-secondary">
              View <ExternalLink className="size-3.5" />
            </Link>
            <form action={deleteProductAction}>
              <input type="hidden" name="id" value={product.id} />
              <ConfirmButton variant="destructive" message={`Delete "${product.name}"? This cannot be undone. Past orders keep their line items.`}>
                Delete
              </ConfirmButton>
            </form>
          </>
        }
      />
      {created && <p className="mb-4 rounded-md border border-success/30 bg-success/5 px-3 py-2 text-sm text-success">Product created.</p>}
      <ProductForm
        categories={categories}
        brands={brands}
        product={{
          id: product.id,
          name: product.name,
          slug: product.slug,
          sku: product.sku,
          shortDescription: product.shortDescription,
          description: product.description,
          categoryId: product.categoryId,
          brandId: product.brandId,
          price: product.price,
          salePrice: product.salePrice,
          wholesalePrice: product.wholesalePrice,
          wholesaleMinQty: product.wholesaleMinQty,
          stock: product.stock,
          isActive: product.isActive,
          isFeatured: product.isFeatured,
          isBestseller: product.isBestseller,
          isNew: product.isNew,
          ageRestricted: product.ageRestricted,
          wholesaleAvailable: product.wholesaleAvailable,
          images: product.images.map((i) => ({ url: i.url, alt: i.alt })),
          variants: product.variants.map((v) => ({ id: v.id, name: v.name, sku: v.sku, price: v.price, salePrice: v.salePrice, stock: v.stock })),
          specifications: specs,
        }}
      />
    </div>
  );
}
