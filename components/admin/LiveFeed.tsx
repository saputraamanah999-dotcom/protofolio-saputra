"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Inbox, MessageSquareQuote, Bell, Radio } from "lucide-react";
import { GlassSurface } from "@/components/glass";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import type { DashboardData } from "@/lib/admin/queries";

const ICONS: Record<string, React.ReactNode> = {
  message: <Inbox size={16} />,
  guestbook: <MessageSquareQuote size={16} />,
};

function timeAgo(iso: string): string {
  const s = Math.max(1, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (s < 60) return `${s} dtk lalu`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m} mnt lalu`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} jam lalu`;
  return `${Math.floor(h / 24)} hari lalu`;
}

/** Feed aktivitas live (pesan, guestbook, notifikasi). */
export function LiveFeed({ initial }: { initial: DashboardData["feed"] }) {
  const [feed, setFeed] = useState(initial);

  useEffect(() => {
    setFeed(initial);
  }, [initial]);

  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    const supabase = createClient();
    const reload = async () => {
      const [n, m, g] = await Promise.all([
        supabase.from("notifications").select("id, type, title, body, link, created_at").is("deleted_at", null).order("created_at", { ascending: false }).limit(5),
        supabase.from("messages").select("id, name, subject, created_at").is("deleted_at", null).order("created_at", { ascending: false }).limit(3),
        supabase.from("guestbook").select("id, name, message, created_at").is("deleted_at", null).order("created_at", { ascending: false }).limit(3),
      ]);
      const rows = [
        ...(n.data ?? []).map((x) => ({ id: `n-${x.id}`, kind: x.type as string, title: x.title as string, body: (x.body as string) || "", time: x.created_at as string, link: (x.link as string) || "/admin" })),
        ...(m.data ?? []).map((x) => ({ id: `m-${x.id}`, kind: "message", title: `Pesan: ${x.name}`, body: (x.subject as string) || "", time: x.created_at as string, link: "/admin/messages" })),
        ...(g.data ?? []).map((x) => ({ id: `g-${x.id}`, kind: "guestbook", title: `Guestbook: ${x.name}`, body: ((x.message as string) || "").slice(0, 80), time: x.created_at as string, link: "/admin/guestbook" })),
      ].sort((a, b) => b.time.localeCompare(a.time)).slice(0, 10);
      setFeed(rows);
    };
    const ch = supabase
      .channel("admin-feed")
      .on("postgres_changes", { event: "*", schema: "public", table: "messages" }, reload)
      .on("postgres_changes", { event: "*", schema: "public", table: "guestbook" }, reload)
      .on("postgres_changes", { event: "*", schema: "public", table: "notifications" }, reload)
      .subscribe();
    return () => {
      supabase.removeChannel(ch);
    };
  }, []);

  return (
    <GlassSurface className="p-5">
      <div className="flex items-center gap-2">
        <Radio size={18} className="text-emerald-500" />
        <h2 className="type-headline">Aktivitas live</h2>
        <span className="relative ml-1 flex h-2 w-2">
          <span className="absolute h-full w-full animate-ping rounded-full bg-emerald-400 opacity-70" />
          <span className="relative h-2 w-2 rounded-full bg-emerald-500" />
        </span>
      </div>
      <div className="mt-3 flex flex-col gap-2">
        <AnimatePresence initial={false}>
          {feed.map((f) => (
            <motion.div
              key={f.id}
              layout
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Link
                href={f.link}
                className="flex items-center gap-3 rounded-2xl p-2.5 transition hover:bg-white/25 dark:hover:bg-white/8"
              >
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-violet-500/15 text-violet-600 dark:text-violet-300">
                  {ICONS[f.kind] ?? <Bell size={16} />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="type-subhead block truncate font-bold">{f.title}</span>
                  {f.body && <span className="type-footnote block truncate text-[var(--ink-muted)]">{f.body}</span>}
                </span>
                <span className="type-caption shrink-0 text-[var(--ink-faint)]">{timeAgo(f.time)}</span>
              </Link>
            </motion.div>
          ))}
        </AnimatePresence>
        {feed.length === 0 && (
          <p className="type-subhead py-4 text-center text-[var(--ink-faint)]">Belum ada aktivitas.</p>
        )}
      </div>
    </GlassSurface>
  );
}
