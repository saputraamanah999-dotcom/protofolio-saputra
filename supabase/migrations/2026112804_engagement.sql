-- ─── Fase 2 / Migrasi 4: pesan, guestbook, analitik, notifikasi ───────

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 100),
  email text not null check (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'),
  subject text not null default '' check (char_length(subject) <= 200),
  message text not null check (char_length(message) between 10 and 5000),
  attachment_url text,
  is_read boolean not null default false,
  is_starred boolean not null default false,
  is_archived boolean not null default false,
  replied_at timestamptz,
  ip_hash text,
  user_agent text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  is_published boolean not null default true,
  sort_order int not null default 0,
  deleted_at timestamptz
);
create index if not exists idx_messages_created on public.messages (created_at desc);
drop trigger if exists trg_messages_updated on public.messages;
create trigger trg_messages_updated before update on public.messages
  for each row execute function public.handle_updated_at();

create table if not exists public.guestbook (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 60),
  message text not null check (char_length(message) between 3 and 500),
  website text,
  avatar_color text not null default '#7c3aed',
  ip_hash text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  is_published boolean not null default false, -- moderasi admin dulu
  sort_order int not null default 0,
  deleted_at timestamptz
);
create index if not exists idx_guestbook_created on public.guestbook (created_at desc);
drop trigger if exists trg_guestbook_updated on public.guestbook;
create trigger trg_guestbook_updated before update on public.guestbook
  for each row execute function public.handle_updated_at();

create table if not exists public.page_views (
  id uuid primary key default gen_random_uuid(),
  path text not null,
  referrer text,
  session_id text,
  device text,
  browser text,
  os text,
  country text,
  city text,
  locale text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  is_published boolean not null default true,
  sort_order int not null default 0,
  deleted_at timestamptz
);
create index if not exists idx_page_views_created on public.page_views (created_at desc);
create index if not exists idx_page_views_path on public.page_views (path);
drop trigger if exists trg_page_views_updated on public.page_views;
create trigger trg_page_views_updated before update on public.page_views
  for each row execute function public.handle_updated_at();

create table if not exists public.visitor_sessions (
  id uuid primary key default gen_random_uuid(),
  session_id text not null unique,
  first_path text,
  last_path text,
  page_count int not null default 1,
  device text,
  country text,
  city text,
  last_seen_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  is_published boolean not null default true,
  sort_order int not null default 0,
  deleted_at timestamptz
);
drop trigger if exists trg_visitor_sessions_updated on public.visitor_sessions;
create trigger trg_visitor_sessions_updated before update on public.visitor_sessions
  for each row execute function public.handle_updated_at();

create table if not exists public.click_events (
  id uuid primary key default gen_random_uuid(),
  event_name text not null,
  target_id text,
  target_type text,
  path text,
  session_id text,
  metadata jsonb not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  is_published boolean not null default true,
  sort_order int not null default 0,
  deleted_at timestamptz
);
create index if not exists idx_click_events_name on public.click_events (event_name);
drop trigger if exists trg_click_events_updated on public.click_events;
create trigger trg_click_events_updated before update on public.click_events
  for each row execute function public.handle_updated_at();

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  type text not null, -- message | guestbook | login | upload | system
  title text not null,
  body text not null default '',
  link text,
  data jsonb not null default '{}',
  is_read boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  is_published boolean not null default true,
  sort_order int not null default 0,
  deleted_at timestamptz
);
create index if not exists idx_notifications_created on public.notifications (created_at desc);
drop trigger if exists trg_notifications_updated on public.notifications;
create trigger trg_notifications_updated before update on public.notifications
  for each row execute function public.handle_updated_at();

-- Notifikasi in-app otomatis saat ada pesan/guestbook baru
create or replace function public.notify_on_message()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.notifications (type, title, body, link, data)
  values ('message', 'Pesan baru dari ' || new.name,
    left(new.subject || ' — ' || new.message, 160),
    '/admin/messages',
    jsonb_build_object('message_id', new.id));
  return new;
end;
$$;
drop trigger if exists trg_notify_message on public.messages;
create trigger trg_notify_message after insert on public.messages
  for each row execute function public.notify_on_message();

create or replace function public.notify_on_guestbook()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.notifications (type, title, body, link, data)
  values ('guestbook', 'Guestbook baru dari ' || new.name,
    left(new.message, 160),
    '/admin/guestbook',
    jsonb_build_object('guestbook_id', new.id));
  return new;
end;
$$;
drop trigger if exists trg_notify_guestbook on public.guestbook;
create trigger trg_notify_guestbook after insert on public.guestbook
  for each row execute function public.notify_on_guestbook();

create table if not exists public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  endpoint text not null unique,
  p256dh text not null,
  auth_key text not null,
  user_agent text,
  label text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  is_published boolean not null default true,
  sort_order int not null default 0,
  deleted_at timestamptz
);
drop trigger if exists trg_push_subscriptions_updated on public.push_subscriptions;
create trigger trg_push_subscriptions_updated before update on public.push_subscriptions
  for each row execute function public.handle_updated_at();

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references auth.users (id) on delete set null,
  actor_email text,
  action text not null, -- create | update | delete | login | publish | ...
  table_name text not null,
  record_id text,
  changes jsonb,
  ip text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  is_published boolean not null default true,
  sort_order int not null default 0,
  deleted_at timestamptz
);
create index if not exists idx_audit_created on public.audit_logs (created_at desc);
drop trigger if exists trg_audit_logs_updated on public.audit_logs;
create trigger trg_audit_logs_updated before update on public.audit_logs
  for each row execute function public.handle_updated_at();
