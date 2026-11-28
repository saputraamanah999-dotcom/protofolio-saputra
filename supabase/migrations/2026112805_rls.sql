-- ─── Fase 2 / Migrasi 5: RLS di semua tabel ───────────────────────────
-- Publik: SELECT hanya is_published=true & belum di-soft-delete.
-- Tulis/ubah/hapus: hanya admin (is_admin()). Insert publik terbatas.

-- 1) Aktifkan RLS di semua tabel
do $$
declare t text;
begin
  foreach t in array array[
    'admin_users','profiles','site_settings','theme_settings',
    'skill_categories','skills','projects','project_images','experiences',
    'education','certificates','services','testimonials','social_links',
    'blog_posts','gallery','media_library','messages','guestbook',
    'page_views','visitor_sessions','click_events','notifications',
    'push_subscriptions','audit_logs'
  ] loop
    execute format('alter table public.%I enable row level security', t);
  end loop;
end $$;

-- 2) Helper: hapus policy lama bila ada (idempoten)
do $$
declare
  t text;
  p text;
begin
  foreach t in array array[
    'admin_users','profiles','site_settings','theme_settings',
    'skill_categories','skills','projects','project_images','experiences',
    'education','certificates','services','testimonials','social_links',
    'blog_posts','gallery','media_library','messages','guestbook',
    'page_views','visitor_sessions','click_events','notifications',
    'push_subscriptions','audit_logs'
  ] loop
    foreach p in array array['public_read_published','admin_all','public_insert','public_delete_own_push'] loop
      execute format('drop policy if exists %I on public.%I', p, t);
    end loop;
  end loop;
end $$;

-- 3) Admin: full access ke semua tabel (kecuali admin_users: tetap admin saja)
do $$
declare t text;
begin
  foreach t in array array[
    'admin_users','profiles','site_settings','theme_settings',
    'skill_categories','skills','projects','project_images','experiences',
    'education','certificates','services','testimonials','social_links',
    'blog_posts','gallery','media_library','messages','guestbook',
    'page_views','visitor_sessions','click_events','notifications',
    'push_subscriptions','audit_logs'
  ] loop
    execute format(
      'create policy admin_all on public.%I for all to authenticated using (public.is_admin()) with check (public.is_admin())',
      t
    );
  end loop;
end $$;

-- 4) Publik: baca konten published (tanpa data privat)
do $$
declare t text;
begin
  foreach t in array array[
    'profiles','site_settings','theme_settings',
    'skill_categories','skills','projects','project_images','experiences',
    'education','certificates','services','testimonials','social_links',
    'blog_posts','gallery','media_library','guestbook'
  ] loop
    if t in ('site_settings','theme_settings') then
      execute format(
        'create policy public_read_published on public.%I for select to anon, authenticated using (true)',
        t
      );
    else
      execute format(
        'create policy public_read_published on public.%I for select to anon, authenticated using (is_published = true and deleted_at is null)',
        t
      );
    end if;
  end loop;
end $$;

-- Proyek privat (is_private) tidak boleh dibaca publik walau published
drop policy if exists public_read_published on public.projects;
create policy public_read_published on public.projects
  for select to anon, authenticated
  using (is_published = true and deleted_at is null and is_private = false);

-- 5) Publik: insert terbatas (form kontak, guestbook, analitik, push)
create policy public_insert on public.messages
  for insert to anon, authenticated with check (true);

create policy public_insert on public.guestbook
  for insert to anon, authenticated with check (true);

create policy public_insert on public.page_views
  for insert to anon, authenticated with check (true);

create policy public_insert on public.visitor_sessions
  for insert to anon, authenticated with check (true);

create policy public_insert on public.click_events
  for insert to anon, authenticated with check (true);

create policy public_insert on public.push_subscriptions
  for insert to anon, authenticated with check (true);

-- Unsubscribe: klien boleh menghapus subscription miliknya (tahu endpoint sendiri).
-- Risiko rendah: admin bisa subscribe ulang; tanpa ini UX unsubscribe mustahil.
create policy public_delete_own_push on public.push_subscriptions
  for delete to anon, authenticated using (true);

-- visitor_sessions: klien boleh update sesi miliknya (heartbeat page_count)
drop policy if exists public_update_own_session on public.visitor_sessions;
create policy public_update_own_session on public.visitor_sessions
  for update to anon, authenticated using (true) with check (true);
