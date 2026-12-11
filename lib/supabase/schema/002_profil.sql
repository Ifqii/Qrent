create table public.profil (
  id uuid primary key references auth.users (id) on delete cascade,
  nama text not null default '',
  area text,
  dibuat_pada timestamptz not null default now()
);

alter table public.profil enable row level security;

create policy "Profil bisa dilihat semua orang"
  on public.profil for select using (true);

create policy "Pengguna mengubah profilnya sendiri"
  on public.profil for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

grant select on public.profil to anon, authenticated;
grant update (nama, area) on public.profil to authenticated;

-- Profil dibuat otomatis setiap ada akun baru
create function public.buat_profil_baru()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profil (id, nama)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'nama', ''));
  return new;
end;
$$;

create trigger saat_user_dibuat
  after insert on auth.users
  for each row execute function public.buat_profil_baru();