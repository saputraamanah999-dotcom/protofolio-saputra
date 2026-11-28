"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { useLocale } from "next-intl";
import { motion } from "framer-motion";
import { ArrowUpRight, Github, Play } from "lucide-react";
import { GlassSurface, GlassTabs, GlassSheet, GlassButton } from "@/components/glass";
import { Link } from "@/i18n/navigation";
import { Reveal } from "@/components/motion/Reveal";
import { TiltCard } from "@/components/motion/TiltCard";
import { SectionHeading } from "./SectionHeading";
import { pick, type Project } from "@/lib/fields";
import { trackEvent } from "@/lib/track";
import { cn } from "@/lib/utils";

const ART = [
  "from-violet-500/70 via-indigo-500/50 to-teal-400/60",
  "from-teal-400/70 via-cyan-500/50 to-violet-500/60",
  "from-rose-400/70 via-orange-400/50 to-violet-500/60",
  "from-indigo-500/70 via-violet-500/50 to-fuchsia-400/60",
];

/** Generative cover art (bukan gambar stok) bila proyek belum punya cover. */
function CoverArt({ project, index }: { project: Project; index: number }) {
  const [hover, setHover] = useState(false);
  if (project.cover_url) {
    return (
      <div
        className="relative h-48 overflow-hidden sm:h-56"
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
      >
        <Image
          src={project.cover_url}
          alt={project.title_id}
          fill
          className="object-cover transition-transform duration-700 hover:scale-105"
          sizes="(max-width: 768px) 100vw, 50vw"
        />
        {project.video_url && hover && (
          <video
            src={project.video_url}
            autoPlay
            muted
            loop
            playsInline
            className="absolute inset-0 h-full w-full object-cover"
          />
        )}
        {project.video_url && (
          <span className="absolute right-3 bottom-3 grid h-9 w-9 place-items-center rounded-full bg-black/50 text-white [-webkit-backdrop-filter:blur(8px)] [backdrop-filter:blur(8px)]">
            <Play size={15} />
          </span>
        )}
      </div>
    );
  }
  const initials = project.title_id.split(" ").map((w) => w[0]).slice(0, 3).join("");
  return (
    <div className={cn("relative h-48 overflow-hidden bg-gradient-to-br sm:h-56", ART[index % ART.length])}>
      <div className="mesh-blob top-[-30%] left-[10%] h-40 w-40 animate-blob-a bg-white/40" />
      <div className="mesh-blob right-[5%] bottom-[-40%] h-48 w-48 animate-blob-b bg-black/20" />
      <div className="absolute inset-0 grid place-items-center">
        <span className="text-6xl font-bold tracking-tight text-white/90 drop-shadow-lg">{initials}</span>
      </div>
      <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_50%,rgba(0,0,0,0.25))]" />
    </div>
  );
}

function ProjectCard({
  project, index, locale, onQuickView,
}: {
  project: Project;
  index: number;
  locale: "id" | "en";
  onQuickView: (p: Project) => void;
}) {
  const title = pick(project, "title", locale);
  const summary = pick(project, "summary", locale);

  return (
    <TiltCard max={6} className="h-full">
      <GlassSurface className="group flex h-full flex-col overflow-hidden !rounded-[28px]">
        <Link
          href={`/projects/${project.slug}`}
          onClick={() => trackEvent("project_click", project.id, "project")}
          aria-label={title}
        >
          <CoverArt project={project} index={index} />
        </Link>
        <div className="flex flex-1 flex-col p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <span className="type-caption rounded-full bg-violet-500/15 px-2.5 py-1 font-bold text-violet-600 uppercase dark:text-violet-300">
              {project.category}
            </span>
            {project.year && (
              <span className="type-caption font-semibold text-[var(--ink-faint)]">{project.year}</span>
            )}
            {project.featured && (
              <span className="type-caption ml-auto font-bold text-amber-500">★ Featured</span>
            )}
          </div>
          <Link href={`/projects/${project.slug}`} onClick={() => trackEvent("project_click", project.id, "project")}>
            <h3 className="type-title-2 mt-2 tracking-tight transition-colors group-hover:text-violet-600 dark:group-hover:text-violet-300">
              {title}
            </h3>
          </Link>
          <p className="type-subhead mt-1.5 line-clamp-2 text-[var(--ink-muted)]">{summary}</p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {project.tech_stack.slice(0, 4).map((t) => (
              <span key={t} className="type-caption rounded-full border border-white/40 bg-white/25 px-2.5 py-0.5 font-semibold dark:bg-white/8">
                {t}
              </span>
            ))}
          </div>
          <div className="mt-4 flex items-center gap-2 pt-1">
            <Link href={`/projects/${project.slug}`} className="flex-1 sm:hidden">
              <GlassButton size="sm" variant="ghost" className="w-full" onClick={() => onQuickView(project)}>
                {locale === "id" ? "Lihat cepat" : "Quick view"}
              </GlassButton>
            </Link>
            <Link href={`/projects/${project.slug}`} className="hidden flex-1 sm:block">
              <GlassButton size="sm" className="w-full" shine={false}>
                {locale === "id" ? "Studi kasus" : "Case study"}
                <ArrowUpRight size={15} />
              </GlassButton>
            </Link>
            {project.github_url && (
              <a href={project.github_url} target="_blank" rel="noopener noreferrer" aria-label="GitHub"
                onClick={() => trackEvent("project_github", project.id, "project")}>
                <GlassButton size="icon-sm" variant="ghost" aria-label="GitHub">
                  <Github size={16} />
                </GlassButton>
              </a>
            )}
          </div>
        </div>
      </GlassSurface>
    </TiltCard>
  );
}

interface ProjectsProps {
  projects: Project[];
  limit?: number;
}

/** Projects: filter segmented + bento grid + quick-view sheet (mobile). */
export function Projects({ projects, limit }: ProjectsProps) {
  const locale = useLocale() as "id" | "en";
  const [filter, setFilter] = useState("semua");
  const [quick, setQuick] = useState<Project | null>(null);
  const categories = useMemo(
    () => ["semua", ...new Set(projects.map((p) => p.category))],
    [projects]
  );
  if (projects.length === 0) return null;
  const visible = (filter === "semua" ? projects : projects.filter((p) => p.category === filter))
    .slice(0, limit ?? projects.length);

  return (
    <section id="projects" className="mx-auto w-full max-w-6xl scroll-mt-28 px-5 py-20 sm:px-8 sm:py-28">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <SectionHeading
          kicker={locale === "id" ? "Karya" : "Work"}
          title={locale === "id" ? "Bukti, bukan janji." : "Proof, not promises."}
          desc={locale === "id"
            ? "Proyek pilihan dengan studi kasus lengkap: masalah, proses, dan hasil."
            : "Selected projects with full case studies: problem, process, and outcome."}
        />
        {!limit && (
          <GlassTabs
            id="project-filter"
            ariaLabel={locale === "id" ? "Filter kategori" : "Filter category"}
            value={filter}
            onChange={setFilter}
            items={categories.map((c) => ({
              value: c,
              label: c === "semua" ? (locale === "id" ? "Semua" : "All") : c,
            }))}
          />
        )}
      </div>

      <motion.div layout className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((p, i) => (
          <Reveal key={p.id} index={i % 3} className={p.featured && i === 0 ? "sm:col-span-2 lg:col-span-1" : ""}>
            <ProjectCard project={p} index={i} locale={locale} onQuickView={setQuick} />
          </Reveal>
        ))}
      </motion.div>

      {limit && projects.length > limit && (
        <div className="mt-8 text-center">
          <Link href="/projects">
            <GlassButton variant="ghost">
              {locale === "id" ? `Lihat semua ${projects.length} proyek` : `View all ${projects.length} projects`}
              <ArrowUpRight size={16} />
            </GlassButton>
          </Link>
        </div>
      )}

      {/* quick view bottom sheet (mobile) */}
      <GlassSheet
        open={quick !== null}
        onClose={() => setQuick(null)}
        title={quick ? pick(quick, "title", locale) : ""}
        labelledBy="project-quick-title"
      >
        {quick && (
          <div>
            <p className="type-body text-[var(--ink-muted)]">{pick(quick, "summary", locale)}</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {quick.tech_stack.map((t) => (
                <span key={t} className="type-caption rounded-full bg-violet-500/15 px-2.5 py-1 font-semibold text-violet-600 dark:text-violet-300">
                  {t}
                </span>
              ))}
            </div>
            <Link href={`/projects/${quick.slug}`} className="mt-5 block" onClick={() => setQuick(null)}>
              <GlassButton className="w-full">
                {locale === "id" ? "Buka studi kasus" : "Open case study"}
                <ArrowUpRight size={16} />
              </GlassButton>
            </Link>
          </div>
        )}
      </GlassSheet>
    </section>
  );
}
