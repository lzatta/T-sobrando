-- Corrige avisos de segurança reportados pelo Supabase (get_advisors):
-- 1. search_path mutável em handle_updated_at
-- 2. handle_new_user e rls_auto_enable chamáveis via RPC por anon/authenticated
--    (ambas só devem rodar via trigger, nunca via chamada direta)

alter function public.handle_updated_at() set search_path = public;

revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.rls_auto_enable() from public, anon, authenticated;
