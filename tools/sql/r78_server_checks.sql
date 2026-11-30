-- 78차 서버 검증 (Supabase · 12/1 사용자 승인 뒤 운영 DB에 적용 — 마이그레이션 r78_server_checks)
-- 1) 접속 기록: players.seen_at · seen_where, hm_seen(토큰, 어디) — 게임이 켜져 있는 동안 1분마다
-- 2) 길드 생성비(50,000노전) · 문장비(10,000노전): 서버 저장본(players.save → hell.notes)에서 잠가 놓고 뺀다. 모자라면 'money'
-- 3) 거래: 내놓는 돈 · 물건이 서버 저장본에 있는지 맞춰 보고 trade_log에 남긴다 (1분에 12번까지)
alter table public.players add column if not exists seen_at timestamptz;
alter table public.players add column if not exists seen_where text;

create or replace function public.hm_seen(p_token text, p_where text)
returns boolean language plpgsql security definer set search_path to 'public' as $$
declare pid uuid := hm_player_of(p_token);
begin
  if pid is null then return false; end if;
  update players set seen_at = now(), seen_where = left(coalesce(p_where, ''), 40) where id = pid;
  return true;
end $$;

create or replace function public.hm_pay_notes(p_player uuid, p_cost numeric)
returns numeric language plpgsql security definer set search_path to 'public' as $$
declare sv jsonb; n numeric;
begin
  select save into sv from players where id = p_player for update;
  n := coalesce((sv #>> '{hell,notes}')::numeric, 0);
  if sv is null or n < p_cost then return null; end if;
  update players set save = jsonb_set(sv, '{hell,notes}', to_jsonb(n - p_cost)), updated_at = now() where id = p_player;
  return n - p_cost;
end $$;

create or replace function public.hm_guild_create(p_token text, p_name text, p_emblem jsonb)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare me uuid; nm text; gid bigint; left_n numeric;
begin
  me := case when coalesce(p_token, '') = '' then null else hm_player_of(p_token) end;
  if me is null then return jsonb_build_object('ok', false, 'error', 'login'); end if;
  nm := btrim(coalesce(p_name, ''));
  if char_length(nm) < 2 or char_length(nm) > 16 or nm ~ '[[:cntrl:]<>]' then return jsonb_build_object('ok', false, 'error', 'name'); end if;
  if not hm_guild_emblem_ok(p_emblem) then return jsonb_build_object('ok', false, 'error', 'bad'); end if;
  if exists (select 1 from guild_members where player_id = me) then return jsonb_build_object('ok', false, 'error', 'already'); end if;
  if exists (select 1 from guilds where lower(name) = lower(nm)) then return jsonb_build_object('ok', false, 'error', 'taken'); end if;
  left_n := hm_pay_notes(me, 50000);
  if left_n is null then return jsonb_build_object('ok', false, 'error', 'money'); end if;
  insert into guilds(name, emblem, leader) values (nm, p_emblem, me) returning id into gid;
  insert into guild_members(player_id, guild_id, role) values (me, gid, 'leader');
  delete from guild_requests where player_id = me;
  return jsonb_build_object('ok', true, 'id', gid, 'notes', left_n);
end $$;

create or replace function public.hm_guild_emblem(p_token text, p_emblem jsonb)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare me uuid; gid bigint; left_n numeric;
begin
  me := case when coalesce(p_token, '') = '' then null else hm_player_of(p_token) end;
  if me is null then return jsonb_build_object('ok', false, 'error', 'login'); end if;
  if not hm_guild_emblem_ok(p_emblem) then return jsonb_build_object('ok', false, 'error', 'bad'); end if;
  select guild_id into gid from guild_members where player_id = me and role = 'leader';
  if gid is null then return jsonb_build_object('ok', false, 'error', 'leader'); end if;
  left_n := hm_pay_notes(me, 10000);
  if left_n is null then return jsonb_build_object('ok', false, 'error', 'money'); end if;
  update guilds set emblem = p_emblem where id = gid;
  return jsonb_build_object('ok', true, 'notes', left_n);
end $$;

create or replace function public.hm_guild_mine(p_token text)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare me uuid; gid bigint; myrole text;
begin
  me := case when coalesce(p_token, '') = '' then null else hm_player_of(p_token) end;
  if me is null then return jsonb_build_object('error', 'login'); end if;
  select guild_id, role into gid, myrole from guild_members where player_id = me;
  if gid is null then
    return jsonb_build_object('guild', null, 'applied', coalesce((select jsonb_agg(guild_id) from guild_requests where player_id = me), '[]'::jsonb));
  end if;
  return jsonb_build_object(
    'guild', (select jsonb_build_object('id', g.id, 'name', g.name, 'emblem', g.emblem, 'notice', g.notice, 'at', g.created_at) from guilds g where g.id = gid),
    'role', myrole,
    'now', floor(extract(epoch from now()) * 1000),
    'members', coalesce((select jsonb_agg(jsonb_build_object('username', p.username, 'name', coalesce(nullif(p.name, ''), p.username), 'rank', coalesce(p.rank, 1), 'role', m.role, 'me', p.id = me,
        'seen', case when coalesce(p.seen_at, p.updated_at) is null then null else floor(extract(epoch from coalesce(p.seen_at, p.updated_at)) * 1000) end, 'where', coalesce(p.seen_where, ''))
      order by case m.role when 'leader' then 0 when 'officer' then 1 else 2 end, p.rank desc nulls last)
      from guild_members m join players p on p.id = m.player_id where m.guild_id = gid), '[]'::jsonb),
    'requests', case when myrole in ('leader', 'officer') then coalesce((select jsonb_agg(jsonb_build_object('username', p.username, 'name', coalesce(nullif(p.name, ''), p.username), 'rank', coalesce(p.rank, 1)) order by r.created_at)
      from guild_requests r join players p on p.id = r.player_id where r.guild_id = gid), '[]'::jsonb) else '[]'::jsonb end);
end $$;

create table if not exists public.trade_log (
  id bigserial primary key,
  at timestamptz not null default now(),
  player_id uuid not null references public.players(id) on delete cascade,
  peer text not null,
  sig text not null,
  give jsonb not null,
  ok boolean not null,
  reason text
);
alter table public.trade_log enable row level security;
create index if not exists trade_log_player_at on public.trade_log(player_id, at desc);

create or replace function public.hm_trade_check(p_token text, p_peer text, p_sig text, p_give jsonb)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare pid uuid := hm_player_of(p_token); sv jsonb; money numeric; have numeric; it jsonb; recent int; why text := null;
begin
  if pid is null then return jsonb_build_object('ok', true, 'guest', true); end if;
  select count(*) into recent from trade_log where player_id = pid and at > now() - interval '1 minute';
  if recent >= 12 then return jsonb_build_object('ok', false, 'error', 'busy'); end if;
  select save into sv from players where id = pid;
  money := coalesce((p_give ->> 'money')::numeric, 0);
  if money < 0 then why := 'bad'; end if;
  if why is null and money > 0 then
    have := case when coalesce(sv ->> 'realm', '') = 'hell' then coalesce((sv #>> '{hell,notes}')::numeric, 0) else coalesce((sv ->> 'wallet')::numeric, 0) end;
    if have < money then why := 'money'; end if;
  end if;
  if why is null then
    for it in select * from jsonb_array_elements(coalesce(p_give -> 'items', '[]'::jsonb)) loop
      if coalesce((it ->> 'n')::int, 0) <= 0 or coalesce((sv -> 'bag' ->> (it ->> 'key'))::numeric, 0) < (it ->> 'n')::int then why := 'item'; exit; end if;
    end loop;
  end if;
  insert into trade_log(player_id, peer, sig, give, ok, reason) values (pid, left(coalesce(p_peer, ''), 40), left(coalesce(p_sig, ''), 200), p_give, why is null, why);
  return case when why is null then jsonb_build_object('ok', true) else jsonb_build_object('ok', false, 'error', why) end;
end $$;

grant execute on function public.hm_seen(text, text) to anon, authenticated;
grant execute on function public.hm_trade_check(text, text, text, jsonb) to anon, authenticated;
revoke execute on function public.hm_pay_notes(uuid, numeric) from anon, authenticated, public;
