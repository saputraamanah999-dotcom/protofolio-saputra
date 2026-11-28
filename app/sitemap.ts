import type { MetadataRoute } from "next";
import { getProjects, getBlogPosts } from "@/lib/content";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

/** Sitemap: halaman statis × locale + proyek + tulisan. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [projects, posts] = await Promise.all([
    getProjects().catch(() => []),
    getBlogPosts().catch(() => []),
  ]);
  const now = new Date();
  const entries: MetadataRoute.Sitemap = [];

  for (const locale of ["", "/en"] as const) {
    entries.push(
      { url: `${SITE_URL}${locale || "/"}`, lastModified: now, changeFrequency: "weekly", priority: 1 },
      { url: `${SITE_URL}${locale}/projects`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
      { url: `${SITE_URL}${locale}/blog`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    );
    for (const p of projects) {
      entries.push({
        url: `${SITE_URL}${locale}/projects/${p.slug}`,
        lastModified: p.updated_at ? new Date(p.updated_at) : now,
        changeFrequency: "monthly",
        priority: 0.8,
      });
    }
    for (const p of posts) {
      entries.push({
        url: `${SITE_URL}${locale}/blog/${p.slug}`,
        lastModified: p.updated_at ? new Date(p.updated_at) : now,
        changeFrequency: "monthly",
        priority: 0.7,
      });
    }
  }
  return entries;
}
