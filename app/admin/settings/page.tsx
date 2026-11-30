import { toMajor } from "@/lib/money";
import { getSettings } from "@/lib/settings";
import { stripeConfigured } from "@/lib/payments/stripe";
import { saveSettingsAction } from "@/app/actions/admin";
import { Badge } from "@/components/ui/badge";
import { Checkbox, Input, Textarea } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/submit-button";
import { ActionForm, AdminField } from "@/components/admin/action-form";
import { AdminHeader, Panel } from "@/components/admin/admin-ui";

export const metadata = { title: "Settings" };

export default async function AdminSettings() {
  const s = await getSettings();
  const integrations = [
    { name: "Database (Supabase Postgres)", ok: true, note: "Connected" },
    { name: "Stripe payments", ok: stripeConfigured(), note: stripeConfigured() ? (process.env.STRIPE_SECRET_KEY?.startsWith("sk_test_") ? "Test mode" : "Live mode") : "Set STRIPE_SECRET_KEY" },
    { name: "Stripe webhook", ok: !!process.env.STRIPE_WEBHOOK_SECRET, note: process.env.STRIPE_WEBHOOK_SECRET ? "Configured" : "Set STRIPE_WEBHOOK_SECRET" },
  ];
  return (
    <div className="space-y-6">
      <AdminHeader title="Settings" />
      <Panel title="Integrations">
        <ul className="divide-y text-sm">
          {integrations.map((i) => (
            <li key={i.name} className="flex items-center justify-between gap-3 py-2">
              <span>{i.name}</span>
              <span className="flex items-center gap-2 text-xs text-muted-foreground">
                {i.note} <Badge tone={i.ok ? "success" : "warning"}>{i.ok ? "OK" : "Missing"}</Badge>
              </span>
            </li>
          ))}
        </ul>
      </Panel>
      <ActionForm action={saveSettingsAction} className="space-y-6">
        <Panel title="Store">
          <div className="grid gap-4 sm:grid-cols-3">
            <AdminField name="storeName" label="Store name">
              <Input name="storeName" defaultValue={s.storeName} />
            </AdminField>
            <AdminField name="currency" label="Currency (ISO code)">
              <Input name="currency" defaultValue={s.currency} className="uppercase" />
            </AdminField>
            <AdminField name="supportEmail" label="Support email">
              <Input name="supportEmail" type="email" defaultValue={s.supportEmail} />
            </AdminField>
            <AdminField name="supportPhone" label="Support phone">
              <Input name="supportPhone" defaultValue={s.supportPhone} />
            </AdminField>
            <AdminField name="whatsappNumber" label="WhatsApp number" hint="With country code. Leave empty to hide the chat button.">
              <Input name="whatsappNumber" defaultValue={s.whatsappNumber} />
            </AdminField>
          </div>
        </Panel>
        <Panel title="Social & reviews">
          <div className="grid gap-4 sm:grid-cols-2">
            <AdminField name="instagramUrl" label="Instagram link" hint="Shown in the footer when set.">
              <Input name="instagramUrl" type="url" placeholder="https://instagram.com/…" defaultValue={s.instagramUrl} />
            </AdminField>
            <AdminField name="xUrl" label="X (Twitter) link" hint="Shown in the footer when set.">
              <Input name="xUrl" type="url" placeholder="https://x.com/…" defaultValue={s.xUrl} />
            </AdminField>
            <AdminField
              name="testimonials"
              label="Customer reviews (homepage)"
              hint="One per line: Name | Location | Review. Only add genuine reviews you have permission to publish. The section is hidden when empty."
              className="sm:col-span-2"
            >
              <Textarea name="testimonials" rows={4} placeholder="Sam R. | Leeds | Fast delivery and well packed." defaultValue={s.testimonials.map((t) => `${t.name} | ${t.location} | ${t.quote}`).join("\n")} />
            </AdminField>
          </div>
        </Panel>
        <Panel title="Delivery">
          <div className="grid gap-4 sm:grid-cols-3">
            <AdminField name="shippingFlat" label="Standard delivery fee">
              <Input name="shippingFlat" inputMode="decimal" defaultValue={toMajor(s.shippingFlat)} />
            </AdminField>
            <AdminField name="freeShippingThreshold" label="Free delivery over" hint="0 disables free delivery">
              <Input name="freeShippingThreshold" inputMode="decimal" defaultValue={toMajor(s.freeShippingThreshold)} />
            </AdminField>
            <AdminField name="wholesaleShippingFlat" label="Trade order delivery fee">
              <Input name="wholesaleShippingFlat" inputMode="decimal" defaultValue={toMajor(s.wholesaleShippingFlat)} />
            </AdminField>
            <AdminField name="allowedCountries" label="Delivery countries" hint="2-letter ISO codes, comma separated. Checkout is blocked elsewhere." className="sm:col-span-3">
              <Input name="allowedCountries" defaultValue={s.allowedCountries.join(", ")} className="uppercase" />
            </AdminField>
          </div>
        </Panel>
        <Panel title="Compliance">
          <div className="grid gap-4 sm:grid-cols-3">
            <AdminField name="minimumAge" label="Minimum age">
              <Input name="minimumAge" inputMode="numeric" defaultValue={s.minimumAge} />
            </AdminField>
            <div className="flex items-end pb-2 sm:col-span-2">
              <Checkbox name="requireIdVerification" defaultChecked={s.requireIdVerification} label="Hold orders with age-restricted products until staff verify the customer's age" />
            </div>
          </div>
        </Panel>
        <Panel title="Bank transfer">
          <AdminField name="bankTransferDetails" label="Instructions shown to customers once an order is approved">
            <Textarea name="bankTransferDetails" rows={4} defaultValue={s.bankTransferDetails} />
          </AdminField>
        </Panel>
        <SubmitButton size="lg" pendingText="Saving…">
          Save settings
        </SubmitButton>
      </ActionForm>
    </div>
  );
}
