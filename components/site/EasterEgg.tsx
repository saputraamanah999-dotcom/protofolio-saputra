"use client";

import { useEffect } from "react";
import { toast } from "@/components/glass";

const KONAMI = ["arrowup", "arrowup", "arrowdown", "arrowdown", "arrowleft", "arrowright", "arrowleft", "arrowright", "b", "a"];

/** Easter egg: kode Konami → mode pesta + sapaan. */
export function EasterEgg({ lang }: { lang: "id" | "en" }) {
  useEffect(() => {
    let idx = 0;
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === KONAMI[idx]) {
        idx++;
        if (idx === KONAMI.length) {
          idx = 0;
          document.body.animate(
            [{ filter: "hue-rotate(0deg)" }, { filter: "hue-rotate(360deg)" }],
            { duration: 2500, iterations: 2 }
          );
          toast.success(
            lang === "id" ? "Kode Konami!" : "Konami code!",
            lang === "id"
              ? "Kamu nemu easter egg. Sini diskusi proyek! (Ctrl+K → Kontak)"
              : "You found the easter egg. Let's talk projects! (Ctrl+K → Contact)"
          );
        }
      } else {
        idx = e.key.toLowerCase() === KONAMI[0] ? 1 : 0;
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [lang]);
  return null;
}
