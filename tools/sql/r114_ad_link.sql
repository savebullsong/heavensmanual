-- 114차 후속: 광고 링크 — 광고판을 누르면 '링크로 연결할까요?' (링크가 걸린 광고만 묻는다)
-- ads.link: http/https 주소 · 300자 · 빈칸 · 따옴표 · 꺾쇠 없음. 없으면 null (지금까지의 광고는 모두 링크 없음)
-- hm_ad_now: 광고마다 'link' + 맨 위 'link': true (기기는 이걸 보고 입찰 창에 링크 칸을 연다)
-- hm_ad_link_set: 광고주가 자기 광고(지금 나가는 것)에 링크 달기 · 떼기
-- hm_ad_admin_link: 관리자가 어떤 광고든 링크 달기 · 떼기 (부적절한 링크를 뗄 수 있게)
-- hm_ad_admin_list: 목록에 link

alter table public.ads add column if not exists link text;
alter table public.ads drop constraint if exists ads_link_ok;
alter table public.ads add constraint ads_link_ok check (link is null or (length(link) <= 300 and link ~ '^https?://[^[:space:]<>"]+\.[^[:space:]<>"]+$'));

create or replace function public.hm_ad_link_clean(p_link text)
returns text language sql immutable as $$
  select case
    when nullif(btrim(coalesce(p_link, '')), '') is null then null
    when length(btrim(p_link)) > 300 or btrim(p_link) !~ '^https?://[^[:space:]<>"]+\.[^[:space:]<>"]+$' then 'BAD'
    else btrim(p_link) end
$$;

-- 지금 시간표 (그림은 빼고) — 108차 그대로 + 링크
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
    'link', true,
    'paid', coalesce((select jsonb_agg(jsonb_build_object('id', id, 'slot', slot, 'kind', kind, 'body', body, 'color', color, 'link', link) order by slot) from ads where status = 'live'), '[]'::jsonb),
    'admin', coalesce((select jsonb_agg(x.o order by x.sort, x.id) from (select jsonb_build_object('id', id, 'kind', kind, 'body', body, 'color', color, 'link', link) as o, sort, id from ads where status = 'admin' order by sort, id limit 10) x), '[]'::jsonb));
end $$;

-- 광고주: 내 광고에 링크 (빈 문자열이면 뗀다)
create or replace function public.hm_ad_link_set(p_token text, p_id bigint, p_link text)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare me uuid; l text; nid bigint;
begin
  me := case when coalesce(p_token, '') = '' then null else hm_player_of(p_token) end;
  if me is null then return jsonb_build_object('ok', false, 'error', 'login'); end if;
  l := hm_ad_link_clean(p_link);
  if l = 'BAD' then return jsonb_build_object('ok', false, 'error', 'bad'); end if;
  update ads set link = l where id = p_id and owner = me and status = 'live' returning id into nid;
  return jsonb_build_object('ok', nid is not null);
end $$;

-- 관리자: 어떤 광고든 링크 달기 · 떼기
create or replace function public.hm_ad_admin_link(p_secret text, p_id bigint, p_link text)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare l text; nid bigint;
begin
  if not hm_secret_ok(p_secret) then return jsonb_build_object('error', 'denied'); end if;
  l := hm_ad_link_clean(p_link);
  if l = 'BAD' then return jsonb_build_object('ok', false, 'error', 'bad'); end if;
  update ads set link = l where id = p_id returning id into nid;
  return jsonb_build_object('ok', nid is not null);
end $$;

-- 관리자: 목록 (83차 그대로 + 링크)
create or replace function public.hm_ad_admin_list(p_secret text)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
begin
  if not hm_secret_ok(p_secret) then return jsonb_build_object('error', 'denied'); end if;
  perform hm_ad_tidy();
  return jsonb_build_object(
    'admin', coalesce((select jsonb_agg(jsonb_build_object('id', id, 'kind', kind, 'body', body, 'color', color, 'sort', sort, 'on', status = 'admin', 'img', img, 'link', link) order by sort, id) from ads where status in ('admin', 'off')), '[]'::jsonb),
    'paid', coalesce((select jsonb_agg(jsonb_build_object('id', a.id, 'kind', a.kind, 'body', a.body, 'slot', a.slot, 'amount', a.amount, 'who', p.username, 'at', a.created_at, 'ends', a.ends_at, 'img', a.img, 'link', a.link) order by a.slot) from ads a left join players p on p.id = a.owner where a.status = 'live'), '[]'::jsonb));
end $$;

grant execute on function public.hm_ad_now() to anon, authenticated;
grant execute on function public.hm_ad_link_set(text, bigint, text) to anon, authenticated;
grant execute on function public.hm_ad_admin_link(text, bigint, text) to anon, authenticated;
grant execute on function public.hm_ad_admin_list(text) to anon, authenticated;
revoke execute on function public.hm_ad_link_clean(text) from anon, authenticated, public;
