-- 179차: 권속 계약도 거래한다 (r177 깃털 상품 거래 위에). 'DB 적용' 때 한 번 실행한다 (다시 실행해도 된다).
--   거래 몫에 gate · ration · acubus (1 = 그 권속의 계약)를 더한다. 주는 쪽은 살아 있는 계약이어야 하고,
--   받는 쪽은 남은 기간을 그대로 받는다 — 이미 같은 권속과 계약 중이면 그 계약에 남은 기간을 더한다 (이름은 받는 쪽 것).
--   깃털(n)은 여전히 옮기지 않는다.

create or replace function public.hm_fg_clean(p jsonb)
returns jsonb language sql immutable as $$
  select coalesce(jsonb_object_agg(k, n), '{}'::jsonb) from (
    select k, least(case when k in ('gate', 'ration', 'acubus') then 1 else 999 end, greatest(0, floor(coalesce((p ->> k)::numeric, 0))))::int as n
    from unnest(array['lift', 'miracle', 'rebirth', 'gate', 'ration', 'acubus']) as k
  ) x where n > 0
$$;

create or replace function public.hm_feather_trade(p_token text, p_peer text, p_sig text, p_give jsonb, p_get jsonb)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare me uuid; peer uuid; give jsonb; getj jsonb; sg text; tr feather_trade%rowtype; rm feathers%rowtype; rp feathers%rowtype; k text; n int; recent int; mm jsonb; pm jsonb; lft interval;
begin
  me := case when coalesce(p_token, '') = '' then null else hm_player_of(p_token) end;
  if me is null then return jsonb_build_object('ok', false, 'error', 'login'); end if;
  select id into peer from players where username = lower(btrim(coalesce(p_peer, '')));
  if peer is null or peer = me then return jsonb_build_object('ok', false, 'error', 'peer'); end if;
  sg := left(coalesce(p_sig, ''), 2000);
  if sg = '' then return jsonb_build_object('ok', false, 'error', 'bad'); end if;
  give := hm_fg_clean(coalesce(p_give, '{}'::jsonb));
  getj := hm_fg_clean(coalesce(p_get, '{}'::jsonb));
  if give = '{}'::jsonb and getj = '{}'::jsonb then return jsonb_build_object('ok', true, 'none', true); end if;
  -- 같은 거래(서명에 거래 창마다 다른 번호가 들어 있다)는 한 번만 — 끝난 뒤 다시 부르면 옮기지 않는다
  if exists (select 1 from feather_trade where ((a = me and b = peer) or (a = peer and b = me)) and sig = sg and done) then return jsonb_build_object('ok', false, 'error', 'done'); end if;
  select count(*) into recent from feather_trade where a = me and at > now() - interval '1 minute';
  if recent >= 12 then return jsonb_build_object('ok', false, 'error', 'busy'); end if;
  insert into feathers(player) values (me) on conflict (player) do nothing;
  insert into feathers(player) values (peer) on conflict (player) do nothing;
  -- 두 장부를 늘 같은 차례로 잠근다 (서로 기다리며 멈추지 않게)
  perform 1 from feathers where player in (me, peer) order by player for update;
  select * into rm from feathers where player = me;
  select * into rp from feathers where player = peer;
  -- 내가 줄 것이 장부에 있나
  for k, n in select key, value::int from jsonb_each_text(give) loop
    if k in ('gate', 'ration', 'acubus') then
      if coalesce((rm.mercs -> k ->> 'until')::timestamptz, '-infinity'::timestamptz) <= now() then return jsonb_build_object('ok', false, 'error', 'merc'); end if;
    elsif (case k when 'lift' then rm.lift when 'miracle' then rm.miracle else rm.rebirth end) < n then return jsonb_build_object('ok', false, 'error', 'item'); end if;
  end loop;
  -- 상대가 먼저 적어 둔 같은 거래가 있나 (상대가 줄 것 = 내가 받을 것 · 상대가 받을 것 = 내가 줄 것)
  select * into tr from feather_trade where a = peer and b = me and sig = sg and not done and at > now() - interval '2 minutes' order by id desc limit 1 for update;
  if tr.id is null then
    delete from feather_trade where a = me and b = peer and not done;
    insert into feather_trade(a, b, sig, a_give, a_get) values (me, peer, sg, give, getj);
    return jsonb_build_object('ok', true, 'wait', true);
  end if;
  if tr.a_give <> getj or tr.a_get <> give then return jsonb_build_object('ok', false, 'error', 'mismatch'); end if;
  for k, n in select key, value::int from jsonb_each_text(tr.a_give) loop
    if k in ('gate', 'ration', 'acubus') then
      if coalesce((rp.mercs -> k ->> 'until')::timestamptz, '-infinity'::timestamptz) <= now() then return jsonb_build_object('ok', false, 'error', 'peermerc'); end if;
    elsif (case k when 'lift' then rp.lift when 'miracle' then rp.miracle else rp.rebirth end) < n then return jsonb_build_object('ok', false, 'error', 'peeritem'); end if;
  end loop;
  -- 179차 권속 계약: 주는 쪽은 계약을 내려놓고, 받는 쪽은 남은 기간을 받는다 (이미 같은 권속과 계약 중이면 그 계약에 남은 기간을 더한다 · 이름은 받는 쪽 것)
  mm := coalesce(rm.mercs, '{}'::jsonb); pm := coalesce(rp.mercs, '{}'::jsonb);
  for k in select key from jsonb_each_text(give) where key in ('gate', 'ration', 'acubus') loop mm := mm - k; end loop;
  for k in select key from jsonb_each_text(tr.a_give) where key in ('gate', 'ration', 'acubus') loop pm := pm - k; end loop;
  for k in select key from jsonb_each_text(give) where key in ('gate', 'ration', 'acubus') loop -- 나 → 상대
    lft := (rm.mercs -> k ->> 'until')::timestamptz - now();
    if coalesce((pm -> k ->> 'until')::timestamptz, '-infinity'::timestamptz) > now() then pm := jsonb_set(pm, array[k], jsonb_build_object('name', pm -> k ->> 'name', 'until', (pm -> k ->> 'until')::timestamptz + lft));
    else pm := jsonb_set(pm, array[k], jsonb_build_object('name', rm.mercs -> k ->> 'name', 'until', now() + lft)); end if;
  end loop;
  for k in select key from jsonb_each_text(tr.a_give) where key in ('gate', 'ration', 'acubus') loop -- 상대 → 나
    lft := (rp.mercs -> k ->> 'until')::timestamptz - now();
    if coalesce((mm -> k ->> 'until')::timestamptz, '-infinity'::timestamptz) > now() then mm := jsonb_set(mm, array[k], jsonb_build_object('name', mm -> k ->> 'name', 'until', (mm -> k ->> 'until')::timestamptz + lft));
    else mm := jsonb_set(mm, array[k], jsonb_build_object('name', rp.mercs -> k ->> 'name', 'until', now() + lft)); end if;
  end loop;
  -- 한 번에: 나 → 상대 (give) · 상대 → 나 (tr.a_give)
  update feathers set lift = lift - coalesce((give ->> 'lift')::int, 0) + coalesce((tr.a_give ->> 'lift')::int, 0),
                      miracle = miracle - coalesce((give ->> 'miracle')::int, 0) + coalesce((tr.a_give ->> 'miracle')::int, 0),
                      rebirth = rebirth - coalesce((give ->> 'rebirth')::int, 0) + coalesce((tr.a_give ->> 'rebirth')::int, 0),
                      mercs = mm, updated_at = now() where player = me;
  update feathers set lift = lift + coalesce((give ->> 'lift')::int, 0) - coalesce((tr.a_give ->> 'lift')::int, 0),
                      miracle = miracle + coalesce((give ->> 'miracle')::int, 0) - coalesce((tr.a_give ->> 'miracle')::int, 0),
                      rebirth = rebirth + coalesce((give ->> 'rebirth')::int, 0) - coalesce((tr.a_give ->> 'rebirth')::int, 0),
                      mercs = pm, updated_at = now() where player = peer;
  update feather_trade set done = true, done_at = now() where id = tr.id;
  insert into feather_log(player, delta, what, qty, after) values (me, 0, left('trade:' || give::text || '<' || tr.a_give::text, 40), 1, rm.n);
  insert into feather_log(player, delta, what, qty, after) values (peer, 0, left('trade:' || tr.a_give::text || '<' || give::text, 40), 1, rp.n);
  return hm_feather_state(me) || jsonb_build_object('done', true);
end $$;


revoke execute on function public.hm_fg_clean(jsonb) from anon, authenticated, public;
grant execute on function public.hm_feather_trade(text, text, text, jsonb, jsonb) to anon, authenticated;
