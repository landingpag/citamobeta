-- Mejora POS: conserva el identificador del ticket en cada linea de venta.
-- Esto permite agrupar correctamente tickets con varios servicios/productos.

alter table public.ventas
  add column if not exists ticket_id text;

create index if not exists ventas_ticket_id_idx on public.ventas(ticket_id);
