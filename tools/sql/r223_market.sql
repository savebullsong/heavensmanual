-- 223차: 관리자 '편지·신고' · 판매가판(말풍선) · 권속에게 판매 맡기기 · 상가 판매 의뢰
-- 표는 RLS를 켜고 정책 없이 — 읽기 · 쓰기는 hm_* 함수(security definer)로만.
-- 값: 현실 돈(cash)은 바트 셈, 지옥 돈(note)은 노전. 판 값은 판 사람 우편함(hm_rental_mail)으로 — 기기가 가져가며 지갑에 넣는다.

-- ───────── 1) 사람 신고 (관리자 '편지·신고' 탭) ─────────
alter table public.reports add column if not exists done boolean not null default false;
create or replace function public.hm_report_admin_list(p_secret text)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
begin
  if not hm_secret_ok(p_secret) then return jsonb_build_object('error', 'denied'); end if;
  return jsonb_build_object('reports', coalesce((select jsonb_agg(x order by (x->>'id')::bigint desc) from (
      select jsonb_build_object('id', r.id, 'who', p.username, 'target', r.target_username, 'reason', r.reason, 'at', r.created_at, 'done', r.done) as x
      from reports r left join players p on p.id = r.reporter order by r.id desc limit 100) s), '[]'::jsonb),
    'open', (select count(*) from reports where not done));
end $$;
create or replace function public.hm_report_admin_done(p_secret text, p_id bigint, p_done boolean)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
begin
  if not hm_secret_ok(p_secret) then return jsonb_build_object('error', 'denied'); end if;
  update reports set done = coalesce(p_done, true) where id = p_id;
  return jsonb_build_object('ok', found);
end $$;

-- ───────── 2) 판매가판 · 권속 판매 (한 사람이 가판 하나 · 권속 판매 하나) ─────────
create table if not exists public.hm_stalls (
  id bigserial primary key,
  player uuid not null references public.players(id) on delete cascade,
  kind text not null check (kind in ('board', 'merc')),
  key text not null, cage text not null check (cage in ('real', 'hell')),
  qty int not null check (qty >= 0), pb numeric not null, cur text not null check (cur in ('cash', 'note')),
  name text not null default '', seller text not null default '',
  zone text, x real, y real, merc text, mname text,
  safe smallint not null default 0,          -- 0 안전 · 1 결계가 풀릴 수 있는 마을 · 2 안전하지 않은 들판
  until timestamptz, checked_at timestamptz not null default now(), created_at timestamptz not null default now(),
  unique (player, kind)
);
create index if not exists hm_stalls_zone on public.hm_stalls(zone) where kind = 'merc';
alter table public.hm_stalls enable row level security;

create or replace function public.hm_stall_row(s hm_stalls) returns jsonb language sql stable security definer set search_path to 'public' as $$
  select jsonb_build_object('id', s.id, 'kind', s.kind, 'key', s.key, 'cage', s.cage, 'qty', s.qty, 'pb', s.pb, 'cur', s.cur, 'name', s.name, 'seller', s.seller,
    'user', (select username from players where id = s.player), 'zone', s.zone, 'x', s.x, 'y', s.y, 'merc', s.merc, 'mname', s.mname, 'safe', s.safe,
    'until', case when s.until is null then null else floor(extract(epoch from s.until) * 1000) end)
$$;

-- 가판을 거둔다 (남은 물건은 판 사람 우편함으로 · 반은 잃을 수 있다)
create or replace function public.hm_stall_close(p_id bigint, p_why text, p_lose boolean) returns void language plpgsql security definer set search_path to 'public' as $$
declare s hm_stalls%rowtype; back int; lost int := 0;
begin
  delete from hm_stalls where id = p_id returning * into s;
  if not found then return; end if;
  back := s.qty;
  if p_lose and back > 0 then lost := ceil(back / 2.0)::int; back := back - lost; end if;
  if back > 0 then perform hm_rental_post(s.player, 'return', jsonb_build_object('key', s.key, 'cage', s.cage, 'qty', back, 'name', s.name, 'stall', s.kind)); end if;
  perform hm_rental_post(s.player, 'stallend', jsonb_build_object('kind', s.kind, 'why', p_why, 'key', s.key, 'name', s.name, 'back', back, 'lost', lost, 'mname', s.mname, 'zone', s.zone));
end $$;

-- 권속 판매의 위험: 안전하지 않은 곳(들판 한 시간에 15% · 결계가 풀릴 수 있는 마을 한 시간에 3%)은 지난번 본 뒤의 시간만큼 · 기한이 지나면 거둔다
create or replace function public.hm_stall_check(p_id bigint) returns boolean language plpgsql security definer set search_path to 'public' as $$
declare s hm_stalls%rowtype; hrs double precision; rate double precision; p double precision;
begin
  select * into s from hm_stalls where id = p_id for update;
  if not found then return false; end if;
  if s.until is not null and s.until <= now() then perform hm_stall_close(s.id, 'time', false); return false; end if;
  if s.kind <> 'merc' or s.safe = 0 then return true; end if;
  hrs := greatest(0, extract(epoch from (now() - s.checked_at)) / 3600.0);
  if hrs < 0.02 then return true; end if;
  rate := case when s.safe >= 2 then 0.15 else 0.03 end;
  p := 1 - power(1 - rate, hrs);
  if random() < p then perform hm_stall_close(s.id, case when s.safe >= 2 then 'field' else 'barrier' end, true); return false; end if;
  update hm_stalls set checked_at = now() where id = s.id;
  return true;
end $$;

-- 내놓기: 판매가판(board)은 프로필의 SNS · 링크가 비어 있을 때만 (셋 중 하나) · 권속 판매(merc)는 자리와 권속
create or replace function public.hm_stall_put(p_token text, p_kind text, p_key text, p_cage text, p_qty int, p_pb numeric, p_cur text, p_name text, p_seller text,
  p_zone text default null, p_x real default null, p_y real default null, p_merc text default null, p_mname text default null, p_safe int default 0, p_hours int default 72)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare me uuid; cur text; s hm_stalls%rowtype; pr jsonb;
begin
  me := case when coalesce(p_token, '') = '' then null else hm_player_of(p_token) end;
  if me is null then return jsonb_build_object('ok', false, 'error', 'login'); end if;
  if p_kind not in ('board', 'merc') then return jsonb_build_object('ok', false, 'error', 'bad'); end if;
  cur := case when p_cur = 'note' then 'note' else 'cash' end;
  if p_key !~ '^[a-zA-Z0-9_\-:]{1,40}$' or p_cage not in ('real', 'hell') or p_qty is null or p_qty < 1 or p_qty > 999 or p_pb is null or p_pb < 1 or p_pb > 1e10 then return jsonb_build_object('ok', false, 'error', 'bad'); end if;
  if exists (select 1 from hm_stalls where player = me and kind = p_kind) then return jsonb_build_object('ok', false, 'error', 'have'); end if;
  if p_kind = 'board' then
    select profile into pr from players where id = me;
    if coalesce(btrim(pr->>'contact'), '') <> '' or coalesce(btrim(pr->>'link'), '') <> '' then return jsonb_build_object('ok', false, 'error', 'profile'); end if;
  else
    if p_zone is null or p_zone !~ '^[a-z0-9\-]{2,40}$' or p_x is null or p_y is null or p_merc not in ('gate', 'ration', 'acubus') then return jsonb_build_object('ok', false, 'error', 'bad'); end if;
  end if;
  insert into hm_stalls(player, kind, key, cage, qty, pb, cur, name, seller, zone, x, y, merc, mname, safe, until)
    values (me, p_kind, p_key, p_cage, p_qty, case when cur = 'note' then round(p_pb) else round(p_pb, 2) end, cur, left(coalesce(p_name, ''), 40), left(coalesce(p_seller, ''), 24),
      case when p_kind = 'merc' then p_zone end, case when p_kind = 'merc' then p_x end, case when p_kind = 'merc' then p_y end,
      case when p_kind = 'merc' then p_merc end, case when p_kind = 'merc' then left(coalesce(p_mname, ''), 24) end,
      case when p_kind = 'merc' then greatest(0, least(2, coalesce(p_safe, 0))) else 0 end,
      now() + make_interval(hours => greatest(1, least(72, coalesce(p_hours, 72)))))
    returning * into s;
  return jsonb_build_object('ok', true, 'stall', hm_stall_row(s));
end $$;

-- 거두기 (내 것): 남은 수량을 돌려준다 — 기기가 가방(같은 세계) · 보관 우리에 넣는다
create or replace function public.hm_stall_take(p_token text, p_kind text)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare me uuid; s hm_stalls%rowtype;
begin
  me := case when coalesce(p_token, '') = '' then null else hm_player_of(p_token) end;
  if me is null then return jsonb_build_object('ok', false, 'error', 'login'); end if;
  select * into s from hm_stalls where player = me and kind = p_kind;
  if not found then return jsonb_build_object('ok', false, 'error', 'none'); end if;
  if not hm_stall_check(s.id) then return jsonb_build_object('ok', false, 'error', 'gone'); end if;
  delete from hm_stalls where id = s.id returning * into s;
  return jsonb_build_object('ok', true, 'key', s.key, 'cage', s.cage, 'qty', s.qty, 'name', s.name);
end $$;

-- 내 가판들 (남은 수량)
create or replace function public.hm_stall_mine(p_token text)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare me uuid; x record;
begin
  me := case when coalesce(p_token, '') = '' then null else hm_player_of(p_token) end;
  if me is null then return jsonb_build_object('ok', false, 'error', 'login'); end if;
  for x in select id from hm_stalls where player = me loop perform hm_stall_check(x.id); end loop;
  return jsonb_build_object('ok', true, 'list', coalesce((select jsonb_agg(hm_stall_row(s)) from hm_stalls s where s.player = me), '[]'::jsonb));
end $$;

-- 그 사람의 판매가판 (말풍선 · 프로필)
create or replace function public.hm_stall_of(p_username text)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare s hm_stalls%rowtype;
begin
  select st.* into s from hm_stalls st join players p on p.id = st.player where lower(p.username) = lower(coalesce(p_username, '')) and st.kind = 'board';
  if not found or not hm_stall_check(s.id) then return jsonb_build_object('ok', true, 'stall', null); end if;
  select * into s from hm_stalls where id = s.id;
  return jsonb_build_object('ok', true, 'stall', hm_stall_row(s));
end $$;

-- 이 구역에 판매를 맡은 권속들 (주인이 나가 있어도 그 자리에서 판다)
create or replace function public.hm_stall_zone(p_zone text)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare x record;
begin
  for x in select id from hm_stalls where kind = 'merc' and zone = p_zone loop perform hm_stall_check(x.id); end loop;
  return jsonb_build_object('ok', true, 'list', coalesce((select jsonb_agg(hm_stall_row(s)) from hm_stalls s where s.kind = 'merc' and s.zone = p_zone limit 40), '[]'::jsonb));
end $$;

-- 사기: 서버가 수량을 줄이고 판 사람 우편함에 값을 넣는다 (산 사람 기기가 지갑에서 값을 빼고 가방에 넣는다)
create or replace function public.hm_stall_buy(p_token text, p_id bigint, p_qty int, p_name text, p_nonce text default null)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare me uuid; s hm_stalls%rowtype; amt numeric; nc text;
begin
  me := case when coalesce(p_token, '') = '' then null else hm_player_of(p_token) end;
  if me is null then return jsonb_build_object('ok', false, 'error', 'login'); end if;
  nc := nullif(left(coalesce(p_nonce, ''), 64), '');
  if nc is not null and exists (select 1 from hm_rental_mail where kind = 'stall' and data->>'nonce' = nc and data->>'buyer' = me::text) then return jsonb_build_object('ok', false, 'error', 'dup'); end if;
  if not hm_stall_check(p_id) then return jsonb_build_object('ok', false, 'error', 'gone'); end if;
  select * into s from hm_stalls where id = p_id for update;
  if not found then return jsonb_build_object('ok', false, 'error', 'gone'); end if;
  if s.player = me then return jsonb_build_object('ok', false, 'error', 'self'); end if;
  if p_qty is null or p_qty < 1 or p_qty > 999 then return jsonb_build_object('ok', false, 'error', 'bad'); end if;
  if s.qty < p_qty then return jsonb_build_object('ok', false, 'error', 'stock', 'left', s.qty); end if;
  amt := round(s.pb * p_qty, 2);
  if s.qty - p_qty <= 0 then delete from hm_stalls where id = s.id; else update hm_stalls set qty = qty - p_qty where id = s.id; end if;
  perform hm_rental_post(s.player, 'stall', jsonb_build_object('kind', s.kind, 'key', s.key, 'name', s.name, 'qty', p_qty, 'amount', amt, 'cur', s.cur, 'left', s.qty - p_qty,
    'buyer', me::text, 'buyerName', left(coalesce(p_name, ''), 24), 'nonce', nc, 'mname', s.mname));
  if s.qty - p_qty <= 0 then perform hm_rental_post(s.player, 'stallend', jsonb_build_object('kind', s.kind, 'why', 'sold', 'key', s.key, 'name', s.name, 'back', 0, 'lost', 0, 'mname', s.mname, 'zone', s.zone)); end if;
  return jsonb_build_object('ok', true, 'key', s.key, 'cage', s.cage, 'qty', p_qty, 'amount', amt, 'cur', s.cur, 'left', s.qty - p_qty);
end $$;

-- 프로필 저장: 판매가판을 내놓은 동안은 SNS · 링크를 비운다 (셋 중 하나만)
create or replace function public.hm_stall_board_on(p_token text)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare me uuid;
begin
  me := case when coalesce(p_token, '') = '' then null else hm_player_of(p_token) end;
  if me is null then return jsonb_build_object('ok', false, 'error', 'login'); end if;
  return jsonb_build_object('ok', true, 'on', exists (select 1 from hm_stalls where player = me and kind = 'board'));
end $$;

-- ───────── 3) 상가 판매 의뢰 (손님이 상가 직원에게 맡긴다 → 주인이 수락하면 그 상가가 대신 판다) ─────────
create table if not exists public.hm_consign (
  id bigserial primary key,
  rental text not null,
  owner uuid references public.players(id) on delete set null,
  by_player uuid not null references public.players(id) on delete cascade,
  by_name text not null default '',
  key text not null, cage text not null check (cage in ('real', 'hell')),
  qty int not null, pb numeric not null, cur text not null check (cur in ('cash', 'note')), name text not null default '',
  fee int not null check (fee between 1 and 90),
  state text not null default 'ask' check (state in ('ask', 'on', 'no', 'back', 'done')),
  gid text, at timestamptz not null default now()
);
create index if not exists hm_consign_open on public.hm_consign(rental) where state in ('ask', 'on');
create index if not exists hm_consign_by on public.hm_consign(by_player) where state in ('ask', 'on');
alter table public.hm_consign enable row level security;

-- 사흘 동안 답이 없는 의뢰는 물건을 돌려준다
create or replace function public.hm_consign_sweep() returns void language plpgsql security definer set search_path to 'public' as $$
declare c hm_consign%rowtype;
begin
  for c in select * from hm_consign where state = 'ask' and at < now() - interval '3 days' for update loop
    update hm_consign set state = 'back' where id = c.id;
    perform hm_rental_post(c.by_player, 'return', jsonb_build_object('rental', c.rental, 'key', c.key, 'cage', c.cage, 'qty', c.qty, 'name', c.name, 'cons', c.id));
    perform hm_rental_post(c.by_player, 'consno', jsonb_build_object('rental', c.rental, 'name', c.name, 'why', 'time'));
  end loop;
end $$;

create or replace function public.hm_consign_ask(p_token text, p_rental text, p_key text, p_cage text, p_qty int, p_pb numeric, p_cur text, p_name text, p_fee int, p_myname text)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare me uuid; r hm_rentals%rowtype; cur text; n int; cid bigint;
begin
  me := case when coalesce(p_token, '') = '' then null else hm_player_of(p_token) end;
  if me is null then return jsonb_build_object('ok', false, 'error', 'login'); end if;
  perform hm_rental_settle(p_rental);
  select * into r from hm_rentals where id = p_rental;
  if not found or r.owner is null then return jsonb_build_object('ok', false, 'error', 'none'); end if;
  if r.owner = me then return jsonb_build_object('ok', false, 'error', 'self'); end if;
  cur := case when p_cur = 'note' then 'note' else 'cash' end;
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
end $$;

-- 의뢰 목록: 내 상가에 들어온 것(주인) · 내가 맡긴 것(손님)
create or replace function public.hm_consign_list(p_token text)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare me uuid;
begin
  me := case when coalesce(p_token, '') = '' then null else hm_player_of(p_token) end;
  if me is null then return jsonb_build_object('ok', false, 'error', 'login'); end if;
  perform hm_consign_sweep();
  return jsonb_build_object('ok', true,
    'inbox', coalesce((select jsonb_agg(jsonb_build_object('id', c.id, 'rental', c.rental, 'from', c.by_name, 'key', c.key, 'cage', c.cage, 'qty', c.qty, 'pb', c.pb, 'cur', c.cur, 'name', c.name, 'fee', c.fee, 'at', floor(extract(epoch from c.at) * 1000)) order by c.id)
      from hm_consign c join hm_rentals r on r.id = c.rental where c.state = 'ask' and r.owner = me), '[]'::jsonb),
    'mine', coalesce((select jsonb_agg(jsonb_build_object('id', c.id, 'rental', c.rental, 'shop', r.name, 'key', c.key, 'qty', c.qty, 'pb', c.pb, 'cur', c.cur, 'name', c.name, 'fee', c.fee, 'state', c.state, 'at', floor(extract(epoch from c.at) * 1000)) order by c.id desc)
      from hm_consign c left join hm_rentals r on r.id = c.rental where c.by_player = me and c.state in ('ask', 'on')), '[]'::jsonb));
end $$;

-- 주인의 답: 수락하면 그 상가의 게임 상품으로 (상가의 진열 한도 일곱 줄까지) · 거절하면 물건을 돌려준다
create or replace function public.hm_consign_answer(p_token text, p_cid bigint, p_yes boolean)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare me uuid; c hm_consign%rowtype; r hm_rentals%rowtype; gi jsonb; v_gid text;
begin
  me := case when coalesce(p_token, '') = '' then null else hm_player_of(p_token) end;
  if me is null then return jsonb_build_object('ok', false, 'error', 'login'); end if;
  perform hm_consign_sweep();
  select * into c from hm_consign where id = p_cid for update;
  if not found or c.state <> 'ask' then return jsonb_build_object('ok', false, 'error', 'gone'); end if;
  perform hm_rental_settle(c.rental);
  select * into r from hm_rentals where id = c.rental for update;
  if not found or r.owner is distinct from me then return jsonb_build_object('ok', false, 'error', 'owner'); end if;
  if not coalesce(p_yes, false) then
    update hm_consign set state = 'no' where id = c.id;
    perform hm_rental_post(c.by_player, 'return', jsonb_build_object('rental', c.rental, 'key', c.key, 'cage', c.cage, 'qty', c.qty, 'name', c.name, 'cons', c.id));
    perform hm_rental_post(c.by_player, 'consno', jsonb_build_object('rental', c.rental, 'shop', r.name, 'name', c.name, 'why', 'no'));
    return jsonb_build_object('ok', true);
  end if;
  gi := coalesce(r.shop->'gitems', '[]'::jsonb);
  if jsonb_array_length(gi) >= 7 then return jsonb_build_object('ok', false, 'error', 'many'); end if;
  v_gid := 'c' || substr(md5(random()::text || clock_timestamp()::text), 1, 8);
  gi := gi || jsonb_build_array(jsonb_build_object('id', v_gid, 'key', c.key, 'cage', c.cage, 'qty', c.qty, 'pb', c.pb, 'cur', c.cur, 'tab', 0, 'name', c.name,
    'cons', c.id, 'fee', c.fee, 'by', c.by_player::text, 'byName', c.by_name));
  update hm_rentals set shop = jsonb_set(shop, '{gitems}', gi), updated_at = now() where id = r.id;
  update hm_consign set state = 'on', gid = v_gid where id = c.id;
  perform hm_rental_post(c.by_player, 'consok', jsonb_build_object('rental', c.rental, 'shop', r.name, 'name', c.name, 'qty', c.qty, 'fee', c.fee));
  select * into r from hm_rentals where id = r.id;
  return jsonb_build_object('ok', true, 'rental', hm_rental_row(r, me));
end $$;

-- 손님이 아직 답을 받지 못한 의뢰를 거둔다
create or replace function public.hm_consign_cancel(p_token text, p_cid bigint)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare me uuid; c hm_consign%rowtype;
begin
  me := case when coalesce(p_token, '') = '' then null else hm_player_of(p_token) end;
  if me is null then return jsonb_build_object('ok', false, 'error', 'login'); end if;
  select * into c from hm_consign where id = p_cid and by_player = me for update;
  if not found or c.state <> 'ask' then return jsonb_build_object('ok', false, 'error', 'gone'); end if;
  update hm_consign set state = 'back' where id = c.id;
  return jsonb_build_object('ok', true, 'key', c.key, 'cage', c.cage, 'qty', c.qty);
end $$;

-- 맡긴 상품이 팔리면: 상가 주인에겐 수수료 몫, 맡긴 사람에겐 나머지 (둘 다 우편함)
create or replace function public.hm_rental_buy(p_token text, p_id text, p_gid text, p_qty integer, p_name text, p_nonce text default null::text)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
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
end $$;

-- 진열 내리기: 맡은 상품이면 맡긴 사람에게 돌려준다 (주인 기기에는 아무것도 넣지 않는다 — qty 0)
create or replace function public.hm_rental_gitem_del(p_token text, p_id text, p_gid text)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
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
  if hit->>'by' is not null then
    update hm_consign set state = 'back' where id = (hit->>'cons')::bigint;
    if coalesce((hit->>'qty')::int, 0) > 0 then perform hm_rental_post((hit->>'by')::uuid, 'return', jsonb_build_object('rental', p_id, 'key', hit->>'key', 'cage', hit->>'cage', 'qty', (hit->>'qty')::int, 'name', hit->>'name', 'cons', hit->>'cons')); end if;
    perform hm_rental_post((hit->>'by')::uuid, 'consno', jsonb_build_object('rental', p_id, 'shop', r.name, 'name', hit->>'name', 'why', 'off'));
    select * into r from hm_rentals where id = p_id;
    return jsonb_build_object('ok', true, 'key', hit->>'key', 'cage', hit->>'cage', 'qty', 0, 'cons', true, 'rental', hm_rental_row(r, me));
  end if;
  select * into r from hm_rentals where id = p_id;
  return jsonb_build_object('ok', true, 'key', hit->>'key', 'cage', hit->>'cage', 'qty', (hit->>'qty')::int, 'rental', hm_rental_row(r, me));
end $$;

-- 계약이 끝나 돌려줄 때: 맡은 상품은 맡긴 사람에게
create or replace function public.hm_rental_give_back(p_owner uuid, p_id text, p_shop jsonb)
returns void language plpgsql security definer set search_path to 'public' as $$
declare g jsonb;
begin
  if p_owner is null or p_shop is null or jsonb_typeof(p_shop->'gitems') <> 'array' then return; end if;
  for g in select * from jsonb_array_elements(p_shop->'gitems') loop
    if g->>'by' is not null then
      update hm_consign set state = 'back' where id = (g->>'cons')::bigint;
      if coalesce((g->>'qty')::int, 0) > 0 then perform hm_rental_post((g->>'by')::uuid, 'return', jsonb_build_object('rental', p_id, 'key', g->>'key', 'cage', g->>'cage', 'qty', (g->>'qty')::int, 'name', g->>'name', 'cons', g->>'cons')); end if;
    elsif coalesce((g->>'qty')::int, 0) > 0 then
      perform hm_rental_post(p_owner, 'return', jsonb_build_object('rental', p_id, 'key', g->>'key', 'cage', g->>'cage', 'qty', (g->>'qty')::int, 'name', g->>'name'));
    end if;
  end loop;
end $$;

revoke all on function public.hm_report_admin_list(text) from public;
revoke all on function public.hm_report_admin_done(text, bigint, boolean) from public;
revoke all on function public.hm_stall_row(hm_stalls) from public;
revoke all on function public.hm_stall_close(bigint, text, boolean) from public;
revoke all on function public.hm_stall_check(bigint) from public;
revoke all on function public.hm_consign_sweep() from public;
grant execute on function public.hm_report_admin_list(text) to anon, authenticated;
grant execute on function public.hm_report_admin_done(text, bigint, boolean) to anon, authenticated;
grant execute on function public.hm_stall_put(text, text, text, text, int, numeric, text, text, text, text, real, real, text, text, int, int) to anon, authenticated;
grant execute on function public.hm_stall_take(text, text) to anon, authenticated;
grant execute on function public.hm_stall_mine(text) to anon, authenticated;
grant execute on function public.hm_stall_of(text) to anon, authenticated;
grant execute on function public.hm_stall_zone(text) to anon, authenticated;
grant execute on function public.hm_stall_buy(text, bigint, int, text, text) to anon, authenticated;
grant execute on function public.hm_stall_board_on(text) to anon, authenticated;
grant execute on function public.hm_consign_ask(text, text, text, text, int, numeric, text, text, int, text) to anon, authenticated;
grant execute on function public.hm_consign_list(text) to anon, authenticated;
grant execute on function public.hm_consign_answer(text, bigint, boolean) to anon, authenticated;
grant execute on function public.hm_consign_cancel(text, bigint) to anon, authenticated;
