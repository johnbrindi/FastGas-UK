"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ChevronDown, Menu, Search, X } from "lucide-react";

export function MobileNav({
  categories,
  links,
  signedIn,
  isAdmin,
}: {
  categories: { name: string; slug: string }[];
  links: { href: string; label: string }[];
  signedIn: boolean;
  isAdmin: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [catsOpen, setCatsOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <div className="lg:hidden">
      <button type="button" onClick={() => setOpen(true)} className="rounded-md p-2 hover:bg-secondary" aria-label="Open menu" aria-expanded={open}>
        <Menu className="size-5" />
      </button>
      {open && (
        <div className="fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} />
          <nav className="absolute left-0 top-0 flex h-dvh w-[85%] max-w-sm flex-col overflow-y-auto bg-card shadow-xl" aria-label="Mobile">
            <div className="flex items-center justify-between border-b px-4 py-3">
              <span className="font-serif text-lg font-semibold">Menu</span>
              <button type="button" onClick={() => setOpen(false)} className="rounded p-1 hover:bg-secondary" aria-label="Close menu">
                <X className="size-5" />
              </button>
            </div>
            <form action="/products" className="relative border-b p-4" role="search">
              <Search className="pointer-events-none absolute left-6.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
              <input name="q" type="search" placeholder="Search products" aria-label="Search products" className="h-10 w-full rounded-md border bg-background pl-8 pr-3 text-sm" />
            </form>
            <ul className="p-2 text-sm">
              <li>
                <Link href="/" className="block rounded-md px-3 py-3 hover:bg-secondary">
                  Home
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setCatsOpen((v) => !v)}
                  className="flex w-full items-center justify-between rounded-md px-3 py-3 hover:bg-secondary"
                  aria-expanded={catsOpen}
                >
                  Categories <ChevronDown className={`size-4 transition-transform ${catsOpen ? "rotate-180" : ""}`} />
                </button>
                {catsOpen && (
                  <ul className="ml-3 border-l pl-2">
                    {categories.map((c) => (
                      <li key={c.slug}>
                        <Link href={`/products?category=${c.slug}`} className="block rounded-md px-3 py-2 text-muted-foreground hover:bg-secondary hover:text-foreground">
                          {c.name}
                        </Link>
                      </li>
                    ))}
                    <li>
                      <Link href="/categories" className="block rounded-md px-3 py-2 font-medium text-accent hover:bg-secondary">
                        View all categories
                      </Link>
                    </li>
                  </ul>
                )}
              </li>
              {links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="block rounded-md px-3 py-3 hover:bg-secondary">
                    {l.label}
                  </Link>
                </li>
              ))}
              <li className="mt-2 border-t pt-2">
                <Link href={signedIn ? "/account" : "/login"} className="block rounded-md px-3 py-3 hover:bg-secondary">
                  {signedIn ? "My account" : "Sign in / Register"}
                </Link>
              </li>
              {isAdmin && (
                <li>
                  <Link href="/admin" className="block rounded-md px-3 py-3 font-medium text-accent hover:bg-secondary">
                    Admin dashboard
                  </Link>
                </li>
              )}
            </ul>
            <p className="mt-auto border-t p-4 text-[11px] leading-relaxed text-muted-foreground">
              Strictly 18+. Culinary use only. Not for inhalation.
            </p>
          </nav>
        </div>
      )}
    </div>
  );
}
