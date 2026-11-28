"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { usePrefersReducedMotion } from "@/lib/device";

interface GlassSheetProps {
  open: boolean;
  onClose: () => void;
  title?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  labelledBy?: string;
}

/**
 * iOS bottom sheet on mobile (drag-to-dismiss + handle), centered glass
 * dialog on desktop. Focus-safe: Escape closes, body scroll locks.
 */
export function GlassSheet({ open, onClose, title, children, className, labelledBy }: GlassSheetProps) {
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center sm:p-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0 : 0.25 }}
            onClick={onClose}
            aria-hidden
            className="absolute inset-0 bg-[var(--scrim)] [-webkit-backdrop-filter:blur(8px)] [backdrop-filter:blur(8px)]"
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby={labelledBy}
            initial={reduced ? { opacity: 0 } : { y: "100%", opacity: 0.5 }}
            animate={{ y: 0, opacity: 1 }}
            exit={reduced ? { opacity: 0 } : { y: "100%", opacity: 0 }}
            transition={{ type: "spring", stiffness: 380, damping: 40 }}
            drag={reduced ? false : "y"}
            dragConstraints={{ top: 0 }}
            dragElastic={{ top: 0, bottom: 0.6 }}
            onDragEnd={(_, info) => {
              if (info.offset.y > 120 || info.velocity.y > 600) onClose();
            }}
            className={cn(
              "glass glass-strong relative max-h-[88dvh] w-full overflow-hidden",
              "rounded-t-[32px] rounded-b-none sm:rounded-[32px] sm:max-w-lg",
              "flex flex-col pb-safe",
              className
            )}
          >
            {/* drag handle */}
            <div className="flex shrink-0 justify-center pt-3 pb-1 sm:hidden" aria-hidden>
              <span className="h-[5px] w-10 rounded-full bg-[var(--ink-faint)]" />
            </div>
            {(title || true) && (
              <div className="flex shrink-0 items-center justify-between gap-3 px-6 pt-3 pb-2">
                <div id={labelledBy} className="type-headline">
                  {title}
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Tutup"
                  className="haptic grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[rgba(120,120,128,0.22)] text-[var(--ink)]"
                >
                  <X size={17} />
                </button>
              </div>
            )}
            <div className="overflow-y-auto px-6 pt-1 pb-6">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
