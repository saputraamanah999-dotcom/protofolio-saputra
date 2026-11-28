"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import imageCompression from "browser-image-compression";
import { Upload, X, Loader2, Trash2, Plus, Inbox } from "lucide-react";
import { GlassSurface, GlassButton, GlassInput, GlassTextarea, GlassTabs, toast } from "@/components/glass";
import { Markdown } from "@/components/site/Markdown";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

/* ─── Header & empty ────────────────────────────────────────── */
export function PageHeader({ title, desc, action }: { title: string; desc?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="type-title-1 tracking-tight">{title}</h1>
        {desc && <p className="type-subhead mt-1 text-[var(--ink-muted)]">{desc}</p>}
      </div>
      {action}
    </div>
  );
}

export function EmptyState({ title, desc, action }: { title: string; desc?: string; action?: React.ReactNode }) {
  return (
    <GlassSurface variant="subtle" className="p-10 text-center">
      <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-violet-500/12 text-violet-500">
        <Inbox size={26} />
      </span>
      <p className="type-headline mt-3">{title}</p>
      {desc && <p className="type-subhead mt-1 text-[var(--ink-muted)]">{desc}</p>}
      {action && <div className="mt-4">{action}</div>}
    </GlassSurface>
  );
}

/* ─── Bilingual tabs ────────────────────────────────────────── */
export function BilingualTabs({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <GlassTabs
      id="admin-lang"
      value={value}
      onChange={onChange}
      items={[
        { value: "id", label: "Indonesia" },
        { value: "en", label: "English" },
      ]}
    />
  );
}

/* ─── Tags input ────────────────────────────────────────────── */
export function TagsInput({ value, onChange, placeholder }: { value: string[]; onChange: (v: string[]) => void; placeholder?: string }) {
  const [text, setText] = useState("");
  const add = () => {
    const t = text.trim();
    if (t && !value.includes(t)) onChange([...value, t]);
    setText("");
  };
  return (
    <div>
      <div className="flex flex-wrap gap-1.5">
        {value.map((t) => (
          <span key={t} className="type-subhead inline-flex items-center gap-1.5 rounded-full bg-violet-500/15 px-3 py-1 font-semibold text-violet-700 dark:text-violet-200">
            {t}
            <button type="button" onClick={() => onChange(value.filter((v) => v !== t))} aria-label={`Hapus ${t}`}
              className="grid h-5 w-5 place-items-center rounded-full hover:bg-black/10">
              <X size={12} />
            </button>
          </span>
        ))}
      </div>
      <div className="mt-2 flex gap-2">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), add())}
          placeholder={placeholder ?? "Tambah lalu Enter…"}
          className="type-subhead h-11 flex-1 rounded-full border border-white/30 bg-[var(--field-bg)] px-4 outline-none focus:border-violet-400/70"
        />
        <GlassButton type="button" size="sm" variant="ghost" onClick={add}>
          <Plus size={15} /> Tambah
        </GlassButton>
      </div>
    </div>
  );
}

/* ─── String list (textarea → array) ─────────────────────────── */
export function StringListInput({ lang, value, onChange }: { lang: string; value: string[]; onChange: (v: string[]) => void }) {
  return (
    <GlassTextarea
      rows={4}
      value={value.join("\n")}
      onChange={(e) => onChange(e.target.value.split("\n").map((s) => s.trim()).filter(Boolean))}
      placeholder={lang === "id" ? "Satu fitur per baris…" : "One feature per line…"}
    />
  );
}

/* ─── Image upload (kompres client → Storage) ────────────────── */
export function ImageUpload({ value, onChange, folder = "uploads" }: { value: string; onChange: (url: string) => void; folder?: string }) {
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const upload = async (file: File) => {
    if (!isSupabaseConfigured()) {
      toast.error("Supabase belum terhubung");
      return;
    }
    if (!file.type.startsWith("image/")) {
      toast.error("File harus gambar");
      return;
    }
    setBusy(true);
    setProgress(10);
    try {
      // Kompres: max 2400px, WebP bila bisa
      const compressed = await imageCompression(file, {
        maxWidthOrHeight: 2400,
        maxSizeMB: 2,
        useWebWorker: true,
        fileType: "image/webp",
      }).catch(() => file);
      setProgress(50);
      const ext = compressed.type === "image/webp" ? "webp" : file.name.split(".").pop();
      const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      const supabase = createClient();
      const { error } = await supabase.storage.from("public-media").upload(path, compressed, {
        contentType: compressed.type,
        upsert: false,
      });
      if (error) throw error;
      setProgress(90);
      const { data } = supabase.storage.from("public-media").getPublicUrl(path);
      onChange(data.publicUrl);
      setProgress(100);
      toast.success("Gambar terunggah!");
    } catch (e) {
      toast.error("Upload gagal", e instanceof Error ? e.message : undefined);
    } finally {
      setBusy(false);
      setTimeout(() => setProgress(0), 800);
    }
  };

  return (
    <div>
      {value ? (
        <div className="relative overflow-hidden rounded-2xl border border-white/30">
          <Image src={value} alt="Pratinjau" width={600} height={300} className="h-44 w-full object-cover" />
          <div className="absolute right-2 bottom-2 flex gap-2">
            <GlassButton type="button" size="sm" variant="ghost" onClick={() => inputRef.current?.click()} disabled={busy}>
              Ganti
            </GlassButton>
            <GlassButton type="button" size="icon-sm" variant="danger" onClick={() => onChange("")} aria-label="Hapus gambar">
              <Trash2 size={15} />
            </GlassButton>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={busy}
          className="flex h-36 w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-violet-400/40 bg-violet-500/5 transition hover:bg-violet-500/10 disabled:opacity-60"
        >
          {busy ? <Loader2 size={24} className="animate-spin text-violet-500" /> : <Upload size={24} className="text-violet-500" />}
          <span className="type-subhead font-semibold text-[var(--ink-muted)]">
            {busy ? `Mengunggah… ${progress}%` : "Klik untuk unggah gambar"}
          </span>
          <span className="type-caption text-[var(--ink-faint)]">Otomatis dikompres (WebP, maks 2400px)</span>
        </button>
      )}
      {busy && progress > 0 && (
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-black/10 dark:bg-white/15">
          <div className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-teal-400 transition-all" style={{ width: `${progress}%` }} />
        </div>
      )}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) upload(f);
          e.target.value = "";
        }}
      />
    </div>
  );
}

/* ─── Markdown + preview ────────────────────────────────────── */
export function MarkdownField({ value, onChange, rows = 12 }: { value: string; onChange: (v: string) => void; rows?: number }) {
  const [tab, setTab] = useState("write");
  return (
    <div>
      <GlassTabs
        id="md-tab"
        value={tab}
        onChange={setTab}
        items={[
          { value: "write", label: "Tulis" },
          { value: "preview", label: "Pratinjau" },
        ]}
      />
      <div className="mt-2">
        {tab === "write" ? (
          <textarea
            value={value}
            onChange={(e) => onChange(e.target.value)}
            rows={rows}
            placeholder="# Judul…"
            className="type-callout w-full rounded-[20px] border border-white/30 bg-[var(--field-bg)] px-4 py-3 font-mono outline-none focus:border-violet-400/70"
          />
        ) : (
          <div className="rounded-[20px] border border-white/30 bg-white/20 p-5 dark:bg-white/5">
            {value ? <Markdown content={value} /> : <p className="type-subhead text-[var(--ink-faint)]">Belum ada konten.</p>}
          </div>
        )}
      </div>
    </div>
  );
}

/* ─── Tombol hapus dengan konfirmasi ─────────────────────────── */
export function ConfirmDelete({ onConfirm, label = "Hapus" }: { onConfirm: () => void; label?: string }) {
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (!armed) return;
    const t = setTimeout(() => setArmed(false), 4000);
    return () => clearTimeout(t);
  }, [armed]);
  return (
    <GlassButton
      type="button"
      size="sm"
      variant={armed ? "danger" : "ghost"}
      onClick={() => (armed ? onConfirm() : setArmed(true))}
      className={cn(!armed && "text-rose-500")}
    >
      <Trash2 size={15} />
      {armed ? "Yakin? Klik lagi" : label}
    </GlassButton>
  );
}
