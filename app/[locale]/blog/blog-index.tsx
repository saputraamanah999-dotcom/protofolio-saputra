"use client";

import { useMemo, useState } from "react";
import { useLocale } from "next-intl";
import { GlassSearch } from "@/components/glass";
import { Reveal } from "@/components/motion/Reveal";
import { SectionHeading } from "@/components/site/SectionHeading";
import { BlogCard } from "@/components/site/Blog";
import { pick, type BlogPost } from "@/lib/fields";
import { cn } from "@/lib/utils";

/** Arsip blog: pencarian + filter tag. */
export function BlogIndex({ posts }: { posts: BlogPost[] }) {
  const locale = useLocale() as "id" | "en";
  const [q, setQ] = useState("");
  const [tag, setTag] = useState<string | null>(null);

  const tags = useMemo(() => [...new Set(posts.flatMap((p) => p.tags))], [posts]);
  const filtered = posts.filter((p) => {
    if (tag && !p.tags.includes(tag)) return false;
    if (!q.trim()) return true;
    const hay = `${pick(p, "title", locale)} ${pick(p, "excerpt", locale)}`.toLowerCase();
    return hay.includes(q.trim().toLowerCase());
  });

  return (
    <div className="mx-auto w-full max-w-6xl px-5 pt-32 pb-16 sm:px-8">
      <SectionHeading
        kicker={locale === "id" ? "Arsip" : "Archive"}
        title={locale === "id" ? "Semua tulisan." : "All posts."}
        desc={locale === "id" ? `${posts.length} tulisan` : `${posts.length} posts`}
      />
      <div className="mt-6 max-w-md">
        <GlassSearch
          placeholder={locale === "id" ? "Cari tulisan…" : "Search posts…"}
          aria-label={locale === "id" ? "Cari tulisan" : "Search posts"}
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>
      {tags.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setTag(null)}
            aria-pressed={tag === null}
            className={cn(
              "haptic type-subhead rounded-full px-4 py-1.5 font-semibold",
              tag === null ? "bg-violet-500 text-white" : "glass glass-subtle"
            )}
          >
            {locale === "id" ? "Semua" : "All"}
          </button>
          {tags.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTag(tag === t ? null : t)}
              aria-pressed={tag === t}
              className={cn(
                "haptic type-subhead rounded-full px-4 py-1.5 font-semibold",
                tag === t ? "bg-violet-500 text-white" : "glass glass-subtle"
              )}
            >
              #{t}
            </button>
          ))}
        </div>
      )}
      {filtered.length === 0 ? (
        <div className="glass mt-8 p-10 text-center">
          <p className="type-body text-[var(--ink-muted)]">
            {locale === "id" ? "Tidak ada tulisan yang cocok." : "No matching posts."}
          </p>
        </div>
      ) : (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p, i) => (
            <Reveal key={p.id} index={i % 3}>
              <BlogCard post={p} locale={locale} />
            </Reveal>
          ))}
        </div>
      )}
    </div>
  );
}
