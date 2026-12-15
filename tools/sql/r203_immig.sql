-- 203차: 이민 패스트 트랙을 깃털 상품으로 — 우주새 가게에서 몇 장 사 두고, 가방에서 쓸 때 국적 · 도시 · 옮길 예금을 고른다.
-- 'DB 적용' 때 한 번 실행한다 (다시 실행해도 된다).
--
--   feathers.immig : 가진 이민 패스트 트랙 장 수 (한 번에 9장까지 산다 · 한 장 50 깃털)
--   쓰기(hm_feather_use 'immig')는 한 장을 줄일 뿐 — 국적 · 도시 · 예금 옮기기는 게임이 한다 (지금 예금도 기기 저장이다).
--   버리기(hm_feather_discard)도 된다. 거래는 아직 안 된다 (거래 장부는 lift · miracle · rebirth · 권속만).
--   예전 hm_feather_service('immig') — 사자마자 쓰기 — 는 그대로 둔다 (새 게임 화면이 오기 전의 기기).

alter table public.feathers add column if not exists immig int not null default 0;

-- 값
create or replace function public.hm_feather_cost(p_what text)
returns int language sql immutable as $$
  select case p_what when 'lift' then 20 when 'gate' then 100 when 'ration' then 120 when 'acubus' then 150 when 'rebirth' then 100 when 'miracle' then 5 when 'immig' then 50 else null end
$$;

-- 장부 한 줄 (+ immig)
create or replace function public.hm_feather_state(p_me uuid)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare r feathers%rowtype; adm boolean;
begin
  select * into r from feathers where player = p_me;
  select coalesce(admin, false) into adm from players where id = p_me;
  return jsonb_build_object('ok', true,
    'n', coalesce(r.n, 0), 'lift', coalesce(r.lift, 0), 'miracle', coalesce(r.miracle, 0), 'rebirth', coalesce(r.rebirth, 0), 'immig', coalesce(r.immig, 0),
    'mercs', coalesce((select jsonb_object_agg(e.k, jsonb_build_object('name', e.v ->> 'name', 'until', floor(extract(epoch from (e.v ->> 'until')::timestamptz) * 1000),
                        'kind', coalesce(e.v ->> 'kind', split_part(e.k, '~', 1)), 'hp', coalesce((e.v ->> 'hp')::numeric, 1), 'pw', coalesce((e.v ->> 'pw')::numeric, 0.75)))
                        from jsonb_each(coalesce(r.mercs, '{}'::jsonb)) as e(k, v) where (e.v ->> 'until')::timestamptz > now() - interval '14 days'), '{}'::jsonb),
    'found', case when r.found_at is null then null else floor(extract(epoch from r.found_at) * 1000) end,
    'admin', coalesce(adm, false), 'sale', false, 'now', floor(extract(epoch from clock_timestamp()) * 1000),
    'price', jsonb_build_object('lift', hm_feather_cost('lift'), 'liftN', 10, 'gate', hm_feather_cost('gate'), 'ration', hm_feather_cost('ration'), 'acubus', hm_feather_cost('acubus'),
                                'rebirth', hm_feather_cost('rebirth'), 'miracle', hm_feather_cost('miracle'), 'immig', hm_feather_cost('immig'), 'days', 30));
end $$;

-- 사기 (+ immig: 한 번에 9장까지)
create or replace function public.hm_feather_buy(p_token text, p_what text, p_qty int default 1, p_name text default null, p_nonce text default null)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare me uuid; adm boolean; r feathers%rowtype; cost int; q int; nm text; nc text; cid text;
begin
  me := case when coalesce(p_token, '') = '' then null else hm_player_of(p_token) end;
  if me is null then return jsonb_build_object('ok', false, 'error', 'login'); end if;
  nc := nullif(left(coalesce(p_nonce, ''), 64), '');
  if nc is not null and exists (select 1 from feather_log where player = me and nonce = nc) then return hm_feather_state(me) || jsonb_build_object('dup', true); end if;
  insert into feathers(player) values (me) on conflict (player) do nothing;
  select * into r from feathers where player = me for update;
  select coalesce(admin, false) into adm from players where id = me;
  q := coalesce(p_qty, 1);
  if p_what = 'feather' then
    if not adm then return jsonb_build_object('ok', false, 'error', 'soon'); end if;
    if q < 1 or q > 1000 then return jsonb_build_object('ok', false, 'error', 'bad'); end if;
    update feathers set n = n + q, updated_at = now() where player = me;
    insert into feather_log(player, delta, what, qty, after, nonce) values (me, q, 'admin', q, r.n + q, nc);
    return hm_feather_state(me);
  end if;
  cost := hm_feather_cost(p_what);
  if cost is null then return jsonb_build_object('ok', false, 'error', 'bad'); end if;
  if p_what in ('gate', 'ration', 'acubus') then
    q := 1;
    nm := btrim(regexp_replace(coalesce(p_name, ''), '\s+', ' ', 'g'));
    if char_length(nm) < 1 or char_length(nm) > 12 or nm ~ '[[:cntrl:]<>{}\\]' then return jsonb_build_object('ok', false, 'error', 'name'); end if;
    if hm_merc_live(r.mercs) >= 30 then return jsonb_build_object('ok', false, 'error', 'many'); end if;
  elsif q < 1 or q > (case p_what when 'miracle' then 99 when 'lift' then 10 else 9 end) then
    return jsonb_build_object('ok', false, 'error', 'bad');
  end if;
  if r.n < cost * q then return jsonb_build_object('ok', false, 'error', 'feather', 'have', r.n, 'need', cost * q); end if;
  if p_what = 'lift' then update feathers set n = n - cost * q, lift = lift + 10 * q, updated_at = now() where player = me;
  elsif p_what = 'miracle' then update feathers set n = n - cost * q, miracle = miracle + q, updated_at = now() where player = me;
  elsif p_what = 'rebirth' then update feathers set n = n - cost * q, rebirth = rebirth + q, updated_at = now() where player = me;
  elsif p_what = 'immig' then update feathers set n = n - cost * q, immig = immig + q, updated_at = now() where player = me;
  else
    cid := hm_merc_cid(p_what);
    update feathers set n = n - cost, mercs = hm_merc_prune(mercs) || jsonb_build_object(cid, hm_merc_roll(p_what, nm, now() + interval '30 days')), updated_at = now() where player = me;
  end if;
  insert into feather_log(player, delta, what, qty, after, nonce) values (me, -cost * q, left('buy:' || coalesce(cid, p_what), 40), q, r.n - cost * q, nc);
  return hm_feather_state(me) || case when cid is null then '{}'::jsonb else jsonb_build_object('cid', cid) end;
end $$;

-- 쓰기 (+ immig: 한 장)
create or replace function public.hm_feather_use(p_token text, p_what text, p_nonce text default null)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare me uuid; r feathers%rowtype; have int; nc text;
begin
  me := case when coalesce(p_token, '') = '' then null else hm_player_of(p_token) end;
  if me is null then return jsonb_build_object('ok', false, 'error', 'login'); end if;
  if p_what not in ('lift', 'miracle', 'rebirth', 'immig') then return jsonb_build_object('ok', false, 'error', 'bad'); end if;
  nc := nullif(left(coalesce(p_nonce, ''), 64), '');
  if nc is not null and exists (select 1 from feather_log where player = me and nonce = nc) then return hm_feather_state(me) || jsonb_build_object('dup', true); end if;
  select * into r from feathers where player = me for update;
  have := case p_what when 'lift' then coalesce(r.lift, 0) when 'miracle' then coalesce(r.miracle, 0) when 'immig' then coalesce(r.immig, 0) else coalesce(r.rebirth, 0) end;
  if have <= 0 then return jsonb_build_object('ok', false, 'error', 'none'); end if;
  if p_what = 'lift' then update feathers set lift = lift - 1, updated_at = now() where player = me;
  elsif p_what = 'miracle' then update feathers set miracle = miracle - 1, updated_at = now() where player = me;
  elsif p_what = 'immig' then update feathers set immig = immig - 1, updated_at = now() where player = me;
  else update feathers set rebirth = rebirth - 1, updated_at = now() where player = me; end if;
  insert into feather_log(player, delta, what, qty, after, nonce) values (me, 0, 'use:' || p_what, 1, r.n, nc);
  return hm_feather_state(me);
end $$;

-- 버리기 (+ immig)
create or replace function public.hm_feather_discard(p_token text, p_what text, p_qty int default 1, p_nonce text default null)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare me uuid; r feathers%rowtype; q int; have int; nc text;
begin
  me := case when coalesce(p_token, '') = '' then null else hm_player_of(p_token) end;
  if me is null then return jsonb_build_object('ok', false, 'error', 'login'); end if;
  nc := nullif(left(coalesce(p_nonce, ''), 64), '');
  if nc is not null and exists (select 1 from feather_log where player = me and nonce = nc) then return hm_feather_state(me) || jsonb_build_object('dup', true); end if;
  select * into r from feathers where player = me for update;
  if r.player is null then return jsonb_build_object('ok', false, 'error', 'none'); end if;
  if p_what in ('lift', 'miracle', 'rebirth', 'immig') then
    have := case p_what when 'lift' then r.lift when 'miracle' then r.miracle when 'immig' then r.immig else r.rebirth end;
    q := least(coalesce(p_qty, 1), have);
    if q < 1 then return jsonb_build_object('ok', false, 'error', 'none'); end if;
    if p_what = 'lift' then update feathers set lift = lift - q, updated_at = now() where player = me;
    elsif p_what = 'miracle' then update feathers set miracle = miracle - q, updated_at = now() where player = me;
    elsif p_what = 'immig' then update feathers set immig = immig - q, updated_at = now() where player = me;
    else update feathers set rebirth = rebirth - q, updated_at = now() where player = me; end if;
  elsif coalesce(p_what, '') ~ '^(gate|ration|acubus)(~[a-z0-9]{1,12})?$' and r.mercs ? p_what then
    q := 1;
    update feathers set mercs = mercs - p_what, updated_at = now() where player = me;
  else
    return jsonb_build_object('ok', false, 'error', 'bad');
  end if;
  insert into feather_log(player, delta, what, qty, after, nonce) values (me, 0, left('discard:' || p_what, 40), q, r.n, nc);
  return hm_feather_state(me);
end $$;

grant execute on function public.hm_feather_buy(text, text, int, text, text), public.hm_feather_use(text, text, text), public.hm_feather_discard(text, text, int, text) to anon, authenticated;
