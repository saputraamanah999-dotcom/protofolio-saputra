"use client";

import { useEffect, useState } from "react";
import { BellRing, BellOff, Send, Loader2 } from "lucide-react";
import { GlassButton, toast } from "@/components/glass";
import { cn } from "@/lib/utils";

function vapidKey(): Uint8Array<ArrayBuffer> {
  const base64 = (process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? "")
    .replace(/-/g, "+")
    .replace(/_/g, "/");
  const pad = "=".repeat((4 - (base64.length % 4)) % 4);
  const raw = atob(base64 + pad);
  const bytes = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
  return bytes;
}

/** Kelola push notification perangkat ini: aktif/nonaktif + tes kirim. */
export function PushManager() {
  const [supported] = useState(
    () => typeof window !== "undefined" && "Notification" in window && "serviceWorker" in navigator && "PushManager" in window
  );
  const [permission, setPermission] = useState<NotificationPermission>("default");
  const [subscribed, setSubscribed] = useState(false);
  const [busy, setBusy] = useState("");

  useEffect(() => {
    if (!supported) return;
    setPermission(Notification.permission);
    navigator.serviceWorker.ready
      .then((reg) => reg.pushManager.getSubscription())
      .then((sub) => setSubscribed(!!sub))
      .catch(() => {});
  }, [supported]);

  const enable = async () => {
    setBusy("on");
    try {
      const perm = await Notification.requestPermission();
      setPermission(perm);
      if (perm !== "granted") {
        toast.error("Izin ditolak", "Aktifkan notifikasi di pengaturan browser.");
        return;
      }
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: vapidKey() });
      const json = sub.toJSON();
      const res = await fetch("/api/push/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          endpoint: json.endpoint,
          keys: json.keys,
          label: `${navigator.platform} · ${new Date().toLocaleDateString("id-ID")}`,
        }),
      });
      if (!res.ok) throw new Error();
      setSubscribed(true);
      toast.success("Push aktif!", "Perangkat ini akan menerima notifikasi.");
    } catch {
      toast.error("Gagal mengaktifkan push");
    } finally {
      setBusy("");
    }
  };

  const disable = async () => {
    setBusy("off");
    try {
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.getSubscription();
      if (sub) {
        await fetch("/api/push/subscribe", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ endpoint: sub.endpoint }),
        });
        await sub.unsubscribe();
      }
      setSubscribed(false);
      toast.success("Push dimatikan");
    } catch {
      toast.error("Gagal mematikan push");
    } finally {
      setBusy("");
    }
  };

  const test = async () => {
    setBusy("test");
    try {
      const res = await fetch("/api/push/test", { method: "POST" });
      if (!res.ok) throw new Error();
      toast.success("Push percobaan dikirim!");
    } catch {
      toast.error("Gagal mengirim tes");
    } finally {
      setBusy("");
    }
  };

  if (!supported) {
    return (
      <p className="type-subhead rounded-2xl bg-black/4 p-4 text-[var(--ink-muted)] dark:bg-white/6">
        Browser ini tidak mendukung push notification.
      </p>
    );
  }

  return (
    <div className="rounded-2xl bg-black/4 p-4 dark:bg-white/6">
      <div className="flex items-center gap-2.5">
        <span className={cn(
          "grid h-10 w-10 place-items-center rounded-2xl",
          subscribed ? "bg-emerald-500/15 text-emerald-500" : "bg-black/8 text-[var(--ink-faint)] dark:bg-white/12"
        )}>
          {subscribed ? <BellRing size={19} /> : <BellOff size={19} />}
        </span>
        <div className="min-w-0 flex-1">
          <p className="type-subhead font-bold">
            Push perangkat ini: {subscribed ? "Aktif" : "Mati"}
          </p>
          <p className="type-caption text-[var(--ink-faint)]">
            Izin browser: {permission === "granted" ? "diizinkan" : permission === "denied" ? "ditolak" : "belum diminta"}
          </p>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {subscribed ? (
          <GlassButton type="button" size="sm" variant="ghost" onClick={disable} disabled={busy !== ""}>
            {busy === "off" ? <Loader2 size={15} className="animate-spin" /> : <BellOff size={15} />}
            Matikan
          </GlassButton>
        ) : (
          <GlassButton type="button" size="sm" onClick={enable} disabled={busy !== "" || permission === "denied"}>
            {busy === "on" ? <Loader2 size={15} className="animate-spin" /> : <BellRing size={15} />}
            Aktifkan push
          </GlassButton>
        )}
        <GlassButton type="button" size="sm" variant="secondary" onClick={test} disabled={busy !== "" || !subscribed}>
          {busy === "test" ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
          Kirim tes
        </GlassButton>
      </div>
      {permission === "denied" && (
        <p className="type-caption mt-2 text-amber-600 dark:text-amber-300">
          Izin diblokir — klik ikon gembok di address bar untuk mengizinkan.
        </p>
      )}
    </div>
  );
}
