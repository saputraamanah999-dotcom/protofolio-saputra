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

## Fase 3 — Website publik (2026-11-28)

19. **Data layer `lib/content.ts` + fallback lokal** — semua fetch server dibungkus
    try/catch; bila DB tak terjangkau (build offline/sandbox), halaman tetap
    render dari `lib/fallback.ts` (cermin seed). Section tanpa data (pengalaman,
    testimoni, sertifikat, galeri) tidak render sama sekali — tanpa placeholder.
20. **`lib/fields.ts` client-safe** — `pick`/`pickList`/tipe baris dipisah dari
    fetcher server agar Client Component tak mengimpor `next/headers`.
21. **Klien statis cookie-less** (`lib/supabase/static.ts`, timeout fetch 8 dtk)
    untuk semua baca publik + `generateStaticParams`; klien `server.ts`
    (cookies) hanya untuk API route & area admin terautentikasi.
22. **Supabase JS 2.119**: `GenericTable` baru menuntut `Row: Record<string,
    unknown>` — semua interface Row diberi index signature `[key: string]:
    unknown`, dan tiap tabel punya `Relationships: []`.
23. **Scroll storytelling pakai Motion `useScroll`** (timeline, progress bar) —
    GSAP tetap terinstal untuk kebutuhan sinematik lanjutan bila diperlukan.
24. **Turnstile opsional**: dirender hanya bila `NEXT_PUBLIC_TURNSTILE_SITE_KEY`
    ada; verifikasi server di-skip bila secret belum diset (dev). Honeypot +
    rate limit per-IP selalu aktif.
25. **Cover generatif, bukan stok**: proyek/galeri tanpa foto memakai gradient
    art + inisial; foto portrait memakai kartu monogram holo sampai foto asli
    diunggah via admin.
26. **Markdown aman**: `react-markdown` tanpa `rehype-raw` (raw HTML tidak
    dirender) + komponen gaya kaca custom.

## Fase 4 — Admin Panel

27. **Admin guard dua lapis**: `middleware.ts` cek sesi + `admin_users`
    (redirect ke `/admin/login?next=`), lalu layout `(app)` verifikasi ulang
    via `getAdmin()`. Defense in depth — satu lapis jebol, satu masih jaga.
28. **Login dwibahasa password + magic link** dengan cooldown kirim ulang
    60 detik, audit tiap login (IP + user-agent), dan idle-logout 30 menit.
29. **CRUD 100% generik via `RESOURCES` config**: 1 file config per 12 tabel
    melahirkan list + editor otomatis (12 tipe field, bilingual tabs,
    drag-reorder, bulk action, sampah 30 hari, duplikat, hard-delete owner).
30. **Upload client-side**: kompres WebP 2400px via `browser-image-compression`
    SEBELUM ke Storage — hemat bandwidth & biaya Supabase.
31. **Hapus media aman**: dicek ke 4 tabel pemakai (cover proyek/galeri/blog,
    galeri proyek) sebelum boleh dihapus; file Storage ikut dibersihkan.
32. **Dashboard realtime murni Supabase Realtime**: online-now (heartbeat),
    feed aktivitas, badge inbox — tanpa websocket custom.
33. **Grafik `recharts`** (area, donat, bar) — cukup ringan untuk halaman
    admin (146 kB, tidak membebani publik).
34. **Link privat klien `?client=TOKEN`**: token auto-generate saat proyek
    dibuat; halaman draft + `noindex`; banner pratinjau privat. Trade-off:
    halaman proyek menjadi dinamis (tak lagi SSG).
35. **CV via `/api/cv/download`** (redirect + counter admin) agar statistik
    unduhan akurat; QR kontak berisi vCard langsung (bisa dipindai offline).

## Fase 5 — PWA, Push, Palette, Polish

36. **Service worker kustom** (bukan next-pwa/Serwist): navigasi
    network-first + halaman offline, gambar & `_next/static` cache-first,
    API/admin selalu network. SW didaftarkan produksi saja.
37. **Ikon PWA generatif** (AI 1024px → Pillow resize): 192/512, maskable
    dengan konten 72%, apple-touch 180, favicon ICO multi-size.
38. **Web Push via `web-push` + VAPID**: subscription per perangkat,
    pengiriman hormati preferensi + DND (WITA), subscription basi (410/404)
    auto-soft-delete. Guestbook dipindah ke `/api/guestbook` agar bisa push.
39. **Command palette `cmdk`**: Cmd/Ctrl+K + tombol ⌘K di navbar (desktop)
    & ikon cari (mobile); cari proyek/tulisan dari DB; aksi tema, bahasa,
    salin email, unduh CV, admin. z-index 80 (di atas nav 70).
40. **Theme editor kini teraplikasi**: aksen/blur/saturasi/mode/custom CSS
    dari DB disuntik sebagai CSS variables di layout; mode default
    diteruskan ke `next-themes`.
41. **SEO**: metadata dinamis per locale (OG, Twitter, canonical, hreflang),
    `sitemap.ts` (statis + proyek + blog × 2 locale), `robots.ts` (blokir
    /admin & /api).
42. **i18n penuh**: audit 30 komponen — satu-satunya string hardcoded
    ("Lewati" di Intro) diperbaiki; format jam WITA numerik (netral locale).
43. **Lighthouse tanpa browser**: sandbox tak punya Chrome, jadi optimasi
    manual — SW no-cache, ikon immutable, `poweredByHeader` mati, AVIF/WebP,
    ISR, metadata lengkap. Pengukuran riil di Fase 6 via Vercel/Pagespeed.

## Fase 6 — Testing, CI, Deploy

44. **Diagnosis "login tapi bukan admin"**: RLS terbukti benar (simulasi
    JWT role authenticated → `rows_visible: 1`, `is_admin: true`).
    Penyebabnya sandbox tak bisa menjangkau Supabase (curl `000`, egress
    dibatasi) sehingga guard server-side selalu gagal. Solusi: deploy ke
    Vercel — di sana server↔Supabase normal dan login admin berfungsi.
45. **Testing**: vitest untuk fungsi murni (15 tes: `cn`, `clamp`, `pick`,
    `pickList`, `rateLimit`, `clientIp`); Playwright 5 skenario asap
    (beranda, EN, aset/PWA, guard admin, validasi API) di CI melawan
    `next start`.
46. **CI 3 jobs**: check (tsc + lint + unit) → build → e2e. Build tahan
    tanpa kredensial Supabase (konten fallback).
47. **Deploy via connector**: proyek `protofolio-saputra` dibuat dengan
    repo GitHub + 7 env; deployment pertama dari branch arena otomatis
    PROMOTED production (`protofolio-saputra.vercel.app`). Catatan:
    connector menonaktifkan auto-deploy git (`createDeployments: disabled`)
    — merge ke main TIDAK otomatis deploy sampai user mengaktifkannya di
    dashboard (atau redeploy manual).
48. **Pelajaran tooling**: beberapa `edit_file` paralel ke file yang SAMA
    diam-diam hilang (last-write-wins) — tertangkap oleh lint/tsc dan
    diperbaiki (link CV Hero, locale Intro, defaultTheme providers,
    category skill, import dashboard). Pola aman: edit sekuensial per file.
    Bonus: `eslint.config` kini mengabaikan `.next/` (sumber 492 error palsu).
49. **Supabase auth config produksi**: `site_url` + redirect allow-list
    di-set ke domain Vercel via connector agar magic link admin valid.
