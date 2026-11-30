-- QARJY 4.0: non-destructive upgrade. Run after supabase_setup.sql.
begin;
create index if not exists qarjy_participant_date_idx on qarjy_private.participants (registered_at desc,id);
create index if not exists qarjy_score_date_idx on qarjy_private.scores (updated_at desc,participant_id,game);
create index if not exists qarjy_score_leader_idx on qarjy_private.scores (game,score desc,updated_at,participant_id) where approved;
create or replace function public.qarjy_admin_page(p_kind text,p_offset integer,p_limit integer,p_query text)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare n integer; off integer; q text; items jsonb; total bigint;
begin
 perform qarjy_private.require_admin();
 n:=least(500,greatest(1,coalesce(p_limit,50))); off:=greatest(0,coalesce(p_offset,0)); q:=left(lower(coalesce(p_query,'')),160);
 if p_kind='people' then
  select count(*) into total from qarjy_private.participants p where q='' or strpos(lower(p.last_name||' '||p.first_name),q)>0 or strpos(lower(p.first_name||' '||p.last_name),q)>0;
  select coalesce(jsonb_agg(to_jsonb(x) order by x.registered_at desc,x.id),'[]'::jsonb) into items from
   (select p.id,p.first_name,p.last_name,p.registered_at,p.blocked from qarjy_private.participants p where q='' or strpos(lower(p.last_name||' '||p.first_name),q)>0 or strpos(lower(p.first_name||' '||p.last_name),q)>0 order by p.registered_at desc,p.id limit n offset off) x;
 elsif p_kind='scores' then
  select count(*) into total from qarjy_private.scores;
  select coalesce(jsonb_agg(to_jsonb(x) order by x.updated_at desc,x.id,x.game),'[]'::jsonb) into items from
   (select p.id,p.first_name,p.last_name,s.game,s.score,s.approved,s.updated_at from qarjy_private.scores s join qarjy_private.participants p on p.id=s.participant_id order by s.updated_at desc,p.id,s.game limit n offset off) x;
 else raise exception 'Invalid kind';
 end if;
 return jsonb_build_object('items',items,'total',total);
end; $$;
create or replace function public.qarjy_admin_stats() returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
 perform qarjy_private.require_admin();
 return jsonb_build_object('participants',(select count(*) from qarjy_private.participants),'pending',(select count(*) from qarjy_private.scores where not approved),'approved',(select count(*) from qarjy_private.scores where approved));
end; $$;
revoke all on function public.qarjy_admin_page(text,integer,integer,text),public.qarjy_admin_stats() from public,anon,authenticated;
grant execute on function public.qarjy_admin_page(text,integer,integer,text),public.qarjy_admin_stats() to authenticated;
commit;
-- Old API is retained for compatibility. No participant records are changed.
