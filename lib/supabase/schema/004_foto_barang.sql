-- Kolom foto (maksimal 4 per iklan)
alter table public.barang add column foto text[] not null default '{}';
alter table public.barang add constraint barang_foto_maks check (cardinality(foto) <= 4);

-- Bucket penyimpanan foto
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('foto-barang', 'foto-barang', true, 2097152,
        array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

-- Pengguna hanya boleh mengunggah dan menghapus di folder miliknya sendiri
create policy "Pengguna mengunggah ke foldernya sendiri"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'foto-barang'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "Pengguna menghapus foto miliknya"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'foto-barang'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );