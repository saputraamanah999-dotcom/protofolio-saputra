"use client";

/** Catat event klik (proyek, CV, dsb.) ke click_events. Fire-and-forget. */
export function trackEvent(eventName: string, targetId?: string, targetType?: string) {
  try {
    let session = "";
    try {
      session = sessionStorage.getItem("vsid") ?? "unknown";
    } catch {
      session = "unknown";
    }
    fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      keepalive: true,
      body: JSON.stringify({
        event: eventName,
        target_id: targetId ?? null,
        target_type: targetType ?? null,
        path: window.location.pathname,
        session_id: session,
      }),
    }).catch(() => {});
  } catch {}
}
