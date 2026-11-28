import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { ArrowLeft, Clock3, Eye } from "lucide-react";
import { GlassSurface } from "@/components/glass";
import { Link } from "@/i18n/navigation";
import { Reveal } from "@/components/motion/Reveal";
import { ScrollProgress } from "@/components/site/ScrollProgress";
import { Tracker } from "@/components/site/Tracker";
import { Markdown } from "@/components/site/Markdown";
import { ShareButtons } from "@/components/site/ShareButtons";
import { ViewCounter } from "@/components/site/ViewCounter";
import { BlogCard } from "@/components/site/Blog";
import { Footer } from "@/components/site/Footer";
import { getBlogPostBySlug, getBlogPosts, getProfile, getSocialLinks } from "@/lib/content";
import { pick, type Locale } from "@/lib/fields";

export const revalidate = 60;

export async function generateStaticParams() {
  const posts = await getBlogPosts();
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata(
  { params }: { params: Promise<{ locale: string; slug: string }> }
): Promise<Metadata> {
  const { locale, slug } = await params;
  const p = await getBlogPostBySlug(slug);
  if (!p) return {};
  return {
    title: pick(p, "title", locale as Locale),
    description: pick(p, "excerpt", locale as Locale),
    openGraph: p.cover_url ? { images: [p.cover_url] } : undefined,
  };
}

/** Halaman artikel: Markdown aman + estimasi baca + view counter + share. */
export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const loc = locale as Locale;
  const post = await getBlogPostBySlug(slug);
  if (!post) notFound();

  const [profile, socials, all] = await Promise.all([getProfile(), getSocialLinks(), getBlogPosts()]);
  const related = all.filter((p) => p.id !== post.id).slice(0, 2);
  const date = new Intl.DateTimeFormat(loc === "id" ? "id-ID" : "en-US", {
    day: "numeric", month: "long", year: "numeric",
  }).format(new Date(post.published_at ?? post.created_at));

  return (
    <>
      <ScrollProgress />
      <Tracker />
      <ViewCounter slug={slug} />
      <article className="mx-auto w-full max-w-3xl px-5 pt-32 pb-16 sm:px-8">
        <Reveal>
          <Link href="/blog" className="type-subhead inline-flex items-center gap-1.5 font-semibold text-[var(--ink-muted)] hover:text-[var(--ink)]">
            <ArrowLeft size={16} />
            {loc === "id" ? "Semua tulisan" : "All posts"}
          </Link>
        </Reveal>
        <Reveal index={1}>
          <h1 className="mt-4 text-[clamp(30px,5.5vw,54px)] leading-[1.05] font-bold tracking-[-0.03em]">
            {pick(post, "title", loc)}
          </h1>
          <p className="type-body mt-3 text-[var(--ink-muted)]">{pick(post, "excerpt", loc)}</p>
          <div className="type-subhead mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 font-medium text-[var(--ink-faint)]">
            <span>{date}</span>
            <span className="inline-flex items-center gap-1">
              <Clock3 size={14} /> {post.reading_minutes} {loc === "id" ? "mnt baca" : "min read"}
            </span>
            <span className="inline-flex items-center gap-1">
              <Eye size={14} /> {post.views}
            </span>
            <span className="ml-auto"><ShareButtons title={pick(post, "title", loc)} /></span>
          </div>
          {post.tags.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {post.tags.map((tag) => (
                <span key={tag} className="type-caption rounded-full bg-violet-500/12 px-3 py-1 font-semibold text-violet-600 dark:text-violet-300">
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </Reveal>

        {post.cover_url && (
          <Reveal index={1}>
            <GlassSurface className="mt-8 overflow-hidden !rounded-[28px]">
              <div className="relative aspect-[16/9]">
                <Image
                  src={post.cover_url}
                  alt={pick(post, "title", loc)}
                  fill
                  className="object-cover"
                  priority
                  sizes="(max-width: 768px) 100vw, 768px"
                />
              </div>
            </GlassSurface>
          </Reveal>
        )}

        <Reveal>
          <GlassSurface className="mt-8 p-6 sm:p-10">
            <Markdown content={pick(post, "content", loc)} />
          </GlassSurface>
        </Reveal>

        {related.length > 0 && (
          <div className="mt-12">
            <h2 className="type-title-2 tracking-tight">
              {loc === "id" ? "Lanjut baca" : "Keep reading"}
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {related.map((r) => (
                <BlogCard key={r.id} post={r} locale={loc} />
              ))}
            </div>
          </div>
        )}
      </article>
      <Footer profile={profile} socials={socials} />
    </>
  );
}
