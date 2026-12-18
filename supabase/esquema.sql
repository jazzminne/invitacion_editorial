-- =====================================================================
--  INVITACIONES DIGITALES · Base de datos en Supabase
--  Pégalo completo en: Supabase → SQL Editor → New query → Run
--  Se puede volver a correr sin perder datos.
--
--  Seguridad: las tablas están cerradas (RLS sin políticas). La página
--  solo puede usar tres funciones:
--    · invitado()  → datos de UN invitado, si se conoce su código
--    · confirmar() → guardar o cambiar una confirmación
--    · panel()     → todo lo del evento, solo con la contraseña del panel
-- =====================================================================

create extension if not exists pgcrypto with schema extensions;

-- ---------- Tablas ----------

create table if not exists public.eventos (
  id text primary key check (id ~ '^[a-z0-9-]{3,60}$'),   -- igual que la carpeta del evento
  nombre text not null,                                     -- "Valentina & Sebastián"
  clave_panel text not null,                                -- contraseña cifrada (no se guarda tal cual)
  max_acompanantes_general int not null default 3 check (max_acompanantes_general between 0 and 20),
  creado timestamptz not null default now()
);

create table if not exists public.invitados (
  evento text not null references public.eventos (id) on delete cascade,
  codigo text not null default substr(md5(gen_random_uuid()::text), 1, 6),  -- se genera solo
  nombre text not null check (char_length(nombre) between 1 and 80),
  lugares int not null default 1 check (lugares between 1 and 30),
  telefono text not null default '',
  primary key (evento, codigo)
);

create table if not exists public.confirmaciones (
  id bigint generated always as identity primary key,
  evento text not null references public.eventos (id) on delete cascade,
  codigo text,            -- invitado con link personal
  libre_id text,          -- quien confirmó desde el link general
  nombre text not null,
  asiste boolean not null,
  personas int not null,
  acompanantes int not null,
  restricciones text not null default '',
  actualizado timestamptz not null default now(),
  unique (evento, codigo),
  unique (evento, libre_id),
  foreign key (evento, codigo) references public.invitados (evento, codigo) on delete cascade,
  check ((codigo is null) <> (libre_id is null))
);

alter table public.eventos enable row level security;
alter table public.invitados enable row level security;
alter table public.confirmaciones enable row level security;
revoke all on public.eventos, public.invitados, public.confirmaciones from anon, authenticated;

-- ---------- Datos de un invitado (al abrir su link) ----------

create or replace function public.invitado(p_evento text, p_codigo text)
returns json
language sql stable security definer
set search_path = ''
as $$
  select json_build_object(
    'nombre', i.nombre,
    'lugares', i.lugares,
    'respuesta', (
      select json_build_object(
        'va', case when c.asiste then 'si' else 'no' end,
        'cuantos', c.personas, 'acompanantes', c.acompanantes,
        'restricciones', c.restricciones, 'nombre', c.nombre)
      from public.confirmaciones c
      where c.evento = i.evento and c.codigo = i.codigo))
  from public.invitados i
  where i.evento = p_evento and i.codigo = p_codigo;
$$;

-- ---------- Guardar o cambiar una confirmación ----------

create or replace function public.confirmar(
  p_evento text,
  p_codigo text,
  p_libre_id text,
  p_nombre text,
  p_asiste boolean,
  p_acompanantes int default 0,
  p_restricciones text default ''
)
returns json
language plpgsql security definer
set search_path = ''
as $$
declare
  v_personal boolean := nullif(btrim(coalesce(p_codigo, '')), '') is not null;
  v_max int;
  v_nombre text;
  v_acomp int;
  v_restr text;
begin
  if p_asiste is null then raise exception 'asiste'; end if;

  if v_personal then
    -- El nombre y el máximo de lugares salen de la lista, no de lo que mande la página
    select i.lugares - 1, i.nombre into v_max, v_nombre
    from public.invitados i where i.evento = p_evento and i.codigo = p_codigo;
    if not found then raise exception 'codigo'; end if;
  else
    select e.max_acompanantes_general into v_max from public.eventos e where e.id = p_evento;
    if not found then raise exception 'evento'; end if;
    if coalesce(p_libre_id, '') !~ '^[a-z0-9]{8,40}$' then raise exception 'id'; end if;
    v_nombre := left(regexp_replace(btrim(coalesce(p_nombre, '')), '\s+', ' ', 'g'), 80);
    if char_length(v_nombre) < 2 then raise exception 'nombre'; end if;
    -- Freno contra relleno masivo desde el link general
    if (select count(*) from public.confirmaciones c where c.evento = p_evento and c.libre_id is not null) >= 1000
       and not exists (select 1 from public.confirmaciones c where c.evento = p_evento and c.libre_id = p_libre_id) then
      raise exception 'limite';
    end if;
  end if;

  v_acomp := case when p_asiste then least(greatest(coalesce(p_acompanantes, 0), 0), v_max) else 0 end;
  v_restr := case when p_asiste then left(btrim(coalesce(p_restricciones, '')), 160) else '' end;

  if v_personal then
    insert into public.confirmaciones (evento, codigo, nombre, asiste, personas, acompanantes, restricciones)
    values (p_evento, p_codigo, v_nombre, p_asiste, case when p_asiste then 1 + v_acomp else 0 end, v_acomp, v_restr)
    on conflict (evento, codigo) do update
      set nombre = excluded.nombre, asiste = excluded.asiste, personas = excluded.personas,
          acompanantes = excluded.acompanantes, restricciones = excluded.restricciones, actualizado = now();
  else
    insert into public.confirmaciones (evento, libre_id, nombre, asiste, personas, acompanantes, restricciones)
    values (p_evento, p_libre_id, v_nombre, p_asiste, case when p_asiste then 1 + v_acomp else 0 end, v_acomp, v_restr)
    on conflict (evento, libre_id) do update
      set nombre = excluded.nombre, asiste = excluded.asiste, personas = excluded.personas,
          acompanantes = excluded.acompanantes, restricciones = excluded.restricciones, actualizado = now();
  end if;

  return json_build_object('ok', true,
    'personas', case when p_asiste then 1 + v_acomp else 0 end,
    'acompanantes', v_acomp);
end;
$$;

-- ---------- Panel de los novios (con contraseña) ----------

create or replace function public.panel(p_evento text, p_clave text)
returns json
language plpgsql security definer
set search_path = ''
as $$
declare
  v_hash text;
  v_nombre text;
begin
  select e.clave_panel, e.nombre into v_hash, v_nombre from public.eventos e where e.id = p_evento;
  if v_hash is null or extensions.crypt(coalesce(p_clave, ''), v_hash) <> v_hash then
    perform pg_sleep(1);  -- hace lento adivinar contraseñas
    raise exception 'clave';
  end if;

  return json_build_object(
    'evento', v_nombre,
    'invitados', coalesce((
      select json_agg(json_build_object(
        'codigo', i.codigo, 'nombre', i.nombre, 'lugares', i.lugares, 'telefono', i.telefono) order by i.nombre)
      from public.invitados i where i.evento = p_evento), '[]'::json),
    'respuestas', coalesce((
      select json_agg(json_build_object(
        'codigo', c.codigo, 'nombre', c.nombre, 'va', case when c.asiste then 'si' else 'no' end,
        'cuantos', c.personas, 'acompanantes', c.acompanantes,
        'restricciones', c.restricciones, 'fecha', c.actualizado) order by c.actualizado desc)
      from public.confirmaciones c where c.evento = p_evento), '[]'::json));
end;
$$;

-- ---------- Alta de eventos (solo tú, desde el SQL Editor) ----------

create or replace function public.crear_evento(p_id text, p_nombre text, p_clave text, p_max_acompanantes int default 3)
returns void
language sql security definer
set search_path = ''
as $$
  insert into public.eventos (id, nombre, clave_panel, max_acompanantes_general)
  values (p_id, p_nombre, extensions.crypt(p_clave, extensions.gen_salt('bf')), p_max_acompanantes)
  on conflict (id) do update
    set nombre = excluded.nombre,
        clave_panel = excluded.clave_panel,
        max_acompanantes_general = excluded.max_acompanantes_general;
$$;

-- ---------- Permisos ----------

revoke execute on function public.invitado(text, text) from public;
revoke execute on function public.confirmar(text, text, text, text, boolean, int, text) from public;
revoke execute on function public.panel(text, text) from public;
revoke execute on function public.crear_evento(text, text, text, int) from public, anon, authenticated;

grant execute on function public.invitado(text, text) to anon, authenticated;
grant execute on function public.confirmar(text, text, text, text, boolean, int, text) to anon, authenticated;
grant execute on function public.panel(text, text) to anon, authenticated;
