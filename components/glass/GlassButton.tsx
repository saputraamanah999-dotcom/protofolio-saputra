"use client";

import { forwardRef } from "react";
import { motion, type HTMLMotionProps } from "framer-motion";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { vibrate } from "@/lib/device";

const glassButton = cva(
  [
    "relative inline-flex cursor-pointer items-center justify-center gap-2 overflow-hidden",
    "rounded-full font-semibold whitespace-nowrap select-none",
    "outline-none transition-[box-shadow,background,border-color] duration-300",
    "[-webkit-backdrop-filter:blur(20px)_saturate(180%)]",
    "[backdrop-filter:blur(20px)_saturate(180%)]",
    "border focus-visible:outline-2 focus-visible:outline-offset-2",
    "disabled:pointer-events-none disabled:opacity-50",
  ],
  {
    variants: {
      variant: {
        primary: [
          "text-white border-white/40",
          "bg-[linear-gradient(135deg,rgba(99,102,241,0.85),rgba(124,58,237,0.75)_55%,rgba(79,70,229,0.85))]",
          "shadow-[inset_0_1px_0_rgba(255,255,255,0.5),inset_0_-1px_0_rgba(255,255,255,0.15),0_10px_30px_rgba(99,102,241,0.45)]",
          "hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.6),0_14px_40px_rgba(124,58,237,0.55)]",
        ],
        secondary: [
          "text-teal-950 dark:text-white border-white/40",
          "bg-[linear-gradient(135deg,rgba(94,234,212,0.7),rgba(45,212,191,0.45)_60%,rgba(153,246,228,0.55))]",
          "shadow-[inset_0_1px_0_rgba(255,255,255,0.65),0_10px_28px_rgba(20,184,166,0.4)]",
        ],
        ghost: [
          "border-white/30 text-[var(--ink)]",
          "bg-[linear-gradient(135deg,rgba(255,255,255,0.32),rgba(255,255,255,0.08))]",
          "shadow-[inset_0_1px_0_rgba(255,255,255,0.5),0_6px_20px_rgba(31,38,135,0.15)]",
          "hover:bg-[linear-gradient(135deg,rgba(255,255,255,0.45),rgba(255,255,255,0.14))]",
        ],
        danger: [
          "text-white border-white/30",
          "bg-[linear-gradient(135deg,rgba(244,63,94,0.8),rgba(225,29,72,0.7))]",
          "shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_10px_28px_rgba(244,63,94,0.4)]",
        ],
      },
      size: {
        sm: "h-9 px-4 text-[13px]",
        md: "h-11 px-6 text-[15px]",
        lg: "h-[52px] px-8 text-[17px]",
        icon: "h-11 w-11",
        "icon-sm": "h-9 w-9",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  }
);

export interface GlassButtonProps
  extends Omit<HTMLMotionProps<"button">, "size" | "children">,
    VariantProps<typeof glassButton> {
  children: React.ReactNode;
  /** Light haptic tick on tap (navigator.vibrate where supported). */
  haptic?: boolean;
  shine?: boolean;
}

export const GlassButton = forwardRef<HTMLButtonElement, GlassButtonProps>(
  ({ variant, size, haptic = true, shine = true, className, children, onTap, ...rest }, ref) => (
    <motion.button
      ref={ref}
      whileTap={{ scale: 0.96 }}
      transition={{ type: "spring", stiffness: 500, damping: 28 }}
      onTap={(e, info) => {
        if (haptic) vibrate(10);
        onTap?.(e, info);
      }}
      className={cn(glassButton({ variant, size }), className)}
      {...rest}
    >
      <span className="relative z-[2] inline-flex items-center gap-2">{children}</span>
      {shine && (
        <span className="shine-sweep" aria-hidden>
          <span />
        </span>
      )}
    </motion.button>
  )
);
GlassButton.displayName = "GlassButton";
