/** 319차: 무기의 최대 내구 배수 — 한 칸 고치는 값은 그대로, 다 닳은 것을 새것처럼 고치는 값도 같은 배수 */
export const WPN_DURA = 2;
/** 닳은 장비의 혼잣말 — 남은 몫이 적을수록 자주 [몫, 가장 짧은 초, 가장 긴 초] */
export const MUTTER: [number, number, number][] = [[0.03, 9, 16], [0.1, 18, 32], [0.25, 40, 75]];
export const mutterGap = (r: number): number => { const m = MUTTER.find((x) => r <= x[0]) ?? MUTTER[2]; return m[1] + Math.random() * (m[2] - m[1]); };
