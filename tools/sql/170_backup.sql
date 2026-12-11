-- 170차 게임 백업: 관리자 페이지 '게임 백업' · 날마다 자동 백업이 부르는 DB 함수 ('DB 적용'으로만 적용)
-- 계정 저장본 · 설정 · 편지 · 길드 · 광고 · 송금 · 기록을 표마다 JSON으로 (세션 · 로그인 시도 · 메일 토큰 · 비밀값은 뺀다)
create or replace function public.hm_backup_export(p_secret text)
returns jsonb
language plpgsql
security definer
set search_path to 'public'
as $function$
declare
  t text;
  rows jsonb;
  out jsonb := '{}'::jsonb;
  counts jsonb := '{}'::jsonb;
begin
  if not hm_secret_ok(p_secret) then return jsonb_build_object('error', 'denied'); end if;
  foreach t in array array['players', 'save_history', 'game_config', 'letters', 'messages', 'reports', 'eco_days', 'graffiti', 'parcels', 'drops',
                           'world_counters', 'guilds', 'guild_members', 'guild_requests', 'trade_log', 'share_log', 'ads', 'remits'] loop
    if to_regclass('public.' || t) is not null then
      execute format('select coalesce(jsonb_agg(to_jsonb(x)), ''[]''::jsonb) from public.%I x', t) into rows;
      out := out || jsonb_build_object(t, rows);
      counts := counts || jsonb_build_object(t, jsonb_array_length(rows));
    end if;
  end loop;
  return jsonb_build_object('ok', true, 'at', now(), 'counts', counts, 'tables', out);
end $function$;
