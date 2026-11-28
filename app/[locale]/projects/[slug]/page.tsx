import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { ArrowLeft, ArrowUpRight, Github, Eye } from "lucide-react";
import { GlassSurface, GlassButton } from "@/components/glass";
import { Link } from "@/i18n/navigation";
import { Reveal } from "@/components/motion/Reveal";
import { ScrollProgress } from "@/components/site/ScrollProgress";
import { Tracker } from "@/components/site/Tracker";
import { ShareButtons } from "@/components/site/ShareButtons";
import { Footer } from "@/components/site/Footer";
import { getProjectBySlug, getProjects, getProfile, getSocialLinks } from "@/lib/content";
import { pick, type Locale } from "@/lib/fields";
import { createStaticClient } from "@/lib/supabase/static";
import { createAdminClient } from "@/lib/supabase/admin";

export const revalidate = 60;

export async function generateStaticParams() {
  const projects = await getProjects();
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata(
  { params }: { params: Promise<{ locale: string; slug: string }> }
): Promise<Metadata> {
  const { locale, slug } = await params;
  const p = await getProjectBySlug(slug);
  if (!p) return {};
  const title = pick(p, "title", locale as Locale);
  return {
    title,
    description: pick(p, "summary", locale as Locale),
    openGraph: p.cover_url ? { images: [p.cover_url] } : undefined,
  };
}

/** Halaman studi kasus: masalah → proses → hasil. Mendukung link privat ?client=. */
export default async function ProjectDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string; slug: string }>;
  searchParams?: Promise<{ client?: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const loc = locale as Locale;
  const sp = searchParams ? await searchParams : {};
  const clientToken = sp.client ?? null;

  let project = await getProjectBySlug(slug);
  // Link privat: proyek draft bisa dibuka dengan token ?client= yang cocok
  if (!project && clientToken) {
    try {
      const supabase = createStaticClient();
      if (supabase) {
        const { data } = await supabase
          .from("projects")
          .select("*")
          .eq("slug", slug)
          .eq("client_token", clientToken)
          .is("deleted_at", null)
          .single();
        if (data) project = data;
      }
    } catch {}
  }
  if (!project) notFound();

  const [profile, socials, all] = await Promise.all([getProfile(), getSocialLinks(), getProjects()]);
  const related = all.filter((p) => p.id !== project.id).slice(0, 2);

  // Galeri gambar proyek
  let images: { id: string; image_url: string; alt_id: string; alt_en: string; caption_id: string; caption_en: string }[] = [];
  try {
    const supabase = createStaticClient();
    if (!supabase) throw new Error("no db");
    const { data } = await supabase
      .from("project_images")
      .select("id, image_url, alt_id, alt_en, caption_id, caption_en")
      .eq("project_id", project.id)
      .eq("is_published", true)
      .is("deleted_at", null)
      .order("sort_order");
    if (data) images = data;
  } catch {}

  // View counter (fire-and-forget, service role karena anon tak boleh update)
  try {
    const admin = createAdminClient();
    await admin.from("projects").update({ views: project.views + 1 }).eq("id", project.id);
  } catch {}

  const title = pick(project, "title", loc);
  const sections = [
    { key: "problem", label: loc === "id" ? "Masalah" : "Problem", num: "01" },
    { key: "process", label: loc === "id" ? "Proses" : "Process", num: "02" },
    { key: "result", label: loc === "id" ? "Hasil" : "Outcome", num: "03" },
  ].filter((s) => pick(project, s.key, loc));

  return (
    <>
      <ScrollProgress />
      <Tracker />
      <article className="mx-auto w-full max-w-4xl px-5 pt-32 pb-16 sm:px-8">
        <Reveal>
          <Link href="/#projects" className="type-subhead inline-flex items-center gap-1.5 font-semibold text-[var(--ink-muted)] hover:text-[var(--ink)]">
            <ArrowLeft size={16} />
            {loc === "id" ? "Semua proyek" : "All projects"}
          </Link>
        </Reveal>

        {!project.is_published && (
          <div className="glass mt-4 rounded-2xl border-amber-400/40 bg-amber-500/10 p-4">
            <p className="type-subhead font-bold text-amber-700 dark:text-amber-300">
              {loc === "id" ? "Pratinjau privat — halaman ini belum dipublikasikan. Mohon jangan sebarkan link ini." : "Private preview — this page is not published yet. Please do not share this link."}
            </p>
          </div>
        )}

        <Reveal index={1}>
          <div className="mt-4 flex items-center gap-2">
            <span className="type-caption rounded-full bg-violet-500/15 px-3 py-1 font-bold text-violet-600 uppercase dark:text-violet-300">
              {project.category}
            </span>
            {project.year && <span className="type-caption font-semibold text-[var(--ink-faint)]">{project.year}</span>}
            {project.client_name && <span className="type-caption font-semibold text-[var(--ink-faint)]">· {project.client_name}</span>}
          </div>
          <h1 className="mt-3 text-[clamp(34px,6vw,64px)] leading-[1.03] font-bold tracking-[-0.03em]">{title}</h1>
          <p className="type-body mt-3 max-w-2xl text-[var(--ink-muted)]">{pick(project, "summary", loc)}</p>
        </Reveal>

        <Reveal index={2}>
          <div className="mt-6 flex flex-wrap items-center gap-2">
            {project.live_url && (
              <a href={project.live_url} target="_blank" rel="noopener noreferrer">
                <GlassButton size="sm">
                  {loc === "id" ? "Kunjungi live" : "Visit live"}
                  <ArrowUpRight size={15} />
                </GlassButton>
              </a>
            )}
            {project.github_url && (
              <a href={project.github_url} target="_blank" rel="noopener noreferrer">
                <GlassButton size="sm" variant="ghost">
                  <Github size={16} /> GitHub
                </GlassButton>
              </a>
            )}
            <ShareButtons title={title} />
            <span className="type-caption ml-auto inline-flex items-center gap-1 font-semibold text-[var(--ink-faint)]">
              <Eye size={13} /> {project.views} {loc === "id" ? "dilihat" : "views"}
            </span>
          </div>
        </Reveal>

        {project.cover_url ? (
          <Reveal index={1}>
            <GlassSurface className="mt-8 overflow-hidden !rounded-[28px]">
              <div className="relative aspect-[16/9]">
                <Image src={project.cover_url} alt={title} fill className="object-cover" priority sizes="(max-width: 896px) 100vw, 896px" />
              </div>
            </GlassSurface>
          </Reveal>
        ) : project.video_url ? (
          <Reveal index={1}>
            <GlassSurface className="mt-8 overflow-hidden !rounded-[28px]">
              <video src={project.video_url} controls playsInline className="aspect-video w-full" />
            </GlassSurface>
          </Reveal>
        ) : null}

        {project.tech_stack.length > 0 && (
          <Reveal>
            <div className="mt-6 flex flex-wrap gap-2">
              {project.tech_stack.map((t) => (
                <span key={t} className="glass glass-subtle type-subhead rounded-full px-4 py-1.5 font-semibold">
                  {t}
                </span>
              ))}
            </div>
          </Reveal>
        )}

        {pick(project, "description", loc) && (
          <Reveal>
            <GlassSurface className="mt-8 p-6 sm:p-8">
              <p className="type-body whitespace-pre-line">{pick(project, "description", loc)}</p>
            </GlassSurface>
          </Reveal>
        )}

        {sections.map((s, i) => (
          <Reveal key={s.key} index={i}>
            <GlassSurface variant={i === 2 ? "holo" : "default"} interactive className="mt-4 p-6 sm:p-8">
              <div className="flex items-baseline gap-3">
                <span className="text-gradient text-sm font-bold tabular-nums">{s.num}</span>
                <h2 className="type-title-2 tracking-tight">{s.label}</h2>
              </div>
              <p className="type-body mt-3 whitespace-pre-line text-[var(--ink-muted)]">
                {pick(project, s.key, loc)}
              </p>
            </GlassSurface>
          </Reveal>
        ))}

        {images.length > 0 && (
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {images.map((img, i) => (
              <Reveal key={img.id} index={i % 2}>
                <GlassSurface className="overflow-hidden !rounded-[24px]">
                  <div className="relative aspect-[4/3]">
                    <Image
                      src={img.image_url}
                      alt={pick(img, "alt", loc) || title}
                      fill
                      className="object-cover"
                      sizes="(max-width: 640px) 100vw, 50vw"
                      loading="lazy"
                    />
                  </div>
                  {pick(img, "caption", loc) && (
                    <p className="type-footnote px-5 py-3 text-[var(--ink-muted)]">{pick(img, "caption", loc)}</p>
                  )}
                </GlassSurface>
              </Reveal>
            ))}
          </div>
        )}

        {related.length > 0 && (
          <div className="mt-12">
            <h2 className="type-title-2 tracking-tight">
              {loc === "id" ? "Proyek lain" : "More projects"}
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {related.map((r) => (
                <Link key={r.id} href={`/projects/${r.slug}`}>
                  <GlassSurface interactive className="group p-5">
                    <p className="type-caption font-bold text-violet-600 uppercase dark:text-violet-300">{r.category}</p>
                    <p className="type-headline mt-1 transition-colors group-hover:text-violet-600">
                      {pick(r, "title", loc)}
                    </p>
                  </GlassSurface>
                </Link>
              ))}
            </div>
          </div>
        )}
      </article>
      <Footer profile={profile} socials={socials} />
    </>
  );
}
