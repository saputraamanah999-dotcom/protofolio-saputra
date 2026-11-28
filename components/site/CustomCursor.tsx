"use client";

import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/device";

/** Kursor kaca: glow lembut mengikuti pointer (desktop fine-pointer saja). */
export function CustomCursor({ enabled = true }: { enabled?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!enabled || prefersReducedMotion()) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const el = ref.current;
    if (!el) return;

    let x = -100;
    let y = -100;
    let tx = x;
    let ty = y;
    let raf = 0;
    let visible = false;

    const onMove = (e: MouseEvent) => {
      tx = e.clientX;
      ty = e.clientY;
      if (!visible) {
        visible = true;
        el.style.opacity = "1";
      }
      const t = e.target as HTMLElement;
      const interactive = t.closest("a, button, input, textarea, select, [role='button']");
      el.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${interactive ? 1.6 : 1})`;
    };
    const onLeave = () => {
      visible = false;
      el.style.opacity = "0";
    };
    const loop = () => {
      x += (tx - x) * 0.16;
      y += (ty - y) * 0.16;
      const s = el.style.transform.match(/scale\(([\d.]+)\)/)?.[1] ?? 1;
      el.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${s})`;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    document.addEventListener("mousemove", onMove, { passive: true });
    document.documentElement.addEventListener("mouseleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("mousemove", onMove);
      document.documentElement.removeEventListener("mouseleave", onLeave);
    };
  }, [enabled]);

  return (
    <div
      ref={ref}
      aria-hidden
      className="pointer-events-none fixed top-0 left-0 z-[5] h-10 w-10 opacity-0 transition-opacity duration-300"
      style={{ marginLeft: -20, marginTop: -20 }}
    >
      <div
        className="h-full w-full rounded-full"
        style={{
          background: "radial-gradient(circle, rgba(124,58,237,0.28), rgba(45,212,191,0.14) 55%, transparent 70%)",
          filter: "blur(2px)",
          border: "1.5px solid rgba(255,255,255,0.5)",
        }}
      />
    </div>
  );
}
