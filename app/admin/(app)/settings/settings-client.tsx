"use client";

import { useState } from "react";
import { Save, Loader2 } from "lucide-react";
import { GlassSurface, GlassButton, GlassInput, GlassTextarea, GlassSwitch, GlassTabs, toast } from "@/components/glass";
import { PageHeader } from "@/components/admin/ui";
import { PushManager } from "@/components/admin/PushManager";
import { saveSiteSettings, saveThemeSettings, saveNotifPrefs } from "@/lib/admin/actions";

/** Pengaturan: situs, theme editor, fitur, notifikasi. */
export function SettingsClient({ site, theme, prefs }: { site: Record<string, unknown>; theme: Record<string, unknown>; prefs: Record<string, unknown> }) {
  const [tab, setTab] = useState("site");
  const [s, setS] = useState(site);
  const [t, setT] = useState(theme);
  const [p, setP] = useState(prefs);
  const [saving, setSaving] = useState("");

  const save = async (which: "site" | "theme" | "prefs") => {
    setSaving(which);
    try {
      if (which === "site") await saveSiteSettings(s);
      if (which === "theme") await saveThemeSettings(t);
      if (which === "prefs") await saveNotifPrefs(p);
      toast.success("Pengaturan tersimpan!");
    } catch {
      toast.error("Gagal menyimpan");
    } finally {
      setSaving("");
    }
  };

  const ColorRow = ({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) => (
    <div className="flex items-center justify-between gap-3 rounded-2xl bg-black/4 p-3 dark:bg-white/6">
      <span className="type-subhead font-semibold">{label}</span>
      <span className="flex items-center gap-2">
        <span className="type-subhead font-mono">{value}</span>
        <input type="color" value={value} onChange={(e) => onChange(e.target.value)}
          className="h-9 w-12 cursor-pointer rounded-lg border border-white/30 bg-transparent" aria-label={label} />
      </span>
    </div>
  );

  return (
    <div>
      <PageHeader title="Pengaturan" desc="Situs, tema, fitur & notifikasi" />
      <div className="mb-4">
        <GlassTabs
          id="settings-tab"
          value={tab}
          onChange={setTab}
          items={[
            { value: "site", label: "Situs" },
            { value: "theme", label: "Tema" },
            { value: "features", label: "Fitur" },
            { value: "notif", label: "Notifikasi" },
          ]}
        />
      </div>

      {tab === "site" && (
        <GlassSurface className="p-5 sm:p-6">
          <div className="grid gap-4 md:grid-cols-2">
            <GlassInput label="Judul situs (ID)" value={(s.site_title_id as string) ?? ""} onChange={(e) => setS({ ...s, site_title_id: e.target.value })} />
            <GlassInput label="Judul situs (EN)" value={(s.site_title_en as string) ?? ""} onChange={(e) => setS({ ...s, site_title_en: e.target.value })} />
            <GlassTextarea label="Deskripsi (ID)" rows={3} value={(s.site_description_id as string) ?? ""} onChange={(e) => setS({ ...s, site_description_id: e.target.value })} />
            <GlassTextarea label="Deskripsi (EN)" rows={3} value={(s.site_description_en as string) ?? ""} onChange={(e) => setS({ ...s, site_description_en: e.target.value })} />
            <GlassInput label="Nomor WhatsApp (62…)" value={(s.whatsapp_number as string) ?? ""} onChange={(e) => setS({ ...s, whatsapp_number: e.target.value })} placeholder="628123456789" />
            <GlassInput label="URL gambar OG" value={(s.og_image_url as string) ?? ""} onChange={(e) => setS({ ...s, og_image_url: e.target.value })} placeholder="https://…" />
          </div>
          <div className="mt-4 rounded-2xl bg-amber-500/8 p-4">
            <GlassSwitch
              checked={Boolean(s.maintenance_mode)}
              onChange={(b) => setS({ ...s, maintenance_mode: b })}
              label="Mode perawatan"
              description="Website menampilkan pesan perawatan"
            />
            {Boolean(s.maintenance_mode) && (
              <div className="mt-3 grid gap-3 md:grid-cols-2">
                <GlassInput label="Pesan (ID)" value={(s.maintenance_message_id as string) ?? ""} onChange={(e) => setS({ ...s, maintenance_message_id: e.target.value })} />
                <GlassInput label="Pesan (EN)" value={(s.maintenance_message_en as string) ?? ""} onChange={(e) => setS({ ...s, maintenance_message_en: e.target.value })} />
              </div>
            )}
          </div>
          <GlassButton type="button" onClick={() => save("site")} disabled={saving === "site"} className="mt-4">
            {saving === "site" ? <Loader2 size={17} className="animate-spin" /> : <Save size={17} />} Simpan
          </GlassButton>
        </GlassSurface>
      )}

      {tab === "theme" && (
        <GlassSurface className="p-5 sm:p-6">
          <p className="type-subhead font-bold">Warna aksen</p>
          <div className="mt-2 grid gap-2 md:grid-cols-2">
            {(["accent_1", "accent_2", "accent_3", "accent_4"] as const).map((k, i) => (
              <ColorRow key={k} label={`Aksen ${i + 1}`} value={(t[k] as string) ?? "#7c3aed"} onChange={(v) => setT({ ...t, [k]: v })} />
            ))}
          </div>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            <div>
              <label className="type-footnote mb-1 block font-bold">Blur kaca: {String(t.glass_blur ?? 24)}px</label>
              <input type="range" min={8} max={48} value={Number(t.glass_blur ?? 24)}
                onChange={(e) => setT({ ...t, glass_blur: Number(e.target.value) })} className="w-full accent-violet-600" />
            </div>
            <div>
              <label className="type-footnote mb-1 block font-bold">Saturasi: {String(t.glass_saturate ?? 180)}%</label>
              <input type="range" min={100} max={220} value={Number(t.glass_saturate ?? 180)}
                onChange={(e) => setT({ ...t, glass_saturate: Number(e.target.value) })} className="w-full accent-violet-600" />
            </div>
            <div>
              <label className="type-footnote mb-1 block font-bold">Mode default</label>
              <select value={(t.default_mode as string) ?? "system"}
                onChange={(e) => setT({ ...t, default_mode: e.target.value })}
                className="type-callout h-12 w-full rounded-full border border-white/30 bg-[var(--field-bg)] px-4 outline-none">
                <option value="system">Sistem</option>
                <option value="light">Terang</option>
                <option value="dark">Gelap</option>
              </select>
            </div>
          </div>
          <div className="mt-3">
            <GlassSwitch checked={Boolean(t.reduce_transparency)} onChange={(b) => setT({ ...t, reduce_transparency: b })}
              label="Kurangi transparansi" description="Kaca lebih solid demi keterbacaan" />
          </div>
          {/* live preview */}
          <div className="mt-4 rounded-[24px] p-8 text-center"
            style={{ background: `linear-gradient(135deg, ${(t.accent_1 as string) ?? "#4f46e5"}, ${(t.accent_3 as string) ?? "#14b8a6"})` }}>
            <div className="glass mx-auto max-w-xs rounded-[24px] p-5">
              <p className="type-headline">Pratinjau tema</p>
              <p className="type-footnote opacity-70">Blur {String(t.glass_blur ?? 24)}px · {String(t.default_mode ?? "system")}</p>
            </div>
          </div>
          <GlassButton type="button" onClick={() => save("theme")} disabled={saving === "theme"} className="mt-4">
            {saving === "theme" ? <Loader2 size={17} className="animate-spin" /> : <Save size={17} />} Simpan tema
          </GlassButton>
        </GlassSurface>
      )}

      {tab === "features" && (
        <GlassSurface className="p-5 sm:p-6">
          <div className="flex flex-col gap-4">
            {([
              ["feature_intro", "Intro sinematik", "Preloader pembuka sekali per sesi"],
              ["feature_cursor", "Kursor kustom", "Efek glow mengikuti pointer (desktop)"],
              ["feature_guestbook", "Guestbook", "Buku tamu di website"],
              ["feature_blog", "Blog", "Section tulisan di website"],
              ["feature_gallery", "Galeri", "Section galeri di website"],
              ["analytics_enabled", "Analitik", "Catat page view & sesi pengunjung"],
            ] as const).map(([k, label, desc]) => (
              <GlassSwitch key={k} checked={Boolean(s[k])}
                onChange={(b) => setS({ ...s, [k]: b })} label={label} description={desc} />
            ))}
          </div>
          <GlassButton type="button" onClick={() => save("site")} disabled={saving === "site"} className="mt-4">
            {saving === "site" ? <Loader2 size={17} className="animate-spin" /> : <Save size={17} />} Simpan
          </GlassButton>
        </GlassSurface>
      )}

      {tab === "notif" && (
        <GlassSurface className="p-5 sm:p-6">
          <PushManager />
          <div className="mt-4 flex flex-col gap-4">
            <GlassSwitch checked={Boolean(p.email_on_message)}
              onChange={(b) => setP({ ...p, email_on_message: b })} label="Email saat ada pesan baru" />
            <GlassSwitch checked={Boolean(p.email_on_guestbook)}
              onChange={(b) => setP({ ...p, email_on_guestbook: b })} label="Email saat ada guestbook baru" />
            <GlassSwitch checked={Boolean(p.push_on_message)}
              onChange={(b) => setP({ ...p, push_on_message: b })} label="Push saat ada pesan baru" />
            <GlassSwitch checked={Boolean(p.push_on_guestbook)}
              onChange={(b) => setP({ ...p, push_on_guestbook: b })} label="Push saat ada guestbook baru" />
            <GlassSwitch checked={Boolean(p.dnd_enabled)}
              onChange={(b) => setP({ ...p, dnd_enabled: b })} label="Jam tenang (DND)"
              description="Bisukan push di jam tertentu" />
            {Boolean(p.dnd_enabled) && (
              <div className="grid grid-cols-2 gap-3">
                <GlassInput label="Mulai" type="time" value={(p.dnd_start as string) ?? "22:00"}
                  onChange={(e) => setP({ ...p, dnd_start: e.target.value })} />
                <GlassInput label="Selesai" type="time" value={(p.dnd_end as string) ?? "07:00"}
                  onChange={(e) => setP({ ...p, dnd_end: e.target.value })} />
              </div>
            )}
          </div>
          <GlassButton type="button" onClick={() => save("prefs")} disabled={saving === "prefs"} className="mt-4">
            {saving === "prefs" ? <Loader2 size={17} className="animate-spin" /> : <Save size={17} />} Simpan
          </GlassButton>
        </GlassSurface>
      )}
    </div>
  );
}
