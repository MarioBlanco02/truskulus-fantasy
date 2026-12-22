-- Avisos en el móvil (notificaciones push). Nadie puede leer estas tablas desde la app: solo se usan a través de las funciones.
create extension if not exists pg_cron;
create extension if not exists pg_net;

create table public.avisos_moviles (
  endpoint   text primary key,
  member_id  uuid not null references public.members on delete cascade,
  p256dh     text not null,
  auth       text not null,
  created_at timestamptz not null default now()
);
create index avisos_moviles_member on public.avisos_moviles (member_id);

create table public.avisos_enviados (
  member_id uuid not null references public.members on delete cascade,
  jornada   int  not null,
  tipo      text not null,
  enviado   timestamptz not null default now(),
  primary key (member_id, jornada, tipo)
);

create table public.avisos_config (                       -- una sola fila; las claves las crea la función "avisos" la primera vez
  id            boolean primary key default true check (id),
  vapid_publica text,
  vapid_privada jsonb,
  secreto       text not null default encode(extensions.gen_random_bytes(32), 'hex')
);
insert into public.avisos_config default values;

alter table public.avisos_moviles  enable row level security;
alter table public.avisos_enviados enable row level security;
alter table public.avisos_config   enable row level security;
revoke all on public.avisos_moviles, public.avisos_enviados, public.avisos_config from anon, authenticated;
grant select, insert, update, delete on public.avisos_moviles, public.avisos_enviados, public.avisos_config to service_role;

create function public.clave_avisos() returns text
language sql security definer stable set search_path = '' as
$$ select vapid_publica from public.avisos_config $$;

create function public.guardar_aviso(p_endpoint text, p_p256dh text, p_auth text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'sin sesión'; end if;
  if length(p_endpoint) > 1000 or length(p_p256dh) > 200 or length(p_auth) > 100
     or p_endpoint !~ '^https://(fcm\.googleapis\.com|web\.push\.apple\.com|[a-z0-9.-]+\.push\.apple\.com|updates\.push\.services\.mozilla\.com|[a-z0-9-]+\.notify\.windows\.com)/'
  then raise exception 'dirección no válida'; end if;
  insert into public.avisos_moviles (endpoint, member_id, p256dh, auth) values (p_endpoint, auth.uid(), p_p256dh, p_auth)
  on conflict (endpoint) do update set member_id = excluded.member_id, p256dh = excluded.p256dh, auth = excluded.auth;
  delete from public.avisos_moviles where endpoint in (    -- como mucho, 5 móviles por persona
    select endpoint from public.avisos_moviles where member_id = auth.uid() order by created_at desc offset 5);
end $$;

create function public.quitar_aviso(p_endpoint text) returns void
language sql security definer set search_path = '' as
$$ delete from public.avisos_moviles where endpoint = p_endpoint and member_id = auth.uid() $$;

-- A quién toca avisar ahora mismo y de qué. Entre las 9:00 y las 22:00 de Madrid, y cada aviso una sola vez
create function public.avisos_pendientes()
returns table (member_id uuid, player_id int, jornada int, tipo text, kickoff timestamptz)
language sql security definer stable set search_path = '' as $$
  with j as (select jo.jornada, jo.kickoff, now() - jo.kickoff as t from public.jornadas jo
             where extract(hour from now() at time zone 'Europe/Madrid') between 9 and 21),
  casos as (
    select jornada, kickoff, 'siete'        as tipo from j where t >= interval '-24 hours' and t < interval '-4 hours'
    union all select jornada, kickoff, 'siete_ultimo' from j where t >= interval '-3 hours'  and t < interval '-20 minutes'
    union all select jornada, kickoff, 'voto'         from j where t >= interval '48 hours'  and t < interval '68 hours'
    union all select jornada, kickoff, 'voto_ultimo'  from j where t >= interval '69 hours'  and t < interval '71 hours 40 minutes'
    union all select jornada, kickoff, 'cartas'       from j where t >= interval '72 hours 10 minutes' and t < interval '96 hours')
  select m.id, m.player_id, c.jornada, c.tipo, c.kickoff
  from casos c cross join public.members m
  where exists (select 1 from public.avisos_moviles a where a.member_id = m.id)
    and not exists (select 1 from public.avisos_enviados e where e.member_id = m.id and e.jornada = c.jornada and e.tipo = c.tipo)
    and (c.tipo not like 'siete%' or not exists (select 1 from public.lineups l where l.member_id = m.id and l.jornada = c.jornada and l.confirmed))
    and (c.tipo not like 'voto%'  or not exists (select 1 from public.votes v where v.voter = m.id and v.jornada = c.jornada))
$$;

create function public.lanzar_avisos() returns void
language plpgsql security definer set search_path = '' as $$
begin
  if exists (select 1 from public.avisos_pendientes()) then
    perform net.http_post(
      url := 'https://oxbjflzjyupnuqqmjiuc.supabase.co/functions/v1/avisos',
      headers := jsonb_build_object('Content-Type', 'application/json', 'x-avisos', (select secreto from public.avisos_config)),
      body := '{"accion":"enviar"}'::jsonb, timeout_milliseconds := 30000);
  end if;
end $$;

revoke execute on function public.clave_avisos(), public.guardar_aviso(text, text, text), public.quitar_aviso(text),
  public.avisos_pendientes(), public.lanzar_avisos() from public, anon, authenticated;
grant execute on function public.clave_avisos(), public.guardar_aviso(text, text, text), public.quitar_aviso(text) to authenticated;
grant execute on function public.avisos_pendientes() to service_role;

select cron.schedule('avisos-truskulus', '*/10 * * * *', 'select public.lanzar_avisos()');
