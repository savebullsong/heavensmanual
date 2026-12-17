-- 225차 판매를 맡은 권속 PK: 마을 밖(safe 2 — 악마가 다니는 곳)에서 장사하는 권속은 다른 영혼이 칠 수 있다.
-- 쓰러지면 판매가 끝나고 물건은 하나도 잃지 않고 모두 주인의 보관 우리로 (224차와 같다) · 권속은 쓰러진다 (게임 여섯 시간 뒤 스스로 일어선다).
-- 체력은 서버가 센다 (치는 기기가 마음대로 줄이지 못하게): 한 대에 최대치의 1/4까지 · 0.35초에 한 대 · 5분 맞지 않으면 다시 가득.

alter table public.hm_stalls add column if not exists hp int;            -- 남은 체력 (처음 맞을 때 정한다 · null = 가득)
alter table public.hm_stalls add column if not exists hit_at timestamptz;  -- 마지막으로 맞은 때

create or replace function public.hm_stall_hp_max(p_merc text) returns int language sql immutable set search_path to 'public' as $$
  select case p_merc when 'gate' then 2400 when 'ration' then 1800 else 1500 end
$$;

-- 가판 한 줄 (hp = 남은 체력 몫 0~1 — 5분 넘게 맞지 않았으면 가득)
create or replace function public.hm_stall_row(s hm_stalls) returns jsonb language sql stable security definer set search_path to 'public' as $$
  select jsonb_build_object('id', s.id, 'kind', s.kind, 'key', s.key, 'cage', s.cage, 'qty', s.qty, 'pb', s.pb, 'cur', s.cur, 'name', s.name, 'seller', s.seller,
    'user', (select username from players where id = s.player), 'zone', s.zone, 'x', s.x, 'y', s.y, 'merc', s.merc, 'mname', s.mname, 'mk', s.mk, 'safe', s.safe,
    'hp', case when s.hp is null or s.hit_at is null or s.hit_at < now() - interval '5 minutes' then 1 else round(greatest(0, s.hp)::numeric / hm_stall_hp_max(s.merc), 3) end,
    'until', case when s.until is null then null else floor(extract(epoch from s.until) * 1000) end)
$$;

-- 친다: { ok, hp(0~1), dead } · 이미 끝났으면 gone · 마을 안이면 safe · 내 것이면 mine
create or replace function public.hm_stall_hit(p_token text, p_id bigint, p_dmg int)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare me uuid; s hm_stalls%rowtype; mx int; left_hp int; d int; who text;
begin
  me := case when coalesce(p_token, '') = '' then null else hm_player_of(p_token) end;
  if me is null then return jsonb_build_object('ok', false, 'error', 'login'); end if;
  select * into s from hm_stalls where id = p_id and kind = 'merc' for update;
  if not found then return jsonb_build_object('ok', false, 'error', 'gone'); end if;
  if s.player = me then return jsonb_build_object('ok', false, 'error', 'mine'); end if;
  if s.safe < 2 then return jsonb_build_object('ok', false, 'error', 'safe'); end if;
  if not hm_stall_check(s.id) then return jsonb_build_object('ok', false, 'error', 'gone'); end if; -- 그사이 악마에게 쓰러졌거나 기한이 지났다
  select * into s from hm_stalls where id = p_id;
  mx := hm_stall_hp_max(s.merc);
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
  return jsonb_build_object('ok', true, 'hp', 0, 'dead', true);
end $$;

revoke all on function public.hm_stall_hp_max(text) from public, anon, authenticated;
grant execute on function public.hm_stall_hit(text, bigint, int) to anon, authenticated;
