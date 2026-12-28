-- 328차: 윤회 시스템 접근 코드 (우주새 깃털 10) — 위조를 모두 지우고 다시 고르는 깃털 상품
-- 사용자가 "DB 적용"이라고 할 때만 올린다 (다시 실행해도 된다). r289_exo_pass.sql 다음에.
--   · 가방의 깃털 칸에 낱장으로 쌓인다 (code_n) · 쓰기(hm_feather_use 'code') · 버리기 · 거래 창은 이민 패스트 트랙과 같은 규칙
--   · 위조를 지우는 일은 기기의 저장본에서 한다 (장부는 한 장을 태울 뿐)
--   · 이 장부가 오기 전에는 가게에 보이지 않는다 (값을 알려 주지 않으므로)

alter table public.feathers add column if not exists code_n integer not null default 0;

CREATE OR REPLACE FUNCTION public.hm_feather_cost(p_what text)
 RETURNS integer
 LANGUAGE sql
 IMMUTABLE
AS $function$
  select case p_what when 'lift' then 20 when 'gate' then 50 when 'ration' then 70 when 'acubus' then 90 when 'magwi' then 100 when 'rebirth' then 100 when 'miracle' then 5 when 'immig' then 50 when 'exo' then 20 when 'code' then 10 else null end
$function$;

CREATE OR REPLACE FUNCTION public.hm_feather_state(p_me uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare r feathers%rowtype; adm boolean;
begin
  select * into r from feathers where player = p_me;
  select coalesce(admin, false) into adm from players where id = p_me;
  return jsonb_build_object('ok', true,
    'n', coalesce(r.n, 0), 'lift', coalesce(r.lift, 0), 'miracle', coalesce(r.miracle, 0), 'rebirth', coalesce(r.rebirth, 0), 'immig', coalesce(r.immig, 0),
    'exo', case when r.exo_until is null then null else floor(extract(epoch from r.exo_until) * 1000) end, 'exoN', coalesce(r.exo_n, 0), 'code', coalesce(r.code_n, 0),
    'mercs', coalesce((select jsonb_object_agg(e.k, jsonb_build_object('name', e.v ->> 'name', 'until', floor(extract(epoch from (e.v ->> 'until')::timestamptz) * 1000),
                        'kind', coalesce(e.v ->> 'kind', split_part(e.k, '~', 1)), 'hp', coalesce((e.v ->> 'hp')::numeric, 1), 'pw', coalesce((e.v ->> 'pw')::numeric, 0.75)))
                        from jsonb_each(coalesce(r.mercs, '{}'::jsonb)) as e(k, v) where (e.v ->> 'until')::timestamptz > now() - interval '14 days'), '{}'::jsonb),
    'found', case when r.found_at is null then null else floor(extract(epoch from r.found_at) * 1000) end,
    'admin', coalesce(adm, false), 'sale', false, 'now', floor(extract(epoch from clock_timestamp()) * 1000),
    'price', jsonb_build_object('lift', hm_feather_cost('lift'), 'liftN', 10, 'gate', hm_feather_cost('gate'), 'ration', hm_feather_cost('ration'), 'acubus', hm_feather_cost('acubus'), 'magwi', hm_feather_cost('magwi'),
                                'rebirth', hm_feather_cost('rebirth'), 'miracle', hm_feather_cost('miracle'), 'immig', hm_feather_cost('immig'), 'exo', hm_feather_cost('exo'), 'code', hm_feather_cost('code'), 'days', 30));
end $function$;

CREATE OR REPLACE FUNCTION public.hm_feather_buy(p_token text, p_what text, p_qty integer DEFAULT 1, p_name text DEFAULT NULL::text, p_nonce text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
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
  if p_what in ('gate', 'ration', 'acubus', 'magwi') then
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
  elsif p_what = 'code' then update feathers set n = n - cost * q, code_n = code_n + q, updated_at = now() where player = me;
  elsif p_what = 'exo' then
    if coalesce(r.exo_until, '-infinity'::timestamptz) <= now() then
      update feathers set n = n - cost * q, exo_until = now() + interval '30 days', exo_n = exo_n + q - 1, updated_at = now() where player = me;
    else
      update feathers set n = n - cost * q, exo_n = exo_n + q, updated_at = now() where player = me;
    end if;
  else
    cid := hm_merc_cid(p_what);
    update feathers set n = n - cost, mercs = hm_merc_prune(mercs) || jsonb_build_object(cid, hm_merc_roll(p_what, nm, now() + interval '30 days')), updated_at = now() where player = me;
  end if;
  insert into feather_log(player, delta, what, qty, after, nonce) values (me, -cost * q, left('buy:' || coalesce(cid, p_what), 40), q, r.n - cost * q, nc);
  return hm_feather_state(me) || case when cid is null then '{}'::jsonb else jsonb_build_object('cid', cid) end;
end $function$;

CREATE OR REPLACE FUNCTION public.hm_feather_use(p_token text, p_what text, p_nonce text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare me uuid; r feathers%rowtype; have int; nc text;
begin
  me := case when coalesce(p_token, '') = '' then null else hm_player_of(p_token) end;
  if me is null then return jsonb_build_object('ok', false, 'error', 'login'); end if;
  if p_what not in ('lift', 'miracle', 'rebirth', 'immig', 'exo', 'code') then return jsonb_build_object('ok', false, 'error', 'bad'); end if;
  nc := nullif(left(coalesce(p_nonce, ''), 64), '');
  if nc is not null and exists (select 1 from feather_log where player = me and nonce = nc) then return hm_feather_state(me) || jsonb_build_object('dup', true); end if;
  select * into r from feathers where player = me for update;
  have := case p_what when 'lift' then coalesce(r.lift, 0) when 'miracle' then coalesce(r.miracle, 0) when 'immig' then coalesce(r.immig, 0) when 'exo' then coalesce(r.exo_n, 0) when 'code' then coalesce(r.code_n, 0) else coalesce(r.rebirth, 0) end;
  if have <= 0 then return jsonb_build_object('ok', false, 'error', 'none'); end if;
  if p_what = 'lift' then update feathers set lift = lift - 1, updated_at = now() where player = me;
  elsif p_what = 'miracle' then update feathers set miracle = miracle - 1, updated_at = now() where player = me;
  elsif p_what = 'immig' then update feathers set immig = immig - 1, updated_at = now() where player = me;
  elsif p_what = 'code' then update feathers set code_n = code_n - 1, updated_at = now() where player = me;
  elsif p_what = 'exo' then update feathers set exo_n = exo_n - 1, exo_until = greatest(coalesce(exo_until, now()), now()) + interval '30 days', updated_at = now() where player = me;
  else update feathers set rebirth = rebirth - 1, updated_at = now() where player = me; end if;
  insert into feather_log(player, delta, what, qty, after, nonce) values (me, 0, 'use:' || p_what, 1, r.n, nc);
  return hm_feather_state(me);
end $function$;

CREATE OR REPLACE FUNCTION public.hm_feather_discard(p_token text, p_what text, p_qty integer DEFAULT 1, p_nonce text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare me uuid; r feathers%rowtype; q int; have int; nc text;
begin
  me := case when coalesce(p_token, '') = '' then null else hm_player_of(p_token) end;
  if me is null then return jsonb_build_object('ok', false, 'error', 'login'); end if;
  nc := nullif(left(coalesce(p_nonce, ''), 64), '');
  if nc is not null and exists (select 1 from feather_log where player = me and nonce = nc) then return hm_feather_state(me) || jsonb_build_object('dup', true); end if;
  select * into r from feathers where player = me for update;
  if r.player is null then return jsonb_build_object('ok', false, 'error', 'none'); end if;
  if p_what in ('lift', 'miracle', 'rebirth', 'immig', 'exo', 'code') then
    have := case p_what when 'lift' then r.lift when 'miracle' then r.miracle when 'immig' then r.immig when 'exo' then r.exo_n when 'code' then r.code_n else r.rebirth end;
    q := least(coalesce(p_qty, 1), have);
    if q < 1 then return jsonb_build_object('ok', false, 'error', 'none'); end if;
    if p_what = 'lift' then update feathers set lift = lift - q, updated_at = now() where player = me;
    elsif p_what = 'miracle' then update feathers set miracle = miracle - q, updated_at = now() where player = me;
    elsif p_what = 'immig' then update feathers set immig = immig - q, updated_at = now() where player = me;
    elsif p_what = 'code' then update feathers set code_n = code_n - q, updated_at = now() where player = me;
    elsif p_what = 'exo' then update feathers set exo_n = exo_n - q, updated_at = now() where player = me;
    else update feathers set rebirth = rebirth - q, updated_at = now() where player = me; end if;
  elsif coalesce(p_what, '') ~ '^(gate|ration|acubus|magwi)(~[a-z0-9]{1,12})?$' and r.mercs ? p_what then
    q := 1;
    update feathers set mercs = mercs - p_what, updated_at = now() where player = me;
  else
    return jsonb_build_object('ok', false, 'error', 'bad');
  end if;
  insert into feather_log(player, delta, what, qty, after, nonce) values (me, 0, left('discard:' || p_what, 40), q, r.n, nc);
  return hm_feather_state(me);
end $function$;

CREATE OR REPLACE FUNCTION public.hm_fg_clean(p jsonb)
 RETURNS jsonb
 LANGUAGE sql
 IMMUTABLE
AS $function$
  select coalesce(jsonb_object_agg(k, n), '{}'::jsonb) from (
    select k, least(999, greatest(0, floor(case when jsonb_typeof(p -> k) = 'number' then (p ->> k)::numeric else 0 end)))::int as n
    from unnest(array['lift', 'miracle', 'rebirth', 'immig', 'exo', 'code']) as k
    union all
    select c.k, 1 from (
      select k from jsonb_object_keys(case when jsonb_typeof(p) = 'object' then p else '{}'::jsonb end) as k
      where k ~ '^(gate|ration|acubus|magwi)(~[a-z0-9]{1,12})?$' and jsonb_typeof(p -> k) = 'number' and (p ->> k)::numeric >= 1
      order by k limit 10) c
  ) x where n > 0
$function$;

CREATE OR REPLACE FUNCTION public.hm_feather_trade(p_token text, p_peer text, p_sig text, p_give jsonb, p_get jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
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
    if k in ('lift', 'miracle', 'rebirth', 'immig', 'exo', 'code') then
      if (case k when 'lift' then rm.lift when 'miracle' then rm.miracle when 'immig' then rm.immig when 'exo' then rm.exo_n when 'code' then rm.code_n else rm.rebirth end) < n then return jsonb_build_object('ok', false, 'error', 'item'); end if;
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
    if k in ('lift', 'miracle', 'rebirth', 'immig', 'exo', 'code') then
      if (case k when 'lift' then rp.lift when 'miracle' then rp.miracle when 'immig' then rp.immig when 'exo' then rp.exo_n when 'code' then rp.code_n else rp.rebirth end) < n then return jsonb_build_object('ok', false, 'error', 'peeritem'); end if;
    elsif coalesce((rp.mercs -> k ->> 'until')::timestamptz, '-infinity'::timestamptz) <= now() then return jsonb_build_object('ok', false, 'error', 'peermerc');
    end if;
  end loop;
  select count(*) into nout from jsonb_object_keys(give) as x where x not in ('lift', 'miracle', 'rebirth', 'immig', 'exo', 'code');
  select count(*) into nin from jsonb_object_keys(tr.a_give) as x where x not in ('lift', 'miracle', 'rebirth', 'immig', 'exo', 'code');
  if hm_merc_live(rm.mercs) - nout + nin > 30 then return jsonb_build_object('ok', false, 'error', 'many'); end if;
  if hm_merc_live(rp.mercs) - nin + nout > 30 then return jsonb_build_object('ok', false, 'error', 'peermany'); end if;
  mm := hm_merc_prune(rm.mercs); pm := hm_merc_prune(rp.mercs);
  for k in select x from jsonb_object_keys(give) as x where x not in ('lift', 'miracle', 'rebirth', 'immig', 'exo', 'code') loop
    e := rm.mercs -> k; mm := mm - k;
    e := e || jsonb_build_object('kind', coalesce(e ->> 'kind', split_part(k, '~', 1)));
    pm := pm || jsonb_build_object(hm_merc_cid(e ->> 'kind'), e);
  end loop;
  for k in select x from jsonb_object_keys(tr.a_give) as x where x not in ('lift', 'miracle', 'rebirth', 'immig', 'exo', 'code') loop
    e := rp.mercs -> k; pm := pm - k;
    e := e || jsonb_build_object('kind', coalesce(e ->> 'kind', split_part(k, '~', 1)));
    mm := mm || jsonb_build_object(hm_merc_cid(e ->> 'kind'), e);
  end loop;
  update feathers set lift = lift - coalesce((give ->> 'lift')::int, 0) + coalesce((tr.a_give ->> 'lift')::int, 0),
                      miracle = miracle - coalesce((give ->> 'miracle')::int, 0) + coalesce((tr.a_give ->> 'miracle')::int, 0),
                      rebirth = rebirth - coalesce((give ->> 'rebirth')::int, 0) + coalesce((tr.a_give ->> 'rebirth')::int, 0),
                      immig = immig - coalesce((give ->> 'immig')::int, 0) + coalesce((tr.a_give ->> 'immig')::int, 0),
                      exo_n = exo_n - coalesce((give ->> 'exo')::int, 0) + coalesce((tr.a_give ->> 'exo')::int, 0),
                      code_n = code_n - coalesce((give ->> 'code')::int, 0) + coalesce((tr.a_give ->> 'code')::int, 0),
                      mercs = mm, updated_at = now() where player = me;
  update feathers set lift = lift + coalesce((give ->> 'lift')::int, 0) - coalesce((tr.a_give ->> 'lift')::int, 0),
                      miracle = miracle + coalesce((give ->> 'miracle')::int, 0) - coalesce((tr.a_give ->> 'miracle')::int, 0),
                      rebirth = rebirth + coalesce((give ->> 'rebirth')::int, 0) - coalesce((tr.a_give ->> 'rebirth')::int, 0),
                      immig = immig + coalesce((give ->> 'immig')::int, 0) - coalesce((tr.a_give ->> 'immig')::int, 0),
                      exo_n = exo_n + coalesce((give ->> 'exo')::int, 0) - coalesce((tr.a_give ->> 'exo')::int, 0),
                      code_n = code_n + coalesce((give ->> 'code')::int, 0) - coalesce((tr.a_give ->> 'code')::int, 0),
                      mercs = pm, updated_at = now() where player = peer;
  update feather_trade set done = true, done_at = now() where id = tr.id;
  insert into feather_log(player, delta, what, qty, after) values (me, 0, left('trade:' || give::text || '<' || tr.a_give::text, 40), 1, rm.n);
  insert into feather_log(player, delta, what, qty, after) values (peer, 0, left('trade:' || tr.a_give::text || '<' || give::text, 40), 1, rp.n);
  return hm_feather_state(me) || jsonb_build_object('done', true);
end $function$;
