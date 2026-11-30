import { db } from "@/lib/db";
import { formatMoney, toMajor } from "@/lib/money";
import { getSettings } from "@/lib/settings";
import { deleteDiscountAction, saveDiscountAction } from "@/app/actions/admin";
import { Badge } from "@/components/ui/badge";
import { Checkbox, Input, Select } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/submit-button";
import { ActionForm, AdminField } from "@/components/admin/action-form";
import { AdminHeader, Panel } from "@/components/admin/admin-ui";
import { ConfirmButton } from "@/components/admin/confirm-button";

export const metadata = { title: "Discounts" };

type D = Awaited<ReturnType<typeof db.discount.findMany>>[number];
const day = (d: Date | null) => (d ? d.toISOString().slice(0, 10) : "");

function DiscountFields({ d }: { d?: D }) {
  return (
    <div className="grid gap-3 sm:grid-cols-4">
      <input type="hidden" name="id" value={d?.id ?? ""} />
      <AdminField name="code" label="Code">
        <Input name="code" defaultValue={d?.code} className="uppercase" />
      </AdminField>
      <AdminField name="type" label="Type">
        <Select name="type" defaultValue={d?.type ?? "PERCENT"}>
          <option value="PERCENT">Percent off</option>
          <option value="FIXED">Fixed amount off</option>
        </Select>
      </AdminField>
      <AdminField name="value" label="Value" hint="% or amount">
        <Input name="value" inputMode="decimal" defaultValue={d ? (d.type === "PERCENT" ? d.value : toMajor(d.value)) : ""} />
      </AdminField>
      <AdminField name="minSubtotal" label="Min. spend">
        <Input name="minSubtotal" inputMode="decimal" defaultValue={toMajor(d?.minSubtotal ?? 0)} />
      </AdminField>
      <AdminField name="description" label="Description" className="sm:col-span-2">
        <Input name="description" defaultValue={d?.description ?? ""} />
      </AdminField>
      <AdminField name="maxUses" label="Max uses">
        <Input name="maxUses" inputMode="numeric" defaultValue={d?.maxUses ?? ""} placeholder="Unlimited" />
      </AdminField>
      <div className="flex items-end pb-2">
        <Checkbox name="isActive" label="Active" defaultChecked={d?.isActive ?? true} />
      </div>
      <AdminField name="startsAt" label="Starts">
        <Input name="startsAt" type="date" defaultValue={day(d?.startsAt ?? null)} />
      </AdminField>
      <AdminField name="endsAt" label="Ends">
        <Input name="endsAt" type="date" defaultValue={day(d?.endsAt ?? null)} />
      </AdminField>
      <div className="flex items-end">
        <SubmitButton size="sm" pendingText="Saving…">
          {d ? "Save" : "Create discount"}
        </SubmitButton>
      </div>
    </div>
  );
}

export default async function AdminDiscounts() {
  const [settings, discounts] = await Promise.all([getSettings(), db.discount.findMany({ orderBy: { createdAt: "desc" } })]);
  return (
    <div className="space-y-4">
      <AdminHeader title="Discounts" description="Codes customers can enter at checkout. Validated and redeemed on the server." />
      {discounts.map((d) => (
        <details key={d.id} className="rounded-md border bg-card">
          <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-3 px-5 py-3 text-sm">
            <span className="font-mono font-semibold">{d.code}</span>
            <span className="text-muted-foreground">{d.type === "PERCENT" ? `${d.value}% off` : `${formatMoney(d.value, settings.currency)} off`}</span>
            <span className="text-muted-foreground">
              used {d.usedCount}
              {d.maxUses !== null ? ` / ${d.maxUses}` : ""}
            </span>
            {d.isActive ? <Badge tone="success">Active</Badge> : <Badge tone="muted">Inactive</Badge>}
          </summary>
          <div className="border-t p-5">
            <ActionForm action={saveDiscountAction}>
              <DiscountFields d={d} />
            </ActionForm>
            <form action={deleteDiscountAction} className="mt-3 border-t pt-3">
              <input type="hidden" name="id" value={d.id} />
              <ConfirmButton variant="ghost" size="sm" className="text-destructive" message={`Delete code ${d.code}?`}>
                Delete
              </ConfirmButton>
            </form>
          </div>
        </details>
      ))}
      <Panel title="New discount">
        <ActionForm action={saveDiscountAction} resetOnSuccess>
          <DiscountFields />
        </ActionForm>
      </Panel>
    </div>
  );
}
