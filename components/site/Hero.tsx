"use client";

import { useLocale, useTranslations } from "next-intl";
import { motion } from "framer-motion";
import { ArrowRight, ArrowDown, Sparkles } from "lucide-react";
import { GlassSurface, GlassButton } from "@/components/glass";
import { Link } from "@/i18n/navigation";
import { Magnetic } from "@/components/motion/Magnetic";
import { TiltCard } from "@/components/motion/TiltCard";
import { SplitWords } from "@/components/motion/Reveal";

/**
 * Fase 1 hero — real copy, full sections arrive in Fase 3.
 * Asymmetric editorial layout: giant type left, glass monogram right.
 */
export function Hero() {
  const t = useTranslations("home");
  const locale = useLocale();

  return (
    <section className="mx-auto flex min-h-dvh w-full max-w-6xl flex-col justify-center px-5 pt-32 pb-24 sm:px-8">
      <div className="grid items-center gap-10 lg:grid-cols-[1.25fr_0.75fr]">
        <div>
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <span className="glass glass-subtle inline-flex items-center gap-2 rounded-full px-4 py-2">
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-70" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
              </span>
              <span className="type-footnote font-semibold text-[var(--ink-muted)]">{t("available")}</span>
            </span>
          </motion.div>

          <h1 className="mt-6 text-[clamp(44px,8vw,96px)] leading-[1.02] font-bold tracking-[-0.03em]">
            <SplitWords text="I Komang" />
            <br />
            <span className="text-gradient">
              <SplitWords text="Edi Saputra" />
            </span>
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35, duration: 0.5 }}
            className="type-headline mt-5 text-[var(--ink-muted)]"
          >
            {t("role")}
          </motion.p>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45, duration: 0.5 }}
            className="type-body mt-2 max-w-xl text-[var(--ink-muted)]"
          >
            {t("tagline")}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.55, duration: 0.5 }}
            className="mt-8 flex flex-wrap items-center gap-3"
          >
            <Magnetic>
              <Link href="/#projects">
                <GlassButton size="lg">
                  {t("ctaWork")}
                  <ArrowRight size={18} />
                </GlassButton>
              </Link>
            </Magnetic>
            <Magnetic>
              <Link href="/#contact">
                <GlassButton size="lg" variant="secondary">
                  {t("ctaContact")}
                </GlassButton>
              </Link>
            </Magnetic>
            <Link
              href="/showcase"
              className="type-subhead ml-1 inline-flex items-center gap-1 font-semibold text-violet-600 underline-offset-4 hover:underline dark:text-violet-300"
            >
              <Sparkles size={15} />
              {locale === "id" ? "Lihat UI Kit" : "View UI Kit"}
            </Link>
          </motion.div>
        </div>

        {/* Portrait placeholder → real photo in Fase 3; monogram glass for now */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 24 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ delay: 0.3, type: "spring", stiffness: 90, damping: 18 }}
          className="hidden justify-center lg:flex"
        >
          <TiltCard className="w-full max-w-[320px]">
            <GlassSurface variant="holo" interactive className="aspect-[4/5] p-8">
              <div className="flex h-full flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="type-caption font-bold tracking-[0.18em] uppercase opacity-60">
                    Denpasar · Bali
                  </span>
                  <span className="type-caption font-bold opacity-60">WITA</span>
                </div>
                <div>
                  <div className="text-[88px] leading-none font-bold tracking-tight">IES</div>
                  <div className="type-subhead mt-2 font-medium opacity-70">{t("role")}</div>
                </div>
                <Link href="/#contact">
                  <GlassButton size="sm" variant="ghost" className="w-full">
                    {t("ctaContact")}
                    <ArrowDown size={15} />
                  </GlassButton>
                </Link>
              </div>
            </GlassSurface>
          </TiltCard>
        </motion.div>
      </div>
    </section>
  );
}
