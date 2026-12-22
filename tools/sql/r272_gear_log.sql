-- 272차: 장비 기록 — 더스팅(강화) · 박살 · 내구 20/10/3% 문턱 · 수리 · 합련 · 한 시간치 닳음.
-- 게임이 조용히 올리고, 문제가 생겼을 때 관리자가 SQL로만 본다 (게임 키로는 읽을 수 없다 — save_history와 같다).
--   kind: 'enh' 더스팅 한 번 · 'break' 박살 · 'low' 문턱 · 'fix' 수리 · 'hap' 합련 · 'wear' 한 시간치 닳음
--   d: 그때의 수치 (d0 · d1 내구 전후, m 최대, l0 · l1 줄어든 최대 내구 %p, to 도전한 강, p 확률 %, ok, w 세계, z 구역, f 층,
--      hid 탭이 숨어 있었나, cu 자리 비운 동안을 셈하는 중이었나, wear 줄은 n 닳은 칸 · h 숨은 사이 · c 셈하는 사이 · min 몇 분치)
-- 계정마다 180일 · 하루 3,000줄까지.
create table if not exists public.gear_log (
  id bigserial primary key,
  player_id uuid not null references public.players(id) on delete cascade,
  at timestamptz not null,                 -- 기기에서 일어난 때 (기기 시계가 크게 어긋났으면 받은 때)
  got_at timestamptz not null default now(),
  kind text not null,
  item text not null,
  d jsonb
);
create index if not exists gear_log_player_at on public.gear_log (player_id, at desc);
create index if not exists gear_log_player_item on public.gear_log (player_id, item, at desc);
alter table public.gear_log enable row level security; -- 정책 없음 = 익명 · 로그인 키 모두 읽기 · 쓰기 불가 (security definer 함수만)

create or replace function public.hm_gear_log(p_token text, p_rows jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare pid uuid; r jsonb; t timestamptz; n int := 0; today int;
begin
  pid := case when coalesce(p_token, '') = '' then null else hm_player_of(p_token) end;
  if pid is null then return jsonb_build_object('error', 'session'); end if;
  if p_rows is null or jsonb_typeof(p_rows) <> 'array' or jsonb_array_length(p_rows) > 50 or pg_column_size(p_rows) > 40000 then
    return jsonb_build_object('error', 'bad');
  end if;
  select count(*) into today from gear_log where player_id = pid and got_at > now() - interval '1 day';
  if today >= 3000 then return jsonb_build_object('ok', true, 'n', 0, 'full', true); end if; -- 넘치면 받은 척 버린다 (기기의 줄이 막히지 않게)
  for r in select value from jsonb_array_elements(p_rows) loop
    exit when today + n >= 3000;
    continue when jsonb_typeof(r) <> 'object'
      or coalesce(r ->> 'k', '') not in ('enh', 'break', 'low', 'fix', 'hap', 'wear')
      or length(coalesce(r ->> 'i', '')) not between 1 and 80
      or (r ? 'd' and (jsonb_typeof(r -> 'd') <> 'object' or pg_column_size(r -> 'd') > 800));
    t := case when jsonb_typeof(r -> 't') = 'number' then to_timestamp(least(greatest((r ->> 't')::double precision, 0), 4102444800000) / 1000.0) else now() end;
    if t > now() + interval '10 minutes' or t < now() - interval '30 days' then t := now(); end if;
    insert into gear_log (player_id, at, kind, item, d) values (pid, t, r ->> 'k', r ->> 'i', r -> 'd');
    n := n + 1;
  end loop;
  delete from gear_log where player_id = pid and at < now() - interval '180 days';
  return jsonb_build_object('ok', true, 'n', n);
end $$;
revoke all on function public.hm_gear_log(text, jsonb) from public;
grant execute on function public.hm_gear_log(text, jsonb) to anon, authenticated;

-- 관리자 조회 예 (SQL 편집기에서):
--   select g.at, g.kind, g.item, g.d from gear_log g join players p on p.id = g.player_id
--   where p.username = 'system2' and g.item like 'usurperblade%' order by g.at desc limit 200;
