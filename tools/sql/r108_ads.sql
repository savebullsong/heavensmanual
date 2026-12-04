-- 108차 광고 시간표 · 자리 수 바꾸기. 'DB 적용' 때 실행한다.
--   1분 = 15초 칸 넷: 첫 칸은 유료(단기) 광고 60자리(자리 번호 = 매시 그 분), 나머지 셋은 관리자 광고 10자리 (한 광고가 한 시간에 18번).
--   빈 칸은 게임이 기본 배너로 채운다. 값은 그대로 (하루 10,000밧, 다 차면 가장 낮은 값 + 2,500밧).
--   바뀌는 것: 유료 자리 120 → 60 · 한 사람이 내보내는 광고 셋 → 하나 · 켜 둘 수 있는 관리자 광고 10개까지.
--   지금 나가는 광고 중 60~119번 자리에 있던 것은 0~59번의 빈자리로 옮긴다 (게임은 옮기기 전에도 그 분에 빈자리가 있으면 내보낸다).

-- 옛 자리(60~119)에 있던 광고를 빈자리로
do $$
declare r record; s int;
begin
  for r in select id from ads where status = 'live' and slot >= 60 order by created_at loop
    select g into s from generate_series(0, 59) g where not exists (select 1 from ads where status = 'live' and slot = g) order by g limit 1;
    exit when s is null;
    update ads set slot = s where id = r.id;
  end loop;
end $$;

-- 지금 시간표 (그림은 빼고) — 누구나. 관리자 광고는 켜진 것 중 앞의 10개만
create or replace function public.hm_ad_now()
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare n int; low numeric;
begin
  perform hm_ad_tidy();
  select count(*), min(amount) into n, low from ads where status = 'live';
  return jsonb_build_object(
    'now', floor(extract(epoch from clock_timestamp()) * 1000),
    'base', 10000, 'step', 2500, 'cap', 60,
    'full', n >= 60,
    'min', case when n >= 60 then low + 2500 else 10000 end,
    'paid', coalesce((select jsonb_agg(jsonb_build_object('id', id, 'slot', slot, 'kind', kind, 'body', body, 'color', color) order by slot) from ads where status = 'live'), '[]'::jsonb),
    'admin', coalesce((select jsonb_agg(x.o order by x.sort, x.id) from (select jsonb_build_object('id', id, 'kind', kind, 'body', body, 'color', color) as o, sort, id from ads where status = 'admin' order by sort, id limit 10) x), '[]'::jsonb));
end $$;

-- 입찰: 자리 60개 · 한 사람 하나 (92차의 천국 · 지상 은행 규칙은 그대로)
create or replace function public.hm_ad_bid(p_token text, p_kind text, p_body text, p_img text, p_color text, p_amount numeric, p_src text default 'wallet')
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare me uuid; sv jsonb; w numeric; rl text; bk boolean; n int; low numeric; need numeric; loser bigint; s int; nid bigint; b text; mine int; today int;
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
  if mine >= 1 then return jsonb_build_object('ok', false, 'error', 'many'); end if; -- 108차: 한 사람 하나
  select count(*) into today from ads where owner = me and created_at > now() - interval '1 day';
  if today >= 6 then return jsonb_build_object('ok', false, 'error', 'wait'); end if;
  select count(*), min(amount) into n, low from ads where status = 'live';
  need := case when n >= 60 then low + 2500 else 10000 end;
  if p_amount < need then return jsonb_build_object('ok', false, 'error', 'low', 'min', need); end if;
  select save into sv from players where id = me for update;
  if sv is null then return jsonb_build_object('ok', false, 'error', 'realm'); end if;
  rl := coalesce(sv ->> 'realm', 'real');
  bk := coalesce(p_src, 'wallet') = 'bank';
  if bk and rl <> 'heaven' then return jsonb_build_object('ok', false, 'error', 'realm'); end if;
  if not bk and (rl <> 'real' or coalesce(sv #>> '{pos,w}', 'real') <> 'real') then return jsonb_build_object('ok', false, 'error', 'realm'); end if;
  w := coalesce((sv ->> case when bk then 'bank' else 'wallet' end)::numeric, 0);
  if w < p_amount then return jsonb_build_object('ok', false, 'error', 'money'); end if;
  if n >= 60 then
    select id, slot into loser, s from ads where status = 'live' order by amount asc, created_at asc, id asc limit 1;
    perform hm_ad_oust(loser, 'out');
  end if;
  if s is null or s >= 60 then -- 빈자리 (밀어낸 광고가 옛 자리 60~119에 있었으면 0~59의 빈자리로)
    select g into s from generate_series(0, 59) g where not exists (select 1 from ads where status = 'live' and slot = g) order by random() limit 1;
  end if;
  if s is null then return jsonb_build_object('ok', false, 'error', 'low', 'min', need); end if;
  update players set save = jsonb_set(sv, case when bk then '{bank}'::text[] else '{wallet}'::text[] end, to_jsonb(w - p_amount)), updated_at = now() where id = me;
  insert into ads(owner, kind, body, img, color, amount, slot, status, ends_at)
    values (me, p_kind, b, case when p_kind = 'img' then p_img else null end, p_color, p_amount, s, 'live', now() + interval '1 day')
    returning id into nid;
  return jsonb_build_object('ok', true, 'id', nid, 'slot', s, 'wallet', case when bk then coalesce((sv ->> 'wallet')::numeric, 0) else w - p_amount end, 'bank', case when bk then w - p_amount else coalesce((sv ->> 'bank')::numeric, 0) end, 'ends', floor(extract(epoch from now() + interval '1 day') * 1000));
end $$;

-- 관리자 광고 넣기 · 고치기: 켜진 관리자 광고는 10개까지 (넘으면 'cap')
create or replace function public.hm_ad_admin_put(p_secret text, p_id bigint, p_kind text, p_body text, p_img text, p_color text, p_sort int, p_on boolean)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare nid bigint; onn int;
begin
  if not hm_secret_ok(p_secret) then return jsonb_build_object('error', 'denied'); end if;
  if p_kind not in ('text', 'img') or length(coalesce(p_body, '')) > 60 then return jsonb_build_object('error', 'bad'); end if;
  if p_kind = 'img' and p_id is null and (p_img is null or length(p_img) > 160000 or p_img !~ '^data:image/(png|jpeg|webp);base64,') then return jsonb_build_object('error', 'img'); end if;
  if p_img is not null and (length(p_img) > 160000 or p_img !~ '^data:image/(png|jpeg|webp);base64,') then return jsonb_build_object('error', 'img'); end if;
  if p_color is not null and p_color !~ '^#[0-9a-fA-F]{6}$' then return jsonb_build_object('error', 'bad'); end if;
  if coalesce(p_on, true) then
    select count(*) into onn from ads where status = 'admin' and id <> coalesce(p_id, 0);
    if onn >= 10 then return jsonb_build_object('error', 'cap'); end if;
  end if;
  if p_id is null then
    insert into ads(owner, kind, body, img, color, sort, status) values (null, p_kind, btrim(coalesce(p_body, '')), case when p_kind = 'img' then p_img end, p_color, coalesce(p_sort, 0), case when coalesce(p_on, true) then 'admin' else 'off' end) returning id into nid;
  else
    update ads set kind = p_kind, body = btrim(coalesce(p_body, '')), img = case when p_kind = 'img' then coalesce(p_img, img) end, color = p_color, sort = coalesce(p_sort, sort), status = case when coalesce(p_on, true) then 'admin' else 'off' end
      where id = p_id and status in ('admin', 'off') returning id into nid;
  end if;
  return jsonb_build_object('ok', nid is not null, 'id', nid);
end $$;
