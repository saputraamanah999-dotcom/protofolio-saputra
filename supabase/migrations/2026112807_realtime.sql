-- ─── Fase 2 / Migrasi 7: Realtime publication ─────────────────────────
-- Tabel yang perlu live-update di website & admin.

do $$
declare t text;
begin
  foreach t in array array[
    'projects','project_images','blog_posts','gallery','media_library',
    'guestbook','messages','notifications','page_views'
  ] loop
    begin
      execute format('alter publication supabase_realtime add table public.%I', t);
    exception when duplicate_object then
      -- sudah terdaftar, lanjut
      null;
    end;
  end loop;
end $$;

-- Replica identity FULL agar payload UPDATE/DELETE realtime lengkap
alter table public.projects replica identity full;
alter table public.project_images replica identity full;
alter table public.blog_posts replica identity full;
alter table public.gallery replica identity full;
alter table public.media_library replica identity full;
alter table public.guestbook replica identity full;
alter table public.messages replica identity full;
alter table public.notifications replica identity full;
alter table public.page_views replica identity full;
