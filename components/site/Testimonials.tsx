"use client";

import { useCallback, useEffect, useState } from "react";
import { useLocale } from "next-intl";
import { AnimatePresence, motion } from "framer-motion";
import { Star, ChevronLeft, ChevronRight, Quote } from "lucide-react";
import { GlassSurface } from "@/components/glass";
import { Reveal } from "@/components/motion/Reveal";
import { SectionHeading } from "./SectionHeading";
import { pick, type Testimonial } from "@/lib/fields";
import { cn } from "@/lib/utils";

/** Testimonials: carousel swipe ala iOS (drag + panah + dots). */
export function Testimonials({ testimonials }: { testimonials: Testimonial[] }) {
  const locale = useLocale() as "id" | "en";
  const [[index, dir], setIndex] = useState([0, 0]);

  const go = useCallback(
    (d: number) => setIndex(([i]) => [(i + d + testimonials.length) % testimonials.length, d]),
    [testimonials.length]
  );

  useEffect(() => {
    if (testimonials.length < 2) return;
    const id = setInterval(() => go(1), 7000);
    return () => clearInterval(id);
  }, [go, testimonials.length]);

  if (testimonials.length === 0) return null;
  const t = testimonials[index];

  return (
    <section id="testimonials" className="mx-auto w-full max-w-4xl scroll-mt-28 px-5 py-20 sm:px-8 sm:py-28">
      <SectionHeading
        kicker={locale === "id" ? "Testimoni" : "Testimonials"}
        title={locale === "id" ? "Kata mereka." : "Kind words."}
        align="center"
      />
      <Reveal>
        <div className="relative mt-8">
          <GlassSurface variant="strong" className="overflow-hidden p-6 sm:p-10">
            <Quote size={28} className="text-violet-500/60" />
            <div className="relative mt-4 min-h-[150px]">
              <AnimatePresence mode="wait" custom={dir}>
                <motion.figure
                  key={t.id}
                  custom={dir}
                  initial={{ opacity: 0, x: dir >= 0 ? 60 : -60 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: dir >= 0 ? -60 : 60 }}
                  transition={{ type: "spring", stiffness: 220, damping: 28 }}
                  drag="x"
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.5}
                  onDragEnd={(_, info) => {
                    if (info.offset.x < -60) go(1);
                    else if (info.offset.x > 60) go(-1);
                  }}
                  className="cursor-grab active:cursor-grabbing"
                >
                  <blockquote className="type-title-2 leading-snug font-medium tracking-tight">
                    “{pick(t, "message", locale)}”
                  </blockquote>
                  <figcaption className="mt-5 flex items-center gap-3">
                    <span className="grid h-12 w-12 place-items-center rounded-full bg-[linear-gradient(135deg,#6366f1,#14b8a6)] text-lg font-bold text-white">
                      {t.name.charAt(0)}
                    </span>
                    <span>
                      <span className="type-subhead block font-bold">{t.name}</span>
                      <span className="type-footnote block text-[var(--ink-muted)]">
                        {[pick(t, "role", locale), t.company].filter(Boolean).join(" · ")}
                      </span>
                    </span>
                    <span className="ml-auto flex gap-0.5" aria-label={`${t.rating}/5`}>
                      {Array.from({ length: t.rating }).map((_, i) => (
                        <Star key={i} size={15} className="fill-amber-400 text-amber-400" />
                      ))}
                    </span>
                  </figcaption>
                </motion.figure>
              </AnimatePresence>
            </div>
          </GlassSurface>

          {testimonials.length > 1 && (
            <div className="mt-5 flex items-center justify-center gap-4">
              <button type="button" aria-label={locale === "id" ? "Sebelumnya" : "Previous"} onClick={() => go(-1)}
                className="haptic grid h-10 w-10 place-items-center rounded-full border border-white/40 bg-white/30 dark:bg-white/10">
                <ChevronLeft size={18} />
              </button>
              <div className="flex gap-1.5">
                {testimonials.map((item, i) => (
                  <button
                    key={item.id}
                    type="button"
                    aria-label={`${i + 1}`}
                    onClick={() => setIndex([i, i > index ? 1 : -1])}
                    className={cn(
                      "h-2 rounded-full transition-all",
                      i === index ? "w-7 bg-violet-500" : "w-2 bg-black/15 hover:bg-black/30 dark:bg-white/20"
                    )}
                  />
                ))}
              </div>
              <button type="button" aria-label={locale === "id" ? "Berikutnya" : "Next"} onClick={() => go(1)}
                className="haptic grid h-10 w-10 place-items-center rounded-full border border-white/40 bg-white/30 dark:bg-white/10">
                <ChevronRight size={18} />
              </button>
            </div>
          )}
        </div>
      </Reveal>
    </section>
  );
}
