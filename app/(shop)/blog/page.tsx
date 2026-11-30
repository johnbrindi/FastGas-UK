import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/utils";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";

export const metadata: Metadata = { title: "Blog" };

export default async function BlogPage() {
  const posts = await db.contentPage.findMany({ where: { type: "POST", isPublished: true }, orderBy: { createdAt: "desc" } });
  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Blog" }]} />
      <h1 className="mb-8 font-serif text-4xl font-bold">From the kitchen</h1>
      <div className="grid gap-4 sm:grid-cols-2">
        {posts.map((p) => (
          <Link key={p.id} href={`/blog/${p.slug}`} className="group rounded-md border bg-card p-6 transition-shadow hover:shadow-md">
            <p className="text-xs text-muted-foreground">{formatDate(p.createdAt)}</p>
            <h2 className="mt-2 font-serif text-xl font-semibold group-hover:text-accent">{p.title}</h2>
            {p.excerpt && <p className="mt-2 text-sm text-muted-foreground">{p.excerpt}</p>}
          </Link>
        ))}
        {posts.length === 0 && <p className="text-muted-foreground">No posts yet.</p>}
      </div>
    </div>
  );
}
