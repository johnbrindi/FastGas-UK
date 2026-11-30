import Link from "next/link";
import { db } from "@/lib/db";
import { SAFETY_NOTICE } from "@/lib/compliance";
import { getSettings } from "@/lib/settings";
import { whatsappLink } from "@/lib/whatsapp";
import { Logo } from "./logo";

export async function Footer() {
  const [settings, categories] = await Promise.all([
    getSettings(),
    db.category.findMany({ orderBy: { sortOrder: "asc" }, select: { name: true, slug: true }, take: 6 }),
  ]);
  const year = new Date().getFullYear();
  const whatsapp = whatsappLink(settings.whatsappNumber);
  const email = settings.supportEmail.endsWith("@example.com") ? "" : settings.supportEmail;
  const columns = [
    {
      title: "Procurement",
      links: [
        { href: "/products", label: "All products" },
        { href: "/categories", label: "Categories" },
        ...categories.slice(0, 4).map((c) => ({ href: `/products?category=${c.slug}`, label: c.name })),
      ],
    },
    {
      title: "Trade Desk",
      links: [
        { href: "/wholesale", label: "Wholesale programme" },
        { href: "/wholesale#apply", label: "Apply for a trade account" },
        { href: "/pages/wholesale-moq", label: "Wholesale MOQ standards" },
        { href: "/pages/shipping", label: "Logistics & shipping" },
      ],
    },
    {
      title: "Corporate",
      links: [
        { href: "/pages/about", label: `About ${settings.storeName}` },
        { href: "/blog", label: "Blog" },
        { href: "/pages/compliance", label: "Compliance" },
        { href: "/faq", label: "FAQ" },
        { href: "/contact", label: "Contact" },
      ],
    },
    {
      title: "Governance",
      links: [
        { href: "/pages/terms", label: "Terms of Service" },
        { href: "/pages/privacy", label: "Privacy & Data Protection" },
        { href: "/pages/refunds", label: "Refund & Return Policy" },
        { href: "/pages/age-policy", label: "Statutory Age Policy (18+)" },
      ],
    },
  ];

  return (
    <footer className="mt-20 bg-foreground text-background">
      <div className="border-b border-background/10 bg-destructive/90 px-4 py-3 text-center text-xs font-medium text-white">{SAFETY_NOTICE}</div>
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 md:grid-cols-2 lg:grid-cols-6">
        <div className="lg:col-span-2">
          <Logo name={settings.storeName} inverted />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-background/60">
            {settings.storeName} supplies culinary gas, cream whippers and accessories to professional kitchens, cafés and caterers. Every order containing
            age-restricted products is verified before dispatch.
          </p>
          {whatsapp && (
            <p className="mt-4 text-sm text-background/60">
              WhatsApp:{" "}
              <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="hover:text-background">
                {settings.whatsappNumber}
              </a>
            </p>
          )}
          {email && (
            <p className="mt-1 text-sm text-background/60">
              <a href={`mailto:${email}`} className="hover:text-background">
                {email}
              </a>
            </p>
          )}
        </div>
        {columns.map((col) => (
          <div key={col.title}>
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-widest text-background/40">{col.title}</h3>
            <ul className="space-y-2 text-sm">
              {col.links.map((l) => (
                <li key={l.href + l.label}>
                  <Link href={l.href} className="text-background/70 hover:text-background">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-background/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-6 text-xs text-background/40 md:flex-row md:justify-between">
          <p>
            © {year} {settings.storeName}. All rights reserved.
          </p>
          <p className="max-w-2xl md:text-right">
            Products are supplied for lawful culinary and catering use only. Customers must comply with the laws of their jurisdiction.
          </p>
        </div>
      </div>
    </footer>
  );
}
