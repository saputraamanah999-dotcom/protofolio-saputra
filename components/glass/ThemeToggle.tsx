"use client";

import { useCallback } from "react";
import { useTheme } from "next-themes";
import { AnimatePresence, motion } from "framer-motion";
import { Moon, Sun } from "lucide-react";
import { vibrate } from "@/lib/device";

export function ThemeToggle({ size = 18 }: { size?: number }) {
  const { resolvedTheme, setTheme } = useTheme();

  const toggle = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      vibrate(10);
      const next = resolvedTheme === "dark" ? "light" : "dark";
      // Circular reveal via View Transitions API, fallback to instant swap.
      const doc = document as Document & {
        startViewTransition?: (cb: () => void) => { ready: Promise<void> };
      };
      if (!doc.startViewTransition) {
        setTheme(next);
        return;
      }
      const x = e.clientX;
      const y = e.clientY;
      const transition = doc.startViewTransition(() => setTheme(next));
      transition.ready.then(() => {
        const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
        document.documentElement.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          { duration: 600, easing: "cubic-bezier(0.32,0.72,0,1)", pseudoElement: "::view-transition-new(root)" }
        );
      });
    },
    [resolvedTheme, setTheme]
  );

  const dark = resolvedTheme === "dark";
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? "Ubah ke mode terang" : "Ubah ke mode gelap"}
      className="haptic grid h-10 w-10 place-items-center overflow-hidden rounded-full border border-white/30 bg-[rgba(255,255,255,0.25)] text-[var(--ink)] shadow-[inset_0_1px_0_rgba(255,255,255,0.5)] dark:bg-[rgba(255,255,255,0.08)]"
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={dark ? "moon" : "sun"}
          initial={{ y: 14, opacity: 0, rotate: -60 }}
          animate={{ y: 0, opacity: 1, rotate: 0 }}
          exit={{ y: -14, opacity: 0, rotate: 60 }}
          transition={{ duration: 0.25 }}
        >
          {dark ? <Sun size={size} /> : <Moon size={size} />}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}
