-- 280차: 내 영혼 프로필 · 살펴보기 개편 — 사용자가 "DB 적용"이라고 할 때만 올린다.
--   1) 프로필에 정보 공개(pub) · 말풍선(bub)을 함께 적는다. 비공개면 남이 받는 프로필은 이름 · 영격만.
--   2) 판매가판을 세 칸(board · board2 · board3)으로. SNS · 링크와 함께 걸 수 있다 (예전: 셋 가운데 하나만).
-- 옛 클라이언트도 깨지지 않게: hm_stall_of 는 예전 'stall'(첫 칸)을 그대로 돌려주고 'stalls'(모든 칸)를 더한다.

-- 1) 프로필 ---------------------------------------------------------------
create or replace function public.hm_profile_set2(p_token text, p_profile jsonb, p_email text)
 returns boolean language plpgsql security definer set search_path to 'public' as $function$
declare pid uuid := hm_player_of(p_token); em text := nullif(trim(coalesce(p_email, '')), '');
  lk text := left(trim(coalesce(p_profile->>'link', '')), 200);
  th text := coalesce(p_profile->>'theme', 'gold'); fr text := coalesce(p_profile->>'frame', 'plain');
begin
  if pid is null then return false; end if;
  if em is not null and em !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then em := null; end if;
  if lk <> '' and lk !~* '^https?://[^\s<>"]+$' then lk := ''; end if;
  if th not in ('gold','rose','sky','ink','jade','violet') then th := 'gold'; end if;
  if fr not in ('plain','wing','thorn','cloud','chain') then fr := 'plain'; end if;
  update players set profile = jsonb_build_object(
      'intro', left(coalesce(p_profile->>'intro', ''), 140),
      'contact', left(coalesce(p_profile->>'contact', ''), 80),
      'title', left(coalesce(p_profile->>'title', ''), 20),
      'link', lk, 'theme', th, 'frame', fr,
      'pub', coalesce((p_profile->>'pub')::boolean, false),
      'bub', coalesce((p_profile->>'bub')::boolean, false)),
    email = case when em is distinct from email then em else email end,
    email_verified = case when em is distinct from email then false else email_verified end,
    updated_at = now() where id = pid;
  return true;
end $function$;

-- 남이 받는 프로필: 비공개면 소개 · 연락처 · 칭호 · 링크를 비운다 (색 · 무늬는 그대로 — 카드 꾸밈은 누구에게나 같게)
-- pub 칸이 없는 옛 프로필(280차 전에 저장)도 비공개로 본다 — 장비 · 소지품까지 보이는 공개는 스스로 켜야 한다 (사용자 결정 280차)
create or replace function public.hm_profile_get(p_username text)
 returns json language sql stable security definer set search_path to 'public' as $function$
  select json_build_object('username', username, 'name', name, 'rank', rank,
    'pub', coalesce((profile->>'pub')::boolean, false),
    'intro', case when coalesce((profile->>'pub')::boolean, false) then profile->>'intro' end,
    'contact', case when coalesce((profile->>'pub')::boolean, false) then profile->>'contact' end,
    'title', case when coalesce((profile->>'pub')::boolean, false) then profile->>'title' end,
    'link', case when coalesce((profile->>'pub')::boolean, false) then profile->>'link' end,
    'theme', profile->>'theme', 'frame', profile->>'frame')
  from players where username = lower(p_username);
$function$;

-- 내 프로필은 내가 전부 읽는다 (설정 화면) — hm_load 등 기존 경로는 profile 을 통째로 돌려준다

-- 2) 판매가판 세 칸 ---------------------------------------------------------
alter table public.hm_stalls drop constraint if exists hm_stalls_kind_check;
alter table public.hm_stalls add constraint hm_stalls_kind_check check (kind = any (array['board', 'board2', 'board3', 'merc']));

create or replace function public.hm_stall_put(p_token text, p_kind text, p_key text, p_cage text, p_qty integer, p_pb numeric, p_cur text, p_name text, p_seller text,
  p_zone text default null, p_x real default null, p_y real default null, p_merc text default null, p_mname text default null, p_safe integer default 0, p_hours integer default 72, p_mk text default null)
 returns jsonb language plpgsql security definer set search_path to 'public' as $function$
declare me uuid; cur text; s hm_stalls%rowtype;
begin
  me := case when coalesce(p_token, '') = '' then null else hm_player_of(p_token) end;
  if me is null then return jsonb_build_object('ok', false, 'error', 'login'); end if;
  if p_kind not in ('board', 'board2', 'board3', 'merc') then return jsonb_build_object('ok', false, 'error', 'bad'); end if;
  cur := case when p_cage = 'hell' then 'note' else 'cash' end;
  if p_key !~ '^[a-zA-Z0-9_\-:]{1,40}$' or p_cage not in ('real', 'hell') or p_qty is null or p_qty < 1 or p_qty > 999 or p_pb is null or p_pb < 1 or p_pb > 1e10 then return jsonb_build_object('ok', false, 'error', 'bad'); end if;
  if exists (select 1 from hm_stalls where player = me and kind = p_kind) then return jsonb_build_object('ok', false, 'error', 'have'); end if;
  if p_kind = 'merc' then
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
end $function$;

create or replace function public.hm_stall_of(p_username text)
 returns jsonb language plpgsql security definer set search_path to 'public' as $function$
declare x record; arr jsonb := '[]'::jsonb; s hm_stalls%rowtype;
begin
  for x in select st.id from hm_stalls st join players p on p.id = st.player
    where lower(p.username) = lower(coalesce(p_username, '')) and st.kind in ('board', 'board2', 'board3') order by st.kind loop
    if hm_stall_check(x.id) then select * into s from hm_stalls where id = x.id; if found then arr := arr || jsonb_build_array(hm_stall_row(s)); end if; end if;
  end loop;
  return jsonb_build_object('ok', true, 'stall', case when jsonb_array_length(arr) > 0 then arr->0 else null end, 'stalls', arr, 'slots', 3);
end $function$;

create or replace function public.hm_stall_board_on(p_token text)
 returns jsonb language plpgsql security definer set search_path to 'public' as $function$
declare me uuid;
begin
  me := case when coalesce(p_token, '') = '' then null else hm_player_of(p_token) end;
  if me is null then return jsonb_build_object('ok', false, 'error', 'login'); end if;
  return jsonb_build_object('ok', true, 'on', exists (select 1 from hm_stalls where player = me and kind in ('board', 'board2', 'board3')));
end $function$;
