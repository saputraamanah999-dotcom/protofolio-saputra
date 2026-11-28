"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import {
  Plus, Search, Bell, Check, ArrowUp, ArrowRight, LayoutGrid, Rows3,
  Moon, Droplets, Zap, Palette,
} from "lucide-react";
import {
  GlassSurface, GlassButton, GlassInput, GlassTextarea, GlassSearch,
  GlassTabs, GlassSwitch, GlassSheet, toast,
} from "@/components/glass";
import { Reveal } from "@/components/motion/Reveal";
import { TiltCard } from "@/components/motion/TiltCard";
import { Magnetic } from "@/components/motion/Magnetic";

function SectionTitle({ icon, title, desc }: { icon: React.ReactNode; title: string; desc: string }) {
  return (
    <div className="mb-5 flex items-start gap-3">
      <span className="glass glass-subtle grid h-11 w-11 shrink-0 place-items-center rounded-2xl text-violet-600 dark:text-violet-300">
        {icon}
      </span>
      <div>
        <h2 className="type-title-2 tracking-tight">{title}</h2>
        <p className="type-subhead text-[var(--ink-muted)]">{desc}</p>
      </div>
    </div>
  );
}

export function ShowcaseClient() {
  const t = useTranslations("showcase");
  const [tab, setTab] = useState("toast");
  const [filter, setFilter] = useState("semua");
  const [sheetOpen, setSheetOpen] = useState(false);
  const [switches, setSwitches] = useState({ notif: true, haptic: true, dnd: false });
  const flip = (k: keyof typeof switches) => setSwitches((s) => ({ ...s, [k]: !s[k] }));

  return (
    <div className="mx-auto w-full max-w-6xl px-5 pt-32 pb-32 sm:px-8">
      {/* header */}
      <Reveal>
        <p className="type-subhead font-bold tracking-[0.2em] text-violet-600 uppercase dark:text-violet-300">
          Glassmorphism 2.0
        </p>
        <h1 className="mt-2 text-[clamp(36px,6vw,72px)] leading-[1.02] font-bold tracking-[-0.03em]">
          {t("title")}
        </h1>
        <p className="type-body mt-3 max-w-2xl text-[var(--ink-muted)]">{t("subtitle")}</p>
      </Reveal>

      <div className="mt-12 grid gap-6 lg:grid-cols-2">
        {/* ── Buttons ── */}
        <Reveal>
          <GlassSurface className="h-full p-6 sm:p-8" interactive>
            <SectionTitle icon={<Zap size={20} />} title="Buttons" desc="Pill kaca: primary indigo, secondary teal, tombol bulat +." />
            <div className="flex flex-wrap items-center gap-3">
              <GlassButton>Primary Button</GlassButton>
              <GlassButton variant="secondary">Secondary Button</GlassButton>
              <GlassButton variant="ghost">Ghost</GlassButton>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <GlassButton size="icon" aria-label="Tambah"><Plus size={20} /></GlassButton>
              <GlassButton size="icon-sm" variant="secondary" aria-label="Tambah kecil"><Plus size={16} /></GlassButton>
              <GlassButton size="sm" variant="ghost"><ArrowUp size={15} /> Upgrade plan</GlassButton>
              <Magnetic><GlassButton variant="ghost">Magnetic <ArrowRight size={16} /></GlassButton></Magnetic>
            </div>
          </GlassSurface>
        </Reveal>

        {/* ── Search & fields ── */}
        <Reveal index={1}>
          <GlassSurface className="h-full p-6 sm:p-8" interactive>
            <SectionTitle icon={<Search size={20} />} title="Search & Fields" desc="Search pill dengan tombol aksi bulat, input & textarea kaca." />
            <GlassSearch
              placeholder="Search projects…"
              aria-label="Cari proyek"
              onAction={() => toast.info("Mencari…", "Ini demo search pill dari UI kit.")}
            />
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <GlassInput label="Workspace" defaultValue="whitespace" hint="Nama workspace kamu" />
              <GlassInput label="Kata sandi" type="password" defaultValue="rahasia-dapur" />
            </div>
            <div className="mt-3">
              <GlassTextarea label="Catatan" placeholder="Tulis sesuatu…" rows={2} />
            </div>
          </GlassSurface>
        </Reveal>

        {/* ── Segmented ── */}
        <Reveal>
          <GlassSurface className="h-full p-6 sm:p-8">
            <SectionTitle icon={<Rows3 size={20} />} title="Segmented Control" desc="Indikator cair dengan layout animation + navigasi keyboard." />
            <GlassTabs
              id="demo-tabs"
              ariaLabel="Demo tab"
              value={tab}
              onChange={setTab}
              items={[
                { value: "toast", label: "Toast", icon: <Bell size={15} /> },
                { value: "tabs", label: "Tabs", icon: <LayoutGrid size={15} /> },
              ]}
            />
            <div className="mt-4">
              {tab === "toast" ? (
                <div className="flex flex-wrap gap-2">
                  <GlassButton size="sm" onClick={() => toast.success("Tersimpan", "Perubahanmu sudah disimpan.")}>
                    <Check size={15} /> Success toast
                  </GlassButton>
                  <GlassButton size="sm" variant="ghost" onClick={() => toast.error("Gagal", "Koneksi terputus, coba lagi.")}>
                    Error toast
                  </GlassButton>
                </div>
              ) : (
                <p className="type-callout text-[var(--ink-muted)]">
                  Panel “Tabs” — indikator berpindah dengan pegas. Coba navigasi dengan tombol panah keyboard.
                </p>
              )}
            </div>
            <div className="mt-6">
              <GlassTabs
                id="demo-filter"
                ariaLabel="Filter demo"
                value={filter}
                onChange={setFilter}
                items={[
                  { value: "semua", label: "Semua" },
                  { value: "web", label: "Web App" },
                  { value: "mobile", label: "Mobile" },
                  { value: "desain", label: "Desain" },
                ]}
              />
            </div>
          </GlassSurface>
        </Reveal>

        {/* ── Switches + sheet ── */}
        <Reveal index={1}>
          <GlassSurface className="h-full p-6 sm:p-8">
            <SectionTitle icon={<Moon size={20} />} title="Switch & Sheet" desc="Toggle ala iOS dan bottom sheet dengan drag handle." />
            <div className="flex flex-col gap-4">
              <GlassSwitch checked={switches.notif} onChange={() => flip("notif")} label="Notifikasi push" description="Kabar pesan baru langsung ke HP" />
              <GlassSwitch checked={switches.haptic} onChange={() => flip("haptic")} label="Haptic feedback" description="Getar halus saat menekan tombol" />
              <GlassSwitch checked={switches.dnd} onChange={() => flip("dnd")} label="Jangan ganggu" description="Bisukan semua notifikasi" />
            </div>
            <GlassButton variant="secondary" className="mt-6" onClick={() => setSheetOpen(true)}>
              Buka Bottom Sheet
            </GlassButton>
          </GlassSurface>
        </Reveal>

        {/* ── Holo card (reference) ── */}
        <Reveal>
          <TiltCard className="h-full">
            <GlassSurface variant="holo" interactive className="h-full min-h-[280px] p-6 sm:p-8">
              <span className="type-caption inline-block rounded-full bg-white/40 px-3 py-1 font-bold tracking-widest uppercase dark:bg-white/15">
                Featured
              </span>
              <h3 className="type-title-1 mt-4 tracking-tight">Modern Glass UI Design</h3>
              <p className="type-callout mt-1 text-[var(--ink-muted)]">Explore more features</p>
              <div className="mt-6">
                <GlassButton size="sm" variant="ghost"><ArrowUp size={15} /> Upgrade plan</GlassButton>
              </div>
            </GlassSurface>
          </TiltCard>
        </Reveal>

        {/* ── Login card (reference) ── */}
        <Reveal index={1}>
          <GlassSurface className="relative h-full overflow-hidden p-6 sm:p-8">
            <div aria-hidden className="absolute inset-0 -z-0">
              <div className="mesh-blob animate-blob-a top-[-30%] right-[-20%] h-[220px] w-[220px]" style={{ background: "radial-gradient(circle, rgba(251,191,36,0.5), transparent 70%)" }} />
              <div className="mesh-blob animate-blob-b bottom-[-30%] left-[-15%] h-[200px] w-[200px]" style={{ background: "radial-gradient(circle, rgba(34,197,94,0.4), transparent 70%)" }} />
            </div>
            <div className="relative z-[2]">
              <div className="flex items-center justify-between">
                <span className="type-caption font-bold tracking-widest uppercase opacity-60">Liquid Glass</span>
                <span className="type-caption font-bold opacity-60">Tutorial</span>
              </div>
              <h3 className="type-title-1 mt-3">Log In</h3>
              <p className="type-subhead text-[var(--ink-muted)]">Welcome back. Please log in to your account.</p>
              <div className="mt-4 flex flex-col gap-3">
                <GlassInput aria-label="Alamat email" type="email" placeholder="E-mail address" />
                <GlassInput aria-label="Kata sandi" type="password" placeholder="Password" />
              </div>
              <div className="mt-3 flex items-center justify-between">
                <span className="type-caption text-[var(--ink-muted)]">Remember me</span>
                <button type="button" className="type-caption font-semibold underline-offset-2 hover:underline">
                  Forgot password
                </button>
              </div>
              <GlassButton variant="ghost" className="mt-4 w-full" onClick={() => toast.success("Selamat datang kembali!", "Ini demo form login UI kit.")}>
                Log In
              </GlassButton>
            </div>
          </GlassSurface>
        </Reveal>

        {/* ── Typography ── */}
        <Reveal>
          <GlassSurface className="h-full p-6 sm:p-8">
            <SectionTitle icon={<Palette size={20} />} title="Tipografi iOS" desc="SF Pro di perangkat Apple, Inter Variable di yang lain." />
            <div className="flex flex-col gap-2">
              <span className="type-large-title">Large Title 34</span>
              <span className="type-title-1">Title 28 · I Komang Edi Saputra</span>
              <span className="type-headline">Headline 17 semibold</span>
              <span className="type-body">Body 17 — membangun web yang cepat dan bermakna dari Bali.</span>
              <span className="type-footnote text-[var(--ink-muted)]">Footnote 13 · Caption 12 — kontras AA di atas kaca.</span>
            </div>
          </GlassSurface>
        </Reveal>

        {/* ── Tokens ── */}
        <Reveal index={1}>
          <GlassSurface variant="strong" className="h-full p-6 sm:p-8">
            <SectionTitle icon={<Droplets size={20} />} title="Token Warna" desc="Aksen yang bisa diubah dari Theme Editor admin." />
            <div className="grid grid-cols-4 gap-3">
              {[
                ["#4f46e5", "Accent 1"],
                ["#7c3aed", "Accent 2"],
                ["#14b8a6", "Accent 3"],
                ["#fb7185", "Accent 4"],
              ].map(([hex, name]) => (
                <div key={hex} className="text-center">
                  <div
                    className="h-16 rounded-2xl border border-white/40 shadow-[inset_0_1px_0_rgba(255,255,255,0.5)]"
                    style={{ background: `linear-gradient(135deg, ${hex}, ${hex}99)` }}
                  />
                  <div className="type-caption mt-1.5 font-semibold">{name}</div>
                  <div className="type-caption text-[var(--ink-faint)]">{hex}</div>
                </div>
              ))}
            </div>
            <div className="skeleton-shimmer mt-5 h-12 rounded-2xl" aria-hidden />
            <p className="type-caption mt-2 text-[var(--ink-faint)]">Skeleton shimmer kaca untuk loading state.</p>
          </GlassSurface>
        </Reveal>
      </div>

      <GlassSheet open={sheetOpen} onClose={() => setSheetOpen(false)} title="Bottom Sheet" labelledBy="demo-sheet-title">
        <p className="type-body text-[var(--ink-muted)]">
          Ini bottom sheet ala iOS — geser ke bawah atau tekan Escape untuk menutup. Di desktop tampil sebagai dialog kaca di tengah layar.
        </p>
        <div className="mt-4 flex gap-2">
          <GlassButton size="sm" onClick={() => { setSheetOpen(false); toast.success("Berhasil!", "Sheet ditutup dengan aksi."); }}>
            Simpan
          </GlassButton>
          <GlassButton size="sm" variant="ghost" onClick={() => setSheetOpen(false)}>
            Batal
          </GlassButton>
        </div>
      </GlassSheet>
    </div>
  );
}
