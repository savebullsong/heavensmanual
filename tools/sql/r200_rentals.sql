-- 200차 임대 상가 (CENTRAUM) · 이민 패스트 트랙
-- 도시마다 정해 둔 빈 1층 건물(임대 매물)을 우주새 깃털로 30일씩 계약한다. 계약은 서버 장부에만 (게임 저장본이 아니라).
--   · 지금은 '분양 준비 중' — hm_rental_open() 이 false 인 동안은 관리자만 계약할 수 있다 (시험)
--   · 한 사람이 가진 상가 · 걸어 둔 입찰은 합쳐서 하나
--   · 계약이 끝나면: 입찰이 있으면 가장 높은 입찰자가 넘겨받고(그 값이 다음 30일 값), 없으면 빈 매물로
--   · 입찰은 걸 때 깃털을 맡겨 두고(장부에서 뗀다), 밀리면 바로 돌려준다
--   · 연장은 입찰이 없을 때만, 남은 기간이 30일 아래일 때 30일씩 (미리 최대 30일)
-- 함수는 모두 SECURITY DEFINER — 표는 RLS로 닫아 두고 함수로만 읽고 쓴다.

create table if not exists hm_rentals (
  id text primary key,                       -- '구역:i0,j0' (건물 바닥 첫 칸)
  owner uuid references players(id) on delete set null,
  owner_net text,                            -- 게임 안 아이디 (방문객 내보내기 확인용)
  owner_name text,
  name text not null default '',
  until timestamptz,
  price int not null default 100,
  shop jsonb not null default '{}'::jsonb,   -- 직원(외모 · 인사 · 가게 소개) · 메뉴 탭 · 상품 · 가구 자리
  started_at timestamptz,
  updated_at timestamptz not null default now()
);
create table if not exists hm_rental_bids (
  id bigserial primary key,
  rental text not null,
  bidder uuid not null references players(id) on delete cascade,
  bidder_net text, bidder_name text,
  amount int not null,
  state text not null default 'open',        -- open · won · back(돌려줌)
  at timestamptz not null default now()
);
create index if not exists hm_rental_bids_open on hm_rental_bids(rental) where state = 'open';
create table if not exists hm_rental_reports (
  id bigserial primary key, rental text not null, reporter uuid, reason text, at timestamptz not null default now(), done boolean not null default false
);
-- 우편함: 팔린 게임 상품의 값(sale) · 계약이 끝나 돌려줄 게임 상품(return) · 입찰 알림(outbid · bid) · 계약 넘김(won · lost) — 기기가 가져가며 '받음'으로
create table if not exists hm_rental_mail (
  id bigserial primary key, player uuid not null references players(id) on delete cascade, kind text not null, data jsonb not null default '{}'::jsonb,
  done boolean not null default false, at timestamptz not null default now()
);
create index if not exists hm_rental_mail_open on hm_rental_mail(player) where not done;
alter table hm_rental_mail enable row level security;
alter table hm_rentals enable row level security;
alter table hm_rental_bids enable row level security;
alter table hm_rental_reports enable row level security;

-- 분양을 모두에게 열었나 (지금은 준비 중 — 관리자 시험만)
create or replace function hm_rental_open() returns boolean language sql immutable as $$ select false $$;
create or replace function hm_rental_min() returns int language sql immutable as $$ select 100 $$;

-- 깃털 되돌려 주기 (입찰이 밀렸을 때 · 계약이 지워질 때)
create or replace function hm_rental_refund(p_bid bigint) returns void language plpgsql security definer set search_path = public as $$
declare b hm_rental_bids%rowtype; after int;
begin
  select * into b from hm_rental_bids where id = p_bid and state = 'open' for update;
  if not found then return; end if;
  update hm_rental_bids set state = 'back' where id = p_bid;
  insert into feathers(player) values (b.bidder) on conflict (player) do nothing;
  update feathers set n = n + b.amount, updated_at = now() where player = b.bidder returning n into after;
  insert into feather_log(player, delta, what, qty, after) values (b.bidder, b.amount, left('rentback:' || b.rental, 40), 1, after);
end $$;

create or replace function hm_rental_post(p_player uuid, p_kind text, p_data jsonb) returns void language sql security definer set search_path = public as $$
  insert into hm_rental_mail(player, kind, data) select p_player, p_kind, p_data where p_player is not null
$$;
-- 진열해 둔 게임 상품을 주인에게 돌려준다 (계약이 끝나거나 · 관리자가 상점을 비울 때) — 기기가 우편함에서 꺼내 보관 우리에 넣는다
create or replace function hm_rental_give_back(p_owner uuid, p_id text, p_shop jsonb) returns void language plpgsql security definer set search_path = public as $$
declare g jsonb;
begin
  if p_owner is null or p_shop is null or jsonb_typeof(p_shop->'gitems') <> 'array' then return; end if;
  for g in select * from jsonb_array_elements(p_shop->'gitems') loop
    if coalesce((g->>'qty')::int, 0) > 0 then perform hm_rental_post(p_owner, 'return', jsonb_build_object('rental', p_id, 'key', g->>'key', 'cage', g->>'cage', 'qty', (g->>'qty')::int, 'name', g->>'name')); end if;
  end loop;
end $$;

-- 끝난 계약 정리: 가장 높은 입찰자가 넘겨받는다 (나머지는 돌려준다) · 없으면 빈 매물
create or replace function hm_rental_settle(p_id text) returns void language plpgsql security definer set search_path = public as $$
declare r hm_rentals%rowtype; w hm_rental_bids%rowtype; x record;
begin
  select * into r from hm_rentals where id = p_id for update;
  if not found or r.owner is null or r.until is null or r.until > now() then return; end if;
  select * into w from hm_rental_bids where rental = p_id and state = 'open' order by amount desc, at asc limit 1;
  if found then
    update hm_rental_bids set state = 'won' where id = w.id;
    for x in select id from hm_rental_bids where rental = p_id and state = 'open' loop perform hm_rental_refund(x.id); end loop;
    if w.bidder = r.owner then -- 지금 주인이 이어 간다: 간판 · 꾸민 것은 그대로
      update hm_rentals set owner_net = coalesce(nullif(w.bidder_net, ''), owner_net), until = now() + interval '30 days', price = greatest(hm_rental_min(), w.amount), updated_at = now() where id = p_id;
    else
      perform hm_rental_give_back(r.owner, p_id, r.shop);
      perform hm_rental_post(r.owner, 'lost', jsonb_build_object('rental', p_id, 'name', r.name, 'to', w.bidder_name, 'amount', w.amount));
      perform hm_rental_post(w.bidder, 'won', jsonb_build_object('rental', p_id, 'amount', w.amount));
      update hm_rentals set owner = w.bidder, owner_net = w.bidder_net, owner_name = w.bidder_name, name = '', until = now() + interval '30 days', price = greatest(hm_rental_min(), w.amount),
        shop = '{}'::jsonb, started_at = now(), updated_at = now() where id = p_id;
    end if;
  else
    perform hm_rental_give_back(r.owner, p_id, r.shop);
    perform hm_rental_post(r.owner, 'ended', jsonb_build_object('rental', p_id, 'name', r.name));
    update hm_rentals set owner = null, owner_net = null, owner_name = null, name = '', until = null, price = hm_rental_min(), shop = '{}'::jsonb, started_at = null, updated_at = now() where id = p_id;
  end if;
end $$;

-- 보이는 모양 하나 (누가 봐도 되는 것 + 내 것이면 mine · 내 입찰)
create or replace function hm_rental_row(r hm_rentals, me uuid) returns jsonb language plpgsql stable security definer set search_path = public as $$
declare top int; topme boolean; mine int;
begin
  select amount, bidder = me into top, topme from hm_rental_bids where rental = r.id and state = 'open' order by amount desc, at asc limit 1;
  select amount into mine from hm_rental_bids where rental = r.id and state = 'open' and bidder = me order by amount desc limit 1;
  return jsonb_build_object('id', r.id, 'owned', r.owner is not null, 'mine', me is not null and r.owner = me, 'ownerNet', r.owner_net, 'ownerName', r.owner_name,
    'name', r.name, 'until', case when r.until is null then null else floor(extract(epoch from r.until) * 1000) end, 'price', r.price, 'shop', r.shop,
    'top', top, 'topMine', coalesce(topme, false), 'myBid', mine);
end $$;

-- 목록: 계약이 있는 매물만 (나머지는 빈 매물). 끝난 것은 먼저 정리한다
create or replace function hm_rental_list(p_token text default null) returns jsonb language plpgsql security definer set search_path = public as $$
declare me uuid; x record;
begin
  me := case when coalesce(p_token, '') = '' then null else hm_player_of(p_token) end;
  for x in select id from hm_rentals where owner is not null and until <= now() loop perform hm_rental_settle(x.id); end loop;
  return jsonb_build_object('ok', true, 'open', hm_rental_open(), 'min', hm_rental_min(), 'now', floor(extract(epoch from clock_timestamp()) * 1000),
    'list', coalesce((select jsonb_agg(hm_rental_row(r, me)) from hm_rentals r where r.owner is not null or exists (select 1 from hm_rental_bids b where b.rental = r.id and b.state = 'open')), '[]'::jsonb));
end $$;

-- 빈 매물 계약 (30일 · 깃털 min) — 준비 중엔 관리자만
create or replace function hm_rental_take(p_token text, p_id text, p_net text, p_name text, p_nonce text default null) returns jsonb language plpgsql security definer set search_path = public as $$
declare me uuid; adm boolean; f feathers%rowtype; cost int; nc text; r hm_rentals%rowtype;
begin
  me := case when coalesce(p_token, '') = '' then null else hm_player_of(p_token) end;
  if me is null then return jsonb_build_object('ok', false, 'error', 'login'); end if;
  if p_id !~ '^[a-z0-9-]{3,32}:[0-9]{1,4},[0-9]{1,4}$' then return jsonb_build_object('ok', false, 'error', 'bad'); end if;
  select coalesce(admin, false) into adm from players where id = me;
  if not hm_rental_open() and not adm then return jsonb_build_object('ok', false, 'error', 'soon'); end if;
  nc := nullif(left(coalesce(p_nonce, ''), 64), '');
  if nc is not null and exists (select 1 from feather_log where player = me and nonce = nc) then return jsonb_build_object('ok', false, 'error', 'dup'); end if;
  perform hm_rental_settle(p_id);
  if exists (select 1 from hm_rentals where owner = me) or exists (select 1 from hm_rental_bids where bidder = me and state = 'open') then return jsonb_build_object('ok', false, 'error', 'one'); end if;
  insert into hm_rentals(id) values (p_id) on conflict (id) do nothing;
  select * into r from hm_rentals where id = p_id for update;
  if r.owner is not null then return jsonb_build_object('ok', false, 'error', 'taken'); end if;
  cost := hm_rental_min();
  insert into feathers(player) values (me) on conflict (player) do nothing;
  select * into f from feathers where player = me for update;
  if f.n < cost then return jsonb_build_object('ok', false, 'error', 'feather', 'have', f.n, 'need', cost); end if;
  update feathers set n = n - cost, updated_at = now() where player = me;
  insert into feather_log(player, delta, what, qty, after, nonce) values (me, -cost, left('rent:' || p_id, 40), 1, f.n - cost, nc);
  update hm_rentals set owner = me, owner_net = left(coalesce(p_net, ''), 64), owner_name = left(coalesce(p_name, ''), 24), name = '', until = now() + interval '30 days', price = cost,
    shop = '{}'::jsonb, started_at = now(), updated_at = now() where id = p_id;
  select * into r from hm_rentals where id = p_id;
  return jsonb_build_object('ok', true, 'rental', hm_rental_row(r, me), 'n', f.n - cost);
end $$;

-- 상가 꾸미기 저장 (주인만): 간판 이름 · 직원 · 메뉴 · 상품 · 가구 자리 — 크기는 160KB까지
create or replace function hm_rental_save(p_token text, p_id text, p_name text, p_shop jsonb, p_net text default null) returns jsonb language plpgsql security definer set search_path = public as $$
declare me uuid; nm text; r hm_rentals%rowtype;
begin
  me := case when coalesce(p_token, '') = '' then null else hm_player_of(p_token) end;
  if me is null then return jsonb_build_object('ok', false, 'error', 'login'); end if;
  perform hm_rental_settle(p_id);
  select * into r from hm_rentals where id = p_id for update;
  if not found or r.owner is distinct from me then return jsonb_build_object('ok', false, 'error', 'owner'); end if;
  nm := btrim(regexp_replace(coalesce(p_name, ''), '\s+', ' ', 'g'));
  if char_length(nm) > 24 or nm ~ '[[:cntrl:]<>{}\\]' then return jsonb_build_object('ok', false, 'error', 'name'); end if;
  if p_shop is null or jsonb_typeof(p_shop) <> 'object' or length(p_shop::text) > 160000 then return jsonb_build_object('ok', false, 'error', 'big'); end if;
  update hm_rentals set name = nm, shop = (p_shop - 'gitems') || jsonb_build_object('gitems', coalesce(r.shop->'gitems', '[]'::jsonb)), owner_net = coalesce(nullif(left(coalesce(p_net, ''), 64), ''), owner_net), updated_at = now() where id = p_id;
  select * into r from hm_rentals where id = p_id;
  return jsonb_build_object('ok', true, 'rental', hm_rental_row(r, me));
end $$;

-- 다음 30일 입찰: 지금 주인 · 다른 사람 모두 (주인은 이어 가려면 더 높게). 최소 = max(기본값, 지금 값, 가장 높은 입찰 + 10)
create or replace function hm_rental_bid(p_token text, p_id text, p_amount int, p_net text, p_name text, p_nonce text default null) returns jsonb language plpgsql security definer set search_path = public as $$
declare me uuid; adm boolean; f feathers%rowtype; r hm_rentals%rowtype; top hm_rental_bids%rowtype; need int; nc text;
begin
  me := case when coalesce(p_token, '') = '' then null else hm_player_of(p_token) end;
  if me is null then return jsonb_build_object('ok', false, 'error', 'login'); end if;
  select coalesce(admin, false) into adm from players where id = me;
  if not hm_rental_open() and not adm then return jsonb_build_object('ok', false, 'error', 'soon'); end if;
  nc := nullif(left(coalesce(p_nonce, ''), 64), '');
  if nc is not null and exists (select 1 from feather_log where player = me and nonce = nc) then return jsonb_build_object('ok', false, 'error', 'dup'); end if;
  perform hm_rental_settle(p_id);
  select * into r from hm_rentals where id = p_id for update;
  if not found or r.owner is null then return jsonb_build_object('ok', false, 'error', 'vacant'); end if; -- 빈 매물은 입찰이 아니라 바로 계약
  if exists (select 1 from hm_rentals where owner = me and id <> p_id) or exists (select 1 from hm_rental_bids where bidder = me and state = 'open' and rental <> p_id) then return jsonb_build_object('ok', false, 'error', 'one'); end if;
  select * into top from hm_rental_bids where rental = p_id and state = 'open' order by amount desc, at asc limit 1;
  need := greatest(hm_rental_min(), r.price, coalesce(top.amount + 10, 0));
  if p_amount is null or p_amount < need or p_amount > 100000 then return jsonb_build_object('ok', false, 'error', 'low', 'need', need); end if;
  insert into feathers(player) values (me) on conflict (player) do nothing;
  select * into f from feathers where player = me for update;
  if f.n < p_amount then return jsonb_build_object('ok', false, 'error', 'feather', 'have', f.n, 'need', p_amount); end if;
  update feathers set n = n - p_amount, updated_at = now() where player = me;
  insert into feather_log(player, delta, what, qty, after, nonce) values (me, -p_amount, left('rentbid:' || p_id, 40), 1, f.n - p_amount, nc);
  -- 밀린 입찰은 돌려준다 (내 예전 입찰도)
  for top in select * from hm_rental_bids where rental = p_id and state = 'open' loop
    if top.bidder <> me then perform hm_rental_post(top.bidder, 'outbid', jsonb_build_object('rental', p_id, 'name', r.name, 'amount', p_amount, 'back', top.amount)); end if;
    perform hm_rental_refund(top.id);
  end loop;
  if r.owner <> me then perform hm_rental_post(r.owner, 'bid', jsonb_build_object('rental', p_id, 'name', r.name, 'amount', p_amount, 'until', floor(extract(epoch from r.until) * 1000))); end if;
  insert into hm_rental_bids(rental, bidder, bidder_net, bidder_name, amount) values (p_id, me, left(coalesce(p_net, ''), 64), left(coalesce(p_name, ''), 24), p_amount);
  select * into r from hm_rentals where id = p_id;
  return jsonb_build_object('ok', true, 'rental', hm_rental_row(r, me), 'n', f.n - p_amount, 'holderNet', r.owner_net);
end $$;

-- 연장 (주인 · 입찰이 없을 때 · 남은 기간이 30일 아래일 때 · 지금 값으로 30일)
create or replace function hm_rental_extend(p_token text, p_id text, p_nonce text default null) returns jsonb language plpgsql security definer set search_path = public as $$
declare me uuid; f feathers%rowtype; r hm_rentals%rowtype; nc text;
begin
  me := case when coalesce(p_token, '') = '' then null else hm_player_of(p_token) end;
  if me is null then return jsonb_build_object('ok', false, 'error', 'login'); end if;
  nc := nullif(left(coalesce(p_nonce, ''), 64), '');
  if nc is not null and exists (select 1 from feather_log where player = me and nonce = nc) then return jsonb_build_object('ok', false, 'error', 'dup'); end if;
  perform hm_rental_settle(p_id);
  select * into r from hm_rentals where id = p_id for update;
  if not found or r.owner is distinct from me then return jsonb_build_object('ok', false, 'error', 'owner'); end if;
  if exists (select 1 from hm_rental_bids where rental = p_id and state = 'open' and bidder <> me) then return jsonb_build_object('ok', false, 'error', 'bid'); end if;
  if r.until > now() + interval '30 days' then return jsonb_build_object('ok', false, 'error', 'early'); end if;
  insert into feathers(player) values (me) on conflict (player) do nothing;
  select * into f from feathers where player = me for update;
  if f.n < r.price then return jsonb_build_object('ok', false, 'error', 'feather', 'have', f.n, 'need', r.price); end if;
  update feathers set n = n - r.price, updated_at = now() where player = me;
  insert into feather_log(player, delta, what, qty, after, nonce) values (me, -r.price, left('rentext:' || p_id, 40), 1, f.n - r.price, nc);
  update hm_rentals set until = greatest(until, now()) + interval '30 days', updated_at = now() where id = p_id;
  select * into r from hm_rentals where id = p_id;
  return jsonb_build_object('ok', true, 'rental', hm_rental_row(r, me), 'n', f.n - r.price);
end $$;

-- 계약 끝내기 (주인): 바로 끝나고, 입찰자가 있으면 넘겨받는다
create or replace function hm_rental_end(p_token text, p_id text) returns jsonb language plpgsql security definer set search_path = public as $$
declare me uuid; r hm_rentals%rowtype;
begin
  me := case when coalesce(p_token, '') = '' then null else hm_player_of(p_token) end;
  if me is null then return jsonb_build_object('ok', false, 'error', 'login'); end if;
  select * into r from hm_rentals where id = p_id for update;
  if not found or r.owner is distinct from me then return jsonb_build_object('ok', false, 'error', 'owner'); end if;
  -- 내 입찰(이어 가려던 것)은 돌려주고 끝낸다
  perform hm_rental_refund(b.id) from hm_rental_bids b where b.rental = p_id and b.state = 'open' and b.bidder = me;
  update hm_rentals set until = now() - interval '1 second' where id = p_id;
  perform hm_rental_settle(p_id);
  return jsonb_build_object('ok', true);
end $$;

-- 상점 신고 (한 사람이 같은 상점을 하루 한 번)
create or replace function hm_rental_report(p_token text, p_id text, p_reason text) returns jsonb language plpgsql security definer set search_path = public as $$
declare me uuid;
begin
  me := case when coalesce(p_token, '') = '' then null else hm_player_of(p_token) end;
  if me is null then return jsonb_build_object('ok', false, 'error', 'login'); end if;
  if exists (select 1 from hm_rental_reports where rental = p_id and reporter = me and at > now() - interval '1 day') then return jsonb_build_object('ok', false, 'error', 'wait'); end if;
  insert into hm_rental_reports(rental, reporter, reason) values (left(p_id, 48), me, left(coalesce(p_reason, ''), 300));
  return jsonb_build_object('ok', true);
end $$;

-- 관리자: 모든 임대 상가 · 상품 · 입찰 · 신고
create or replace function hm_rental_admin_list(p_secret text) returns jsonb language plpgsql security definer set search_path = public as $$
begin
  if not hm_secret_ok(p_secret) then return jsonb_build_object('error', 'denied'); end if;
  return jsonb_build_object(
    'rentals', coalesce((select jsonb_agg(jsonb_build_object('id', r.id, 'owner', p.username, 'ownerName', r.owner_name, 'name', r.name, 'until', r.until, 'price', r.price, 'shop', r.shop, 'at', r.updated_at) order by r.updated_at desc)
      from hm_rentals r left join players p on p.id = r.owner where r.owner is not null), '[]'::jsonb),
    'bids', coalesce((select jsonb_agg(jsonb_build_object('rental', b.rental, 'who', p.username, 'amount', b.amount, 'at', b.at) order by b.at desc) from hm_rental_bids b join players p on p.id = b.bidder where b.state = 'open'), '[]'::jsonb),
    'reports', coalesce((select jsonb_agg(jsonb_build_object('id', x.id, 'rental', x.rental, 'who', p.username, 'reason', x.reason, 'at', x.at, 'done', x.done) order by x.at desc) from (select * from hm_rental_reports order by at desc limit 200) x left join players p on p.id = x.reporter), '[]'::jsonb));
end $$;
-- 관리자: 신고 처리됨 표시 · 상점 비우기 (상품 · 간판을 지운다 — 계약은 그대로)
create or replace function hm_rental_admin_act(p_secret text, p_id text, p_act text, p_report bigint default null) returns jsonb language plpgsql security definer set search_path = public as $$
begin
  if not hm_secret_ok(p_secret) then return jsonb_build_object('error', 'denied'); end if;
  if p_act = 'done' then update hm_rental_reports set done = true where id = p_report;
  elsif p_act = 'wipe' then
    perform hm_rental_give_back(owner, p_id, shop) from hm_rentals where id = p_id;
    update hm_rentals set name = '', shop = shop - 'items' - 'tabs' - 'intro' - 'gitems', updated_at = now() where id = p_id;
  else return jsonb_build_object('error', 'bad'); end if;
  return jsonb_build_object('ok', true);
end $$;

-- 게임 상품 진열 (주인): 보관 우리(현실 · 지옥)의 물건. 값은 바트 셈 · 진열은 모두 합쳐 24줄까지 (게임 상품은 12줄)
create or replace function hm_rental_gitem_add(p_token text, p_id text, p_key text, p_cage text, p_qty int, p_pb numeric, p_tab int, p_name text) returns jsonb language plpgsql security definer set search_path = public as $$
declare me uuid; r hm_rentals%rowtype; gi jsonb; n int; gid text;
begin
  me := case when coalesce(p_token, '') = '' then null else hm_player_of(p_token) end;
  if me is null then return jsonb_build_object('ok', false, 'error', 'login'); end if;
  perform hm_rental_settle(p_id);
  select * into r from hm_rentals where id = p_id for update;
  if not found or r.owner is distinct from me then return jsonb_build_object('ok', false, 'error', 'owner'); end if;
  if p_key !~ '^[a-zA-Z0-9_\-]{1,40}$' or p_cage not in ('real', 'hell') or p_qty is null or p_qty < 1 or p_qty > 999 or p_pb is null or p_pb < 1 or p_pb > 1e10 then return jsonb_build_object('ok', false, 'error', 'bad'); end if;
  gi := coalesce(r.shop->'gitems', '[]'::jsonb);
  n := jsonb_array_length(gi);
  if n >= 12 then return jsonb_build_object('ok', false, 'error', 'many'); end if;
  gid := 'g' || substr(md5(random()::text || clock_timestamp()::text), 1, 8);
  gi := gi || jsonb_build_array(jsonb_build_object('id', gid, 'key', p_key, 'cage', p_cage, 'qty', p_qty, 'pb', round(p_pb, 2), 'tab', greatest(0, least(3, coalesce(p_tab, 0))), 'name', left(coalesce(p_name, ''), 40)));
  update hm_rentals set shop = jsonb_set(shop, '{gitems}', gi), updated_at = now() where id = p_id;
  select * into r from hm_rentals where id = p_id;
  return jsonb_build_object('ok', true, 'gid', gid, 'rental', hm_rental_row(r, me));
end $$;
-- 진열 내리기 (주인): 남은 수량을 돌려준다 (기기가 보관 우리에 넣는다)
create or replace function hm_rental_gitem_del(p_token text, p_id text, p_gid text) returns jsonb language plpgsql security definer set search_path = public as $$
declare me uuid; r hm_rentals%rowtype; g jsonb; rest jsonb := '[]'::jsonb; hit jsonb;
begin
  me := case when coalesce(p_token, '') = '' then null else hm_player_of(p_token) end;
  if me is null then return jsonb_build_object('ok', false, 'error', 'login'); end if;
  select * into r from hm_rentals where id = p_id for update;
  if not found or r.owner is distinct from me then return jsonb_build_object('ok', false, 'error', 'owner'); end if;
  for g in select * from jsonb_array_elements(coalesce(r.shop->'gitems', '[]'::jsonb)) loop
    if g->>'id' = p_gid and hit is null then hit := g; else rest := rest || jsonb_build_array(g); end if;
  end loop;
  if hit is null then return jsonb_build_object('ok', false, 'error', 'none'); end if;
  update hm_rentals set shop = jsonb_set(shop, '{gitems}', rest), updated_at = now() where id = p_id;
  select * into r from hm_rentals where id = p_id;
  return jsonb_build_object('ok', true, 'key', hit->>'key', 'cage', hit->>'cage', 'qty', (hit->>'qty')::int, 'rental', hm_rental_row(r, me));
end $$;
-- 게임 상품 사기 (손님): 서버가 수량을 줄이고, 판 사람 우편함에 값을 넣는다. 산 사람 기기가 지갑에서 값을 빼고 보관 우리에 넣는다
create or replace function hm_rental_buy(p_token text, p_id text, p_gid text, p_qty int, p_name text, p_nonce text default null) returns jsonb language plpgsql security definer set search_path = public as $$
declare me uuid; r hm_rentals%rowtype; g jsonb; rest jsonb := '[]'::jsonb; hit jsonb; left_q int; amt numeric; nc text;
begin
  me := case when coalesce(p_token, '') = '' then null else hm_player_of(p_token) end;
  if me is null then return jsonb_build_object('ok', false, 'error', 'login'); end if;
  nc := nullif(left(coalesce(p_nonce, ''), 64), '');
  if nc is not null and exists (select 1 from hm_rental_mail where kind = 'sale' and data->>'nonce' = nc and data->>'buyer' = me::text) then return jsonb_build_object('ok', false, 'error', 'dup'); end if;
  perform hm_rental_settle(p_id);
  select * into r from hm_rentals where id = p_id for update;
  if not found or r.owner is null then return jsonb_build_object('ok', false, 'error', 'none'); end if;
  if r.owner = me then return jsonb_build_object('ok', false, 'error', 'self'); end if;
  if p_qty is null or p_qty < 1 or p_qty > 999 then return jsonb_build_object('ok', false, 'error', 'bad'); end if;
  for g in select * from jsonb_array_elements(coalesce(r.shop->'gitems', '[]'::jsonb)) loop
    if g->>'id' = p_gid and hit is null then hit := g;
      left_q := (g->>'qty')::int - p_qty;
      if left_q < 0 then return jsonb_build_object('ok', false, 'error', 'stock', 'left', (g->>'qty')::int); end if;
      if left_q > 0 then rest := rest || jsonb_build_array(jsonb_set(g, '{qty}', to_jsonb(left_q))); end if;
    else rest := rest || jsonb_build_array(g); end if;
  end loop;
  if hit is null then return jsonb_build_object('ok', false, 'error', 'gone'); end if;
  amt := round((hit->>'pb')::numeric * p_qty, 2);
  update hm_rentals set shop = jsonb_set(shop, '{gitems}', rest), updated_at = now() where id = p_id;
  perform hm_rental_post(r.owner, 'sale', jsonb_build_object('rental', p_id, 'shop', r.name, 'key', hit->>'key', 'name', hit->>'name', 'qty', p_qty, 'amount', amt, 'buyer', me::text, 'buyerName', left(coalesce(p_name, ''), 24), 'nonce', nc));
  return jsonb_build_object('ok', true, 'key', hit->>'key', 'cage', hit->>'cage', 'qty', p_qty, 'amount', amt);
end $$;
-- 우편함 꺼내기: 아직 받지 않은 것을 모두 주고 '받음'으로
create or replace function hm_rental_mail_take(p_token text) returns jsonb language plpgsql security definer set search_path = public as $$
declare me uuid; out jsonb;
begin
  me := case when coalesce(p_token, '') = '' then null else hm_player_of(p_token) end;
  if me is null then return jsonb_build_object('ok', false, 'error', 'login'); end if;
  perform hm_rental_settle(x.id) from hm_rentals x where x.owner is not null and x.until <= now();
  with t as (update hm_rental_mail set done = true where player = me and not done returning id, kind, data, at)
  select coalesce(jsonb_agg(jsonb_build_object('id', id, 'kind', kind, 'data', data, 'at', floor(extract(epoch from at) * 1000)) order by id), '[]'::jsonb) into out from t;
  return jsonb_build_object('ok', true, 'mail', out);
end $$;

-- 이민 패스트 트랙: 깃털 50 (쓰는 즉시 · 한 번)
create or replace function hm_feather_service(p_token text, p_what text, p_nonce text default null) returns jsonb language plpgsql security definer set search_path = public as $$
declare me uuid; f feathers%rowtype; cost int; nc text;
begin
  me := case when coalesce(p_token, '') = '' then null else hm_player_of(p_token) end;
  if me is null then return jsonb_build_object('ok', false, 'error', 'login'); end if;
  cost := case p_what when 'immig' then 50 else null end;
  if cost is null then return jsonb_build_object('ok', false, 'error', 'bad'); end if;
  nc := nullif(left(coalesce(p_nonce, ''), 64), '');
  if nc is not null and exists (select 1 from feather_log where player = me and nonce = nc) then return hm_feather_state(me) || jsonb_build_object('dup', true); end if;
  insert into feathers(player) values (me) on conflict (player) do nothing;
  select * into f from feathers where player = me for update;
  if f.n < cost then return jsonb_build_object('ok', false, 'error', 'feather', 'have', f.n, 'need', cost); end if;
  update feathers set n = n - cost, updated_at = now() where player = me;
  insert into feather_log(player, delta, what, qty, after, nonce) values (me, -cost, left('svc:' || p_what, 40), 1, f.n - cost, nc);
  return hm_feather_state(me);
end $$;

grant execute on function hm_rental_gitem_add(text, text, text, text, int, numeric, int, text), hm_rental_gitem_del(text, text, text), hm_rental_buy(text, text, text, int, text, text), hm_rental_mail_take(text) to anon, authenticated;
grant execute on function hm_rental_list(text), hm_rental_take(text, text, text, text, text), hm_rental_save(text, text, text, jsonb, text), hm_rental_bid(text, text, int, text, text, text),
  hm_rental_extend(text, text, text), hm_rental_end(text, text), hm_rental_report(text, text, text), hm_rental_admin_list(text), hm_rental_admin_act(text, text, text, bigint), hm_feather_service(text, text, text) to anon, authenticated;
revoke execute on function hm_rental_refund(bigint), hm_rental_settle(text), hm_rental_row(hm_rentals, uuid), hm_rental_post(uuid, text, jsonb), hm_rental_give_back(uuid, text, jsonb) from anon, authenticated, public;
