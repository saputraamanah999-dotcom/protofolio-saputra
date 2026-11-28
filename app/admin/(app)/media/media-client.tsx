"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import imageCompression from "browser-image-compression";
import { Upload, Loader2, Copy, Check, Search } from "lucide-react";
import { GlassSurface, GlassButton, GlassInput, GlassSheet, toast } from "@/components/glass";
import { PageHeader, EmptyState, ConfirmDelete } from "@/components/admin/ui";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { softDelete, saveResource } from "@/lib/admin/actions";
import type { MediaItem } from "@/lib/fields";
import { cn } from "@/lib/utils";

/** Media library: drag&drop multi-upload, kompres, cari, alt, hapus aman. */
export function MediaClient({ initial }: { initial: MediaItem[] }) {
  const [items, setItems] = useState(initial);
  const [q, setQ] = useState("");
  const [folder, setFolder] = useState("semua");
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState("");
  const [dragOver, setDragOver] = useState(false);
  const [detail, setDetail] = useState<MediaItem | null>(null);
  const [copied, setCopied] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setItems(initial);
  }, [initial]);

  // Realtime: upload dari sesi lain langsung muncul
  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    const supabase = createClient();
    const reload = async () => {
      const { data } = await supabase
        .from("media_library")
        .select("*")
        .is("deleted_at", null)
        .order("created_at", { ascending: false })
        .limit(300);
      if (data) setItems(data as MediaItem[]);
    };
    const ch = supabase
      .channel("media-live")
      .on("postgres_changes", { event: "*", schema: "public", table: "media_library" }, reload)
      .subscribe();
    return () => {
      supabase.removeChannel(ch);
    };
  }, []);

  const uploadFiles = async (files: FileList | File[]) => {
    const list = Array.from(files).filter((f) => f.type.startsWith("image/"));
    if (list.length === 0 || !isSupabaseConfigured()) return;
    setBusy(true);
    const supabase = createClient();
    let done = 0;
    try {
      for (const file of list) {
        setProgress(`${done + 1}/${list.length} · ${file.name}`);
        const compressed = await imageCompression(file, {
          maxWidthOrHeight: 2400, maxSizeMB: 2, useWebWorker: true, fileType: "image/webp",
        }).catch(() => file);
        const path = `library/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.webp`;
        const { error } = await supabase.storage.from("public-media").upload(path, compressed, {
          contentType: compressed.type, upsert: false,
        });
        if (error) throw error;
        const { data } = supabase.storage.from("public-media").getPublicUrl(path);
        // dimensi
        let width: number | null = null;
        let height: number | null = null;
        try {
          const bmp = await createImageBitmap(compressed);
          width = bmp.width;
          height = bmp.height;
        } catch {}
        await supabase.from("media_library").insert({
          file_name: file.name,
          file_url: data.publicUrl,
          mime_type: compressed.type,
          size_bytes: compressed.size,
          width, height,
          alt_text: file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "),
          folder: folder === "semua" ? "uploads" : folder,
        });
        done++;
      }
      toast.success(`${done} file terunggah!`);
    } catch (e) {
      toast.error("Upload gagal", e instanceof Error ? e.message : undefined);
    } finally {
      setBusy(false);
      setProgress("");
    }
  };

  const copyUrl = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
      toast.success("URL tersalin!");
    } catch {
      toast.error("Gagal menyalin");
    }
  };

  // Cek pemakaian sebelum hapus (proyek cover, galeri, blog cover)
  const safeDelete = async (item: MediaItem) => {
    const supabase = createClient();
    const checks = await Promise.all([
      supabase.from("projects").select("id", { count: "exact", head: true }).eq("cover_url", item.file_url),
      supabase.from("gallery").select("id", { count: "exact", head: true }).eq("image_url", item.file_url),
      supabase.from("blog_posts").select("id", { count: "exact", head: true }).eq("cover_url", item.file_url),
      supabase.from("project_images").select("id", { count: "exact", head: true }).eq("image_url", item.file_url),
    ]);
    const used = checks.reduce((n, c) => n + (c.count ?? 0), 0);
    if (used > 0) {
      toast.error("Masih dipakai!", `File dipakai di ${used} tempat. Lepas dulu sebelum hapus.`);
      return;
    }
    await softDelete("media_library", item.id);
    // hapus file fisik juga
    try {
      const path = item.file_url.split("/public-media/")[1];
      if (path) await supabase.storage.from("public-media").remove([path]);
    } catch {}
    setItems((items) => items.filter((i) => i.id !== item.id));
    setDetail(null);
    toast.success("Dihapus");
  };

  const folders = ["semua", ...new Set(items.map((i) => i.folder || "uploads"))];
  const filtered = items.filter((i) => {
    if (folder !== "semua" && (i.folder || "uploads") !== folder) return false;
    if (q.trim() && !`${i.file_name} ${i.alt_text}`.toLowerCase().includes(q.toLowerCase())) return false;
    return true;
  });

  const fmtSize = (b: number) =>
    b > 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`;

  return (
    <div>
      <PageHeader title="Media Library" desc={`${items.length} file`} />

      {/* dropzone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          uploadFiles(e.dataTransfer.files);
        }}
        onClick={() => !busy && inputRef.current?.click()}
        className={cn(
          "flex cursor-pointer flex-col items-center justify-center gap-2 rounded-[28px] border-2 border-dashed p-8 text-center transition",
          dragOver ? "border-teal-400 bg-teal-500/10" : "border-violet-400/40 bg-violet-500/5 hover:bg-violet-500/10"
        )}
      >
        {busy ? <Loader2 size={28} className="animate-spin text-violet-500" /> : <Upload size={28} className="text-violet-500" />}
        <p className="type-headline">{busy ? progress || "Mengunggah…" : "Seret & letakkan gambar di sini"}</p>
        <p className="type-subhead text-[var(--ink-muted)]">atau klik untuk pilih file (multi-file, auto-kompres WebP)</p>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => {
          if (e.target.files) uploadFiles(e.target.files);
          e.target.value = "";
        }}
      />

      <div className="mt-4 mb-3 flex flex-wrap items-center gap-2">
        <div className="relative min-w-0 flex-1 sm:max-w-xs">
          <Search size={16} className="absolute top-1/2 left-4 -translate-y-1/2 text-[var(--ink-faint)]" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Cari file…"
            className="type-subhead h-11 w-full rounded-full border border-white/30 bg-[var(--field-bg)] pr-4 pl-10 outline-none focus:border-violet-400/70"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {folders.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFolder(f)}
              className={cn(
                "haptic type-subhead rounded-full px-3.5 py-1.5 font-semibold",
                folder === f ? "bg-violet-500 text-white" : "glass glass-subtle"
              )}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState title="Tidak ada file" desc="Unggah gambar pertama kamu!" />
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {filtered.map((item) => (
            <button key={item.id} type="button" onClick={() => setDetail(item)} className="group text-left">
              <GlassSurface variant="subtle" className="overflow-hidden !rounded-[20px]">
                <div className="relative aspect-square">
                  <Image
                    src={item.file_url}
                    alt={item.alt_text || item.file_name}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                    sizes="(max-width: 640px) 50vw, 25vw"
                    loading="lazy"
                  />
                </div>
                <div className="p-2.5">
                  <p className="type-footnote truncate font-semibold">{item.file_name}</p>
                  <p className="type-caption text-[var(--ink-faint)]">{fmtSize(item.size_bytes)}</p>
                </div>
              </GlassSurface>
            </button>
          ))}
        </div>
      )}

      {/* detail file */}
      <GlassSheet open={detail !== null} onClose={() => setDetail(null)} title="Detail file" labelledBy="media-title">
        {detail && (
          <div>
            <div className="relative aspect-video overflow-hidden rounded-2xl">
              <Image src={detail.file_url} alt={detail.alt_text || detail.file_name} fill className="object-contain bg-black/5" sizes="400px" />
            </div>
            <p id="media-title" className="type-headline mt-3 break-all">{detail.file_name}</p>
            <p className="type-footnote text-[var(--ink-faint)]">
              {fmtSize(detail.size_bytes)}
              {detail.width ? ` · ${detail.width}×${detail.height}` : ""} · {detail.folder}
            </p>
            <div className="mt-3">
              <GlassInput
                label="Alt text"
                defaultValue={detail.alt_text}
                onBlur={async (e) => {
                  await saveResource("media_library", detail.id, { alt_text: e.target.value });
                  setItems((items) => items.map((i) => (i.id === detail.id ? { ...i, alt_text: e.target.value } : i)));
                  toast.success("Alt tersimpan");
                }}
              />
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <GlassButton size="sm" variant="ghost" onClick={() => copyUrl(detail.file_url)}>
                {copied ? <Check size={15} /> : <Copy size={15} />} Salin URL
              </GlassButton>
              <ConfirmDelete onConfirm={() => safeDelete(detail)} />
            </div>
          </div>
        )}
      </GlassSheet>
    </div>
  );
}
