-- 225차 판매를 맡은 권속 PK: 마을 밖(safe 2 — 악마가 다니는 곳)에서 장사하는 권속은 다른 영혼이 칠 수 있다.
-- 쓰러지면 판매가 끝나고 물건은 하나도 잃지 않고 모두 주인의 보관 우리로 (224차와 같다) · 권속은 쓰러진다 (게임 여섯 시간 뒤 스스로 일어선다).
-- 체력은 서버가 센다 (치는 기기가 마음대로 줄이지 못하게): 그 층 정예 악마의 1.2~1.6배 · 한 대에 최대치의 1/4까지 · 0.35초에 한 대 · 5분 맞지 않으면 다시 가득.
-- 226차: 치는 사람이 정말 그 권속 곁(같은 구역 · 무기가 닿는 거리)에 있는지는 실시간 서버가 아는 자리로 본다 (Vercel 함수 api/stallhit 만 부를 수 있다).

alter table public.hm_stalls add column if not exists hp int;            -- 남은 체력 (처음 맞을 때 정한다 · null = 가득)
alter table public.hm_stalls add column if not exists hit_at timestamptz;  -- 마지막으로 맞은 때

-- 226차: 체력은 그 층 들판 악마(정예)의 체력을 잣대로 — 문지기 1.6배 · 배급원 1.2배 · 아큐버스 1.4배 (얕은 층에서 너무 질기지도, 깊은 층에서 금방 쓰러지지도 않게)
--   1~20층 정예 평균 체력 (게임 hell.ts 의 들판 악마 체력 · 층 곡선으로 셈한 값) — 그 아래는 층마다 3%씩
create or replace function public.hm_stall_hp_max(p_merc text, p_zone text) returns int language sql immutable set search_path to 'public' as $$
  with f as (select greatest(1, coalesce(nullif(substring(coalesce(p_zone, '') from '^hell-(\d+)'), '')::int, 1)) as n),
  e as (select case when n <= 20 then (array[859,1064,1072,1303,1559,1938,2559,3064,3278,6779,9225,12061,18139,14561,15366,15874,16390,16915,17448,17989])[n]
                    else round(17989 * power(1.03, n - 20)) end as hp from f)
  select round(hp * case p_merc when 'gate' then 1.6 when 'ration' then 1.2 else 1.4 end)::int from e
$$;

-- 가판 한 줄 (hp = 남은 체력 몫 0~1 — 5분 넘게 맞지 않았으면 가득)
create or replace function public.hm_stall_row(s hm_stalls) returns jsonb language sql stable security definer set search_path to 'public' as $$
  select jsonb_build_object('id', s.id, 'kind', s.kind, 'key', s.key, 'cage', s.cage, 'qty', s.qty, 'pb', s.pb, 'cur', s.cur, 'name', s.name, 'seller', s.seller,
    'user', (select username from players where id = s.player), 'zone', s.zone, 'x', s.x, 'y', s.y, 'merc', s.merc, 'mname', s.mname, 'mk', s.mk, 'safe', s.safe,
    'hp', case when s.hp is null or s.hit_at is null or s.hit_at < now() - interval '5 minutes' then 1 else round(greatest(0, s.hp)::numeric / hm_stall_hp_max(s.merc, s.zone), 3) end,
    'until', case when s.until is null then null else floor(extract(epoch from s.until) * 1000) end)
$$;

-- 친다 (226차: 게임 기기가 직접 부르지 못한다 — Vercel 함수가 실시간 서버에 '친 사람의 지금 자리'를 묻고 서버 비밀과 함께 넘긴다)
-- p_zone · p_x · p_y = 실시간 서버가 아는 친 사람의 구역 방 · 자리, p_age = 그 자리를 알린 지 몇 ms, p_reach = 무기가 닿는 거리
-- { ok, hp(0~1), dead, by } · 끝났으면 gone · 마을 안이면 safe · 내 것이면 mine · 멀면 far · 다른 구역이면 zone · 자리가 오래됐으면 stale
create or replace function public.hm_stall_hit(p_secret text, p_token text, p_id bigint, p_dmg int, p_zone text, p_x real, p_y real, p_reach real default 2, p_age int default 0)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare me uuid; s hm_stalls%rowtype; mx int; left_hp int; d int; who text; reach real;
begin
  if not hm_secret_ok(p_secret) then return jsonb_build_object('ok', false, 'error', 'denied'); end if;
  me := case when coalesce(p_token, '') = '' then null else hm_player_of(p_token) end;
  if me is null then return jsonb_build_object('ok', false, 'error', 'login'); end if;
  select * into s from hm_stalls where id = p_id and kind = 'merc' for update;
  if not found then return jsonb_build_object('ok', false, 'error', 'gone'); end if;
  if s.player = me then return jsonb_build_object('ok', false, 'error', 'mine'); end if;
  if s.safe < 2 then return jsonb_build_object('ok', false, 'error', 'safe'); end if;
  if regexp_replace(coalesce(p_zone, ''), '~.*$', '') <> s.zone then return jsonb_build_object('ok', false, 'error', 'zone'); end if;
  if coalesce(p_age, 999999) > 20000 then return jsonb_build_object('ok', false, 'error', 'stale'); end if;
  reach := least(12, greatest(1.6, coalesce(p_reach, 2)));
  if p_x is null or p_y is null or sqrt(power(p_x - s.x, 2) + power(p_y - s.y, 2)) > reach + 1.5 then return jsonb_build_object('ok', false, 'error', 'far'); end if;
  if not hm_stall_check(s.id) then return jsonb_build_object('ok', false, 'error', 'gone'); end if; -- 그사이 악마에게 쓰러졌거나 기한이 지났다
  select * into s from hm_stalls where id = p_id;
  mx := hm_stall_hp_max(s.merc, s.zone);
  left_hp := case when s.hp is null or s.hit_at is null or s.hit_at < now() - interval '5 minutes' then mx else s.hp end;
  if s.hit_at is not null and s.hit_at > now() - interval '350 milliseconds' then
    return jsonb_build_object('ok', true, 'hp', round(left_hp::numeric / mx, 3), 'dead', false, 'skip', true); -- 너무 빠른 한 대는 세지 않는다
  end if;
  d := greatest(1, least(coalesce(p_dmg, 0), ceil(mx / 4.0)::int));
  left_hp := left_hp - d;
  if left_hp > 0 then
    update hm_stalls set hp = left_hp, hit_at = now() where id = s.id;
    return jsonb_build_object('ok', true, 'hp', round(left_hp::numeric / mx, 3), 'dead', false);
  end if;
  -- 쓰러졌다: 판매가 끝나고 물건은 모두 주인에게 (치는 이에게 떨어지지 않는다)
  select coalesce(nullif(btrim(name), ''), username) into who from players where id = me;
  delete from hm_stalls where id = s.id returning * into s;
  if s.qty > 0 then perform hm_rental_post(s.player, 'return', jsonb_build_object('key', s.key, 'cage', s.cage, 'qty', s.qty, 'name', s.name, 'stall', s.kind)); end if;
  perform hm_rental_post(s.player, 'stallend', jsonb_build_object('kind', s.kind, 'why', 'pk', 'key', s.key, 'name', s.name, 'back', s.qty, 'lost', 0, 'dead', true,
    'mname', s.mname, 'merc', s.merc, 'mk', s.mk, 'zone', s.zone, 'by', left(coalesce(who, ''), 24)));
  return jsonb_build_object('ok', true, 'hp', 0, 'dead', true, 'by', left(coalesce(who, ''), 24), 'owner', s.seller, 'mname', s.mname);
end $$;

revoke all on function public.hm_stall_hp_max(text, text) from public, anon, authenticated;
grant execute on function public.hm_stall_hit(text, text, bigint, int, text, real, real, real, int) to anon, authenticated; -- 서버 비밀(hm_secret_ok)이 있어야 친다
revoke all on function public.hm_stall_row(hm_stalls) from public, anon, authenticated; -- 안쪽에서만 쓴다 (다시 만들어도 그대로)
