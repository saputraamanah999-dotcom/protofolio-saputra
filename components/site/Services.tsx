"use client";

import { useLocale } from "next-intl";
import { Check, ArrowRight, Globe, LayoutDashboard, ShoppingBag, Sparkles } from "lucide-react";
import { GlassSurface, GlassButton } from "@/components/glass";
import { Link } from "@/i18n/navigation";
import { Reveal } from "@/components/motion/Reveal";
import { TiltCard } from "@/components/motion/TiltCard";
import { SectionHeading } from "./SectionHeading";
import { pick, pickList, type Service } from "@/lib/fields";

const ICONS: Record<string, React.ReactNode> = {
  globe: <Globe size={22} />,
  "layout-dashboard": <LayoutDashboard size={22} />,
  "shopping-bag": <ShoppingBag size={22} />,
};

function formatIDR(n: number | null, locale: "id" | "en") {
  if (!n) return null;
  return new Intl.NumberFormat(locale === "id" ? "id-ID" : "en-US", {
    style: "currency", currency: "IDR", maximumFractionDigits: 0,
  }).format(n);
}

/** Services: kartu harga mulai dari + fitur + CTA. */
export function Services({ services }: { services: Service[] }) {
  const locale = useLocale() as "id" | "en";
  if (services.length === 0) return null;

  return (
    <section id="services" className="mx-auto w-full max-w-6xl scroll-mt-28 px-5 py-20 sm:px-8 sm:py-28">
      <SectionHeading
        kicker={locale === "id" ? "Layanan" : "Services"}
        title={locale === "id" ? "Bisa bantu apa?" : "How can I help?"}
        desc={locale === "id"
          ? "Harga transparan mulai dari — hubungi saya untuk estimasi pasti sesuai kebutuhanmu."
          : "Transparent starting prices — contact me for an exact quote for your needs."}
      />
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {services.map((s, i) => (
          <Reveal key={s.id} index={i}>
            <TiltCard max={5} className="h-full">
              <GlassSurface interactive className="flex h-full flex-col p-6 sm:p-7">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[linear-gradient(135deg,rgba(79,70,229,0.2),rgba(20,184,166,0.2))] text-indigo-600 dark:text-indigo-300">
                  {ICONS[s.icon ?? ""] ?? <Sparkles size={22} />}
                </span>
                <h3 className="type-title-2 mt-4 tracking-tight">{pick(s, "title", locale)}</h3>
                <p className="type-subhead mt-1.5 text-[var(--ink-muted)]">{pick(s, "description", locale)}</p>
                {formatIDR(s.price_from, locale) && (
                  <p className="mt-4">
                    <span className="type-caption text-[var(--ink-faint)]">
                      {locale === "id" ? "Mulai dari" : "Starting from"}
                    </span>
                    <span className="type-title-2 ml-2 text-gradient">{formatIDR(s.price_from, locale)}</span>
                  </p>
                )}
                <ul className="mt-4 flex flex-col gap-2">
                  {pickList(s, "features", locale).map((f) => (
                    <li key={f} className="type-subhead flex items-start gap-2">
                      <Check size={16} className="mt-0.5 shrink-0 text-emerald-500" />
                      {f}
                    </li>
                  ))}
                </ul>
                <Link
                  href={`/#contact?service=${encodeURIComponent(pick(s, "title", locale))}`}
                  className="mt-6 block"
                >
                  <GlassButton variant={i === 1 ? "primary" : "ghost"} className="w-full" shine={i === 1}>
                    {locale === "id" ? "Diskusi proyek" : "Discuss project"}
                    <ArrowRight size={16} />
                  </GlassButton>
                </Link>
              </GlassSurface>
            </TiltCard>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
