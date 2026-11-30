import { db } from "@/lib/db";
import { deleteBannerAction, saveBannerAction } from "@/app/actions/admin";
import { Badge } from "@/components/ui/badge";
import { Checkbox, Input, Select } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/submit-button";
import { ActionForm, AdminField } from "@/components/admin/action-form";
import { AdminHeader, Panel } from "@/components/admin/admin-ui";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { ImageField } from "@/components/admin/image-field";

export const metadata = { title: "Banners" };

type B = Awaited<ReturnType<typeof db.banner.findMany>>[number];

function BannerFields({ b }: { b?: B }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <input type="hidden" name="id" value={b?.id ?? ""} />
      <AdminField name="placement" label="Placement">
        <Select name="placement" defaultValue={b?.placement ?? "ANNOUNCEMENT"}>
          <option value="ANNOUNCEMENT">Announcement bar</option>
          <option value="HERO">Homepage hero</option>
        </Select>
      </AdminField>
      <AdminField name="title" label="Title / message">
        <Input name="title" defaultValue={b?.title} />
      </AdminField>
      <AdminField name="subtitle" label="Subtitle (hero only)" className="sm:col-span-2">
        <Input name="subtitle" defaultValue={b?.subtitle ?? ""} />
      </AdminField>
      <AdminField name="linkUrl" label="Link URL">
        <Input name="linkUrl" defaultValue={b?.linkUrl ?? ""} placeholder="/products" />
      </AdminField>
      <AdminField name="linkLabel" label="Link label">
        <Input name="linkLabel" defaultValue={b?.linkLabel ?? ""} />
      </AdminField>
      <AdminField name="imageUrl" label="Background image (hero only)">
        <ImageField name="imageUrl" defaultValue={b?.imageUrl} />
      </AdminField>
      <div className="space-y-3">
        <AdminField name="sortOrder" label="Sort order">
          <Input name="sortOrder" inputMode="numeric" defaultValue={b?.sortOrder ?? 0} />
        </AdminField>
        <Checkbox name="isActive" label="Active" defaultChecked={b?.isActive ?? true} />
        <SubmitButton size="sm" pendingText="Saving…">
          {b ? "Save" : "Create banner"}
        </SubmitButton>
      </div>
    </div>
  );
}

export default async function AdminBanners() {
  const banners = await db.banner.findMany({ orderBy: [{ placement: "asc" }, { sortOrder: "asc" }] });
  return (
    <div className="space-y-4">
      <AdminHeader title="Promotional banners" description="Announcement bar messages rotate every few seconds; the first active hero banner is shown on the homepage." />
      {banners.map((b) => (
        <details key={b.id} className="rounded-md border bg-card">
          <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-3 px-5 py-3 text-sm">
            <span className="font-medium">{b.title}</span>
            <span className="flex gap-1">
              <Badge tone="outline">{b.placement}</Badge>
              {b.isActive ? <Badge tone="success">Active</Badge> : <Badge tone="muted">Off</Badge>}
            </span>
          </summary>
          <div className="border-t p-5">
            <ActionForm action={saveBannerAction}>
              <BannerFields b={b} />
            </ActionForm>
            <form action={deleteBannerAction} className="mt-3 border-t pt-3">
              <input type="hidden" name="id" value={b.id} />
              <ConfirmButton variant="ghost" size="sm" className="text-destructive" message="Delete this banner?">
                Delete
              </ConfirmButton>
            </form>
          </div>
        </details>
      ))}
      <Panel title="New banner">
        <ActionForm action={saveBannerAction} resetOnSuccess>
          <BannerFields />
        </ActionForm>
      </Panel>
    </div>
  );
}
