create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nombre text,
  email text,
  created_at timestamptz not null default now()
);

create table if not exists public.clientes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  nombre text not null,
  whatsapp text not null,
  visitas_lealtad integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.citas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  cliente_id uuid references public.clientes(id) on delete set null,
  servicio_id text,
  barbero_id text,
  fecha date not null,
  hora time not null,
  notas text,
  estado text not null default 'pendiente',
  enviada_pos boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.ventas (
  id uuid primary key default gen_random_uuid(),
  ticket_id text,
  user_id uuid not null references auth.users(id) on delete cascade,
  cita_id uuid references public.citas(id) on delete set null,
  cliente_id uuid references public.clientes(id) on delete set null,
  servicio_id text,
  producto_id text,
  barbero_id text,
  metodo_pago text not null default 'Efectivo',
  cantidad integer not null default 1,
  total numeric(10, 2) not null default 0,
  costo_total numeric(10, 2) not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.productos (
  id text primary key default gen_random_uuid()::text,
  user_id uuid not null references auth.users(id) on delete cascade,
  nombre text not null,
  precio numeric(10, 2) not null default 0,
  costo numeric(10, 2) not null default 0,
  stock integer not null default 0,
  stock_minimo integer not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.ventas
  add column if not exists costo_total numeric(10, 2) not null default 0;

alter table public.ventas
  add column if not exists ticket_id text;

create table if not exists public.barberos (
  id text primary key default gen_random_uuid()::text,
  user_id uuid not null references auth.users(id) on delete cascade,
  nombre text not null,
  foto_url text,
  service_ids text[] not null default '{}',
  work_days integer[] not null default '{1,2,3,4,5,6}',
  start_time time not null default '10:00',
  end_time time not null default '20:00',
  breaks jsonb not null default '[]'::jsonb,
  commission_type text not null default 'percentage' check (commission_type in ('percentage', 'fixed')),
  commission_rate numeric(5, 2) not null default 0,
  commission_fixed_amount numeric(10, 2) not null default 0,
  salary_period text not null default 'weekly' check (salary_period in ('weekly', 'monthly')),
  base_salary numeric(10, 2) not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- Staff / Colaborador self-login support
-- Cada colaborador tendrá su propia cuenta en Supabase Auth.
-- Esta columna vincula el registro del colaborador con su auth user.
alter table public.barberos
  add column if not exists auth_user_id uuid references auth.users(id) on delete set null;

-- Email and plain password for admin convenience (to display credentials)
-- Run these if not present:
alter table public.barberos add column if not exists email text;
alter table public.barberos add column if not exists password text;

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

alter table public.barberos
  add column if not exists salary_period text not null default 'weekly';

alter table public.barberos
  drop constraint if exists barberos_salary_period_check;

alter table public.barberos
  add constraint barberos_salary_period_check check (salary_period in ('weekly', 'monthly'));

create index if not exists clientes_user_id_idx on public.clientes(user_id);
create index if not exists citas_user_id_idx on public.citas(user_id);
create index if not exists ventas_user_id_idx on public.ventas(user_id);
create index if not exists ventas_ticket_id_idx on public.ventas(ticket_id);
create index if not exists barberos_user_id_idx on public.barberos(user_id);
create index if not exists productos_user_id_idx on public.productos(user_id);
create index if not exists bloqueos_user_id_idx on public.bloqueos(user_id);
create index if not exists bloqueos_fecha_barbero_idx on public.bloqueos(fecha, barbero_id);

alter table public.profiles enable row level security;
alter table public.clientes enable row level security;
alter table public.citas enable row level security;
alter table public.ventas enable row level security;
alter table public.barberos enable row level security;
alter table public.productos enable row level security;
alter table public.bloqueos enable row level security;

drop policy if exists "profiles own rows" on public.profiles;
drop policy if exists "clientes own rows" on public.clientes;
drop policy if exists "citas own rows" on public.citas;
drop policy if exists "ventas own rows" on public.ventas;
drop policy if exists "barberos own rows" on public.barberos;
drop policy if exists "productos own rows" on public.productos;
drop policy if exists "bloqueos own rows" on public.bloqueos;
drop policy if exists "barberos public active select" on public.barberos;
drop policy if exists "citas public booking select" on public.citas;
drop policy if exists "bloqueos public booking select" on public.bloqueos;
drop policy if exists "clientes public booking insert" on public.clientes;
drop policy if exists "citas public booking insert" on public.citas;

create policy "profiles own rows" on public.profiles
  for all to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

create policy "clientes own rows" on public.clientes
  for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy "citas own rows" on public.citas
  for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy "ventas own rows" on public.ventas
  for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy "barberos own rows" on public.barberos
  for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy "productos own rows" on public.productos
  for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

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

grant usage on schema public to authenticated;
grant usage on schema public to anon;

-- ============================================================
-- Políticas RLS para que los COLABORADORES puedan leer datos
-- (con su propia cuenta de Auth)
--
-- IMPORTANTE: Este bloque asume que ya corriste las creaciones de tablas
-- que están arriba en este mismo archivo. Si alguna tabla no existe,
-- ejecuta primero el script completo desde el principio.
-- ============================================================

-- Un colaborador (vinculado por auth_user_id O por email en su fila) puede ver su propio registro
drop policy if exists "colaboradores can read own barbero row" on public.barberos;
create policy "colaboradores can read own barbero row" on public.barberos
  for select to authenticated
  using (
    auth_user_id = auth.uid()
    OR (email IS NOT NULL AND lower(email) = lower(auth.jwt() ->> 'email'))
  );

-- Un colaborador puede leer TODOS los registros de barberos/colaboradores del negocio
-- (para que el store cargue la lista completa y pueda detectar su propio registro por auth_user_id o email)
-- Soporta vinculación por email aunque auth_user_id aún no esté seteado en la fila del colaborador.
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

-- Un colaborador puede leer las citas, clientes, ventas, productos y bloqueos
-- del negocio al que pertenece (a través de su barbero vinculado)
-- Soporta vinculación por email (auth_user_id null) para colaboradores legacy.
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

-- Allow collaborators to manage (insert/update/delete) their own appointments (citas)
-- They can write rows where the row's user_id is the business, and they are the linked barbero for that cita.
-- Soporta vinculación por email.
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

-- Similar for ventas created by collaborators (when marking attended etc.)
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

-- Nota: Las escrituras (insert/update/delete) de citas las controlamos en el frontend
-- para que un colaborador solo pueda tocar sus propias citas (barbero_id).
-- Si quieres endurecerlo también en RLS, avísame y agregamos más policies con USING.
grant select, insert, update, delete on public.profiles to authenticated;
grant select, insert, update, delete on public.clientes to authenticated;
grant select, insert, update, delete on public.citas to authenticated;
grant select, insert, update, delete on public.ventas to authenticated;
grant select, insert, update, delete on public.barberos to authenticated;
grant select, insert, update, delete on public.productos to authenticated;
grant select, insert, update, delete on public.bloqueos to authenticated;
revoke select on public.barberos from anon;
revoke select on public.citas from anon;
revoke select on public.bloqueos from anon;
grant select (id, user_id, nombre, foto_url, service_ids, work_days, start_time, end_time, breaks, active, created_at) on public.barberos to anon;
grant select (id, user_id, servicio_id, barbero_id, fecha, hora, estado, created_at) on public.citas to anon;
grant select (id, user_id, barbero_id, fecha, start_time, end_time, reason, created_at) on public.bloqueos to anon;
grant insert on public.clientes to anon;
grant insert on public.citas to anon;
