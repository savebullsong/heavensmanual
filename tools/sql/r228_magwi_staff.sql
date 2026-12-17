-- 228차: 권속 값 (관문 50 · 배급 70 · 아큐버스 90 · 새 원거리 권속 마귀 100) · 마귀 갈래 · 직원 없는 임대 상점은 팔지도 의뢰받지도 않는다
-- (실서비스의 지금 함수 정의를 그대로 받아 고친 것)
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
  else
    cid := hm_merc_cid(p_what);
    update feathers set n = n - cost, mercs = hm_merc_prune(mercs) || jsonb_build_object(cid, hm_merc_roll(p_what, nm, now() + interval '30 days')), updated_at = now() where player = me;
  end if;
  insert into feather_log(player, delta, what, qty, after, nonce) values (me, -cost * q, left('buy:' || coalesce(cid, p_what), 40), q, r.n - cost * q, nc);
  return hm_feather_state(me) || case when cid is null then '{}'::jsonb else jsonb_build_object('cid', cid) end;
end $function$
;

CREATE OR REPLACE FUNCTION public.hm_feather_cost(p_what text)
 RETURNS integer
 LANGUAGE sql
 IMMUTABLE
AS $function$
  select case p_what when 'lift' then 20 when 'gate' then 50 when 'ration' then 70 when 'acubus' then 90 when 'magwi' then 100 when 'rebirth' then 100 when 'miracle' then 5 when 'immig' then 50 else null end
$function$
;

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
  if p_what in ('lift', 'miracle', 'rebirth', 'immig') then
    have := case p_what when 'lift' then r.lift when 'miracle' then r.miracle when 'immig' then r.immig else r.rebirth end;
    q := least(coalesce(p_qty, 1), have);
    if q < 1 then return jsonb_build_object('ok', false, 'error', 'none'); end if;
    if p_what = 'lift' then update feathers set lift = lift - q, updated_at = now() where player = me;
    elsif p_what = 'miracle' then update feathers set miracle = miracle - q, updated_at = now() where player = me;
    elsif p_what = 'immig' then update feathers set immig = immig - q, updated_at = now() where player = me;
    else update feathers set rebirth = rebirth - q, updated_at = now() where player = me; end if;
  elsif coalesce(p_what, '') ~ '^(gate|ration|acubus|magwi)(~[a-z0-9]{1,12})?$' and r.mercs ? p_what then
    q := 1;
    update feathers set mercs = mercs - p_what, updated_at = now() where player = me;
  else
    return jsonb_build_object('ok', false, 'error', 'bad');
  end if;
  insert into feather_log(player, delta, what, qty, after, nonce) values (me, 0, left('discard:' || p_what, 40), q, r.n, nc);
  return hm_feather_state(me);
end $function$
;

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
    'mercs', coalesce((select jsonb_object_agg(e.k, jsonb_build_object('name', e.v ->> 'name', 'until', floor(extract(epoch from (e.v ->> 'until')::timestamptz) * 1000),
                        'kind', coalesce(e.v ->> 'kind', split_part(e.k, '~', 1)), 'hp', coalesce((e.v ->> 'hp')::numeric, 1), 'pw', coalesce((e.v ->> 'pw')::numeric, 0.75)))
                        from jsonb_each(coalesce(r.mercs, '{}'::jsonb)) as e(k, v) where (e.v ->> 'until')::timestamptz > now() - interval '14 days'), '{}'::jsonb),
    'found', case when r.found_at is null then null else floor(extract(epoch from r.found_at) * 1000) end,
    'admin', coalesce(adm, false), 'sale', false, 'now', floor(extract(epoch from clock_timestamp()) * 1000),
    'price', jsonb_build_object('lift', hm_feather_cost('lift'), 'liftN', 10, 'gate', hm_feather_cost('gate'), 'ration', hm_feather_cost('ration'), 'acubus', hm_feather_cost('acubus'), 'magwi', hm_feather_cost('magwi'),
                                'rebirth', hm_feather_cost('rebirth'), 'miracle', hm_feather_cost('miracle'), 'immig', hm_feather_cost('immig'), 'days', 30));
end $function$
;

CREATE OR REPLACE FUNCTION public.hm_fg_clean(p jsonb)
 RETURNS jsonb
 LANGUAGE sql
 IMMUTABLE
AS $function$
  select coalesce(jsonb_object_agg(k, n), '{}'::jsonb) from (
    select k, least(999, greatest(0, floor(case when jsonb_typeof(p -> k) = 'number' then (p ->> k)::numeric else 0 end)))::int as n
    from unnest(array['lift', 'miracle', 'rebirth', 'immig']) as k
    union all
    select c.k, 1 from (
      select k from jsonb_object_keys(case when jsonb_typeof(p) = 'object' then p else '{}'::jsonb end) as k
      where k ~ '^(gate|ration|acubus|magwi)(~[a-z0-9]{1,12})?$' and jsonb_typeof(p -> k) = 'number' and (p ->> k)::numeric >= 1
      order by k limit 10) c
  ) x where n > 0
$function$
;

CREATE OR REPLACE FUNCTION public.hm_rental_buy(p_token text, p_id text, p_gid text, p_qty integer, p_name text, p_nonce text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare me uuid; r hm_rentals%rowtype; g jsonb; rest jsonb := '[]'::jsonb; hit jsonb; left_q int; amt numeric; nc text; cur text; fee int; mine numeric;
begin
  me := case when coalesce(p_token, '') = '' then null else hm_player_of(p_token) end;
  if me is null then return jsonb_build_object('ok', false, 'error', 'login'); end if;
  nc := nullif(left(coalesce(p_nonce, ''), 64), '');
  if nc is not null and exists (select 1 from hm_rental_mail where kind in ('sale', 'conssale') and data->>'nonce' = nc and data->>'buyer' = me::text) then return jsonb_build_object('ok', false, 'error', 'dup'); end if;
  perform hm_rental_settle(p_id);
  select * into r from hm_rentals where id = p_id for update;
  if not found or r.owner is null then return jsonb_build_object('ok', false, 'error', 'none'); end if;
  if r.owner = me then return jsonb_build_object('ok', false, 'error', 'self'); end if;
  if jsonb_typeof(r.shop -> 'staff') is distinct from 'object' then return jsonb_build_object('ok', false, 'error', 'nostaff'); end if; -- 228차: 직원이 없는 가게는 팔지 않는다
  if p_qty is null or p_qty < 1 or p_qty > 999 then return jsonb_build_object('ok', false, 'error', 'bad'); end if;
  for g in select * from jsonb_array_elements(coalesce(r.shop->'gitems', '[]'::jsonb)) loop
    if g->>'id' = p_gid and hit is null then hit := g;
      left_q := (g->>'qty')::int - p_qty;
      if left_q < 0 then return jsonb_build_object('ok', false, 'error', 'stock', 'left', (g->>'qty')::int); end if;
      if left_q > 0 then rest := rest || jsonb_build_array(jsonb_set(g, '{qty}', to_jsonb(left_q))); end if;
    else rest := rest || jsonb_build_array(g); end if;
  end loop;
  if hit is null then return jsonb_build_object('ok', false, 'error', 'gone'); end if;
  if hit->>'by' is not null and (hit->>'by')::uuid = me then return jsonb_build_object('ok', false, 'error', 'self'); end if;
  cur := case when hit->>'cur' = 'note' then 'note' else 'cash' end;
  amt := round((hit->>'pb')::numeric * p_qty, 2);
  update hm_rentals set shop = jsonb_set(shop, '{gitems}', rest), updated_at = now() where id = p_id;
  if hit->>'by' is not null then
    fee := greatest(1, least(90, coalesce((hit->>'fee')::int, 10)));
    mine := round(amt * fee / 100.0, 2);
    perform hm_rental_post(r.owner, 'sale', jsonb_build_object('rental', p_id, 'shop', r.name, 'key', hit->>'key', 'name', hit->>'name', 'qty', p_qty, 'amount', mine, 'cur', cur, 'buyer', me::text, 'buyerName', left(coalesce(p_name, ''), 24), 'nonce', nc, 'cons', true, 'fee', fee, 'byName', hit->>'byName'));
    perform hm_rental_post((hit->>'by')::uuid, 'conssale', jsonb_build_object('rental', p_id, 'shop', r.name, 'key', hit->>'key', 'name', hit->>'name', 'qty', p_qty, 'amount', amt - mine, 'cur', cur, 'fee', fee, 'buyer', me::text, 'nonce', nc));
    if left_q <= 0 then update hm_consign set state = 'done' where id = (hit->>'cons')::bigint; end if;
  else
    perform hm_rental_post(r.owner, 'sale', jsonb_build_object('rental', p_id, 'shop', r.name, 'key', hit->>'key', 'name', hit->>'name', 'qty', p_qty, 'amount', amt, 'cur', cur, 'buyer', me::text, 'buyerName', left(coalesce(p_name, ''), 24), 'nonce', nc));
  end if;
  return jsonb_build_object('ok', true, 'key', hit->>'key', 'cage', hit->>'cage', 'qty', p_qty, 'amount', amt, 'cur', cur);
end $function$
;

CREATE OR REPLACE FUNCTION public.hm_stall_put(p_token text, p_kind text, p_key text, p_cage text, p_qty integer, p_pb numeric, p_cur text, p_name text, p_seller text, p_zone text DEFAULT NULL::text, p_x real DEFAULT NULL::real, p_y real DEFAULT NULL::real, p_merc text DEFAULT NULL::text, p_mname text DEFAULT NULL::text, p_safe integer DEFAULT 0, p_hours integer DEFAULT 72, p_mk text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare me uuid; cur text; s hm_stalls%rowtype; pr jsonb;
begin
  me := case when coalesce(p_token, '') = '' then null else hm_player_of(p_token) end;
  if me is null then return jsonb_build_object('ok', false, 'error', 'login'); end if;
  if p_kind not in ('board', 'merc') then return jsonb_build_object('ok', false, 'error', 'bad'); end if;
  cur := case when p_cage = 'hell' then 'note' else 'cash' end; -- 224차: 지옥 물건은 노전 · 현실 물건은 현실 돈 (물건이 정한다)
  if p_key !~ '^[a-zA-Z0-9_\-:]{1,40}$' or p_cage not in ('real', 'hell') or p_qty is null or p_qty < 1 or p_qty > 999 or p_pb is null or p_pb < 1 or p_pb > 1e10 then return jsonb_build_object('ok', false, 'error', 'bad'); end if;
  if exists (select 1 from hm_stalls where player = me and kind = p_kind) then return jsonb_build_object('ok', false, 'error', 'have'); end if;
  if p_kind = 'board' then
    select profile into pr from players where id = me;
    if coalesce(btrim(pr->>'contact'), '') <> '' or coalesce(btrim(pr->>'link'), '') <> '' then return jsonb_build_object('ok', false, 'error', 'profile'); end if;
  else
    if p_zone is null or p_zone !~ '^[a-z0-9\-]{2,40}$' or p_x is null or p_y is null or p_merc not in ('gate', 'ration', 'acubus', 'magwi') or p_cage <> 'hell'
      or coalesce(p_mk, '') !~ '^[a-zA-Z0-9_~:\-]{1,40}$' then return jsonb_build_object('ok', false, 'error', 'bad'); end if;
  end if;
  insert into hm_stalls(player, kind, key, cage, qty, pb, cur, name, seller, zone, x, y, merc, mname, mk, safe, until)
    values (me, p_kind, p_key, p_cage, p_qty, case when cur = 'note' then round(p_pb) else round(p_pb, 2) end, cur, left(coalesce(p_name, ''), 40), left(coalesce(p_seller, ''), 24),
      case when p_kind = 'merc' then p_zone end, case when p_kind = 'merc' then p_x end, case when p_kind = 'merc' then p_y end,
      case when p_kind = 'merc' then p_merc end, case when p_kind = 'merc' then left(coalesce(p_mname, ''), 24) end, case when p_kind = 'merc' then p_mk end,
      case when p_kind = 'merc' then greatest(0, least(2, coalesce(p_safe, 0))) else 0 end,
      now() + make_interval(hours => greatest(1, least(72, coalesce(p_hours, 72)))))
    returning * into s;
  return jsonb_build_object('ok', true, 'stall', hm_stall_row(s));
end $function$
;

CREATE OR REPLACE FUNCTION public.hm_consign_ask(p_token text, p_rental text, p_key text, p_cage text, p_qty integer, p_pb numeric, p_cur text, p_name text, p_fee integer, p_myname text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare me uuid; r hm_rentals%rowtype; cur text; n int; cid bigint;
begin
  me := case when coalesce(p_token, '') = '' then null else hm_player_of(p_token) end;
  if me is null then return jsonb_build_object('ok', false, 'error', 'login'); end if;
  perform hm_rental_settle(p_rental);
  select * into r from hm_rentals where id = p_rental;
  if not found or r.owner is null then return jsonb_build_object('ok', false, 'error', 'none'); end if;
  if jsonb_typeof(r.shop -> 'staff') is distinct from 'object' then return jsonb_build_object('ok', false, 'error', 'nostaff'); end if; -- 228차: 직원이 없는 가게는 판매 의뢰도 받지 않는다
  if r.owner = me then return jsonb_build_object('ok', false, 'error', 'self'); end if;
  cur := case when p_cage = 'hell' then 'note' else 'cash' end; -- 224차: 지옥 물건은 노전 (지옥 은행) · 현실 물건은 그 도시 돈 (현실 은행)
  if p_key !~ '^[a-zA-Z0-9_\-:]{1,40}$' or p_cage not in ('real', 'hell') or p_qty is null or p_qty < 1 or p_qty > 999 or p_pb is null or p_pb < 1 or p_pb > 1e10 or p_fee is null or p_fee < 1 or p_fee > 90 then return jsonb_build_object('ok', false, 'error', 'bad'); end if;
  select count(*) into n from hm_consign where by_player = me and state = 'ask';
  if n >= 3 then return jsonb_build_object('ok', false, 'error', 'many'); end if;
  select count(*) into n from hm_consign where rental = p_rental and state = 'ask';
  if n >= 10 then return jsonb_build_object('ok', false, 'error', 'busy'); end if;
  insert into hm_consign(rental, owner, by_player, by_name, key, cage, qty, pb, cur, name, fee)
    values (p_rental, r.owner, me, left(coalesce(p_myname, ''), 24), p_key, p_cage, p_qty, case when cur = 'note' then round(p_pb) else round(p_pb, 2) end, cur, left(coalesce(p_name, ''), 40), p_fee)
    returning id into cid;
  perform hm_rental_post(r.owner, 'consign', jsonb_build_object('cid', cid, 'rental', p_rental, 'shop', r.name, 'name', left(coalesce(p_name, ''), 40), 'qty', p_qty, 'pb', p_pb, 'cur', cur, 'fee', p_fee, 'from', left(coalesce(p_myname, ''), 24)));
  return jsonb_build_object('ok', true, 'cid', cid);
end $function$
;

-- 228차 천궁대 양궁장 '천사 지키기' 기록판: 사람마다 최고 점수 하나 · 20초에 한 번 · 점수 상한 20만
create table if not exists public.hm_archery (player uuid primary key, name text not null default '', best int not null default 0, at timestamptz not null default now(), last timestamptz);
alter table public.hm_archery enable row level security;
create or replace function public.hm_archery_top(p_n int default 10) returns jsonb language sql stable security definer set search_path to 'public' as $$
  select coalesce(jsonb_agg(jsonb_build_object('n', name, 's', best) order by best desc, at asc), '[]'::jsonb)
  from (select name, best, at from hm_archery where best > 0 order by best desc, at asc limit greatest(1, least(coalesce(p_n, 10), 20))) t;
$$;
create or replace function public.hm_archery_submit(p_token text, p_score int, p_name text) returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare me uuid; r hm_archery%rowtype; nm text;
begin
  me := case when coalesce(p_token, '') = '' then null else hm_player_of(p_token) end;
  if me is null then return jsonb_build_object('ok', false, 'error', 'login', 'top', hm_archery_top(10)); end if;
  if p_score is null or p_score < 0 or p_score > 200000 then return jsonb_build_object('ok', false, 'error', 'bad'); end if;
  nm := left(coalesce(nullif(btrim(p_name), ''), '?'), 24);
  select * into r from hm_archery where player = me for update;
  if found and r.last is not null and r.last > now() - interval '20 seconds' then return jsonb_build_object('ok', true, 'best', r.best, 'top', hm_archery_top(10)); end if;
  insert into hm_archery(player, name, best, at, last) values (me, nm, p_score, now(), now())
    on conflict (player) do update set name = excluded.name, last = now(),
      best = greatest(hm_archery.best, excluded.best), at = case when excluded.best > hm_archery.best then now() else hm_archery.at end;
  select * into r from hm_archery where player = me;
  return jsonb_build_object('ok', true, 'best', r.best, 'top', hm_archery_top(10));
end $$;
revoke all on function public.hm_archery_submit(text, int, text) from public;
grant execute on function public.hm_archery_submit(text, int, text) to anon, authenticated;
grant execute on function public.hm_archery_top(int) to anon, authenticated;
