-- 92차: 천국 돈으로 광고를 낼 수 있던 심각한 오류를 막는다. 'DB 적용' 때 실행한다.
--   예전 hm_ad_bid는 저장본의 위치(pos.w)만 보았고, 위치가 비어 있으면 현실로 쳐서 천국 지갑(천국 돈)에서 값을 뺐다.
--   이제 저장본의 세계(realm)를 본다: 현실은 지갑에서, 천국은 지상 은행(save.bank)에서만(p_src = 'bank'), 지옥 · 경계는 낼 수 없다.
--   인자를 하나(p_src, 기본 'wallet') 늘리므로 예전 6인자 함수는 지운다 (같은 이름 두 개면 PostgREST가 고르지 못한다).
drop function if exists public.hm_ad_bid(text, text, text, text, text, numeric);
create or replace function public.hm_ad_bid(p_token text, p_kind text, p_body text, p_img text, p_color text, p_amount numeric, p_src text default 'wallet')
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare me uuid; sv jsonb; w numeric; rl text; bk boolean; n int; low numeric; need numeric; loser bigint; s int; nid bigint; b text; mine int; today int;
begin
  me := case when coalesce(p_token, '') = '' then null else hm_player_of(p_token) end;
  if me is null then return jsonb_build_object('ok', false, 'error', 'login'); end if;
  b := btrim(coalesce(p_body, ''));
  if p_kind not in ('text', 'img') then return jsonb_build_object('ok', false, 'error', 'bad'); end if;
  if p_kind = 'text' and (length(b) < 1 or length(b) > 40) then return jsonb_build_object('ok', false, 'error', 'bad'); end if;
  if p_kind = 'img' and (p_img is null or length(p_img) > 160000 or p_img !~ '^data:image/(png|jpeg|webp);base64,') then return jsonb_build_object('ok', false, 'error', 'img'); end if;
  if length(b) > 40 then return jsonb_build_object('ok', false, 'error', 'bad'); end if;
  if p_color is not null and p_color !~ '^#[0-9a-fA-F]{6}$' then return jsonb_build_object('ok', false, 'error', 'bad'); end if;
  if p_amount is null or p_amount <> floor(p_amount) or p_amount > 100000000 then return jsonb_build_object('ok', false, 'error', 'bad'); end if;
  perform pg_advisory_xact_lock(830083); -- 입찰은 한 번에 하나씩
  perform hm_ad_tidy();
  select count(*) into mine from ads where owner = me and status = 'live';
  if mine >= 3 then return jsonb_build_object('ok', false, 'error', 'many'); end if;
  select count(*) into today from ads where owner = me and created_at > now() - interval '1 day';
  if today >= 6 then return jsonb_build_object('ok', false, 'error', 'wait'); end if;
  select count(*), min(amount) into n, low from ads where status = 'live';
  need := case when n >= 120 then low + 2500 else 10000 end;
  if p_amount < need then return jsonb_build_object('ok', false, 'error', 'low', 'min', need); end if;
  select save into sv from players where id = me for update;
  if sv is null then return jsonb_build_object('ok', false, 'error', 'realm'); end if;
  -- 92차: 천국 돈으로 광고를 내던 구멍을 막는다 — 지금 세계(save.realm)를 본다.
  --   현실: 지갑에서 · 천국: 지상 은행(save.bank)에서만 (p_src 'bank') · 지옥 · 경계: 낼 수 없다
  rl := coalesce(sv ->> 'realm', 'real');
  bk := coalesce(p_src, 'wallet') = 'bank';
  if bk and rl <> 'heaven' then return jsonb_build_object('ok', false, 'error', 'realm'); end if;
  if not bk and (rl <> 'real' or coalesce(sv #>> '{pos,w}', 'real') <> 'real') then return jsonb_build_object('ok', false, 'error', 'realm'); end if;
  w := coalesce((sv ->> case when bk then 'bank' else 'wallet' end)::numeric, 0);
  if w < p_amount then return jsonb_build_object('ok', false, 'error', 'money'); end if;
  if n >= 120 then
    select id, slot into loser, s from ads where status = 'live' order by amount asc, created_at asc, id asc limit 1;
    perform hm_ad_oust(loser, 'out');
  else
    select g into s from generate_series(0, 119) g where not exists (select 1 from ads where status = 'live' and slot = g) order by random() limit 1;
  end if;
  update players set save = jsonb_set(sv, case when bk then '{bank}'::text[] else '{wallet}'::text[] end, to_jsonb(w - p_amount)), updated_at = now() where id = me;
  insert into ads(owner, kind, body, img, color, amount, slot, status, ends_at)
    values (me, p_kind, b, case when p_kind = 'img' then p_img else null end, p_color, p_amount, s, 'live', now() + interval '1 day')
    returning id into nid;
  return jsonb_build_object('ok', true, 'id', nid, 'slot', s, 'wallet', case when bk then coalesce((sv ->> 'wallet')::numeric, 0) else w - p_amount end, 'bank', case when bk then w - p_amount else coalesce((sv ->> 'bank')::numeric, 0) end, 'ends', floor(extract(epoch from now() + interval '1 day') * 1000));
end $$;

grant execute on function public.hm_ad_bid(text, text, text, text, text, numeric, text) to anon, authenticated;

-- 92차: 관리자 설정 칸에 'ads'(기본 배너 켜고 끄기)를 더한다
create or replace function public.hm_config_set(p_secret text, p_key text, p_data jsonb)
 returns jsonb
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
begin
  if not hm_secret_ok(p_secret) then return jsonb_build_object('error', 'denied'); end if;
  if p_key not in ('drops', 'bank', 'legal', 'ads') then return jsonb_build_object('error', 'bad'); end if;
  if length(p_data::text) > 200000 then return jsonb_build_object('error', 'big'); end if;
  insert into game_config(key, data, updated_at) values (p_key, p_data, now())
    on conflict (key) do update set data = excluded.data, updated_at = now();
  return jsonb_build_object('ok', true);
end $function$;
