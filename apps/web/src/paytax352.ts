/**
 * 352차 수입의 세금 — 돈을 받는 순간 먼저 뗀다 (원천징수). 들판에서 주운 돈 · 인스턴스 전리품 · 검은 장부회 지령 · 고맙다며 준 돈에는 없다.
 *
 *  A. 일자리 (고용): 그 나라 직장인이 월급에서 떼이는 것. 하루치(그 나라 돈)로 셈한다.
 *     한국     처음 석 달은 일용직 — (일당 − ₩150,000) × 2.97% + 고용보험 0.9%. 그 뒤로 국민연금 5% · 건강보험 3.595% + 장기요양 0.4997% · 고용보험 0.9% · 소득세(지방세 포함, 간이세액)
 *     태국     사회보장기금 5% (월 상한 ฿875 → 하루 ฿33.65) · 소득세 (월 환산 약 ฿26,000부터 5% · 10%)
 *     홍콩     처음 60일은 없음, 그 뒤로 강제퇴직적립금 5% (하루 HK$280부터 · 하루 상한 HK$50). 급여세는 떼지 않는다 (한 해에 한 번 따로 고지)
 *     프랑스   사회보장분담금 약 22% + 소득세 원천징수
 *     뉴욕     사회보장 · 메디케어 7.65% + 가족휴가 보험 0.452% · 연방 · 주 · 시 소득세
 *     두바이   없음            바바오요  사회보험(IESS) 9.45% · 소득세
 *  B. 의뢰 (프리랜서 — 경호회사 테메나크): 한국 2.2%(2027년부터, 전에는 3.3%) · 태국 3% · 프랑스 21.2%(플랫폼이 먼저 뗀다) · 뉴욕은 외국인만 24% · 바바오요 3% · 홍콩과 두바이 없음
 *  외국인의 취업 허가 수수료(10%)와 합쳐 25%를 넘지 않는다 (게임의 상한 — 넘으면 수수료부터 줄인다).
 *  한 번 번 돈에 두 번 떼지 않는다: 지난달 급여 · 의뢰에서 미리 낸 세금은 통장 잔고에 붙는 달마다의 세금에서 뺀다 (main.ts lifeCredit).
 *  해마다 바뀌는 값이라 고시되면 여기 한 줄. 2027년 1월 2일에 확인.
 */
import { dayIn, type YearCity } from './year342.ts';

export type PayKey = 'pen' | 'hlt' | 'emp' | 'ss' | 'mpf' | 'inc' | 'day' | 'fl';
export interface Cut { items: [PayKey, number][]; total: number; fee: number; net: number }
/** ฿1 = 그 나라 돈 얼마 (items.ts의 환율을 그대로 받는다) */
export type Rate = (city: YearCity) => number;
export const PAY_CAP = 0.25;
type Br = [from: number, rate: number][];
const over = (v: number, b: Br) => b.reduce((a, [f, r], k) => a + Math.max(0, Math.min(v, b[k + 1]?.[0] ?? Infinity) - f) * r, 0);

/** 일자리 하루치(그 나라 돈) → 뗄 것. months: 그곳에서 일한 달 수 (윤회력) */
function payroll(c: YearCity, v: number, months: number): [PayKey, number][] {
  if (c === 'seoul') return months < 3 ? [['emp', v * 0.009], ['day', Math.max(0, v - 150_000) * 0.0297]]
    : [['pen', v * 0.05], ['hlt', v * (0.03595 + 0.004997)], ['emp', v * 0.009], ['inc', over(v, [[60_000, 0.04], [130_000, 0.135], [300_000, 0.24]])]];
  if (c === 'bkk') return [['ss', Math.min(33.65, v * 0.05)], ['inc', over(v, [[1190, 0.05], [1770, 0.1]])]];
  if (c === 'hk') return months < 2 || v < 280 ? [] : [['mpf', Math.min(50, v * 0.05)]];
  if (c === 'paris') return [['ss', v * 0.22], ['inc', over(v, [[95, 0.05], [140, 0.16], [220, 0.24]])]];
  if (c === 'nyc') return [['ss', v * (0.0765 + 0.00452)], ['inc', over(v, [[31, 0.07], [62, 0.17], [110, 0.205], [255, 0.31]])]];
  if (c === 'baba') return [['ss', v * 0.0945], ['inc', over(v, [[47, 0.05], [60, 0.1]])]];
  return [];
}
/** 의뢰 보수의 원천징수 세율 */
export function gigRate(c: YearCity, foreign: boolean, ms?: number): number {
  if (c === 'seoul') return dayIn('seoul', ms) >= '2027-01-01' ? 0.022 : 0.033;
  return c === 'bkk' ? 0.03 : c === 'paris' ? 0.212 : c === 'nyc' ? (foreign ? 0.24 : 0) : c === 'baba' ? 0.03 : 0;
}
/** 바트로 받은 하루치 · 보수에서 뗀 것 (바트). feeRate = 취업 허가 수수료의 몫 (없으면 0) */
export function cutPay(city: string, baht: number, o: { gig?: boolean; months?: number; foreign?: boolean; feeRate?: number; rate: Rate; ms?: number }): Cut {
  const c = city as YearCity, r = o.rate(c) || 1, r2 = (x: number) => Math.round(x * 100) / 100;
  let items = (o.gig ? [['fl', baht * gigRate(c, !!o.foreign, o.ms)] as [PayKey, number]] : payroll(c, baht * r, o.months ?? 0).map(([k, v]) => [k, v / r] as [PayKey, number])).filter(([, v]) => v >= 0.005);
  let total = items.reduce((a, [, v]) => a + v, 0); const top = baht * PAY_CAP;
  if (total > top) { const m = top / total; items = items.map(([k, v]) => [k, v * m]); total = top; }
  items = items.map(([k, v]) => [k, r2(v)]); total = r2(items.reduce((a, [, v]) => a + v, 0));
  const fee = r2(Math.max(0, Math.min(baht * (o.feeRate ?? 0), top - total)));
  return { items, total, fee, net: Math.max(0, r2(baht - total - fee)) };
}
