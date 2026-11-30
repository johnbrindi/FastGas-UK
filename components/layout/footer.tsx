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
          {(settings.instagramUrl || settings.xUrl) && (
            <div className="mt-5 flex gap-2">
              {settings.instagramUrl && (
                <a href={settings.instagramUrl} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="flex size-10 items-center justify-center rounded-full border border-background/20 text-background/70 hover:border-background hover:text-background">
                  <svg viewBox="0 0 24 24" className="size-[18px]" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                    <rect x="3" y="3" width="18" height="18" rx="5" />
                    <circle cx="12" cy="12" r="4" />
                    <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                  </svg>
                </a>
              )}
              {settings.xUrl && (
                <a href={settings.xUrl} target="_blank" rel="noopener noreferrer" aria-label="X (Twitter)" className="flex size-10 items-center justify-center rounded-full border border-background/20 text-background/70 hover:border-background hover:text-background">
                  <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden>
                    <path d="M18.24 2.25h3.31l-7.23 8.26 8.5 11.24h-6.66l-5.21-6.82-5.97 6.82H1.67l7.73-8.84L1.25 2.25h6.83l4.71 6.23 5.45-6.23Zm-1.16 17.52h1.83L7.08 4.13H5.12l11.96 15.64Z" />
                  </svg>
                </a>
              )}
            </div>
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
