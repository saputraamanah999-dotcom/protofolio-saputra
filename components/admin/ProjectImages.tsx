"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import imageCompression from "browser-image-compression";
import { Upload, Loader2, Trash2 } from "lucide-react";
import { GlassSurface, GlassButton, GlassInput, toast } from "@/components/glass";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

interface Img {
  id: string;
  image_url: string;
  alt_id: string;
  caption_id: string;
  sort_order: number;
}

/** Kelola multi-gambar proyek: unggah, alt/caption, hapus. */
export function ProjectImagesManager({ projectId }: { projectId: string }) {
  const [images, setImages] = useState<Img[]>([]);
  const [busy, setBusy] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const reload = useCallback(async () => {
    if (!isSupabaseConfigured()) return;
    const supabase = createClient();
    const { data } = await supabase
      .from("project_images")
      .select("id, image_url, alt_id, caption_id, sort_order")
      .eq("project_id", projectId)
      .is("deleted_at", null)
      .order("sort_order");
    if (data) setImages(data as Img[]);
  }, [projectId]);

  useEffect(() => {
    reload();
  }, [reload]);

  const upload = async (files: FileList | null) => {
    if (!files || files.length === 0 || !isSupabaseConfigured()) return;
    setBusy(true);
    try {
      const supabase = createClient();
      for (const file of Array.from(files)) {
        if (!file.type.startsWith("image/")) continue;
        const compressed = await imageCompression(file, {
          maxWidthOrHeight: 2400, maxSizeMB: 2, useWebWorker: true, fileType: "image/webp",
        }).catch(() => file);
        const path = `projects/${projectId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.webp`;
        const { error } = await supabase.storage.from("public-media").upload(path, compressed, {
          contentType: compressed.type, upsert: false,
        });
        if (error) throw error;
        const { data } = supabase.storage.from("public-media").getPublicUrl(path);
        await supabase.from("project_images").insert({
          project_id: projectId,
          image_url: data.publicUrl,
          sort_order: images.length,
        });
      }
      toast.success("Gambar ditambahkan!");
      reload();
    } catch (e) {
      toast.error("Upload gagal", e instanceof Error ? e.message : undefined);
    } finally {
      setBusy(false);
    }
  };

  const updateMeta = async (id: string, patch: Partial<Img>) => {
    const supabase = createClient();
    await supabase.from("project_images").update(patch).eq("id", id);
  };

  const remove = async (id: string) => {
    const supabase = createClient();
    await supabase.from("project_images").update({ deleted_at: new Date().toISOString() }).eq("id", id);
    setImages((imgs) => imgs.filter((i) => i.id !== id));
    toast.success("Gambar dihapus");
  };

  return (
    <GlassSurface className="p-5 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="type-headline">Galeri proyek ({images.length})</h2>
        <GlassButton type="button" size="sm" variant="secondary" onClick={() => inputRef.current?.click()} disabled={busy}>
          {busy ? <Loader2 size={15} className="animate-spin" /> : <Upload size={15} />}
          Tambah gambar
        </GlassButton>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => {
          upload(e.target.files);
          e.target.value = "";
        }}
      />
      {images.length === 0 ? (
        <p className="type-subhead mt-3 text-[var(--ink-muted)]">Belum ada gambar tambahan.</p>
      ) : (
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {images.map((img) => (
            <div key={img.id} className="overflow-hidden rounded-2xl border border-white/30">
              <div className="relative h-36">
                <Image src={img.image_url} alt={img.alt_id || "Gambar proyek"} fill className="object-cover" sizes="300px" />
                <button
                  type="button"
                  onClick={() => remove(img.id)}
                  aria-label="Hapus gambar"
                  className="absolute top-2 right-2 grid h-8 w-8 place-items-center rounded-full bg-rose-500/90 text-white"
                >
                  <Trash2 size={14} />
                </button>
              </div>
              <div className="grid gap-2 p-2.5">
                <GlassInput
                  placeholder="Alt text…"
                  aria-label="Alt text"
                  defaultValue={img.alt_id}
                  onBlur={(e) => updateMeta(img.id, { alt_id: e.target.value })}
                />
                <GlassInput
                  placeholder="Caption…"
                  aria-label="Caption"
                  defaultValue={img.caption_id}
                  onBlur={(e) => updateMeta(img.id, { caption_id: e.target.value })}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </GlassSurface>
  );
}
