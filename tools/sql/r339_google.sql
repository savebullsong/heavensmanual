-- 339차 구글로 로그인 (웹의 /api/google 이 구글의 확인표를 검증한 뒤에만 부른다 — MAILER_SECRET 없이는 아무것도 하지 않는다)
--   · 계정은 구글의 고유번호(sub)로 찾는다. 이메일은 바뀔 수 있어 열쇠로 쓰지 않는다
--   · 이름 · 사진은 저장하지 않는다
--   · p_auth = 구글이 그 이메일의 주인을 책임지고 확인해 준 경우 (gmail.com · 구글 워크스페이스)
alter table public.players add column if not exists google_sub text;
alter table public.players add column if not exists google_email text;
alter table public.players add column if not exists has_pw boolean not null default true;
create unique index if not exists players_google_sub_key on public.players (google_sub) where google_sub is not null;

-- 계정 하나를 모두 지운다 (비밀번호로 탈퇴 · 구글로 탈퇴가 함께 쓴다). 밖에서는 부를 수 없다
create or replace function public.hm_player_wipe(p_id uuid) returns void
language plpgsql security definer set search_path to 'public', 'extensions' as $function$
declare p players; g record; heir uuid;
begin
  select * into p from players where id = p_id;
  if p.id is null then return; end if;
  for g in select id from guilds where leader = p.id loop
    select m.player_id into heir from guild_members m join players q on q.id = m.player_id
      where m.guild_id = g.id and m.player_id <> p.id
      order by case m.role when 'officer' then 0 else 1 end, q.rank desc nulls last, m.joined_at limit 1;
    if heir is null then delete from guilds where id = g.id;
    else
      update guild_members set role = 'leader' where player_id = heir;
      update guilds set leader = heir where id = g.id;
    end if;
    heir := null;
  end loop;
  delete from letters where player = p.id;
  delete from graffiti where player = p.id;
  delete from ads where owner = p.id;
  delete from drops where owner = p.username;
  delete from eco_days where who = p.username;
  delete from login_attempts where username = p.username;
  delete from players where id = p.id;
end $function$;
revoke all on function public.hm_player_wipe(uuid) from public;
do $$ begin
  if exists (select 1 from pg_roles where rolname = 'anon') then revoke all on function public.hm_player_wipe(uuid) from anon, authenticated; end if;
end $$;

create or replace function public.hm_account_delete(p_username text, p_password text) returns json
language plpgsql security definer set search_path to 'public', 'extensions' as $function$
declare u text := lower(trim(coalesce(p_username, ''))); p players;
begin
  if u = '' or coalesce(p_password, '') = '' then return json_build_object('error', 'bad'); end if;
  if (select count(*) from login_attempts where username = u and at > now() - interval '10 minutes') >= 10 then
    return json_build_object('error', 'wait');
  end if;
  select * into p from players where username = u;
  if p.id is null or p.pass_hash <> extensions.crypt(p_password, p.pass_hash) then
    insert into login_attempts(username) values (u);
    return json_build_object('error', 'bad');
  end if;
  perform hm_player_wipe(p.id);
  return json_build_object('ok', true);
end $function$;

-- 구글로 들어온다: 이어진 계정이 있으면 로그인 · 없으면 처음 (같은 이메일로 인증한 계정이 있으면 그 아이디들을 알려 준다)
create or replace function public.hm_google_login(p_secret text, p_sub text, p_email text, p_auth boolean) returns json
language plpgsql security definer set search_path to 'public', 'extensions' as $function$
declare p players; em text := lower(trim(coalesce(p_email, ''))); same json;
begin
  if not hm_secret_ok(p_secret) then return json_build_object('error', 'denied'); end if;
  if coalesce(p_sub, '') !~ '^[0-9]{5,64}$' then return json_build_object('error', 'bad'); end if;
  select * into p from players where google_sub = p_sub;
  if p.id is not null then
    if em <> '' and p.google_email is distinct from em then update players set google_email = em where id = p.id; end if;
    return json_build_object('token', hm_new_session(p.id), 'username', p.username, 'save', p.save);
  end if;
  if p_auth and em <> '' then
    select json_agg(username order by updated_at desc) into same from (select username, updated_at from players where email = em and email_verified and google_sub is null order by updated_at desc limit 5) q;
  end if;
  return json_build_object('fresh', true, 'same', coalesce(same, '[]'::json));
end $function$;

-- 처음 온 사람: 게임 아이디만 정하면 계정이 생긴다 (비밀번호는 없다 — 나중에 '내 영혼'에서 정할 수 있다)
create or replace function public.hm_google_join(p_secret text, p_sub text, p_email text, p_auth boolean, p_username text, p_save jsonb) returns json
language plpgsql security definer set search_path to 'public', 'extensions' as $function$
declare u text := lower(trim(coalesce(p_username, ''))); em text := nullif(lower(trim(coalesce(p_email, ''))), ''); pid uuid;
begin
  if not hm_secret_ok(p_secret) then return json_build_object('error', 'denied'); end if;
  if coalesce(p_sub, '') !~ '^[0-9]{5,64}$' then return json_build_object('error', 'bad'); end if;
  if u !~ '^[a-z0-9_]{4,16}$' then return json_build_object('error', 'bad_id'); end if;
  if hm_npc_name(u) then return json_build_object('error', 'reserved'); end if;
  if exists (select 1 from players where google_sub = p_sub) then return json_build_object('error', 'linked'); end if;
  if exists (select 1 from players where username = u) then return json_build_object('error', 'taken'); end if;
  if p_save is not null and pg_column_size(p_save) > 200000 then p_save := null; end if;
  begin
    insert into players(username, pass_hash, has_pw, save, email, email_verified, google_sub, google_email)
      values (u, extensions.crypt(encode(extensions.gen_random_bytes(32), 'hex'), extensions.gen_salt('bf', 10)), false, p_save, em, coalesce(p_auth, false) and em is not null, p_sub, em) returning id into pid;
  exception when unique_violation then return json_build_object('error', 'taken');
  end;
  return json_build_object('token', hm_new_session(pid), 'username', u);
end $function$;

-- 같은 이메일로 인증한 옛 계정에 잇고 들어온다 (양쪽 모두 그 이메일의 주인임이 확인된 때만)
create or replace function public.hm_google_claim(p_secret text, p_sub text, p_email text, p_auth boolean, p_username text) returns json
language plpgsql security definer set search_path to 'public', 'extensions' as $function$
declare p players; em text := lower(trim(coalesce(p_email, '')));
begin
  if not hm_secret_ok(p_secret) then return json_build_object('error', 'denied'); end if;
  if coalesce(p_sub, '') !~ '^[0-9]{5,64}$' or not coalesce(p_auth, false) or em = '' then return json_build_object('error', 'bad'); end if;
  if exists (select 1 from players where google_sub = p_sub) then return json_build_object('error', 'linked'); end if;
  select * into p from players where username = lower(trim(coalesce(p_username, ''))) and email = em and email_verified and google_sub is null for update;
  if p.id is null then return json_build_object('error', 'bad'); end if;
  update players set google_sub = p_sub, google_email = em where id = p.id;
  return json_build_object('token', hm_new_session(p.id), 'username', p.username, 'save', p.save);
end $function$;

-- 이미 들어와 있는 계정에 구글을 잇는다 ('내 영혼')
create or replace function public.hm_google_link(p_secret text, p_sub text, p_email text, p_auth boolean, p_token text) returns json
language plpgsql security definer set search_path to 'public', 'extensions' as $function$
declare pid uuid; p players; em text := nullif(lower(trim(coalesce(p_email, ''))), '');
begin
  if not hm_secret_ok(p_secret) then return json_build_object('error', 'denied'); end if;
  if coalesce(p_sub, '') !~ '^[0-9]{5,64}$' then return json_build_object('error', 'bad'); end if;
  pid := hm_player_of(p_token);
  if pid is null then return json_build_object('error', 'session'); end if;
  if exists (select 1 from players where google_sub = p_sub and id <> pid) then return json_build_object('error', 'used'); end if;
  select * into p from players where id = pid for update;
  if p.google_sub is not null and p.google_sub <> p_sub then return json_build_object('error', 'has'); end if;
  begin
    update players set google_sub = p_sub, google_email = em,
      email = coalesce(email, em), email_verified = email_verified or (coalesce(p_auth, false) and em is not null and coalesce(email, em) = em)
      where id = pid;
  exception when unique_violation then return json_build_object('error', 'used');
  end;
  return json_build_object('ok', true, 'google', em);
end $function$;

-- 구글을 끊는다 (비밀번호가 있는 계정만 — 들어올 길이 없어지지 않게)
create or replace function public.hm_google_unlink(p_token text) returns json
language plpgsql security definer set search_path to 'public' as $function$
declare pid uuid := hm_player_of(p_token); ok boolean;
begin
  if pid is null then return json_build_object('error', 'session'); end if;
  select has_pw into ok from players where id = pid;
  if not ok then return json_build_object('error', 'need_pw'); end if;
  update players set google_sub = null, google_email = null where id = pid;
  return json_build_object('ok', true);
end $function$;

-- 구글로 한 번 더 확인하고 탈퇴한다
create or replace function public.hm_google_leave(p_secret text, p_sub text, p_check boolean) returns json
language plpgsql security definer set search_path to 'public', 'extensions' as $function$
declare p players;
begin
  if not hm_secret_ok(p_secret) then return json_build_object('error', 'denied'); end if;
  if coalesce(p_sub, '') !~ '^[0-9]{5,64}$' then return json_build_object('error', 'bad'); end if;
  select * into p from players where google_sub = p_sub;
  if p.id is null then return json_build_object('error', 'none'); end if;
  if coalesce(p_check, true) then return json_build_object('ok', true, 'username', p.username, 'check', true); end if; -- 지우기 전에 어느 계정인지 먼저 보여 준다
  perform hm_player_wipe(p.id);
  return json_build_object('ok', true, 'username', p.username);
end $function$;

-- 비밀번호가 없던 계정(구글로 가입)은 예전 비밀번호 없이 처음 한 번 정한다
create or replace function public.hm_password_set(p_token text, p_old text, p_new text) returns json
language plpgsql security definer set search_path to 'public', 'extensions' as $function$
declare pid uuid := hm_player_of(p_token); h text; had boolean;
begin
  if pid is null then return json_build_object('error', 'session'); end if;
  if length(coalesce(p_new, '')) < 6 or length(p_new) > 72 then return json_build_object('error', 'bad_pw'); end if;
  select pass_hash, has_pw into h, had from players where id = pid;
  if had and (h is null or extensions.crypt(coalesce(p_old, ''), h) <> h) then perform pg_sleep(0.6); return json_build_object('error', 'wrong'); end if;
  update players set pass_hash = extensions.crypt(p_new, extensions.gen_salt('bf', 10)), has_pw = true, updated_at = now() where id = pid;
  delete from sessions where player_id = pid and token <> p_token;
  return json_build_object('ok', true);
end $function$;

create or replace function public.hm_reset_finish(p_secret text, p_code text, p_password text) returns json
language plpgsql security definer set search_path to 'public', 'extensions' as $function$
declare t email_tokens;
begin
  if not hm_secret_ok(p_secret) then return json_build_object('error', 'denied'); end if;
  if length(coalesce(p_password, '')) < 6 or length(p_password) > 72 then return json_build_object('error', 'bad_pw'); end if;
  select * into t from email_tokens where code_hash = encode(extensions.digest(coalesce(p_code, ''), 'sha256'), 'hex') and kind = 'reset';
  if t.code_hash is null or t.used then return json_build_object('error', 'bad'); end if;
  if t.expires_at < now() then return json_build_object('error', 'expired'); end if;
  update email_tokens set used = true where code_hash = t.code_hash;
  update players set pass_hash = extensions.crypt(p_password, extensions.gen_salt('bf', 10)), has_pw = true, updated_at = now() where id = t.player_id;
  delete from sessions where player_id = t.player_id;
  return json_build_object('ok', true, 'username', (select username from players where id = t.player_id));
end $function$;

create or replace function public.hm_load(p_token text) returns json
language plpgsql stable security definer set search_path to 'public' as $function$
declare pid uuid := hm_player_of(p_token); p players;
begin
  if pid is null then return json_build_object('error', 'session'); end if;
  select * into p from players where id = pid;
  return json_build_object('username', p.username, 'name', p.name, 'save', p.save, 'profile', p.profile, 'email', p.email, 'email_verified', p.email_verified, 'admin', p.admin,
    'google', case when p.google_sub is null then null else coalesce(p.google_email, '') end, 'has_pw', p.has_pw);
end $function$;
