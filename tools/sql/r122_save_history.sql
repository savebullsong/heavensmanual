-- 122차 후속: 저장 기록(되돌릴 수 있는 사본) — 계정마다 서버에 저장이 한 벌뿐이라, 다른 계정의 삶이 한 번 덮어쓰면 되살릴 길이 없었다 (system2 사고).
-- 저장할 때마다 바로 앞의 저장을 기록에 남기되:
--   · 몸이 바뀐 저장(처음 모습 · 타고난 체력 · 영격이 줄어듦 · 세상이 다름)은 언제나 남기고
--   · 그 밖에는 30분에 한 벌만 (20초마다 올리는 저장을 다 쌓지 않는다)
-- 계정마다 가장 최근 40벌만 둔다. 이 표는 게임(익명 키)에서 읽을 수 없다 — 관리자가 SQL로만 되살린다.
create table if not exists public.save_history (
  id bigserial primary key,
  player_id uuid not null references public.players(id) on delete cascade,
  save jsonb not null,
  saved_at timestamptz not null,          -- 이 사본이 서버에 올라왔던 때 (덮이기 전의 updated_at)
  kept_at timestamptz not null default now(),
  client text,                            -- 이 사본을 올렸던 접속
  reason text not null                    -- 'body' 몸이 바뀜 · 'tick' 30분마다
);
create index if not exists save_history_player on public.save_history (player_id, kept_at desc);
alter table public.save_history enable row level security; -- 정책 없음 = 익명 · 로그인 키 모두 읽기 · 쓰기 불가 (security definer 함수만)

create or replace function public.hm_save2(p_token text, p_save jsonb, p_client text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare pid uuid := hm_player_of(p_token); own text; at timestamptz; old jsonb; old_at timestamptz; old_client text; last_kept timestamptz; why text;
begin
  if pid is null then return jsonb_build_object('error', 'session'); end if;
  if p_save is null or pg_column_size(p_save) > 200000 or p_client is null then return jsonb_build_object('error', 'bad'); end if;
  select save_owner, save, updated_at into own, old, old_at from players where id = pid for update;
  old_client := own;
  if own is not null and own is distinct from p_client then return jsonb_build_object('error', 'taken'); end if;
  if old is not null and old is distinct from p_save then
    if (old -> 'look') is distinct from (p_save -> 'look')
       or (old ->> 'bornHp') is distinct from (p_save ->> 'bornHp')
       or coalesce((p_save #>> '{soul,rank}')::int, 0) < coalesce((old #>> '{soul,rank}')::int, 0)
       or (old ->> 'realm') is distinct from (p_save ->> 'realm') then why := 'body';
    else
      select max(kept_at) into last_kept from save_history where player_id = pid;
      if last_kept is null or last_kept < now() - interval '30 minutes' then why := 'tick'; end if;
    end if;
    if why is not null then
      insert into save_history (player_id, save, saved_at, client, reason) values (pid, old, coalesce(old_at, now()), old_client, why);
      delete from save_history where player_id = pid and id not in (select id from save_history where player_id = pid order by kept_at desc limit 40);
    end if;
  end if;
  update players set save = p_save, rank = coalesce((p_save #>> '{soul,rank}')::int, rank), updated_at = now(), save_owner = p_client, save_owner_at = now()
    where id = pid returning updated_at into at;
  return jsonb_build_object('ok', true, 'at', at);
end $$;
