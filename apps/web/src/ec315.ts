/**
 * 315차 에콰도르(바바오요)의 해마다 바뀌는 값 — 날짜로 고른다 (에콰도르 시각 1월 1일 0시부터).
 * 새해 값이 나오면 EC_YEARS 에 한 줄만 더한다. (2026년 12월 26일에 확인한 값)
 *   sbu  통합 기본임금(월 · 달러): 2026년 482 · 2027년 500 (2026-11-23 공포된 행정명령)
 *   inh  상속세 표(달러): [이 금액부터, 여기까지의 세금, 넘는 몫의 세율] — 2027년 표는 2026-12-22 고시
 */
interface EcYear { sbu: number; inh: [number, number, number][] }
const EC_YEARS: Record<number, EcYear> = {
  2026: { sbu: 482, inh: [[78_527, 0, 0.05], [157_053, 3_926, 0.1], [314_108, 19_632, 0.15], [471_193, 43_195, 0.2], [628_268, 74_609, 0.25], [785_321, 113_873, 0.3], [942_353, 160_982, 0.35]] },
  2027: { sbu: 500, inh: [[80_099, 0, 0.05], [160_196, 4_005, 0.1], [320_394, 20_025, 0.15], [480_623, 44_059, 0.2], [640_842, 76_103, 0.25], [801_038, 116_152, 0.3], [961_213, 164_204, 0.35]] },
};
/** 그날의 값 (표에 없는 해는 가장 가까운 마지막 해) */
export function ecYear(ms = Date.now()): EcYear {
  const y = new Date(ms - 5 * 3600e3).getUTCFullYear(), ys = Object.keys(EC_YEARS).map(Number).sort((a, b) => a - b);
  return EC_YEARS[ys.filter((k) => k <= y).pop() ?? ys[0]];
}
/** 기본 시급 (달러): 월 기본임금 ÷ 240시간 */
export const ecHourly = (ms?: number) => ecYear(ms).sbu / 240;
export function ecInherit(usd: number, ms?: number) { let tax = 0; for (const [from, base, r] of ecYear(ms).inh) if (usd > from) tax = base + (usd - from) * r; return tax; }
/** 글 속의 {ex} = 상속세가 없는 금액 */
export const ecEx = (s: string) => s.replace('{ex}', ecYear().inh[0][0].toLocaleString('en-US'));
