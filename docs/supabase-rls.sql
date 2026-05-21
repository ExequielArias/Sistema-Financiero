-- RLS checklist para el esquema real de Supabase.
--
-- Tablas informadas:
-- public."TipoMovimiento"
-- public."categoriaUsuario"
-- public.categorias
-- public.configuracion_usuario
-- public.movimiento
-- public.usuarios
--
-- IMPORTANTE:
-- Las tablas con mayusculas necesitan comillas dobles en SQL:
-- public."TipoMovimiento", public."categoriaUsuario".

-- 1) Diagnostico: ejecuta primero esta consulta y confirma los nombres exactos
-- de columnas. Esto es necesario para completar las policies de movimiento,
-- CategoriaUsuario y Categorias sin adivinar.

select
  table_schema,
  table_name,
  column_name,
  data_type
from information_schema.columns
where table_schema = 'public'
  and table_name in (
    'TipoMovimiento',
    'categoriaUsuario',
    'categorias',
    'configuracion_usuario',
    'movimiento',
    'usuarios'
  )
order by table_name, ordinal_position;

-- 2) Validacion de tablas esperadas.

do $$
begin
  if to_regclass('public."TipoMovimiento"') is null then
    raise exception 'Missing table: public."TipoMovimiento"';
  end if;

  if to_regclass('public."categoriaUsuario"') is null then
    raise exception 'Missing table: public."categoriaUsuario"';
  end if;

  if to_regclass('public.categorias') is null then
    raise exception 'Missing table: public.categorias';
  end if;

  if to_regclass('public.configuracion_usuario') is null then
    raise exception 'Missing table: public.configuracion_usuario';
  end if;

  if to_regclass('public.movimiento') is null then
    raise exception 'Missing table: public.movimiento';
  end if;

  if to_regclass('public.usuarios') is null then
    raise exception 'Missing table: public.usuarios';
  end if;
end $$;

-- 3) Habilitar RLS.

alter table public."TipoMovimiento" enable row level security;
alter table public."categoriaUsuario" enable row level security;
alter table public.categorias enable row level security;
alter table public.configuracion_usuario enable row level security;
alter table public.movimiento enable row level security;
alter table public.usuarios enable row level security;

-- 4) Policies seguras que ya podemos definir con alta confianza.

drop policy if exists "tipo_movimiento_select_authenticated" on public."TipoMovimiento";

create policy "tipo_movimiento_select_authenticated"
on public."TipoMovimiento" for select
to authenticated
using (true);

drop policy if exists "categorias_select_authenticated" on public.categorias;
drop policy if exists "categorias_insert_authenticated" on public.categorias;
drop policy if exists "categorias_update_linked" on public.categorias;

create policy "categorias_select_authenticated"
on public.categorias for select
to authenticated
using (true);

create policy "categorias_insert_authenticated"
on public.categorias for insert
to authenticated
with check (true);

create policy "categorias_update_linked"
on public.categorias for update
using (
  exists (
    select 1
    from public."categoriaUsuario" cu
    where cu."idCategoria" = categorias."idCategoria"
      and cu."idUsuario" = auth.uid()
  )
)
with check (
  exists (
    select 1
    from public."categoriaUsuario" cu
    where cu."idCategoria" = categorias."idCategoria"
      and cu."idUsuario" = auth.uid()
  )
);

drop policy if exists "categoria_usuario_select_own" on public."categoriaUsuario";
drop policy if exists "categoria_usuario_insert_own" on public."categoriaUsuario";
drop policy if exists "categoria_usuario_delete_own" on public."categoriaUsuario";

create policy "categoria_usuario_select_own"
on public."categoriaUsuario" for select
using ("idUsuario" = auth.uid());

create policy "categoria_usuario_insert_own"
on public."categoriaUsuario" for insert
with check ("idUsuario" = auth.uid());

create policy "categoria_usuario_delete_own"
on public."categoriaUsuario" for delete
using ("idUsuario" = auth.uid());

drop policy if exists "usuarios_select_own" on public.usuarios;
drop policy if exists "usuarios_insert_own" on public.usuarios;
drop policy if exists "usuarios_update_own" on public.usuarios;

create policy "usuarios_select_own"
on public.usuarios for select
using (id = auth.uid());

create policy "usuarios_insert_own"
on public.usuarios for insert
with check (id = auth.uid());

create policy "usuarios_update_own"
on public.usuarios for update
using (id = auth.uid())
with check (id = auth.uid());

drop policy if exists "configuracion_select_own" on public.configuracion_usuario;
drop policy if exists "configuracion_insert_own" on public.configuracion_usuario;
drop policy if exists "configuracion_update_own" on public.configuracion_usuario;

create policy "configuracion_select_own"
on public.configuracion_usuario for select
using (id_usuario = auth.uid());

create policy "configuracion_insert_own"
on public.configuracion_usuario for insert
with check (id_usuario = auth.uid());

create policy "configuracion_update_own"
on public.configuracion_usuario for update
using (id_usuario = auth.uid())
with check (id_usuario = auth.uid());

drop policy if exists "movimiento_select_own" on public.movimiento;
drop policy if exists "movimiento_insert_own" on public.movimiento;
drop policy if exists "movimiento_update_own" on public.movimiento;
drop policy if exists "movimiento_delete_own" on public.movimiento;

create policy "movimiento_select_own"
on public.movimiento for select
using ("idUsuario" = auth.uid());

create policy "movimiento_insert_own"
on public.movimiento for insert
with check ("idUsuario" = auth.uid());

create policy "movimiento_update_own"
on public.movimiento for update
using ("idUsuario" = auth.uid())
with check ("idUsuario" = auth.uid());

create policy "movimiento_delete_own"
on public.movimiento for delete
using ("idUsuario" = auth.uid());

-- Nota: no se habilita delete directo sobre public.categorias. Desde la app,
-- eliminar una categoria significa borrar la relacion en "categoriaUsuario".
