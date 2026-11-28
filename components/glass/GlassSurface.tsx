"use client";

import { forwardRef, useCallback } from "react";
import type { CSSProperties, HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type GlassVariant = "default" | "strong" | "subtle" | "holo";

export interface GlassSurfaceProps extends HTMLAttributes<HTMLDivElement> {
  variant?: GlassVariant;
  /** Specular highlight follows the pointer (desktop only, transform-free). */
  interactive?: boolean;
  radius?: number | "pill";
}

/**
 * Layered frosted-glass surface: gradient tint + backdrop blur + rim light
 * + specular highlight + 3% film grain. Content sits above via z-index.
 */
export const GlassSurface = forwardRef<HTMLDivElement, GlassSurfaceProps>(
  ({ variant = "default", interactive = false, radius, className, style, children, onMouseMove, ...rest }, ref) => {
    const handleMove = useCallback(
      (e: React.MouseEvent<HTMLDivElement>) => {
        onMouseMove?.(e);
        if (!interactive) return;
        const el = e.currentTarget;
        const r = el.getBoundingClientRect();
        const x = ((e.clientX - r.left) / r.width) * 100;
        const y = ((e.clientY - r.top) / r.height) * 100;
        el.style.setProperty("--mx", `${x.toFixed(1)}%`);
        el.style.setProperty("--my", `${y.toFixed(1)}%`);
      },
      [interactive, onMouseMove]
    );

    return (
      <div
        ref={ref}
        onMouseMove={handleMove}
        style={{ borderRadius: radius === "pill" ? 999 : radius, ...style } as CSSProperties}
        className={cn(
          "glass",
          variant === "strong" && "glass-strong",
          variant === "subtle" && "glass-subtle",
          variant === "holo" && "glass-holo",
          className
        )}
        {...rest}
      >
        {/* content above ::before/::after layers */}
        <div className="relative z-[2] h-full">{children}</div>
      </div>
    );
  }
);
GlassSurface.displayName = "GlassSurface";
