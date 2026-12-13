create table public.ulasan (
  id bigint generated always as identity primary key,
  booking_id bigint not null unique references public.booking (id) on delete cascade,
  barang_id bigint not null references public.barang (id) on delete cascade,
  penilai_id uuid not null references public.profil (id),
  pemilik_id uuid not null references public.profil (id),
  bintang smallint not null check (bintang between 1 and 5),
  komentar text not null default '' check (char_length(komentar) <= 500),
  dibuat_pada timestamptz not null default now()
);

alter table public.ulasan enable row level security;

create policy "Ulasan bisa dibaca semua orang"
  on public.ulasan for select using (true);

create policy "Penyewa menulis ulasan setelah sewa selesai"
  on public.ulasan for insert to authenticated
  with check (
    penilai_id = (select auth.uid())
    and exists (select 1 from public.booking k
                where k.id = booking_id
                  and k.penyewa_id = (select auth.uid())
                  and k.status = 'selesai')
  );

grant select on public.ulasan to anon, authenticated;
grant insert on public.ulasan to authenticated;

-- barang_id dan pemilik_id diisi database dari booking, bukan dari input pengguna
create function public.isi_ulasan_baru() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  select k.barang_id, b.pemilik_id into new.barang_id, new.pemilik_id
  from public.booking k join public.barang b on b.id = k.barang_id
  where k.id = new.booking_id;
  return new;
end $$;

create trigger sebelum_ulasan_dibuat
  before insert on public.ulasan
  for each row execute function public.isi_ulasan_baru();

-- Rating rata-rata per pemilik
create view public.rating_pemilik with (security_invoker = true) as
  select pemilik_id, round(avg(bintang)::numeric, 1) as rata, count(*)::int as jumlah
  from public.ulasan group by pemilik_id;

grant select on public.rating_pemilik to anon, authenticated;

-- Perbarui fungsi pencarian agar ikut membawa rating
drop function public.cari_barang(text, bigint, double precision, double precision, double precision);

create function public.cari_barang(
  p_q text default null,
  p_kategori bigint default null,
  p_lat double precision default null,
  p_lng double precision default null,
  p_radius_km double precision default null
)
returns table (
  id bigint, nama text, harga_per_hari integer, area text, foto text[],
  lat double precision, lng double precision,
  kategori_nama text, kategori_emoji text, pemilik_nama text,
  jarak_km double precision, rating_pemilik numeric, jumlah_ulasan integer
)
language sql
stable
as $$
  select * from (
    select
      b.id, b.nama, b.harga_per_hari, b.area, b.foto, b.lat, b.lng,
      k.nama as kategori_nama, k.emoji as kategori_emoji, p.nama as pemilik_nama,
      case when p_lat is null or b.lat is null then null
        else 6371 * 2 * asin(sqrt(least(1,
          power(sin(radians(b.lat - p_lat) / 2), 2)
          + cos(radians(p_lat)) * cos(radians(b.lat))
          * power(sin(radians(b.lng - p_lng) / 2), 2)))) end as jarak_km,
      r.rata as rating_pemilik, r.jumlah as jumlah_ulasan
    from public.barang b
    join public.kategori k on k.id = b.kategori_id
    join public.profil p on p.id = b.pemilik_id
    left join public.rating_pemilik r on r.pemilik_id = b.pemilik_id
    where b.aktif
      and (p_kategori is null or b.kategori_id = p_kategori)
      and (coalesce(p_q, '') = '' or b.nama ilike '%' || p_q || '%')
  ) t
  where p_radius_km is null or p_lat is null or t.jarak_km <= p_radius_km
  order by t.jarak_km nulls last, t.id desc
$$;

grant execute on function public.cari_barang(text, bigint, double precision, double precision, double precision)
  to anon, authenticated;