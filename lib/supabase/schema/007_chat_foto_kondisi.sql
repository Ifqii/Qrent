-- Pembantu: apakah pengguna ini peserta booking (penyewa atau pemilik barang)?
create function public.peserta_booking(p_booking bigint) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.booking k
    join public.barang b on b.id = k.barang_id
    where k.id = p_booking
      and (k.penyewa_id = (select auth.uid()) or b.pemilik_id = (select auth.uid()))
  );
$$;
revoke all on function public.peserta_booking(bigint) from public, anon;
grant execute on function public.peserta_booking(bigint) to authenticated;

-- Chat per booking
create table public.pesan (
  id bigint generated always as identity primary key,
  booking_id bigint not null references public.booking (id) on delete cascade,
  pengirim_id uuid not null references public.profil (id),
  isi text not null check (char_length(isi) between 1 and 1000),
  dibuat_pada timestamptz not null default now()
);
create index on public.pesan (booking_id, dibuat_pada);

alter table public.pesan enable row level security;

create policy "Peserta booking membaca pesan"
  on public.pesan for select to authenticated
  using (public.peserta_booking(booking_id));

create policy "Peserta booking mengirim pesan"
  on public.pesan for insert to authenticated
  with check (pengirim_id = (select auth.uid()) and public.peserta_booking(booking_id));

grant select, insert on public.pesan to authenticated;

-- Aktifkan pengiriman pesan secara realtime
alter publication supabase_realtime add table public.pesan;

-- Foto kondisi barang
create table public.foto_kondisi (
  id bigint generated always as identity primary key,
  booking_id bigint not null references public.booking (id) on delete cascade,
  tahap text not null check (tahap in ('serah_terima', 'pengembalian')),
  path text not null,
  diunggah_oleh uuid not null references public.profil (id),
  dibuat_pada timestamptz not null default now()
);

alter table public.foto_kondisi enable row level security;

create policy "Peserta booking melihat foto kondisi"
  on public.foto_kondisi for select to authenticated
  using (public.peserta_booking(booking_id));

create policy "Peserta mengunggah foto kondisi sesuai tahap"
  on public.foto_kondisi for insert to authenticated
  with check (
    diunggah_oleh = (select auth.uid())
    and path like (booking_id::text || '/%')
    and exists (
      select 1 from public.booking k
      where k.id = foto_kondisi.booking_id
        and public.peserta_booking(k.id)
        and ((foto_kondisi.tahap = 'serah_terima' and k.status in ('disetujui', 'disewa'))
          or (foto_kondisi.tahap = 'pengembalian' and k.status in ('disewa', 'selesai')))
    )
  );

grant select, insert on public.foto_kondisi to authenticated;

-- Bucket PRIVAT: foto kondisi hanya untuk penyewa dan pemilik
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('foto-kondisi', 'foto-kondisi', false, 2097152,
        array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy "Peserta booking mengunggah file foto kondisi"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'foto-kondisi'
    and case when (storage.foldername(name))[1] ~ '^[0-9]+$'
         then public.peserta_booking(((storage.foldername(name))[1])::bigint)
         else false end
  );

create policy "Peserta booking membaca file foto kondisi"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'foto-kondisi'
    and case when (storage.foldername(name))[1] ~ '^[0-9]+$'
         then public.peserta_booking(((storage.foldername(name))[1])::bigint)
         else false end
  );