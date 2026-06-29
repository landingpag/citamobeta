# Citamo — Versión Grok (GitHub)

> **Esta es la versión colaborativa construida con Grok.**  
> Carpeta base: "CITAMOS PRUEBA GROK" → subcarpeta `version grok github` lista para repo.

Citamo es una agenda digital **hermosa y poderosa** para negocios de servicios (barberías, nail studios, pilates, consultorios, etc.).

**Visión:** Ser el "sistema operativo" que hace realidad el eslogan de la marca:  
**"Tu negocio, organizado. Tus clientes, felices."** y **"Menos caos, más crecimiento."**

Esta versión está siendo alineada 100% con el brandbook visual (colores teal #43D9AD + coral #FF6B6B sobre fondo oscuro premium, logo C estilizado, tipografía limpia, layouts de los mockups del dashboard y flujo de reserva).

## Estado actual del proyecto

- Next.js 14 + TypeScript + Tailwind + Supabase (SSR + client)
- Flujo completo de reservas públicas (`/reservar`)
- Panel admin completo con auth Supabase (`/admin`)
- Datos locales (seed) + sincronización real con Supabase cuando hay usuario
- WhatsApp + Google Calendar links
- POS / tickets básico
- Estructura lista para GitHub + Vercel (vercel.json ya existe)

## Branding & Diseño

Assets de referencia en `public/brand/` (copiados del brandbook anterior):
- `hero-main.jpeg`
- `logo-hero-vertical.jpeg`
- `dashboard-mock.jpeg`
- `brand-guidelines.jpeg`

Colores ya mapeados en Tailwind:
- `mint` = #43D9AD (teal principal)
- `gold` = #FF6B6B (coral acento)
- `ink`, `coal`, etc.

Estamos iterando parte por parte para que la interfaz se sienta exactamente como los mockups de alta fidelidad que diseñamos antes.

## Cómo correr (GitHub version)

1. `npm install`
2. `cp .env.example .env.local` (las keys de demo ya caen de respaldo)
3. `./ABRIR_APP.command` o `npm run dev`
4. Cliente: http://localhost:3000/reservar
5. Admin: http://localhost:3000/admin (usa Supabase Auth)

## Próximos pasos (con Grok)

- Alineación total de UI con el brand visual (landing, booking, admin)
- Mejoras de UX propuestas en el chat
- Nuevas features (ver lista abajo)
- Pulido para producción y deploy fácil en Vercel

---

# Citamo (contenido original)

Citamo es una agenda digital para negocios de servicios. Ayuda a gestionar citas, profesionales, clientes, POS, inventario y reportes.

## Qué incluye

- Página pública `/reservar` para elegir servicio, profesional, fecha y hora.
- Formulario de cliente con nombre, teléfono/WhatsApp y notas.
- Panel admin en `/admin` con login.
- Vista de citas por día, filtro por estado y filtro por profesional.
- Estados de cita: pendiente, confirmada, atendida y cancelada.
- CRUD de servicios: crear, editar, activar/inactivar y eliminar.
- CRUD de colaboradores (profesionales): crear, editar, activar/inactivar y eliminar.
- Botón de recordatorio por WhatsApp con `wa.me`.
- Botón para agendar cada cita en Google Calendar con evento prellenado.
- Diseño responsive para celular.
- SQL de Supabase con tablas: `services`, `barberos` (colaboradores), `clientes`, `citas`, `ventas`, etc. (los nombres de tabla se mantienen por compatibilidad).

## Ejecutar en local

1. Instala dependencias:

```bash
npm install
```

2. Crea tu archivo de variables:

```bash
cp .env.example .env.local
```

3. Edita `.env.local`:

```bash
VITE_SUPABASE_URL=https://TU-PROYECTO.supabase.co
VITE_SUPABASE_ANON_KEY=TU_PUBLISHABLE_KEY_O_ANON_KEY
```

4. Levanta la app:

```bash
npm run dev
```

5. Abre:

- Cliente: `http://localhost:3000/reservar`
- Admin: `http://localhost:3000/admin`
- Admin usa Supabase Auth con correo y contraseña.

## Configurar Supabase

1. Crea un proyecto en Supabase.
2. En Supabase, abre `SQL Editor`.
3. Copia y ejecuta el contenido de `supabase/schema.sql`.
4. Ve a `Project Settings > API`.
5. Copia `Project URL` en `VITE_SUPABASE_URL`.
6. Copia `publishable key` o `anon key` en `VITE_SUPABASE_ANON_KEY`.
7. Ejecuta `supabase/schema.sql` si faltan columnas o tablas.
8. Entra o crea cuenta desde `/admin` con Supabase Auth.

La app usa Supabase Auth y filtra clientes, citas y ventas por `user_id`. `localStorage` no se usa para datos de negocio.

## Google Calendar

En el panel admin, cada cita tiene un botón azul con icono de calendario. Al tocarlo, se abre Google Calendar con:

- Nombre del cliente.
- Servicio.
- Profesional.
- Teléfono.
- Notas.
- Fecha, hora y duración del servicio.

Para que las citas se creen automáticamente sin abrir Google Calendar, necesitas configurar OAuth en Google Cloud y guardar el token del negocio en el backend. Esta versión deja resuelto el flujo inmediato con enlace oficial de Google Calendar.

## Archivos principales

- `app/page.tsx`: portada con accesos.
- `app/reservar/page.tsx`: página pública de reservas.
- `app/admin/page.tsx`: login y panel administrativo.
- `components/booking-panel.tsx`: formulario de reserva.
- `components/admin-dashboard.tsx`: agenda, servicios, profesionales y WhatsApp.
- `lib/store.ts`: lógica de demo local.
- `supabase/schema.sql`: base de datos para producción.
