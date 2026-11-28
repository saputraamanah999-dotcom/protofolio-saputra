-- ─── Fase 2 / Migrasi 6: Storage buckets + policy ─────────────────────

-- Bucket publik (galeri, cover proyek, avatar) & privat (lampiran pesan, CV source)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('public-media', 'public-media', true, 10485760,
    array['image/jpeg','image/png','image/webp','image/avif','image/gif','image/svg+xml','video/mp4','video/webm','application/pdf']),
  ('private-files', 'private-files', false, 10485760,
    array['image/jpeg','image/png','image/webp','image/avif','application/pdf'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Policy storage.objects (idempoten)
drop policy if exists "public_media_read" on storage.objects;
create policy "public_media_read" on storage.objects
  for select to anon, authenticated using (bucket_id = 'public-media');

drop policy if exists "admin_write_public_media" on storage.objects;
create policy "admin_write_public_media" on storage.objects
  for insert to authenticated with check (
    bucket_id = 'public-media' and public.is_admin()
  );

drop policy if exists "admin_update_public_media" on storage.objects;
create policy "admin_update_public_media" on storage.objects
  for update to authenticated using (
    bucket_id = 'public-media' and public.is_admin()
  );

drop policy if exists "admin_delete_public_media" on storage.objects;
create policy "admin_delete_public_media" on storage.objects
  for delete to authenticated using (
    bucket_id = 'public-media' and public.is_admin()
  );

drop policy if exists "admin_all_private_files" on storage.objects;
create policy "admin_all_private_files" on storage.objects
  for all to authenticated using (
    bucket_id = 'private-files' and public.is_admin()
  ) with check (
    bucket_id = 'private-files' and public.is_admin()
  );
