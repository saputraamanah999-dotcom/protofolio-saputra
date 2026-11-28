-- ─── Fase 2 / Migrasi 3: blog, galeri, media library ──────────────────

create table if not exists public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title_id text not null,
  title_en text not null,
  excerpt_id text not null default '',
  excerpt_en text not null default '',
  content_id text not null default '',
  content_en text not null default '',
  cover_url text,
  tags text[] not null default '{}',
  reading_minutes int not null default 3,
  views int not null default 0,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  is_published boolean not null default false,
  sort_order int not null default 0,
  deleted_at timestamptz
);
create index if not exists idx_blog_posts_slug on public.blog_posts (slug);
create index if not exists idx_blog_posts_tags on public.blog_posts using gin (tags);
drop trigger if exists trg_blog_posts_updated on public.blog_posts;
create trigger trg_blog_posts_updated before update on public.blog_posts
  for each row execute function public.handle_updated_at();

create table if not exists public.gallery (
  id uuid primary key default gen_random_uuid(),
  title_id text not null default '',
  title_en text not null default '',
  image_url text not null,
  thumbnail_url text,
  alt_id text not null default '',
  alt_en text not null default '',
  blurhash text,
  width int,
  height int,
  folder text not null default 'general',
  tags text[] not null default '{}',
  taken_at date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  is_published boolean not null default true,
  sort_order int not null default 0,
  deleted_at timestamptz
);
create index if not exists idx_gallery_folder on public.gallery (folder);
drop trigger if exists trg_gallery_updated on public.gallery;
create trigger trg_gallery_updated before update on public.gallery
  for each row execute function public.handle_updated_at();

create table if not exists public.media_library (
  id uuid primary key default gen_random_uuid(),
  file_name text not null,
  file_url text not null,
  thumbnail_url text,
  mime_type text not null,
  size_bytes bigint not null default 0,
  width int,
  height int,
  blurhash text,
  alt_text text not null default '',
  folder text not null default 'uploads',
  tags text[] not null default '{}',
  uploaded_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  is_published boolean not null default true,
  sort_order int not null default 0,
  deleted_at timestamptz
);
create index if not exists idx_media_folder on public.media_library (folder);
drop trigger if exists trg_media_library_updated on public.media_library;
create trigger trg_media_library_updated before update on public.media_library
  for each row execute function public.handle_updated_at();
