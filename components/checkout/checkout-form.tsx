"use client";

import { StatefulForm, useFormActionState } from "@/components/ui/stateful-form";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CreditCard, Landmark, ShieldCheck } from "lucide-react";
import { placeOrderAction, type CheckoutState } from "@/app/actions/checkout";
import { useCart } from "@/components/cart/cart-context";
import { CartLines, CartTotals } from "@/components/cart/cart-lines";
import { useCartPricing } from "@/components/cart/use-cart-pricing";
import { ButtonLink } from "@/components/ui/button";
import { Checkbox, Field, FormMessage, Input, Select, Textarea } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/submit-button";
import { cn } from "@/lib/utils";

type Address = {
  id: string;
  label: string | null;
  fullName: string;
  line1: string;
  line2: string | null;
  city: string;
  region: string | null;
  postalCode: string;
  country: string;
  phone: string | null;
};

export function CheckoutForm({
  user,
  addresses,
  countries,
  stripeEnabled,
  requireIdVerification,
}: {
  user: { name: string; email: string; phone: string; ageStatus: string };
  addresses: Address[];
  countries: { code: string; name: string }[];
  stripeEnabled: boolean;
  requireIdVerification: boolean;
}) {
  const router = useRouter();
  const { lines, ready, clear } = useCart();
  const { data: pricing, loading } = useCartPricing(lines, ready && lines.length > 0);
  const [state, onSubmit, pending] = useFormActionState<CheckoutState>(placeOrderAction, {});
  const [addressId, setAddressId] = useState(addresses[0]?.id ?? "new");
  const [method, setMethod] = useState(stripeEnabled ? "STRIPE" : "BANK_TRANSFER");
  const selected = addresses.find((a) => a.id === addressId);
  const allowed = selected ? countries.some((c) => c.code === selected.country) : true;

  const handledOrder = useRef<string | null>(null);
  useEffect(() => {
    // Run exactly once per placed order.
    if (state.ok && state.orderNumber && handledOrder.current !== state.orderNumber) {
      handledOrder.current = state.orderNumber;
      clear();
      router.replace(`/checkout/success?order=${state.orderNumber}`);
    }
  }, [state.ok, state.orderNumber, clear, router]);

  if (!ready) return <div className="h-60 animate-pulse rounded-md bg-muted" />;
  if (lines.length === 0 && !state.ok) {
    return (
      <div className="rounded-md border bg-card px-6 py-16 text-center">
        <p className="font-medium">Your cart is empty.</p>
        <ButtonLink href="/products" className="mt-4">
          Continue Shopping
        </ButtonLink>
      </div>
    );
  }

  const e = state.errors ?? {};
  const v = (k: keyof Address) => (selected ? ((selected[k] as string | null) ?? "") : "");

  return (
    <StatefulForm onSubmit={onSubmit} pending={pending} className="grid gap-8 lg:grid-cols-5" noValidate>
      <input type="hidden" name="cart" value={JSON.stringify(lines.map((l) => ({ productId: l.productId, variantId: l.variantId, quantity: l.quantity })))} />
      <div className="space-y-6 lg:col-span-3">
        <FormMessage message={state.message} />

        <section className="rounded-md border bg-card p-5">
          <h2 className="mb-4 font-serif text-xl font-semibold">Contact details</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Email" name="email" error={e.email}>
              <Input id="email" name="email" type="email" defaultValue={user.email} autoComplete="email" />
            </Field>
            <Field label="Phone" name="phone" error={e.phone}>
              <Input id="phone" name="phone" type="tel" defaultValue={user.phone} autoComplete="tel" />
            </Field>
          </div>
        </section>

        <section className="rounded-md border bg-card p-5">
          <h2 className="mb-4 font-serif text-xl font-semibold">Delivery address</h2>
          {addresses.length > 0 && (
            <div className="mb-4 grid gap-2 sm:grid-cols-2">
              {addresses.map((a) => (
                <label key={a.id} className={cn("cursor-pointer rounded-md border p-3 text-sm", addressId === a.id && "border-accent ring-2 ring-accent/20")}>
                  <input type="radio" className="sr-only" checked={addressId === a.id} onChange={() => setAddressId(a.id)} />
                  <span className="font-medium">{a.label || a.fullName}</span>
                  <span className="block text-xs text-muted-foreground">
                    {a.line1}, {a.city} {a.postalCode}, {a.country}
                  </span>
                </label>
              ))}
              <label className={cn("cursor-pointer rounded-md border p-3 text-sm", addressId === "new" && "border-accent ring-2 ring-accent/20")}>
                <input type="radio" className="sr-only" checked={addressId === "new"} onChange={() => setAddressId("new")} />
                <span className="font-medium">Use a new address</span>
              </label>
            </div>
          )}
          {!allowed && <p className="mb-3 text-sm text-destructive">We don&apos;t deliver to the country on this saved address.</p>}
          <div key={addressId} className="grid gap-4 sm:grid-cols-2">
            <Field label="Full name" name="fullName" error={e.fullName} className="sm:col-span-2">
              <Input id="fullName" name="fullName" defaultValue={v("fullName") || user.name} autoComplete="name" />
            </Field>
            <Field label="Address line 1" name="line1" error={e.line1} className="sm:col-span-2">
              <Input id="line1" name="line1" defaultValue={v("line1")} autoComplete="address-line1" />
            </Field>
            <Field label="Address line 2 (optional)" name="line2" error={e.line2} className="sm:col-span-2">
              <Input id="line2" name="line2" defaultValue={v("line2")} autoComplete="address-line2" />
            </Field>
            <Field label="Town / city" name="city" error={e.city}>
              <Input id="city" name="city" defaultValue={v("city")} autoComplete="address-level2" />
            </Field>
            <Field label="County / region (optional)" name="region" error={e.region}>
              <Input id="region" name="region" defaultValue={v("region")} autoComplete="address-level1" />
            </Field>
            <Field label="Postcode" name="postalCode" error={e.postalCode}>
              <Input id="postalCode" name="postalCode" defaultValue={v("postalCode")} autoComplete="postal-code" />
            </Field>
            <Field label="Country" name="country" error={e.country}>
              <Select id="country" name="country" defaultValue={v("country") || countries[0]?.code}>
                {countries.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.name}
                  </option>
                ))}
              </Select>
            </Field>
            {addressId === "new" && (
              <div className="sm:col-span-2">
                <Checkbox name="saveAddress" label="Save this address to my account" defaultChecked />
              </div>
            )}
          </div>
        </section>

        <section className="rounded-md border bg-card p-5">
          <h2 className="mb-4 font-serif text-xl font-semibold">Payment</h2>
          <input type="hidden" name="paymentMethod" value={method} />
          <div className="grid gap-2 sm:grid-cols-2">
            <button
              type="button"
              disabled={!stripeEnabled}
              onClick={() => setMethod("STRIPE")}
              className={cn("rounded-md border p-4 text-left text-sm disabled:cursor-not-allowed disabled:opacity-50", method === "STRIPE" && "border-accent ring-2 ring-accent/20")}
            >
              <CreditCard className="mb-2 size-5 text-accent" aria-hidden />
              <span className="font-medium">Card (Stripe)</span>
              <span className="block text-xs text-muted-foreground">{stripeEnabled ? "Pay securely once your order is approved." : "Not yet configured by the store."}</span>
            </button>
            <button type="button" onClick={() => setMethod("BANK_TRANSFER")} className={cn("rounded-md border p-4 text-left text-sm", method === "BANK_TRANSFER" && "border-accent ring-2 ring-accent/20")}>
              <Landmark className="mb-2 size-5 text-accent" aria-hidden />
              <span className="font-medium">Bank transfer</span>
              <span className="block text-xs text-muted-foreground">We&apos;ll send bank details once your order is approved.</span>
            </button>
          </div>
          {e.paymentMethod && <p className="mt-2 text-xs text-destructive">{e.paymentMethod}</p>}
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label="Discount code" name="discountCode" error={e.discountCode}>
              <Input id="discountCode" name="discountCode" className="uppercase" autoComplete="off" />
            </Field>
          </div>
          <Field label="Order notes (optional)" name="customerNote" error={e.customerNote} className="mt-4">
            <Textarea id="customerNote" name="customerNote" rows={3} placeholder="Delivery instructions, business name, etc." />
          </Field>
        </section>

        <section className="rounded-md border border-destructive/30 bg-destructive/5 p-5">
          <h2 className="mb-3 flex items-center gap-2 font-serif text-xl font-semibold">
            <ShieldCheck className="size-5 text-destructive" aria-hidden /> Eligibility declaration
          </h2>
          <div className="space-y-3">
            <Checkbox name="confirmAge" error={e.confirmAge} label="I confirm I am 18 years of age or over, and I understand ID may be requested before dispatch and on delivery." />
            <Checkbox name="confirmCulinaryUse" error={e.confirmCulinaryUse} label="I am purchasing these products for culinary or catering use only." />
            <Checkbox
              name="confirmNoMisuse"
              error={e.confirmNoMisuse}
              label={
                <>
                  I understand nitrous oxide must not be inhaled, that misuse is a criminal offence and dangerous, and that the store may cancel orders it believes are not for culinary use (
                  <Link href="/pages/compliance" target="_blank" className="underline">
                    compliance policy
                  </Link>
                  ).
                </>
              }
            />
          </div>
          {requireIdVerification && user.ageStatus !== "VERIFIED" && (
            <p className="mt-4 text-xs text-muted-foreground">
              Your age hasn&apos;t been verified yet, so orders containing gas products will be held for verification. We&apos;ll contact you, and you can pay once the order is approved.
            </p>
          )}
        </section>
      </div>

      <aside className="h-fit space-y-4 rounded-md border bg-card p-5 lg:sticky lg:top-24 lg:col-span-2">
        <h2 className="font-serif text-xl font-semibold">Order summary</h2>
        <CartLines pricing={pricing} compact />
        {pricing ? <CartTotals pricing={pricing} /> : <p className="text-sm text-muted-foreground">{loading ? "Checking prices…" : ""}</p>}
        <SubmitButton size="lg" className="w-full" pendingText="Placing order…" disabled={!pricing || pricing.lines.length === 0 || !allowed}>
          Place order
        </SubmitButton>
        <p className="text-center text-xs text-muted-foreground">No payment is taken until your order is approved.</p>
      </aside>
    </StatefulForm>
  );
}
