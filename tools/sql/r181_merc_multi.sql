-- 181차: 권속 계약을 여러 개 — 같은 권속도 몇 개든 (한 사람 살아 있는 계약 30개까지).
-- 'DB 적용' 때 한 번 실행한다 (다시 실행해도 된다).
--
--   feathers.mercs 는 계약 번호(cid) → { kind, name, until, hp, pw }
--     cid  : 'gate~a1b2c3' 처럼 '권속~여섯 글자'. 예전 계약은 'gate' · 'ration' · 'acubus' 그대로 (번호 없이도 한 계약).
--     hp   : 계약마다 굴린 체력 몫 0.6 ~ 1.4 (기준 체력의 ±40%)
--     pw   : 계약마다 굴린 숨은 성능 0.70 ~ 0.80 (주인 능력치의 7~8할 — 게임은 보여 주지 않는다)
--   살 때마다 새 계약 (다시 사기 = 새로 굴리기). 연장하기 · 새 이름짓기는 계약 번호로.
--   거래로 받은 계약은 받는 쪽에서 새 번호를 받는다 (같은 권속이 있어도 합쳐지거나 사라지지 않는다 — 179차의 '증발').
--   깃털 상품 버리기: 이용권 · 부활의 기적 · 즉시 환생권 · 권속 계약 (우주새 깃털 자체는 버리지 못한다).
--   값: 관문 100 · 배급 120 · 아큐버스 150.

-- 값
create or replace function public.hm_feather_cost(p_what text)
returns int language sql immutable as $$
  select case p_what when 'lift' then 20 when 'gate' then 100 when 'ration' then 120 when 'acubus' then 150 when 'rebirth' then 100 when 'miracle' then 5 else null end
$$;

-- 새 계약 번호 · 새 계약 한 장 (체력 몫 · 숨은 성능을 굴린다) — 안에서만
create or replace function public.hm_merc_cid(p_kind text)
returns text language sql volatile as $$
  select p_kind || '~' || substr(md5(gen_random_uuid()::text), 1, 6)
$$;
create or replace function public.hm_merc_roll(p_kind text, p_name text, p_until timestamptz)
returns jsonb language sql volatile as $$
  select jsonb_build_object('kind', p_kind, 'name', p_name, 'until', p_until,
    'hp', round((0.6 + random() * 0.8)::numeric, 3), 'pw', round((0.70 + random() * 0.10)::numeric, 3))
$$;
-- 끝난 지 14일이 지난 계약은 장부에서 치운다 (끝난 계약은 2주 동안 '기간 만료'로 보인다)
create or replace function public.hm_merc_prune(p jsonb)
returns jsonb language sql stable as $$
  select coalesce(jsonb_object_agg(e.k, e.v), '{}'::jsonb) from jsonb_each(coalesce(p, '{}'::jsonb)) as e(k, v)
  where (e.v ->> 'until')::timestamptz > now() - interval '14 days'
$$;
create or replace function public.hm_merc_live(p jsonb)
returns int language sql stable as $$
  select count(*)::int from jsonb_each(coalesce(p, '{}'::jsonb)) as e(k, v) where (e.v ->> 'until')::timestamptz > now()
$$;

-- 예전 계약에 종류 · 체력 몫 · 숨은 성능을 한 번 굴려 둔다 (이미 있으면 그대로)
update public.feathers f set mercs = (
  select coalesce(jsonb_object_agg(e.k, e.v || jsonb_build_object(
    'kind', coalesce(e.v ->> 'kind', split_part(e.k, '~', 1)),
    'hp', coalesce((e.v ->> 'hp')::numeric, round((0.6 + random() * 0.8)::numeric, 3)),
    'pw', coalesce((e.v ->> 'pw')::numeric, round((0.70 + random() * 0.10)::numeric, 3)))), '{}'::jsonb)
  from jsonb_each(f.mercs) as e(k, v))
where f.mercs <> '{}'::jsonb and exists (select 1 from jsonb_each(f.mercs) as e(k, v) where not (e.v ? 'hp' and e.v ? 'pw' and e.v ? 'kind'));

-- 장부 한 줄
create or replace function public.hm_feather_state(p_me uuid)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare r feathers%rowtype; adm boolean;
begin
  select * into r from feathers where player = p_me;
  select coalesce(admin, false) into adm from players where id = p_me;
  return jsonb_build_object('ok', true,
    'n', coalesce(r.n, 0), 'lift', coalesce(r.lift, 0), 'miracle', coalesce(r.miracle, 0), 'rebirth', coalesce(r.rebirth, 0),
    'mercs', coalesce((select jsonb_object_agg(e.k, jsonb_build_object('name', e.v ->> 'name', 'until', floor(extract(epoch from (e.v ->> 'until')::timestamptz) * 1000),
                        'kind', coalesce(e.v ->> 'kind', split_part(e.k, '~', 1)), 'hp', coalesce((e.v ->> 'hp')::numeric, 1), 'pw', coalesce((e.v ->> 'pw')::numeric, 0.75)))
                        from jsonb_each(coalesce(r.mercs, '{}'::jsonb)) as e(k, v) where (e.v ->> 'until')::timestamptz > now() - interval '14 days'), '{}'::jsonb),
    'found', case when r.found_at is null then null else floor(extract(epoch from r.found_at) * 1000) end,
    'admin', coalesce(adm, false), 'sale', false, 'now', floor(extract(epoch from clock_timestamp()) * 1000),
    'price', jsonb_build_object('lift', hm_feather_cost('lift'), 'liftN', 10, 'gate', hm_feather_cost('gate'), 'ration', hm_feather_cost('ration'), 'acubus', hm_feather_cost('acubus'),
                                'rebirth', hm_feather_cost('rebirth'), 'miracle', hm_feather_cost('miracle'), 'days', 30));
end $$;

-- 사기: 권속은 살 때마다 새 계약 (번호 · 체력 몫 · 숨은 성능을 새로)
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
  else
    cid := hm_merc_cid(p_what);
    update feathers set n = n - cost, mercs = hm_merc_prune(mercs) || jsonb_build_object(cid, hm_merc_roll(p_what, nm, now() + interval '30 days')), updated_at = now() where player = me;
  end if;
  insert into feather_log(player, delta, what, qty, after, nonce) values (me, -cost * q, left('buy:' || coalesce(cid, p_what), 40), q, r.n - cost * q, nc);
  return hm_feather_state(me) || case when cid is null then '{}'::jsonb else jsonb_build_object('cid', cid) end;
end $$;

-- 연장하기: 그 계약에 30일 (끝났으면 오늘부터 30일) — 값은 그 권속의 값
create or replace function public.hm_merc_extend(p_token text, p_cid text, p_nonce text default null)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare me uuid; r feathers%rowtype; e jsonb; cost int; nc text; u timestamptz;
begin
  me := case when coalesce(p_token, '') = '' then null else hm_player_of(p_token) end;
  if me is null then return jsonb_build_object('ok', false, 'error', 'login'); end if;
  nc := nullif(left(coalesce(p_nonce, ''), 64), '');
  if nc is not null and exists (select 1 from feather_log where player = me and nonce = nc) then return hm_feather_state(me) || jsonb_build_object('dup', true); end if;
  select * into r from feathers where player = me for update;
  e := r.mercs -> coalesce(p_cid, '');
  if e is null then return jsonb_build_object('ok', false, 'error', 'none'); end if;
  cost := hm_feather_cost(coalesce(e ->> 'kind', split_part(p_cid, '~', 1)));
  if cost is null then return jsonb_build_object('ok', false, 'error', 'bad'); end if;
  if r.n < cost then return jsonb_build_object('ok', false, 'error', 'feather', 'have', r.n, 'need', cost); end if;
  u := greatest((e ->> 'until')::timestamptz, now()) + interval '30 days';
  update feathers set n = n - cost, mercs = jsonb_set(mercs, array[p_cid], e || jsonb_build_object('until', u)), updated_at = now() where player = me;
  insert into feather_log(player, delta, what, qty, after, nonce) values (me, -cost, left('extend:' || p_cid, 40), 1, r.n - cost, nc);
  return hm_feather_state(me);
end $$;

-- 새 이름짓기 (깃털은 들지 않는다)
create or replace function public.hm_merc_rename(p_token text, p_cid text, p_name text)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare me uuid; r feathers%rowtype; e jsonb; nm text;
begin
  me := case when coalesce(p_token, '') = '' then null else hm_player_of(p_token) end;
  if me is null then return jsonb_build_object('ok', false, 'error', 'login'); end if;
  nm := btrim(regexp_replace(coalesce(p_name, ''), '\s+', ' ', 'g'));
  if char_length(nm) < 1 or char_length(nm) > 12 or nm ~ '[[:cntrl:]<>{}\\]' then return jsonb_build_object('ok', false, 'error', 'name'); end if;
  select * into r from feathers where player = me for update;
  e := r.mercs -> coalesce(p_cid, '');
  if e is null or (e ->> 'until')::timestamptz <= now() then return jsonb_build_object('ok', false, 'error', 'none'); end if;
  update feathers set mercs = jsonb_set(mercs, array[p_cid], e || jsonb_build_object('name', nm)), updated_at = now() where player = me;
  return hm_feather_state(me);
end $$;

-- 버리기: 이용권 · 부활의 기적 · 즉시 환생권 (몇 개) · 권속 계약 (번호). 우주새 깃털은 버리지 못한다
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
  if p_what in ('lift', 'miracle', 'rebirth') then
    have := case p_what when 'lift' then r.lift when 'miracle' then r.miracle else r.rebirth end;
    q := least(coalesce(p_qty, 1), have);
    if q < 1 then return jsonb_build_object('ok', false, 'error', 'none'); end if;
    if p_what = 'lift' then update feathers set lift = lift - q, updated_at = now() where player = me;
    elsif p_what = 'miracle' then update feathers set miracle = miracle - q, updated_at = now() where player = me;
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

-- 거래 몫: lift · miracle · rebirth (0~999) + 권속 계약 번호 (값 1 · 한 번에 10개까지)
create or replace function public.hm_fg_clean(p jsonb)
returns jsonb language sql immutable as $$
  select coalesce(jsonb_object_agg(k, n), '{}'::jsonb) from (
    select k, least(999, greatest(0, floor(case when jsonb_typeof(p -> k) = 'number' then (p ->> k)::numeric else 0 end)))::int as n
    from unnest(array['lift', 'miracle', 'rebirth']) as k
    union all
    select c.k, 1 from (
      select k from jsonb_object_keys(case when jsonb_typeof(p) = 'object' then p else '{}'::jsonb end) as k
      where k ~ '^(gate|ration|acubus)(~[a-z0-9]{1,12})?$' and jsonb_typeof(p -> k) = 'number' and (p ->> k)::numeric >= 1
      order by k limit 10) c
  ) x where n > 0
$$;

create or replace function public.hm_feather_trade(p_token text, p_peer text, p_sig text, p_give jsonb, p_get jsonb)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare me uuid; peer uuid; give jsonb; getj jsonb; sg text; tr feather_trade%rowtype; rm feathers%rowtype; rp feathers%rowtype; k text; n int; recent int; mm jsonb; pm jsonb; e jsonb; nin int; nout int;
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
  if exists (select 1 from feather_trade where ((a = me and b = peer) or (a = peer and b = me)) and sig = sg and done) then return jsonb_build_object('ok', false, 'error', 'done'); end if;
  select count(*) into recent from feather_trade where a = me and at > now() - interval '1 minute';
  if recent >= 12 then return jsonb_build_object('ok', false, 'error', 'busy'); end if;
  insert into feathers(player) values (me) on conflict (player) do nothing;
  insert into feathers(player) values (peer) on conflict (player) do nothing;
  perform 1 from feathers where player in (me, peer) order by player for update;
  select * into rm from feathers where player = me;
  select * into rp from feathers where player = peer;
  for k, n in select key, value::int from jsonb_each_text(give) loop
    if k in ('lift', 'miracle', 'rebirth') then
      if (case k when 'lift' then rm.lift when 'miracle' then rm.miracle else rm.rebirth end) < n then return jsonb_build_object('ok', false, 'error', 'item'); end if;
    elsif coalesce((rm.mercs -> k ->> 'until')::timestamptz, '-infinity'::timestamptz) <= now() then return jsonb_build_object('ok', false, 'error', 'merc');
    end if;
  end loop;
  select * into tr from feather_trade where a = peer and b = me and sig = sg and not done and at > now() - interval '2 minutes' order by id desc limit 1 for update;
  if tr.id is null then
    delete from feather_trade where a = me and b = peer and not done;
    insert into feather_trade(a, b, sig, a_give, a_get) values (me, peer, sg, give, getj);
    return jsonb_build_object('ok', true, 'wait', true);
  end if;
  if tr.a_give <> getj or tr.a_get <> give then return jsonb_build_object('ok', false, 'error', 'mismatch'); end if;
  for k, n in select key, value::int from jsonb_each_text(tr.a_give) loop
    if k in ('lift', 'miracle', 'rebirth') then
      if (case k when 'lift' then rp.lift when 'miracle' then rp.miracle else rp.rebirth end) < n then return jsonb_build_object('ok', false, 'error', 'peeritem'); end if;
    elsif coalesce((rp.mercs -> k ->> 'until')::timestamptz, '-infinity'::timestamptz) <= now() then return jsonb_build_object('ok', false, 'error', 'peermerc');
    end if;
  end loop;
  -- 181차 권속 계약: 주는 쪽에서 떼어 받는 쪽에 새 번호로 붙인다 (같은 권속이 있어도 따로 — 합치거나 덮어쓰지 않는다)
  select count(*) into nout from jsonb_object_keys(give) as x where x not in ('lift', 'miracle', 'rebirth');
  select count(*) into nin from jsonb_object_keys(tr.a_give) as x where x not in ('lift', 'miracle', 'rebirth');
  if hm_merc_live(rm.mercs) - nout + nin > 30 then return jsonb_build_object('ok', false, 'error', 'many'); end if;
  if hm_merc_live(rp.mercs) - nin + nout > 30 then return jsonb_build_object('ok', false, 'error', 'peermany'); end if;
  mm := hm_merc_prune(rm.mercs); pm := hm_merc_prune(rp.mercs);
  for k in select x from jsonb_object_keys(give) as x where x not in ('lift', 'miracle', 'rebirth') loop -- 나 → 상대
    e := rm.mercs -> k; mm := mm - k;
    e := e || jsonb_build_object('kind', coalesce(e ->> 'kind', split_part(k, '~', 1)));
    pm := pm || jsonb_build_object(hm_merc_cid(e ->> 'kind'), e);
  end loop;
  for k in select x from jsonb_object_keys(tr.a_give) as x where x not in ('lift', 'miracle', 'rebirth') loop -- 상대 → 나
    e := rp.mercs -> k; pm := pm - k;
    e := e || jsonb_build_object('kind', coalesce(e ->> 'kind', split_part(k, '~', 1)));
    mm := mm || jsonb_build_object(hm_merc_cid(e ->> 'kind'), e);
  end loop;
  update feathers set lift = lift - coalesce((give ->> 'lift')::int, 0) + coalesce((tr.a_give ->> 'lift')::int, 0),
                      miracle = miracle - coalesce((give ->> 'miracle')::int, 0) + coalesce((tr.a_give ->> 'miracle')::int, 0),
                      rebirth = rebirth - coalesce((give ->> 'rebirth')::int, 0) + coalesce((tr.a_give ->> 'rebirth')::int, 0),
                      mercs = mm, updated_at = now() where player = me;
  update feathers set lift = lift + coalesce((give ->> 'lift')::int, 0) - coalesce((tr.a_give ->> 'lift')::int, 0),
                      miracle = miracle + coalesce((give ->> 'miracle')::int, 0) - coalesce((tr.a_give ->> 'miracle')::int, 0),
                      rebirth = rebirth + coalesce((give ->> 'rebirth')::int, 0) - coalesce((tr.a_give ->> 'rebirth')::int, 0),
                      mercs = pm, updated_at = now() where player = peer;
  update feather_trade set done = true, done_at = now() where id = tr.id;
  insert into feather_log(player, delta, what, qty, after) values (me, 0, left('trade:' || give::text || '<' || tr.a_give::text, 40), 1, rm.n);
  insert into feather_log(player, delta, what, qty, after) values (peer, 0, left('trade:' || tr.a_give::text || '<' || give::text, 40), 1, rp.n);
  return hm_feather_state(me) || jsonb_build_object('done', true);
end $$;

-- 거래 창: 상대가 올린 계약 한 장의 종류 · 이름 · 남은 기간 (숨은 성능 · 체력 몫은 보여 주지 않는다 — 로그인한 사람만)
create or replace function public.hm_merc_peek(p_token text, p_peer text, p_cid text)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare me uuid; peer uuid; e jsonb;
begin
  me := case when coalesce(p_token, '') = '' then null else hm_player_of(p_token) end;
  if me is null then return jsonb_build_object('ok', false, 'error', 'login'); end if;
  select id into peer from players where username = lower(btrim(coalesce(p_peer, '')));
  if peer is null then return jsonb_build_object('ok', false, 'error', 'peer'); end if;
  select mercs -> coalesce(p_cid, '') into e from feathers where player = peer;
  if e is null or (e ->> 'until')::timestamptz <= now() then return jsonb_build_object('ok', false, 'error', 'none'); end if;
  return jsonb_build_object('ok', true, 'kind', coalesce(e ->> 'kind', split_part(p_cid, '~', 1)), 'name', e ->> 'name', 'until', floor(extract(epoch from (e ->> 'until')::timestamptz) * 1000));
end $$;

revoke execute on function public.hm_fg_clean(jsonb) from anon, authenticated, public;
revoke execute on function public.hm_merc_cid(text) from anon, authenticated, public;
revoke execute on function public.hm_merc_roll(text, text, timestamptz) from anon, authenticated, public;
revoke execute on function public.hm_merc_prune(jsonb) from anon, authenticated, public;
revoke execute on function public.hm_merc_live(jsonb) from anon, authenticated, public;
grant execute on function public.hm_feather_buy(text, text, int, text, text) to anon, authenticated;
grant execute on function public.hm_merc_extend(text, text, text) to anon, authenticated;
grant execute on function public.hm_merc_rename(text, text, text) to anon, authenticated;
grant execute on function public.hm_feather_discard(text, text, int, text) to anon, authenticated;
grant execute on function public.hm_merc_peek(text, text, text) to anon, authenticated;
grant execute on function public.hm_feather_trade(text, text, text, jsonb, jsonb) to anon, authenticated;
