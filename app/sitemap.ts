import type { MetadataRoute } from "next";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const [products, pages] = await Promise.all([
    db.product.findMany({ where: { isActive: true }, select: { slug: true, updatedAt: true } }),
    db.contentPage.findMany({ where: { isPublished: true }, select: { slug: true, type: true, updatedAt: true } }),
  ]);
  return [
    ...["", "/products", "/categories", "/wholesale", "/faq", "/contact", "/blog"].map((p) => ({ url: `${base}${p}` })),
    ...products.map((p) => ({ url: `${base}/products/${p.slug}`, lastModified: p.updatedAt })),
    ...pages.map((p) => ({ url: `${base}/${p.type === "POST" ? "blog" : "pages"}/${p.slug}`, lastModified: p.updatedAt })),
  ];
}
