// 198차 숙소 세 등급 (도시마다): 0 고급 호텔 · 1 중급 호텔 · 2 저렴한 숙소(모텔 · 여관 · 게스트하우스 · 호스텔 다인실)
//   값은 그 나라 돈으로 딱 떨어지게 (속셈은 바트) · 무엇이 다른가:
//   저렴 — 피로만 풀린다 (벽이 얇아 몸은 덜 쉰다) · 중급 — 피로 + 체력 가득 · 고급 — 피로 + 체력 + 아침 뷔페(배고픔 · 목마름) + 한동안 피로가 절반만 쌓인다
import type { Building } from './zone.ts';
import { roomKind } from './interior.ts';
import { WON_RATE, HKD_RATE, EUR_RATE, USD_RATE } from './items.ts';
import type { City } from './nation.ts';

export type LodgeTier = 0 | 1 | 2;
/** 그 건물의 숙소 등급 (들어가 잘 수 있는 곳만 — 호텔 로비 · 호스텔) */
export function lodgeTier(b: Building): LodgeTier | null {
  const r = roomKind(b);
  if (r !== 'lobby' && r !== 'hostel') return null;
  if (b.lodge !== undefined) return b.lodge;
  if (r === 'hostel') return 2;
  const ps = (b as { pois?: { t: string; n?: string; nen?: string }[] }).pois ?? [];
  const t0 = ps[0]?.t ?? '';
  const nm = `${ps[0]?.n ?? ''} ${ps[0]?.nen ?? ''}`.toLowerCase();
  if (t0 === 'guest_house' || t0 === 'motel' || /\binn\b|motel|모텔|여관|guest ?house|hostel/.test(nm) || b.w * b.d < 20 || b.h < 100) return 2;
  if (b.h >= 300 || (b.h >= 200 && b.w * b.d >= 90)) return 0;
  return 1;
}
/** 하룻밤 값 (바트 셈 — 그 나라 돈으로 딱 떨어지게): [고급, 중급, 저렴] */
export const LODGE_FEE: Record<City, [number, number, number]> = {
  bkk: [6800, 1900, 550],
  seoul: [380000 / WON_RATE, 120000 / WON_RATE, 55000 / WON_RATE],
  hk: [2600 / HKD_RATE, 950 / HKD_RATE, 380 / HKD_RATE],
  paris: [720 / EUR_RATE, 210 / EUR_RATE, 95 / EUR_RATE],
  nyc: [650 / USD_RATE, 260 / USD_RATE, 140 / USD_RATE],
};
/** 고급 호텔에서 자고 나면 피로가 절반만 쌓이는 시간 (현실 분) */
export const LUX_REST_MIN = 45;
