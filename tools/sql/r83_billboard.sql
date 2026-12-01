-- 83차 광고판 (강남 테헤란로 · 수쿰빗 아속)
-- 한 시간 = 15초 칸 240개. 짝수 칸 120개 = 게임 돈 광고(한 광고가 한 칸을 맡아 한 시간에 한 번 · 24시간),
-- 홀수 칸과 비어 있는 짝수 칸 = 관리자 광고 → 그것도 없으면 기본 배너 (게임이 그린다)
-- 값: 하루 10,000밧(= 400,000원). 120칸이 다 차면 가장 낮은 값 + 2,500밧(= 100,000원)부터.
--     더 높게 낸 사람이 오면 가장 낮은 값 가운데 가장 오래된 광고가 밀려난다 → 남은 시간만큼 돌려준다(은행으로) + 쪽지
-- 돈은 서버가 저장본(players.save.wallet)에서 뺀다 (기기는 먼저 저장본을 올리고, 남은 돈을 받아 맞춘다)

create table if not exists public.ads (
  id bigserial primary key,
  owner uuid references public.players(id) on delete set null,
  kind text not null check (kind in ('text', 'img')),
  body text not null default '' check (length(body) <= 60),
  img text check (img is null or (length(img) <= 160000 and img ~ '^data:image/(png|jpeg|webp);base64,')),
  color text check (color is null or color ~ '^#[0-9a-fA-F]{6}$'),
  amount numeric not null default 0 check (amount >= 0),
  slot int check (slot is null or (slot >= 0 and slot < 120)),
  sort int not null default 0,
  status text not null default 'live' check (status in ('live', 'out', 'done', 'gone', 'admin', 'off')),
  created_at timestamptz not null default now(),
  ends_at timestamptz,
  refund numeric not null default 0,
  refund_claimed boolean not null default true
);
alter table public.ads enable row level security; -- 정책 없음: 아래 함수로만 읽고 쓴다
create index if not exists ads_status_idx on public.ads(status);
create index if not exists ads_owner_idx on public.ads(owner);
create unique index if not exists ads_live_slot on public.ads(slot) where status = 'live';

-- 끝난 광고 정리 (24시간이 지난 것)
create or replace function public.hm_ad_tidy()
returns void language sql security definer set search_path to 'public' as $$
  update ads set status = 'done' where status = 'live' and ends_at <= now();
$$;

-- 지금 시간표 (그림은 빼고) — 누구나
create or replace function public.hm_ad_now()
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare n int; low numeric;
begin
  perform hm_ad_tidy();
  select count(*), min(amount) into n, low from ads where status = 'live';
  return jsonb_build_object(
    'now', floor(extract(epoch from clock_timestamp()) * 1000),
    'base', 10000, 'step', 2500, 'cap', 120,
    'full', n >= 120,
    'min', case when n >= 120 then low + 2500 else 10000 end,
    'paid', coalesce((select jsonb_agg(jsonb_build_object('id', id, 'slot', slot, 'kind', kind, 'body', body, 'color', color) order by slot) from ads where status = 'live'), '[]'::jsonb),
    'admin', coalesce((select jsonb_agg(jsonb_build_object('id', id, 'kind', kind, 'body', body, 'color', color) order by sort, id) from ads where status = 'admin'), '[]'::jsonb));
end $$;

-- 광고 그림 하나 (내보내는 중인 것만)
create or replace function public.hm_ad_img(p_id bigint)
returns text language sql stable security definer set search_path to 'public' as $$
  select img from ads where id = p_id and status in ('live', 'admin');
$$;

-- 밀려난 광고: 남은 시간만큼 돌려줄 돈을 적고, 쪽지를 보낸다 (보내는 이 = 가장 먼저 지정된 관리자 캐릭터 · 없으면 쪽지 없이)
create or replace function public.hm_ad_oust(p_id bigint, p_why text)
returns numeric language plpgsql security definer set search_path to 'public' as $$
declare r record; back numeric; adm uuid;
begin
  select * into r from ads where id = p_id and status = 'live' for update;
  if not found then return 0; end if;
  back := floor(r.amount * greatest(0, extract(epoch from (r.ends_at - now()))) / 86400);
  update ads set status = p_why, refund = back, refund_claimed = back <= 0 where id = p_id;
  if r.owner is not null then
    select id into adm from players where admin order by created_at limit 1;
    if adm is not null and adm <> r.owner then
      insert into messages(from_player, to_player, body) values (adm, r.owner, '§ad|' || p_why || '|' || back::text);
    end if;
  end if;
  return back;
end $$;

-- 입찰 (현실 세계 · 이번 생 지갑에서)
create or replace function public.hm_ad_bid(p_token text, p_kind text, p_body text, p_img text, p_color text, p_amount numeric)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare me uuid; sv jsonb; w numeric; n int; low numeric; need numeric; loser bigint; s int; nid bigint; b text; mine int; today int;
begin
  me := case when coalesce(p_token, '') = '' then null else hm_player_of(p_token) end;
  if me is null then return jsonb_build_object('ok', false, 'error', 'login'); end if;
  b := btrim(coalesce(p_body, ''));
  if p_kind not in ('text', 'img') then return jsonb_build_object('ok', false, 'error', 'bad'); end if;
  if p_kind = 'text' and (length(b) < 1 or length(b) > 40) then return jsonb_build_object('ok', false, 'error', 'bad'); end if;
  if p_kind = 'img' and (p_img is null or length(p_img) > 160000 or p_img !~ '^data:image/(png|jpeg|webp);base64,') then return jsonb_build_object('ok', false, 'error', 'img'); end if;
  if length(b) > 40 then return jsonb_build_object('ok', false, 'error', 'bad'); end if;
  if p_color is not null and p_color !~ '^#[0-9a-fA-F]{6}$' then return jsonb_build_object('ok', false, 'error', 'bad'); end if;
  if p_amount is null or p_amount <> floor(p_amount) or p_amount > 100000000 then return jsonb_build_object('ok', false, 'error', 'bad'); end if;
  perform pg_advisory_xact_lock(830083); -- 입찰은 한 번에 하나씩
  perform hm_ad_tidy();
  select count(*) into mine from ads where owner = me and status = 'live';
  if mine >= 3 then return jsonb_build_object('ok', false, 'error', 'many'); end if;
  select count(*) into today from ads where owner = me and created_at > now() - interval '1 day';
  if today >= 6 then return jsonb_build_object('ok', false, 'error', 'wait'); end if;
  select count(*), min(amount) into n, low from ads where status = 'live';
  need := case when n >= 120 then low + 2500 else 10000 end;
  if p_amount < need then return jsonb_build_object('ok', false, 'error', 'low', 'min', need); end if;
  select save into sv from players where id = me for update;
  if sv is null or coalesce(sv #>> '{pos,w}', 'real') <> 'real' then return jsonb_build_object('ok', false, 'error', 'realm'); end if;
  w := coalesce((sv ->> 'wallet')::numeric, 0);
  if w < p_amount then return jsonb_build_object('ok', false, 'error', 'money'); end if;
  if n >= 120 then
    select id, slot into loser, s from ads where status = 'live' order by amount asc, created_at asc, id asc limit 1;
    perform hm_ad_oust(loser, 'out');
  else
    select g into s from generate_series(0, 119) g where not exists (select 1 from ads where status = 'live' and slot = g) order by random() limit 1;
  end if;
  update players set save = jsonb_set(sv, '{wallet}', to_jsonb(w - p_amount)), updated_at = now() where id = me;
  insert into ads(owner, kind, body, img, color, amount, slot, status, ends_at)
    values (me, p_kind, b, case when p_kind = 'img' then p_img else null end, p_color, p_amount, s, 'live', now() + interval '1 day')
    returning id into nid;
  return jsonb_build_object('ok', true, 'id', nid, 'slot', s, 'wallet', w - p_amount, 'ends', floor(extract(epoch from now() + interval '1 day') * 1000));
end $$;

-- 내 광고 (최근 20)
create or replace function public.hm_ad_mine(p_token text)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare me uuid;
begin
  me := case when coalesce(p_token, '') = '' then null else hm_player_of(p_token) end;
  if me is null then return '[]'::jsonb; end if;
  perform hm_ad_tidy();
  return coalesce((select jsonb_agg(x order by x.at desc) from (
    select id, kind, body, amount, slot, status, floor(extract(epoch from created_at) * 1000) as at, floor(extract(epoch from ends_at) * 1000) as ends, refund
      from ads where owner = me order by created_at desc limit 20) x), '[]'::jsonb);
end $$;

-- 돌려받을 돈을 받는다 (기기가 은행에 넣는다)
create or replace function public.hm_ad_claim(p_token text)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare me uuid; total numeric; k int;
begin
  me := case when coalesce(p_token, '') = '' then null else hm_player_of(p_token) end;
  if me is null then return jsonb_build_object('ok', false); end if;
  with c as (update ads set refund_claimed = true where owner = me and not refund_claimed and refund > 0 returning refund)
  select coalesce(sum(refund), 0), count(*) into total, k from c;
  return jsonb_build_object('ok', true, 'amount', total, 'n', k);
end $$;

-- 관리자: 목록 (관리자 광고 + 내보내는 유료 광고 · 그림 크기만)
create or replace function public.hm_ad_admin_list(p_secret text)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
begin
  if not hm_secret_ok(p_secret) then return jsonb_build_object('error', 'denied'); end if;
  perform hm_ad_tidy();
  return jsonb_build_object(
    'admin', coalesce((select jsonb_agg(jsonb_build_object('id', id, 'kind', kind, 'body', body, 'color', color, 'sort', sort, 'on', status = 'admin', 'img', img) order by sort, id) from ads where status in ('admin', 'off')), '[]'::jsonb),
    'paid', coalesce((select jsonb_agg(jsonb_build_object('id', a.id, 'kind', a.kind, 'body', a.body, 'slot', a.slot, 'amount', a.amount, 'who', p.username, 'at', a.created_at, 'ends', a.ends_at, 'img', a.img) order by a.slot) from ads a left join players p on p.id = a.owner where a.status = 'live'), '[]'::jsonb));
end $$;

-- 관리자: 관리자 광고 넣기 · 고치기 (p_id 없으면 새로)
create or replace function public.hm_ad_admin_put(p_secret text, p_id bigint, p_kind text, p_body text, p_img text, p_color text, p_sort int, p_on boolean)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare nid bigint;
begin
  if not hm_secret_ok(p_secret) then return jsonb_build_object('error', 'denied'); end if;
  if p_kind not in ('text', 'img') or length(coalesce(p_body, '')) > 60 then return jsonb_build_object('error', 'bad'); end if;
  if p_kind = 'img' and p_id is null and (p_img is null or length(p_img) > 160000 or p_img !~ '^data:image/(png|jpeg|webp);base64,') then return jsonb_build_object('error', 'img'); end if;
  if p_img is not null and (length(p_img) > 160000 or p_img !~ '^data:image/(png|jpeg|webp);base64,') then return jsonb_build_object('error', 'img'); end if; -- 고칠 때(켜고 끄기)는 그림 없이 와도 그대로 둔다
  if p_color is not null and p_color !~ '^#[0-9a-fA-F]{6}$' then return jsonb_build_object('error', 'bad'); end if;
  if p_id is null then
    insert into ads(owner, kind, body, img, color, sort, status) values (null, p_kind, btrim(coalesce(p_body, '')), case when p_kind = 'img' then p_img end, p_color, coalesce(p_sort, 0), case when coalesce(p_on, true) then 'admin' else 'off' end) returning id into nid;
  else
    update ads set kind = p_kind, body = btrim(coalesce(p_body, '')), img = case when p_kind = 'img' then coalesce(p_img, img) end, color = p_color, sort = coalesce(p_sort, sort), status = case when coalesce(p_on, true) then 'admin' else 'off' end
      where id = p_id and status in ('admin', 'off') returning id into nid;
  end if;
  return jsonb_build_object('ok', nid is not null, 'id', nid);
end $$;

-- 관리자: 지우기 — 관리자 광고는 지우고, 유료 광고는 내리면서 남은 시간만큼 돌려준다
create or replace function public.hm_ad_admin_del(p_secret text, p_id bigint)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare st text; back numeric;
begin
  if not hm_secret_ok(p_secret) then return jsonb_build_object('error', 'denied'); end if;
  select status into st from ads where id = p_id;
  if st in ('admin', 'off') then delete from ads where id = p_id; return jsonb_build_object('ok', true); end if;
  if st = 'live' then back := hm_ad_oust(p_id, 'gone'); return jsonb_build_object('ok', true, 'refund', back); end if;
  return jsonb_build_object('ok', false);
end $$;

grant execute on function public.hm_ad_now() to anon, authenticated;
grant execute on function public.hm_ad_img(bigint) to anon, authenticated;
grant execute on function public.hm_ad_bid(text, text, text, text, text, numeric) to anon, authenticated;
grant execute on function public.hm_ad_mine(text) to anon, authenticated;
grant execute on function public.hm_ad_claim(text) to anon, authenticated;
grant execute on function public.hm_ad_admin_list(text) to anon, authenticated;
grant execute on function public.hm_ad_admin_put(text, bigint, text, text, text, text, int, boolean) to anon, authenticated;
grant execute on function public.hm_ad_admin_del(text, bigint) to anon, authenticated;
revoke execute on function public.hm_ad_oust(bigint, text) from anon, authenticated, public;
revoke execute on function public.hm_ad_tidy() from anon, authenticated, public;
