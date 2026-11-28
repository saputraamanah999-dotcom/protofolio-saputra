"use client";

import { useEffect, useState } from "react";

export type DeviceTier = "full" | "lite";

/**
 * Smart degradation: low-end devices get smaller blur radius and no heavy
 * layers, without losing the glass impression.
 */
export function getDeviceTier(): DeviceTier {
  if (typeof navigator === "undefined" || typeof window === "undefined") return "full";
  const cores = navigator.hardwareConcurrency ?? 4;
  // @ts-expect-error deviceMemory is Chromium-only
  const memory: number | undefined = navigator.deviceMemory;
  const smallScreen = Math.min(window.screen.width, window.screen.height) < 380 && cores <= 4;
  if (cores <= 4 || (memory !== undefined && memory <= 3) || smallScreen) return "lite";
  return "full";
}

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function prefersReducedTransparency(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-transparency: reduce)").matches;
}

/** Supports SVG filter references on HTML elements (Chrome/Firefox, not Safari). */
export function supportsSvgFilterRef(): boolean {
  if (typeof window === "undefined" || typeof CSS === "undefined") return false;
  try {
    return CSS.supports("filter", 'url("#liquid-glass-filter")');
  } catch {
    return false;
  }
}

export function useDeviceTier(): DeviceTier {
  const [tier, setTier] = useState<DeviceTier>("full");
  useEffect(() => {
    const apply = () => {
      const t = getDeviceTier();
      setTier(t);
      document.documentElement.dataset.tier = t;
      if (t === "lite") {
        document.documentElement.style.setProperty("--glass-blur", "14px");
      }
    };
    apply();
    window.addEventListener("resize", apply);
    return () => window.removeEventListener("resize", apply);
  }, []);
  return tier;
}

export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const fn = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener("change", fn);
    return () => mq.removeEventListener("change", fn);
  }, []);
  return reduced;
}

/** Tiny FPS monitor — drops to lite tier if sustained low fps. */
export function useFpsGuard(onWeak: () => void, threshold = 28, samples = 90) {
  useEffect(() => {
    if (prefersReducedMotion()) return;
    let frames = 0;
    const start = performance.now();
    let raf = 0;
    let done = false;
    const loop = (t: number) => {
      frames++;
      if (frames >= samples && !done) {
        const fps = (frames / (t - start)) * 1000;
        done = true;
        if (fps < threshold) onWeak();
        return;
      }
      raf = requestAnimationFrame(loop);
    };
    const idle = window.setTimeout(() => {
      raf = requestAnimationFrame(loop);
    }, 2500);
    return () => {
      window.clearTimeout(idle);
      cancelAnimationFrame(raf);
    };
  }, [onWeak, threshold, samples]);
}

export function vibrate(pattern: number | number[] = 12): boolean {
  if (typeof navigator === "undefined" || !("vibrate" in navigator)) return false;
  try {
    return navigator.vibrate(pattern);
  } catch {
    return false;
  }
}
