"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { motion } from "framer-motion";
import { ArrowRight, ArrowDown, FileDown } from "lucide-react";
import { GlassSurface, GlassButton } from "@/components/glass";
import { Link } from "@/i18n/navigation";
import { Magnetic } from "@/components/motion/Magnetic";
import { TiltCard } from "@/components/motion/TiltCard";
import { SplitWords } from "@/components/motion/Reveal";
import { WitaClock } from "./WitaClock";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { pick, type Profile } from "@/lib/fields";

export function Hero({ profile }: { profile: Profile }) {
  const t = useTranslations("home");
  const locale = useLocale() as "id" | "en";
  const [available, setAvailable] = useState(profile.available_for_work);

  // Status ketersediaan realtime dari admin
  useEffect(() => {
    setAvailable(profile.available_for_work);
    if (!isSupabaseConfigured()) return;
    const supabase = createClient();
    const ch = supabase
      .channel("profile-live")
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "profiles" }, (payload) => {
        const row = payload.new as { available_for_work?: boolean };
        if (typeof row.available_for_work === "boolean") setAvailable(row.available_for_work);
      })
      .subscribe();
    return () => {
      supabase.removeChannel(ch);
    };
  }, [profile.available_for_work]);

  return (
    <section className="mx-auto flex min-h-dvh w-full max-w-6xl flex-col justify-center px-5 pt-32 pb-16 sm:px-8">
      <div className="grid items-center gap-10 lg:grid-cols-[1.25fr_0.75fr]">
        <div>
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <span className="glass glass-subtle inline-flex items-center gap-2 rounded-full px-4 py-2">
              <span className="relative flex h-2.5 w-2.5">
                <span className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-70 ${available ? "bg-emerald-400" : "bg-amber-400"}`} />
                <span className={`relative inline-flex h-2.5 w-2.5 rounded-full ${available ? "bg-emerald-500" : "bg-amber-500"}`} />
              </span>
              <span className="type-footnote font-semibold text-[var(--ink-muted)]">
                {available ? t("available") : locale === "id" ? "Penuh — buka lagi segera" : "Booked — opening soon"}
              </span>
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
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35, duration: 0.5 }}
            className="type-headline mt-5 text-[var(--ink-muted)]"
          >
            {pick(profile, "headline", locale)}
          </motion.p>
          <motion.p
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45, duration: 0.5 }}
            className="type-body mt-2 max-w-xl text-[var(--ink-muted)]"
          >
            {pick(profile, "tagline", locale)}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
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
            {profile.resume_url && (
              <a
                href="/api/cv/download"
                target="_blank"
                rel="noopener noreferrer"
                className="type-subhead inline-flex items-center gap-1.5 font-semibold text-violet-600 underline-offset-4 hover:underline dark:text-violet-300"
              >
                <FileDown size={16} />
                {locale === "id" ? "Unduh CV" : "Download CV"}
              </a>
            )}
          </motion.div>

          <motion.p
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }}
            className="type-footnote mt-6 font-semibold tabular-nums text-[var(--ink-faint)]"
          >
            {pick(profile, "location", locale)} · <WitaClock />
          </motion.p>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 24 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ delay: 0.3, type: "spring", stiffness: 90, damping: 18 }}
          className="hidden justify-center lg:flex"
        >
          <TiltCard className="w-full max-w-[320px]">
            <GlassSurface variant="holo" interactive className="aspect-[4/5] overflow-hidden p-0">
              {profile.hero_image_url || profile.avatar_url ? (
                <div className="relative h-full">
                  <Image
                    src={profile.hero_image_url ?? profile.avatar_url!}
                    alt={profile.full_name}
                    fill
                    className="object-cover"
                    priority
                    sizes="320px"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-[linear-gradient(transparent,rgba(0,0,0,0.55))] p-5 pt-12">
                    <p className="type-headline font-bold text-white">{profile.full_name}</p>
                    <p className="type-subhead text-white/80">{pick(profile, "location", locale)}</p>
                  </div>
                </div>
              ) : (
                <div className="flex h-full flex-col justify-between p-8">
                  <div className="flex items-center justify-between">
                    <span className="type-caption font-bold tracking-[0.18em] uppercase opacity-60">
                      {pick(profile, "location", locale)}
                    </span>
                    <span className="type-caption font-bold tabular-nums opacity-60">
                      <WitaClock />
                    </span>
                  </div>
                  <div>
                    <div className="text-[88px] leading-none font-bold tracking-tight">IES</div>
                    <div className="type-subhead mt-2 font-medium opacity-70">
                      {pick(profile, "headline", locale)}
                    </div>
                  </div>
                  <Link href="/#contact">
                    <GlassButton size="sm" variant="ghost" className="w-full">
                      {t("ctaContact")}
                      <ArrowDown size={15} />
                    </GlassButton>
                  </Link>
                </div>
              )}
            </GlassSurface>
          </TiltCard>
        </motion.div>
      </div>
    </section>
  );
}
