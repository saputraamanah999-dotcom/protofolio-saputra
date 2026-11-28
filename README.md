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
- [ ] Fase 6 — Testing, CI, docs, deploy Vercel

## Admin pertama (sekali saja)

1. Buka Supabase Dashboard → Authentication → Add user → Create new user
   (isi email + password, centang Auto Confirm User).
2. SQL Editor → jalankan (ganti email + pilih role `owner`):
   ```sql
   insert into public.admin_users (user_id, email, role)
   select id, email, 'owner' from auth.users where email = 'kamu@email.com';
   ```
3. Buka `/admin` → login dengan email+password tersebut.
