"use client";

import { useLocale } from "next-intl";
import { MapPin, Code2, FolderKanban, NotebookPen, Quote } from "lucide-react";
import { GlassSurface } from "@/components/glass";
import { Reveal } from "@/components/motion/Reveal";
import { SectionHeading } from "./SectionHeading";
import { pick, type Profile } from "@/lib/fields";

interface AboutProps {
  profile: Profile;
  stats: { projects: number; skills: number; posts: number };
}

/** About: sticky intro kiri + bento kanan (bio, lokasi, statistik, quote). */
export function About({ profile, stats }: AboutProps) {
  const locale = useLocale() as "id" | "en";
  const bio = pick(profile, "bio", locale);
  const location = pick(profile, "location", locale);

  const statCards = [
    { icon: <FolderKanban size={20} />, value: stats.projects, label: locale === "id" ? "Proyek selesai" : "Projects shipped" },
    { icon: <Code2 size={20} />, value: stats.skills, label: locale === "id" ? "Keahlian" : "Skills" },
    { icon: <NotebookPen size={20} />, value: stats.posts, label: locale === "id" ? "Tulisan" : "Articles" },
  ];

  return (
    <section id="about" className="mx-auto w-full max-w-6xl scroll-mt-28 px-5 py-20 sm:px-8 sm:py-28">
      <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <SectionHeading
            kicker={locale === "id" ? "Tentang" : "About"}
            title={locale === "id" ? "Halo, saya Saputra." : "Hi, I'm Saputra."}
            desc={bio}
          />
          <Reveal index={2}>
            <div className="glass mt-6 inline-flex items-center gap-2 rounded-full px-4 py-2.5">
              <MapPin size={16} className="text-rose-500" />
              <span className="type-subhead font-semibold">{location}</span>
              <span className="type-caption text-[var(--ink-faint)]">GMT+8</span>
            </div>
          </Reveal>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {statCards.map((s, i) => (
            <Reveal key={s.label} index={i}>
              <GlassSurface interactive className="p-6 text-center">
                <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-[linear-gradient(135deg,rgba(124,58,237,0.2),rgba(45,212,191,0.2))] text-violet-600 dark:text-violet-300">
                  {s.icon}
                </span>
                <div className="mt-3 text-4xl font-bold tracking-tight tabular-nums">{s.value}</div>
                <div className="type-subhead mt-1 text-[var(--ink-muted)]">{s.label}</div>
              </GlassSurface>
            </Reveal>
          ))}
          <Reveal index={3} className="sm:col-span-2">
            <GlassSurface variant="holo" interactive className="p-6 sm:p-8">
              <Quote size={24} className="opacity-50" />
              <blockquote className="type-title-2 mt-3 leading-snug font-medium tracking-tight">
                {locale === "id"
                  ? "“Website yang bagus itu seperti warung yang rame: cepat disajikan, enak, dan bikin orang balik lagi.”"
                  : "\"A great website is like a busy warung: served fast, delicious, and keeps people coming back.\""}
              </blockquote>
              <p className="type-footnote mt-3 font-semibold tracking-wide uppercase opacity-60">
                — {profile.full_name}
              </p>
            </GlassSurface>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
