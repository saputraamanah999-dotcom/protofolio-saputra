"use client";

import { useRef } from "react";
import { useLocale } from "next-intl";
import { motion, useScroll, useSpring } from "framer-motion";
import { Briefcase, GraduationCap, CalendarDays } from "lucide-react";
import { GlassSurface, GlassTabs } from "@/components/glass";
import { useState } from "react";
import { Reveal } from "@/components/motion/Reveal";
import { SectionHeading } from "./SectionHeading";
import { pick, type Experience as Exp, type Education } from "@/lib/fields";

interface ExperienceProps {
  experiences: Exp[];
  education: Education[];
}

function fmtDate(d: string | null, locale: "id" | "en") {
  if (!d) return "";
  return new Intl.DateTimeFormat(locale === "id" ? "id-ID" : "en-US", {
    month: "short", year: "numeric",
  }).format(new Date(d));
}

/** Timeline vertikal dengan garis cahaya yang terisi saat scroll. */
export function Experience({ experiences, education }: ExperienceProps) {
  const locale = useLocale() as "id" | "en";
  const [tab, setTab] = useState("work");
  const listRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: listRef, offset: ["start 0.75", "end 0.6"] });
  const fill = useSpring(scrollYProgress, { stiffness: 90, damping: 24 });

  if (experiences.length === 0 && education.length === 0) return null;
  const showTabs = experiences.length > 0 && education.length > 0;
  const activeTab = !showTabs ? (experiences.length > 0 ? "work" : "study") : tab;

  return (
    <section id="experience" className="mx-auto w-full max-w-4xl scroll-mt-28 px-5 py-20 sm:px-8 sm:py-28">
      <SectionHeading
        kicker={locale === "id" ? "Perjalanan" : "Journey"}
        title={locale === "id" ? "Pengalaman & pendidikan." : "Experience & education."}
        align="center"
      />
      {showTabs && (
        <div className="mt-6 flex justify-center">
          <GlassTabs
            id="exp-tabs"
            value={tab}
            onChange={setTab}
            items={[
              { value: "work", label: locale === "id" ? "Pengalaman" : "Experience", icon: <Briefcase size={15} /> },
              { value: "study", label: locale === "id" ? "Pendidikan" : "Education", icon: <GraduationCap size={15} /> },
            ]}
          />
        </div>
      )}

      <div ref={listRef} className="relative mt-10">
        {/* rel + garis cahaya */}
        <div aria-hidden className="absolute top-2 bottom-2 left-[19px] w-[3px] rounded-full bg-black/8 sm:left-[23px] dark:bg-white/12" />
        <motion.div
          aria-hidden
          style={{ scaleY: fill }}
          className="absolute top-2 bottom-2 left-[19px] w-[3px] origin-top rounded-full bg-[linear-gradient(180deg,#4f46e5,#7c3aed,#14b8a6)] shadow-[0_0_16px_rgba(124,58,237,0.6)] sm:left-[23px]"
        />

        <div className="flex flex-col gap-4">
          {activeTab === "work" && experiences.map((e, i) => (
            <Reveal key={e.id} index={Math.min(i, 2)}>
              <div className="relative pl-14 sm:pl-16">
                <span className="absolute top-6 left-[11px] grid h-[19px] w-[19px] place-items-center rounded-full border-2 border-violet-500 bg-[var(--page-bg)] sm:left-[15px]">
                  <span className="h-1.5 w-1.5 rounded-full bg-violet-500" />
                </span>
                <GlassSurface interactive className="p-5 sm:p-6">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="type-headline">{pick(e, "role", locale)}</h3>
                    {e.is_current && (
                      <span className="type-caption rounded-full bg-emerald-500/15 px-2.5 py-0.5 font-bold text-emerald-600 dark:text-emerald-300">
                        {locale === "id" ? "Saat ini" : "Current"}
                      </span>
                    )}
                  </div>
                  <p className="type-subhead mt-0.5 font-semibold text-violet-600 dark:text-violet-300">
                    {e.company}{pick(e, "location", locale) ? ` · ${pick(e, "location", locale)}` : ""}
                  </p>
                  <p className="type-caption mt-1.5 flex items-center gap-1.5 font-medium text-[var(--ink-faint)]">
                    <CalendarDays size={13} />
                    {fmtDate(e.start_date, locale)} — {e.is_current ? (locale === "id" ? "Sekarang" : "Present") : fmtDate(e.end_date, locale)}
                  </p>
                  {pick(e, "description", locale) && (
                    <p className="type-subhead mt-2.5 text-[var(--ink-muted)]">{pick(e, "description", locale)}</p>
                  )}
                </GlassSurface>
              </div>
            </Reveal>
          ))}
          {activeTab === "study" && education.map((e, i) => (
            <Reveal key={e.id} index={Math.min(i, 2)}>
              <div className="relative pl-14 sm:pl-16">
                <span className="absolute top-6 left-[11px] grid h-[19px] w-[19px] place-items-center rounded-full border-2 border-teal-500 bg-[var(--page-bg)] sm:left-[15px]">
                  <span className="h-1.5 w-1.5 rounded-full bg-teal-500" />
                </span>
                <GlassSurface interactive className="p-5 sm:p-6">
                  <h3 className="type-headline">{e.school}</h3>
                  <p className="type-subhead mt-0.5 font-semibold text-teal-600 dark:text-teal-300">
                    {[pick(e, "degree", locale), pick(e, "field", locale)].filter(Boolean).join(" · ")}
                  </p>
                  {(e.start_year || e.end_year) && (
                    <p className="type-caption mt-1.5 font-medium text-[var(--ink-faint)]">
                      {e.start_year ?? "?"} — {e.end_year ?? (locale === "id" ? "Sekarang" : "Present")}
                    </p>
                  )}
                  {pick(e, "description", locale) && (
                    <p className="type-subhead mt-2.5 text-[var(--ink-muted)]">{pick(e, "description", locale)}</p>
                  )}
                </GlassSurface>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
