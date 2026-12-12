-- 177차: 깃털 상품 거래 — 우주새 깃털 자체는 여전히 거래할 수 없다(장부의 n은 건드리지 않는다).
-- 깃털로 산 상품(지옥 엘리베이터 이용권 · 부활의 기적 · 즉시 환생권)은 사람끼리 거래 창에서 주고받는다.
-- 'DB 적용' 때 한 번 실행한다 (다시 실행해도 된다).
--
-- 가방 물건은 기기끼리 넘기지만, 깃털 상품은 서버 장부에 있으니 두 사람의 몫을 서버가 한 번에 옮긴다:
--   1) 먼저 확인한 사람(A)이 hm_feather_trade 를 부르면 '기다림'으로 적힌다 (주는 것 · 받을 것 · 거래 서명).
--   2) 상대(B)가 같은 서명 · 거울처럼 맞는 몫으로 부르면, 그때 두 사람의 장부를 함께 잠그고 양쪽 몫을 한 번에 옮긴다.
--   3) 서명이 다르거나 몫이 안 맞거나 2분이 지났으면 옮기지 않는다. 한 사람만 옮겨지는 일은 없다.
--   A는 상대가 '끝났다'를 알리지 않아도 hm_feather_trade_state 로 장부가 옮겨졌는지 확인하고 마무리한다.

create table if not exists public.feather_trade (
  id bigserial primary key,
  a uuid not null,
  b uuid not null,
  sig text not null,
  a_give jsonb not null default '{}'::jsonb,
  a_get jsonb not null default '{}'::jsonb,
  done boolean not null default false,
  at timestamptz not null default now(),
  done_at timestamptz
);
create index if not exists feather_trade_pair on public.feather_trade (a, b, at desc);
alter table public.feather_trade enable row level security;
revoke all on public.feather_trade from anon, authenticated;

-- 몫을 고른다: lift · miracle · rebirth 만, 0~999 정수 (나머지는 버린다)
create or replace function public.hm_fg_clean(p jsonb)
returns jsonb language sql immutable as $$
  select coalesce(jsonb_object_agg(k, n), '{}'::jsonb) from (
    select k, least(999, greatest(0, floor(coalesce((p ->> k)::numeric, 0))))::int as n
    from unnest(array['lift', 'miracle', 'rebirth']) as k
  ) x where n > 0
$$;

create or replace function public.hm_feather_trade(p_token text, p_peer text, p_sig text, p_give jsonb, p_get jsonb)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare me uuid; peer uuid; give jsonb; getj jsonb; sg text; tr feather_trade%rowtype; rm feathers%rowtype; rp feathers%rowtype; k text; n int; recent int;
begin
  me := case when coalesce(p_token, '') = '' then null else hm_player_of(p_token) end;
  if me is null then return jsonb_build_object('ok', false, 'error', 'login'); end if;
  select id into peer from players where username = lower(btrim(coalesce(p_peer, '')));
  if peer is null or peer = me then return jsonb_build_object('ok', false, 'error', 'peer'); end if;
  sg := left(coalesce(p_sig, ''), 2000);
  if sg = '' then return jsonb_build_object('ok', false, 'error', 'bad'); end if;
  give := hm_fg_clean(coalesce(p_give, '{}'::jsonb));
  getj := hm_fg_clean(coalesce(p_get, '{}'::jsonb));
  if give = '{}'::jsonb and getj = '{}'::jsonb then return jsonb_build_object('ok', true, 'none', true); end if;
  -- 같은 거래(서명에 거래 창마다 다른 번호가 들어 있다)는 한 번만 — 끝난 뒤 다시 부르면 옮기지 않는다
  if exists (select 1 from feather_trade where ((a = me and b = peer) or (a = peer and b = me)) and sig = sg and done) then return jsonb_build_object('ok', false, 'error', 'done'); end if;
  select count(*) into recent from feather_trade where a = me and at > now() - interval '1 minute';
  if recent >= 12 then return jsonb_build_object('ok', false, 'error', 'busy'); end if;
  insert into feathers(player) values (me) on conflict (player) do nothing;
  insert into feathers(player) values (peer) on conflict (player) do nothing;
  -- 두 장부를 늘 같은 차례로 잠근다 (서로 기다리며 멈추지 않게)
  perform 1 from feathers where player in (me, peer) order by player for update;
  select * into rm from feathers where player = me;
  select * into rp from feathers where player = peer;
  -- 내가 줄 것이 장부에 있나
  for k, n in select key, value::int from jsonb_each_text(give) loop
    if (case k when 'lift' then rm.lift when 'miracle' then rm.miracle else rm.rebirth end) < n then return jsonb_build_object('ok', false, 'error', 'item'); end if;
  end loop;
  -- 상대가 먼저 적어 둔 같은 거래가 있나 (상대가 줄 것 = 내가 받을 것 · 상대가 받을 것 = 내가 줄 것)
  select * into tr from feather_trade where a = peer and b = me and sig = sg and not done and at > now() - interval '2 minutes' order by id desc limit 1 for update;
  if tr.id is null then
    delete from feather_trade where a = me and b = peer and not done;
    insert into feather_trade(a, b, sig, a_give, a_get) values (me, peer, sg, give, getj);
    return jsonb_build_object('ok', true, 'wait', true);
  end if;
  if tr.a_give <> getj or tr.a_get <> give then return jsonb_build_object('ok', false, 'error', 'mismatch'); end if;
  for k, n in select key, value::int from jsonb_each_text(tr.a_give) loop
    if (case k when 'lift' then rp.lift when 'miracle' then rp.miracle else rp.rebirth end) < n then return jsonb_build_object('ok', false, 'error', 'peeritem'); end if;
  end loop;
  -- 한 번에: 나 → 상대 (give) · 상대 → 나 (tr.a_give)
  update feathers set lift = lift - coalesce((give ->> 'lift')::int, 0) + coalesce((tr.a_give ->> 'lift')::int, 0),
                      miracle = miracle - coalesce((give ->> 'miracle')::int, 0) + coalesce((tr.a_give ->> 'miracle')::int, 0),
                      rebirth = rebirth - coalesce((give ->> 'rebirth')::int, 0) + coalesce((tr.a_give ->> 'rebirth')::int, 0),
                      updated_at = now() where player = me;
  update feathers set lift = lift + coalesce((give ->> 'lift')::int, 0) - coalesce((tr.a_give ->> 'lift')::int, 0),
                      miracle = miracle + coalesce((give ->> 'miracle')::int, 0) - coalesce((tr.a_give ->> 'miracle')::int, 0),
                      rebirth = rebirth + coalesce((give ->> 'rebirth')::int, 0) - coalesce((tr.a_give ->> 'rebirth')::int, 0),
                      updated_at = now() where player = peer;
  update feather_trade set done = true, done_at = now() where id = tr.id;
  insert into feather_log(player, delta, what, qty, after) values (me, 0, left('trade:' || give::text || '<' || tr.a_give::text, 40), 1, rm.n);
  insert into feather_log(player, delta, what, qty, after) values (peer, 0, left('trade:' || tr.a_give::text || '<' || give::text, 40), 1, rp.n);
  return hm_feather_state(me) || jsonb_build_object('done', true);
end $$;

-- 내가 먼저 적어 둔 거래가 옮겨졌나 (상대가 '끝났다'를 알리지 않았을 때)
create or replace function public.hm_feather_trade_state(p_token text, p_peer text, p_sig text)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare me uuid; peer uuid; d boolean;
begin
  me := case when coalesce(p_token, '') = '' then null else hm_player_of(p_token) end;
  if me is null then return jsonb_build_object('ok', false, 'error', 'login'); end if;
  select id into peer from players where username = lower(btrim(coalesce(p_peer, '')));
  if peer is null then return jsonb_build_object('ok', false, 'error', 'peer'); end if;
  select done into d from feather_trade where a = me and b = peer and sig = left(coalesce(p_sig, ''), 2000) order by id desc limit 1;
  return hm_feather_state(me) || jsonb_build_object('done', coalesce(d, false));
end $$;

revoke execute on function public.hm_fg_clean(jsonb) from anon, authenticated, public;
grant execute on function public.hm_feather_trade(text, text, text, jsonb, jsonb) to anon, authenticated;
grant execute on function public.hm_feather_trade_state(text, text, text) to anon, authenticated;
