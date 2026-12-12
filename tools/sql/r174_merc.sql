-- 174차: 깃털 장부가 끝난 용병 계약도 돌려준다 (게임이 상점에 '기간 연장하기' · 소지품에 '기간 만료'로 보인다).
-- 예전(r173)엔 끝난 계약을 빼고 주어서, 계약이 끝나면 용병이 상점 · 소지품에서 아무 표시 없이 사라졌다.
-- 'DB 적용' 때 한 번 실행한다 (다시 실행해도 된다). 함수 하나만 바꾼다 — 표 · 권한은 그대로.
create or replace function public.hm_feather_state(p_me uuid)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare r feathers%rowtype; adm boolean;
begin
  select * into r from feathers where player = p_me;
  select coalesce(admin, false) into adm from players where id = p_me;
  return jsonb_build_object('ok', true,
    'n', coalesce(r.n, 0), 'lift', coalesce(r.lift, 0), 'miracle', coalesce(r.miracle, 0), 'rebirth', coalesce(r.rebirth, 0),
    'mercs', coalesce((select jsonb_object_agg(e.k, jsonb_build_object('name', e.v ->> 'name', 'until', floor(extract(epoch from (e.v ->> 'until')::timestamptz) * 1000)))
                        from jsonb_each(coalesce(r.mercs, '{}'::jsonb)) as e(k, v)), '{}'::jsonb),
    'found', case when r.found_at is null then null else floor(extract(epoch from r.found_at) * 1000) end,
    'admin', coalesce(adm, false), 'sale', false, 'now', floor(extract(epoch from clock_timestamp()) * 1000),
    'price', jsonb_build_object('lift', hm_feather_cost('lift'), 'liftN', 10, 'gate', hm_feather_cost('gate'), 'ration', hm_feather_cost('ration'), 'acubus', hm_feather_cost('acubus'),
                                'rebirth', hm_feather_cost('rebirth'), 'miracle', hm_feather_cost('miracle'), 'days', 30));
end $$;
revoke execute on function public.hm_feather_state(uuid) from public, anon, authenticated;
