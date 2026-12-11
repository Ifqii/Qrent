create table public.barang (
  id bigint generated always as identity primary key,
  pemilik_id uuid not null references public.profil (id) on delete cascade,
  kategori_id bigint not null references public.kategori (id),
  nama text not null check (char_length(nama) between 3 and 100),
  deskripsi text not null default '',
  harga_per_hari integer not null check (harga_per_hari >= 1000),
  nilai_barang integer not null check (nilai_barang between 1000 and 1000000),
  area text not null,
  aktif boolean not null default true,
  dibuat_pada timestamptz not null default now()
);

alter table public.barang enable row level security;

create policy "Iklan aktif bisa dilihat semua orang"
  on public.barang for select
  using (aktif or pemilik_id = (select auth.uid()));

create policy "Pemilik memasang iklan"
  on public.barang for insert to authenticated
  with check (pemilik_id = (select auth.uid()));

create policy "Pemilik mengubah iklannya"
  on public.barang for update to authenticated
  using (pemilik_id = (select auth.uid()))
  with check (pemilik_id = (select auth.uid()));

create policy "Pemilik menghapus iklannya"
  on public.barang for delete to authenticated
  using (pemilik_id = (select auth.uid()));

grant select on public.barang to anon, authenticated;
grant insert, update, delete on public.barang to authenticated;