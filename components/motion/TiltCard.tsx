"use client";

import { useRef, useState } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { usePrefersReducedMotion } from "@/lib/device";
import { cn } from "@/lib/utils";

interface TiltCardProps {
  children: React.ReactNode;
  className?: string;
  max?: number;
  glare?: boolean;
}

/** 3D tilt + specular glare that follows the pointer. */
export function TiltCard({ children, className, max = 10, glare = true }: TiltCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();
  const [glarePos, setGlarePos] = useState({ x: 50, y: 20, o: 0 });
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const srx = useSpring(rx, { stiffness: 220, damping: 20 });
  const sry = useSpring(ry, { stiffness: 220, damping: 20 });
  const transform = useTransform([srx, sry], ([a, b]) => `perspective(900px) rotateX(${a}deg) rotateY(${b}deg)`);

  return (
    <motion.div
      ref={ref}
      style={{ transform, transformStyle: "preserve-3d" }}
      onMouseMove={(e) => {
        if (reduced || !ref.current) return;
        if (!window.matchMedia("(pointer: fine)").matches) return;
        const r = ref.current.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        ry.set((px - 0.5) * max * 2);
        rx.set((0.5 - py) * max * 2);
        if (glare) setGlarePos({ x: px * 100, y: py * 100, o: 1 });
      }}
      onMouseLeave={() => {
        rx.set(0);
        ry.set(0);
        setGlarePos((p) => ({ ...p, o: 0 }));
      }}
      className={cn("relative", className)}
    >
      {children}
      {glare && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300"
          style={{
            opacity: glarePos.o,
            background: `radial-gradient(45% 45% at ${glarePos.x}% ${glarePos.y}%, rgba(255,255,255,0.35), transparent 70%)`,
            mixBlendMode: "screen",
          }}
        />
      )}
    </motion.div>
  );
}
