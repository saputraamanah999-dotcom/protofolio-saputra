# DECISIONS.md — Portofolio Liquid Glass iOS

Catatan keputusan teknis yang diambil tanpa bertanya (sesuai mandat prompt).

## Fase 1 — Setup & Design System (2026-11-28)

1. **Next.js 15.5 + React 19 + Tailwind v4** — sesuai prompt; Tailwind v4 dipakai dengan
   sintaks `@theme` (tidak ada `tailwind.config.js`). Dark mode via class
   (`@custom-variant dark`) agar kompatibel dengan `next-themes`.
2. **Font: SF stack + Inter Variable via Fontsource** — `next/font/google` butuh akses
  fonts.googleapis.com saat build; agar build hermetik/offline-friendly, Inter
   diambil dari npm (`@fontsource-variable/inter`). Di perangkat Apple, SF Pro
   tetap dipakai duluan sesuai urutan `font-family`.
3. **i18n: `next-intl` dengan `localePrefix: "as-needed"`** — Bahasa Indonesia (default)
   tanpa prefix (`/`), English dengan prefix (`/en`). Rute `/admin` dan `/api`
   dikecualikan dari middleware locale.
4. **Struktur layout ganda** — `app/layout.tsx` hanya me-render `children`; cabang
   `app/[locale]` dan (nanti) `app/admin` masing-masing menyediakan `<html>/<body>`.
5. **Glass tanpa `bg-white/10` mentah** — semua permukaan kaca memakai class `.glass`
   berlapis (gradient tint + backdrop-blur + rim light + specular + noise SVG 3%),
   dengan token CSS variables agar bisa diubah dari Theme Editor admin (Fase 4).
6. **SVG refraction progresif** — filter `feTurbulence + feDisplacementMap` hanya
   diterapkan bila `CSS.supports('filter','url("#…")')` true (Chrome/Firefox);
   Safari/Firefox-mobile otomatis fallback ke glass biasa.
7. **Degradasi cerdas** — tier `lite` bila `hardwareConcurrency ≤ 4`, `deviceMemory ≤ 3`,
   atau FPS sustained < 28 (FPS guard) → blur 24px → 14px, blob lebih sedikit.
8. **Lenis hanya untuk pointer halus (mouse)** — dimatikan di touch agar tidak
   mengganggu momentum scroll native iOS/Android.
9. **Toast ala banner iOS dari atas** (zustand store + viewport global), bukan
   react-hot-toast/sonner, agar gestur swipe-dismiss & gaya iOS konsisten.
10. **Bottom sheet custom dengan Framer Motion** (bukan vaul) — satu pola dipakai
    untuk menu mobile, filter, dan detail proyek; di desktop menjadi dialog tengah.
11. **Hero Fase 1 memakai monogram kaca** — foto portrait asli belum tersedia;
    diganti kartu holo "IES" + tilt 3D (bukan gambar stok palsu). Foto asli masuk di Fase 3.

## Fase 2 — Supabase (2026-11-28)

12. **Project baru `protofolio-saputra`** (ref `fuqezijxiqzxmumpepwv`, region
    `ap-southeast-1`/Singapura — terdekat ke Bali) di plan free, dibuat via
    Supabase connector. Dua project lama berstatus INACTIVE tidak disentuh.
13. **25 tabel + RLS di semua tabel**, 8 file migrasi di `supabase/migrations/`
    yang semuanya sudah teraplikasi & terverifikasi (counts, policies, buckets,
    publication). Fungsi `is_admin()` SECURITY DEFINER dibuat setelah tabel
    `admin_users` (body SQL divalidasi saat CREATE).
14. **RLS teruji sebagai `anon`**: baca 3 proyek publik, 0 pesan, 0 admin_users.
    Guestbook default `is_published=false` (moderasi admin). Proyek
    `is_private=true` dikecualikan dari baca publik walau published.
15. **Seed jujur**: profil, skills (12), layanan (3), proyek contoh realistis (3),
    1 tulisan blog — published. Pengalaman/pendidikan/sertifikat/testimoni
    DIBIARKAN KOSONG (tidak ada karier palsu); social link non-GitHub sebagai
    draft unpublished. Semua bisa dilengkapi pemilik via admin (Fase 4).
16. **Tipe TS ditulis manual** (`lib/supabase/database.types.ts`) mengikuti skema
    persis — CLI `supabase gen types` butuh login interaktif; regenerasi via
    `npm run db:types` kapan saja.
17. **Middleware gabungan**: refresh sesi Supabase untuk semua rute (termasuk
    `/admin`), next-intl hanya untuk area publik.
18. **Sandbox tanpa akses langsung ke Supabase** (allowlist outbound) — semua
    operasi DB lewat connector; kode aplikasi memanggil Supabase saat runtime
    (browser/Vercel) dengan fallback gracious bila DB tak terjangkau.

## (Fase berikutnya dicatat di bawah ini saat dikerjakan)
