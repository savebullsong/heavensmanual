-- 204차: 이민 패스트 트랙도 사람끼리 거래 창에서 주고받는다.
-- 'DB 적용' 때 한 번 실행한다 (다시 실행해도 된다). r203_immig.sql 다음에.
--
--   거래 장부가 다루는 깃털 상품: lift · miracle · rebirth · immig (각 0~999장) + 권속 계약(계약 번호마다 1)
--   나머지는 177 · 179 · 181차 그대로 — 먼저 확인한 쪽이 '기다림'으로 적고, 상대가 같은 서명 · 거울처럼 맞는 몫으로 부르면
--   두 장부를 함께 잠그고 한 번에 옮긴다. 우주새 깃털 자체(n)는 여전히 거래하지 않는다.

-- 몫을 고른다: 낱장 상품(lift · miracle · rebirth · immig)은 0~999 정수 · 권속 계약은 번호마다 1 (10건까지)
create or replace function public.hm_fg_clean(p jsonb)
returns jsonb language sql immutable as $$
  select coalesce(jsonb_object_agg(k, n), '{}'::jsonb) from (
    select k, least(999, greatest(0, floor(case when jsonb_typeof(p -> k) = 'number' then (p ->> k)::numeric else 0 end)))::int as n
    from unnest(array['lift', 'miracle', 'rebirth', 'immig']) as k
    union all
    select c.k, 1 from (
      select k from jsonb_object_keys(case when jsonb_typeof(p) = 'object' then p else '{}'::jsonb end) as k
      where k ~ '^(gate|ration|acubus)(~[a-z0-9]{1,12})?$' and jsonb_typeof(p -> k) = 'number' and (p ->> k)::numeric >= 1
      order by k limit 10) c
  ) x where n > 0
$$;

create or replace function public.hm_feather_trade(p_token text, p_peer text, p_sig text, p_give jsonb, p_get jsonb)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare me uuid; peer uuid; give jsonb; getj jsonb; sg text; tr feather_trade%rowtype; rm feathers%rowtype; rp feathers%rowtype; k text; n int; recent int; mm jsonb; pm jsonb; e jsonb; nin int; nout int;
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
  if exists (select 1 from feather_trade where ((a = me and b = peer) or (a = peer and b = me)) and sig = sg and done) then return jsonb_build_object('ok', false, 'error', 'done'); end if;
  select count(*) into recent from feather_trade where a = me and at > now() - interval '1 minute';
  if recent >= 12 then return jsonb_build_object('ok', false, 'error', 'busy'); end if;
  insert into feathers(player) values (me) on conflict (player) do nothing;
  insert into feathers(player) values (peer) on conflict (player) do nothing;
  perform 1 from feathers where player in (me, peer) order by player for update;
  select * into rm from feathers where player = me;
  select * into rp from feathers where player = peer;
  for k, n in select key, value::int from jsonb_each_text(give) loop
    if k in ('lift', 'miracle', 'rebirth', 'immig') then
      if (case k when 'lift' then rm.lift when 'miracle' then rm.miracle when 'immig' then rm.immig else rm.rebirth end) < n then return jsonb_build_object('ok', false, 'error', 'item'); end if;
    elsif coalesce((rm.mercs -> k ->> 'until')::timestamptz, '-infinity'::timestamptz) <= now() then return jsonb_build_object('ok', false, 'error', 'merc');
    end if;
  end loop;
  select * into tr from feather_trade where a = peer and b = me and sig = sg and not done and at > now() - interval '2 minutes' order by id desc limit 1 for update;
  if tr.id is null then
    delete from feather_trade where a = me and b = peer and not done;
    insert into feather_trade(a, b, sig, a_give, a_get) values (me, peer, sg, give, getj);
    return jsonb_build_object('ok', true, 'wait', true);
  end if;
  if tr.a_give <> getj or tr.a_get <> give then return jsonb_build_object('ok', false, 'error', 'mismatch'); end if;
  for k, n in select key, value::int from jsonb_each_text(tr.a_give) loop
    if k in ('lift', 'miracle', 'rebirth', 'immig') then
      if (case k when 'lift' then rp.lift when 'miracle' then rp.miracle when 'immig' then rp.immig else rp.rebirth end) < n then return jsonb_build_object('ok', false, 'error', 'peeritem'); end if;
    elsif coalesce((rp.mercs -> k ->> 'until')::timestamptz, '-infinity'::timestamptz) <= now() then return jsonb_build_object('ok', false, 'error', 'peermerc');
    end if;
  end loop;
  select count(*) into nout from jsonb_object_keys(give) as x where x not in ('lift', 'miracle', 'rebirth', 'immig');
  select count(*) into nin from jsonb_object_keys(tr.a_give) as x where x not in ('lift', 'miracle', 'rebirth', 'immig');
  if hm_merc_live(rm.mercs) - nout + nin > 30 then return jsonb_build_object('ok', false, 'error', 'many'); end if;
  if hm_merc_live(rp.mercs) - nin + nout > 30 then return jsonb_build_object('ok', false, 'error', 'peermany'); end if;
  mm := hm_merc_prune(rm.mercs); pm := hm_merc_prune(rp.mercs);
  for k in select x from jsonb_object_keys(give) as x where x not in ('lift', 'miracle', 'rebirth', 'immig') loop
    e := rm.mercs -> k; mm := mm - k;
    e := e || jsonb_build_object('kind', coalesce(e ->> 'kind', split_part(k, '~', 1)));
    pm := pm || jsonb_build_object(hm_merc_cid(e ->> 'kind'), e);
  end loop;
  for k in select x from jsonb_object_keys(tr.a_give) as x where x not in ('lift', 'miracle', 'rebirth', 'immig') loop
    e := rp.mercs -> k; pm := pm - k;
    e := e || jsonb_build_object('kind', coalesce(e ->> 'kind', split_part(k, '~', 1)));
    mm := mm || jsonb_build_object(hm_merc_cid(e ->> 'kind'), e);
  end loop;
  update feathers set lift = lift - coalesce((give ->> 'lift')::int, 0) + coalesce((tr.a_give ->> 'lift')::int, 0),
                      miracle = miracle - coalesce((give ->> 'miracle')::int, 0) + coalesce((tr.a_give ->> 'miracle')::int, 0),
                      rebirth = rebirth - coalesce((give ->> 'rebirth')::int, 0) + coalesce((tr.a_give ->> 'rebirth')::int, 0),
                      immig = immig - coalesce((give ->> 'immig')::int, 0) + coalesce((tr.a_give ->> 'immig')::int, 0),
                      mercs = mm, updated_at = now() where player = me;
  update feathers set lift = lift + coalesce((give ->> 'lift')::int, 0) - coalesce((tr.a_give ->> 'lift')::int, 0),
                      miracle = miracle + coalesce((give ->> 'miracle')::int, 0) - coalesce((tr.a_give ->> 'miracle')::int, 0),
                      rebirth = rebirth + coalesce((give ->> 'rebirth')::int, 0) - coalesce((tr.a_give ->> 'rebirth')::int, 0),
                      immig = immig + coalesce((give ->> 'immig')::int, 0) - coalesce((tr.a_give ->> 'immig')::int, 0),
                      mercs = pm, updated_at = now() where player = peer;
  update feather_trade set done = true, done_at = now() where id = tr.id;
  insert into feather_log(player, delta, what, qty, after) values (me, 0, left('trade:' || give::text || '<' || tr.a_give::text, 40), 1, rm.n);
  insert into feather_log(player, delta, what, qty, after) values (peer, 0, left('trade:' || tr.a_give::text || '<' || give::text, 40), 1, rp.n);
  return hm_feather_state(me) || jsonb_build_object('done', true);
end $$;

revoke execute on function public.hm_fg_clean(jsonb) from anon, authenticated, public;
grant execute on function public.hm_feather_trade(text, text, text, jsonb, jsonb) to anon, authenticated;
