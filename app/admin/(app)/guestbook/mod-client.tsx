"use client";

import { useEffect, useState } from "react";
import { Check, X } from "lucide-react";
import { GlassSurface, GlassButton, GlassTabs, toast } from "@/components/glass";
import { PageHeader, EmptyState, ConfirmDelete } from "@/components/admin/ui";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { saveResource, softDelete } from "@/lib/admin/actions";
import type { GuestbookEntry } from "@/lib/fields";

/** Moderasi guestbook: setujui/tolak realtime. */
export function GuestbookMod({ initial }: { initial: GuestbookEntry[] }) {
  const [entries, setEntries] = useState(initial);
  const [tab, setTab] = useState("pending");

  useEffect(() => {
    setEntries(initial);
  }, [initial]);

  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    const supabase = createClient();
    const reload = async () => {
      const { data } = await supabase
        .from("guestbook")
        .select("*")
        .is("deleted_at", null)
        .order("created_at", { ascending: false })
        .limit(200);
      if (data) setEntries(data as GuestbookEntry[]);
    };
    const ch = supabase
      .channel("gb-mod")
      .on("postgres_changes", { event: "*", schema: "public", table: "guestbook" }, reload)
      .subscribe();
    return () => {
      supabase.removeChannel(ch);
    };
  }, []);

  const setApproved = async (id: string, approved: boolean) => {
    setEntries((es) => es.map((e) => (e.id === id ? { ...e, is_published: approved } : e)));
    const res = await saveResource("guestbook", id, { is_published: approved });
    if (res.ok) toast.success(approved ? "Disetujui — tampil di website!" : "Disembunyikan");
    else toast.error("Gagal");
  };

  const pending = entries.filter((e) => !e.is_published);
  const shown = tab === "pending" ? pending : entries.filter((e) => e.is_published);

  return (
    <div>
      <PageHeader title="Moderasi Guestbook" desc={`${pending.length} menunggu persetujuan`} />
      <div className="mb-4">
        <GlassTabs
          id="gb-filter"
          value={tab}
          onChange={setTab}
          items={[
            { value: "pending", label: `Pending (${pending.length})` },
            { value: "approved", label: "Tampil" },
          ]}
        />
      </div>
      {shown.length === 0 ? (
        <EmptyState title={tab === "pending" ? "Tidak ada yang pending" : "Belum ada yang tampil"} />
      ) : (
        <div className="flex flex-col gap-2.5">
          {shown.map((e) => (
            <GlassSurface key={e.id} variant="subtle" className="!rounded-[20px] p-4">
              <div className="flex items-center gap-2.5">
                <span
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-sm font-bold text-white"
                  style={{ background: `linear-gradient(135deg, ${e.avatar_color}, ${e.avatar_color}88)` }}
                >
                  {e.name.charAt(0).toUpperCase()}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="type-subhead font-bold">{e.name}</p>
                  <p className="type-caption text-[var(--ink-faint)]">
                    {new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(new Date(e.created_at))}
                  </p>
                </div>
                {e.is_published ? (
                  <GlassButton type="button" size="sm" variant="ghost" onClick={() => setApproved(e.id, false)}>
                    <X size={15} /> Sembunyikan
                  </GlassButton>
                ) : (
                  <GlassButton type="button" size="sm" variant="secondary" onClick={() => setApproved(e.id, true)}>
                    <Check size={15} /> Setujui
                  </GlassButton>
                )}
                <ConfirmDelete
                  label=""
                  onConfirm={async () => {
                    await softDelete("guestbook", e.id);
                    setEntries((es) => es.filter((x) => x.id !== e.id));
                    toast.success("Dihapus");
                  }}
                />
              </div>
              <p className="type-callout mt-2">{e.message}</p>
              {e.website && (
                <a href={e.website} target="_blank" rel="noopener noreferrer" className="type-footnote mt-1 block text-violet-600 hover:underline dark:text-violet-300">
                  {e.website}
                </a>
              )}
            </GlassSurface>
          ))}
        </div>
      )}
    </div>
  );
}
