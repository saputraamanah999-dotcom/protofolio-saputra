"use client";

import { useState } from "react";
import Image from "next/image";
import { useLocale } from "next-intl";
import { Award, ExternalLink } from "lucide-react";
import { GlassSurface } from "@/components/glass";
import { Reveal } from "@/components/motion/Reveal";
import { SectionHeading } from "./SectionHeading";
import { Lightbox, type LightboxItem } from "./Lightbox";
import { pick, type Certificate } from "@/lib/fields";

/** Certificates: grid + lightbox + tautan kredensial. */
export function Certificates({ certificates }: { certificates: Certificate[] }) {
  const locale = useLocale() as "id" | "en";
  const [lightbox, setLightbox] = useState<number | null>(null);
  if (certificates.length === 0) return null;

  const withImage = certificates.filter((c) => c.image_url);
  const items: LightboxItem[] = withImage.map((c) => ({
    src: c.image_url!,
    alt: pick(c, "title", locale),
    caption: c.issuer,
  }));

  return (
    <section id="certificates" className="mx-auto w-full max-w-6xl scroll-mt-28 px-5 py-20 sm:px-8 sm:py-28">
      <SectionHeading
        kicker={locale === "id" ? "Pencapaian" : "Achievements"}
        title={locale === "id" ? "Sertifikat." : "Certificates."}
      />
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {certificates.map((c, i) => {
          const imgIndex = withImage.findIndex((w) => w.id === c.id);
          return (
            <Reveal key={c.id} index={i % 3}>
              <GlassSurface interactive className="h-full overflow-hidden">
                {c.image_url ? (
                  <button
                    type="button"
                    onClick={() => setLightbox(imgIndex)}
                    className="relative block h-44 w-full cursor-zoom-in overflow-hidden"
                    aria-label={`${pick(c, "title", locale)} — perbesar`}
                  >
                    <Image
                      src={c.image_url}
                      alt={pick(c, "title", locale)}
                      fill
                      className="object-cover transition-transform duration-500 hover:scale-105"
                      sizes="(max-width: 768px) 100vw, 33vw"
                    />
                  </button>
                ) : (
                  <div className="grid h-28 place-items-center bg-[linear-gradient(135deg,rgba(124,58,237,0.18),rgba(20,184,166,0.18))]">
                    <Award size={36} className="text-violet-500/70" />
                  </div>
                )}
                <div className="p-5">
                  <h3 className="type-headline tracking-tight">{pick(c, "title", locale)}</h3>
                  <p className="type-subhead mt-0.5 text-[var(--ink-muted)]">{c.issuer}</p>
                  {c.credential_url && (
                    <a
                      href={c.credential_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="type-subhead mt-2 inline-flex items-center gap-1 font-semibold text-violet-600 hover:underline dark:text-violet-300"
                    >
                      {locale === "id" ? "Lihat kredensial" : "View credential"}
                      <ExternalLink size={14} />
                    </a>
                  )}
                </div>
              </GlassSurface>
            </Reveal>
          );
        })}
      </div>
      <Lightbox items={items} index={lightbox} onClose={() => setLightbox(null)} onNavigate={setLightbox} />
    </section>
  );
}
