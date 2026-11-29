-- Выполнить в SQL Editor нового проекта Supabase. Имена НЕ доступны публично.
begin;
create schema if not exists qarjy_private;
revoke all on schema qarjy_private from public, anon, authenticated;
create table if not exists qarjy_private.participants (
  id uuid primary key, first_name text not null, last_name text not null,
  registered_at timestamptz not null default now()
);
alter table qarjy_private.participants enable row level security;
revoke all on qarjy_private.participants from public, anon, authenticated;
create or replace function public.qarjy_total() returns bigint
language sql stable security definer set search_path = '' as $$
  select count(*) from qarjy_private.participants;
$$;
create or replace function public.qarjy_register(p_id uuid, p_first text, p_last text) returns bigint
language plpgsql security definer set search_path = '' as $$
begin
  p_first := trim(p_first); p_last := trim(p_last);
  if p_id is null or p_first is null or p_last is null or char_length(p_first) not between 1 and 80 or char_length(p_last) not between 1 and 80 then
    raise exception 'Invalid participant';
  end if;
  insert into qarjy_private.participants(id,first_name,last_name) values(p_id,p_first,p_last) on conflict(id) do nothing;
  return (select count(*) from qarjy_private.participants);
end;
$$;
revoke all on function public.qarjy_total() from public;
revoke all on function public.qarjy_register(uuid,text,text) from public;
grant execute on function public.qarjy_total() to anon, authenticated;
grant execute on function public.qarjy_register(uuid,text,text) to anon, authenticated;
commit;
-- Администратор: запрос для списка и экспорта CSV (SQL Editor):
-- select last_name, first_name, registered_at from qarjy_private.participants order by registered_at desc;
