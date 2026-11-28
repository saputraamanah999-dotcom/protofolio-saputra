"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useLocale } from "next-intl";
import { prefersReducedMotion } from "@/lib/device";

const NAME = "I Komang Edi Saputra";

/**
 * Preloader sinematik: reveal huruf, blob mengikuti pointer, counter 0→100,
 * transisi keluar ala kaca menyatu. Sekali per sesi + tombol Skip.
 */
export function Intro({ enabled = true }: { enabled?: boolean }) {
  const locale = useLocale();
  const [show, setShow] = useState(false);
  const [count, setCount] = useState(0);
  const blobRef = useRef<HTMLDivElement>(null);
  const done = useRef(false);

  const finish = useCallback(() => {
    if (done.current) return;
    done.current = true;
    try {
      sessionStorage.setItem("intro-seen", "1");
    } catch {}
    setShow(false);
  }, []);

  useEffect(() => {
    if (!enabled) return;
    try {
      if (sessionStorage.getItem("intro-seen")) return;
    } catch {}
    if (prefersReducedMotion()) return;
    setShow(true);
    document.body.style.overflow = "hidden";

    // Counter 0→100 dalam ~1.6 detik
    const start = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / 1600);
      setCount(Math.round(p * 100));
      if (p < 1) raf = requestAnimationFrame(tick);
      else setTimeout(finish, 650);
    };
    raf = requestAnimationFrame(tick);

    const failsafe = setTimeout(finish, 5000);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(failsafe);
      document.body.style.overflow = "";
    };
  }, [enabled, finish]);

  useEffect(() => {
    if (!show) document.body.style.overflow = "";
  }, [show]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          role="dialog"
          aria-label="Pembuka"
          className="fixed inset-0 z-[200] flex flex-col items-center justify-center overflow-hidden bg-[#f4f2ec] dark:bg-[#0a0a12]"
          exit={{ clipPath: "circle(0% at 50% 50%)", opacity: 0.6 }}
          transition={{ duration: 0.9, ease: [0.32, 0.72, 0, 1] }}
          onMouseMove={(e) => {
            const el = blobRef.current;
            if (!el) return;
            const x = (e.clientX / window.innerWidth - 0.5) * 120;
            const y = (e.clientY / window.innerHeight - 0.5) * 120;
            el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
          }}
        >
          {/* blob kaca cair */}
          <div
            ref={blobRef}
            aria-hidden
            className="pointer-events-none absolute h-[60vmax] w-[60vmax] rounded-full transition-transform duration-300 ease-out"
            style={{
              background:
                "radial-gradient(circle at 40% 40%, rgba(124,58,237,0.35), rgba(45,212,191,0.25) 45%, transparent 70%)",
              filter: "blur(60px) saturate(140%)",
            }}
          />

          <p className="type-subhead relative font-bold tracking-[0.3em] text-violet-600 uppercase dark:text-violet-300">
            Portofolio
          </p>
          <h1 className="relative mt-3 px-6 text-center text-[clamp(34px,7vw,84px)] leading-none font-bold tracking-[-0.03em]">
            {NAME.split("").map((ch, i) => (
              <motion.span
                key={i}
                initial={{ opacity: 0, y: 26, filter: "blur(8px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                transition={{ delay: 0.15 + i * 0.028, type: "spring", stiffness: 180, damping: 22 }}
                className="inline-block"
              >
                {ch === " " ? "\u00A0" : ch}
              </motion.span>
            ))}
          </h1>

          {/* counter iOS */}
          <div className="relative mt-8 flex items-center gap-4">
            <div className="h-[6px] w-44 overflow-hidden rounded-full bg-black/10 dark:bg-white/15 sm:w-64">
              <div
                className="h-full rounded-full bg-[linear-gradient(90deg,#4f46e5,#7c3aed,#14b8a6)] transition-[width] duration-100"
                style={{ width: `${count}%` }}
              />
            </div>
            <span className="type-headline w-14 text-right tabular-nums">{count}%</span>
          </div>

          <button
            type="button"
            onClick={finish}
            className="type-subhead absolute bottom-8 rounded-full border border-white/40 bg-white/30 px-6 py-2.5 font-semibold [-webkit-backdrop-filter:blur(12px)] [backdrop-filter:blur(12px)] transition hover:bg-white/50 dark:bg-white/10"
          >
            {locale === "id" ? "Lewati" : "Skip"}
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
