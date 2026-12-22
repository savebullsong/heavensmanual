-- 279차(긴급): 깃털 상품 '테카 외골격' — 천국의 외골격 강화 프레임 · 30일 · 깃털 20 · 무게 한도 +50kg (어느 세계에서나)
-- 사용자가 "DB 적용"이라고 할 때만 올린다. 올리기 전엔 클라이언트가 상점 목록에 보이지 않게 한다 (price.exo 가 오기 전엔 숨김).
-- 사면 남은 기간에 30일을 더한다 (끝났으면 지금부터 30일).

alter table public.feathers add column if not exists exo_until timestamptz;

create or replace function public.hm_feather_cost(p_what text)
 returns integer language sql immutable as $function$
  select case p_what when 'lift' then 20 when 'gate' then 50 when 'ration' then 70 when 'acubus' then 90 when 'magwi' then 100 when 'rebirth' then 100 when 'miracle' then 5 when 'immig' then 50 when 'exo' then 20 else null end
$function$;

create or replace function public.hm_feather_buy(p_token text, p_what text, p_qty integer default 1, p_name text default null::text, p_nonce text default null::text)
 returns jsonb language plpgsql security definer set search_path to 'public' as $function$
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
  elsif q < 1 or q > (case p_what when 'miracle' then 99 when 'lift' then 10 when 'exo' then 1 else 9 end) then
    return jsonb_build_object('ok', false, 'error', 'bad');
  end if;
  if r.n < cost * q then return jsonb_build_object('ok', false, 'error', 'feather', 'have', r.n, 'need', cost * q); end if;
  if p_what = 'lift' then update feathers set n = n - cost * q, lift = lift + 10 * q, updated_at = now() where player = me;
  elsif p_what = 'miracle' then update feathers set n = n - cost * q, miracle = miracle + q, updated_at = now() where player = me;
  elsif p_what = 'rebirth' then update feathers set n = n - cost * q, rebirth = rebirth + q, updated_at = now() where player = me;
  elsif p_what = 'immig' then update feathers set n = n - cost * q, immig = immig + q, updated_at = now() where player = me;
  elsif p_what = 'exo' then update feathers set n = n - cost, exo_until = greatest(coalesce(exo_until, now()), now()) + interval '30 days', updated_at = now() where player = me;
  else
    cid := hm_merc_cid(p_what);
    update feathers set n = n - cost, mercs = hm_merc_prune(mercs) || jsonb_build_object(cid, hm_merc_roll(p_what, nm, now() + interval '30 days')), updated_at = now() where player = me;
  end if;
  insert into feather_log(player, delta, what, qty, after, nonce) values (me, -cost * q, left('buy:' || coalesce(cid, p_what), 40), q, r.n - cost * q, nc);
  return hm_feather_state(me) || case when cid is null then '{}'::jsonb else jsonb_build_object('cid', cid) end;
end $function$;

create or replace function public.hm_feather_state(p_me uuid)
 returns jsonb language plpgsql security definer set search_path to 'public' as $function$
declare r feathers%rowtype; adm boolean;
begin
  select * into r from feathers where player = p_me;
  select coalesce(admin, false) into adm from players where id = p_me;
  return jsonb_build_object('ok', true,
    'n', coalesce(r.n, 0), 'lift', coalesce(r.lift, 0), 'miracle', coalesce(r.miracle, 0), 'rebirth', coalesce(r.rebirth, 0), 'immig', coalesce(r.immig, 0),
    'exo', case when r.exo_until is null then null else floor(extract(epoch from r.exo_until) * 1000) end,
    'mercs', coalesce((select jsonb_object_agg(e.k, jsonb_build_object('name', e.v ->> 'name', 'until', floor(extract(epoch from (e.v ->> 'until')::timestamptz) * 1000),
                        'kind', coalesce(e.v ->> 'kind', split_part(e.k, '~', 1)), 'hp', coalesce((e.v ->> 'hp')::numeric, 1), 'pw', coalesce((e.v ->> 'pw')::numeric, 0.75)))
                        from jsonb_each(coalesce(r.mercs, '{}'::jsonb)) as e(k, v) where (e.v ->> 'until')::timestamptz > now() - interval '14 days'), '{}'::jsonb),
    'found', case when r.found_at is null then null else floor(extract(epoch from r.found_at) * 1000) end,
    'admin', coalesce(adm, false), 'sale', false, 'now', floor(extract(epoch from clock_timestamp()) * 1000),
    'price', jsonb_build_object('lift', hm_feather_cost('lift'), 'liftN', 10, 'gate', hm_feather_cost('gate'), 'ration', hm_feather_cost('ration'), 'acubus', hm_feather_cost('acubus'), 'magwi', hm_feather_cost('magwi'),
                                'rebirth', hm_feather_cost('rebirth'), 'miracle', hm_feather_cost('miracle'), 'immig', hm_feather_cost('immig'), 'exo', hm_feather_cost('exo'), 'days', 30));
end $function$;
