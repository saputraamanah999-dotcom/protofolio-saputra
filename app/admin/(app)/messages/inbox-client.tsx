"use client";

import { useEffect, useMemo, useState } from "react";
import { Star, Archive, Trash2, Reply, CheckCheck, Search, X } from "lucide-react";
import {
  GlassSurface, GlassButton, GlassTabs, GlassSheet, toast,
} from "@/components/glass";
import { PageHeader, EmptyState, ConfirmDelete } from "@/components/admin/ui";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { saveResource, softDelete } from "@/lib/admin/actions";
import type { Message } from "@/lib/fields";
import { cn } from "@/lib/utils";

/** Inbox pesan: filter, cari, baca, bintang, arsip, balas via email, hapus. */
export function InboxClient({ initial, query, filter }: { initial: Message[]; query: string; filter: string }) {
  const [messages, setMessages] = useState(initial);
  const [q, setQ] = useState(query);
  const [tab, setTab] = useState(filter);
  const [open, setOpen] = useState<Message | null>(null);

  useEffect(() => {
    setMessages(initial);
  }, [initial]);

  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    const supabase = createClient();
    const reload = async () => {
      const { data } = await supabase
        .from("messages")
        .select("*")
        .is("deleted_at", null)
        .order("created_at", { ascending: false })
        .limit(200);
      if (data) setMessages(data as Message[]);
    };
    const ch = supabase
      .channel("inbox-live")
      .on("postgres_changes", { event: "*", schema: "public", table: "messages" }, reload)
      .subscribe();
    return () => {
      supabase.removeChannel(ch);
    };
  }, []);

  const patch = async (id: string, values: Record<string, unknown>, silent = false) => {
    setMessages((ms) => ms.map((m) => (m.id === id ? { ...m, ...values } : m)));
    const res = await saveResource("messages", id, values);
    if (!res.ok && !silent) toast.error("Gagal menyimpan");
  };

  const filtered = useMemo(() => {
    let list = messages;
    if (tab === "unread") list = list.filter((m) => !m.is_read);
    if (tab === "starred") list = list.filter((m) => m.is_starred);
    if (tab === "archived") list = list.filter((m) => m.is_archived);
    if (tab !== "archived") list = list.filter((m) => !m.is_archived);
    if (q.trim()) {
      const s = q.toLowerCase();
      list = list.filter((m) =>
        `${m.name} ${m.email} ${m.subject} ${m.message}`.toLowerCase().includes(s)
      );
    }
    return list;
  }, [messages, tab, q]);

  const openMessage = (m: Message) => {
    setOpen(m);
    if (!m.is_read) patch(m.id, { is_read: true }, true);
  };

  return (
    <div>
      <PageHeader title="Pesan Masuk" desc={`${filtered.length} pesan`} />
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <GlassTabs
          id="inbox-filter"
          value={tab}
          onChange={setTab}
          items={[
            { value: "all", label: "Semua" },
            { value: "unread", label: "Belum dibaca" },
            { value: "starred", label: "Bintang" },
            { value: "archived", label: "Arsip" },
          ]}
        />
        <div className="relative min-w-0 flex-1 sm:max-w-xs">
          <Search size={16} className="absolute top-1/2 left-4 -translate-y-1/2 text-[var(--ink-faint)]" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Cari pesan…"
            className="type-subhead h-11 w-full rounded-full border border-white/30 bg-[var(--field-bg)] pr-4 pl-10 outline-none focus:border-violet-400/70"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState title="Tidak ada pesan" desc="Kotak masuk kosong." />
      ) : (
        <div className="flex flex-col gap-2.5">
          {filtered.map((m) => (
            <GlassSurface key={m.id} variant="subtle" className="!rounded-[20px] p-3">
              <div className="flex items-center gap-3">
                <span className={cn(
                  "grid h-10 w-10 shrink-0 place-items-center rounded-full text-sm font-bold text-white",
                  m.is_read ? "bg-slate-400" : "bg-[linear-gradient(135deg,#6366f1,#14b8a6)]"
                )}>
                  {m.name.charAt(0).toUpperCase()}
                </span>
                <button type="button" onClick={() => openMessage(m)} className="min-w-0 flex-1 text-left">
                  <span className={cn("type-subhead block truncate", !m.is_read && "font-bold")}>
                    {m.name} <span className="font-normal opacity-60">· {m.email}</span>
                  </span>
                  <span className={cn("type-footnote block truncate text-[var(--ink-muted)]", !m.is_read && "font-semibold")}>
                    {m.subject || "(tanpa subjek)"} — {m.message.slice(0, 80)}
                  </span>
                </button>
                <span className="type-caption hidden shrink-0 text-[var(--ink-faint)] sm:block">
                  {new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short" }).format(new Date(m.created_at))}
                </span>
                <button
                  type="button"
                  aria-label="Bintang"
                  onClick={() => patch(m.id, { is_starred: !m.is_starred }, true)}
                  className={cn("grid h-9 w-9 shrink-0 place-items-center rounded-full transition hover:bg-black/5", m.is_starred ? "text-amber-500" : "text-[var(--ink-faint)]")}
                >
                  <Star size={17} className={m.is_starred ? "fill-amber-400" : ""} />
                </button>
              </div>
            </GlassSurface>
          ))}
        </div>
      )}

      {/* detail pesan */}
      <GlassSheet open={open !== null} onClose={() => setOpen(null)} title="Detail pesan" labelledBy="msg-title">
        {open && (
          <div>
            <h3 id="msg-title" className="type-title-2 tracking-tight">{open.subject || "(tanpa subjek)"}</h3>
            <p className="type-subhead mt-1 text-[var(--ink-muted)]">
              Dari <strong>{open.name}</strong> · {open.email}
            </p>
            <p className="type-caption mt-0.5 text-[var(--ink-faint)]">
              {new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(new Date(open.created_at))}
            </p>
            <div className="glass glass-subtle mt-4 rounded-2xl p-4">
              <p className="type-body whitespace-pre-line">{open.message}</p>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <a href={`mailto:${open.email}?subject=${encodeURIComponent(`Re: ${open.subject || "Pesan kamu"}`)}&body=${encodeURIComponent(`\n\n---\n${open.message.slice(0, 200)}`)}`}>
                <GlassButton size="sm"><Reply size={15} /> Balas via email</GlassButton>
              </a>
              <GlassButton size="sm" variant="ghost" onClick={() => { patch(open.id, { is_read: !open.is_read }, true); setOpen({ ...open, is_read: !open.is_read }); }}>
                {open.is_read ? <X size={15} /> : <CheckCheck size={15} />}
                {open.is_read ? "Tandai belum dibaca" : "Tandai dibaca"}
              </GlassButton>
              <GlassButton size="sm" variant="ghost" onClick={() => { patch(open.id, { is_archived: !open.is_archived }); setOpen(null); }}>
                <Archive size={15} /> {open.is_archived ? "Keluarkan arsip" : "Arsip"}
              </GlassButton>
              <ConfirmDelete
                onConfirm={async () => {
                  await softDelete("messages", open.id);
                  toast.success("Dihapus");
                  setOpen(null);
                }}
              />
            </div>
          </div>
        )}
      </GlassSheet>
    </div>
  );
}
