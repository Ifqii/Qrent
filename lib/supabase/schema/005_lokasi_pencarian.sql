alter table public.barang
  add column lat double precision,
  add column lng double precision;

create or replace function public.cari_barang(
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
  jarak_km double precision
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
          * power(sin(radians(b.lng - p_lng) / 2), 2)))) end as jarak_km
    from public.barang b
    join public.kategori k on k.id = b.kategori_id
    join public.profil p on p.id = b.pemilik_id
    where b.aktif
      and (p_kategori is null or b.kategori_id = p_kategori)
      and (coalesce(p_q, '') = '' or b.nama ilike '%' || p_q || '%')
  ) t
  where p_radius_km is null or p_lat is null or t.jarak_km <= p_radius_km
  order by t.jarak_km nulls last, t.id desc
$$;

grant execute on function public.cari_barang(text, bigint, double precision, double precision, double precision)
  to anon, authenticated;