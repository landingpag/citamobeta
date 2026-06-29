-- Permite que la pagina publica /reservar lea colaboradores activos,
-- calcule disponibilidad y guarde nuevas citas sin iniciar sesion.

alter table public.ventas
  add column if not exists ticket_id text;

create index if not exists ventas_ticket_id_idx on public.ventas(ticket_id);

create table if not exists public.bloqueos (
  id text primary key default gen_random_uuid()::text,
  user_id uuid not null references auth.users(id) on delete cascade,
  barbero_id text not null,
  fecha date not null,
  start_time time not null,
  end_time time not null,
  reason text not null default 'Bloqueo manual',
  created_at timestamptz not null default now()
);

create index if not exists bloqueos_user_id_idx on public.bloqueos(user_id);
create index if not exists bloqueos_fecha_barbero_idx on public.bloqueos(fecha, barbero_id);

alter table public.bloqueos enable row level security;

drop policy if exists "bloqueos own rows" on public.bloqueos;
drop policy if exists "barberos public active select" on public.barberos;
drop policy if exists "citas public booking select" on public.citas;
drop policy if exists "bloqueos public booking select" on public.bloqueos;
drop policy if exists "clientes public booking insert" on public.clientes;
drop policy if exists "citas public booking insert" on public.citas;

create policy "bloqueos own rows" on public.bloqueos
  for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy "barberos public active select" on public.barberos
  for select to anon
  using (active = true);

create policy "citas public booking select" on public.citas
  for select to anon
  using (
    exists (
      select 1
      from public.barberos
      where barberos.id = citas.barbero_id
        and barberos.user_id = citas.user_id
        and barberos.active = true
    )
  );

create policy "bloqueos public booking select" on public.bloqueos
  for select to anon
  using (
    exists (
      select 1
      from public.barberos
      where barberos.id = bloqueos.barbero_id
        and barberos.user_id = bloqueos.user_id
        and barberos.active = true
    )
  );

create policy "clientes public booking insert" on public.clientes
  for insert to anon
  with check (
    exists (
      select 1
      from public.barberos
      where barberos.user_id = clientes.user_id
        and barberos.active = true
    )
  );

create policy "citas public booking insert" on public.citas
  for insert to anon
  with check (
    exists (
      select 1
      from public.barberos
      where barberos.id = citas.barbero_id
        and barberos.user_id = citas.user_id
        and barberos.active = true
    )
  );

grant usage on schema public to anon;
grant select, insert, update, delete on public.bloqueos to authenticated;
revoke select on public.barberos from anon;
revoke select on public.citas from anon;
revoke select on public.bloqueos from anon;
grant select (id, user_id, nombre, foto_url, service_ids, work_days, start_time, end_time, breaks, active, created_at) on public.barberos to anon;
grant select (id, user_id, servicio_id, barbero_id, fecha, hora, estado, created_at) on public.citas to anon;
grant select (id, user_id, barbero_id, fecha, start_time, end_time, reason, created_at) on public.bloqueos to anon;
grant insert on public.clientes to anon;
grant insert on public.citas to anon;
