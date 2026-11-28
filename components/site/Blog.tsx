"use client";

import Image from "next/image";
import { useLocale } from "next-intl";
import { ArrowUpRight, Clock3, Eye } from "lucide-react";
import { GlassSurface, GlassButton } from "@/components/glass";
import { Link } from "@/i18n/navigation";
import { Reveal } from "@/components/motion/Reveal";
import { SectionHeading } from "./SectionHeading";
import { pick, type BlogPost } from "@/lib/fields";

function fmtDate(d: string | null, locale: "id" | "en") {
  if (!d) return "";
  return new Intl.DateTimeFormat(locale === "id" ? "id-ID" : "en-US", {
    day: "numeric", month: "long", year: "numeric",
  }).format(new Date(d));
}

export function BlogCard({ post, locale }: { post: BlogPost; locale: "id" | "en" }) {
  return (
    <Link href={`/blog/${post.slug}`} className="block h-full">
      <GlassSurface interactive className="group flex h-full flex-col overflow-hidden !rounded-[28px]">
        {post.cover_url ? (
          <div className="relative h-44 overflow-hidden">
            <Image
              src={post.cover_url}
              alt={pick(post, "title", locale)}
              fill
              className="object-cover transition-transform duration-700 group-hover:scale-105"
              sizes="(max-width: 768px) 100vw, 33vw"
            />
          </div>
        ) : (
          <div className="relative h-28 overflow-hidden bg-[linear-gradient(120deg,rgba(79,70,229,0.25),rgba(20,184,166,0.25),rgba(251,113,133,0.2))]">
            <div className="mesh-blob top-[-60%] right-[10%] h-32 w-32 animate-blob-a bg-white/50" />
          </div>
        )}
        <div className="flex flex-1 flex-col p-5">
          <div className="type-caption flex items-center gap-3 font-semibold text-[var(--ink-faint)]">
            <span>{fmtDate(post.published_at ?? post.created_at, locale)}</span>
            <span className="inline-flex items-center gap-1">
              <Clock3 size={12} /> {post.reading_minutes} {locale === "id" ? "mnt" : "min"}
            </span>
            <span className="inline-flex items-center gap-1">
              <Eye size={12} /> {post.views}
            </span>
          </div>
          <h3 className="type-headline mt-2 tracking-tight transition-colors group-hover:text-violet-600 dark:group-hover:text-violet-300">
            {pick(post, "title", locale)}
          </h3>
          <p className="type-subhead mt-1 line-clamp-2 text-[var(--ink-muted)]">{pick(post, "excerpt", locale)}</p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {post.tags.slice(0, 3).map((tag) => (
              <span key={tag} className="type-caption rounded-full bg-black/6 px-2.5 py-0.5 font-semibold dark:bg-white/10">
                #{tag}
              </span>
            ))}
          </div>
        </div>
      </GlassSurface>
    </Link>
  );
}

/** Blog preview di home (3 terbaru + tautan arsip). */
export function Blog({ posts }: { posts: BlogPost[] }) {
  const locale = useLocale() as "id" | "en";
  if (posts.length === 0) return null;
  const latest = posts.slice(0, 3);

  return (
    <section id="blog" className="mx-auto w-full max-w-6xl scroll-mt-28 px-5 py-20 sm:px-8 sm:py-28">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <SectionHeading
          kicker={locale === "id" ? "Catatan" : "Notes"}
          title={locale === "id" ? "Tulisan & pemikiran." : "Writing & thoughts."}
        />
        {posts.length > 3 && (
          <Link href="/blog">
            <GlassButton variant="ghost" size="sm">
              {locale === "id" ? "Semua tulisan" : "All posts"}
              <ArrowUpRight size={15} />
            </GlassButton>
          </Link>
        )}
      </div>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {latest.map((p, i) => (
          <Reveal key={p.id} index={i}>
            <BlogCard post={p} locale={locale} />
          </Reveal>
        ))}
      </div>
    </section>
  );
}
