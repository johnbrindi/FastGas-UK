import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/utils";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { RichText } from "@/components/ui/rich-text";

async function getPage(slug: string) {
  return db.contentPage.findFirst({ where: { slug, type: "PAGE", isPublished: true } });
}

export async function generateMetadata({ params }: PageProps<"/pages/[slug]">): Promise<Metadata> {
  const page = await getPage((await params).slug);
  return page ? { title: page.title } : { title: "Not found" };
}

export default async function ContentPageRoute({ params }: PageProps<"/pages/[slug]">) {
  const page = await getPage((await params).slug);
  if (!page) notFound();
  return (
    <article className="mx-auto max-w-3xl px-4 py-8">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: page.title }]} />
      <h1 className="mb-2 font-serif text-4xl font-bold">{page.title}</h1>
      <p className="mb-8 text-xs text-muted-foreground">Last updated {formatDate(page.updatedAt)}</p>
      <RichText text={page.body} />
    </article>
  );
}
