-- 101차 후속: 접속 잠금 — 한 계정의 저장은 마지막으로 '자리를 잡은' 접속(창 · 기기)만 쓸 수 있다
-- (먼저 열어 둔 창 · 다른 기기가 옛 기억으로 새 진행을 덮던 사고 · 두 창으로 거래한 물건을 되살리던 구멍)
alter table public.players add column if not exists save_owner text, add column if not exists save_owner_at timestamptz;

-- 게임을 켤 때: 이 접속이 자리를 잡고, 서버 저장본과 마지막 저장 시각을 받는다
create or replace function public.hm_claim(p_token text, p_client text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare pid uuid := hm_player_of(p_token); sv jsonb; at timestamptz;
begin
  if pid is null then return jsonb_build_object('error', 'session'); end if;
  if p_client is null or length(p_client) < 6 or length(p_client) > 40 then return jsonb_build_object('error', 'bad'); end if;
  update players set save_owner = p_client, save_owner_at = now() where id = pid returning save, updated_at into sv, at;
  return jsonb_build_object('ok', true, 'save', sv, 'at', at);
end $$;

-- 저장: 자리를 잡은 접속만 (다른 접속이 자리를 가져갔으면 'taken')
create or replace function public.hm_save2(p_token text, p_save jsonb, p_client text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare pid uuid := hm_player_of(p_token); own text; at timestamptz;
begin
  if pid is null then return jsonb_build_object('error', 'session'); end if;
  if p_save is null or pg_column_size(p_save) > 200000 or p_client is null then return jsonb_build_object('error', 'bad'); end if;
  select save_owner into own from players where id = pid for update;
  if own is not null and own is distinct from p_client then return jsonb_build_object('error', 'taken'); end if;
  update players set save = p_save, rank = coalesce((p_save #>> '{soul,rank}')::int, rank), updated_at = now(), save_owner = p_client, save_owner_at = now()
    where id = pid returning updated_at into at;
  return jsonb_build_object('ok', true, 'at', at);
end $$;

-- 예전 저장(배포 전에 열어 둔 창): 새 판이 자리를 잡은 계정에는 더 쓰지 못한다
create or replace function public.hm_save(p_token text, p_save jsonb) returns boolean
language plpgsql security definer set search_path = public as $$
declare pid uuid := hm_player_of(p_token); own text;
begin
  if pid is null or p_save is null or pg_column_size(p_save) > 200000 then return false; end if;
  select save_owner into own from players where id = pid;
  if own is not null then return false; end if;
  update players set save = p_save, rank = coalesce((p_save #>> '{soul,rank}')::int, rank), updated_at = now() where id = pid;
  return true;
end $$;

grant execute on function public.hm_claim(text, text) to anon, authenticated;
grant execute on function public.hm_save2(text, jsonb, text) to anon, authenticated;
