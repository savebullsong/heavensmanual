/**
 * 308차 공속(공격 속도) — 한곳에서 셈한다.
 *
 * 공속 1.00 = 한손 단검 한 자루를 아무 보탬 없이 휘두를 때 (0.62초에 한 번 · 초당 1.61번).
 *   공속 = 무기의 기본 빠르기 × (1 + 레벨 몫 + 강화 몫 + 장비 몫) × (1 + 위조 '빠른 결재')
 * - 무기의 기본: 한손 1.00 · 쌍검 1.28 · 양손 0.63 · 활 0.69 · 총은 저마다
 * - 레벨: 10레벨마다 1% (1,000레벨이면 +100%)
 * - 강화: 문턱을 넘을 때마다 성큼 — +3 · +6 · +9 · +10 · +12 · +15
 * - 장비: '공격 속도'가 적힌 물건 (에틸라를 +7 · +10 · +12까지 입히면 그 몫이 두 · 세 · 네 배)
 * 한계 2.50 (초당 4번): 활시위를 당겨 놓기까지 0.23초가 걸리고, 서버는 괴물 하나에 초당 6번까지만 믿는다.
 */
/** 공속에 보태진 몫 (영혼 창) */
export interface SpdParts { lv: number; enh: number; acc: number }
/** 공속 1.00의 한 번 (초) */
export const ATK_BASE = 0.62;
export const SPD_CAP = 2.5;
/** 활의 간격 배수 (48차 1.75 → 308차 1.45 — 같은 활을 권속은 1.00으로 쏘고 있었다) · 양손 · 쌍검 */
export const BOW_GAP = 1.45, TWO_GAP = 1.6, DUAL_GAP = 0.78;
/** 레벨 몫 */
export const lvSpd = (lv: number) => Math.min(1, 0.01 * Math.floor(Math.max(0, lv) / 10));
/** 강화 몫: 문턱표 [단계, 몫] */
export const ENH_SPD: readonly [number, number][] = [[3, 0.02], [6, 0.05], [9, 0.1], [10, 0.15], [12, 0.25], [15, 0.5]];
export function enhSpd(enh = 0): number { let v = 0; for (const [at, p] of ENH_SPD) if (enh >= at) v = p; return v; }
/** 다음 문턱 (없으면 null) */
export function nextSpd(enh = 0): [number, number] | null { return ENH_SPD.find(([at]) => at > enh) as [number, number] | undefined ?? null; }
/** 장비 한 점의 몫 (에틸라를 깊이 입히면 배로 뛴다) */
export const itemSpd = (haste = 0, enh = 0) => haste * (enh >= 12 ? 4 : enh >= 10 ? 3 : enh >= 7 ? 2 : 1);
/** 간격 배수: 무기의 간격 배수(양손 · 활 · 총)를 알면 한계(2.50) 안으로 — 셈한 배수를 gear.haste 에 넣는다 */
export function hasteOf(sum: number, gapMul: number, dual = 1): number {
  const m = dual / (1 + Math.max(0, sum));
  return Math.max(1 / (SPD_CAP * gapMul), m);
}
/** 간격(초) → 공속 */
export const spdOf = (gap: number) => ATK_BASE / Math.max(0.01, gap);
export const spdText = (v: number) => v.toFixed(2);
