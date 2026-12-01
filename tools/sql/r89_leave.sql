-- 89차: 서비스 탈퇴 — 웹사이트 /leave 에서 아이디 · 비밀번호를 한 번 더 넣으면 그 영혼의 모든 정보를 바로 지운다 (되돌릴 수 없다)
-- 'DB 적용' 때 실행한다.
-- 지우는 것: 계정(players — 저장 · 프로필 · 이메일 · 비밀번호), 접속 표(sessions), 메일 인증 표, 쪽지(보낸 · 받은), 택배(보낸 · 받은),
--   길드 가입 · 신청(이끌던 길드는 다음 사람에게 넘기고, 남은 사람이 없으면 길드도), 거래 · 나눔 기록, 편지, 낙서, 광고, 떨어뜨린 물건, 경제 통계, 로그인 실패 기록.
-- 남는 것: 다른 사람이 낸 신고 기록 속 아이디 글자(신고 대상 이름 — 신고한 사람의 기록), 이름 없는 합계(world_counters)
create or replace function public.hm_account_delete(p_username text, p_password text)
 returns json
 language plpgsql
 security definer
 set search_path to 'public', 'extensions'
as $function$
declare u text := lower(trim(coalesce(p_username, ''))); p players; g record; heir uuid;
begin
  if u = '' or coalesce(p_password, '') = '' then return json_build_object('error', 'bad'); end if;
  -- 로그인과 같은 잠금: 같은 아이디로 10분에 10번 넘게 틀리면 잠시 막는다
  if (select count(*) from login_attempts where username = u and at > now() - interval '10 minutes') >= 10 then
    return json_build_object('error', 'wait');
  end if;
  select * into p from players where username = u;
  if p.id is null or p.pass_hash <> extensions.crypt(p_password, p.pass_hash) then
    insert into login_attempts(username) values (u);
    return json_build_object('error', 'bad');
  end if;
  -- 이끌던 길드: 부길드장 → 높은 영격 → 먼저 든 사람 순으로 넘긴다. 남은 사람이 없으면 길드를 지운다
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
  -- 지우면 이름 없이 남던 것(SET NULL)까지 지운다
  delete from letters where player = p.id;
  delete from graffiti where player = p.id;
  delete from ads where owner = p.id;
  delete from drops where owner = p.username;
  delete from eco_days where who = p.username;
  delete from login_attempts where username = u;
  -- 계정을 지우면 접속 · 메일 인증 · 쪽지 · 택배 · 길드 가입/신청 · 거래 · 나눔 기록이 함께 지워진다 (ON DELETE CASCADE)
  delete from players where id = p.id;
  return json_build_object('ok', true);
end $function$;
grant execute on function public.hm_account_delete(text, text) to anon, authenticated; -- 웹사이트(익명)에서 부른다
