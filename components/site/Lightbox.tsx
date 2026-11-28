"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { X, ChevronLeft, ChevronRight, ZoomIn, ZoomOut } from "lucide-react";
import { cn } from "@/lib/utils";

export interface LightboxItem {
  src: string;
  alt: string;
  caption?: string;
}

interface LightboxProps {
  items: LightboxItem[];
  index: number | null;
  onClose: () => void;
  onNavigate: (index: number) => void;
}

/** Lightbox kaca: swipe/drag, keyboard, zoom, counter. */
export function Lightbox({ items, index, onClose, onNavigate }: LightboxProps) {
  const [zoom, setZoom] = useState(1);
  const open = index !== null;
  const item = open ? items[index] : null;

  const prev = useCallback(() => {
    if (index === null) return;
    setZoom(1);
    onNavigate((index - 1 + items.length) % items.length);
  }, [index, items.length, onNavigate]);

  const next = useCallback(() => {
    if (index === null) return;
    setZoom(1);
    onNavigate((index + 1) % items.length);
  }, [index, items.length, onNavigate]);

  useEffect(() => {
    if (!open) return;
    setZoom(1);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose, prev, next]);

  return (
    <AnimatePresence>
      {open && item && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={item.alt}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[95] flex flex-col bg-black/70 [-webkit-backdrop-filter:blur(20px)] [backdrop-filter:blur(20px)]"
          onClick={onClose}
        >
          <div className="flex items-center justify-between p-4 text-white" onClick={(e) => e.stopPropagation()}>
            <span className="type-footnote font-semibold tabular-nums">
              {index! + 1} / {items.length}
            </span>
            <div className="flex items-center gap-2">
              <button type="button" aria-label="Perkecil" onClick={() => setZoom((z) => Math.max(1, z - 0.5))}
                className="grid h-10 w-10 place-items-center rounded-full bg-white/15 transition hover:bg-white/25">
                <ZoomOut size={18} />
              </button>
              <button type="button" aria-label="Perbesar" onClick={() => setZoom((z) => Math.min(3, z + 0.5))}
                className="grid h-10 w-10 place-items-center rounded-full bg-white/15 transition hover:bg-white/25">
                <ZoomIn size={18} />
              </button>
              <button type="button" aria-label="Tutup" onClick={onClose}
                className="grid h-10 w-10 place-items-center rounded-full bg-white/15 transition hover:bg-white/25">
                <X size={18} />
              </button>
            </div>
          </div>

          <div className="relative flex flex-1 items-center justify-center overflow-hidden px-4 pb-4"
            onClick={(e) => e.stopPropagation()}>
            {items.length > 1 && (
              <>
                <button type="button" aria-label="Sebelumnya" onClick={prev}
                  className="absolute left-3 z-10 hidden h-12 w-12 place-items-center rounded-full bg-white/15 text-white transition hover:bg-white/25 sm:grid">
                  <ChevronLeft size={22} />
                </button>
                <button type="button" aria-label="Berikutnya" onClick={next}
                  className="absolute right-3 z-10 hidden h-12 w-12 place-items-center rounded-full bg-white/15 text-white transition hover:bg-white/25 sm:grid">
                  <ChevronRight size={22} />
                </button>
              </>
            )}
            <motion.figure
              key={item.src}
              drag={zoom === 1 ? "x" : false}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.6}
              onDragEnd={(_, info) => {
                if (info.offset.x < -80) next();
                else if (info.offset.x > 80) prev();
              }}
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: zoom }}
              transition={{ type: "spring", stiffness: 260, damping: 28 }}
              className={cn("relative max-h-full", zoom === 1 && "cursor-grab active:cursor-grabbing")}
            >
              <Image
                src={item.src}
                alt={item.alt}
                width={1400}
                height={1000}
                className="max-h-[74dvh] w-auto rounded-2xl object-contain shadow-2xl"
                draggable={false}
                priority
              />
              {item.caption && (
                <figcaption className="type-subhead mt-3 text-center text-white/85">{item.caption}</figcaption>
              )}
            </motion.figure>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
