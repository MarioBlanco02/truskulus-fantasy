-- Cierre anticipado de una votación: update jornadas set cierre_voto = now() where jornada = N;
alter table public.jornadas add column cierre_voto timestamptz;

alter policy votes_read on public.votes using (
  voter = auth.uid()
  or now() >= (select coalesce(j.cierre_voto, j.kickoff + interval '3 days') from public.jornadas j where j.jornada = votes.jornada));
alter policy votes_insert on public.votes with check (
  voter = auth.uid()
  and now() >= (select j.kickoff from public.jornadas j where j.jornada = votes.jornada)
  and now() < (select coalesce(j.cierre_voto, j.kickoff + interval '3 days') from public.jornadas j where j.jornada = votes.jornada)
  and (select m.player_id from public.members m where m.id = auth.uid()) not in (first, second, third));
alter policy votes_update on public.votes using (
  voter = auth.uid()
  and now() >= (select j.kickoff from public.jornadas j where j.jornada = votes.jornada)
  and now() < (select coalesce(j.cierre_voto, j.kickoff + interval '3 days') from public.jornadas j where j.jornada = votes.jornada));

create or replace function public.avisos_pendientes()
returns table (member_id uuid, player_id int, jornada int, tipo text, kickoff timestamptz)
language sql security definer stable set search_path = '' as $$
  with j as (select jo.jornada, jo.kickoff, now() - jo.kickoff as t, now() - coalesce(jo.cierre_voto, jo.kickoff + interval '3 days') as c from public.jornadas jo
             where extract(hour from now() at time zone 'Europe/Madrid') between 9 and 21),
  casos as (
    select jornada, kickoff, 'siete'        as tipo from j where t >= interval '-24 hours' and t < interval '-4 hours'
    union all select jornada, kickoff, 'siete_ultimo' from j where t >= interval '-3 hours'  and t < interval '-20 minutes'
    union all select jornada, kickoff, 'voto'         from j where t >= interval '48 hours'  and c < interval '-4 hours'
    union all select jornada, kickoff, 'voto_ultimo'  from j where t >= interval '0' and c >= interval '-3 hours' and c < interval '-20 minutes'
    union all select jornada, kickoff, 'cartas'       from j where c >= interval '0' and c < interval '24 hours')
  select m.id, m.player_id, c.jornada, c.tipo, c.kickoff
  from casos c cross join public.members m
  where exists (select 1 from public.avisos_moviles a where a.member_id = m.id)
    and not exists (select 1 from public.avisos_enviados e where e.member_id = m.id and e.jornada = c.jornada and e.tipo = c.tipo)
    and (c.tipo not like 'siete%' or not exists (select 1 from public.lineups l where l.member_id = m.id and l.jornada = c.jornada and l.confirmed))
    and (c.tipo not like 'voto%'  or not exists (select 1 from public.votes v where v.voter = m.id and v.jornada = c.jornada))
$$;
