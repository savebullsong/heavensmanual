-- 79차 나눔 · 파티 서버 검증 (Supabase · 아직 적용 전 — 사용자 승인 'DB 적용' 뒤 적용)
-- 1) 나눔 더미: 다른 사람이 있는 판의 방장이 괴물에게서 떨어진 더미(돈 · 물건)를 share_log에 적는다 (kind 'pile')
--    줍는 사람은 hm_share_take로 서버에 적힌 만큼만, 한 번만 받는다 (두 번 줍기 · 없는 더미 만들기를 막는다)
-- 2) 파티 몫: 서버가 확인한 더미를 주운 사람이 파티원에게 나눠 줄 때, 그 더미(src)에서 나온 만큼을 넘지 않게 적는다 (kind 'party')
--    돈은 몫의 합이 더미 돈을 넘지 못하고, 물건은 더미의 그 물건 하나만
-- 3) 오래된 기록(3일)은 가끔 지운다
create table if not exists public.share_log (
  id bigserial primary key,
  sid text not null,
  kind text not null,
  giver uuid not null references public.players(id) on delete cascade,
  cash numeric not null default 0,
  notes boolean not null default false,
  item text,
  n int not null default 1,
  src text,
  taken_by uuid references public.players(id) on delete set null,
  taken_at timestamptz,
  created timestamptz not null default now()
);
alter table public.share_log enable row level security;
create index if not exists share_log_sid on public.share_log(sid, created desc);
create index if not exists share_log_giver on public.share_log(giver, created desc);
create index if not exists share_log_src on public.share_log(src) where src is not null;

create or replace function public.hm_share_put(p_token text, p_kind text, p_rows jsonb)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare pid uuid := hm_player_of(p_token); cnt int; recent int; s text; srcrow share_log; total numeric; items int;
begin
  if pid is null then return jsonb_build_object('ok', false, 'error', 'login'); end if;
  if p_kind not in ('pile', 'party') or jsonb_typeof(p_rows) <> 'array' then return jsonb_build_object('ok', false, 'error', 'bad'); end if;
  cnt := jsonb_array_length(p_rows);
  if cnt = 0 or cnt > 24 then return jsonb_build_object('ok', false, 'error', 'bad'); end if;
  select count(*) into recent from share_log where giver = pid and created > now() - interval '1 minute';
  if recent + cnt > 600 then return jsonb_build_object('ok', false, 'error', 'busy'); end if;
  if p_kind = 'party' then
    for s in select distinct x ->> 'src' from jsonb_array_elements(p_rows) x loop
      select * into srcrow from share_log where sid = s and kind = 'pile' and taken_by = pid and created > now() - interval '2 hours' order by created desc limit 1;
      if srcrow.id is null then return jsonb_build_object('ok', false, 'error', 'nosrc'); end if;
      select coalesce(sum(greatest(0, coalesce((x ->> 'cash')::numeric, 0))), 0) into total from jsonb_array_elements(p_rows) x where x ->> 'src' = s;
      total := total + coalesce((select sum(cash) from share_log where src = s and giver = pid and kind = 'party'), 0);
      if total > srcrow.cash then return jsonb_build_object('ok', false, 'error', 'over'); end if;
      if exists (select 1 from jsonb_array_elements(p_rows) x where x ->> 'src' = s and coalesce(x ->> 'item', '') <> '' and (x ->> 'item') is distinct from srcrow.item) then
        return jsonb_build_object('ok', false, 'error', 'nosrc');
      end if;
      select count(*) into items from jsonb_array_elements(p_rows) x where x ->> 'src' = s and coalesce(x ->> 'item', '') <> '';
      items := items + (select count(*) from share_log where src = s and giver = pid and kind = 'party' and item is not null);
      if items > 1 then return jsonb_build_object('ok', false, 'error', 'over'); end if;
    end loop;
  end if;
  insert into share_log(sid, kind, giver, cash, notes, item, n, src)
  select left(x ->> 'sid', 40), p_kind, pid, greatest(0, least(10000000, coalesce((x ->> 'cash')::numeric, 0))), coalesce((x ->> 'notes')::boolean, false),
         nullif(left(coalesce(x ->> 'item', ''), 60), ''), greatest(1, least(99, coalesce((x ->> 'n')::int, 1))), nullif(left(coalesce(x ->> 'src', ''), 40), '')
  from jsonb_array_elements(p_rows) x where coalesce(x ->> 'sid', '') <> '';
  if random() < 0.02 then delete from share_log where created < now() - interval '3 days'; end if;
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.hm_share_take(p_token text, p_sid text)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare pid uuid := hm_player_of(p_token); r share_log;
begin
  if pid is null then return jsonb_build_object('ok', false, 'error', 'login'); end if;
  select * into r from share_log where sid = left(coalesce(p_sid, ''), 40) and created > now() - interval '2 hours' order by created desc limit 1 for update;
  if r.id is null then return jsonb_build_object('ok', false, 'error', 'none'); end if;
  if r.taken_by is not null then return jsonb_build_object('ok', false, 'error', 'taken'); end if;
  update share_log set taken_by = pid, taken_at = now() where id = r.id;
  return jsonb_build_object('ok', true, 'cash', r.cash, 'notes', r.notes, 'item', r.item, 'n', r.n);
end $$;

grant execute on function public.hm_share_put(text, text, jsonb) to anon, authenticated;
grant execute on function public.hm_share_take(text, text) to anon, authenticated;
