-- ============================================================
-- FIX / SETUP RLS para COLABORADORES (login individual en /colaborador)
-- Ejecuta esto completo en Supabase Dashboard > SQL Editor
-- (Después de tener las tablas y columnas de barberos con auth_user_id + email)
-- ============================================================

-- 1. Asegura que la columna email existe (por si acaso)
alter table public.barberos add column if not exists email text;
alter table public.barberos add column if not exists password text; -- solo nota para admin

-- 2. Políticas RLS para colaboradores (mejoradas para soportar match por email cuando auth_user_id aún no está seteado)
-- Esto permite que un colaborador logueado con su email individual vea SOLO los datos de su negocio,
-- y que el store (resolve + load) encuentre su fila y cargue la lista completa de barberos del negocio.

-- Un colaborador puede ver su propio registro (por auth_user_id O por email coincidente con su login)
drop policy if exists "colaboradores can read own barbero row" on public.barberos;
create policy "colaboradores can read own barbero row" on public.barberos
  for select to authenticated
  using (
    auth_user_id = auth.uid()
    OR (email IS NOT NULL AND lower(email) = lower(auth.jwt() ->> 'email'))
  );

-- Un colaborador puede leer TODOS los barberos del mismo negocio (para lista completa y detectar el propio)
drop policy if exists "colaboradores can read all business barberos" on public.barberos;
create policy "colaboradores can read all business barberos" on public.barberos
  for select to authenticated
  using (
    exists (
      select 1 
      from public.barberos b 
      where (
        b.auth_user_id = auth.uid()
        OR (b.email IS NOT NULL AND lower(b.email) = lower(auth.jwt() ->> 'email'))
      )
        and b.user_id = barberos.user_id
    )
  );

-- Políticas para leer datos del negocio (citas, clientes, etc)
drop policy if exists "colaboradores can read business data" on public.citas;
create policy "colaboradores can read business data" on public.citas
  for select to authenticated
  using (
    exists (
      select 1 
      from public.barberos b 
      where (
        b.auth_user_id = auth.uid()
        OR (b.email IS NOT NULL AND lower(b.email) = lower(auth.jwt() ->> 'email'))
      )
        and b.user_id = citas.user_id
        and b.active = true
    )
  );

drop policy if exists "colaboradores can read business data" on public.clientes;
create policy "colaboradores can read business data" on public.clientes
  for select to authenticated
  using (
    exists (
      select 1 
      from public.barberos b 
      where (
        b.auth_user_id = auth.uid()
        OR (b.email IS NOT NULL AND lower(b.email) = lower(auth.jwt() ->> 'email'))
      )
        and b.user_id = clientes.user_id
    )
  );

drop policy if exists "colaboradores can read business data" on public.ventas;
create policy "colaboradores can read business data" on public.ventas
  for select to authenticated
  using (
    exists (
      select 1 
      from public.barberos b 
      where (
        b.auth_user_id = auth.uid()
        OR (b.email IS NOT NULL AND lower(b.email) = lower(auth.jwt() ->> 'email'))
      )
        and b.user_id = ventas.user_id
    )
  );

drop policy if exists "colaboradores can read business data" on public.productos;
create policy "colaboradores can read business data" on public.productos
  for select to authenticated
  using (
    exists (
      select 1 
      from public.barberos b 
      where (
        b.auth_user_id = auth.uid()
        OR (b.email IS NOT NULL AND lower(b.email) = lower(auth.jwt() ->> 'email'))
      )
        and b.user_id = productos.user_id
    )
  );

drop policy if exists "colaboradores can read business data" on public.bloqueos;
create policy "colaboradores can read business data" on public.bloqueos
  for select to authenticated
  using (
    exists (
      select 1 
      from public.barberos b 
      where (
        b.auth_user_id = auth.uid()
        OR (b.email IS NOT NULL AND lower(b.email) = lower(auth.jwt() ->> 'email'))
      )
        and b.user_id = bloqueos.user_id
    )
  );

-- Manage own (citas y ventas solo de su barbero_id)
drop policy if exists "colaboradores manage own citas" on public.citas;
create policy "colaboradores manage own citas" on public.citas
  for all to authenticated
  using (
    exists (
      select 1 
      from public.barberos b 
      where (
        b.auth_user_id = auth.uid()
        OR (b.email IS NOT NULL AND lower(b.email) = lower(auth.jwt() ->> 'email'))
      )
        and b.user_id = citas.user_id 
        and b.id = citas.barbero_id
    )
  )
  with check (
    exists (
      select 1 
      from public.barberos b 
      where (
        b.auth_user_id = auth.uid()
        OR (b.email IS NOT NULL AND lower(b.email) = lower(auth.jwt() ->> 'email'))
      )
        and b.user_id = citas.user_id 
        and b.id = citas.barbero_id
    )
  );

drop policy if exists "colaboradores manage own ventas" on public.ventas;
create policy "colaboradores manage own ventas" on public.ventas
  for all to authenticated
  using (
    exists (
      select 1 
      from public.barberos b 
      where (
        b.auth_user_id = auth.uid()
        OR (b.email IS NOT NULL AND lower(b.email) = lower(auth.jwt() ->> 'email'))
      )
        and b.user_id = ventas.user_id 
        and b.id = ventas.barbero_id
    )
  )
  with check (
    exists (
      select 1 
      from public.barberos b 
      where (
        b.auth_user_id = auth.uid()
        OR (b.email IS NOT NULL AND lower(b.email) = lower(auth.jwt() ->> 'email'))
      )
        and b.user_id = ventas.user_id 
        and b.id = ventas.barbero_id
    )
  );

-- Grants (asegura que authenticated puede tocar)
grant select, insert, update, delete on public.barberos to authenticated;
grant select, insert, update, delete on public.citas to authenticated;
grant select, insert, update, delete on public.ventas to authenticated;
grant select, insert, update, delete on public.clientes to authenticated;
grant select, insert, update, delete on public.productos to authenticated;
grant select, insert, update, delete on public.bloqueos to authenticated;

-- Public (anon) solo lo mínimo para booking público
revoke select on public.barberos from anon;
revoke select on public.citas from anon;
revoke select on public.bloqueos from anon;
grant select (id, user_id, nombre, foto_url, service_ids, work_days, start_time, end_time, breaks, active, created_at) on public.barberos to anon;
grant select (id, user_id, servicio_id, barbero_id, fecha, hora, estado, created_at) on public.citas to anon;
grant select (id, user_id, barbero_id, fecha, start_time, end_time, reason, created_at) on public.bloqueos to anon;
grant insert on public.clientes to anon;
grant insert on public.citas to anon;

-- ============================================================
-- NOTA IMPORTANTE SOBRE EL "ADMIN":
-- El admin/dueño NO es un colaborador en la tabla barberos.
-- El admin es el UID que aparece en la columna user_id de las filas de barberos (y clientes/citas etc).
-- Ese UID corresponde al correo con el que entras al panel /admin y con el que se crearon originalmente los datos.
-- Los colaboradores se vinculan solo por auth_user_id (su propio UID de Auth) y/o por email (fallback).
-- Nunca "asignas roles": el ownership viene del user_id en las filas de datos.
-- ============================================================