import type { Database } from "@/lib/supabase/database.types";

export type TableName = keyof Database["public"]["Tables"];

export type FieldType =
  | "text" | "textarea" | "markdown" | "number" | "toggle"
  | "select" | "image" | "url" | "date" | "tags" | "string-list" | "color" | "year";

export interface FieldConfig {
  name: string;
  label: string;
  type: FieldType;
  bilingual?: boolean;
  required?: boolean;
  placeholder?: string;
  hint?: string;
  options?: { value: string; label: string }[];
  /** Ambil options dari tabel lain (id → name_id). */
  dynamicOptions?: TableName;
  folder?: string;
  rows?: number;
  min?: number;
  max?: number;
}

export interface ColumnConfig {
  field: string;
  label: string;
  kind: "text" | "badge" | "image" | "date" | "number";
  bilingual?: boolean;
}

export interface ResourceConfig {
  table: TableName;
  title: string;
  singular: string;
  columns: ColumnConfig[];
  fields: FieldConfig[];
  searchFields: string[];
  sortable: boolean;
  hasPublish: boolean;
  hasSort?: boolean;
}

export const RESOURCES: Record<string, ResourceConfig> = {
  profiles: {
    table: "profiles", title: "Profil", singular: "Profil",
    columns: [
      { field: "full_name", label: "Nama", kind: "text" },
      { field: "headline", label: "Headline", kind: "text", bilingual: true },
      { field: "available_for_work", label: "Tersedia", kind: "badge" },
    ],
    fields: [
      { name: "full_name", label: "Nama lengkap", type: "text", required: true },
      { name: "headline", label: "Headline", type: "text", bilingual: true, required: true },
      { name: "tagline", label: "Tagline", type: "textarea", bilingual: true, rows: 2 },
      { name: "bio", label: "Bio", type: "textarea", bilingual: true, rows: 5 },
      { name: "location", label: "Lokasi", type: "text", bilingual: true },
      { name: "email", label: "Email", type: "text", placeholder: "halo@example.com" },
      { name: "phone", label: "Telepon/WA", type: "text" },
      { name: "avatar_url", label: "Foto avatar", type: "image", folder: "profile" },
      { name: "hero_image_url", label: "Foto hero", type: "image", folder: "profile" },
      { name: "resume_url", label: "File CV (PDF)", type: "url", hint: "URL file di Storage private/public" },
      { name: "available_for_work", label: "Tersedia untuk proyek", type: "toggle" },
    ],
    searchFields: ["full_name"], sortable: false, hasPublish: false,
  },
  projects: {
    table: "projects", title: "Proyek", singular: "Proyek",
    columns: [
      { field: "cover_url", label: "", kind: "image" },
      { field: "title", label: "Judul", kind: "text", bilingual: true },
      { field: "category", label: "Kategori", kind: "badge" },
      { field: "year", label: "Tahun", kind: "number" },
      { field: "views", label: "Views", kind: "number" },
    ],
    fields: [
      { name: "title", label: "Judul", type: "text", bilingual: true, required: true },
      { name: "slug", label: "Slug URL", type: "text", required: true, hint: "huruf-kecil-tanpa-spasi" },
      { name: "summary", label: "Ringkasan", type: "textarea", bilingual: true, rows: 2 },
      { name: "description", label: "Deskripsi", type: "textarea", bilingual: true, rows: 4 },
      { name: "problem", label: "Masalah", type: "textarea", bilingual: true, rows: 3 },
      { name: "process", label: "Proses", type: "textarea", bilingual: true, rows: 3 },
      { name: "result", label: "Hasil", type: "textarea", bilingual: true, rows: 3 },
      { name: "category", label: "Kategori", type: "select", required: true, options: [
        { value: "web", label: "Web App" }, { value: "mobile", label: "Mobile" },
        { value: "desain", label: "Desain" }, { value: "lainnya", label: "Lainnya" },
      ]},
      { name: "tech_stack", label: "Tech stack", type: "tags" },
      { name: "cover_url", label: "Cover", type: "image", folder: "projects" },
      { name: "video_url", label: "URL video preview", type: "url" },
      { name: "live_url", label: "URL live", type: "url" },
      { name: "github_url", label: "URL GitHub", type: "url" },
      { name: "client_name", label: "Klien", type: "text" },
      { name: "year", label: "Tahun", type: "year" },
      { name: "featured", label: "Featured", type: "toggle" },
      { name: "is_private", label: "Privat (khusus klien)", type: "toggle" },
      { name: "private_token", label: "Token privat", type: "text", hint: "Untuk link /p/[token]" },
    ],
    searchFields: ["title_id", "title_en", "slug"], sortable: true, hasPublish: true,
  },
  skills: {
    table: "skills", title: "Skills", singular: "Skill",
    columns: [
      { field: "name", label: "Nama", kind: "text" },
      { field: "level", label: "Level", kind: "number" },
      { field: "years_experience", label: "Tahun", kind: "number" },
    ],
    fields: [
      { name: "name", label: "Nama", type: "text", required: true },
      { name: "category_id", label: "Kategori", type: "select", dynamicOptions: "skill_categories" },
      { name: "level", label: "Level (0–100)", type: "number", min: 0, max: 100, required: true },
      { name: "icon", label: "Ikon (nama lucide)", type: "text", placeholder: "atom" },
      { name: "color", label: "Warna", type: "color" },
      { name: "years_experience", label: "Tahun pengalaman", type: "number", min: 0, max: 50 },
    ],
    searchFields: ["name"], sortable: true, hasPublish: true,
  },
  skill_categories: {
    table: "skill_categories", title: "Kategori Skill", singular: "Kategori",
    columns: [{ field: "name", label: "Nama", kind: "text", bilingual: true }],
    fields: [
      { name: "name", label: "Nama", type: "text", bilingual: true, required: true },
      { name: "icon", label: "Ikon", type: "text" },
    ],
    searchFields: ["name_id", "name_en"], sortable: true, hasPublish: true,
  },
  experiences: {
    table: "experiences", title: "Pengalaman", singular: "Pengalaman",
    columns: [
      { field: "role", label: "Posisi", kind: "text", bilingual: true },
      { field: "company", label: "Perusahaan", kind: "text" },
      { field: "start_date", label: "Mulai", kind: "date" },
    ],
    fields: [
      { name: "role", label: "Posisi", type: "text", bilingual: true, required: true },
      { name: "company", label: "Perusahaan", type: "text", required: true },
      { name: "description", label: "Deskripsi", type: "textarea", bilingual: true, rows: 4 },
      { name: "location", label: "Lokasi", type: "text", bilingual: true },
      { name: "start_date", label: "Tanggal mulai", type: "date" },
      { name: "end_date", label: "Tanggal selesai", type: "date" },
      { name: "is_current", label: "Masih berjalan", type: "toggle" },
      { name: "company_url", label: "URL perusahaan", type: "url" },
      { name: "logo_url", label: "Logo", type: "image", folder: "logos" },
    ],
    searchFields: ["company", "role_id", "role_en"], sortable: true, hasPublish: true,
  },
  education: {
    table: "education", title: "Pendidikan", singular: "Pendidikan",
    columns: [
      { field: "school", label: "Sekolah", kind: "text" },
      { field: "degree", label: "Gelar", kind: "text", bilingual: true },
    ],
    fields: [
      { name: "school", label: "Sekolah/universitas", type: "text", required: true },
      { name: "degree", label: "Gelar", type: "text", bilingual: true },
      { name: "field", label: "Bidang", type: "text", bilingual: true },
      { name: "start_year", label: "Tahun mulai", type: "year" },
      { name: "end_year", label: "Tahun selesai", type: "year" },
      { name: "description", label: "Deskripsi", type: "textarea", bilingual: true, rows: 3 },
    ],
    searchFields: ["school"], sortable: true, hasPublish: true,
  },
  certificates: {
    table: "certificates", title: "Sertifikat", singular: "Sertifikat",
    columns: [
      { field: "title", label: "Judul", kind: "text", bilingual: true },
      { field: "issuer", label: "Penerbit", kind: "text" },
    ],
    fields: [
      { name: "title", label: "Judul", type: "text", bilingual: true, required: true },
      { name: "issuer", label: "Penerbit", type: "text", required: true },
      { name: "issue_date", label: "Tanggal terbit", type: "date" },
      { name: "expiry_date", label: "Kedaluwarsa", type: "date" },
      { name: "credential_id", label: "ID kredensial", type: "text" },
      { name: "credential_url", label: "URL kredensial", type: "url" },
      { name: "image_url", label: "Gambar", type: "image", folder: "certificates" },
    ],
    searchFields: ["title_id", "title_en", "issuer"], sortable: true, hasPublish: true,
  },
  services: {
    table: "services", title: "Layanan", singular: "Layanan",
    columns: [{ field: "title", label: "Judul", kind: "text", bilingual: true }],
    fields: [
      { name: "title", label: "Judul", type: "text", bilingual: true, required: true },
      { name: "description", label: "Deskripsi", type: "textarea", bilingual: true, rows: 3 },
      { name: "icon", label: "Ikon", type: "text" },
      { name: "price_from", label: "Harga mulai (IDR)", type: "number", min: 0 },
      { name: "features", label: "Fitur (satu per baris)", type: "string-list", bilingual: true },
    ],
    searchFields: ["title_id", "title_en"], sortable: true, hasPublish: true,
  },
  testimonials: {
    table: "testimonials", title: "Testimoni", singular: "Testimoni",
    columns: [
      { field: "name", label: "Nama", kind: "text" },
      { field: "company", label: "Perusahaan", kind: "text" },
    ],
    fields: [
      { name: "name", label: "Nama", type: "text", required: true },
      { name: "role", label: "Jabatan", type: "text", bilingual: true },
      { name: "company", label: "Perusahaan", type: "text" },
      { name: "message", label: "Pesan", type: "textarea", bilingual: true, rows: 4, required: true },
      { name: "rating", label: "Rating (1–5)", type: "number", min: 1, max: 5 },
      { name: "avatar_url", label: "Avatar", type: "image", folder: "avatars" },
    ],
    searchFields: ["name", "company"], sortable: true, hasPublish: true,
  },
  blog_posts: {
    table: "blog_posts", title: "Blog", singular: "Tulisan",
    columns: [
      { field: "title", label: "Judul", kind: "text", bilingual: true },
      { field: "views", label: "Views", kind: "number" },
    ],
    fields: [
      { name: "title", label: "Judul", type: "text", bilingual: true, required: true },
      { name: "slug", label: "Slug URL", type: "text", required: true },
      { name: "excerpt", label: "Ringkasan", type: "textarea", bilingual: true, rows: 2 },
      { name: "content", label: "Konten (Markdown)", type: "markdown", bilingual: true },
      { name: "cover_url", label: "Cover", type: "image", folder: "blog" },
      { name: "tags", label: "Tag", type: "tags" },
      { name: "reading_minutes", label: "Menit baca", type: "number", min: 1, max: 120 },
      { name: "published_at", label: "Jadwal publish", type: "date" },
    ],
    searchFields: ["title_id", "title_en", "slug"], sortable: false, hasPublish: true,
  },
  gallery: {
    table: "gallery", title: "Galeri", singular: "Foto",
    columns: [
      { field: "image_url", label: "", kind: "image" },
      { field: "title", label: "Judul", kind: "text", bilingual: true },
      { field: "folder", label: "Folder", kind: "badge" },
    ],
    fields: [
      { name: "image_url", label: "Gambar", type: "image", folder: "gallery", required: true },
      { name: "title", label: "Judul", type: "text", bilingual: true },
      { name: "alt", label: "Alt text", type: "text", bilingual: true },
      { name: "folder", label: "Folder", type: "text", placeholder: "general" },
      { name: "tags", label: "Tag", type: "tags" },
    ],
    searchFields: ["title_id", "title_en"], sortable: true, hasPublish: true,
  },
  social_links: {
    table: "social_links", title: "Sosial Media", singular: "Tautan",
    columns: [
      { field: "label", label: "Label", kind: "text" },
      { field: "platform", label: "Platform", kind: "badge" },
    ],
    fields: [
      { name: "platform", label: "Platform", type: "select", required: true, options: [
        { value: "github", label: "GitHub" }, { value: "linkedin", label: "LinkedIn" },
        { value: "instagram", label: "Instagram" }, { value: "twitter", label: "X/Twitter" },
        { value: "youtube", label: "YouTube" }, { value: "whatsapp", label: "WhatsApp" },
        { value: "email", label: "Email" }, { value: "website", label: "Website" },
      ]},
      { name: "label", label: "Label", type: "text", required: true },
      { name: "url", label: "URL", type: "url", required: true },
      { name: "icon", label: "Ikon", type: "text" },
    ],
    searchFields: ["label", "platform"], sortable: true, hasPublish: true,
  },
};

export const RESOURCE_KEYS = Object.keys(RESOURCES);
