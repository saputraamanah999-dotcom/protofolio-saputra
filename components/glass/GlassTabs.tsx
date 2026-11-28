"use client";

import { useCallback, useRef } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { vibrate } from "@/lib/device";

export interface GlassTabItem {
  value: string;
  label: React.ReactNode;
  icon?: React.ReactNode;
  disabled?: boolean;
}

interface GlassTabsProps {
  items: GlassTabItem[];
  value: string;
  onChange: (value: string) => void;
  ariaLabel?: string;
  id?: string;
  className?: string;
}

/** iOS segmented control with liquid sliding indicator. */
export function GlassTabs({ items, value, onChange, ariaLabel, id = "tabs", className }: GlassTabsProps) {
  const refs = useRef<Map<string, HTMLButtonElement>>(new Map());

  const onKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      const enabled = items.filter((i) => !i.disabled).map((i) => i.value);
      const idx = enabled.indexOf(value);
      let next: number | null = null;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (idx + 1) % enabled.length;
      if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (idx - 1 + enabled.length) % enabled.length;
      if (e.key === "Home") next = 0;
      if (e.key === "End") next = enabled.length - 1;
      if (next !== null) {
        e.preventDefault();
        onChange(enabled[next]);
        refs.current.get(enabled[next])?.focus();
      }
    },
    [items, value, onChange]
  );

  return (
    <div
      role="tablist"
      aria-label={ariaLabel ?? "Pilihan"}
      onKeyDown={onKeyDown}
      className={cn(
        "inline-flex max-w-full gap-1 overflow-x-auto rounded-full border border-white/30 p-1.5",
        "bg-[linear-gradient(135deg,rgba(255,255,255,0.3),rgba(255,255,255,0.08))]",
        "[-webkit-backdrop-filter:blur(20px)] [backdrop-filter:blur(20px)]",
        "shadow-[inset_0_1px_0_rgba(255,255,255,0.5),0_6px_20px_rgba(31,38,135,0.12)]",
        "no-scrollbar",
        className
      )}
    >
      {items.map((item) => {
        const active = item.value === value;
        return (
          <button
            key={item.value}
            ref={(el) => {
              if (el) refs.current.set(item.value, el);
              else refs.current.delete(item.value);
            }}
            role="tab"
            aria-selected={active}
            aria-controls={`${id}-panel-${item.value}`}
            id={`${id}-tab-${item.value}`}
            disabled={item.disabled}
            onClick={() => {
              vibrate(8);
              onChange(item.value);
            }}
            className={cn(
              "haptic relative flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-4 py-2",
              "type-subhead font-semibold whitespace-nowrap outline-none",
              "disabled:cursor-not-allowed disabled:opacity-40",
              active ? "text-[var(--ink)]" : "text-[var(--ink-faint)] hover:text-[var(--ink-muted)]"
            )}
          >
            {active && (
              <motion.span
                layoutId={`${id}-thumb`}
                transition={{ type: "spring", stiffness: 480, damping: 38 }}
                className="absolute inset-0 rounded-full border border-white/50 bg-[linear-gradient(135deg,rgba(255,255,255,0.75),rgba(255,255,255,0.35))] shadow-[0_4px_14px_rgba(31,38,135,0.2),inset_0_1px_0_rgba(255,255,255,0.8)] dark:bg-[linear-gradient(135deg,rgba(255,255,255,0.22),rgba(255,255,255,0.08))]"
              />
            )}
            <span className="relative z-[1] inline-flex items-center gap-1.5">
              {item.icon}
              {item.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
