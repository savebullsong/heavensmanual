/**
 * 238차 현실의 몸 (육격): 환생할 때 몸이 힘 · 민첩 · 생명력을 1~12 사이에서 무작위로 타고난다.
 * 신앙만은 0에서 — 종교 활동과 기부로만 오른다 (최대 12, 눈금 열둘). 돈으로 하는 기부가 가장 크게 오르게:
 *   서울 물가로 약 1억 원(₩100,000,000 = 250만 바트)이면 12. 물가가 싼 나라의 기부는 그만큼 무겁게 친다 (235차 · 의도된 불평등).
 * 육격은 12까지 스무 날쯤 (251차 — 그 뒤로는 더디게 99까지 · 하루 갈래마다 상한이 있다). 오를 때마다 스탯 한 점.
 * 아프면 스탯이 줄고(나으면 돌아온다), 죽을 날이 가까워지면 조금씩 꺾인다.
 */
import type { Stats } from '../../../packages/shared/src/rules.ts';
import { BODY_CARRY } from '../../../packages/shared/src/rules.ts';

export { BODY_LV_MAX } from '../../../packages/shared/src/rules.ts';
/** 타고나는 스탯의 폭 (힘 · 민첩 · 생명력) */
export const BODY_ROLL: [number, number] = [1, 12];
export type BodySt = { str: number; agi: number; vit: number };
export function rollBodyStats(r = Math.random): BodySt {
  const one = () => BODY_ROLL[0] + Math.floor(r() * (BODY_ROLL[1] - BODY_ROLL[0] + 1));
  return { str: one(), agi: one(), vit: one() };
}

/** 신앙 12에 드는 몫 (서울 물가 기준 바트 — ₩1억) · k번째 눈금은 k에 비례해 무겁다 (첫 눈금 약 ₩128만 · 열두째 약 ₩1,540만) */
export const FAITH_TOTAL = 2_500_000;
export const FAITH_MAX = 12;
const FAITH_C = FAITH_TOTAL / ((FAITH_MAX * (FAITH_MAX + 1)) / 2);
/** 신앙 k까지 쌓인 몫 */
export const faithCum = (k: number) => FAITH_C * (k * (k + 1)) / 2;
/** 쌓인 몫 → 신앙 눈금 · 지금 눈금 안에서 채운 몫 (0~1) */
export function faithOf(fx: number): { lv: number; frac: number; toNext: number } {
  let lv = 0;
  while (lv < FAITH_MAX && fx >= faithCum(lv + 1)) lv++;
  if (lv >= FAITH_MAX) return { lv, frac: 1, toNext: 0 };
  const a = faithCum(lv), b = faithCum(lv + 1);
  return { lv, frac: Math.max(0, Math.min(1, (fx - a) / (b - a))), toNext: Math.max(0, b - fx) };
}
/** 종교 활동 한 번이 쌓는 몫 (서울 물가 바트) — 기도는 윤회력 12일에 한 번 · 경전도 · 봉사는 한 근무마다 */
export const FAITH_PRAY = 10_000, FAITH_READ = 10_000, FAITH_SERVE = 5_000;

/**
 * 253차 현실 피로도 — 윤회력 하루(현실 두 시간)마다 새로. 갈래마다 하루 상한(100%)을 채우면 그 갈래로는 육격이 더 늘지 않는다.
 *   직업: 일한 시간을 일을 바꿔도 합쳐 8시간(SHIFT_SEC) · 육격은 그 안에서만 (시간당 12.5 → 8시간 100)
 *   단련: 운동(1분 3) · 달리기(1초 0.1) · 관장 이기기(60)를 합쳐 270 — 운동만이면 현실 90분
 *   전투: 싸움 · 악업으로 얻는 육격 360
 *   베풂: 기부 · 봉사로 얻는 육격 80 (그래프에는 따로 없다 — 신앙 경험치로 본다)
 *   신앙 경험치: 다음 신앙 눈금까지 채운 몫 (100%면 신앙 +1) — 기부는 한도 없이(서울 물가로 바꾼 바트 그대로) ·
 *     봉사는 하루 8시간까지 (8시간에 FAITH_SERVE, 일한 만큼 고르게 — 예전엔 8시간을 채워야 한꺼번에)
 * 예전(251차)엔 현실 날마다 싸움 900 · 노동 600 · 운동 540 · 기부 200 · 달리기 150 — 윤회력 하루(현실 하루에 열두 번)로 바꾸며 한 번의 몫을 줄였다
 */
export const FAT_CAP = { fight: 360, train: 270, labor: 100, give: 80 } as const;
export type FatKey = keyof typeof FAT_CAP;
export const fatKeyOf = (src: 'fight' | 'labor' | 'gym' | 'give' | 'home' | 'run'): FatKey | null => (src === 'gym' || src === 'run' ? 'train' : src === 'home' ? null : src);

/** 육격 경험치 곡선은 shared rules (BODY12_NEED · 합 46,200): 날마다 갈래 상한(싸움 900 · 노동 600 · 운동 540 · 기부 200 · 달리기 150)을 꾸준히 채우면 3주, 보통 한 달쯤 */

/** 아픈 몸: 스탯이 줄어드는 몫 (0~1) — 감기 · 더위먹음 · 과로 · 열병은 나으면 돌아오고, 병사(죽을 날이 가까운 병)는 점점 꺾인다 */
export const SICK_CUT = { cold: 0.25, heat: 0.3, over: 0.35, fever: 0.2 } as const;
export type Sick238 = keyof typeof SICK_CUT;
/** 죽을 날이 가까워질수록 (병세 0~1) 최대 절반까지 */
export const DYING_CUT = 0.5;
export function cutStats(s: Stats, cut: number): Stats {
  const k = Math.max(0, Math.min(0.9, cut));
  if (k <= 0) return s;
  const c = (v: number) => Math.max(1, Math.round(v * (1 - k)));
  return { str: c(s.str), agi: c(s.agi), vit: c(s.vit), fai: Math.max(0, Math.round(s.fai * (1 - k * 0.5))) }; // 신앙은 덜 꺾인다
}

/** 238차 새 병 — 얼마나 가나 (현실 밀리초) · 윤회력 하루 = 현실 두 시간 */
export const SICK_MS: Record<'cold' | 'heat' | 'over', number> = { cold: 4 * 3600e3, heat: 1.5 * 3600e3, over: 6 * 3600e3 };
/** 과로: 쉬지 않고(잠 · 피로가 다 풀리기 전) 일한 근무가 이만큼 쌓이면 (윤회력 사흘쯤 쉼 없이) */
export const OVERWORK_SHIFTS = 4;
/** 추위에 가볍게 입고 한기를 못 막았을 때 감기 확률 (가볍게 · 따뜻하게) */
export const COLD_CATCH: [number, number] = [0.35, 0.08];
/** 더위: 더운 곳(바깥)에서 오래 있거나 일하면 더위가 쌓이고 (초) — 이만큼이면 주사위 */
export const HEAT_LOAD_SEC = 40 * 60, HEAT_CATCH = 0.4;

/** 238차 현실 싸움: 맨주먹은 약하게 (힘도 반만) · 날붙이는 사람에게 조금 더 — 총은 그대로 (총의 한 발) */
export const FIST_REAL = 0.55, FIST_STR = 0.5, BLADE_HUMAN = 1.2;

/**
 * 257차 현실의 몸이 들 수 있는 무게 — 타고난 힘이 크게 가른다 (영혼처럼 제곱근이 아니라 힘 한 점에 3kg, 15를 넘으면 1.5kg씩).
 *   현실 풀셋(비싼 것으로 약 38kg · 가장 무거운 것으로 약 48kg)을 육격 1에 입으면:
 *   힘 1 · 생명력 6 · 민첩 6 → 34kg (비싼 풀셋 112% · 무거운 풀셋 141% — 걸음이 느려진다) · 힘 3 → 40kg (겨우) · 힘 6 → 49kg (괜찮다) · 힘 12 → 67kg (거뜬하다)
 *   육격 하나마다 +2kg (BODY_CARRY) · 아파서 힘이 줄면 드는 것도 준다 (cutStats를 거친 스탯을 넣는다)
 */
export const BODY_LOAD_BASE = 22;
export function bodyLoadCap(st: { str: number; agi: number; vit: number }, lv: number): number {
  const s = Math.max(0, st.str);
  const sp = s <= 15 ? 3 * s : 45 + 1.5 * (s - 15);
  return BODY_LOAD_BASE + sp + Math.max(0, st.vit) + 0.5 * Math.max(0, st.agi) + (Math.max(1, lv) - 1) * BODY_CARRY;
}
