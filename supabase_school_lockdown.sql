-- School privacy / abuse safeguard. Apply manually as the database owner
-- ONLY after confirming the project and that school mode is local.
-- Existing data is retained; administrator read/edit/delete RPCs are unchanged.
-- This disables BOTH anonymous and authenticated browser writes through legacy RPCs.
-- It is intentionally not a rate limiter: no public write means no registration spam
-- or untrusted client score submissions. Do not regrant until server-side checks exist.
begin;
revoke execute on function public.qarjy_register(uuid,text,text) from public, anon, authenticated;
revoke execute on function public.qarjy_submit_score(uuid,text,integer) from public, anon, authenticated;
-- Explicitly prevent old public RPCs from returning aggregate/student score data.
-- Admins still have qarjy_admin_data, qarjy_admin_page and qarjy_admin_stats.
revoke execute on function public.qarjy_total() from public, anon, authenticated;
revoke execute on function public.qarjy_leaders(text) from public, anon, authenticated;
commit;
-- Verify as DB owner; each row should show false for anon and authenticated.
select p.oid::regprocedure as rpc,
  has_function_privilege('anon',p.oid,'EXECUTE') as anon_can_execute,
  has_function_privilege('authenticated',p.oid,'EXECUTE') as authenticated_can_execute
from pg_proc p join pg_namespace n on n.oid=p.pronamespace
where n.nspname='public' and p.proname in ('qarjy_register','qarjy_submit_score','qarjy_total','qarjy_leaders');
