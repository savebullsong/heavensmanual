-- 116차 옥외 디지털 광고(DOOH). 'DB 적용' 때 실행한다.
--   10분 = 15초 칸 40개 · 한 광고가 10분에 한 번, 24시간에 144번. 운영 광고(관리자)와 유저 광고를 합쳐 40개.
--   운영 광고가 우선 — 운영 광고가 늘면 하루 입찰가가 가장 낮은 유저 광고부터 정지되고 남은 기간만큼 은행으로 환불 + 문자.
--   유저 광고: 하루 입찰가(최소 10,000 · 꽉 차면 가장 낮은 값 + 2,500) × 기간(1~3일)을 현실 은행에서 낸다 (천국 창구도 지상 은행). 지옥에서는 못 낸다.
--   한 사람 하나 · 하루 여섯 번까지 입찰. 링크는 입찰할 때 함께.
--   관리자: 모든 광고(그림 · 글 · 링크) 보기 · 연장 · 정지(환불 없음) · 환불(남은 기간만큼) · 운영 광고 넣기/켜고 끄기/지우기.
--   함수 이름에 'ad' 대신 'dooh' — 광고 차단기가 '/ad' 주소를 막는 일을 피한다 (예전 hm_ad_* 함수는 그대로 두어 옛 기기도 화면은 나온다).

alter table public.ads add column if not exists days int not null default 1;
alter table public.ads add column if not exists daily numeric;
alter table public.ads add column if not exists starts_at timestamptz;

-- 밀어내기: 남은 기간의 몫을 돌려준다 (기간이 여러 날이어도 맞게) · 문자
create or replace function public.hm_ad_oust(p_id bigint, p_why text)
returns numeric language plpgsql security definer set search_path to 'public' as $$
declare r record; back numeric; adm uuid; span numeric;
begin
  select * into r from ads where id = p_id and status = 'live' for update;
  if not found then return 0; end if;
  span := greatest(1, extract(epoch from (r.ends_at - coalesce(r.starts_at, r.created_at))));
  back := floor(r.amount * least(1, greatest(0, extract(epoch from (r.ends_at - now()))) / span));
  update ads set status = p_why, refund = back, refund_claimed = back <= 0 where id = p_id;
  if r.owner is not null then
    select id into adm from players where admin order by created_at limit 1;
    if adm is not null and adm <> r.owner then
      insert into messages(from_player, to_player, body) values (adm, r.owner, '§ad|' || p_why || '|' || back::text);
    end if;
  end if;
  return back;
end $$;

-- 40자리를 넘는 유저 광고를 낮은 입찰부터 밀어낸다
create or replace function public.hm_dooh_trim()
returns void language plpgsql security definer set search_path to 'public' as $$
declare a int; n int; loser bigint;
begin
  select least(count(*), 40) into a from ads where status = 'admin';
  loop
    select count(*) into n from ads where status = 'live';
    exit when a + n <= 40 or n = 0;
    select id into loser from ads where status = 'live' order by coalesce(daily, amount) asc, created_at desc, id desc limit 1;
    perform hm_ad_oust(loser, 'out');
  end loop;
end $$;

-- 지금 시간표 (그림은 빼고) — 누구나. list[칸] = 그 칸의 광고
create or replace function public.hm_dooh_now()
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare a int; n int; low numeric; ucap int; need numeric;
begin
  perform pg_advisory_xact_lock(830083);
  perform hm_ad_tidy();
  perform hm_dooh_trim();
  select least(count(*), 40) into a from ads where status = 'admin';
  ucap := 40 - a;
  select count(*), min(coalesce(daily, amount)) into n, low from ads where status = 'live';
  need := case when ucap <= 0 then 0 when n >= ucap then low + 2500 else 10000 end;
  return jsonb_build_object(
    'now', floor(extract(epoch from clock_timestamp()) * 1000),
    'base', 10000, 'step', 2500, 'cap', 40, 'maxDays', 3, 'adminN', a,
    'full', ucap <= 0 or n >= ucap, 'min', need, 'low', low, 'link', true,
    'list', coalesce((select jsonb_agg(x.o order by x.g, x.s1, x.s2) from (
        select jsonb_build_object('id', aa.id, 'kind', aa.kind, 'body', aa.body, 'color', aa.color, 'link', aa.link) as o, 0 as g, aa.sort::numeric as s1, aa.id::numeric as s2
          from (select * from ads where status = 'admin' order by sort, id limit 40) aa
        union all
        select jsonb_build_object('id', id, 'kind', kind, 'body', body, 'color', color, 'link', link), 1, -coalesce(daily, amount), extract(epoch from created_at)::numeric
          from ads where status = 'live'
      ) x), '[]'::jsonb));
end $$;

-- 입찰 · 결제 (현실 은행)
create or replace function public.hm_dooh_bid(p_token text, p_kind text, p_body text, p_img text, p_color text, p_daily numeric, p_days int, p_link text default '')
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare me uuid; sv jsonb; bk numeric; rl text; n int; a int; ucap int; low numeric; need numeric; total numeric; loser bigint; nid bigint; b text; mine int; today int; l text; t0 timestamptz;
begin
  me := case when coalesce(p_token, '') = '' then null else hm_player_of(p_token) end;
  if me is null then return jsonb_build_object('ok', false, 'error', 'login'); end if;
  b := btrim(coalesce(p_body, ''));
  if p_kind not in ('text', 'img') then return jsonb_build_object('ok', false, 'error', 'bad'); end if;
  if p_kind = 'text' and (length(b) < 1 or length(b) > 40) then return jsonb_build_object('ok', false, 'error', 'bad'); end if;
  if p_kind = 'img' and (p_img is null or length(p_img) > 160000 or p_img !~ '^data:image/(png|jpeg|webp);base64,') then return jsonb_build_object('ok', false, 'error', 'img'); end if;
  if length(b) > 40 then return jsonb_build_object('ok', false, 'error', 'bad'); end if;
  if p_color is not null and p_color !~ '^#[0-9a-fA-F]{6}$' then return jsonb_build_object('ok', false, 'error', 'bad'); end if;
  if p_daily is null or p_daily <> floor(p_daily) or p_daily > 100000000 then return jsonb_build_object('ok', false, 'error', 'bad'); end if;
  if p_days is null or p_days < 1 or p_days > 3 then return jsonb_build_object('ok', false, 'error', 'days'); end if;
  l := hm_ad_link_clean(p_link);
  if l = 'BAD' then return jsonb_build_object('ok', false, 'error', 'bad'); end if;
  perform pg_advisory_xact_lock(830083); -- 입찰은 한 번에 하나씩
  perform hm_ad_tidy();
  perform hm_dooh_trim();
  select count(*) into mine from ads where owner = me and status = 'live';
  if mine >= 1 then return jsonb_build_object('ok', false, 'error', 'many'); end if;
  select count(*) into today from ads where owner = me and created_at > now() - interval '1 day';
  if today >= 6 then return jsonb_build_object('ok', false, 'error', 'wait'); end if;
  select least(count(*), 40) into a from ads where status = 'admin';
  ucap := 40 - a;
  if ucap <= 0 then return jsonb_build_object('ok', false, 'error', 'full'); end if;
  select count(*), min(coalesce(daily, amount)) into n, low from ads where status = 'live';
  need := case when n >= ucap then low + 2500 else 10000 end;
  if p_daily < need then return jsonb_build_object('ok', false, 'error', 'low', 'min', need); end if;
  select save into sv from players where id = me for update;
  if sv is null then return jsonb_build_object('ok', false, 'error', 'realm'); end if;
  rl := coalesce(sv ->> 'realm', 'real');
  if rl not in ('real', 'heaven') then return jsonb_build_object('ok', false, 'error', 'realm'); end if;
  total := p_daily * p_days;
  bk := coalesce((sv ->> 'bank')::numeric, 0);
  if bk < total then return jsonb_build_object('ok', false, 'error', 'money'); end if;
  if n >= ucap then
    select id into loser from ads where status = 'live' order by coalesce(daily, amount) asc, created_at desc, id desc limit 1;
    perform hm_ad_oust(loser, 'out');
  end if;
  update players set save = jsonb_set(sv, '{bank}'::text[], to_jsonb(bk - total)), updated_at = now() where id = me;
  t0 := now();
  insert into ads(owner, kind, body, img, color, amount, daily, days, slot, status, starts_at, ends_at, link)
    values (me, p_kind, b, case when p_kind = 'img' then p_img else null end, p_color, total, p_daily, p_days, null, 'live', t0, t0 + make_interval(days => p_days), l)
    returning id into nid;
  return jsonb_build_object('ok', true, 'id', nid, 'bank', bk - total, 'starts', floor(extract(epoch from t0) * 1000), 'ends', floor(extract(epoch from t0 + make_interval(days => p_days)) * 1000));
end $$;

-- 내 광고 (기간 · 하루 값까지)
create or replace function public.hm_ad_mine(p_token text)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare me uuid;
begin
  me := case when coalesce(p_token, '') = '' then null else hm_player_of(p_token) end;
  if me is null then return '[]'::jsonb; end if;
  perform hm_ad_tidy();
  return coalesce((select jsonb_agg(x order by x.at desc) from (
    select id, kind, body, amount, slot, status, days, daily, floor(extract(epoch from created_at) * 1000) as at, floor(extract(epoch from ends_at) * 1000) as ends, refund
      from ads where owner = me order by created_at desc limit 20) x), '[]'::jsonb);
end $$;

-- 관리자: 운영 광고 넣기 · 고치기 (켜진 운영 광고 40개까지 · 켜면 넘치는 유저 광고를 밀어낸다)
create or replace function public.hm_ad_admin_put(p_secret text, p_id bigint, p_kind text, p_body text, p_img text, p_color text, p_sort int, p_on boolean)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare nid bigint; onn int;
begin
  if not hm_secret_ok(p_secret) then return jsonb_build_object('error', 'denied'); end if;
  if p_kind not in ('text', 'img') or length(coalesce(p_body, '')) > 60 then return jsonb_build_object('error', 'bad'); end if;
  if p_kind = 'img' and p_id is null and (p_img is null or length(p_img) > 160000 or p_img !~ '^data:image/(png|jpeg|webp);base64,') then return jsonb_build_object('error', 'img'); end if;
  if p_img is not null and (length(p_img) > 160000 or p_img !~ '^data:image/(png|jpeg|webp);base64,') then return jsonb_build_object('error', 'img'); end if;
  if p_color is not null and p_color !~ '^#[0-9a-fA-F]{6}$' then return jsonb_build_object('error', 'bad'); end if;
  perform pg_advisory_xact_lock(830083);
  if coalesce(p_on, true) then
    select count(*) into onn from ads where status = 'admin' and id <> coalesce(p_id, 0);
    if onn >= 40 then return jsonb_build_object('error', 'cap'); end if;
  end if;
  if p_id is null then
    insert into ads(owner, kind, body, img, color, sort, status) values (null, p_kind, btrim(coalesce(p_body, '')), case when p_kind = 'img' then p_img end, p_color, coalesce(p_sort, 0), case when coalesce(p_on, true) then 'admin' else 'off' end) returning id into nid;
  else
    update ads set kind = p_kind, body = btrim(coalesce(p_body, '')), img = case when p_kind = 'img' then coalesce(p_img, img) end, color = p_color, sort = coalesce(p_sort, sort), status = case when coalesce(p_on, true) then 'admin' else 'off' end
      where id = p_id and status in ('admin', 'off') returning id into nid;
  end if;
  perform hm_dooh_trim();
  return jsonb_build_object('ok', nid is not null, 'id', nid);
end $$;

-- 관리자: 모든 광고 (운영 · 나가는 유저 광고 · 지난 7일 끝난 것) — 그림 · 글 · 링크 · 광고주 · 기간 · 값
create or replace function public.hm_dooh_admin_list(p_secret text)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
begin
  if not hm_secret_ok(p_secret) then return jsonb_build_object('error', 'denied'); end if;
  perform hm_ad_tidy();
  return jsonb_build_object(
    'admin', coalesce((select jsonb_agg(jsonb_build_object('id', id, 'kind', kind, 'body', body, 'color', color, 'sort', sort, 'on', status = 'admin', 'img', img, 'link', link) order by sort, id) from ads where status in ('admin', 'off')), '[]'::jsonb),
    'live', coalesce((select jsonb_agg(jsonb_build_object('id', a.id, 'kind', a.kind, 'body', a.body, 'color', a.color, 'img', a.img, 'link', a.link, 'amount', a.amount, 'daily', coalesce(a.daily, a.amount), 'days', a.days, 'who', p.username, 'at', a.created_at, 'starts', coalesce(a.starts_at, a.created_at), 'ends', a.ends_at) order by coalesce(a.daily, a.amount) desc, a.created_at) from ads a left join players p on p.id = a.owner where a.status = 'live'), '[]'::jsonb),
    'past', coalesce((select jsonb_agg(jsonb_build_object('id', a.id, 'kind', a.kind, 'body', a.body, 'color', a.color, 'img', a.img, 'link', a.link, 'amount', a.amount, 'daily', coalesce(a.daily, a.amount), 'days', a.days, 'who', p.username, 'at', a.created_at, 'ends', a.ends_at, 'status', a.status, 'refund', a.refund) order by a.created_at desc) from (select * from ads where status in ('out', 'gone', 'done') and created_at > now() - interval '7 days' order by created_at desc limit 60) a left join players p on p.id = a.owner), '[]'::jsonb));
end $$;

-- 관리자: 연장(시간) · 정지(환불 없음) · 환불(남은 기간만큼) · 지우기(운영 광고)
create or replace function public.hm_dooh_admin_act(p_secret text, p_id bigint, p_op text, p_hours int default 24)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare r record; back numeric; adm uuid;
begin
  if not hm_secret_ok(p_secret) then return jsonb_build_object('error', 'denied'); end if;
  select * into r from ads where id = p_id;
  if not found then return jsonb_build_object('ok', false); end if;
  if p_op = 'extend' then
    if r.status <> 'live' then return jsonb_build_object('ok', false); end if;
    update ads set ends_at = ends_at + make_interval(hours => greatest(1, least(240, coalesce(p_hours, 24)))) where id = p_id;
    return jsonb_build_object('ok', true);
  elsif p_op = 'stop' then
    if r.status in ('admin', 'off') then update ads set status = 'off' where id = p_id; return jsonb_build_object('ok', true); end if;
    if r.status <> 'live' then return jsonb_build_object('ok', false); end if;
    update ads set status = 'gone', refund = 0, refund_claimed = true where id = p_id;
    if r.owner is not null then
      select id into adm from players where admin order by created_at limit 1;
      if adm is not null and adm <> r.owner then insert into messages(from_player, to_player, body) values (adm, r.owner, '§ad|gone|0'); end if;
    end if;
    return jsonb_build_object('ok', true, 'refund', 0);
  elsif p_op = 'refund' then
    if r.status <> 'live' then return jsonb_build_object('ok', false); end if;
    back := hm_ad_oust(p_id, 'gone');
    return jsonb_build_object('ok', true, 'refund', back);
  elsif p_op = 'del' then
    if r.status in ('admin', 'off') then delete from ads where id = p_id; return jsonb_build_object('ok', true); end if;
    if r.status = 'live' then back := hm_ad_oust(p_id, 'gone'); return jsonb_build_object('ok', true, 'refund', back); end if;
    return jsonb_build_object('ok', false);
  end if;
  return jsonb_build_object('ok', false, 'error', 'bad');
end $$;

-- 광고 차단기가 '…_ad_…' 주소를 막을 때를 대비한 같은 기능의 다른 이름 (그림 · 내 광고 · 환불 받기 · 링크)
create or replace function public.hm_dooh_img(p_id bigint) returns text language sql security definer set search_path to 'public' as $$ select hm_ad_img(p_id) $$;
create or replace function public.hm_dooh_mine(p_token text) returns jsonb language sql security definer set search_path to 'public' as $$ select hm_ad_mine(p_token) $$;
create or replace function public.hm_dooh_claim(p_token text) returns jsonb language sql security definer set search_path to 'public' as $$ select hm_ad_claim(p_token) $$;
create or replace function public.hm_dooh_link_set(p_token text, p_id bigint, p_link text) returns jsonb language sql security definer set search_path to 'public' as $$ select hm_ad_link_set(p_token, p_id, p_link) $$;

grant execute on function public.hm_dooh_img(bigint) to anon, authenticated;
grant execute on function public.hm_dooh_mine(text) to anon, authenticated;
grant execute on function public.hm_dooh_claim(text) to anon, authenticated;
grant execute on function public.hm_dooh_link_set(text, bigint, text) to anon, authenticated;
grant execute on function public.hm_dooh_now() to anon, authenticated;
grant execute on function public.hm_dooh_bid(text, text, text, text, text, numeric, int, text) to anon, authenticated;
grant execute on function public.hm_ad_mine(text) to anon, authenticated;
grant execute on function public.hm_ad_admin_put(text, bigint, text, text, text, text, int, boolean) to anon, authenticated;
grant execute on function public.hm_dooh_admin_list(text) to anon, authenticated;
grant execute on function public.hm_dooh_admin_act(text, bigint, text, int) to anon, authenticated;
revoke execute on function public.hm_ad_oust(bigint, text) from anon, authenticated, public;
revoke execute on function public.hm_dooh_trim() from anon, authenticated, public;
