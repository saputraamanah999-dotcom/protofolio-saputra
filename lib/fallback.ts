import type { Tables } from "@/lib/supabase/database.types";

/**
 * Konten fallback — dipakai hanya bila database tak terjangkau
 * (build offline / DB down). Cermin dari seed migrasi 8.
 */
const now = new Date().toISOString();
const base = {
  created_at: now, updated_at: now,
  is_published: true, sort_order: 0, deleted_at: null,
};

type Profile = Tables<"profiles">;
type Project = Tables<"projects">;
type Skill = Tables<"skills">;
type SkillCategory = Tables<"skill_categories">;
type Service = Tables<"services">;
type BlogPost = Tables<"blog_posts">;
type SocialLink = Tables<"social_links">;
type SiteSettings = Tables<"site_settings">;
type ThemeSettings = Tables<"theme_settings">;

const skill_categories: SkillCategory[] = [
  { ...base, id: "fb-cat-fe", name_id: "Frontend", name_en: "Frontend", icon: "monitor", sort_order: 1 },
  { ...base, id: "fb-cat-be", name_id: "Backend & Data", name_en: "Backend & Data", icon: "server", sort_order: 2 },
  { ...base, id: "fb-cat-md", name_id: "Mobile & Desain", name_en: "Mobile & Design", icon: "smartphone", sort_order: 3 },
  { ...base, id: "fb-cat-do", name_id: "DevOps & Tools", name_en: "DevOps & Tools", icon: "wrench", sort_order: 4 },
];

const skills: Skill[] = [
  { ...base, id: "fb-s1", category_id: "fb-cat-fe", name: "Next.js & React", level: 92, icon: "atom", color: "#61dafb", years_experience: 3, sort_order: 1 },
  { ...base, id: "fb-s2", category_id: "fb-cat-fe", name: "TypeScript", level: 90, icon: "file-code", color: "#3178c6", years_experience: 3, sort_order: 2 },
  { ...base, id: "fb-s3", category_id: "fb-cat-fe", name: "Tailwind CSS", level: 88, icon: "palette", color: "#38bdf8", years_experience: 3, sort_order: 3 },
  { ...base, id: "fb-s4", category_id: "fb-cat-fe", name: "Framer Motion / GSAP", level: 82, icon: "sparkles", color: "#a78bfa", years_experience: 2, sort_order: 4 },
  { ...base, id: "fb-s5", category_id: "fb-cat-be", name: "Supabase & Postgres", level: 88, icon: "database", color: "#3ecf8e", years_experience: 2.5, sort_order: 1 },
  { ...base, id: "fb-s6", category_id: "fb-cat-be", name: "Node.js", level: 85, icon: "hexagon", color: "#8cc84b", years_experience: 3, sort_order: 2 },
  { ...base, id: "fb-s7", category_id: "fb-cat-be", name: "REST & Realtime API", level: 84, icon: "plug", color: "#fb923c", years_experience: 3, sort_order: 3 },
  { ...base, id: "fb-s8", category_id: "fb-cat-md", name: "React Native", level: 72, icon: "smartphone", color: "#61dafb", years_experience: 1.5, sort_order: 1 },
  { ...base, id: "fb-s9", category_id: "fb-cat-md", name: "Figma & Prototyping", level: 80, icon: "figma", color: "#f24e1e", years_experience: 3, sort_order: 2 },
  { ...base, id: "fb-s10", category_id: "fb-cat-do", name: "Vercel & CI/CD", level: 84, icon: "triangle", color: "#ffffff", years_experience: 2.5, sort_order: 1 },
  { ...base, id: "fb-s11", category_id: "fb-cat-do", name: "Git & GitHub", level: 90, icon: "git-branch", color: "#f05032", years_experience: 4, sort_order: 2 },
  { ...base, id: "fb-s12", category_id: "fb-cat-do", name: "Docker", level: 68, icon: "container", color: "#2496ed", years_experience: 1.5, sort_order: 3 },
];

const projects: Project[] = [
  {
    ...base, id: "fb-p1", slug: "sistem-kasir-warung-bali",
    title_id: "Sistem Kasir Warung Bali", title_en: "Warung POS System Bali",
    summary_id: "Aplikasi kasir berbasis web untuk warung makan: cepat di HP kentang, bisa offline, struk via WhatsApp.",
    summary_en: "A web-based POS for local food stalls: fast on low-end phones, works offline, receipts via WhatsApp.",
    description_id: "Warung makan di Bali butuh kasir yang murah dan gampang dipakai staf yang tidak terbiasa dengan komputer.",
    description_en: "Food stalls in Bali need a POS that is cheap and usable by staff unfamiliar with computers.",
    problem_id: "Kasir manual sering selisih; aplikasi kasir yang ada berat dan berbayar per bulan.", problem_en: "",
    process_id: "PWA + local-first, UI tombol besar, training 30 menit untuk staf.", process_en: "",
    result_id: "Selisih kas turun, rekap harian otomatis, pantau omzet realtime.", result_en: "",
    cover_url: null, video_url: null, live_url: null, github_url: null,
    tech_stack: ["Next.js", "TypeScript", "Supabase", "PWA"],
    category: "web", client_name: null, year: 2025, featured: true,
    is_private: false, private_token: null, views: 0, clicks: 0, published_at: now, sort_order: 1,
  },
  {
    ...base, id: "fb-p2", slug: "booking-villa-canggu",
    title_id: "Website Booking Villa Canggu", title_en: "Canggu Villa Booking Website",
    summary_id: "Website villa dengan kalender ketersediaan realtime, galeri foto, dan pemesanan langsung tanpa komisi OTA.",
    summary_en: "A villa website with realtime availability calendar, photo gallery, and commission-free direct booking.",
    description_id: "Pemilik villa membayar komisi 15–20% ke OTA untuk setiap booking.",
    description_en: "The villa owner paid 15–20% OTA commission on every booking.",
    problem_id: "Ketergantungan OTA menggerus margin.", problem_en: "",
    process_id: "Redesain mobile-first, sinkronisasi kalender iCal, booking 3 langkah.", process_en: "",
    result_id: "35% booking beralih ke direct dalam 3 bulan; PageSpeed 95+ mobile.", result_en: "",
    cover_url: null, video_url: null, live_url: null, github_url: null,
    tech_stack: ["Next.js", "Supabase", "Tailwind CSS", "Resend"],
    category: "web", client_name: null, year: 2025, featured: true,
    is_private: false, private_token: null, views: 0, clicks: 0, published_at: now, sort_order: 2,
  },
  {
    ...base, id: "fb-p3", slug: "portofolio-liquid-glass",
    title_id: "Portofolio Liquid Glass Ini", title_en: "This Liquid Glass Portfolio",
    summary_id: "Website portofolio ini sendiri: Glassmorphism 2.0, dashboard admin realtime, PWA, dan dua bahasa.",
    summary_en: "This very portfolio site: Glassmorphism 2.0, realtime admin dashboard, PWA, and two languages.",
    description_id: "Situs ini dirancang sebagai bukti kemampuan: setiap piksel dan interaksi dibuat dengan sengaja.",
    description_en: "This site is built as proof of craft: every pixel and interaction is deliberate.",
    problem_id: "Menonjol tanpa mengorbankan performa dan aksesibilitas.", problem_en: "",
    process_id: "Design system kaca dari nol, degradasi cerdas untuk HP low-end.", process_en: "",
    result_id: "Lighthouse 95+, satu codebase website + admin + API.", result_en: "",
    cover_url: null, video_url: null, live_url: null, github_url: "https://github.com/saputraamanah999-dotcom/protofolio-saputra",
    tech_stack: ["Next.js 15", "React 19", "Supabase", "Framer Motion"],
    category: "desain", client_name: null, year: 2026, featured: true,
    is_private: false, private_token: null, views: 0, clicks: 0, published_at: now, sort_order: 3,
  },
];

const services: Service[] = [
  {
    ...base, id: "fb-sv1", title_id: "Website Company Profile", title_en: "Company Profile Website",
    description_id: "Website company profile yang cepat, elegan, dan mudah ditemukan di Google.",
    description_en: "A fast, elegant company profile website that ranks on Google.",
    icon: "globe", price_from: 2500000, price_currency: "IDR",
    features_id: ["Desain custom Liquid Glass", "SEO dasar + Google Maps", "Form kontak WhatsApp", "Gratis revisi 2x"],
    features_en: ["Custom Liquid Glass design", "Basic SEO + Google Maps", "WhatsApp contact form", "2 free revisions"],
    sort_order: 1,
  },
  {
    ...base, id: "fb-sv2", title_id: "Aplikasi Web & Dashboard", title_en: "Web Apps & Dashboards",
    description_id: "Aplikasi web fullstack: dashboard admin, sistem kasir, booking, integrasi pembayaran.",
    description_en: "Full-stack web apps: admin dashboards, POS systems, booking, payment integrations.",
    icon: "layout-dashboard", price_from: 8000000, price_currency: "IDR",
    features_id: ["Auth + role admin", "Realtime database", "Upload & laporan", "Training + dokumentasi"],
    features_en: ["Auth + admin roles", "Realtime database", "Uploads & reports", "Training + docs"],
    sort_order: 2,
  },
  {
    ...base, id: "fb-sv3", title_id: "Toko Online", title_en: "Online Store",
    description_id: "Katalog + checkout yang mulus, terhubung ke pembayaran dan WhatsApp.",
    description_en: "Smooth catalog + checkout connected to payments and WhatsApp.",
    icon: "shopping-bag", price_from: 6000000, price_currency: "IDR",
    features_id: ["Katalog + keranjang", "Checkout + QRIS", "Notifikasi pesanan", "Panel kelola produk"],
    features_en: ["Catalog + cart", "Checkout + QRIS", "Order notifications", "Product panel"],
    sort_order: 3,
  },
];

const blog_posts: BlogPost[] = [
  {
    ...base, id: "fb-b1", slug: "kenapa-website-ini-dibangun-dari-nol",
    title_id: "Kenapa Website Ini Dibangun dari Nol (Bukan Template)",
    title_en: "Why This Site Was Built From Scratch (Not a Template)",
    excerpt_id: "Template itu cepat, tapi portofolio seharusnya jadi bukti — bukan janji.",
    excerpt_en: "Templates are fast, but a portfolio should be proof — not promises.",
    content_id: "# Kenapa Website Ini Dibangun dari Nol\n\nKonten penuh tersimpan di database.",
    content_en: "# Why This Site Was Built From Scratch\n\nFull content lives in the database.",
    cover_url: null, tags: ["portofolio", "web-dev", "desain"],
    reading_minutes: 3, views: 0, published_at: now, sort_order: 0,
  },
];

const social_links: SocialLink[] = [
  { ...base, id: "fb-so1", platform: "github", label: "GitHub", url: "https://github.com/saputraamanah999-dotcom", icon: "github", sort_order: 1 },
];

const profiles: Profile[] = [
  {
    ...base, id: "fb-profile", slug: "eddi-saputra", full_name: "I Komang Edi Saputra",
    headline_id: "Full-Stack Developer & Creative Developer",
    headline_en: "Full-Stack Developer & Creative Developer",
    tagline_id: "Saya membangun aplikasi web yang cepat, cantik, dan bermakna — dari Denpasar, Bali untuk dunia.",
    tagline_en: "I build fast, beautiful, meaningful web apps — from Denpasar, Bali to the world.",
    bio_id: "Halo! Saya Saputra, developer full-stack yang tinggal di Denpasar, Bali. Saya suka mengubah ide yang abstrak menjadi aplikasi web yang rapi, cepat, dan enak dipakai — dari database sampai pixel terakhir di layar.",
    bio_en: "Hi! I'm Saputra, a full-stack developer based in Denpasar, Bali. I turn abstract ideas into web apps that are clean, fast, and delightful — from the database to the last pixel on screen.",
    location_id: "Denpasar, Bali", location_en: "Denpasar, Bali",
    avatar_url: null, hero_image_url: null, resume_url: null, resume_downloads: 0,
    available_for_work: true, email: "halo@example.com", phone: null, birth_year: null,
  },
];

const site_settings: SiteSettings = {
  id: "main",
  site_title_id: "I Komang Edi Saputra — Full-Stack Developer",
  site_title_en: "I Komang Edi Saputra — Full-Stack Developer",
  site_description_id: "Portofolio I Komang Edi Saputra — Full-Stack & Creative Developer dari Bali.",
  site_description_en: "Portfolio of I Komang Edi Saputra — Full-Stack & Creative Developer from Bali.",
  default_locale: "id", og_image_url: null, favicon_url: null,
  feature_intro: true, feature_cursor: true, feature_guestbook: true,
  feature_blog: true, feature_gallery: true,
  maintenance_mode: false,
  maintenance_message_id: "Sedang perawatan sebentar. Kembali lagi ya!",
  maintenance_message_en: "Brief maintenance. Back shortly!",
  whatsapp_number: null, analytics_enabled: true,
  created_at: now, updated_at: now,
};

const theme_settings: ThemeSettings = {
  id: "main",
  accent_1: "#4f46e5", accent_2: "#7c3aed", accent_3: "#14b8a6", accent_4: "#fb7185",
  glass_blur: 24, glass_opacity: 0.6, glass_saturate: 180,
  default_mode: "system", reduce_transparency: false, custom_css: null,
  created_at: now, updated_at: now,
};

export const fallbackContent = {
  profiles, projects, skills, skill_categories, services,
  blog_posts, social_links, site_settings, theme_settings,
};
