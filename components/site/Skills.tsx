"use client";

import { useLocale } from "next-intl";
import { motion } from "framer-motion";
import { GlassSurface } from "@/components/glass";
import { Reveal } from "@/components/motion/Reveal";
import { TiltCard } from "@/components/motion/TiltCard";
import { SectionHeading } from "./SectionHeading";
import { pick, type Skill, type SkillCategory } from "@/lib/fields";

interface SkillsProps {
  skills: (Skill & { category: SkillCategory | null })[];
}

/** Skills: kartu kaca per kategori + level bar animasi + marquee teknologi. */
export function Skills({ skills }: SkillsProps) {
  const locale = useLocale() as "id" | "en";
  if (skills.length === 0) return null;

  const groups = new Map<string, { cat: SkillCategory | null; items: typeof skills }>();
  for (const s of skills) {
    const key = s.category?.id ?? "other";
    if (!groups.has(key)) groups.set(key, { cat: s.category, items: [] });
    groups.get(key)!.items.push(s);
  }

  return (
    <section id="skills" className="mx-auto w-full max-w-6xl scroll-mt-28 px-5 py-20 sm:px-8 sm:py-28">
      <SectionHeading
        kicker={locale === "id" ? "Keahlian" : "Skills"}
        title={locale === "id" ? "Senjata sehari-hari." : "Daily drivers."}
        desc={
          locale === "id"
            ? "Stack yang saya pakai untuk membangun produk nyata — dari database sampai animasi."
            : "The stack I use to build real products — from database to animation."
        }
      />

      {/* marquee teknologi */}
      <div className="marquee-mask mt-8 overflow-hidden" aria-hidden>
        <div className="marquee-track gap-3 pr-3">
          {[...skills, ...skills].map((s, i) => (
            <span
              key={`${s.id}-${i}`}
              className="glass glass-subtle type-subhead shrink-0 rounded-full px-5 py-2.5 font-semibold whitespace-nowrap"
            >
              {s.name}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {[...groups.values()].map(({ cat, items }, gi) => (
          <Reveal key={cat?.id ?? "other"} index={gi % 2}>
            <TiltCard max={5} glare={false} className="h-full">
              <GlassSurface interactive className="h-full p-6 sm:p-7">
                <h3 className="type-headline tracking-tight">
                  {cat ? pick(cat, "name", locale) : locale === "id" ? "Lainnya" : "Other"}
                </h3>
                <ul className="mt-5 flex flex-col gap-4">
                  {items.map((s) => (
                    <li key={s.id}>
                      <div className="flex items-baseline justify-between gap-3">
                        <span className="type-subhead font-semibold">{s.name}</span>
                        <span className="type-caption font-bold tabular-nums text-[var(--ink-faint)]">
                          {s.level}%
                        </span>
                      </div>
                      <div
                        role="progressbar"
                        aria-valuenow={s.level}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-label={s.name}
                        className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-black/8 dark:bg-white/12"
                      >
                        <motion.div
                          initial={{ width: 0 }}
                          whileInView={{ width: `${s.level}%` }}
                          viewport={{ once: true, margin: "-40px" }}
                          transition={{ type: "spring", stiffness: 60, damping: 18 }}
                          className="h-full rounded-full"
                          style={{
                            background: `linear-gradient(90deg, ${s.color ?? "#7c3aed"}cc, ${s.color ?? "#7c3aed"})`,
                            boxShadow: `0 2px 10px ${s.color ?? "#7c3aed"}66`,
                          }}
                        />
                      </div>
                    </li>
                  ))}
                </ul>
              </GlassSurface>
            </TiltCard>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
