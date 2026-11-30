import type { Metadata } from "next";
import Link from "next/link";
import { BadgePercent, Boxes, ClipboardCheck, Headset } from "lucide-react";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/session";
import { getSettings } from "@/lib/settings";
import { productCardSelect } from "@/lib/catalog";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { ButtonLink } from "@/components/ui/button";
import { ProductGrid } from "@/components/products/product-card";
import { ContactForm, WholesaleApplicationForm } from "@/components/forms/public-forms";

export const metadata: Metadata = {
  title: "Wholesale & Trade Accounts",
  description: "Trade pricing, case and pallet quantities and a dedicated trade desk for catering and hospitality businesses.",
};

export default async function WholesalePage() {
  const [user, settings, tradeProducts] = await Promise.all([
    getCurrentUser(),
    getSettings(),
    db.product.findMany({ where: { isActive: true, wholesaleAvailable: true }, select: productCardSelect, orderBy: { soldCount: "desc" }, take: 4 }),
  ]);
  const pending = user ? await db.wholesaleApplication.findFirst({ where: { userId: user.id }, orderBy: { createdAt: "desc" } }) : null;

  return (
    <div>
      <section className="bg-foreground text-background">
        <div className="mx-auto max-w-7xl px-4 py-16">
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Wholesale" }]} />
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#a89cf5]">Trade Desk</p>
          <h1 className="mt-3 max-w-3xl font-serif text-4xl font-bold md:text-5xl">Wholesale supply for professional kitchens</h1>
          <p className="mt-4 max-w-2xl text-background/70">
            Approved catering, hospitality and food businesses get trade pricing, case and pallet quantities and a named contact on our trade desk.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="#apply" variant="accent" size="lg">
              Apply for a trade account
            </ButtonLink>
            <ButtonLink href="#enquiry" size="lg" className="border border-background/30 bg-transparent hover:bg-background/10">
              Send an enquiry
            </ButtonLink>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-6 px-4 py-14 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { icon: BadgePercent, title: "Trade pricing", text: "Automatic wholesale prices on eligible products once you meet the minimum order quantity." },
          { icon: Boxes, title: "Case & pallet supply", text: "Trade cartons, cases and pallets dispatched by courier or pallet network." },
          { icon: ClipboardCheck, title: "Verified accounts", text: "Every trade account is reviewed — business details and age are checked before approval." },
          { icon: Headset, title: "Dedicated trade desk", text: "A named contact for repeat orders, scheduling and invoices." },
        ].map(({ icon: Icon, title, text }) => (
          <div key={title} className="rounded-md border bg-card p-5">
            <Icon className="size-6 text-accent" aria-hidden />
            <h2 className="mt-3 font-semibold">{title}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{text}</p>
          </div>
        ))}
      </section>

      {tradeProducts.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pb-14">
          <div className="mb-6 flex items-end justify-between">
            <h2 className="font-serif text-2xl font-semibold">Popular trade lines</h2>
            <Link href="/products?wholesale=1" className="text-sm font-medium text-accent hover:underline">
              All trade products
            </Link>
          </div>
          <ProductGrid products={tradeProducts} currency={settings.currency} />
        </section>
      )}

      <section className="bg-secondary">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 lg:grid-cols-5">
          <div id="apply" className="scroll-mt-24 lg:col-span-3">
            <h2 className="font-serif text-2xl font-semibold">Apply for a trade account</h2>
            <p className="mt-1 mb-6 text-sm text-muted-foreground">Applications are reviewed by our team, usually within two working days.</p>
            <div className="rounded-md border bg-card p-5">
              {!user ? (
                <div className="text-sm">
                  <p>You need a customer account to apply.</p>
                  <div className="mt-4 flex gap-2">
                    <ButtonLink href="/register?next=/wholesale%23apply">Create account</ButtonLink>
                    <ButtonLink href="/login?next=/wholesale%23apply" variant="outline">
                      Sign in
                    </ButtonLink>
                  </div>
                </div>
              ) : user.wholesaleStatus === "APPROVED" ? (
                <p className="text-sm">Your trade account is approved — trade prices are shown on eligible products.</p>
              ) : pending?.status === "PENDING" ? (
                <p className="text-sm">Your application for <strong>{pending.companyName}</strong> is under review. We&apos;ll email you with a decision.</p>
              ) : (
                <>
                  {pending?.status === "REJECTED" && (
                    <p className="mb-4 rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">
                      Your previous application was declined{pending.reviewNote ? `: ${pending.reviewNote}` : "."} You may re-apply with updated details.
                    </p>
                  )}
                  <WholesaleApplicationForm defaults={{ name: user.name, email: user.email, phone: user.phone ?? "", company: user.companyName ?? "" }} />
                </>
              )}
            </div>
          </div>
          <div id="enquiry" className="scroll-mt-24 lg:col-span-2">
            <h2 className="font-serif text-2xl font-semibold">Quick business enquiry</h2>
            <p className="mt-1 mb-6 text-sm text-muted-foreground">Questions about volumes, delivery or pricing? Ask the trade desk.</p>
            <div className="rounded-md border bg-card p-5">
              <ContactForm type="WHOLESALE" defaults={{ name: user?.name, email: user?.email }} />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
