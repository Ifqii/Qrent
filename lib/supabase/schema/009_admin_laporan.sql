alter table public.profil add column admin boolean not null default false;

-- Sembunyikan kolom admin dari pembacaan publik
revoke select on public.profil from anon, authenticated;
grant select (id, nama, area, dibuat_pada) on public.profil to anon, authenticated;

create function public.adalah_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce(
    (select p.admin from public.profil p where p.id = (select auth.uid())),
    false
  );
$$;
revoke all on function public.adalah_admin() from public, anon;
grant execute on function public.adalah_admin() to authenticated;

-- Admin boleh melihat dan menonaktifkan semua iklan
create policy "Admin melihat semua iklan"
  on public.barang for select to authenticated
  using (public.adalah_admin());

create policy "Admin mengubah status iklan"
  on public.barang for update to authenticated
  using (public.adalah_admin())
  with check (public.adalah_admin());

-- Laporan pengguna
create table public.laporan (
  id bigint generated always as identity primary key,
  pelapor_id uuid not null references public.profil (id) on delete cascade,
  barang_id bigint not null references public.barang (id) on delete cascade,
  booking_id bigint references public.booking (id) on delete set null,
  jenis text not null check (jenis in
    ('iklan_palsu', 'barang_rusak', 'tidak_dikembalikan', 'perilaku', 'lainnya')),
  keterangan text not null check (char_length(keterangan) between 10 and 500),
  status text not null default 'baru' check (status in ('baru', 'ditindak', 'ditolak')),
  catatan_admin text check (char_length(catatan_admin) <= 300),
  dibuat_pada timestamptz not null default now()
);

alter table public.laporan enable row level security;

create policy "Pelapor dan admin melihat laporan"
  on public.laporan for select to authenticated
  using (pelapor_id = (select auth.uid()) or public.adalah_admin());

create policy "Pengguna membuat laporan"
  on public.laporan for insert to authenticated
  with check (pelapor_id = (select auth.uid()));

create policy "Admin memproses laporan"
  on public.laporan for update to authenticated
  using (public.adalah_admin())
  with check (public.adalah_admin());

grant select on public.laporan to authenticated;
grant insert (pelapor_id, barang_id, booking_id, jenis, keterangan) on public.laporan to authenticated;
grant update (status, catatan_admin) on public.laporan to authenticated;