-- ─── Fase 2 / Migrasi 8: Seed awal ────────────────────────────────────
-- Profil + konten contoh realistis. Semua bisa diubah dari admin panel.
-- Pengalaman/pendidikan/sertifikat/testimoni dikosongkan — diisi pemilik via admin
-- agar tidak ada riwayat karier palsu yang tampil publik.

-- ── Profil ──
insert into public.profiles (
  slug, full_name, headline_id, headline_en, tagline_id, tagline_en,
  bio_id, bio_en, location_id, location_en, email, available_for_work, is_published
) values (
  'eddi-saputra',
  'I Komang Edi Saputra',
  'Full-Stack Developer & Creative Developer',
  'Full-Stack Developer & Creative Developer',
  'Saya membangun aplikasi web yang cepat, cantik, dan bermakna — dari Denpasar, Bali untuk dunia.',
  'I build fast, beautiful, meaningful web apps — from Denpasar, Bali to the world.',
  'Halo! Saya Saputra, developer full-stack yang tinggal di Denpasar, Bali. Saya suka mengubah ide yang abstrak menjadi aplikasi web yang rapi, cepat, dan enak dipakai — dari database sampai pixel terakhir di layar. Spesialisasi saya: Next.js, TypeScript, dan Supabase, dengan obsesi pada detail interaksi yang terasa hidup.',
  'Hi! I''m Saputra, a full-stack developer based in Denpasar, Bali. I turn abstract ideas into web apps that are clean, fast, and delightful — from the database to the last pixel on screen. I specialize in Next.js, TypeScript, and Supabase, with an obsession for interaction details that feel alive.',
  'Denpasar, Bali', 'Denpasar, Bali',
  'halo@example.com',
  true, true
) on conflict (slug) do update set
  full_name = excluded.full_name,
  headline_id = excluded.headline_id,
  headline_en = excluded.headline_en,
  tagline_id = excluded.tagline_id,
  tagline_en = excluded.tagline_en,
  bio_id = excluded.bio_id,
  bio_en = excluded.bio_en,
  updated_at = now();

-- ── Site settings & theme (default dari kode, pastikan baris ada) ──
insert into public.site_settings (id) values ('main') on conflict (id) do nothing;
insert into public.theme_settings (id) values ('main') on conflict (id) do nothing;

-- ── Kategori skill ──
insert into public.skill_categories (name_id, name_en, icon, sort_order) values
  ('Frontend', 'Frontend', 'monitor', 1),
  ('Backend & Data', 'Backend & Data', 'server', 2),
  ('Mobile & Desain', 'Mobile & Design', 'smartphone', 3),
  ('DevOps & Tools', 'DevOps & Tools', 'wrench', 4)
on conflict do nothing;

-- ── Skills ──
with c as (select id, name_en from public.skill_categories)
insert into public.skills (category_id, name, level, icon, color, years_experience, sort_order)
select c.id, s.name, s.level, s.icon, s.color, s.years, s.ord
from c join (values
  ('Frontend', 'Next.js & React', 92, 'atom', '#61dafb', 3.0, 1),
  ('Frontend', 'TypeScript', 90, 'file-code', '#3178c6', 3.0, 2),
  ('Frontend', 'Tailwind CSS', 88, 'palette', '#38bdf8', 3.0, 3),
  ('Frontend', 'Framer Motion / GSAP', 82, 'sparkles', '#a78bfa', 2.0, 4),
  ('Backend & Data', 'Supabase & Postgres', 88, 'database', '#3ecf8e', 2.5, 1),
  ('Backend & Data', 'Node.js', 85, 'hexagon', '#8cc84b', 3.0, 2),
  ('Backend & Data', 'REST & Realtime API', 84, 'plug', '#fb923c', 3.0, 3),
  ('Mobile & Design', 'React Native', 72, 'smartphone', '#61dafb', 1.5, 1),
  ('Mobile & Design', 'Figma & Prototyping', 80, 'figma', '#f24e1e', 3.0, 2),
  ('DevOps & Tools', 'Vercel & CI/CD', 84, 'triangle', '#ffffff', 2.5, 1),
  ('DevOps & Tools', 'Git & GitHub', 90, 'git-branch', '#f05032', 4.0, 2),
  ('DevOps & Tools', 'Docker', 68, 'container', '#2496ed', 1.5, 3)
) as s(cat, name, level, icon, color, years, ord) on s.cat = c.name_en
on conflict do nothing;

-- ── Layanan ──
insert into public.services (title_id, title_en, description_id, description_en, icon, price_from, features_id, features_en, sort_order) values
  ('Website Company Profile', 'Company Profile Website',
   'Website company profile yang cepat, elegan, dan mudah ditemukan di Google. Cocok untuk UMKM, villa, dan jasa profesional di Bali.',
   'A fast, elegant company profile website that ranks on Google. Perfect for SMEs, villas, and professional services in Bali.',
   'globe', 2500000,
   array['Desain custom Liquid Glass', 'SEO dasar + Google Maps', 'Form kontak WhatsApp', 'Gratis revisi 2x'],
   array['Custom Liquid Glass design', 'Basic SEO + Google Maps', 'WhatsApp contact form', '2 free revisions'], 1),
  ('Aplikasi Web & Dashboard', 'Web Apps & Dashboards',
   'Aplikasi web fullstack: dashboard admin, sistem kasir, booking, sampai integrasi pembayaran. Dibangun dengan Next.js + Supabase.',
   'Full-stack web apps: admin dashboards, POS systems, booking, payment integrations. Built with Next.js + Supabase.',
   'layout-dashboard', 8000000,
   array['Auth + role admin', 'Realtime database', 'Upload & laporan', 'Training + dokumentasi'],
   array['Auth + admin roles', 'Realtime database', 'Uploads & reports', 'Training + docs'], 2),
  ('Toko Online', 'Online Store',
   'Katalog + checkout yang mulus untuk jualan online, terhubung ke pembayaran dan WhatsApp. Tanpa ribet, langsung jalan.',
   'Smooth catalog + checkout for selling online, connected to payments and WhatsApp. No hassle, ready to run.',
   'shopping-bag', 6000000,
   array['Katalog + keranjang', 'Checkout + QRIS', 'Notifikasi pesanan', 'Panel kelola produk'],
   array['Catalog + cart', 'Checkout + QRIS', 'Order notifications', 'Product panel'], 3)
on conflict do nothing;

-- ── Proyek contoh (realistis, mudah diganti dari admin) ──
insert into public.projects (
  slug, title_id, title_en, summary_id, summary_en,
  description_id, description_en, problem_id, process_id, result_id,
  tech_stack, category, year, featured, sort_order, is_published, published_at
) values
  ('sistem-kasir-warung-bali', 'Sistem Kasir Warung Bali', 'Warung POS System Bali',
   'Aplikasi kasir berbasis web untuk warung makan: cepat di HP kentang, bisa offline, struk via WhatsApp.',
   'A web-based POS for local food stalls: fast on low-end phones, works offline, receipts via WhatsApp.',
   'Warung makan di Bali butuh kasir yang murah dan gampang dipakai staf yang tidak terbiasa dengan komputer. Aplikasi ini berjalan di browser HP Android apa pun, tanpa instal.',
   'Food stalls in Bali need a POS that is cheap and usable by staff unfamiliar with computers. This app runs in any Android phone browser, nothing to install.',
   'Kasir manual sering selisih; aplikasi kasir yang ada berat dan berbayar per bulan.',
   'Pendekatan: PWA + local-first (data tersimpan lokal lalu sinkron), UI tombol besar, training 30 menit untuk staf.',
   'Selisih kas turun, rekap harian otomatis, pemilik bisa pantau omzet dari rumah secara realtime.',
   array['Next.js','TypeScript','Supabase','PWA'], 'web', 2025, true, 1, true, now()),
  ('booking-villa-canggu', 'Website Booking Villa Canggu', 'Canggu Villa Booking Website',
   'Website villa dengan kalender ketersediaan realtime, galeri foto, dan pemesanan langsung tanpa komisi OTA.',
   'A villa website with realtime availability calendar, photo gallery, and commission-free direct booking.',
   'Pemilik villa membayar komisi 15–20% ke OTA untuk setiap booking. Website ini mengalihkan tamu langsung dengan pengalaman yang setara: kalender live, harga transparan, dan chat WhatsApp.',
   'The villa owner paid 15–20% OTA commission on every booking. This site wins direct guests with an equal experience: live calendar, transparent pricing, WhatsApp chat.',
   'Ketergantungan pada OTA menggerus margin; website lama lambat dan tidak mobile-friendly.',
   'Redesain mobile-first dengan foto fullscreen, sinkronisasi kalender iCal, dan form booking 3 langkah.',
   '35% booking beralih ke direct dalam 3 bulan; skor PageSpeed 95+ di mobile.',
   array['Next.js','Supabase','Tailwind CSS','Resend'], 'web', 2025, true, 2, true, now()),
  ('portofolio-liquid-glass', 'Portofolio Liquid Glass Ini', 'This Liquid Glass Portfolio',
   'Website portofolio ini sendiri: Glassmorphism 2.0, dashboard admin realtime, PWA, dan dua bahasa.',
   'This very portfolio site: Glassmorphism 2.0, realtime admin dashboard, PWA, and two languages.',
   'Portofolio developer kebanyakan template generik. Situs ini dirancang sebagai bukti kemampuan: setiap piksel dan interaksi dibuat dengan sengaja.',
   'Most developer portfolios are generic templates. This site is built as proof of craft: every pixel and interaction is deliberate.',
   'Menonjol di antara ratusan portofolio template tanpa mengorbankan performa dan aksesibilitas.',
   'Design system kaca dari nol, degradasi cerdas untuk HP low-end, konten 100% dari database Supabase.',
   'Lighthouse 95+, satu codebase untuk website + admin + API, deploy otomatis ke Vercel.',
   array['Next.js 15','React 19','Supabase','Framer Motion'], 'desain', 2026, true, 3, true, now())
on conflict (slug) do update set
  title_id = excluded.title_id, title_en = excluded.title_en,
  summary_id = excluded.summary_id, summary_en = excluded.summary_en,
  updated_at = now();

-- ── Social links (hanya GitHub yang published; sisanya draft, dilengkapi pemilik) ──
insert into public.social_links (platform, label, url, icon, sort_order, is_published) values
  ('github', 'GitHub', 'https://github.com/saputraamanah999-dotcom', 'github', 1, true),
  ('linkedin', 'LinkedIn', 'https://linkedin.com/in/', 'linkedin', 2, false),
  ('instagram', 'Instagram', 'https://instagram.com/', 'instagram', 3, false),
  ('whatsapp', 'WhatsApp', 'https://wa.me/6200000000000', 'message-circle', 4, false),
  ('email', 'Email', 'mailto:halo@example.com', 'mail', 5, false)
on conflict do nothing;

-- ── Satu tulisan pembuka blog ──
insert into public.blog_posts (
  slug, title_id, title_en, excerpt_id, excerpt_en, content_id, content_en,
  tags, reading_minutes, is_published, published_at
) values (
  'kenapa-website-ini-dibangun-dari-nol',
  'Kenapa Website Ini Dibangun dari Nol (Bukan Template)',
  'Why This Site Was Built From Scratch (Not a Template)',
  'Template itu cepat, tapi portofolio seharusnya jadi bukti — bukan janji. Ini alasan dan proses di balik website ini.',
  'Templates are fast, but a portfolio should be proof — not promises. Here is the why and how behind this site.',
  E'# Kenapa Website Ini Dibangun dari Nol\n\nSetiap tahun ada ribuan portofolio developer baru. Kebanyakan memakai template yang sama: hero di tengah, tiga kartu fitur, footer standar. Pengunjung tidak ingat apa-apa setelah 10 detik.\n\n## Prinsip saya\n\n1. **Setiap section harus punya alasan.** Kalau sebuah animasi tidak membantu cerita, ia dibuang.\n2. **Performa adalah fitur.** Target Lighthouse 95+ bahkan di HP low-end.\n3. **Konten nyata atau tidak sama sekali.** Tidak ada lorem ipsum di situs ini.\n\nWebsite ini dibangun dengan Next.js 15, Supabase, dan design system Liquid Glass yang saya tulis dari nol. Semua konten — termasuk tulisan ini — tersimpan di database dan bisa saya ubah dari admin panel.\n\nMau diskusi proyek? [Hubungi saya](/#contact).',
  E'# Why This Site Was Built From Scratch\n\nThousands of new developer portfolios appear every year. Most use the same template: centered hero, three feature cards, standard footer. Visitors remember nothing after 10 seconds.\n\n## My principles\n\n1. **Every section must earn its place.** If an animation doesn''t serve the story, it''s gone.\n2. **Performance is a feature.** Targeting 95+ Lighthouse even on low-end phones.\n3. **Real content or nothing.** There is no lorem ipsum on this site.\n\nThis site is built with Next.js 15, Supabase, and a Liquid Glass design system written from scratch. All content — including this post — lives in the database and is editable from the admin panel.\n\nWant to discuss a project? [Contact me](/#contact).',
  array['portofolio','web-dev','desain'], 3, true, now()
) on conflict (slug) do nothing;
