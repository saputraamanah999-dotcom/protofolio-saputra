"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Reorder } from "framer-motion";
import { Plus, Pencil, GripVertical, Trash2, RotateCcw, CheckSquare } from "lucide-react";
import {
  GlassSurface, GlassButton, GlassSearch, GlassSwitch, toast,
} from "@/components/glass";
import { PageHeader, EmptyState, ConfirmDelete } from "./ui";
import {
  reorderRows, bulkAction, setPublish, softDelete, restoreRow, hardDelete, type Row,
} from "@/lib/admin/actions";
import type { ResourceConfig } from "@/lib/admin/resources";
import { pick } from "@/lib/fields";
import { cn } from "@/lib/utils";

/** Daftar generik: cari, sampah, reorder drag, bulk action, toggle publish. */
export function ResourceList({
  resourceKey, config, rows, search, trash, trashCount,
}: {
  resourceKey: string;
  config: ResourceConfig;
  rows: Row[];
  search: string;
  trash: boolean;
  trashCount: number;
}) {
  const router = useRouter();
  const [items, setItems] = useState(rows);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState(false);

  const canReorder = config.sortable && !trash && !search;

  const onReorder = async (next: Row[]) => {
    setItems(next);
    try {
      await reorderRows(config.table, next.map((r) => r.id));
    } catch {
      toast.error("Gagal menyimpan urutan");
    }
  };

  const toggleSelect = (id: string) => {
    setSelected((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  };

  const bulk = async (action: "publish" | "unpublish" | "delete" | "restore") => {
    if (selected.size === 0) return;
    setBusy(true);
    try {
      await bulkAction(config.table, action, [...selected]);
      toast.success("Berhasil!");
      setSelected(new Set());
      router.refresh();
    } catch {
      toast.error("Gagal");
    } finally {
      setBusy(false);
    }
  };

  const cell = (row: Row, col: (typeof config.columns)[number]) => {
    const raw = row[col.field];
    if (col.kind === "image") {
      return typeof raw === "string" && raw ? (
        <Image src={raw} alt="" width={64} height={40} className="h-10 w-16 rounded-lg object-cover" />
      ) : (
        <span className="grid h-10 w-16 place-items-center rounded-lg bg-black/8 text-[var(--ink-faint)] dark:bg-white/12">—</span>
      );
    }
    if (col.kind === "badge") {
      if (typeof raw === "boolean") {
        return (
          <span className={cn(
            "type-caption rounded-full px-2.5 py-0.5 font-bold",
            raw ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-300" : "bg-black/8 text-[var(--ink-faint)] dark:bg-white/12"
          )}>
            {raw ? "Ya" : "Tidak"}
          </span>
        );
      }
      return (
        <span className="type-caption rounded-full bg-violet-500/15 px-2.5 py-0.5 font-bold text-violet-600 dark:text-violet-300">
          {String(raw ?? "—")}
        </span>
      );
    }
    if (col.kind === "date") {
      return (
        <span className="type-subhead">
          {raw ? new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric" }).format(new Date(raw as string)) : "—"}
        </span>
      );
    }
    if (col.kind === "number") {
      return <span className="type-subhead font-bold tabular-nums">{String(raw ?? "—")}</span>;
    }
    const text = col.bilingual ? pick(row, col.field, "id") : String(raw ?? "—");
    return <span className="type-subhead line-clamp-1 font-semibold">{text || "—"}</span>;
  };

  const rowCard = (row: Row, dragHandle?: React.ReactNode) => (
    <GlassSurface variant="subtle" className="!rounded-[20px] p-3">
      <div className="flex items-center gap-3">
        <input
          type="checkbox"
          checked={selected.has(row.id)}
          onChange={() => toggleSelect(row.id)}
          aria-label="Pilih"
          className="h-4.5 w-4.5 h-[18px] w-[18px] shrink-0 accent-violet-600"
        />
        {canReorder && dragHandle}
        <div className="grid min-w-0 flex-1 grid-cols-2 items-center gap-2 sm:grid-cols-4">
          {config.columns.slice(0, 4).map((c) => (
            <div key={c.field} className="min-w-0">
              {c.label && <p className="type-caption text-[var(--ink-faint)]">{c.label}</p>}
              {cell(row, c)}
            </div>
          ))}
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          {config.hasPublish && !trash && (
            <GlassSwitch
              checked={row.is_published !== false}
              onChange={async (b) => {
                setItems((items) => items.map((r) => (r.id === row.id ? { ...r, is_published: b } : r)));
                const res = await setPublish(config.table, row.id, b);
                if (!res.ok) toast.error("Gagal", res.error);
                router.refresh();
              }}
            />
          )}
          {trash ? (
            <>
              <GlassButton
                type="button" size="icon-sm" variant="ghost" aria-label="Pulihkan"
                onClick={async () => {
                  await restoreRow(config.table, row.id);
                  toast.success("Dipulihkan!");
                  router.refresh();
                }}
              >
                <RotateCcw size={15} />
              </GlassButton>
              <ConfirmDelete
                label=""
                onConfirm={async () => {
                  try {
                    await hardDelete(config.table, row.id);
                    toast.success("Dihapus permanen");
                    router.refresh();
                  } catch (e) {
                    toast.error(e instanceof Error ? e.message : "Gagal");
                  }
                }}
              />
            </>
          ) : (
            <>
              <Link href={`/admin/${resourceKey}/${row.id}`}>
                <GlassButton type="button" size="icon-sm" variant="ghost" aria-label="Ubah">
                  <Pencil size={15} />
                </GlassButton>
              </Link>
              <ConfirmDelete
                label=""
                onConfirm={async () => {
                  await softDelete(config.table, row.id);
                  toast.success("Dipindah ke sampah");
                  router.refresh();
                }}
              />
            </>
          )}
        </div>
      </div>
    </GlassSurface>
  );

  return (
    <div>
      <PageHeader
        title={trash ? `${config.title} — Sampah` : config.title}
        desc={trash ? "Terhapus 30 hari terakhir. Hapus permanen hanya oleh owner." : `${rows.length} item`}
        action={
          !trash && (
            <Link href={`/admin/${resourceKey}/new`}>
              <GlassButton size="sm">
                <Plus size={15} /> Tambah
              </GlassButton>
            </Link>
          )
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <form
          className="min-w-0 flex-1 sm:max-w-xs"
          onSubmit={(e) => {
            e.preventDefault();
            const q = new FormData(e.currentTarget).get("q") as string;
            router.push(`/admin/${resourceKey}${trash ? "?trash=1&" : "?"}${q ? `q=${encodeURIComponent(q)}` : ""}`);
          }}
        >
          <GlassSearch name="q" defaultValue={search} placeholder={`Cari ${config.title.toLowerCase()}…`} aria-label="Cari" />
        </form>
        <Link href={trash ? `/admin/${resourceKey}` : `/admin/${resourceKey}?trash=1`}>
          <GlassButton size="sm" variant="ghost">
            <Trash2 size={15} />
            {trash ? "Kembali" : `Sampah (${trashCount})`}
          </GlassButton>
        </Link>
        {canReorder && (
          <span className="type-caption ml-auto hidden items-center gap-1.5 text-[var(--ink-faint)] sm:inline-flex">
            <GripVertical size={14} /> Seret untuk menyusun ulang
          </span>
        )}
      </div>

      {selected.size > 0 && (
        <div className="glass mb-3 flex flex-wrap items-center gap-2 rounded-3xl p-3">
          <span className="type-subhead inline-flex items-center gap-1.5 font-bold">
            <CheckSquare size={16} /> {selected.size} dipilih
          </span>
          <div className="ml-auto flex flex-wrap gap-2">
            {trash ? (
              <GlassButton type="button" size="sm" variant="ghost" disabled={busy} onClick={() => bulk("restore")}>
                Pulihkan
              </GlassButton>
            ) : (
              <>
                {config.hasPublish && (
                  <>
                    <GlassButton type="button" size="sm" variant="ghost" disabled={busy} onClick={() => bulk("publish")}>
                      Publish
                    </GlassButton>
                    <GlassButton type="button" size="sm" variant="ghost" disabled={busy} onClick={() => bulk("unpublish")}>
                      Draft
                    </GlassButton>
                  </>
                )}
                <GlassButton type="button" size="sm" variant="ghost" disabled={busy} onClick={() => bulk("delete")}>
                  Hapus
                </GlassButton>
              </>
            )}
          </div>
        </div>
      )}

      {items.length === 0 ? (
        <EmptyState
          title={trash ? "Sampah kosong" : `Belum ada ${config.title.toLowerCase()}`}
          desc={trash ? undefined : "Tambahkan item pertama!"}
          action={!trash && (
            <Link href={`/admin/${resourceKey}/new`}>
              <GlassButton size="sm"><Plus size={15} /> Tambah {config.singular}</GlassButton>
            </Link>
          )}
        />
      ) : canReorder ? (
        <Reorder.Group axis="y" values={items} onReorder={onReorder} className="flex flex-col gap-2.5">
          {items.map((row) => (
            <Reorder.Item key={row.id} value={row}>
              {rowCard(row, <GripVertical size={17} className="shrink-0 cursor-grab text-[var(--ink-faint)]" />)}
            </Reorder.Item>
          ))}
        </Reorder.Group>
      ) : (
        <div className="flex flex-col gap-2.5">
          {items.map((row) => (
            <div key={row.id}>{rowCard(row)}</div>
          ))}
        </div>
      )}
    </div>
  );
}
