-- =====================================================================
--  ALTA DE UN EVENTO + SUS INVITADOS
--  Copia este archivo para cada venta y cambia los datos.
--  Supabase → SQL Editor → New query → pega → Run
-- =====================================================================

-- 1) El evento: id (= nombre de la carpeta), nombre, contraseña del panel,
--    y cuántos acompañantes puede poner alguien que abra el link general.
select public.crear_evento('valentina-y-sebastian', 'Valentina & Sebastián', 'CAMBIA-ESTA-CLAVE', 3);

-- 2) Invitados. El código del link se genera solo si no lo pones.
--    (Aquí van con código fijo para que funcionen los links de la demo.)
insert into public.invitados (evento, codigo, nombre, lugares, telefono) values
  ('valentina-y-sebastian', 'v7k2', 'Familia Pérez',  4, ''),
  ('valentina-y-sebastian', 'r4m9', 'Tía Rosa',       1, ''),
  ('valentina-y-sebastian', 'j3q8', 'Juan y Laura',   2, ''),
  ('valentina-y-sebastian', 'd5w1', 'Daniela Ortiz',  2, '')
on conflict (evento, codigo) do update
  set nombre = excluded.nombre, lugares = excluded.lugares, telefono = excluded.telefono;

-- Para un evento real, sin códigos (se generan solos):
-- insert into public.invitados (evento, nombre, lugares, telefono) values
--   ('boda-karla-y-pedro', 'Familia Gómez', 5, '5213312345678'),
--   ('boda-karla-y-pedro', 'Tío Beto',      1, '');
