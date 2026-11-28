-- ─── Fase 4 / Migrasi 9: preferensi notifikasi admin ──────────────────

create table if not exists public.notification_prefs (
  id text primary key default 'main',
  email_on_message boolean not null default true,
  email_on_guestbook boolean not null default false,
  push_on_message boolean not null default true,
  push_on_guestbook boolean not null default true,
  dnd_enabled boolean not null default false,
  dnd_start time not null default '22:00',
  dnd_end time not null default '07:00',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
drop trigger if exists trg_notification_prefs_updated on public.notification_prefs;
create trigger trg_notification_prefs_updated before update on public.notification_prefs
  for each row execute function public.handle_updated_at();

alter table public.notification_prefs enable row level security;
drop policy if exists admin_all on public.notification_prefs;
create policy admin_all on public.notification_prefs
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

insert into public.notification_prefs (id) values ('main') on conflict (id) do nothing;
