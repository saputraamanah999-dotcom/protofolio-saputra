"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Info, XCircle, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToastStore, type ToastItem } from "./toast-store";
import { vibrate } from "@/lib/device";

const icons = {
  info: Info,
  success: CheckCircle2,
  error: XCircle,
};

function ToastCard({ item }: { item: ToastItem }) {
  const dismiss = useToastStore((s) => s.dismiss);
  const Icon = icons[item.tone ?? "info"];

  useEffect(() => {
    vibrate(10);
    const t = setTimeout(() => dismiss(item.id), item.duration ?? 4200);
    return () => clearTimeout(t);
  }, [dismiss, item.id, item.duration]);

  return (
    <motion.div
      layout
      role="status"
      initial={{ y: -90, opacity: 0, scale: 0.92 }}
      animate={{ y: 0, opacity: 1, scale: 1 }}
      exit={{ y: -60, opacity: 0, scale: 0.95 }}
      transition={{ type: "spring", stiffness: 420, damping: 34 }}
      drag="y"
      dragConstraints={{ top: 0, bottom: 0 }}
      dragElastic={{ top: 0.5, bottom: 0 }}
      onDragEnd={(_, info) => info.offset.y < -40 && dismiss(item.id)}
      className={cn(
        "glass glass-strong pointer-events-auto w-[min(420px,calc(100vw-2rem))] rounded-[24px] p-4",
        "flex cursor-grab items-start gap-3 active:cursor-grabbing"
      )}
    >
      <span
        className={cn(
          "grid h-9 w-9 shrink-0 place-items-center rounded-full",
          item.tone === "success" && "bg-emerald-400/25 text-emerald-500",
          item.tone === "error" && "bg-rose-400/25 text-rose-500",
          (!item.tone || item.tone === "info") && "bg-violet-400/25 text-violet-500"
        )}
      >
        <Icon size={18} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="type-subhead block font-semibold">{item.title}</span>
        {item.message && (
          <span className="type-footnote block text-[var(--ink-muted)]">{item.message}</span>
        )}
        {item.action && (
          <button
            type="button"
            onClick={() => {
              item.action?.onClick();
              dismiss(item.id);
            }}
            className="type-footnote mt-1 font-semibold text-violet-500 hover:text-violet-400"
          >
            {item.action.label}
          </button>
        )}
      </span>
      <button
        type="button"
        aria-label="Tutup notifikasi"
        onClick={() => dismiss(item.id)}
        className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-[var(--ink-faint)] transition hover:bg-black/5 hover:text-[var(--ink)]"
      >
        <X size={15} />
      </button>
    </motion.div>
  );
}

/** iOS banner-style toast viewport — slides from the top. */
export function GlassToastViewport() {
  const toasts = useToastStore((s) => s.toasts);
  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 top-0 z-[100] flex flex-col items-center gap-2 px-4 pt-safe"
    >
      <div className="h-[max(0.75rem,env(safe-area-inset-top))]" />
      <AnimatePresence mode="popLayout">
        {toasts.map((t) => (
          <ToastCard key={t.id} item={t} />
        ))}
      </AnimatePresence>
    </div>
  );
}
