-- 100차: 지전송금 — 현실의 성소(교회 '안식의 기도' · 법당 '배웅의 등불' · 모스크 '자비의 기도')와 천국 천상은행 '지옥송금'에서
--   지옥에 있는 친구의 지옥 은행으로 노전을 보낸다. 받는 사람은 지옥 은행 창구를 열 때 한꺼번에 받는다.
-- 'DB 적용' 때 실행한다.
-- 돈 계산(환율 · 수수료 · 선업 할인)은 게임이 하고, 서버는 받는 사람 · 지옥에 있는지 · 하루 열 번 · 한 번에 1억 닢까지만 본다.
-- 탈퇴(hm_account_delete)하면 players 행이 지워지며 보낸 · 받은 지전도 함께 지워진다 (on delete cascade).

create table if not exists public.remits (
  id bigserial primary key,
  from_player uuid not null references public.players(id) on delete cascade,
  to_player uuid not null references public.players(id) on delete cascade,
  notes bigint not null check (notes between 1 and 100000000),
  via text not null check (via in ('church', 'temple', 'mosque', 'heaven')),
  note text not null default '',
  created_at timestamptz not null default now(),
  claimed_at timestamptz
);
create index if not exists remits_to_open on public.remits (to_player) where claimed_at is null;
create index if not exists remits_from_day on public.remits (from_player, created_at);
alter table public.remits enable row level security;
revoke all on public.remits from anon, authenticated;

-- 보내기: 받는 사람은 아이디(대소문자 무시) 또는 하나뿐인 이름. 지금 지옥에 있어야 한다 (저장된 realm = 'hell')
create or replace function public.hm_remit_send(p_token text, p_to text, p_notes bigint, p_via text, p_note text)
 returns jsonb
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
declare me uuid; you uuid; n int; rl text; nm text;
begin
  me := case when coalesce(p_token, '') = '' then null else hm_player_of(p_token) end;
  if me is null then return jsonb_build_object('ok', false, 'error', 'login'); end if;
  if coalesce(p_notes, 0) < 1 or p_notes > 100000000 or coalesce(p_via, '') not in ('church', 'temple', 'mosque', 'heaven') then
    return jsonb_build_object('ok', false, 'error', 'bad');
  end if;
  select id into you from players where lower(username) = lower(btrim(coalesce(p_to, ''))) limit 1;
  if you is null then
    select count(*) into n from players where name = btrim(coalesce(p_to, ''));
    if n = 1 then select id into you from players where name = btrim(coalesce(p_to, '')); end if;
  end if;
  if you is null then return jsonb_build_object('ok', false, 'error', 'nouser'); end if;
  if you = me then return jsonb_build_object('ok', false, 'error', 'self'); end if;
  select save->>'realm', coalesce(nullif(name, ''), username) into rl, nm from players where id = you;
  if coalesce(rl, '') <> 'hell' then return jsonb_build_object('ok', false, 'error', 'nothell'); end if;
  select count(*) into n from remits where from_player = me and created_at > now() - interval '1 day';
  if n >= 10 then return jsonb_build_object('ok', false, 'error', 'wait'); end if;
  insert into remits(from_player, to_player, notes, via, note)
    values (me, you, p_notes, p_via, left(btrim(coalesce(p_note, '')), 80));
  return jsonb_build_object('ok', true, 'name', nm);
end $function$;

-- 와 있는 지전 수 (지옥에 들어설 때 알림)
create or replace function public.hm_remit_box(p_token text)
 returns jsonb
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
declare me uuid;
begin
  me := case when coalesce(p_token, '') = '' then null else hm_player_of(p_token) end;
  if me is null then return jsonb_build_object('error', 'login'); end if;
  return jsonb_build_object('n', (select count(*) from remits where to_player = me and claimed_at is null),
    'notes', (select coalesce(sum(notes), 0) from remits where to_player = me and claimed_at is null));
end $function$;

-- 받기: 와 있는 것을 한꺼번에 (지옥 은행 창구를 열 때)
create or replace function public.hm_remit_claim(p_token text)
 returns jsonb
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
declare me uuid; got jsonb;
begin
  me := case when coalesce(p_token, '') = '' then null else hm_player_of(p_token) end;
  if me is null then return jsonb_build_object('ok', false); end if;
  with c as (
    update remits set claimed_at = now() where to_player = me and claimed_at is null
    returning id, from_player, notes, via, note, created_at
  )
  select coalesce(jsonb_agg(jsonb_build_object('id', c.id, 'from', coalesce(nullif(pl.name, ''), pl.username), 'notes', c.notes, 'via', c.via, 'note', c.note, 'at', c.created_at) order by c.id), '[]'::jsonb)
    into got from c join players pl on pl.id = c.from_player;
  return jsonb_build_object('ok', true, 'list', got);
end $function$;

grant execute on function public.hm_remit_send(text, text, bigint, text, text) to anon, authenticated;
grant execute on function public.hm_remit_box(text) to anon, authenticated;
grant execute on function public.hm_remit_claim(text) to anon, authenticated;
