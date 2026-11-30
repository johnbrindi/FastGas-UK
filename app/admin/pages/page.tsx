import Link from "next/link";
import { db } from "@/lib/db";
import { deletePageAction, savePageAction } from "@/app/actions/admin";
import { Badge } from "@/components/ui/badge";
import { Checkbox, Input, Select, Textarea } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/submit-button";
import { ActionForm, AdminField } from "@/components/admin/action-form";
import { AdminHeader, Panel } from "@/components/admin/admin-ui";
import { ConfirmButton } from "@/components/admin/confirm-button";

export const metadata = { title: "Pages & blog" };

type P = Awaited<ReturnType<typeof db.contentPage.findMany>>[number];

function PageFields({ p }: { p?: P }) {
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      <input type="hidden" name="id" value={p?.id ?? ""} />
      <AdminField name="title" label="Title">
        <Input name="title" defaultValue={p?.title} />
      </AdminField>
      <AdminField name="slug" label="Slug" hint="Blank = from title">
        <Input name="slug" defaultValue={p?.slug} />
      </AdminField>
      <AdminField name="type" label="Type">
        <Select name="type" defaultValue={p?.type ?? "PAGE"}>
          <option value="PAGE">Page (/pages/…)</option>
          <option value="POST">Blog post (/blog/…)</option>
        </Select>
      </AdminField>
      <AdminField name="excerpt" label="Excerpt (blog listing)" className="sm:col-span-3">
        <Input name="excerpt" defaultValue={p?.excerpt ?? ""} />
      </AdminField>
      <AdminField name="body" label="Content" hint='Blank line = paragraph · "## " = heading · "1. " = numbered list' className="sm:col-span-3">
        <Textarea name="body" rows={10} defaultValue={p?.body} />
      </AdminField>
      <div className="flex items-center gap-4">
        <Checkbox name="isPublished" label="Published" defaultChecked={p?.isPublished ?? true} />
        <SubmitButton size="sm" pendingText="Saving…">
          {p ? "Save" : "Create"}
        </SubmitButton>
      </div>
    </div>
  );
}

export default async function AdminPages() {
  const pages = await db.contentPage.findMany({ orderBy: [{ type: "asc" }, { title: "asc" }] });
  return (
    <div className="space-y-4">
      <AdminHeader title="Pages & blog" description="Legal policies, informational pages and blog posts." />
      {pages.map((p) => (
        <details key={p.id} className="rounded-md border bg-card">
          <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-3 px-5 py-3 text-sm">
            <span className="font-medium">{p.title}</span>
            <span className="flex items-center gap-2">
              <Link href={p.type === "POST" ? `/blog/${p.slug}` : `/pages/${p.slug}`} target="_blank" className="text-xs text-accent hover:underline">
                view
              </Link>
              <Badge tone="outline">{p.type}</Badge>
              {!p.isPublished && <Badge tone="muted">Draft</Badge>}
            </span>
          </summary>
          <div className="border-t p-5">
            <ActionForm action={savePageAction}>
              <PageFields p={p} />
            </ActionForm>
            <form action={deletePageAction} className="mt-3 border-t pt-3">
              <input type="hidden" name="id" value={p.id} />
              <ConfirmButton variant="ghost" size="sm" className="text-destructive" message={`Delete "${p.title}"? Links to it will stop working.`}>
                Delete
              </ConfirmButton>
            </form>
          </div>
        </details>
      ))}
      <Panel title="New page or post">
        <ActionForm action={savePageAction} resetOnSuccess>
          <PageFields />
        </ActionForm>
      </Panel>
    </div>
  );
}
