"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { vibrate } from "@/lib/device";

interface GlassSwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  description?: string;
  disabled?: boolean;
  className?: string;
}

/** iOS-style toggle switch in glass. */
export function GlassSwitch({ checked, onChange, label, description, disabled, className }: GlassSwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => {
        vibrate(8);
        onChange(!checked);
      }}
      className={cn(
        "group flex cursor-pointer items-center gap-3 text-left outline-none disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
    >
      <span
        className={cn(
          "relative h-[32px] w-[54px] shrink-0 rounded-full border p-[3px] transition-colors duration-300",
          checked
            ? "border-emerald-300/50 bg-[linear-gradient(135deg,#34d399,#10b981)] shadow-[0_4px_14px_rgba(16,185,129,0.45),inset_0_1px_0_rgba(255,255,255,0.5)]"
            : "border-white/30 bg-[rgba(120,120,128,0.28)] shadow-[inset_0_2px_6px_rgba(0,0,0,0.15)]",
          "[-webkit-backdrop-filter:blur(12px)] [backdrop-filter:blur(12px)]"
        )}
      >
        <motion.span
          layout
          transition={{ type: "spring", stiffness: 550, damping: 32 }}
          className={cn(
            "block h-[24px] w-[24px] rounded-full bg-white",
            "shadow-[0_3px_8px_rgba(0,0,0,0.25),inset_0_1px_0_rgba(255,255,255,1)]",
            checked && "ml-auto"
          )}
        />
      </span>
      {(label || description) && (
        <span>
          {label && <span className="type-callout block font-semibold">{label}</span>}
          {description && (
            <span className="type-footnote block text-[var(--ink-muted)]">{description}</span>
          )}
        </span>
      )}
    </button>
  );
}
