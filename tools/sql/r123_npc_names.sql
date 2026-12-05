-- 123차: 게임 속 인물(NPC)의 이름은 가입 아이디 · 게임 이름으로 쓸 수 없다
-- 목록은 게임 빌드가 만든다 (apps/web/src/npcnames.ts). 관리자 페이지가 열릴 때 game_config('npcnames') = { v, names[] } 로 올린다.
-- 새 NPC가 추가되면 → 배포 → 관리자 페이지를 한 번 열면 서버 목록도 바뀐다.
-- 비교는 npcnames.ts normName() 과 같은 꼴: NFKC · 소문자 · 띄어쓰기/밑줄/점/가운뎃점/따옴표/하이픈 없앰 · 영어 앞 'the' 없앰

-- 1) 설정 칸에 'npcnames' 허용
create or replace function public.hm_config_set(p_secret text, p_key text, p_data jsonb)
 returns jsonb language plpgsql security definer set search_path to 'public' as $function$
begin
  if not hm_secret_ok(p_secret) then return jsonb_build_object('error', 'denied'); end if;
  if p_key not in ('drops', 'bank', 'legal', 'ads', 'hunger', 'npcnames') then return jsonb_build_object('error', 'bad'); end if;
  if length(p_data::text) > 200000 then return jsonb_build_object('error', 'big'); end if;
  insert into game_config(key, data, updated_at) values (p_key, p_data, now())
    on conflict (key) do update set data = excluded.data, updated_at = now();
  return jsonb_build_object('ok', true);
end $function$;

-- 2) 이 이름이 NPC 이름인가
create or replace function public.hm_npc_name(p text)
 returns boolean language sql stable security definer set search_path to 'public' as $function$
  select exists (
    select 1 from game_config c, jsonb_array_elements_text(coalesce(c.data->'names', '[]'::jsonb)) n
    where c.key = 'npcnames'
      and n = regexp_replace(regexp_replace(lower(normalize(coalesce(p, ''), NFKC)), '[[:space:]_.·''’-]', '', 'g'), '^the([a-z])', '\1')
  );
$function$;
revoke execute on function public.hm_npc_name(text) from public, anon, authenticated;

-- 3) 가입: NPC 이름 아이디 막기 (이미 있는 계정은 그대로 둔다)
create or replace function public.hm_register(p_username text, p_password text, p_save jsonb default null::jsonb)
 returns json language plpgsql security definer set search_path to 'public', 'extensions' as $function$
declare u text := lower(trim(p_username)); pid uuid;
begin
  if u !~ '^[a-z0-9_]{4,16}$' then return json_build_object('error', 'bad_id'); end if;
  if hm_npc_name(u) then return json_build_object('error', 'reserved'); end if;
  if length(coalesce(p_password, '')) < 6 or length(p_password) > 72 then return json_build_object('error', 'bad_pw'); end if;
  if exists (select 1 from players where username = u) then return json_build_object('error', 'taken'); end if;
  if p_save is not null and pg_column_size(p_save) > 200000 then p_save := null; end if;
  insert into players(username, pass_hash, save) values (u, extensions.crypt(p_password, extensions.gen_salt('bf', 10)), p_save) returning id into pid;
  return json_build_object('token', hm_new_session(pid), 'username', u);
end $function$;

-- 4) 게임 이름: NPC 이름 막기 (지금 쓰는 이름을 그대로 다시 저장하는 것은 막지 않는다)
create or replace function public.hm_name_set(p_token text, p_name text)
 returns json language plpgsql security definer set search_path to 'public' as $function$
declare pid uuid := hm_player_of(p_token); nm text := trim(coalesce(p_name, '')); p players; low text;
begin
  if pid is null then return json_build_object('error', 'session'); end if;
  if char_length(nm) < 2 or char_length(nm) > 12 or nm !~ '^[0-9A-Za-z_가-힣ก-๛]+$' then return json_build_object('error', 'bad'); end if;
  low := lower(nm);
  if low ~ '(admin|운영|관리자|gm$|^gm|미스황|황혼|황색날개|파샤르|베스크|대식자|미납귀|heaven|anthropic|claude)' then return json_build_object('error', 'reserved'); end if;
  select * into p from players where id = pid;
  if p.name is not null and lower(p.name) = low then return json_build_object('name', p.name); end if;
  if hm_npc_name(nm) then return json_build_object('error', 'reserved'); end if;
  if p.name is not null and p.name_at > now() - interval '7 days' then
    return json_build_object('error', 'wait', 'days', ceil(extract(epoch from (p.name_at + interval '7 days' - now())) / 86400));
  end if;
  if exists (select 1 from players where lower(name) = low and id <> pid) or exists (select 1 from players where username = low and id <> pid) then
    return json_build_object('error', 'taken');
  end if;
  update players set name = nm, name_at = now(), updated_at = now() where id = pid;
  return json_build_object('name', nm);
exception when unique_violation then
  return json_build_object('error', 'taken');
end $function$;
