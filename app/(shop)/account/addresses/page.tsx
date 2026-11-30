import type { Metadata } from "next";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth/session";
import { COUNTRY_NAMES } from "@/lib/utils";
import { deleteAddressAction, setDefaultAddressAction } from "@/app/actions/account";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AddressEditor, NewAddress } from "@/components/account/account-forms";

export const metadata: Metadata = { title: "Addresses" };

export default async function AddressesPage() {
  const user = await requireUser("/account/addresses");
  const addresses = await db.address.findMany({ where: { userId: user.id }, orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }] });
  return (
    <div className="space-y-4">
      <h2 className="font-serif text-2xl font-semibold">Saved addresses</h2>
      {addresses.length === 0 && <p className="text-sm text-muted-foreground">No saved addresses yet.</p>}
      <ul className="space-y-3">
        {addresses.map((a) => (
          <li key={a.id} className="flex flex-wrap items-start justify-between gap-3 rounded-md border bg-card p-5 text-sm">
            <div>
              <p className="font-semibold">
                {a.label || a.fullName} {a.isDefault && <Badge tone="accent" className="ml-2">Default</Badge>}
              </p>
              <p className="mt-1 text-muted-foreground">
                {a.fullName}, {a.line1}
                {a.line2 ? `, ${a.line2}` : ""}, {a.city}
                {a.region ? `, ${a.region}` : ""} {a.postalCode}, {COUNTRY_NAMES[a.country] ?? a.country}
              </p>
            </div>
            <div className="flex gap-2">
              {!a.isDefault && (
                <form action={setDefaultAddressAction}>
                  <input type="hidden" name="id" value={a.id} />
                  <Button type="submit" variant="ghost" size="sm">
                    Make default
                  </Button>
                </form>
              )}
              <form action={deleteAddressAction}>
                <input type="hidden" name="id" value={a.id} />
                <Button type="submit" variant="ghost" size="sm" className="text-destructive">
                  Delete
                </Button>
              </form>
              <AddressEditor address={a} />
            </div>
          </li>
        ))}
      </ul>
      <NewAddress />
    </div>
  );
}
