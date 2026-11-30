"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { BadgePercent, Building2, FileText, FolderTree, HelpCircle, LayoutDashboard, Megaphone, Menu, Package, Settings, ShieldCheck, ShoppingCart, Store, Users, X } from "lucide-react";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/orders", label: "Orders", icon: ShoppingCart },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/categories", label: "Categories & brands", icon: FolderTree },
  { href: "/admin/customers", label: "Customers", icon: Users },
  { href: "/admin/wholesale", label: "Wholesale & enquiries", icon: Building2 },
  { href: "/admin/discounts", label: "Discounts", icon: BadgePercent },
  { href: "/admin/banners", label: "Banners", icon: Megaphone },
  { href: "/admin/faqs", label: "FAQs", icon: HelpCircle },
  { href: "/admin/pages", label: "Pages & blog", icon: FileText },
  { href: "/admin/compliance", label: "Compliance log", icon: ShieldCheck },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export function AdminNav({ badges }: { badges: Record<string, number> }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const nav = (
    <nav className="space-y-0.5 text-sm" aria-label="Admin">
      {LINKS.map(({ href, label, icon: Icon, exact }) => {
        const active = exact ? pathname === href : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            onClick={() => setOpen(false)}
            className={cn("flex items-center gap-2.5 rounded-md px-3 py-2", active ? "bg-background/10 font-medium text-background" : "text-background/60 hover:bg-background/5 hover:text-background")}
          >
            <Icon className="size-4" aria-hidden />
            <span className="flex-1">{label}</span>
            {badges[href] ? <span className="rounded-full bg-accent px-1.5 text-[10px] font-bold text-white">{badges[href]}</span> : null}
          </Link>
        );
      })}
      <Link href="/" className="mt-4 flex items-center gap-2.5 rounded-md px-3 py-2 text-background/60 hover:text-background">
        <Store className="size-4" aria-hidden /> View store
      </Link>
    </nav>
  );
  return (
    <>
      <div className="flex items-center justify-between bg-foreground px-4 py-3 text-background lg:hidden">
        <span className="font-serif font-semibold">Admin</span>
        <button type="button" onClick={() => setOpen((o) => !o)} aria-label="Toggle admin menu" aria-expanded={open}>
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>
      {open && <div className="bg-foreground px-3 pb-4 lg:hidden">{nav}</div>}
      <aside className="hidden w-60 shrink-0 bg-foreground p-4 lg:block">
        <p className="mb-6 px-3 font-serif text-lg font-semibold text-background">Admin</p>
        {nav}
      </aside>
    </>
  );
}
