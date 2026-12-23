-- Cada rol se queda solo con los permisos que usa la app (las políticas RLS siguen aplicándose encima)
revoke all on public.members, public.lineups, public.votes, public.events, public.injuries, public.jornadas from anon;
grant select on public.jornadas to anon;
revoke delete, truncate, references, trigger on public.members, public.lineups, public.votes, public.events, public.injuries from authenticated;
revoke insert on public.members from authenticated;
revoke insert, update, delete, truncate, references, trigger on public.jornadas from authenticated;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
alter default privileges for role postgres in schema public revoke all on tables from anon, authenticated;
alter default privileges for role postgres in schema public revoke execute on functions from public, anon, authenticated;
