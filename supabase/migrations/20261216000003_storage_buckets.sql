-- Storage buckets and object RLS policies

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  (
    'catalog',
    'catalog',
    true,
    5242880,
    array['image/webp', 'image/png', 'image/jpeg', 'image/svg+xml']
  ),
  (
    'avatars',
    'avatars',
    true,
    2097152,
    array['image/webp', 'image/png', 'image/jpeg']
  )
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "Public can read catalog and avatar assets"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id in ('catalog', 'avatars'));

create policy "Authenticated users can upload own avatar"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "Authenticated users can update own avatar"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  )
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "Authenticated users can delete own avatar"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
