import Link from "next/link";
import { LayoutDashboard, LogOut, MapPin, Package, Shield } from "lucide-react";
import { requireUser } from "@/lib/auth/session";
import { logoutAction } from "@/app/actions/auth";

export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser("/account");
  const links = [
    { href: "/account", label: "Overview & profile", icon: LayoutDashboard },
    { href: "/account/orders", label: "Orders", icon: Package },
    { href: "/account/addresses", label: "Addresses", icon: MapPin },
  ];
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="font-serif text-3xl font-bold">My account</h1>
      <p className="mt-1 text-sm text-muted-foreground">Signed in as {user.email}</p>
      <div className="mt-8 grid gap-8 md:grid-cols-4">
        <nav className="flex gap-1 overflow-x-auto md:flex-col" aria-label="Account">
          {links.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href} className="flex shrink-0 items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-secondary">
              <Icon className="size-4" aria-hidden /> {label}
            </Link>
          ))}
          {user.role === "ADMIN" && (
            <Link href="/admin" className="flex shrink-0 items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-accent hover:bg-secondary">
              <Shield className="size-4" aria-hidden /> Admin dashboard
            </Link>
          )}
          <form action={logoutAction}>
            <button type="submit" className="flex w-full shrink-0 items-center gap-2 rounded-md px-3 py-2 text-sm text-muted-foreground hover:bg-secondary hover:text-destructive">
              <LogOut className="size-4" aria-hidden /> Sign out
            </button>
          </form>
        </nav>
        <div className="md:col-span-3">{children}</div>
      </div>
    </div>
  );
}
