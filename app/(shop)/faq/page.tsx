import type { Metadata } from "next";
import { db } from "@/lib/db";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { FaqList } from "@/components/layout/faq-list";

export const metadata: Metadata = { title: "Frequently Asked Questions" };

export default async function FaqPage() {
  const faqs = await db.faq.findMany({ where: { isPublished: true }, orderBy: [{ category: "asc" }, { sortOrder: "asc" }] });
  const groups = Object.entries(
    faqs.reduce<Record<string, typeof faqs>>((acc, f) => {
      (acc[f.category] ??= []).push(f);
      return acc;
    }, {}),
  );
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })),
  };
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "FAQ" }]} />
      <h1 className="mb-8 font-serif text-4xl font-bold">Frequently asked questions</h1>
      <div className="space-y-10">
        {groups.map(([category, items]) => (
          <section key={category}>
            <h2 className="mb-3 text-xs font-semibold uppercase tracking-widest text-muted-foreground">{category}</h2>
            <FaqList faqs={items} />
          </section>
        ))}
        {faqs.length === 0 && <p className="text-muted-foreground">No FAQs published yet.</p>}
      </div>
    </div>
  );
}
