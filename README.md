# Portofolio — I Komang Edi Saputra · Liquid Glass iOS

Website portofolio fullstack production-ready: website publik, admin panel,
dashboard realtime, dan backend Supabase — dengan bahasa desain
**Glassmorphism 2.0 / Liquid Glass** ala iOS 26.

## Tech Stack

Next.js 15 (App Router) · TypeScript strict · React 19 · Tailwind CSS v4 ·
Framer Motion · GSAP + ScrollTrigger · Lenis · Supabase (Postgres/Auth/Realtime/
Storage) · TanStack Query · Zustand · next-intl (ID/EN) · next-themes · Recharts ·
Zod + React Hook Form · Resend · Web Push · PWA

## Mulai

```bash
cp .env.example .env.local   # isi kredensial Supabase dkk.
npm install
npm run dev                  # http://localhost:3000
```

Halaman penting:

- `/` — beranda (ID) · `/en` — English
- `/showcase` — galeri komponen Liquid Glass UI Kit
- `/admin` — admin panel (Fase 4)

## Skrip

| Skrip           | Fungsi                                   |
| --------------- | ---------------------------------------- |
| `npm run dev`   | dev server                               |
| `npm run build` | production build                         |
| `npm run start` | jalankan hasil build                     |
| `npm run lint`  | ESLint                                   |
| `npm run typecheck` | `tsc --noEmit`                       |
| `npm run test`  | Vitest (unit)                            |
| `npm run test:e2e` | Playwright (e2e)                      |
| `npm run db:types` | generate tipe TS dari Supabase        |

## Struktur

```
/app ([locale] publik · admin · api)  /components/glass  /components/motion
/components/site  /components/admin   /lib/supabase  /lib/motion  /hooks
/messages (i18n)  /supabase/migrations  /tests  /public
```

Keputusan teknis: lihat `DECISIONS.md`.

## Status Fase

- [x] Fase 1 — Setup, design tokens, komponen `Glass*`, showcase
- [x] Fase 2 — Supabase: skema, RLS, storage, realtime, seed
- [x] Fase 3 — Website publik semua section + intro + animasi
- [x] Fase 4 — Admin: auth 2-lapis, dashboard realtime + grafik, CRUD generik 12 tabel, media library, inbox pesan, moderasi guestbook, pengaturan + theme editor, audit log, backup JSON/CSV
- [x] Fase 5 — PWA (manifest, ikon, SW, offline, install prompt), push VAPID + DND, command palette Cmd+K, theme teraplikasi, SEO (sitemap/robots/OG), i18n penuh, easter egg Konami
- [x] Fase 6 — Testing (15 unit + 5 e2e), CI 3-jobs, docs, deploy Vercel produksi

## Live

🌐 **https://protofolio-saputra.vercel.app** · Admin: `/admin`

## Admin pertama (sekali saja)

1. Buka Supabase Dashboard → Authentication → Add user → Create new user
   (isi email + password, centang Auto Confirm User).
2. SQL Editor → jalankan (ganti email + pilih role `owner`):
   ```sql
   insert into public.admin_users (user_id, email, role)
   select id, email, 'owner' from auth.users where email = 'kamu@email.com';
   ```
3. Buka `/admin` → login dengan email+password tersebut.

## Environment variables

| Nama | Wajib | Keterangan |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Ya | URL proyek Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Ya | Anon key Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | Ya | Service role (server saja: view counter, push, unsubscribe) |
| `SUPABASE_PROJECT_ID` | Tidak | Untuk `npm run db:types` |
| `NEXT_PUBLIC_SITE_URL` | Ya | URL produksi (canonical, OG, sitemap) |
| `NEXT_PUBLIC_VAPID_PUBLIC_KEY` / `VAPID_PRIVATE_KEY` / `VAPID_SUBJECT` | Push | Hasil `web-push generate-vapid-keys` |
| `RESEND_API_KEY` / `RESEND_FROM` / `ADMIN_NOTIFY_EMAIL` | Tidak | Email notifikasi pesan masuk |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` / `TURNSTILE_SECRET_KEY` | Tidak | Captcha form kontak (disarankan produksi) |

## Deploy ke Vercel

1. Import repo GitHub → framework Next.js (otomatis).
2. Isi semua env **wajib** di atas (production + preview).
3. Deploy → catat URL produksi → set `NEXT_PUBLIC_SITE_URL` → redeploy.
4. Supabase Dashboard → Authentication → URL Configuration:
   Site URL + Redirect URLs diisi URL produksi (untuk magic link admin).
5. (Opsional) Tambah domain sendiri di Vercel → update `NEXT_PUBLIC_SITE_URL`
   + redirect URLs Supabase.

CI (`.github/workflows/ci.yml`) otomatis jalan tiap push/PR: typecheck →
lint → unit test → build → e2e smoke (Playwright + Chromium).
