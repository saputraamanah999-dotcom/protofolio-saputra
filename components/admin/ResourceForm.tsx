"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Save, Loader2, Copy, History } from "lucide-react";
import Link from "next/link";
import {
  GlassSurface, GlassButton, GlassInput, GlassTextarea, GlassSwitch, toast,
} from "@/components/glass";
import {
  BilingualTabs, TagsInput, StringListInput, ImageUpload, MarkdownField, ConfirmDelete,
} from "./ui";
import { ProjectImagesManager } from "./ProjectImages";
import { saveResource, duplicateRow, softDelete, type Row } from "@/lib/admin/actions";
import { listResource } from "@/lib/admin/actions";
import type { FieldConfig, ResourceConfig } from "@/lib/admin/resources";

/** Form editor generik: bilingual tabs, semua tipe field, autosave draft. */
export function ResourceForm({
  resourceKey, config, row, isNew,
}: {
  resourceKey: string;
  config: ResourceConfig;
  row: Row | null;
  isNew: boolean;
}) {
  const router = useRouter();
  const [lang, setLang] = useState("id");
  const [values, setValues] = useState<Record<string, unknown>>(row ?? {});
  const [saving, setSaving] = useState(false);
  const [dynOptions, setDynOptions] = useState<Record<string, { value: string; label: string }[]>>({});
  const [draftFound, setDraftFound] = useState(false);

  const draftKey = useMemo(
    () => `draft:${resourceKey}:${isNew ? "new" : row?.id}`,
    [resourceKey, isNew, row?.id]
  );

  // Autosave draft lokal (blog/proyek) + deteksi draft tersimpan
  useEffect(() => {
    try {
      const raw = localStorage.getItem(draftKey);
      if (raw && (resourceKey === "blog_posts" || resourceKey === "projects")) setDraftFound(true);
    } catch {}
  }, [draftKey, resourceKey]);

  useEffect(() => {
    if (resourceKey !== "blog_posts" && resourceKey !== "projects") return;
    const t = setTimeout(() => {
      try {
        localStorage.setItem(draftKey, JSON.stringify({ at: Date.now(), values }));
      } catch {}
    }, 1500);
    return () => clearTimeout(t);
  }, [values, draftKey, resourceKey]);

  // Dynamic options (mis. kategori skill)
  useEffect(() => {
    const dynFields = config.fields.filter((f) => f.dynamicOptions);
    if (dynFields.length === 0) return;
    (async () => {
      const out: Record<string, { value: string; label: string }[]> = {};
      for (const f of dynFields) {
        try {
          const rows = await listResource(f.dynamicOptions!);
          out[f.name] = rows.map((r) => ({
            value: r.id,
            label: (r.name_id as string) || (r.title_id as string) || r.id,
          }));
        } catch {
          out[f.name] = [];
        }
      }
      setDynOptions(out);
    })();
  }, [config.fields]);

  const set = (name: string, v: unknown) =>
    setValues((prev) => ({ ...prev, [name]: v }));

  const save = async () => {
    // validasi required sederhana
    for (const f of config.fields) {
      if (!f.required) continue;
      const keys = f.bilingual ? [`${f.name}_id`, `${f.name}_en`] : [f.name];
      const empty = keys.every((k) => {
        const v = values[k];
        return v === undefined || v === null || v === "" || (Array.isArray(v) && v.length === 0);
      });
      if (empty) {
        toast.error("Belum lengkap", `Isi dulu: ${f.label}`);
        return;
      }
    }
    setSaving(true);
    const res = await saveResource(config.table, isNew ? null : (row!.id as string), values);
    setSaving(false);
    if (res.ok) {
      try {
        localStorage.removeItem(draftKey);
      } catch {}
      toast.success(isNew ? "Dibuat!" : "Tersimpan!");
      router.push(`/admin/${resourceKey}`);
      router.refresh();
    } else {
      toast.error("Gagal menyimpan", res.error);
    }
  };

  const restoreDraft = () => {
    try {
      const raw = localStorage.getItem(draftKey);
      if (raw) {
        setValues(JSON.parse(raw).values ?? {});
        setDraftFound(false);
        toast.success("Draft dipulihkan");
      }
    } catch {}
  };

  const renderField = (f: FieldConfig) => {
    if (f.bilingual) {
      const key = `${f.name}_${lang}`;
      return renderInput(f, key, values[key]);
    }
    return renderInput(f, f.name, values[f.name]);
  };

  const renderInput = (f: FieldConfig, key: string, val: unknown) => {
    const v = val as never;
    switch (f.type) {
      case "text":
      case "url":
        return (
          <GlassInput
            type={f.type === "url" ? "url" : "text"}
            value={(v as string) ?? ""}
            onChange={(e) => set(key, e.target.value)}
            placeholder={f.placeholder}
          />
        );
      case "textarea":
        return (
          <GlassTextarea
            rows={f.rows ?? 4}
            value={(v as string) ?? ""}
            onChange={(e) => set(key, e.target.value)}
            placeholder={f.placeholder}
          />
        );
      case "markdown":
        return <MarkdownField value={(v as string) ?? ""} onChange={(s) => set(key, s)} />;
      case "number":
      case "year":
        return (
          <GlassInput
            type="number"
            min={f.min}
            max={f.max}
            value={(v as number) ?? ""}
            onChange={(e) => set(key, e.target.value === "" ? null : Number(e.target.value))}
          />
        );
      case "toggle":
        return (
          <GlassSwitch checked={Boolean(v)} onChange={(b) => set(key, b)} />
        );
      case "select": {
        const opts = f.options ?? dynOptions[f.name] ?? [];
        return (
          <select
            value={(v as string) ?? ""}
            onChange={(e) => set(key, e.target.value || null)}
            className="type-callout h-12 w-full rounded-full border border-white/30 bg-[var(--field-bg)] px-4 outline-none focus:border-violet-400/70"
          >
            <option value="">— Pilih —</option>
            {opts.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        );
      }
      case "image":
        return <ImageUpload value={(v as string) ?? ""} onChange={(url) => set(key, url)} folder={f.folder} />;
      case "date":
        return (
          <GlassInput
            type="date"
            value={(v as string)?.slice(0, 10) ?? ""}
            onChange={(e) => set(key, e.target.value || null)}
          />
        );
      case "tags":
        return (
          <TagsInput value={Array.isArray(v) ? (v as string[]) : []} onChange={(a) => set(key, a)} />
        );
      case "string-list":
        return (
          <StringListInput lang={lang} value={Array.isArray(v) ? (v as string[]) : []} onChange={(a) => set(key, a)} />
        );
      case "color":
        return (
          <div className="flex items-center gap-3">
            <input
              type="color"
              value={(v as string) || "#7c3aed"}
              onChange={(e) => set(key, e.target.value)}
              className="h-11 w-16 cursor-pointer rounded-full border border-white/30 bg-transparent"
            />
            <span className="type-subhead font-mono">{(v as string) || "#7c3aed"}</span>
          </div>
        );
      default:
        return null;
    }
  };

  const hasBilingual = config.fields.some((f) => f.bilingual);

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <Link href={`/admin/${resourceKey}`}>
          <GlassButton size="icon-sm" variant="ghost" aria-label="Kembali">
            <ArrowLeft size={16} />
          </GlassButton>
        </Link>
        <h1 className="type-title-1 mr-auto tracking-tight">
          {isNew ? `Tambah ${config.singular}` : `Ubah ${config.singular}`}
        </h1>
        {hasBilingual && <BilingualTabs value={lang} onChange={setLang} />}
      </div>

      {draftFound && (
        <div className="glass mb-4 flex items-center gap-3 rounded-3xl p-4">
          <History size={18} className="shrink-0 text-amber-500" />
          <p className="type-subhead flex-1">Ada autosave draft lokal untuk item ini.</p>
          <GlassButton type="button" size="sm" variant="ghost" onClick={restoreDraft}>
            Pulihkan
          </GlassButton>
        </div>
      )}

      <GlassSurface className="p-5 sm:p-7">
        <div className="grid gap-5 md:grid-cols-2">
          {config.fields.map((f) => {
            const wide = ["textarea", "markdown", "image", "string-list"].includes(f.type);
            return (
              <div key={f.name} className={wide ? "md:col-span-2" : ""}>
                <label className="type-footnote mb-1.5 block font-bold text-[var(--ink-muted)]">
                  {f.label}
                  {f.bilingual && (
                    <span className="ml-2 rounded-full bg-violet-500/15 px-2 py-0.5 text-[10px] uppercase">
                      {lang}
                    </span>
                  )}
                  {f.required && <span className="ml-1 text-rose-500">*</span>}
                </label>
                {renderField(f)}
                {f.hint && <p className="type-caption mt-1 text-[var(--ink-faint)]">{f.hint}</p>}
              </div>
            );
          })}

          {config.hasPublish && (
            <div className="md:col-span-2 rounded-2xl bg-violet-500/8 p-4">
              <GlassSwitch
                checked={values.is_published !== false}
                onChange={(b) => set("is_published", b)}
                label={values.is_published !== false ? "Published" : "Draft"}
                description="Draft tidak tampil di website publik"
              />
            </div>
          )}
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-2">
          <GlassButton type="button" onClick={save} disabled={saving}>
            {saving ? <Loader2 size={17} className="animate-spin" /> : <Save size={17} />}
            {isNew ? "Buat" : "Simpan"}
          </GlassButton>
          {!isNew && row && (
            <>
              <GlassButton
                type="button"
                size="sm"
                variant="ghost"
                onClick={async () => {
                  const res = await duplicateRow(config.table, row.id as string);
                  if (res.ok) {
                    toast.success("Diduplikat sebagai draft!");
                    router.push(`/admin/${resourceKey}`);
                    router.refresh();
                  } else toast.error("Gagal menduplikat");
                }}
              >
                <Copy size={15} /> Duplikat
              </GlassButton>
              <span className="ml-auto">
                <ConfirmDelete
                  onConfirm={async () => {
                    await softDelete(config.table, row.id as string);
                    toast.success("Dipindah ke sampah");
                    router.push(`/admin/${resourceKey}`);
                    router.refresh();
                  }}
                />
              </span>
            </>
          )}
        </div>
      </GlassSurface>

      {/* Kelola gambar proyek (saat edit) */}
      {resourceKey === "projects" && !isNew && row && (
        <div className="mt-4">
          <ProjectImagesManager projectId={row.id as string} />
        </div>
      )}
    </div>
  );
}
