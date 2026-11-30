import Link from "next/link";
import { ChevronDown, Search, User } from "lucide-react";
import { getCurrentUser } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { CartButton } from "@/components/cart/cart-drawer";
import { AnnouncementBar } from "./announcement-bar";
import { MobileNav } from "./mobile-nav";
import { Logo } from "./logo";

export const NAV_LINKS = [
  { href: "/products", label: "Products" },
  { href: "/wholesale", label: "Wholesale" },
  { href: "/blog", label: "Blog" },
  { href: "/faq", label: "FAQ" },
  { href: "/contact", label: "Contact" },
];

export async function Header() {
  const [user, settings, categories, banners] = await Promise.all([
    getCurrentUser(),
    getSettings(),
    db.category.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }], select: { name: true, slug: true, description: true } }),
    db.banner.findMany({
      where: { placement: "ANNOUNCEMENT", isActive: true },
      orderBy: { sortOrder: "asc" },
      select: { id: true, title: true, linkUrl: true, linkLabel: true },
    }),
  ]);

  return (
    <>
      <AnnouncementBar items={banners} />
      <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-2 px-4 sm:gap-4 lg:h-20">
          <MobileNav categories={categories} links={NAV_LINKS} signedIn={!!user} isAdmin={user?.role === "ADMIN"} />
          <Link href="/" className="shrink-0" aria-label={`${settings.storeName} home`}>
            <Logo name={settings.storeName} />
          </Link>
          <nav className="mx-auto hidden items-center text-xs font-medium uppercase tracking-[0.14em] lg:flex xl:text-[13px]" aria-label="Main">
            <Link href="/" className="rounded-md px-2.5 py-2 text-foreground/75 transition-colors hover:text-foreground xl:px-3.5">
              Home
            </Link>
            <div className="group relative">
              <Link href="/categories" className="flex items-center gap-1 rounded-md px-2.5 py-2 text-foreground/75 transition-colors hover:text-foreground xl:px-3.5">
                Categories <ChevronDown className="size-3.5 transition-transform group-hover:rotate-180" aria-hidden />
              </Link>
              <div className="invisible absolute left-0 top-full z-50 w-[560px] pt-2 opacity-0 transition-all group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                <div className="grid grid-cols-2 gap-1 rounded-md border bg-card p-3 normal-case tracking-normal shadow-lg">
                  {categories.map((c) => (
                    <Link key={c.slug} href={`/products?category=${c.slug}`} className="rounded-md p-3 hover:bg-secondary">
                      <span className="block text-sm font-medium">{c.name}</span>
                      <span className="mt-0.5 line-clamp-2 block text-xs text-muted-foreground">{c.description}</span>
                    </Link>
                  ))}
                  <Link href="/categories" className="col-span-2 mt-1 rounded-md border-t p-3 text-xs font-semibold text-accent hover:bg-secondary">
                    View all categories →
                  </Link>
                </div>
              </div>
            </div>
            {NAV_LINKS.map((l) => (
              <Link key={l.href} href={l.href} className="rounded-md px-2.5 py-2 text-foreground/75 transition-colors hover:text-foreground xl:px-3.5">
                {l.label}
              </Link>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-0.5 sm:gap-1 lg:ml-0">
            <form action="/products" className="relative hidden md:block lg:hidden xl:block" role="search">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
              <input
                name="q"
                type="search"
                placeholder="Search products"
                aria-label="Search products"
                className="h-9 w-44 rounded-md border bg-card pl-8 pr-3 text-sm focus:w-60 focus:border-accent focus:outline-none xl:w-52"
              />
            </form>
            <Link
              href={user ? (user.role === "ADMIN" ? "/admin" : "/account") : "/login"}
              className="flex items-center gap-1.5 rounded-md p-2 text-sm hover:bg-secondary"
              aria-label={user ? "Your account" : "Sign in"}
            >
              <User className="size-5" />
              <span className="hidden max-w-28 truncate xl:inline">{user ? user.name.split(" ")[0] : "Sign in"}</span>
            </Link>
            <CartButton />
          </div>
        </div>
      </header>
    </>
  );
}
