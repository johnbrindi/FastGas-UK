import { db } from "@/lib/db";
import { deleteCategoryAction, saveBrandAction, saveCategoryAction } from "@/app/actions/admin";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/submit-button";
import { ActionForm, AdminField } from "@/components/admin/action-form";
import { AdminHeader, Panel } from "@/components/admin/admin-ui";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { ImageField } from "@/components/admin/image-field";

export const metadata = { title: "Categories" };

type Cat = { id: string; name: string; slug: string; description: string | null; imageUrl: string | null; sortOrder: number };

function CategoryFields({ c }: { c?: Cat }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <input type="hidden" name="id" value={c?.id ?? ""} />
      <AdminField name="name" label="Name">
        <Input name="name" defaultValue={c?.name} />
      </AdminField>
      <AdminField name="slug" label="Slug" hint="Blank = generated from name">
        <Input name="slug" defaultValue={c?.slug} />
      </AdminField>
      <AdminField name="description" label="Description" className="sm:col-span-2">
        <Textarea name="description" rows={2} defaultValue={c?.description ?? ""} />
      </AdminField>
      <AdminField name="imageUrl" label="Image">
        <ImageField name="imageUrl" defaultValue={c?.imageUrl} />
      </AdminField>
      <AdminField name="sortOrder" label="Sort order">
        <Input name="sortOrder" inputMode="numeric" defaultValue={c?.sortOrder ?? 0} />
      </AdminField>
      <div>
        <SubmitButton size="sm" pendingText="Saving…">
          {c ? "Save" : "Create category"}
        </SubmitButton>
      </div>
    </div>
  );
}

export default async function AdminCategories() {
  const [categories, brands] = await Promise.all([
    db.category.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }], include: { _count: { select: { products: true } } } }),
    db.brand.findMany({ orderBy: { name: "asc" }, include: { _count: { select: { products: true } } } }),
  ]);
  return (
    <div className="space-y-6">
      <AdminHeader title="Categories & brands" />
      <div className="grid gap-6 xl:grid-cols-3">
        <div className="space-y-3 xl:col-span-2">
          {categories.map((c) => (
            <details key={c.id} className="rounded-md border bg-card">
              <summary className="flex cursor-pointer items-center justify-between gap-3 px-5 py-3 text-sm">
                <span className="font-medium">{c.name}</span>
                <span className="text-xs text-muted-foreground">
                  /{c.slug} · {c._count.products} products
                </span>
              </summary>
              <div className="border-t p-5">
                <ActionForm action={saveCategoryAction}>
                  <CategoryFields c={c} />
                </ActionForm>
                <form action={deleteCategoryAction} className="mt-3 border-t pt-3">
                  <input type="hidden" name="id" value={c.id} />
                  <ConfirmButton variant="ghost" size="sm" className="text-destructive" message={`Delete "${c.name}"? Its ${c._count.products} products will become uncategorised.`}>
                    Delete category
                  </ConfirmButton>
                </form>
              </div>
            </details>
          ))}
          <Panel title="New category">
            <ActionForm action={saveCategoryAction} resetOnSuccess>
              <CategoryFields />
            </ActionForm>
          </Panel>
        </div>
        <Panel title="Brands">
          <ul className="mb-4 divide-y text-sm">
            {brands.map((b) => (
              <li key={b.id} className="flex justify-between py-2">
                {b.name} <span className="text-muted-foreground">{b._count.products}</span>
              </li>
            ))}
          </ul>
          <form action={saveBrandAction} className="flex gap-2">
            <Input name="name" placeholder="New brand name" aria-label="New brand name" />
            <Button type="submit" variant="outline">
              Add
            </Button>
          </form>
        </Panel>
      </div>
    </div>
  );
}
