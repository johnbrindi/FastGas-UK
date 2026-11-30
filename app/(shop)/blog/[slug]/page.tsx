import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/utils";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { RichText } from "@/components/ui/rich-text";

async function getPost(slug: string) {
  return db.contentPage.findFirst({ where: { slug, type: "POST", isPublished: true } });
}

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const post = await getPost((await params).slug);
  return post ? { title: post.title, description: post.excerpt ?? undefined } : { title: "Not found" };
}

export default async function BlogPostPage({ params }: PageProps<"/blog/[slug]">) {
  const post = await getPost((await params).slug);
  if (!post) notFound();
  return (
    <article className="mx-auto max-w-3xl px-4 py-8">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Blog", href: "/blog" }, { label: post.title }]} />
      <p className="text-sm text-muted-foreground">{formatDate(post.createdAt)}</p>
      <h1 className="mt-2 mb-8 font-serif text-4xl font-bold leading-tight">{post.title}</h1>
      <RichText text={post.body} />
    </article>
  );
}
