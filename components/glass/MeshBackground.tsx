"use client";

import { useEffect, useState } from "react";
import { useDeviceTier, usePrefersReducedMotion } from "@/lib/device";
import { cn } from "@/lib/utils";

interface MeshBackgroundProps {
  /** Extra class for the fixed container. */
  className?: string;
  /** Fewer, smaller blobs on the admin side. */
  density?: "full" | "calm";
}

/**
 * Animated mesh-gradient backdrop: GPU-accelerated blobs (transform/opacity
 * only), static when reduced-motion is preferred or device is weak.
 */
export function MeshBackground({ className, density = "full" }: MeshBackgroundProps) {
  const tier = useDeviceTier();
  const reduced = usePrefersReducedMotion();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const still = reduced || !mounted;
  const lite = tier === "lite";

  return (
    <div aria-hidden className={cn("pointer-events-none fixed inset-0 -z-10 overflow-hidden", className)}>
      {/* base wash */}
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(165,180,252,0.22),transparent_40%,transparent_60%,rgba(153,246,228,0.18))] dark:bg-[linear-gradient(180deg,rgba(79,70,229,0.16),transparent_45%,transparent_60%,rgba(20,184,166,0.1))]" />

      <div
        className={cn("mesh-blob left-[-12%] top-[-10%] h-[55vmax] w-[55vmax]", !still && "animate-blob-a")}
        style={{
          background:
            "radial-gradient(circle at 40% 40%, rgba(129,140,248,0.55), rgba(124,58,237,0.28) 55%, transparent 72%)",
          filter: lite ? "blur(60px)" : undefined,
        }}
      />
      <div
        className={cn("mesh-blob right-[-15%] top-[8%] h-[50vmax] w-[50vmax]", !still && "animate-blob-b")}
        style={{
          background:
            "radial-gradient(circle at 60% 40%, rgba(45,212,191,0.5), rgba(20,184,166,0.22) 55%, transparent 72%)",
          filter: lite ? "blur(60px)" : undefined,
        }}
      />
      {density === "full" && (
        <>
          <div
            className={cn("mesh-blob bottom-[-18%] left-[18%] h-[48vmax] w-[48vmax]", !still && "animate-blob-c")}
            style={{
              background:
                "radial-gradient(circle at 50% 60%, rgba(251,113,133,0.42), rgba(251,146,60,0.2) 55%, transparent 72%)",
              filter: lite ? "blur(60px)" : undefined,
            }}
          />
          <div
            className={cn("mesh-blob right-[10%] bottom-[6%] h-[30vmax] w-[30vmax]", !still && "animate-blob-a")}
            style={{
              background:
                "radial-gradient(circle at 50% 50%, rgba(196,181,253,0.5), transparent 70%)",
              filter: lite ? "blur(50px)" : undefined,
            }}
          />
        </>
      )}

      {/* vignette to keep text contrast (WCAG AA over glass) */}
      <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_10%,transparent_55%,rgba(16,24,40,0.08))] dark:bg-[radial-gradient(120%_90%_at_50%_10%,transparent_50%,rgba(0,0,0,0.45))]" />
    </div>
  );
}
