-- 229차: 12층 레갈에게서 해방 결사를 해체한다 (수장만).
-- 결사원 · 결사 대화 · 받은 초대 · 가입 신청은 guilds 를 지우면 함께 지워진다 (외래 키 on delete cascade).
create or replace function public.hm_guild_disband(p_token text) returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare me uuid; gid bigint; myrole text; n int;
begin
  me := case when coalesce(p_token, '') = '' then null else hm_player_of(p_token) end;
  if me is null then return jsonb_build_object('ok', false, 'error', 'login'); end if;
  select guild_id, role into gid, myrole from guild_members where player_id = me;
  if gid is null then return jsonb_build_object('ok', false, 'error', 'nope'); end if;
  if myrole is distinct from 'leader' then return jsonb_build_object('ok', false, 'error', 'role'); end if;
  select count(*) into n from guild_members where guild_id = gid;
  delete from guilds where id = gid;
  return jsonb_build_object('ok', true, 'n', n);
end $$;
revoke all on function public.hm_guild_disband(text) from public;
grant execute on function public.hm_guild_disband(text) to anon, authenticated;
