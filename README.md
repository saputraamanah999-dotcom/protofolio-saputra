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
- [ ] Fase 2 — Supabase: skema, RLS, storage, realtime, seed
- [ ] Fase 3 — Website publik semua section + intro + animasi
- [ ] Fase 4 — Admin: auth, dashboard realtime, CRUD, media, notifikasi
- [ ] Fase 5 — PWA, push, i18n konten, SEO, command palette, easter egg
- [ ] Fase 6 — Optimasi, testing, dokumentasi, deploy Vercel
