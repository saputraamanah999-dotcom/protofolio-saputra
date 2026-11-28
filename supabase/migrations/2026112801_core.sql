-- ─── Fase 2 / Migrasi 1: helpers + tabel inti ─────────────────────────
-- profiles, site_settings, theme_settings, admin_users

-- Auto updated_at
create or replace function public.handle_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Apakah user login adalah admin? (SECURITY DEFINER agar bisa dibaca policy RLS)
create or replace function public.is_admin()
returns boolean language sql security definer set search_path = public stable as $$
  select exists (select 1 from public.admin_users where user_id = auth.uid());
$$;

create table if not exists public.admin_users (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users (id) on delete cascade,
  email text not null,
  role text not null default 'editor' check (role in ('owner', 'editor')),
  last_login_at timestamptz,
  last_login_ip text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
drop trigger if exists trg_admin_users_updated on public.admin_users;
create trigger trg_admin_users_updated before update on public.admin_users
  for each row execute function public.handle_updated_at();

-- Apakah user login adalah admin? (SECURITY DEFINER agar bisa dibaca policy RLS)
-- Dibuat SETELAH admin_users karena body SQL divalidasi saat CREATE.
create or replace function public.is_admin()
returns boolean language sql security definer set search_path = public stable as $$
  select exists (select 1 from public.admin_users where user_id = auth.uid());
$$;

-- Profil pemilik (satu baris aktif, slug unik)
create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique default 'eddi-saputra',
  full_name text not null default 'I Komang Edi Saputra',
  headline_id text not null default 'Full-Stack Developer & Creative Developer',
  headline_en text not null default 'Full-Stack Developer & Creative Developer',
  tagline_id text not null default '',
  tagline_en text not null default '',
  bio_id text not null default '',
  bio_en text not null default '',
  location_id text not null default 'Denpasar, Bali',
  location_en text not null default 'Denpasar, Bali',
  avatar_url text,
  hero_image_url text,
  resume_url text,
  resume_downloads int not null default 0,
  available_for_work boolean not null default true,
  email text,
  phone text,
  birth_year int,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  is_published boolean not null default true,
  sort_order int not null default 0,
  deleted_at timestamptz
);
drop trigger if exists trg_profiles_updated on public.profiles;
create trigger trg_profiles_updated before update on public.profiles
  for each row execute function public.handle_updated_at();

-- Pengaturan situs (satu baris, id tetap 'main')
create table if not exists public.site_settings (
  id text primary key default 'main',
  site_title_id text not null default 'I Komang Edi Saputra — Full-Stack Developer',
  site_title_en text not null default 'I Komang Edi Saputra — Full-Stack Developer',
  site_description_id text not null default '',
  site_description_en text not null default '',
  default_locale text not null default 'id',
  og_image_url text,
  favicon_url text,
  feature_intro boolean not null default true,
  feature_cursor boolean not null default true,
  feature_guestbook boolean not null default true,
  feature_blog boolean not null default true,
  feature_gallery boolean not null default true,
  maintenance_mode boolean not null default false,
  maintenance_message_id text not null default 'Sedang perawatan sebentar. Kembali lagi ya!',
  maintenance_message_en text not null default 'Brief maintenance. Back shortly!',
  whatsapp_number text,
  analytics_enabled boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
drop trigger if exists trg_site_settings_updated on public.site_settings;
create trigger trg_site_settings_updated before update on public.site_settings
  for each row execute function public.handle_updated_at();

-- Theme editor (satu baris, id tetap 'main')
create table if not exists public.theme_settings (
  id text primary key default 'main',
  accent_1 text not null default '#4f46e5',
  accent_2 text not null default '#7c3aed',
  accent_3 text not null default '#14b8a6',
  accent_4 text not null default '#fb7185',
  glass_blur int not null default 24,
  glass_opacity numeric not null default 0.22,
  glass_saturate int not null default 180,
  default_mode text not null default 'system' check (default_mode in ('light', 'dark', 'system')),
  reduce_transparency boolean not null default false,
  custom_css text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
drop trigger if exists trg_theme_settings_updated on public.theme_settings;
create trigger trg_theme_settings_updated before update on public.theme_settings
  for each row execute function public.handle_updated_at();
