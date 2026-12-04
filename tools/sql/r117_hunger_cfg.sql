-- 117차: 관리자 설정 칸에 'hunger'(굶주림 간격 · 단계)를 더한다. 읽기(hm_config_get)는 원래부터 누구나 된다.
create or replace function public.hm_config_set(p_secret text, p_key text, p_data jsonb)
 returns jsonb
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
begin
  if not hm_secret_ok(p_secret) then return jsonb_build_object('error', 'denied'); end if;
  if p_key not in ('drops', 'bank', 'legal', 'ads', 'hunger') then return jsonb_build_object('error', 'bad'); end if;
  if length(p_data::text) > 200000 then return jsonb_build_object('error', 'big'); end if;
  insert into game_config(key, data, updated_at) values (p_key, p_data, now())
    on conflict (key) do update set data = excluded.data, updated_at = now();
  return jsonb_build_object('ok', true);
end $function$;
