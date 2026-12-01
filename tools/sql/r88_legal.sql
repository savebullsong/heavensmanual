-- 88차: 이용약관 · 개인정보처리방침 · 회사 정보 (관리자 페이지에서 고친다)
-- game_config 'legal' 칸을 저장할 수 있게 한다. 읽기(hm_config_get)는 원래부터 누구나 된다 — 약관 페이지가 이것을 읽는다.
-- 'DB 적용' 때 실행한다. 실행 전까지 약관 페이지는 코드에 들어 있는 기본 글을 보여 준다.
create or replace function public.hm_config_set(p_secret text, p_key text, p_data jsonb)
 returns jsonb
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
begin
  if not hm_secret_ok(p_secret) then return jsonb_build_object('error', 'denied'); end if;
  if p_key not in ('drops', 'bank', 'legal') then return jsonb_build_object('error', 'bad'); end if;
  if length(p_data::text) > 200000 then return jsonb_build_object('error', 'big'); end if;
  insert into game_config(key, data, updated_at) values (p_key, p_data, now())
    on conflict (key) do update set data = excluded.data, updated_at = now();
  return jsonb_build_object('ok', true);
end $function$;
