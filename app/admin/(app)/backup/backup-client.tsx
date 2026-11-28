"use client";

import { useRef, useState } from "react";
import { Download, Upload, Loader2 } from "lucide-react";
import { GlassSurface, GlassButton, toast } from "@/components/glass";
import { PageHeader } from "@/components/admin/ui";
import { exportTable, importTable } from "@/lib/admin/actions";
import { RESOURCE_KEYS } from "@/lib/admin/resources";

const EXTRA = ["messages", "guestbook", "media_library", "site_settings", "theme_settings", "notification_prefs"];

/** Backup: export JSON/CSV per tabel + import JSON (owner). */
export function BackupClient() {
  const [busy, setBusy] = useState("");
  const [importTable_, setImportTable] = useState("projects");
  const fileRef = useRef<HTMLInputElement>(null);
  const tables = [...RESOURCE_KEYS.map((k) => k), ...EXTRA];

  const download = (name: string, text: string, type: string) => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type }));
    a.download = name;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const toCSV = (rows: Record<string, unknown>[]): string => {
    if (rows.length === 0) return "";
    const cols = Object.keys(rows[0]);
    const esc = (v: unknown) => {
      const s = typeof v === "object" ? JSON.stringify(v) : String(v ?? "");
      return `"${s.replace(/"/g, '""')}"`;
    };
    return [cols.join(","), ...rows.map((r) => cols.map((c) => esc(r[c])).join(","))].join("\n");
  };

  const doExport = async (table: string, fmt: "json" | "csv") => {
    setBusy(`${table}:${fmt}`);
    try {
      const rows = await exportTable(table);
      const stamp = new Date().toISOString().slice(0, 10);
      if (fmt === "json") {
        download(`${table}-${stamp}.json`, JSON.stringify(rows, null, 2), "application/json");
      } else {
        download(`${table}-${stamp}.csv`, toCSV(rows), "text/csv");
      }
      toast.success(`${table}: ${rows.length} baris diekspor`);
    } catch {
      toast.error("Export gagal");
    } finally {
      setBusy("");
    }
  };

  const doImport = async (file: File) => {
    try {
      const text = await file.text();
      const rows = JSON.parse(text);
      if (!Array.isArray(rows)) throw new Error("Format harus array JSON.");
      setBusy("import");
      const res = await importTable(importTable_, rows);
      setBusy("");
      if (res.ok) toast.success(`Import OK: ${res.count} baris ke ${importTable_}`);
      else toast.error("Import gagal", res.error);
    } catch (e) {
      setBusy("");
      toast.error("File tidak valid", e instanceof Error ? e.message : undefined);
    }
  };

  return (
    <div>
      <PageHeader title="Backup & Restore" desc="Export JSON/CSV semua data · import khusus owner" />
      <GlassSurface className="p-5">
        <p className="type-headline">Export per tabel</p>
        <div className="mt-3 flex flex-col gap-2">
          {tables.map((t) => (
            <div key={t} className="flex items-center gap-2 rounded-2xl bg-black/4 p-2.5 pl-4 dark:bg-white/6">
              <span className="type-subhead flex-1 font-mono font-semibold">{t}</span>
              <GlassButton type="button" size="sm" variant="ghost" disabled={busy !== ""}
                onClick={() => doExport(t, "json")}>
                {busy === `${t}:json` ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />} JSON
              </GlassButton>
              <GlassButton type="button" size="sm" variant="ghost" disabled={busy !== ""}
                onClick={() => doExport(t, "csv")}>
                {busy === `${t}:csv` ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />} CSV
              </GlassButton>
            </div>
          ))}
        </div>
      </GlassSurface>

      <GlassSurface className="mt-3 p-5">
        <p className="type-headline">Import JSON</p>
        <p className="type-subhead mt-1 text-[var(--ink-muted)]">
          Hanya owner. Data di-upsert berdasarkan <code>id</code> (maks 1000 baris).
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <select
            value={importTable_}
            onChange={(e) => setImportTable(e.target.value)}
            className="type-callout h-12 rounded-full border border-white/30 bg-[var(--field-bg)] px-4 outline-none"
            aria-label="Tabel tujuan"
          >
            {tables.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
          <GlassButton type="button" variant="secondary" disabled={busy === "import"} onClick={() => fileRef.current?.click()}>
            {busy === "import" ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
            Pilih file JSON
          </GlassButton>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) doImport(f);
              e.target.value = "";
            }}
          />
        </div>
      </GlassSurface>
    </div>
  );
}
