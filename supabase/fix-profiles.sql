-- Reparacion para el login del admin: crea la tabla de perfiles que usa la app.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nombre text,
  email text,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "profiles own rows" on public.profiles;

create policy "profiles own rows" on public.profiles
  for all to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

grant select, insert, update, delete on public.profiles to authenticated;
