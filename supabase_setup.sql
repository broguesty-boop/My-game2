-- QARJY 3.0. Выполнить в SQL Editor как владелец базы. Безопасный повторный запуск.
begin;
create schema if not exists qarjy_private;
revoke all on schema qarjy_private from public, anon, authenticated;
create table if not exists qarjy_private.participants (
 id uuid primary key, first_name text not null, last_name text not null,
 registered_at timestamptz not null default now()
);
alter table qarjy_private.participants add column if not exists blocked boolean not null default false;
alter table qarjy_private.participants add column if not exists alias uuid not null default gen_random_uuid();
create table if not exists qarjy_private.admins (user_id uuid primary key references auth.users(id) on delete cascade);
create table if not exists qarjy_private.scores (
 participant_id uuid not null references qarjy_private.participants(id) on delete cascade,
 game text not null check (game in ('text.html','game2.html','game3.html','game4.html','qarjy_quest_deluxe.html')),
 score integer not null check(score between 0 and 10000),
 approved boolean not null default false,
 updated_at timestamptz not null default now(),
 primary key(participant_id,game)
);
alter table qarjy_private.participants enable row level security;
alter table qarjy_private.admins enable row level security;
alter table qarjy_private.scores enable row level security;
revoke all on all tables in schema qarjy_private from public, anon, authenticated;
create or replace function qarjy_private.require_admin() returns void language plpgsql stable security definer set search_path='' as $$
begin
 if auth.uid() is null or not exists(select 1 from qarjy_private.admins where user_id=auth.uid()) then
  raise exception 'Forbidden' using errcode='42501';
 end if;
end; $$;
revoke all on function qarjy_private.require_admin() from public, anon, authenticated;
create or replace function public.qarjy_total() returns bigint language sql stable security definer set search_path='' as $$
 select count(*) from qarjy_private.participants;
$$;
create or replace function public.qarjy_register(p_id uuid,p_first text,p_last text) returns bigint language plpgsql security definer set search_path='' as $$
begin
 p_first:=trim(p_first); p_last:=trim(p_last);
 if p_id is null or p_first is null or p_last is null or char_length(p_first) not between 1 and 80 or char_length(p_last) not between 1 and 80 or p_first !~ '^[[:alpha:]][[:alpha:] .’''–-]*$' or p_last !~ '^[[:alpha:]][[:alpha:] .’''–-]*$' then raise exception 'Invalid participant'; end if;
 insert into qarjy_private.participants(id,first_name,last_name) values(p_id,p_first,p_last) on conflict(id) do nothing;
 if exists(select 1 from qarjy_private.participants where id=p_id and blocked) then raise exception 'Blocked'; end if;
 return (select count(*) from qarjy_private.participants);
end; $$;
create or replace function public.qarjy_submit_score(p_id uuid,p_game text,p_score integer) returns boolean language plpgsql security definer set search_path='' as $$
begin
 if p_score is null or p_score not between 0 and 10000 then raise exception 'Invalid score'; end if;
 if not exists(select 1 from qarjy_private.participants where id=p_id and not blocked) then raise exception 'Unknown participant'; end if;
 insert into qarjy_private.scores as s(participant_id,game,score) values(p_id,p_game,p_score)
 on conflict(participant_id,game) do update set score=excluded.score,approved=false,updated_at=now() where excluded.score>s.score;
 return true;
end; $$;
create or replace function public.qarjy_leaders(p_game text) returns table(alias text,score integer) language sql stable security definer set search_path='' as $$
 select 'Игрок '||left(p.alias::text,8),s.score from qarjy_private.scores s join qarjy_private.participants p on p.id=s.participant_id
 where s.game=p_game and s.approved and not p.blocked order by s.score desc,s.updated_at asc,p.alias limit 100;
$$;
create or replace function public.qarjy_admin_data() returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
 perform qarjy_private.require_admin();
 return jsonb_build_object('participants',coalesce((select jsonb_agg(to_jsonb(p) order by p.registered_at desc) from qarjy_private.participants p),'[]'::jsonb),
 'scores',coalesce((select jsonb_agg(jsonb_build_object('id',p.id,'first_name',p.first_name,'last_name',p.last_name,'game',s.game,'score',s.score,'approved',s.approved) order by s.updated_at desc) from qarjy_private.scores s join qarjy_private.participants p on p.id=s.participant_id),'[]'::jsonb));
end; $$;
create or replace function public.qarjy_admin_block(p_id uuid,p_block boolean) returns boolean language plpgsql security definer set search_path='' as $$
begin perform qarjy_private.require_admin(); update qarjy_private.participants set blocked=p_block where id=p_id; return found; end; $$;
create or replace function public.qarjy_admin_edit(p_id uuid,p_first text,p_last text) returns boolean language plpgsql security definer set search_path='' as $$
begin perform qarjy_private.require_admin();
 if p_first is null or p_last is null or char_length(trim(p_first)) not between 1 and 80 or char_length(trim(p_last)) not between 1 and 80 or p_first !~ '^[[:alpha:]][[:alpha:] .’''–-]*$' or p_last !~ '^[[:alpha:]][[:alpha:] .’''–-]*$' then raise exception 'Invalid name'; end if;
 update qarjy_private.participants set first_name=trim(p_first),last_name=trim(p_last) where id=p_id; return found; end; $$;
create or replace function public.qarjy_admin_delete(p_id uuid) returns boolean language plpgsql security definer set search_path='' as $$
begin perform qarjy_private.require_admin(); delete from qarjy_private.participants where id=p_id; return found; end; $$;
create or replace function public.qarjy_admin_review(p_id uuid,p_game text,p_score integer,p_approve boolean) returns boolean language plpgsql security definer set search_path='' as $$
begin perform qarjy_private.require_admin(); update qarjy_private.scores set approved=p_approve where participant_id=p_id and game=p_game and score=p_score;
 if not found then raise exception 'Score changed: refresh'; end if; return true; end; $$;
create or replace function public.qarjy_admin_remove_score(p_id uuid,p_game text) returns boolean language plpgsql security definer set search_path='' as $$
begin perform qarjy_private.require_admin(); delete from qarjy_private.scores where participant_id=p_id and game=p_game; return found; end; $$;
revoke all on function public.qarjy_total(),public.qarjy_register(uuid,text,text),public.qarjy_submit_score(uuid,text,integer),public.qarjy_leaders(text),public.qarjy_admin_data(),public.qarjy_admin_block(uuid,boolean),public.qarjy_admin_edit(uuid,text,text),public.qarjy_admin_delete(uuid),public.qarjy_admin_review(uuid,text,integer,boolean),public.qarjy_admin_remove_score(uuid,text) from public,anon,authenticated;
grant execute on function public.qarjy_total(),public.qarjy_register(uuid,text,text),public.qarjy_submit_score(uuid,text,integer),public.qarjy_leaders(text) to anon,authenticated;
grant execute on function public.qarjy_admin_data(),public.qarjy_admin_block(uuid,boolean),public.qarjy_admin_edit(uuid,text,text),public.qarjy_admin_delete(uuid),public.qarjy_admin_review(uuid,text,integer,boolean),public.qarjy_admin_remove_score(uuid,text) to authenticated;
commit;
-- Создайте пользователя в Authentication > Users; скопируйте его UUID.
-- Выполните отдельно: insert into qarjy_private.admins(user_id) values ('ВАШ_UUID');
-- Пароль выбирается в Authentication, а не в исходниках. Отключите публичную регистрацию Auth.
-- Перед массовым использованием: CAPTCHA/серверные лимиты, проверка правовых требований и серверная проверка результатов.
