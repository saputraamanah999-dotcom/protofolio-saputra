"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/** Analitik privat: catat page view + sesi (tanpa cookie pihak ketiga). */
export function Tracker() {
  const pathname = usePathname();

  useEffect(() => {
    let session = "";
    try {
      session = sessionStorage.getItem("vsid") ?? "";
      if (!session) {
        session = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
        sessionStorage.setItem("vsid", session);
      }
    } catch {
      session = "unknown";
    }
    const ua = navigator.userAgent;
    const device = /Mobi|Android/i.test(ua) ? "mobile" : /Tablet|iPad/i.test(ua) ? "tablet" : "desktop";
    fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      keepalive: true,
      body: JSON.stringify({
        path: pathname,
        referrer: document.referrer || null,
        session_id: session,
        device,
        locale: document.documentElement.lang || "id",
      }),
    }).catch(() => {});
  }, [pathname]);

  return null;
}
