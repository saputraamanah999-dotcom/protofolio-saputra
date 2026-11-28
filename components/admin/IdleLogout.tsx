"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { toast } from "@/components/glass";

/** Auto-logout setelah 30 menit tanpa aktivitas. */
const IDLE_MS = 30 * 60 * 1000;

export function IdleLogout() {
  const router = useRouter();
  const timer = useRef<number>(0);

  useEffect(() => {
    const reset = () => {
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(async () => {
        await createClient().auth.signOut();
        toast.info("Sesi berakhir", "Kamu keluar otomatis karena tidak aktif.");
        router.replace("/admin/login?error=idle");
      }, IDLE_MS);
    };
    const events = ["mousemove", "keydown", "click", "touchstart", "scroll"];
    events.forEach((e) => window.addEventListener(e, reset, { passive: true }));
    reset();
    return () => {
      window.clearTimeout(timer.current);
      events.forEach((e) => window.removeEventListener(e, reset));
    };
  }, [router]);

  return null;
}
