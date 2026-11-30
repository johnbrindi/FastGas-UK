import { db } from "@/lib/db";
import { deleteFaqAction, saveFaqAction } from "@/app/actions/admin";
import { Badge } from "@/components/ui/badge";
import { Checkbox, Input, Textarea } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/submit-button";
import { ActionForm, AdminField } from "@/components/admin/action-form";
import { AdminHeader, Panel } from "@/components/admin/admin-ui";
import { ConfirmButton } from "@/components/admin/confirm-button";

export const metadata = { title: "FAQs" };

type F = Awaited<ReturnType<typeof db.faq.findMany>>[number];

function FaqFields({ f }: { f?: F }) {
  return (
    <div className="grid gap-3 sm:grid-cols-4">
      <input type="hidden" name="id" value={f?.id ?? ""} />
      <AdminField name="question" label="Question" className="sm:col-span-4">
        <Input name="question" defaultValue={f?.question} />
      </AdminField>
      <AdminField name="answer" label="Answer" className="sm:col-span-4">
        <Textarea name="answer" rows={3} defaultValue={f?.answer} />
      </AdminField>
      <AdminField name="category" label="Category">
        <Input name="category" defaultValue={f?.category ?? "General"} />
      </AdminField>
      <AdminField name="sortOrder" label="Sort order">
        <Input name="sortOrder" inputMode="numeric" defaultValue={f?.sortOrder ?? 0} />
      </AdminField>
      <div className="flex items-end pb-2">
        <Checkbox name="isPublished" label="Published" defaultChecked={f?.isPublished ?? true} />
      </div>
      <div className="flex items-end">
        <SubmitButton size="sm" pendingText="Saving…">
          {f ? "Save" : "Add FAQ"}
        </SubmitButton>
      </div>
    </div>
  );
}

export default async function AdminFaqs() {
  const faqs = await db.faq.findMany({ orderBy: [{ category: "asc" }, { sortOrder: "asc" }] });
  return (
    <div className="space-y-4">
      <AdminHeader title="FAQs" />
      {faqs.map((f) => (
        <details key={f.id} className="rounded-md border bg-card">
          <summary className="flex cursor-pointer items-center justify-between gap-3 px-5 py-3 text-sm">
            <span className="font-medium">{f.question}</span>
            <span className="flex shrink-0 gap-1">
              <Badge tone="outline">{f.category}</Badge>
              {!f.isPublished && <Badge tone="muted">Draft</Badge>}
            </span>
          </summary>
          <div className="border-t p-5">
            <ActionForm action={saveFaqAction}>
              <FaqFields f={f} />
            </ActionForm>
            <form action={deleteFaqAction} className="mt-3 border-t pt-3">
              <input type="hidden" name="id" value={f.id} />
              <ConfirmButton variant="ghost" size="sm" className="text-destructive" message="Delete this FAQ?">
                Delete
              </ConfirmButton>
            </form>
          </div>
        </details>
      ))}
      <Panel title="New FAQ">
        <ActionForm action={saveFaqAction} resetOnSuccess>
          <FaqFields />
        </ActionForm>
      </Panel>
    </div>
  );
}
