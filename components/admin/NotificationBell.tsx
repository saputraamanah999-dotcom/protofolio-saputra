"use client";

import { useEffect, useRef, useState } from "react";
import { Bell, CheckCheck } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { GlassSurface } from "@/components/glass";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import type { Notification } from "@/lib/fields";
import { vibrate } from "@/lib/device";

/** Bell notifikasi realtime + dropdown + tandai dibaca. */
export function NotificationBell({ initialUnread }: { initialUnread: number }) {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<Notification[]>([]);
  const [unread, setUnread] = useState(initialUnread);
  const ref = useRef<HTMLDivElement>(null);

  const reload = async () => {
    if (!isSupabaseConfigured()) return;
    const supabase = createClient();
    const { data } = await supabase
      .from("notifications")
      .select("*")
      .is("deleted_at", null)
      .order("created_at", { ascending: false })
      .limit(20);
    if (data) {
      setItems(data);
      setUnread(data.filter((n) => !n.is_read).length);
    }
  };

  useEffect(() => {
    reload();
    if (!isSupabaseConfigured()) return;
    const supabase = createClient();
    const ch = supabase
      .channel("notif-bell")
      .on("postgres_changes", { event: "*", schema: "public", table: "notifications" }, () => {
        vibrate(15);
        reload();
      })
      .subscribe();
    return () => {
      supabase.removeChannel(ch);
    };
  }, []);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const markAll = async () => {
    const supabase = createClient();
    await supabase.from("notifications").update({ is_read: true }).eq("is_read", false);
    reload();
  };

  const openItem = async (n: Notification) => {
    if (!n.is_read) {
      const supabase = createClient();
      await supabase.from("notifications").update({ is_read: true }).eq("id", n.id);
    }
    setOpen(false);
    if (n.link) window.location.href = n.link;
  };

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={`Notifikasi (${unread} belum dibaca)`}
        aria-expanded={open}
        className="haptic relative grid h-10 w-10 place-items-center rounded-full border border-white/30 bg-[rgba(255,255,255,0.25)] dark:bg-[rgba(255,255,255,0.08)]"
      >
        <Bell size={18} />
        {unread > 0 && (
          <span className="absolute -top-1 -right-1 grid h-5 min-w-5 place-items-center rounded-full bg-rose-500 px-1 text-[11px] font-bold text-white">
            {unread > 99 ? "99+" : unread}
          </span>
        )}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97 }}
            transition={{ duration: 0.18 }}
            className="absolute right-0 z-50 mt-2 w-[min(360px,calc(100vw-2rem))]"
          >
            <GlassSurface variant="strong" className="!rounded-[24px] p-3">
              <div className="flex items-center justify-between px-2 py-1">
                <span className="type-headline">Notifikasi</span>
                <button
                  type="button"
                  onClick={markAll}
                  className="type-footnote inline-flex items-center gap-1 font-bold text-violet-600 dark:text-violet-300"
                >
                  <CheckCheck size={14} /> Semua dibaca
                </button>
              </div>
              <div className="mt-1 flex max-h-[380px] flex-col gap-1 overflow-y-auto">
                {items.map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => openItem(n)}
                    className="rounded-2xl p-2.5 text-left transition hover:bg-white/30 dark:hover:bg-white/8"
                  >
                    <span className="type-subhead flex items-center gap-2 font-bold">
                      {!n.is_read && <span className="h-2 w-2 shrink-0 rounded-full bg-violet-500" />}
                      <span className="truncate">{n.title}</span>
                    </span>
                    {n.body && <span className="type-footnote mt-0.5 line-clamp-2 block text-[var(--ink-muted)]">{n.body}</span>}
                    <span className="type-caption mt-1 block text-[var(--ink-faint)]">
                      {new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(new Date(n.created_at))}
                    </span>
                  </button>
                ))}
                {items.length === 0 && (
                  <p className="type-subhead p-6 text-center text-[var(--ink-muted)]">Belum ada notifikasi.</p>
                )}
              </div>
            </GlassSurface>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
