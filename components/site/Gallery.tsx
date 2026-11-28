"use client";

import { useState } from "react";
import Image from "next/image";
import { useLocale } from "next-intl";
import { GlassSurface } from "@/components/glass";
import { Reveal } from "@/components/motion/Reveal";
import { SectionHeading } from "./SectionHeading";
import { Lightbox, type LightboxItem } from "./Lightbox";
import { pick, type GalleryItem } from "@/lib/fields";

/** Gallery: masonry + lightbox gesture. */
export function Gallery({ items }: { items: GalleryItem[] }) {
  const locale = useLocale() as "id" | "en";
  const [lightbox, setLightbox] = useState<number | null>(null);
  if (items.length === 0) return null;

  const lb: LightboxItem[] = items.map((g) => ({
    src: g.image_url,
    alt: pick(g, "alt", locale) || pick(g, "title", locale) || "Galeri",
    caption: pick(g, "title", locale) || undefined,
  }));

  return (
    <section id="gallery" className="mx-auto w-full max-w-6xl scroll-mt-28 px-5 py-20 sm:px-8 sm:py-28">
      <SectionHeading
        kicker={locale === "id" ? "Galeri" : "Gallery"}
        title={locale === "id" ? "Potongan hidup." : "Life, framed."}
        desc={locale === "id"
          ? "Foto-foto dari Bali dan keseharian — klik untuk memperbesar, geser untuk pindah."
          : "Photos from Bali and daily life — click to enlarge, swipe to move."}
      />
      <div className="mt-8 columns-2 gap-4 md:columns-3">
        {items.map((g, i) => (
          <Reveal key={g.id} index={i % 3} className="mb-4 break-inside-avoid">
            <GlassSurface className="overflow-hidden !rounded-[24px]">
              <button
                type="button"
                onClick={() => setLightbox(i)}
                className="block w-full cursor-zoom-in"
                aria-label={lb[i].alt}
              >
                <Image
                  src={g.thumbnail_url || g.image_url}
                  alt={lb[i].alt}
                  width={g.width ?? 800}
                  height={g.height ?? 600}
                  className="w-full object-cover transition-transform duration-500 hover:scale-[1.03]"
                  sizes="(max-width: 768px) 50vw, 33vw"
                  loading="lazy"
                />
              </button>
              {pick(g, "title", locale) && (
                <p className="type-footnote px-4 py-2.5 font-medium text-[var(--ink-muted)]">
                  {pick(g, "title", locale)}
                </p>
              )}
            </GlassSurface>
          </Reveal>
        ))}
      </div>
      <Lightbox items={lb} index={lightbox} onClose={() => setLightbox(null)} onNavigate={setLightbox} />
    </section>
  );
}
