-- 222차 후속: 길드 대화를 서버가 잠근다 (길드원만 쓰고 읽는다) · 길드장의 초대 (아이디나 이름) · 무작위 길드 찾기
-- 표는 RLS를 켜고 정책 없이 — 모든 읽기 · 쓰기는 hm_* 함수(security definer)로만

create table if not exists public.guild_chat (
  id bigserial primary key,
  guild_id bigint not null references public.guilds(id) on delete cascade,
  player_id uuid not null references public.players(id) on delete cascade,
  name text not null,
  body text not null,
  created_at timestamptz not null default now()
);
create index if not exists guild_chat_guild_id_idx on public.guild_chat(guild_id, id);
create index if not exists guild_chat_player_idx on public.guild_chat(player_id, created_at);
alter table public.guild_chat enable row level security;

create table if not exists public.guild_invites (
  guild_id bigint not null references public.guilds(id) on delete cascade,
  player_id uuid not null references public.players(id) on delete cascade,
  by_player uuid references public.players(id) on delete set null,
  created_at timestamptz not null default now(),
  primary key (guild_id, player_id)
);
create index if not exists guild_invites_player_idx on public.guild_invites(player_id);
alter table public.guild_invites enable row level security;

-- 실시간 '새 말이 있다' 알림 방의 열쇠 — 길드원에게만 hm_guild_mine으로 (알림엔 말이 담기지 않는다)
alter table public.guilds add column if not exists chan text not null default md5(random()::text || clock_timestamp()::text);

-- 길드 대화 쓰기: 길드원만 · 1초에 하나 · 20초에 여섯 · 길드마다 최근 200마디만 남긴다
create or replace function public.hm_guild_say(p_token text, p_text text)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare me uuid; gid bigint; nm text; t text; n int; lastat timestamptz; nid bigint; cut bigint;
begin
  me := case when coalesce(p_token, '') = '' then null else hm_player_of(p_token) end;
  if me is null then return jsonb_build_object('ok', false, 'error', 'login'); end if;
  select guild_id into gid from guild_members where player_id = me;
  if gid is null then return jsonb_build_object('ok', false, 'error', 'nope'); end if;
  t := left(btrim(regexp_replace(regexp_replace(coalesce(p_text, ''), '[[:cntrl:]]', '', 'g'), '\s+', ' ', 'g')), 120);
  if t = '' then return jsonb_build_object('ok', false, 'error', 'bad'); end if;
  select count(*), max(created_at) into n, lastat from guild_chat where player_id = me and created_at > now() - interval '20 seconds';
  if n >= 6 or (lastat is not null and lastat > now() - interval '900 milliseconds') then return jsonb_build_object('ok', false, 'error', 'slow'); end if;
  select coalesce(nullif(name, ''), username) into nm from players where id = me;
  insert into guild_chat(guild_id, player_id, name, body) values (gid, me, nm, t) returning id into nid;
  select id into cut from guild_chat where guild_id = gid order by id desc offset 200 limit 1;
  if cut is not null then delete from guild_chat where guild_id = gid and id <= cut; end if;
  return jsonb_build_object('ok', true, 'id', nid, 'at', floor(extract(epoch from now()) * 1000));
end $$;

-- 길드 대화 읽기: 길드원만 · p_after 다음 것 (최근 60)
create or replace function public.hm_guild_chat(p_token text, p_after bigint)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare me uuid; gid bigint;
begin
  me := case when coalesce(p_token, '') = '' then null else hm_player_of(p_token) end;
  if me is null then return jsonb_build_object('ok', false, 'error', 'login'); end if;
  select guild_id into gid from guild_members where player_id = me;
  if gid is null then return jsonb_build_object('ok', false, 'error', 'nope'); end if;
  return jsonb_build_object('ok', true, 'list', coalesce((
    select jsonb_agg(x order by (x->>'id')::bigint) from (
      select jsonb_build_object('id', c.id, 'u', p.username, 'n', c.name, 't', c.body, 'at', floor(extract(epoch from c.created_at) * 1000)) as x
      from guild_chat c join players p on p.id = c.player_id
      where c.guild_id = gid and c.id > coalesce(p_after, 0)
      order by c.id desc limit 60) s), '[]'::jsonb));
end $$;

-- 초대: 길드장만 · 아이디(대소문자 무시) 또는 이름(하나만 맞을 때) · 7일 뒤 사라진다 · 한 길드에 열둘까지
create or replace function public.hm_guild_invite(p_token text, p_who text)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare me uuid; gid bigint; myrole text; w text; you uuid; n int; nm text;
begin
  me := case when coalesce(p_token, '') = '' then null else hm_player_of(p_token) end;
  if me is null then return jsonb_build_object('ok', false, 'error', 'login'); end if;
  select guild_id, role into gid, myrole from guild_members where player_id = me;
  if gid is null or myrole is distinct from 'leader' then return jsonb_build_object('ok', false, 'error', 'leader'); end if;
  w := btrim(coalesce(p_who, ''));
  if w = '' then return jsonb_build_object('ok', false, 'error', 'nouser'); end if;
  select id into you from players where lower(username) = lower(w);
  if you is null then
    select count(*) into n from players where name = w;
    if n > 1 then return jsonb_build_object('ok', false, 'error', 'ambig'); end if;
    select id into you from players where name = w;
  end if;
  if you is null then return jsonb_build_object('ok', false, 'error', 'nouser'); end if;
  if you = me then return jsonb_build_object('ok', false, 'error', 'self'); end if;
  if exists (select 1 from guild_members where player_id = you) then return jsonb_build_object('ok', false, 'error', 'already'); end if;
  select count(*) into n from guild_members where guild_id = gid;
  if n >= 12 then return jsonb_build_object('ok', false, 'error', 'full'); end if;
  delete from guild_invites where guild_id = gid and created_at < now() - interval '7 days';
  select count(*) into n from guild_invites where guild_id = gid and player_id <> you;
  if n >= 12 then return jsonb_build_object('ok', false, 'error', 'many'); end if;
  insert into guild_invites(guild_id, player_id, by_player) values (gid, you, me)
    on conflict (guild_id, player_id) do update set created_at = now(), by_player = excluded.by_player;
  select coalesce(nullif(name, ''), username) into nm from players where id = you;
  return jsonb_build_object('ok', true, 'name', nm);
end $$;

-- 보낸 초대 거두기 (길드장)
create or replace function public.hm_guild_invite_cancel(p_token text, p_username text)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare me uuid; gid bigint; myrole text; you uuid;
begin
  me := case when coalesce(p_token, '') = '' then null else hm_player_of(p_token) end;
  if me is null then return jsonb_build_object('ok', false, 'error', 'login'); end if;
  select guild_id, role into gid, myrole from guild_members where player_id = me;
  if gid is null or myrole is distinct from 'leader' then return jsonb_build_object('ok', false, 'error', 'leader'); end if;
  select id into you from players where lower(username) = lower(btrim(coalesce(p_username, '')));
  delete from guild_invites where guild_id = gid and player_id = you;
  return jsonb_build_object('ok', true);
end $$;

-- 받은 초대에 답하기: 들어간다(자리가 있으면 바로 길드원) · 사양한다
create or replace function public.hm_guild_invite_answer(p_token text, p_guild bigint, p_yes boolean)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare me uuid; n int;
begin
  me := case when coalesce(p_token, '') = '' then null else hm_player_of(p_token) end;
  if me is null then return jsonb_build_object('ok', false, 'error', 'login'); end if;
  if not exists (select 1 from guild_invites where guild_id = p_guild and player_id = me and created_at > now() - interval '7 days') then
    return jsonb_build_object('ok', false, 'error', 'nope');
  end if;
  if not coalesce(p_yes, false) then
    delete from guild_invites where guild_id = p_guild and player_id = me;
    return jsonb_build_object('ok', true);
  end if;
  if exists (select 1 from guild_members where player_id = me) then
    delete from guild_invites where player_id = me;
    return jsonb_build_object('ok', false, 'error', 'already');
  end if;
  select count(*) into n from guild_members where guild_id = p_guild;
  if n >= 12 then return jsonb_build_object('ok', false, 'error', 'full'); end if;
  insert into guild_members(player_id, guild_id, role) values (me, p_guild, 'member');
  delete from guild_invites where player_id = me;
  delete from guild_requests where player_id = me;
  return jsonb_build_object('ok', true);
end $$;

-- 무작위 찾기: 자리가 남은 길드 여덟
create or replace function public.hm_guild_random()
returns jsonb language sql security definer set search_path to 'public' as $$
  select coalesce(jsonb_agg(x), '[]'::jsonb) from (
    select jsonb_build_object('id', g.id, 'name', g.name, 'emblem', g.emblem, 'members', t.n, 'power', 0,
      'leader', (select coalesce(nullif(p.name, ''), p.username) from players p where p.id = g.leader)) as x
    from guilds g join lateral (select count(*)::int as n from guild_members m where m.guild_id = g.id) t on true
    where t.n < 12
    order by random() limit 8) s
$$;

-- 내 길드: 받은 초대(길드가 없을 때) · 알림 방 열쇠 · 마지막 대화 번호 · 보낸 초대(길드장)
create or replace function public.hm_guild_mine(p_token text)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare me uuid; gid bigint; myrole text;
begin
  me := case when coalesce(p_token, '') = '' then null else hm_player_of(p_token) end;
  if me is null then return jsonb_build_object('error', 'login'); end if;
  select guild_id, role into gid, myrole from guild_members where player_id = me;
  if gid is null then
    return jsonb_build_object('guild', null,
      'applied', coalesce((select jsonb_agg(guild_id) from guild_requests where player_id = me), '[]'::jsonb),
      'invites', coalesce((select jsonb_agg(jsonb_build_object('id', g.id, 'name', g.name, 'emblem', g.emblem,
          'members', (select count(*) from guild_members m where m.guild_id = g.id),
          'by', (select coalesce(nullif(p.name, ''), p.username) from players p where p.id = i.by_player)) order by i.created_at desc)
        from guild_invites i join guilds g on g.id = i.guild_id where i.player_id = me and i.created_at > now() - interval '7 days'), '[]'::jsonb));
  end if;
  return jsonb_build_object(
    'guild', (select jsonb_build_object('id', g.id, 'name', g.name, 'emblem', g.emblem, 'notice', g.notice, 'at', g.created_at) from guilds g where g.id = gid),
    'role', myrole,
    'chan', (select chan from guilds where id = gid),
    'lastchat', coalesce((select max(id) from guild_chat where guild_id = gid), 0),
    'now', floor(extract(epoch from now()) * 1000),
    'members', coalesce((select jsonb_agg(jsonb_build_object('username', p.username, 'name', coalesce(nullif(p.name, ''), p.username), 'rank', coalesce(p.rank, 1), 'role', m.role, 'me', p.id = me,
        'seen', case when coalesce(p.seen_at, p.updated_at) is null then null else floor(extract(epoch from coalesce(p.seen_at, p.updated_at)) * 1000) end, 'where', coalesce(p.seen_where, ''))
      order by case m.role when 'leader' then 0 when 'officer' then 1 else 2 end, p.rank desc nulls last)
      from guild_members m join players p on p.id = m.player_id where m.guild_id = gid), '[]'::jsonb),
    'requests', case when myrole in ('leader', 'officer') then coalesce((select jsonb_agg(jsonb_build_object('username', p.username, 'name', coalesce(nullif(p.name, ''), p.username), 'rank', coalesce(p.rank, 1)) order by r.created_at)
      from guild_requests r join players p on p.id = r.player_id where r.guild_id = gid), '[]'::jsonb) else '[]'::jsonb end,
    'invited', case when myrole = 'leader' then coalesce((select jsonb_agg(jsonb_build_object('username', p.username, 'name', coalesce(nullif(p.name, ''), p.username), 'at', floor(extract(epoch from i.created_at) * 1000)) order by i.created_at desc)
      from guild_invites i join players p on p.id = i.player_id where i.guild_id = gid and i.created_at > now() - interval '7 days'), '[]'::jsonb) else '[]'::jsonb end);
end $$;

revoke all on function public.hm_guild_say(text, text) from public;
revoke all on function public.hm_guild_chat(text, bigint) from public;
revoke all on function public.hm_guild_invite(text, text) from public;
revoke all on function public.hm_guild_invite_cancel(text, text) from public;
revoke all on function public.hm_guild_invite_answer(text, bigint, boolean) from public;
revoke all on function public.hm_guild_random() from public;
grant execute on function public.hm_guild_say(text, text) to anon, authenticated;
grant execute on function public.hm_guild_chat(text, bigint) to anon, authenticated;
grant execute on function public.hm_guild_invite(text, text) to anon, authenticated;
grant execute on function public.hm_guild_invite_cancel(text, text) to anon, authenticated;
grant execute on function public.hm_guild_invite_answer(text, bigint, boolean) to anon, authenticated;
grant execute on function public.hm_guild_random() to anon, authenticated;
