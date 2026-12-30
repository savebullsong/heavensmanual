/**
 * 342차 해마다 바뀌는 값 — 나라마다의 최저임금 · 세금. 그 나라 시각으로 날짜가 되면 저절로 바뀐다 (배포하지 않아도).
 * 새 값이 고시되면 표에 한 줄만 더한다. (2026년 12월 29일에 확인)
 *
 *  한국     시간급 ₩10,700 (2027-01-01 · 고용노동부 2026-08-05 고시) · 이자 15.4%와 상속세 10~50%는 2026-12-02 통과한 개정세법에서도 그대로
 *  태국     방콕 하루 ฿400 — 2027년 값은 아직 없다 (새 임금위원회가 정하면 bkk에 한 줄) · 이자 15% · 부가세 7%는 2027-09-30까지
 *  홍콩     HK$43.1 (2026-05-01) — 다음 값은 2027-02-28까지 보고서가 나오고 2027-05-01부터
 *  프랑스   €12.51 (2026-12-01 · 법령 2026-1082) — 2027-01-01은 동결 · 이자 단일세 31.4% 그대로
 *  뉴욕시   $17.00 — 물가연동을 멈추는 조건이 채워져 2027-01-01은 동결. 주지사가 2027-03-01 $17.60을 제안했다 (의회를 통과하면 한 줄)
 *           뉴욕주 소득세 5.4% → 5.3% (2027-01-01) · 연방 상속세 면제 $15,480,000 (2027년에 죽은 사람부터 · Rev. Proc. 2026-35)
 *           뉴욕주 상속세 면제는 2027년 값이 아직 나오지 않았다 (지금 $7,350,000)
 *  두바이   외국인에게는 최저임금이 없다 (자국민만 월 AED 6,000) — 처음 일자리 시급 AED 12쯤 · 개인소득세 없음
 *  바바오요 통합 기본임금 · 상속세 표는 ec315.ts (2027년 $500) · 이자 원천징수 3%
 */
import { ecHourly } from './ec315.ts';

export type YearCity = 'bkk' | 'seoul' | 'hk' | 'paris' | 'nyc' | 'dubai' | 'baba';
type Row = [from: string, v: number];
/** 그 나라 시각 (겨울의 시차 — 해가 바뀌는 때를 가른다) */
const TZ: Record<YearCity, number> = { bkk: 7, seoul: 9, hk: 8, paris: 1, nyc: -5, dubai: 4, baba: -5 };
export const dayIn = (c: YearCity, ms = Date.now()) => new Date(ms + TZ[c] * 3600e3).toISOString().slice(0, 10);
const at = (rows: Row[], c: YearCity, ms?: number) => { const d = dayIn(c, ms); let v = rows[0][1]; for (const [from, x] of rows) if (d >= from) v = x; return v; };

/** 시간당 최저임금 (그 나라 돈) */
const WAGES: Record<Exclude<YearCity, 'baba'>, Row[]> = {
  bkk: [['2025-07-01', 400 / 8]],
  seoul: [['2026-01-01', 10_320], ['2027-01-01', 10_700]],
  hk: [['2026-05-01', 43.1]],
  paris: [['2026-06-01', 12.31], ['2026-12-01', 12.51]],
  nyc: [['2026-01-01', 17]],
  dubai: [['2026-01-01', 12]],
};
export const minWage = (c: YearCity, ms?: number): number => c === 'baba' ? ecHourly(ms) : at(WAGES[c], c, ms);

/** 뉴욕의 이자 세금: 연방 22% 구간 + 뉴욕주 + 뉴욕시 3.876% (원천징수 없이 종합과세) */
const NY_STATE: Row[] = [['2026-01-01', 0.054], ['2027-01-01', 0.053]];
export const nycInterest = (ms?: number) => Math.round((0.22 + at(NY_STATE, 'nyc', ms) + 0.03876) * 1000) / 1000;
/** 연방 상속세 · 뉴욕주 상속세의 면제 (달러) */
const US_EST: Row[] = [['2026-01-01', 15_000_000], ['2027-01-01', 15_480_000]], NY_EST: Row[] = [['2026-01-01', 7_350_000]];
export const usExempt = (ms?: number) => at(US_EST, 'nyc', ms);
export const nyExempt = (ms?: number) => at(NY_EST, 'nyc', ms);
