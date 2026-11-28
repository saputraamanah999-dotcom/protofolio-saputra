-- ─── Fase 2 / Migrasi 2: konten portofolio ────────────────────────────
-- skill_categories, skills, projects, project_images, experiences,
-- education, certificates, services, testimonials, social_links

create table if not exists public.skill_categories (
  id uuid primary key default gen_random_uuid(),
  name_id text not null,
  name_en text not null,
  icon text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  is_published boolean not null default true,
  sort_order int not null default 0,
  deleted_at timestamptz
);
drop trigger if exists trg_skill_categories_updated on public.skill_categories;
create trigger trg_skill_categories_updated before update on public.skill_categories
  for each row execute function public.handle_updated_at();

create table if not exists public.skills (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.skill_categories (id) on delete set null,
  name text not null,
  level int not null default 80 check (level between 0 and 100),
  icon text,
  color text,
  years_experience numeric,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  is_published boolean not null default true,
  sort_order int not null default 0,
  deleted_at timestamptz
);
drop trigger if exists trg_skills_updated on public.skills;
create trigger trg_skills_updated before update on public.skills
  for each row execute function public.handle_updated_at();

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title_id text not null,
  title_en text not null,
  summary_id text not null default '',
  summary_en text not null default '',
  description_id text not null default '',
  description_en text not null default '',
  problem_id text not null default '',
  problem_en text not null default '',
  process_id text not null default '',
  process_en text not null default '',
  result_id text not null default '',
  result_en text not null default '',
  cover_url text,
  video_url text,
  live_url text,
  github_url text,
  tech_stack text[] not null default '{}',
  category text not null default 'web',
  client_name text,
  year int,
  featured boolean not null default false,
  is_private boolean not null default false,
  private_token text,
  views int not null default 0,
  clicks int not null default 0,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  is_published boolean not null default true,
  sort_order int not null default 0,
  deleted_at timestamptz
);
create index if not exists idx_projects_slug on public.projects (slug);
create index if not exists idx_projects_category on public.projects (category);
drop trigger if exists trg_projects_updated on public.projects;
create trigger trg_projects_updated before update on public.projects
  for each row execute function public.handle_updated_at();

create table if not exists public.project_images (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  image_url text not null,
  alt_id text not null default '',
  alt_en text not null default '',
  caption_id text not null default '',
  caption_en text not null default '',
  blurhash text,
  width int,
  height int,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  is_published boolean not null default true,
  sort_order int not null default 0,
  deleted_at timestamptz
);
create index if not exists idx_project_images_project on public.project_images (project_id);
drop trigger if exists trg_project_images_updated on public.project_images;
create trigger trg_project_images_updated before update on public.project_images
  for each row execute function public.handle_updated_at();

create table if not exists public.experiences (
  id uuid primary key default gen_random_uuid(),
  company text not null,
  role_id text not null,
  role_en text not null,
  description_id text not null default '',
  description_en text not null default '',
  location_id text not null default '',
  location_en text not null default '',
  start_date date,
  end_date date,
  is_current boolean not null default false,
  company_url text,
  logo_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  is_published boolean not null default true,
  sort_order int not null default 0,
  deleted_at timestamptz
);
drop trigger if exists trg_experiences_updated on public.experiences;
create trigger trg_experiences_updated before update on public.experiences
  for each row execute function public.handle_updated_at();

create table if not exists public.education (
  id uuid primary key default gen_random_uuid(),
  school text not null,
  degree_id text not null default '',
  degree_en text not null default '',
  field_id text not null default '',
  field_en text not null default '',
  start_year int,
  end_year int,
  description_id text not null default '',
  description_en text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  is_published boolean not null default true,
  sort_order int not null default 0,
  deleted_at timestamptz
);
drop trigger if exists trg_education_updated on public.education;
create trigger trg_education_updated before update on public.education
  for each row execute function public.handle_updated_at();

create table if not exists public.certificates (
  id uuid primary key default gen_random_uuid(),
  title_id text not null,
  title_en text not null,
  issuer text not null,
  issue_date date,
  expiry_date date,
  credential_id text,
  credential_url text,
  image_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  is_published boolean not null default true,
  sort_order int not null default 0,
  deleted_at timestamptz
);
drop trigger if exists trg_certificates_updated on public.certificates;
create trigger trg_certificates_updated before update on public.certificates
  for each row execute function public.handle_updated_at();

create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  title_id text not null,
  title_en text not null,
  description_id text not null default '',
  description_en text not null default '',
  icon text,
  price_from int,
  price_currency text not null default 'IDR',
  features_id text[] not null default '{}',
  features_en text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  is_published boolean not null default true,
  sort_order int not null default 0,
  deleted_at timestamptz
);
drop trigger if exists trg_services_updated on public.services;
create trigger trg_services_updated before update on public.services
  for each row execute function public.handle_updated_at();

create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  role_id text not null default '',
  role_en text not null default '',
  company text,
  message_id text not null,
  message_en text not null,
  avatar_url text,
  rating int not null default 5 check (rating between 1 and 5),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  is_published boolean not null default true,
  sort_order int not null default 0,
  deleted_at timestamptz
);
drop trigger if exists trg_testimonials_updated on public.testimonials;
create trigger trg_testimonials_updated before update on public.testimonials
  for each row execute function public.handle_updated_at();

create table if not exists public.social_links (
  id uuid primary key default gen_random_uuid(),
  platform text not null,
  label text not null,
  url text not null,
  icon text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  is_published boolean not null default true,
  sort_order int not null default 0,
  deleted_at timestamptz
);
drop trigger if exists trg_social_links_updated on public.social_links;
create trigger trg_social_links_updated before update on public.social_links
  for each row execute function public.handle_updated_at();
