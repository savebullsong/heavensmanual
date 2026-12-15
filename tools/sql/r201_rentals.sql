-- 201차 임대 상가 손질
--   · 계약 끝내기: 남은 날짜(온전한 하루 단위)만큼 깃털을 돌려준다 — 지금 값 × 남은 날 ÷ 30 (내림)
--   · 게임 상품: 7줄까지 · 값을 현실 돈(cash, 바트 셈) 또는 노전(note)으로 — 노전으로 팔린 값은 판 사람 지옥 은행으로 (기기가 우편함에서 꺼내 넣는다)
--   · 외부 상품 홍보는 3줄까지 (저장할 때 서버도 센다)

-- 계약 끝내기 (주인): 바로 끝나고, 입찰자가 있으면 넘겨받는다. 남은 날만큼 깃털을 돌려준다
create or replace function hm_rental_end(p_token text, p_id text) returns jsonb language plpgsql security definer set search_path = public as $$
declare me uuid; r hm_rentals%rowtype; days int; back int := 0; after int;
begin
  me := case when coalesce(p_token, '') = '' then null else hm_player_of(p_token) end;
  if me is null then return jsonb_build_object('ok', false, 'error', 'login'); end if;
  select * into r from hm_rentals where id = p_id for update;
  if not found or r.owner is distinct from me then return jsonb_build_object('ok', false, 'error', 'owner'); end if;
  -- 내 입찰(이어 가려던 것)은 돌려주고 끝낸다
  perform hm_rental_refund(b.id) from hm_rental_bids b where b.rental = p_id and b.state = 'open' and b.bidder = me;
  if r.until is not null and r.until > now() then
    days := least(60, floor(extract(epoch from (r.until - now())) / 86400)::int); -- 미리 연장한 몫까지 (최대 60일)
    back := greatest(0, floor(r.price::numeric * days / 30)::int);
  end if;
  if back > 0 then
    insert into feathers(player) values (me) on conflict (player) do nothing;
    update feathers set n = n + back, updated_at = now() where player = me returning n into after;
    insert into feather_log(player, delta, what, qty, after) values (me, back, left('rentend:' || p_id, 40), 1, after);
  end if;
  update hm_rentals set until = now() - interval '1 second' where id = p_id;
  perform hm_rental_settle(p_id);
  return jsonb_build_object('ok', true, 'back', back, 'days', coalesce(days, 0));
end $$;

-- 상가 꾸미기 저장 (주인만): 외부 상품 홍보는 3줄까지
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
  if jsonb_typeof(p_shop->'items') = 'array' and jsonb_array_length(p_shop->'items') > 3 then return jsonb_build_object('ok', false, 'error', 'manyx'); end if;
  update hm_rentals set name = nm, shop = (p_shop - 'gitems') || jsonb_build_object('gitems', coalesce(r.shop->'gitems', '[]'::jsonb)), owner_net = coalesce(nullif(left(coalesce(p_net, ''), 64), ''), owner_net), updated_at = now() where id = p_id;
  select * into r from hm_rentals where id = p_id;
  return jsonb_build_object('ok', true, 'rental', hm_rental_row(r, me));
end $$;

-- 게임 상품 진열 (주인): 7줄까지 · 값의 돈 (cash = 현실 돈 바트 셈 · note = 노전)
drop function if exists hm_rental_gitem_add(text, text, text, text, int, numeric, int, text);
create or replace function hm_rental_gitem_add(p_token text, p_id text, p_key text, p_cage text, p_qty int, p_pb numeric, p_tab int, p_name text, p_cur text default 'cash') returns jsonb language plpgsql security definer set search_path = public as $$
declare me uuid; r hm_rentals%rowtype; gi jsonb; n int; gid text; cur text;
begin
  me := case when coalesce(p_token, '') = '' then null else hm_player_of(p_token) end;
  if me is null then return jsonb_build_object('ok', false, 'error', 'login'); end if;
  perform hm_rental_settle(p_id);
  select * into r from hm_rentals where id = p_id for update;
  if not found or r.owner is distinct from me then return jsonb_build_object('ok', false, 'error', 'owner'); end if;
  cur := case when p_cur = 'note' then 'note' else 'cash' end;
  if p_key !~ '^[a-zA-Z0-9_\-]{1,40}$' or p_cage not in ('real', 'hell') or p_qty is null or p_qty < 1 or p_qty > 999 or p_pb is null or p_pb < 1 or p_pb > 1e10 then return jsonb_build_object('ok', false, 'error', 'bad'); end if;
  gi := coalesce(r.shop->'gitems', '[]'::jsonb);
  n := jsonb_array_length(gi);
  if n >= 7 then return jsonb_build_object('ok', false, 'error', 'many'); end if;
  gid := 'g' || substr(md5(random()::text || clock_timestamp()::text), 1, 8);
  gi := gi || jsonb_build_array(jsonb_build_object('id', gid, 'key', p_key, 'cage', p_cage, 'qty', p_qty, 'pb', case when cur = 'note' then round(p_pb) else round(p_pb, 2) end, 'cur', cur,
    'tab', greatest(0, least(3, coalesce(p_tab, 0))), 'name', left(coalesce(p_name, ''), 40)));
  update hm_rentals set shop = jsonb_set(shop, '{gitems}', gi), updated_at = now() where id = p_id;
  select * into r from hm_rentals where id = p_id;
  return jsonb_build_object('ok', true, 'gid', gid, 'rental', hm_rental_row(r, me));
end $$;

-- 게임 상품 사기 (손님): 판 사람 우편함에 값 · 돈의 종류를 넣는다
create or replace function hm_rental_buy(p_token text, p_id text, p_gid text, p_qty int, p_name text, p_nonce text default null) returns jsonb language plpgsql security definer set search_path = public as $$
declare me uuid; r hm_rentals%rowtype; g jsonb; rest jsonb := '[]'::jsonb; hit jsonb; left_q int; amt numeric; nc text; cur text;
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
  cur := case when hit->>'cur' = 'note' then 'note' else 'cash' end;
  amt := round((hit->>'pb')::numeric * p_qty, 2);
  update hm_rentals set shop = jsonb_set(shop, '{gitems}', rest), updated_at = now() where id = p_id;
  perform hm_rental_post(r.owner, 'sale', jsonb_build_object('rental', p_id, 'shop', r.name, 'key', hit->>'key', 'name', hit->>'name', 'qty', p_qty, 'amount', amt, 'cur', cur, 'buyer', me::text, 'buyerName', left(coalesce(p_name, ''), 24), 'nonce', nc));
  return jsonb_build_object('ok', true, 'key', hit->>'key', 'cage', hit->>'cage', 'qty', p_qty, 'amount', amt, 'cur', cur);
end $$;

grant execute on function hm_rental_gitem_add(text, text, text, text, int, numeric, int, text, text), hm_rental_end(text, text), hm_rental_save(text, text, text, jsonb, text), hm_rental_buy(text, text, text, int, text, text) to anon, authenticated;
