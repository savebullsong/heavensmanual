-- 173차 우주새 깃털: 서버 장부 · 깃털 상품 · 광고판 깃털 입찰. 'DB 적용' 때 한 번 실행한다 (다시 실행해도 된다).
--
-- 1) 깃털 장부 (feathers · feather_log)
--    깃털은 계정마다 서버가 센다 — 가방 물건이 아니라서 거래 · 떨굼 · 저장본 고치기로 늘릴 수 없다.
--    지금은 사지 못한다(준비 중). 관리자(players.admin)만 시험용으로 무료로 받는다.
--    인시토르가 떨군 깃털(백만에 하나)은 줍는 순간 장부로 — 기기가 알리는 것이라 한 계정에 30일에 하나까지.
-- 2) 깃털 상품 (값은 여기 한 곳에서 정한다 — 게임은 hm_feather_me 의 price 를 보여 준다)
--    지옥 엘리베이터 이용권 10장 = 깃털 20 · 관문 서큐버스 · 배급 서큐버스 · 아큐버스 용병 = 각 100 (30일 · 이름)
--    즉시 환생권 = 100 · 부활의 기적 = 5
--    쓸 때마다 hm_feather_use 로 한 장씩 뗀다. 같은 요청이 두 번 와도(망이 끊겼다 다시) 한 번만 — nonce
-- 3) 광고판(DOOH) 입찰: 관리자 광고 > 깃털 광고 > 현금 광고
--    40칸 = 관리자 + 깃털(최대 35) + 현금(보호 5칸 — 깃털이 빼앗지 못한다). 관리자 광고가 늘면 깃털 칸부터 준다.
--    깃털 칸이 비어 있으면 깃털 광고는 현금 광고가 빌려 쓰던 칸을 빼앗는다 (최소 깃털 200 / 하루).
--    칸이 다 찼으면 같은 돈끼리 입찰: 가장 낮은 값 + 올림 폭(입찰이 많을수록 커진다)을 시스템이 셈해 보여 준다.
--    밀려난 광고는 24시간 더 나간 뒤 내려가고, 그때 남은 몫(깃털 · 현금)을 돌려받는다. 새 광고는 그때 시작한다.
--    한 사람 한 광고 · 하루 여섯 번까지 입찰 (밀려나는 중인 내 광고가 있으면 새 광고는 그 뒤에 시작).

-- ───────── 1) 깃털 장부 ─────────
create table if not exists public.feathers (
  player uuid primary key references public.players(id) on delete cascade,
  n int not null default 0 check (n >= 0),
  lift int not null default 0 check (lift >= 0),
  miracle int not null default 0 check (miracle >= 0),
  rebirth int not null default 0 check (rebirth >= 0),
  mercs jsonb not null default '{}'::jsonb,
  found_at timestamptz,
  updated_at timestamptz not null default now()
);
create table if not exists public.feather_log (
  id bigserial primary key,
  player uuid not null,
  delta int not null,
  what text not null,
  qty int not null default 1,
  after int not null,
  nonce text,
  at timestamptz not null default now()
);
create index if not exists feather_log_player_at on public.feather_log (player, at desc);
create unique index if not exists feather_log_nonce on public.feather_log (player, nonce) where nonce is not null;
alter table public.feathers enable row level security;
alter table public.feather_log enable row level security;
revoke all on public.feathers from anon, authenticated;
revoke all on public.feather_log from anon, authenticated;

-- 값 (깃털)
create or replace function public.hm_feather_cost(p_what text)
returns int language sql immutable as $$
  select case p_what when 'lift' then 20 when 'gate' then 100 when 'ration' then 100 when 'acubus' then 100 when 'rebirth' then 100 when 'miracle' then 5 else null end
$$;

-- 장부 한 줄 (게임이 그대로 쓴다) — 안에서만
create or replace function public.hm_feather_state(p_me uuid)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare r feathers%rowtype; adm boolean;
begin
  select * into r from feathers where player = p_me;
  select coalesce(admin, false) into adm from players where id = p_me;
  return jsonb_build_object('ok', true,
    'n', coalesce(r.n, 0), 'lift', coalesce(r.lift, 0), 'miracle', coalesce(r.miracle, 0), 'rebirth', coalesce(r.rebirth, 0),
    'mercs', coalesce((select jsonb_object_agg(e.k, jsonb_build_object('name', e.v ->> 'name', 'until', floor(extract(epoch from (e.v ->> 'until')::timestamptz) * 1000)))
                        from jsonb_each(coalesce(r.mercs, '{}'::jsonb)) as e(k, v) where (e.v ->> 'until')::timestamptz > now()), '{}'::jsonb),
    'found', case when r.found_at is null then null else floor(extract(epoch from r.found_at) * 1000) end,
    'admin', coalesce(adm, false), 'sale', false, 'now', floor(extract(epoch from clock_timestamp()) * 1000),
    'price', jsonb_build_object('lift', hm_feather_cost('lift'), 'liftN', 10, 'gate', hm_feather_cost('gate'), 'ration', hm_feather_cost('ration'), 'acubus', hm_feather_cost('acubus'),
                                'rebirth', hm_feather_cost('rebirth'), 'miracle', hm_feather_cost('miracle'), 'days', 30));
end $$;

-- 깃털을 더한다 (광고 환불 · 주운 깃털) — 안에서만
create or replace function public.hm_feather_add(p_me uuid, p_n int, p_what text)
returns int language plpgsql security definer set search_path to 'public' as $$
declare nn int;
begin
  if p_me is null or coalesce(p_n, 0) <= 0 then return null; end if;
  insert into feathers(player) values (p_me) on conflict (player) do nothing;
  update feathers set n = n + p_n, updated_at = now() where player = p_me returning n into nn;
  insert into feather_log(player, delta, what, qty, after) values (p_me, p_n, left(p_what, 40), 1, nn);
  return nn;
end $$;

-- 내 장부
create or replace function public.hm_feather_me(p_token text)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare me uuid;
begin
  me := case when coalesce(p_token, '') = '' then null else hm_player_of(p_token) end;
  if me is null then return jsonb_build_object('ok', false, 'error', 'login'); end if;
  return hm_feather_state(me);
end $$;

-- 사기: feather(관리자만 · 무료) · lift(10장 묶음) · miracle · rebirth · gate · ration · acubus(이름 1~12자 · 30일, 남은 날에 더한다 · 이름은 새로)
create or replace function public.hm_feather_buy(p_token text, p_what text, p_qty int default 1, p_name text default null, p_nonce text default null)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare me uuid; adm boolean; r feathers%rowtype; cost int; q int; nm text; until0 timestamptz; nc text;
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
  elsif q < 1 or q > (case p_what when 'miracle' then 99 when 'lift' then 10 else 9 end) then
    return jsonb_build_object('ok', false, 'error', 'bad');
  end if;
  if r.n < cost * q then return jsonb_build_object('ok', false, 'error', 'feather', 'have', r.n, 'need', cost * q); end if;
  if p_what = 'lift' then update feathers set n = n - cost * q, lift = lift + 10 * q, updated_at = now() where player = me;
  elsif p_what = 'miracle' then update feathers set n = n - cost * q, miracle = miracle + q, updated_at = now() where player = me;
  elsif p_what = 'rebirth' then update feathers set n = n - cost * q, rebirth = rebirth + q, updated_at = now() where player = me;
  else
    until0 := greatest(coalesce((r.mercs -> p_what ->> 'until')::timestamptz, now()), now()) + interval '30 days';
    update feathers set n = n - cost, mercs = jsonb_set(coalesce(mercs, '{}'::jsonb), array[p_what], jsonb_build_object('name', nm, 'until', until0)), updated_at = now() where player = me;
  end if;
  insert into feather_log(player, delta, what, qty, after, nonce) values (me, -cost * q, 'buy:' || p_what, q, r.n - cost * q, nc);
  return hm_feather_state(me);
end $$;

-- 쓰기: lift · miracle · rebirth 한 장
create or replace function public.hm_feather_use(p_token text, p_what text, p_nonce text default null)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare me uuid; r feathers%rowtype; have int; nc text;
begin
  me := case when coalesce(p_token, '') = '' then null else hm_player_of(p_token) end;
  if me is null then return jsonb_build_object('ok', false, 'error', 'login'); end if;
  if p_what not in ('lift', 'miracle', 'rebirth') then return jsonb_build_object('ok', false, 'error', 'bad'); end if;
  nc := nullif(left(coalesce(p_nonce, ''), 64), '');
  if nc is not null and exists (select 1 from feather_log where player = me and nonce = nc) then return hm_feather_state(me) || jsonb_build_object('dup', true); end if;
  select * into r from feathers where player = me for update;
  have := case p_what when 'lift' then coalesce(r.lift, 0) when 'miracle' then coalesce(r.miracle, 0) else coalesce(r.rebirth, 0) end;
  if have <= 0 then return jsonb_build_object('ok', false, 'error', 'none'); end if;
  if p_what = 'lift' then update feathers set lift = lift - 1, updated_at = now() where player = me;
  elsif p_what = 'miracle' then update feathers set miracle = miracle - 1, updated_at = now() where player = me;
  else update feathers set rebirth = rebirth - 1, updated_at = now() where player = me; end if;
  insert into feather_log(player, delta, what, qty, after, nonce) values (me, 0, 'use:' || p_what, 1, r.n, nc);
  return hm_feather_state(me);
end $$;

-- 인시토르의 깃털을 주웠다 (30일에 하나까지)
create or replace function public.hm_feather_found(p_token text, p_where text default '')
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare me uuid; r feathers%rowtype;
begin
  me := case when coalesce(p_token, '') = '' then null else hm_player_of(p_token) end;
  if me is null then return jsonb_build_object('ok', false, 'error', 'login'); end if;
  insert into feathers(player) values (me) on conflict (player) do nothing;
  select * into r from feathers where player = me for update;
  if r.found_at is not null and r.found_at > now() - interval '30 days' then return hm_feather_state(me) || jsonb_build_object('ok', false, 'error', 'limit'); end if;
  update feathers set n = n + 1, found_at = now(), updated_at = now() where player = me;
  insert into feather_log(player, delta, what, qty, after) values (me, 1, 'found:' || left(coalesce(p_where, ''), 24), 1, r.n + 1);
  return hm_feather_state(me);
end $$;

-- 관리자 화면: 깃털을 가진 계정 (많은 순)
create or replace function public.hm_feather_admin_list(p_secret text)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
begin
  if not hm_secret_ok(p_secret) then return jsonb_build_object('error', 'denied'); end if;
  return coalesce((select jsonb_agg(jsonb_build_object('who', p.username, 'n', f.n, 'lift', f.lift, 'miracle', f.miracle, 'rebirth', f.rebirth, 'mercs', f.mercs, 'at', f.updated_at) order by f.n desc, f.updated_at desc)
    from (select * from feathers order by n desc, updated_at desc limit 200) f join players p on p.id = f.player), '[]'::jsonb);
end $$;

-- ───────── 3) 광고판 입찰 ─────────
alter table public.ads add column if not exists pay text not null default 'cash';
alter table public.ads add column if not exists doom_at timestamptz;
alter table public.ads add column if not exists due numeric not null default 0;
alter table public.ads add column if not exists refund_f int not null default 0;

-- 다 나간 광고를 닫는다 — 밀려난 광고(doom_at)는 그때 남은 몫을 돌려준다 (깃털은 장부로 · 현금은 은행 환불 받기로)
create or replace function public.hm_ad_tidy()
returns void language plpgsql security definer set search_path to 'public' as $$
declare r record;
begin
  for r in select * from ads where status = 'live' and ends_at <= now() for update loop
    if r.doom_at is null then
      update ads set status = 'done' where id = r.id;
    elsif r.pay = 'feather' then
      update ads set status = 'out', refund_f = coalesce(r.due, 0)::int, refund = 0, refund_claimed = true where id = r.id;
      if coalesce(r.due, 0) > 0 and r.owner is not null then perform hm_feather_add(r.owner, r.due::int, 'ad:back'); end if;
    else
      update ads set status = 'out', refund = coalesce(r.due, 0), refund_claimed = coalesce(r.due, 0) <= 0 where id = r.id;
    end if;
  end loop;
end $$;

-- 광고 주인에게 알림 문자 (관리자 계정이 보낸다)
create or replace function public.hm_ad_note(p_owner uuid, p_body text)
returns void language plpgsql security definer set search_path to 'public' as $$
declare adm uuid;
begin
  if p_owner is null then return; end if;
  select id into adm from players where admin order by created_at limit 1;
  if adm is not null and adm <> p_owner then insert into messages(from_player, to_player, body) values (adm, p_owner, p_body); end if;
end $$;

-- 곧바로 내린다 (관리자 환불 · 칸이 줄었을 때): 아직 나가지 않은 광고는 모두, 나가는 중이면 남은 몫 + 밀려나며 쌓인 몫
create or replace function public.hm_ad_oust(p_id bigint, p_why text)
returns numeric language plpgsql security definer set search_path to 'public' as $$
declare r record; back numeric; t0 timestamptz; rate numeric;
begin
  select * into r from ads where id = p_id and status = 'live' for update;
  if not found then return 0; end if;
  t0 := coalesce(r.starts_at, r.created_at);
  if t0 > now() then back := r.amount;
  else
    rate := r.amount / greatest(1, coalesce(r.days, 1) * 86400.0);
    back := least(r.amount, floor(rate * greatest(0, extract(epoch from (r.ends_at - now())))) + coalesce(r.due, 0));
  end if;
  if r.pay = 'feather' then
    update ads set status = p_why, refund = 0, refund_f = back::int, refund_claimed = true, due = 0, ends_at = least(ends_at, now()) where id = p_id;
    if back > 0 then perform hm_feather_add(r.owner, back::int, 'ad:' || p_why); end if;
    perform hm_ad_note(r.owner, '§ad|f' || p_why || '|' || back::text);
  else
    update ads set status = p_why, refund = back, refund_claimed = back <= 0, due = 0, ends_at = least(ends_at, now()) where id = p_id;
    perform hm_ad_note(r.owner, '§ad|' || p_why || '|' || back::text);
  end if;
  return back;
end $$;

-- 입찰에 밀린다: 아직 나가지 않았으면 곧바로 모두 돌려주고 그 시작 시각을 넘긴다.
-- 나가는 중이면 24시간 더 나간 뒤 내려가고(그때 남은 몫을 돌려준다) 그 시각을 넘긴다 — 새 광고가 그때 시작한다
create or replace function public.hm_ad_doom(p_id bigint)
returns timestamptz language plpgsql security definer set search_path to 'public' as $$
declare r record; t0 timestamptz; t1 timestamptz; d numeric; rate numeric;
begin
  select * into r from ads where id = p_id and status = 'live' and doom_at is null for update;
  if not found then return now(); end if;
  t0 := coalesce(r.starts_at, r.created_at);
  if t0 > now() then perform hm_ad_oust(p_id, 'out'); return t0; end if;
  t1 := least(r.ends_at, now() + interval '24 hours');
  rate := r.amount / greatest(1, coalesce(r.days, 1) * 86400.0);
  d := least(r.amount, floor(rate * greatest(0, extract(epoch from (r.ends_at - t1)))));
  update ads set doom_at = t1, ends_at = t1, due = d where id = p_id;
  perform hm_ad_note(r.owner, '§ad|' || case when r.pay = 'feather' then 'f24' else 'o24' end || '|' || d::text || '|' || floor(extract(epoch from t1) * 1000)::text);
  return t1;
end $$;

-- 칸 셈: a 관리자 · capf 깃털 칸 · capc 현금이 쓸 수 있는 칸 · f/c 밀려나지 않은(나가는 중 + 기다리는) 광고 수 · low 가장 낮은 하루 값 · step 올림 폭 · need 지금 들어갈 하루 값 · push 깃털이 현금 칸을 빼앗는다
create or replace function public.hm_ad_pools(out a int, out capf int, out capc int, out f int, out c int, out lowf numeric, out lowc numeric,
  out stepf numeric, out stepc numeric, out needf numeric, out needc numeric, out push boolean, out cfloor int)
language plpgsql security definer set search_path to 'public' as $$
declare hotf int; hotc int;
begin
  select least(count(*), 40)::int into a from ads where status = 'admin';
  cfloor := least(5, 40 - a);
  capf := 40 - a - cfloor;
  select count(*)::int, min(daily) into f, lowf from ads where status = 'live' and pay = 'feather' and doom_at is null;
  select count(*)::int, min(coalesce(daily, amount)) into c, lowc from ads where status = 'live' and pay = 'cash' and doom_at is null;
  capc := 40 - a - least(f, capf);
  select count(*) filter (where pay = 'feather')::int, count(*) filter (where pay = 'cash')::int into hotf, hotc from ads where owner is not null and created_at > now() - interval '1 day';
  stepf := greatest(20, ceil(coalesce(lowf, 200) * (0.05 + 0.01 * least(hotf, 20)) / 10) * 10);
  stepc := greatest(2500, ceil(coalesce(lowc, 10000) * (0.05 + 0.01 * least(hotc, 20)) / 500) * 500);
  push := f < capf and f + c >= 40 - a;
  needf := case when capf <= 0 then null when f >= capf then lowf + stepf else 200 end;
  needc := case when capc <= 0 then null when c >= capc then lowc + stepc else 10000 end;
end $$;

-- 칸이 줄었으면(관리자 광고가 늘었다) 넘친 광고를 낮은 값부터 곧바로 내린다 — 깃털 먼저, 그다음 현금
create or replace function public.hm_dooh_trim()
returns void language plpgsql security definer set search_path to 'public' as $$
declare pl record; loser bigint;
begin
  loop
    select * into pl from hm_ad_pools();
    exit when pl.f <= pl.capf;
    select id into loser from ads where status = 'live' and pay = 'feather' and doom_at is null order by daily asc, created_at desc, id desc limit 1;
    exit when loser is null;
    perform hm_ad_oust(loser, 'out');
  end loop;
  loop
    select * into pl from hm_ad_pools();
    exit when pl.c <= pl.capc;
    select id into loser from ads where status = 'live' and pay = 'cash' and doom_at is null order by coalesce(daily, amount) asc, created_at desc, id desc limit 1;
    exit when loser is null;
    perform hm_ad_oust(loser, 'out');
  end loop;
  -- 밀려나는 중인 광고도 화면에 못 나갈 만큼 관리자 광고가 늘었으면 곧바로 내리고 남은 몫까지 돌려준다 (보이지 않는 시간의 값을 받지 않게)
  loop
    select * into pl from hm_ad_pools();
    exit when (select count(*) from ads where status = 'live' and coalesce(starts_at, created_at) <= now()) <= 40 - pl.a;
    select id into loser from ads where status = 'live' and doom_at is not null and coalesce(starts_at, created_at) <= now() order by coalesce(daily, amount) asc, created_at desc, id desc limit 1;
    exit when loser is null;
    perform hm_ad_oust(loser, 'out');
  end loop;
end $$;

-- 지금 시간표 (그림은 빼고) — 누구나. 나가는 중인 광고만 (밀려나는 중 포함 · 기다리는 광고는 빼고), 관리자 > 깃털 > 현금 순
create or replace function public.hm_dooh_now()
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare pl record;
begin
  perform pg_advisory_xact_lock(830083);
  perform hm_ad_tidy();
  perform hm_dooh_trim();
  select * into pl from hm_ad_pools();
  return jsonb_build_object(
    'now', floor(extract(epoch from clock_timestamp()) * 1000),
    'base', 10000, 'step', pl.stepc, 'cap', 40, 'maxDays', 3, 'adminN', pl.a,
    'full', pl.capc <= 0 or pl.c >= pl.capc, 'min', coalesce(pl.needc, 0), 'low', pl.lowc, 'link', true,
    'cash', jsonb_build_object('base', 10000, 'step', pl.stepc, 'cap', pl.capc, 'n', pl.c, 'floor', pl.cfloor, 'full', pl.capc <= 0 or pl.c >= pl.capc, 'min', pl.needc, 'low', pl.lowc),
    'feather', jsonb_build_object('on', true, 'base', 200, 'step', pl.stepf, 'cap', pl.capf, 'n', pl.f, 'full', pl.capf <= 0 or pl.f >= pl.capf, 'push', pl.push, 'min', pl.needf, 'low', pl.lowf),
    'list', coalesce((select jsonb_agg(x.o order by x.g, x.s1, x.s2) from (select * from (
        select jsonb_build_object('id', aa.id, 'kind', aa.kind, 'body', aa.body, 'color', aa.color, 'link', aa.link) as o, 0 as g, aa.sort::numeric as s1, aa.id::numeric as s2
          from (select * from ads where status = 'admin' order by sort, id limit 40) aa
        union all
        select jsonb_build_object('id', id, 'kind', kind, 'body', body, 'color', color, 'link', link), case when pay = 'feather' then 1 else 2 end, -coalesce(daily, amount), extract(epoch from created_at)::numeric
          from ads where status = 'live' and coalesce(starts_at, created_at) <= now()
      ) y order by y.g, y.s1, y.s2 limit 40) x), '[]'::jsonb));
end $$;

-- 입찰 · 결제: 현금(현실 은행) 또는 깃털(장부). 하루 값 × 기간(1~3일)
drop function if exists public.hm_dooh_bid(text, text, text, text, text, numeric, int, text);
create or replace function public.hm_dooh_bid(p_token text, p_kind text, p_body text, p_img text, p_color text, p_daily numeric, p_days int, p_link text default '', p_pay text default 'cash')
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare me uuid; sv jsonb; bk numeric; rl text; pl record; need numeric; total numeric; loser bigint; nid bigint; b text; mine int; today int; l text; t0 timestamptz; fr feathers%rowtype; mydoom timestamptz; free boolean; v_pay text; fleft int;
begin
  me := case when coalesce(p_token, '') = '' then null else hm_player_of(p_token) end;
  if me is null then return jsonb_build_object('ok', false, 'error', 'login'); end if;
  v_pay := coalesce(p_pay, 'cash');
  if v_pay not in ('cash', 'feather') then return jsonb_build_object('ok', false, 'error', 'bad'); end if;
  b := btrim(coalesce(p_body, ''));
  if p_kind not in ('text', 'img') then return jsonb_build_object('ok', false, 'error', 'bad'); end if;
  if p_kind = 'text' and (length(b) < 1 or length(b) > 40) then return jsonb_build_object('ok', false, 'error', 'bad'); end if;
  if p_kind = 'img' and (p_img is null or length(p_img) > 160000 or p_img !~ '^data:image/(png|jpeg|webp);base64,') then return jsonb_build_object('ok', false, 'error', 'img'); end if;
  if length(b) > 40 then return jsonb_build_object('ok', false, 'error', 'bad'); end if;
  if p_color is not null and p_color !~ '^#[0-9a-fA-F]{6}$' then return jsonb_build_object('ok', false, 'error', 'bad'); end if;
  if p_daily is null or p_daily <= 0 or p_daily <> floor(p_daily) or p_daily > (case when v_pay = 'feather' then 1000000 else 100000000 end) then return jsonb_build_object('ok', false, 'error', 'bad'); end if;
  if p_days is null or p_days < 1 or p_days > 3 then return jsonb_build_object('ok', false, 'error', 'days'); end if;
  l := hm_ad_link_clean(p_link);
  if l = 'BAD' then return jsonb_build_object('ok', false, 'error', 'bad'); end if;
  perform pg_advisory_xact_lock(830083); -- 입찰은 한 번에 하나씩
  perform hm_ad_tidy();
  perform hm_dooh_trim();
  select count(*) into mine from ads where owner = me and status = 'live' and doom_at is null;
  if mine >= 1 then return jsonb_build_object('ok', false, 'error', 'many'); end if;
  select count(*) into today from ads where owner = me and created_at > now() - interval '1 day';
  if today >= 6 then return jsonb_build_object('ok', false, 'error', 'wait'); end if;
  select save into sv from players where id = me for update;
  if sv is null then return jsonb_build_object('ok', false, 'error', 'realm'); end if;
  rl := coalesce(sv ->> 'realm', 'real');
  if rl not in ('real', 'heaven') then return jsonb_build_object('ok', false, 'error', 'realm'); end if;
  select * into pl from hm_ad_pools();
  total := p_daily * p_days;
  if v_pay = 'feather' then
    if pl.capf <= 0 then return jsonb_build_object('ok', false, 'error', 'full'); end if;
    free := pl.f < pl.capf and pl.f + pl.c < 40 - pl.a;
    need := case when pl.f < pl.capf then 200 else pl.needf end;
    if p_daily < need then return jsonb_build_object('ok', false, 'error', 'low', 'min', need); end if;
    insert into feathers(player) values (me) on conflict (player) do nothing;
    select * into fr from feathers where player = me for update;
    if fr.n < total then return jsonb_build_object('ok', false, 'error', 'feather', 'have', fr.n); end if;
    if free then t0 := now();
    elsif pl.f < pl.capf then
      select id into loser from ads where status = 'live' and pay = 'cash' and doom_at is null order by coalesce(daily, amount) asc, created_at desc, id desc limit 1;
      t0 := hm_ad_doom(loser);
    else
      select id into loser from ads where status = 'live' and pay = 'feather' and doom_at is null order by daily asc, created_at desc, id desc limit 1;
      t0 := hm_ad_doom(loser);
    end if;
    update feathers set n = n - total::int, updated_at = now() where player = me returning n into fleft;
    insert into feather_log(player, delta, what, qty, after) values (me, -total::int, 'ad', p_days, fleft);
  else
    if pl.capc <= 0 then return jsonb_build_object('ok', false, 'error', 'full'); end if;
    free := pl.c < pl.capc;
    need := case when free then 10000 else pl.needc end;
    if p_daily < need then return jsonb_build_object('ok', false, 'error', 'low', 'min', need); end if;
    bk := coalesce((sv ->> 'bank')::numeric, 0);
    if bk < total then return jsonb_build_object('ok', false, 'error', 'money'); end if;
    if free then t0 := now();
    else
      select id into loser from ads where status = 'live' and pay = 'cash' and doom_at is null order by coalesce(daily, amount) asc, created_at desc, id desc limit 1;
      t0 := hm_ad_doom(loser);
    end if;
    update players set save = jsonb_set(sv, '{bank}'::text[], to_jsonb(bk - total)), updated_at = now() where id = me;
  end if;
  -- 한 사람 한 광고: 밀려나는 중인 내 광고가 아직 나가고 있으면 그 뒤에 시작
  select max(ends_at) into mydoom from ads where owner = me and status = 'live' and doom_at is not null;
  if mydoom is not null and mydoom > t0 then t0 := mydoom; end if;
  if t0 < now() then t0 := now(); end if;
  insert into ads(owner, kind, body, img, color, amount, daily, days, slot, status, starts_at, ends_at, link, pay)
    values (me, p_kind, b, case when p_kind = 'img' then p_img else null end, p_color, total, p_daily, p_days, null, 'live', t0, t0 + make_interval(days => p_days), l, v_pay)
    returning id into nid;
  return jsonb_build_object('ok', true, 'id', nid, 'pay', v_pay,
    'bank', case when v_pay = 'cash' then bk - total else coalesce((sv ->> 'bank')::numeric, 0) end,
    'feathers', case when v_pay = 'feather' then fleft else null end,
    'wait', t0 > now() + interval '1 minute',
    'starts', floor(extract(epoch from t0) * 1000), 'ends', floor(extract(epoch from t0 + make_interval(days => p_days)) * 1000));
end $$;

-- 현금 환불만 은행으로 (깃털 환불은 장부로 이미 들어갔다)
create or replace function public.hm_ad_claim(p_token text)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare me uuid; total numeric; k int;
begin
  me := case when coalesce(p_token, '') = '' then null else hm_player_of(p_token) end;
  if me is null then return jsonb_build_object('ok', false); end if;
  perform hm_ad_tidy();
  with c as (update ads set refund_claimed = true where owner = me and not refund_claimed and refund > 0 and pay = 'cash' returning refund)
  select coalesce(sum(refund), 0), count(*) into total, k from c;
  return jsonb_build_object('ok', true, 'amount', total, 'n', k);
end $$;

-- 내 광고 (돈 종류 · 시작 · 밀려나 내려갈 때 · 돌려받을 몫까지)
create or replace function public.hm_ad_mine(p_token text)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare me uuid;
begin
  me := case when coalesce(p_token, '') = '' then null else hm_player_of(p_token) end;
  if me is null then return '[]'::jsonb; end if;
  perform hm_ad_tidy();
  return coalesce((select jsonb_agg(x order by x.at desc) from (
    select id, kind, body, amount, slot, status, days, daily, pay, due, refund_f,
           floor(extract(epoch from created_at) * 1000) as at, floor(extract(epoch from coalesce(starts_at, created_at)) * 1000) as starts,
           floor(extract(epoch from ends_at) * 1000) as ends, case when doom_at is null then null else floor(extract(epoch from doom_at) * 1000) end as doom, refund
      from ads where owner = me order by created_at desc limit 20) x), '[]'::jsonb);
end $$;

-- 관리자: 돈 종류 · 기다리는 광고 · 밀려나는 광고도 보인다
create or replace function public.hm_dooh_admin_list(p_secret text)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
begin
  if not hm_secret_ok(p_secret) then return jsonb_build_object('error', 'denied'); end if;
  perform hm_ad_tidy();
  return jsonb_build_object(
    'admin', coalesce((select jsonb_agg(jsonb_build_object('id', id, 'kind', kind, 'body', body, 'color', color, 'sort', sort, 'on', status = 'admin', 'img', img, 'link', link) order by sort, id) from ads where status in ('admin', 'off')), '[]'::jsonb),
    'live', coalesce((select jsonb_agg(jsonb_build_object('id', a.id, 'kind', a.kind, 'body', a.body, 'color', a.color, 'img', a.img, 'link', a.link, 'amount', a.amount, 'daily', coalesce(a.daily, a.amount), 'days', a.days, 'who', p.username, 'at', a.created_at, 'starts', coalesce(a.starts_at, a.created_at), 'ends', a.ends_at, 'pay', a.pay, 'doom', a.doom_at, 'due', a.due) order by a.pay desc, coalesce(a.daily, a.amount) desc, a.created_at) from ads a left join players p on p.id = a.owner where a.status = 'live'), '[]'::jsonb),
    'past', coalesce((select jsonb_agg(jsonb_build_object('id', a.id, 'kind', a.kind, 'body', a.body, 'color', a.color, 'img', a.img, 'link', a.link, 'amount', a.amount, 'daily', coalesce(a.daily, a.amount), 'days', a.days, 'who', p.username, 'at', a.created_at, 'ends', a.ends_at, 'status', a.status, 'refund', case when a.pay = 'feather' then a.refund_f else a.refund end, 'pay', a.pay) order by a.created_at desc) from (select * from ads where status in ('out', 'gone', 'done') and created_at > now() - interval '7 days' order by created_at desc limit 60) a left join players p on p.id = a.owner), '[]'::jsonb));
end $$;

-- 관리자 '정지(환불 없음)': 밀려나며 쌓인 몫도 돌려주지 않는다
create or replace function public.hm_dooh_admin_act(p_secret text, p_id bigint, p_op text, p_hours int default 24)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare r record; back numeric;
begin
  if not hm_secret_ok(p_secret) then return jsonb_build_object('error', 'denied'); end if;
  select * into r from ads where id = p_id;
  if not found then return jsonb_build_object('ok', false); end if;
  if p_op = 'extend' then
    if r.status <> 'live' then return jsonb_build_object('ok', false); end if;
    update ads set ends_at = ends_at + make_interval(hours => greatest(1, least(240, coalesce(p_hours, 24)))), doom_at = case when doom_at is null then null else ends_at + make_interval(hours => greatest(1, least(240, coalesce(p_hours, 24)))) end where id = p_id;
    return jsonb_build_object('ok', true);
  elsif p_op = 'stop' then
    if r.status in ('admin', 'off') then update ads set status = 'off' where id = p_id; return jsonb_build_object('ok', true); end if;
    if r.status <> 'live' then return jsonb_build_object('ok', false); end if;
    update ads set status = 'gone', refund = 0, refund_f = 0, due = 0, refund_claimed = true where id = p_id;
    perform hm_ad_note(r.owner, '§ad|gone|0');
    return jsonb_build_object('ok', true, 'refund', 0);
  elsif p_op = 'refund' then
    if r.status <> 'live' then return jsonb_build_object('ok', false); end if;
    back := hm_ad_oust(p_id, 'gone');
    return jsonb_build_object('ok', true, 'refund', back, 'pay', r.pay);
  elsif p_op = 'del' then
    if r.status in ('admin', 'off') then delete from ads where id = p_id; return jsonb_build_object('ok', true); end if;
    if r.status = 'live' then back := hm_ad_oust(p_id, 'gone'); return jsonb_build_object('ok', true, 'refund', back, 'pay', r.pay); end if;
    return jsonb_build_object('ok', false);
  end if;
  return jsonb_build_object('ok', false, 'error', 'bad');
end $$;

-- 부를 수 있는 것 / 없는 것
grant execute on function public.hm_feather_me(text) to anon, authenticated;
grant execute on function public.hm_feather_buy(text, text, int, text, text) to anon, authenticated;
grant execute on function public.hm_feather_use(text, text, text) to anon, authenticated;
grant execute on function public.hm_feather_found(text, text) to anon, authenticated;
grant execute on function public.hm_feather_admin_list(text) to anon, authenticated;
grant execute on function public.hm_dooh_now() to anon, authenticated;
grant execute on function public.hm_dooh_bid(text, text, text, text, text, numeric, int, text, text) to anon, authenticated;
grant execute on function public.hm_ad_mine(text) to anon, authenticated;
grant execute on function public.hm_ad_claim(text) to anon, authenticated;
grant execute on function public.hm_dooh_admin_list(text) to anon, authenticated;
grant execute on function public.hm_dooh_admin_act(text, bigint, text, int) to anon, authenticated;
revoke execute on function public.hm_feather_state(uuid) from public, anon, authenticated;
revoke execute on function public.hm_feather_add(uuid, int, text) from public, anon, authenticated;
revoke execute on function public.hm_feather_cost(text) from public, anon, authenticated;
revoke execute on function public.hm_ad_note(uuid, text) from public, anon, authenticated;
revoke execute on function public.hm_ad_doom(bigint) from public, anon, authenticated;
revoke execute on function public.hm_ad_pools() from public, anon, authenticated;
revoke execute on function public.hm_ad_oust(bigint, text) from public, anon, authenticated;
revoke execute on function public.hm_ad_tidy() from public, anon, authenticated;
revoke execute on function public.hm_dooh_trim() from public, anon, authenticated;
