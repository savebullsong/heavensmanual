// 206차 15층 갈라진 우물터: 시계로 정해지는 일 (모두에게 같다) · 물소리꾼 찬샘의 생김새 · 방향 이름 번호
import type { Look } from './character.ts';

/** 떠도는 황혼: 한 시간에 5분 — 몇 분째에 펼지와 자리(씨앗)는 그 시간마다 정해진다 */
export const DUSK_MIN = 5;
const h2 = (a: number, b: number) => { let h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
/** 시험용: true/false 로 강제 (null = 시계대로) */
export let duskForce: boolean | null = null;
export const setDuskForce = (v: boolean | null) => { duskForce = v; };
export function duskSlot(ms = Date.now()) {
  if (duskForce !== null) { const hour = Math.floor(ms / 3600e3); return { hour, on: duskForce, start: ms, end: ms + DUSK_MIN * 60e3, seed: h2(hour, 157) }; }
  const hour = Math.floor(ms / 3600e3), m0 = Math.floor(h2(hour, 151) * (60 - DUSK_MIN)), into = (ms - hour * 3600e3) / 60e3;
  return { hour, on: into >= m0 && into < m0 + DUSK_MIN, start: hour * 3600e3 + m0 * 60e3, end: hour * 3600e3 + (m0 + DUSK_MIN) * 60e3, seed: h2(hour, 157) };
}
/** 칸 좌표의 방향 → 여덟 방위 번호 (0 동(+i) · 1 남동 · 2 남(+j) · 3 남서 · 4 서 · 5 북서 · 6 북 · 7 북동) */
export function dirIndex(dx: number, dy: number) { const a = Math.atan2(dy, dx); return ((Math.round(a / (Math.PI / 4)) % 8) + 8) % 8; }
/** 물소리꾼 찬샘 (전용 몸): 마른 노인 · 흰 상투와 긴 수염 · 등에 넘겨 멘 삿갓 · 허리에 박 호리병 셋 · 옆구리의 놋쇠 귀나팔 · 두 갈래 버들 지팡이 */
export const CHAN_LOOK: Look = { sex: 'm', build: 1, skin: 0, hair: 0, hairColor: 0, top: 0, bottom: 0, outfit: 'chansaem', cols: { 1: '#a8876a', 2: '#ece8e0', 3: '#7a6a50', 4: '#5a4c38', 5: '#b89a60', 6: '#1a1410', 7: '#c8a058', 9: '#c8ae74', 10: '#8a7a5a', 12: '#a8e0f0', 13: '#6a5034', 14: '#c89a3e', 15: '#1a1410' } };
