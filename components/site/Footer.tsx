"use client";

import { useLocale } from "next-intl";
import { ArrowUp, Github, Linkedin, Instagram, Mail, MessageCircle } from "lucide-react";
import { GlassSurface } from "@/components/glass";
import { Link } from "@/i18n/navigation";
import { WitaClock } from "./WitaClock";
import type { Profile, SocialLink } from "@/lib/fields";

const ICONS: Record<string, React.ReactNode> = {
  github: <Github size={18} />,
  linkedin: <Linkedin size={18} />,
  instagram: <Instagram size={18} />,
  email: <Mail size={18} />,
  whatsapp: <MessageCircle size={18} />,
};

/** Footer kaca: sosial, jam lokal, back-to-top, versi build. */
export function Footer({ profile, socials }: { profile: Profile; socials: SocialLink[] }) {
  const locale = useLocale() as "id" | "en";
  const year = new Date().getFullYear();

  return (
    <footer className="mx-auto w-full max-w-6xl px-5 pb-28 sm:px-8 md:pb-10">
      <GlassSurface variant="strong" className="p-6 sm:p-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Link href="/" className="type-title-2 font-bold tracking-tight">
              {profile.full_name}
              <span className="text-gradient">.</span>
            </Link>
            <p className="type-subhead mt-1 text-[var(--ink-muted)]">
              {locale === "id" ? "Dibuat dengan teliti di Denpasar, Bali" : "Crafted with care in Denpasar, Bali"}
            </p>
            <p className="type-footnote mt-1 font-semibold tabular-nums text-[var(--ink-faint)]">
              <WitaClock />
            </p>
          </div>

          <div className="flex items-center gap-2">
            {socials.map((s) => (
              <a
                key={s.id}
                href={s.url}
                target={s.url.startsWith("http") ? "_blank" : undefined}
                rel="noopener noreferrer"
                aria-label={s.label}
                title={s.label}
                className="haptic grid h-11 w-11 place-items-center rounded-full border border-white/40 bg-white/25 text-[var(--ink)] shadow-[inset_0_1px_0_rgba(255,255,255,0.5)] transition hover:bg-white/45 dark:bg-white/8"
              >
                {ICONS[s.platform] ?? <Mail size={18} />}
              </a>
            ))}
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              aria-label={locale === "id" ? "Kembali ke atas" : "Back to top"}
              className="haptic grid h-11 w-11 place-items-center rounded-full bg-[linear-gradient(135deg,#6366f1,#7c3aed)] text-white shadow-[0_8px_24px_rgba(124,58,237,0.45)]"
            >
              <ArrowUp size={18} />
            </button>
          </div>
        </div>

        <div className="type-caption mt-6 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-white/30 pt-5 text-[var(--ink-faint)]">
          <span>© {year} {profile.full_name}</span>
          <span>v{process.env.NEXT_PUBLIC_APP_VERSION ?? "1.0.0"}</span>
          <Link href="/showcase" className="ml-auto font-semibold hover:underline">
            UI Kit
          </Link>
          <Link href="/#guestbook" className="font-semibold hover:underline">
            {locale === "id" ? "Buku Tamu" : "Guestbook"}
          </Link>
        </div>
      </GlassSurface>
    </footer>
  );
}
