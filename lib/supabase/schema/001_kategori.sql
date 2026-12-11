create table public.kategori (
  id bigint generated always as identity primary key,
  nama text not null unique,
  emoji text
);

alter table public.kategori enable row level security;

create policy "Kategori bisa dibaca semua orang"
  on public.kategori for select
  using (true);

insert into public.kategori (nama, emoji) values
  ('Camping', '⛺'),
  ('Elektronik', '🔌'),
  ('Fotografi', '📸'),
  ('Pesta & Acara', '🎉'),
  ('Lainnya', '📦');