create extension if not exists btree_gist with schema extensions;

create table public.booking (
  id bigint generated always as identity primary key,
  barang_id bigint not null references public.barang (id) on delete cascade,
  penyewa_id uuid not null references public.profil (id) on delete cascade,
  tanggal_mulai date not null,
  tanggal_selesai date not null,
  harga_per_hari integer not null,
  total integer not null,
  status text not null default 'diajukan'
    check (status in ('diajukan','disetujui','ditolak','dibatalkan','kedaluwarsa','disewa','selesai')),
  batas_respons timestamptz not null default (now() + interval '24 hours'),
  dibuat_pada timestamptz not null default now(),
  check (tanggal_selesai >= tanggal_mulai),
  -- Database menolak dua booking disetujui yang tanggalnya bentrok
  constraint tidak_bentrok exclude using gist (
    barang_id with =,
    daterange(tanggal_mulai, tanggal_selesai, '[]') with &&
  ) where (status in ('disetujui','disewa'))
);

alter table public.booking enable row level security;

create policy "Penyewa dan pemilik melihat booking-nya"
  on public.booking for select to authenticated
  using (
    penyewa_id = (select auth.uid())
    or exists (select 1 from public.barang b
               where b.id = booking.barang_id and b.pemilik_id = (select auth.uid()))
  );

create policy "Penyewa mengajukan booking"
  on public.booking for insert to authenticated
  with check (
    penyewa_id = (select auth.uid())
    and not exists (select 1 from public.barang b
                    where b.id = barang_id and b.pemilik_id = (select auth.uid()))
  );

grant select, insert on public.booking to authenticated;
-- Sengaja tidak ada grant update: status hanya diubah lewat fungsi di bawah.

-- Harga, total, status, dan batas respons ditentukan database, bukan input pengguna
create function public.isi_booking_baru() returns trigger
language plpgsql security definer set search_path = '' as $$
declare h integer; ak boolean;
begin
  select b.harga_per_hari, b.aktif into h, ak from public.barang b where b.id = new.barang_id;
  if h is null or not ak then raise exception 'Barang tidak tersedia.'; end if;
  if new.tanggal_mulai < (now() at time zone 'Asia/Jakarta')::date then
    raise exception 'Tanggal mulai sudah lewat.'; end if;
  if new.tanggal_selesai - new.tanggal_mulai > 29 then
    raise exception 'Maksimal sewa 30 hari.'; end if;
  new.harga_per_hari := h;
  new.total := h * (new.tanggal_selesai - new.tanggal_mulai + 1);
  new.status := 'diajukan';
  new.batas_respons := now() + interval '24 hours';
  return new;
end $$;

create trigger sebelum_booking_dibuat
  before insert on public.booking
  for each row execute function public.isi_booking_baru();

-- Perubahan status dengan aturan peran dan alur
create function public.ubah_status_booking(p_id bigint, p_status text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  b public.booking%rowtype;
  pemilik uuid;
  uid uuid := auth.uid();
begin
  if uid is null then raise exception 'Silakan masuk dulu.'; end if;
  select * into b from public.booking where id = p_id for update;
  if not found then raise exception 'Booking tidak ditemukan.'; end if;
  select pemilik_id into pemilik from public.barang where id = b.barang_id;

  if uid = pemilik then
    if (b.status = 'diajukan' and p_status in ('disetujui','ditolak'))
       or (b.status = 'disetujui' and p_status = 'disewa')
       or (b.status = 'disewa' and p_status = 'selesai') then null;
    else raise exception 'Perubahan status tidak diizinkan.'; end if;
  elsif uid = b.penyewa_id then
    if b.status in ('diajukan','disetujui') and p_status = 'dibatalkan' then null;
    else raise exception 'Perubahan status tidak diizinkan.'; end if;
  else
    raise exception 'Kamu tidak berhak mengubah booking ini.';
  end if;

  update public.booking set status = p_status where id = p_id;

  -- Pengajuan lain yang bentrok dengan booking yang baru disetujui otomatis ditolak
  if p_status = 'disetujui' then
    update public.booking set status = 'ditolak'
    where barang_id = b.barang_id and status = 'diajukan' and id <> p_id
      and daterange(tanggal_mulai, tanggal_selesai, '[]')
          && daterange(b.tanggal_mulai, b.tanggal_selesai, '[]');
  end if;
end $$;

revoke all on function public.ubah_status_booking(bigint, text) from public, anon;
grant execute on function public.ubah_status_booking(bigint, text) to authenticated;

-- Pengajuan yang tidak dijawab 24 jam menjadi kedaluwarsa
create function public.kedaluwarsakan_booking() returns void
language sql security definer set search_path = '' as $$
  update public.booking set status = 'kedaluwarsa'
  where status = 'diajukan' and batas_respons < now();
$$;
revoke all on function public.kedaluwarsakan_booking() from public, anon;
grant execute on function public.kedaluwarsakan_booking() to authenticated;

-- Tanggal yang sudah terisi (untuk calon penyewa), tanpa membocorkan siapa penyewanya
create function public.tanggal_terisi(p_barang bigint)
returns table (mulai date, selesai date)
language sql stable security definer set search_path = '' as $$
  select tanggal_mulai, tanggal_selesai from public.booking
  where barang_id = p_barang and status in ('disetujui','disewa')
    and tanggal_selesai >= (now() at time zone 'Asia/Jakarta')::date
  order by tanggal_mulai
$$;
grant execute on function public.tanggal_terisi(bigint) to anon, authenticated;

-- Alamat lengkap: hanya pemilik dan penyewa yang bookingnya sudah disetujui
create table public.alamat_barang (
  barang_id bigint primary key references public.barang (id) on delete cascade,
  alamat text not null check (char_length(alamat) between 5 and 300)
);

alter table public.alamat_barang enable row level security;

create policy "Alamat dilihat pemilik dan penyewa yang disetujui"
  on public.alamat_barang for select to authenticated
  using (
    exists (select 1 from public.barang b
            where b.id = alamat_barang.barang_id and b.pemilik_id = (select auth.uid()))
    or exists (select 1 from public.booking k
               where k.barang_id = alamat_barang.barang_id
                 and k.penyewa_id = (select auth.uid())
                 and k.status in ('disetujui','disewa','selesai'))
  );

create policy "Pemilik menyimpan alamat barangnya"
  on public.alamat_barang for insert to authenticated
  with check (exists (select 1 from public.barang b
                      where b.id = alamat_barang.barang_id and b.pemilik_id = (select auth.uid())));

grant select, insert on public.alamat_barang to authenticated;