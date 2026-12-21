/**
 * 257차 현실 선업 혜택 개편 — 천국(과 경계)에서 다시 태어날 때 지난 생의 선업이 다음 생에 남기는 것.
 *
 *  1. 신앙: 지난 생의 선업만큼 다음 생의 몸이 신앙 몇 눈금에서 시작한다 (치명타 · 빛의 막 · 죽을 고비 · 부활)
 *  2. 기부 캐시백: 지난 생에 기부한 돈의 10%를 다음 생 손에 (환생관이 알려 준다 · 지옥에서는 없다)
 *  3. 환생 지원금: 쓰고 남은 선업 5점마다 1달러 (경계에서는 25점마다 — 예전처럼 천국의 다섯 분의 일)
 *  4. 천국에서의 환생: 특성은 마음대로(122차부터) · 힘 · 민첩 · 생명력은 6 이상 · 타고난 체력은 950 이상
 *  5. 환생 쇼핑: 선업을 써서 다음 생에 지니고 가는 것 (아래 KARMA_SHOP)
 */
import { faithCum, FAITH_MAX } from './body238.ts';

/** 다음 생에만 듣는 것 — 그 생(state.lives)이 끝나면 사라진다 */
export type KarmaPerk = 'miracle' | 'contacts' | 'hotel' | 'speed' | 'notary' | 'healthy' | 'hp' | 'charm' | 'angel';
export interface KarmaItem { key: KarmaPerk; cost: number; /** 한 생에 몇 번까지 */ max: number }
/** 값이 낮은 것부터 · 기적권만 여러 장 */
export const KARMA_SHOP: KarmaItem[] = [
  { key: 'miracle', cost: 100, max: 3 },
  { key: 'contacts', cost: 200, max: 1 },
  { key: 'hotel', cost: 300, max: 1 },
  { key: 'speed', cost: 500, max: 1 },
  { key: 'notary', cost: 800, max: 1 },
  { key: 'healthy', cost: 1200, max: 1 },
  { key: 'hp', cost: 2000, max: 1 },
  { key: 'charm', cost: 3000, max: 1 },
  { key: 'angel', cost: 5000, max: 1 },
];
export const karmaItem = (k: string) => KARMA_SHOP.find((x) => x.key === k);

/** 환생 지원금: 천국은 선업 5점마다 1달러 · 경계는 25점마다 1달러 */
export const GRANT_PTS_HEAVEN = 5, GRANT_PTS_OTHER = 25;
/** 기부 캐시백 */
export const CASHBACK = 0.1;
/** 윤회력 한 해 (하루 = 현실 두 시간) */
export const GAME_YEAR_MS = 365 * 7_200_000;
/** 천국에서의 환생: 스탯 · 타고난 체력의 바닥 */
export const HV_STAT_MIN = 6, HV_HP_MIN = 950;
/** 환생 쇼핑의 값 */
export const PERK_HP = 100, PERK_SPEED = 0.02, PERK_CRIT_BASE = 10;
/** 천사 비서가 쓰러지면 다시 나타나기까지 (윤회력 하루) */
export const ANGEL_BACK_MS = 7_200_000;

/** 지난 생의 선업 → 다음 생의 처음 신앙 눈금 (많아야 6 — 나머지는 이번 생의 종교 활동 · 기부로) */
export const FAITH_STEPS = [10, 25, 50, 100, 200, 400];
export function faithFromKarma(good: number): number {
  let n = 0;
  for (const s of FAITH_STEPS) if (good >= s) n++;
  return Math.min(FAITH_MAX, n);
}
/** 그 눈금에서 막 시작하는 쌓인 몫 */
export const faithStartFx = (lv: number) => (lv > 0 ? faithCum(lv) : 0);

/** 천국에서 다시 태어난 몸: 스탯은 6~12 */
export function rollHeavenStats(r = Math.random) {
  const one = () => HV_STAT_MIN + Math.floor(r() * (12 - HV_STAT_MIN + 1));
  return { str: one(), agi: one(), vit: one() };
}
/** 천국에서 다시 태어난 몸의 타고난 체력 폭 — 특성의 폭이 950 아래면 같은 너비로 950부터 (엘리트 901~930 → 950~979) */
export function heavenHpRange([lo, hi]: [number, number]): [number, number] {
  if (lo >= HV_HP_MIN) return [lo, hi];
  return [HV_HP_MIN, Math.max(HV_HP_MIN, HV_HP_MIN + (hi - lo))];
}
/** 쓴 선업 */
export const karmaSpent = (cart: Partial<Record<KarmaPerk, number>>) => KARMA_SHOP.reduce((a, it) => a + it.cost * Math.max(0, cart[it.key] ?? 0), 0);
