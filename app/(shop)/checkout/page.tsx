import type { Metadata } from "next";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth/session";
import { stripeConfigured } from "@/lib/payments/stripe";
import { getSettings } from "@/lib/settings";
import { COUNTRY_NAMES } from "@/lib/utils";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { CheckoutForm } from "@/components/checkout/checkout-form";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

export default async function CheckoutPage() {
  const user = await requireUser("/checkout");
  const [settings, addresses] = await Promise.all([
    getSettings(),
    db.address.findMany({ where: { userId: user.id }, orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }] }),
  ]);
  const countries = settings.allowedCountries.map((code) => ({ code, name: COUNTRY_NAMES[code] ?? code }));

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Cart", href: "/cart" }, { label: "Checkout" }]} />
      <h1 className="mb-8 font-serif text-3xl font-bold">Checkout</h1>
      <CheckoutForm
        user={{ name: user.name, email: user.email, phone: user.phone ?? "", ageStatus: user.ageStatus }}
        addresses={addresses.map((a) => ({
          id: a.id,
          label: a.label,
          fullName: a.fullName,
          line1: a.line1,
          line2: a.line2,
          city: a.city,
          region: a.region,
          postalCode: a.postalCode,
          country: a.country,
          phone: a.phone,
        }))}
        countries={countries}
        stripeEnabled={stripeConfigured()}
        requireIdVerification={settings.requireIdVerification}
      />
    </div>
  );
}
