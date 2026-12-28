/**
 * 329차 — 물방울 섬의 별장 1층 (319차 마지막 진주의 섬을 겪은 사람이 다시 찾는 곳)
 *   섬에 내리면 경호원이 나가라고 하고(25초), 별장에 들어가면 주인이 나가라고 한다(16초). 떠나지 않거나 먼저 치면 싸움.
 *   여기 사람은 모두 제 집에 있던 사람이다 — 하나마다 악업. 대신 주머니가 조금 두둑하고, 주인은 드물게 진주 목걸이 · 금시계를 떨어뜨린다.
 *   틀은 도시 인스턴스(cityinst.ts)의 것 · 드나드는 곳은 섬뿐 (main.ts villa… · world.ts vl…)
 */
import type { CiDef, CiFoeDef, CiMob, CiPlan, CiWallCtx } from './cityinst.ts';
import type { Furn } from './zone.ts';
import type { FCtx } from './furn120.ts';
import type { Look } from './character.ts';
import type { Lang } from './i18n.ts';

export const VILLA_ID = 'dxVilla', VILLA_KIND = 'villa329';
/** 다시 찾을 때의 뱃삯 (달러 — 길을 아는 배라 기름값만) · 섬 · 별장에서 나가라고 하고 기다려 주는 초 */
export const ISLE_BACK_USD = 80, ISLE_WARN_S = 25, VILLA_WARN_S = 16;
/** 다시 찾은 섬의 경호원이 서 있는 자리 */
export const ISLE_POSTS: [key: string, i: number, j: number][] = [['isleg', 34, 23], ['isleb', 34, 26], ['islep', 28, 25], ['isleg', 23, 25], ['islec', 21, 25]];
/** 주머니 돈 (바트) · 주인이 드물게 떨어뜨리는 것 */
export const VILLA_CASH: Record<string, [number, number]> = { vlowner: [900, 1800], vllady: [260, 520], vlguest: [180, 380], vlbutler: [90, 180], vlcook: [70, 150], vlguard: [60, 120] };
export const ISLE_CASH: [number, number] = [40, 90];
export const VILLA_RARE: [key: string, p: number][] = [['pearlnecklace', 0.04], ['goldwatch', 0.04]];

export const VILLA_FOES: Record<string, CiFoeDef> = {
  vlowner: { hp: 980, wp: 'pistol', look: 'owner', speed: 0.94, dmg: [18, 26], rate: 1.35, size: 1.06, gang: 'guard' },
  vllady: { hp: 430, wp: 'knife', look: 'lady', speed: 1.06, dmg: [11, 17], rate: 0.85, gang: 'guard' },
  vlguest: { hp: 460, wp: 'umbrella', look: 'guest', speed: 1, dmg: [10, 16], rate: 0.95, gang: 'guard' },
  vlbutler: { hp: 640, wp: 'rapier', look: 'butler', speed: 1.06, dmg: [15, 22], rate: 0.8, gang: 'guard' },
  vlcook: { hp: 620, wp: 'knife', look: 'cook', speed: 1.02, dmg: [15, 23], rate: 0.8, gang: 'guard' },
  vlguard: { hp: 580, wp: 'pistol', look: 'guard', speed: 1.02, dmg: [14, 21], rate: 1.4, gang: 'guard' },
};
const W = 23, H = 15;
function plan(): CiPlan {
  const furn: Furn[] = [], F = (i: number, j: number, w: number, d: number, h: number, kind: string, v = 0) => furn.push({ i, j, w, d, h, kind, v });
  // 뒤 벽: 책장 · 진주 진열장 · 벽난로 · 포도주장 / 가운데: 소파와 낮은 상 · 그랜드 피아노 / 왼쪽: 긴 식탁 / 오른쪽 앞: 큰 수족관 · 야자
  F(1, 1, 4, 1, 72, 'bookwall', 2); F(6, 1, 2, 1, 44, 'vlpearl'); F(9, 1, 4, 1, 60, 'vlfire'); F(14, 1, 3, 1, 58, 'wineshelf'); F(18, 1, 1, 1, 74, 'grandclock'); F(20, 1, 1, 1, 30, 'orchid'); F(21, 1, 1, 1, 44, 'potpalm');
  F(8, 4, 6, 5, 0, 'vlrug'); F(8, 5, 1, 3, 14, 'homesofa', 1); F(10, 5, 2, 1, 12, 'vltable'); F(13, 5, 1, 3, 14, 'homesofa', 1);
  F(1, 5, 2, 5, 22, 'vldine'); F(17, 4, 3, 3, 26, 'vlpiano'); F(17, 10, 4, 1, 46, 'vlaqua'); F(1, 12, 1, 1, 44, 'potpalm'); F(5, 13, 3, 1, 20, 'vlbar'); F(21, 13, 1, 1, 30, 'orchid');
  const M = (l: [string, number, number][]): CiMob[] => l.map(([key, i, j], k) => ({ id: `v${k}`, key, i, j }));
  return { W, H, floor: 'vlmarble', wall: '#ece6da', trim: '#c9a23e', furn, exit: { i: 12, j: 13 }, fromBelow: { i: 12, j: 12 },
    mobs: M([['vlowner', 11, 3], ['vllady', 14, 3], ['vlguest', 9, 8], ['vlbutler', 7, 3], ['vlcook', 4, 7], ['vlguard', 16, 8], ['vlguard', 15, 12]]) };
}
const EXTRA: Record<string, number> = { vlfire: 26, vldine: 16, vlpiano: 22, vlaqua: 8, vlpearl: 8, vlbar: 20, vltable: 10 };
function drawFurn(kind: string, c: FCtx): boolean {
  if (!kind.startsWith('vl')) return false;
  const { g, P, poly, box, i, j, i1, j1, night } = c;
  let sd = 71 + i * 37 + j * 53; const rr = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  const oval = (x: number, y: number, rx: number, ry: number, col: string) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fill(); };
  const line = (a: [number, number], b: [number, number], col: string, w = 1) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); };
  const onF = (x0: number, x2: number, z0: number, z1: number, col: string, a = 1, y = j1 + 0.01) => poly([P(x0, y, z0), P(x2, y, z0), P(x2, y, z1), P(x0, y, z1)], col, a);
  const onS = (y0: number, y2: number, z0: number, z1: number, col: string, a = 1, x = i1 + 0.01) => poly([P(x, y0, z0), P(x, y2, z0), P(x, y2, z1), P(x, y0, z1)], col, a);
  const top = (x0: number, y0: number, x2: number, y2: number, z: number, col: string, a = 1) => poly([P(x0, y0, z), P(x2, y0, z), P(x2, y2, z), P(x0, y2, z)], col, a);
  const glow = (x: number, y: number, r: number, col: string, a: number) => { g.save(); g.translate(x, y); g.scale(1, 0.55); const gr = g.createRadialGradient(0, 0, 0, 0, 0, r); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = a; g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.restore(); };
  switch (kind) {
    case 'vlrug': // 짜임 무늬 양탄자
      top(i + 0.2, j + 0.45, i1 - 0.2, j1 - 0.4, 0.4, '#7a2430'); top(i + 0.38, j + 0.63, i1 - 0.38, j1 - 0.58, 0.5, '#c9a23e'); top(i + 0.46, j + 0.71, i1 - 0.46, j1 - 0.66, 0.6, '#8e2c3a');
      for (let q = 0; q < 7; q++) for (let r = 0; r < 5; r++) { const x = i + 0.8 + q * 0.73, y = j + 1.05 + r * 0.73; top(x - 0.13, y - 0.13, x + 0.13, y + 0.13, 0.7, (q + r) % 2 ? '#e0c27a' : '#22405a'); }
      for (let q = 0; q < 30; q++) { const y = j + 0.47 + q * 0.14; line(P(i + 0.2, y, 0.5), P(i + 0.08, y, 0.3), '#e8dcc0', 0.8); line(P(i1 - 0.2, y, 0.5), P(i1 - 0.08, y, 0.3), '#e8dcc0', 0.8); }
      return true;
    case 'vltable': { // 유리 상: 금빛 다리 · 잔 둘 · 펼친 잡지 · 대추야자 접시
      for (const [x, y] of [[i + 0.12, j + 0.15], [i1 - 0.12, j + 0.15], [i + 0.12, j1 - 0.15], [i1 - 0.12, j1 - 0.15]] as const) line(P(x, y, 0), P(x, y, 11), '#c9a23e', 1.6);
      top(i + 0.02, j + 0.05, i1 - 0.02, j1 - 0.05, 11, 'rgba(190,222,226,0.72)'); line(P(i + 0.02, j1 - 0.05, 11), P(i1 - 0.02, j1 - 0.05, 11), '#eafcff', 1);
      { const [x, y] = P(i + 0.55, j + 0.5, 12); oval(x, y, 9, 4.5, '#f2ead8'); for (let q = 0; q < 7; q++) oval(x - 5 + rr() * 10, y - 1.5 - rr() * 2, 2, 1.3, q % 2 ? '#5a2e16' : '#74401e'); }
      for (const [x, y] of [[i + 1.2, j + 0.3], [i + 1.55, j + 0.7]] as const) { const [a, b] = P(x, y, 12); line([a, b], [a, b - 5], '#dfeef2', 1); oval(a, b - 8, 2.6, 3.4, 'rgba(236,200,110,0.85)'); } return true; }
    case 'vlpearl': { // 진주 진열장: 검은 벨벳 위의 진주 줄 · 옛 진주 배 사진
      box(i + 0.05, j + 0.08, i1 - 0.05, j1 - 0.05, 0, 20, '#6a4a2a', '#4e341c', '#3c2814'); onF(i + 0.15, i1 - 0.15, 3, 17, '#5a3c20', 1, j1 - 0.04);
      top(i + 0.12, j + 0.14, i1 - 0.12, j1 - 0.12, 20.5, '#14121a'); for (let q = 0; q < 26; q++) { const t = q / 25, x = i + 0.3 + t * 1.4, y = j + 0.4 + Math.sin(t * Math.PI) * 0.36, [a, b] = P(x, y, 22); oval(a, b, 2, 2, '#f4efe4'); oval(a - 0.6, b - 0.7, 0.7, 0.7, '#ffffff'); }
      poly([P(i + 0.08, j1 - 0.08, 20), P(i1 - 0.08, j1 - 0.08, 20), P(i1 - 0.08, j1 - 0.08, 42), P(i + 0.08, j1 - 0.08, 42)], '#cfe8ee', 0.2); poly([P(i1 - 0.08, j + 0.12, 20), P(i1 - 0.08, j1 - 0.08, 20), P(i1 - 0.08, j1 - 0.08, 42), P(i1 - 0.08, j + 0.12, 42)], '#cfe8ee', 0.28);
      top(i + 0.08, j + 0.12, i1 - 0.08, j1 - 0.08, 42, 'rgba(230,248,252,0.35)'); for (const [a, b] of [[P(i + 0.08, j1 - 0.08, 20), P(i + 0.08, j1 - 0.08, 42)], [P(i1 - 0.08, j1 - 0.08, 20), P(i1 - 0.08, j1 - 0.08, 42)], [P(i + 0.08, j1 - 0.08, 42), P(i1 - 0.08, j1 - 0.08, 42)]] as const) line(a, b, '#c9a23e', 1.2);
      { const [x, y] = P(i + 1, j + 0.5, 24); glow(x, y, 40, 'rgba(255,250,230,0.9)', night ? 0.5 : 0.28); } return true; }
    case 'vlfire': { // 벽난로: 흰 대리석 선반 · 금빛 안쪽 · 낮게 타는 불 · 위에 섬을 그린 유화
      box(i, j + 0.05, i1, j1 - 0.1, 0, 40, '#f8f4ea', '#e2dccf', '#cfc8b9'); box(i - 0.1, j, i1 + 0.1, j1 + 0.02, 40, 44, '#ffffff', '#ece6d8', '#d8d0c0'); onF(i + 0.8, i1 - 0.8, 0, 30, '#c9a23e', 1, j1 - 0.09); onF(i + 0.92, i1 - 0.92, 0, 28, '#1c1210', 1, j1 - 0.085);
      for (let q = 0; q < 5; q++) { const [x, y] = P(i + 1.25 + q * 0.38, j1 - 0.12, 3); oval(x, y - 6 - (q % 2) * 4, 4, 9 + (q % 2) * 3, '#e8641a'); oval(x, y - 4, 2.4, 6, '#ffc04a'); } for (let q = 0; q < 3; q++) { const [x, y] = P(i + 1.3 + q * 0.6, j1 - 0.1, 2); oval(x, y, 9, 2.6, '#3a2416'); }
      { const [x, y] = P(i + 2, j1 + 0.4, 0); glow(x, y, 84, 'rgba(255,170,80,0.95)', night ? 0.5 : 0.26); }
      for (const q of [0.4, 3.5]) { const [x, y] = P(i + q, j + 0.5, 44); g.fillStyle = '#c9a23e'; g.fillRect(x - 1.5, y - 10, 3, 10); oval(x, y - 13, 1.8, 3.6, '#fff0b0'); glow(x, y - 12, 22, 'rgba(255,220,140,0.9)', 0.4); } return true; }
    case 'vldine': { // 긴 식탁: 흰 식탁보 · 여섯 벌의 접시 · 은 촛대 · 반쯤 먹은 생선
      box(i + 0.35, j + 0.1, i1 - 0.35, j1 - 0.1, 0, 19, '#fbf8f0', '#e6dfd0', '#d2cab8'); top(i + 0.25, j, i1 - 0.25, j1, 20, '#ffffff'); for (let q = 0; q < 9; q++) { const y = j + 0.3 + q * 0.55; line(P(i1 - 0.35, y, 19), P(i1 - 0.35, y, 4), '#c8c0ae', 0.7); }
      for (let q = 0; q < 4; q++) for (const x of [i + 0.6, i1 - 0.6]) { const [a, b] = P(x, j + 0.75 + q * 1.15, 21); oval(a, b, 7, 3.6, '#e8e2d4'); oval(a, b, 5, 2.5, '#ffffff'); line([a + 8, b - 2], [a + 11, b + 1], '#c0c8cc', 1); line([a - 8, b - 2], [a - 11, b + 1], '#c0c8cc', 1); if (q === 1) oval(a, b - 1, 3.4, 1.4, '#d8743a'); }
      { const [a, b] = P(i + 1, j + 2.5, 21); oval(a, b, 14, 6, '#d8dee0'); oval(a, b - 2, 10, 3.4, '#9aa8ae'); g.fillStyle = '#9aa8ae'; g.beginPath(); g.moveTo(a + 9, b - 2); g.lineTo(a + 15, b - 6); g.lineTo(a + 15, b + 2); g.fill(); for (let q = 0; q < 5; q++) line([a - 5 + q * 3, b - 4], [a - 5 + q * 3, b], '#eef2f2', 0.8); oval(a - 8, b - 3, 0.9, 0.9, '#1a1a1e'); }
      for (const y of [j + 1.3, j + 3.9]) { const [a, b] = P(i + 1, y, 21); line([a, b], [a, b - 12], '#c8d0d4', 2); for (const d of [-6, 0, 6]) { line([a, b - 8], [a + d, b - 12], '#c8d0d4', 1.2); g.fillStyle = '#fbf8f0'; g.fillRect(a + d - 1, b - 18, 2, 6); oval(a + d, b - 20, 1.3, 2.6, '#ffdc8a'); } glow(a, b - 14, 40, 'rgba(255,220,150,0.9)', night ? 0.4 : 0.2); } return true; }
    case 'vlpiano': { // 그랜드 피아노: 검은 옻칠 · 열린 뚜껑 · 흰 건반 · 펼친 악보
      for (const [x, y] of [[i + 0.3, j + 0.5], [i1 - 0.3, j + 0.5], [i + 1.4, j1 - 0.4]] as const) { const a = P(x, y, 0), b = P(x, y, 15); line(a, b, '#0c0c10', 4); oval(a[0], a[1], 2.4, 1.4, '#c9a23e'); }
      const sh = (z: number): [number, number][] => [P(i + 0.1, j + 0.1, z), P(i1 - 0.1, j + 0.1, z), P(i1 - 0.1, j + 0.9, z), P(i1 - 0.5, j + 1.6, z), P(i1 - 0.9, j + 2.3, z), P(i + 1.2, j1 - 0.1, z), P(i + 0.4, j1 - 0.25, z), P(i + 0.1, j + 2, z)];
      const a = sh(15), b = sh(25); for (let q = 0; q < a.length; q++) { const n = (q + 1) % a.length; poly([a[q], a[n], b[n], b[q]], q > 4 ? '#17171d' : '#24242c'); } poly(b, '#2e2e38'); poly(sh(25.4).map(([x, y]) => [x * 1, y - 0.4] as [number, number]), '#3a3020', 0.85);
      for (let q = 0; q < 14; q++) line(P(i + 0.5 + q * 0.16, j + 0.7, 26), P(i + 0.5 + q * 0.1, j + 2.4, 26), 'rgba(220,190,110,0.55)', 0.6);
      poly([P(i + 0.1, j + 0.1, 26), P(i + 0.1, j + 2.2, 26), P(i + 0.2, j + 2.6, 54), P(i + 0.2, j + 0.2, 60)], '#0e0e13'); poly([P(i + 0.14, j + 0.3, 30), P(i + 0.14, j + 1.0, 30), P(i + 0.2, j + 1.0, 56), P(i + 0.2, j + 0.4, 57)], 'rgba(255,255,255,0.12)');
      top(i + 0.3, j - 0.02, i1 - 0.3, j + 0.32, 25.8, '#fbf8f0'); for (let q = 0; q < 24; q++) { const x = i + 0.34 + q * 0.097; if (q % 7 !== 2 && q % 7 !== 6) top(x + 0.05, j - 0.02, x + 0.1, j + 0.18, 26.2, '#101014'); } return true; }
    case 'vlaqua': { // 벽 같은 수족관: 산호 · 줄무늬 물고기 · 푸른 빛이 바닥에 번진다
      box(i + 0.03, j + 0.08, i1 - 0.03, j1 - 0.06, 0, 12, '#3a2c1c', '#5a4228', '#46321c'); onF(i + 0.06, i1 - 0.06, 12, 42, '#0e5a7a', 1, j1 - 0.05); onS(j + 0.12, j1 - 0.08, 12, 42, '#0a4660', 1, i1 - 0.02); onF(i + 0.06, i1 - 0.06, 30, 42, '#1e86a4', 0.55, j1 - 0.045); onF(i + 0.06, i1 - 0.06, 12, 15, '#d8c48e', 1, j1 - 0.04);
      for (let q = 0; q < 13; q++) { const [x, y] = P(i + 0.3 + rr() * 3.4, j1 - 0.04, 15), hh = 5 + rr() * 11, col = ['#e8647a', '#f0a04a', '#b878d8', '#6ac88a', '#f0d46a'][q % 5]; g.strokeStyle = col; g.lineWidth = 2; for (const d of [-3, 0, 3]) { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + d, y - hh * 0.5, x + d * 1.6, y - hh); g.stroke(); } }
      for (let q = 0; q < 12; q++) { const [x, y] = P(i + 0.4 + rr() * 3.2, j1 - 0.03, 20 + rr() * 18), s = rr() < 0.5 ? -1 : 1, col = ['#ffb03a', '#f4f4f0', '#5ad0e8', '#f06a5a'][q % 4]; oval(x, y, 4, 2.2, col); g.fillStyle = col; g.beginPath(); g.moveTo(x - 3 * s, y); g.lineTo(x - 7 * s, y - 2.4); g.lineTo(x - 7 * s, y + 2.4); g.fill(); g.fillStyle = '#101418'; g.fillRect(x + 1.6 * s, y - 1, 1, 1); if (q % 2) { g.fillStyle = 'rgba(20,20,30,0.7)'; g.fillRect(x - 0.6, y - 2, 1, 4); } }
      for (let q = 0; q < 16; q++) { const [x, y] = P(i + 0.3 + rr() * 3.5, j1 - 0.03, 18 + rr() * 22); oval(x, y, 0.8, 0.8, 'rgba(230,250,255,0.7)'); } box(i, j + 0.05, i1, j1 - 0.03, 42, 46, '#6a5030', '#4e381e', '#3c2a14');
      { const [x, y] = P((i + i1) / 2, j1 + 0.7, 0); glow(x, y, 96, 'rgba(90,210,235,0.9)', night ? 0.5 : 0.24); } return true; }
    case 'vlbar': { // 이동식 술 수레
      box(i + 0.05, j + 0.15, i1 - 0.05, j1 - 0.1, 3, 6, '#c9a23e', '#a8842c', '#8a6a20'); box(i + 0.05, j + 0.15, i1 - 0.05, j1 - 0.1, 17, 20, '#e0bc58', '#b8902e', '#9a7622'); for (const x of [i + 0.12, i1 - 0.12]) line(P(x, j1 - 0.12, 0), P(x, j1 - 0.12, 20), '#c9a23e', 1.6);
      for (let q = 0; q < 9; q++) { const [x, y] = P(i + 0.3 + q * 0.3, j + 0.45, 20), col = ['#7a3a12', '#2a5a3a', '#c8a050', '#5a1a2a', '#dfe8ea'][q % 5]; g.fillStyle = col; g.fillRect(x - 2, y - 11, 4, 11); g.fillRect(x - 0.8, y - 15, 1.8, 5); g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(x - 1.4, y - 10, 1, 7); g.fillStyle = '#f2ead8'; g.fillRect(x - 2, y - 6, 4, 2.4); } return true; }
  }
  return false;
}
/** 벽: 바닥에서 천장까지의 창 — 창밖은 바다와 잔디 · 금빛 살 · 모서리의 긴 커튼 · 유화 */
function drawWalls(c: CiWallCtx) {
  const { g, P, poly, W: w, H: h, WALL, night } = c;
  const onR = (x0: number, x2: number, z0: number, z1: number, col: string, a = 1) => poly([P(x0, 1, z0), P(x2, 1, z0), P(x2, 1, z1), P(x0, 1, z1)], col, a);
  const onL = (y0: number, y2: number, z0: number, z1: number, col: string, a = 1) => poly([P(1, y0, z0), P(1, y2, z0), P(1, y2, z1), P(1, y0, z1)], col, a);
  onR(1, w - 1, 0, WALL - 2, '#efe9dd'); onL(1, h - 1, 0, WALL - 2, '#e0d9cb'); onR(1, w - 1, 0, 6, '#d2c8b4'); onL(1, h - 1, 0, 6, '#c4baa6'); onR(1, w - 1, WALL - 7, WALL - 2, '#fbf8f0'); onL(1, h - 1, WALL - 7, WALL - 2, '#eee8dc'); onR(1, w - 1, WALL - 9, WALL - 7, '#c9a23e'); onL(1, h - 1, WALL - 9, WALL - 7, '#b08c30');
  const sky = night ? ['#101c3c', '#0c2a48', '#0a3a52'] : ['#a8dcf0', '#4ab2cc', '#2a8eae'];
  const win = (Q: typeof onR, a: number, b: number) => { Q(a, b, 8, WALL - 12, '#c9a23e'); Q(a + 0.08, b - 0.08, 10, WALL - 14, sky[0]); Q(a + 0.08, b - 0.08, 10, 52, sky[1]); Q(a + 0.08, b - 0.08, 10, 36, sky[2]); Q(a + 0.08, b - 0.08, 10, 18, night ? '#24402a' : '#7aa84e'); for (let k = 0; k < 5; k++) Q(a + 0.3 + k * 0.5, a + 0.62 + k * 0.5, 40 - k * 3, 41 - k * 3, 'rgba(255,255,255,0.5)'); const m = (a + b) / 2; Q(m - 0.04, m + 0.04, 10, WALL - 14, '#c9a23e'); Q(a + 0.08, b - 0.08, 60, 61.6, '#c9a23e'); };
  win(onL, 1.6, 4.6); win(onL, 5.4, 8.4); win(onL, 9.2, 12.2); win(onR, 19, 21.8);
  for (const y of [1.3, 4.75, 8.55, 12.35]) for (let k = 0; k < 4; k++) onL(y + k * 0.12, y + k * 0.12 + 0.07, 6, WALL - 10, k % 2 ? '#8a6a4a' : '#a07e5a');
  // 벽난로 위의 유화: 물방울 모양 섬과 진주 배
  onR(9.8, 12.2, 66, 96, '#c9a23e'); onR(9.9, 12.1, 68, 94, '#3a86a0'); onR(9.9, 12.1, 84, 94, '#f0c88a'); { const [x, y] = P(11, 1.02, 80); g.save(); g.translate(x, y); g.transform(1, 0.5, 0, 1, 0, 0); g.fillStyle = '#e8d3a2'; g.beginPath(); g.ellipse(2, 2, 16, 5, 0, 0, 7); g.fill(); g.fillStyle = '#4e7a3a'; g.beginPath(); g.ellipse(6, 0, 7, 3, 0, 0, 7); g.fill(); g.fillStyle = '#f8f4e8'; g.beginPath(); g.moveTo(-20, 3); g.lineTo(-20, -8); g.lineTo(-11, 2); g.fill(); g.fillStyle = '#5a3a20'; g.fillRect(-23, 3, 13, 2); g.restore(); }
  for (const u of [5.4, 8.5, 13.5, 17.4]) { const [x, y] = P(u, 1.05, 74); g.fillStyle = '#c9a23e'; g.fillRect(x - 1.5, y - 3, 4, 8); g.fillStyle = '#fff4d0'; g.fillRect(x - 2.5, y - 9, 6, 6); const gr = g.createRadialGradient(x, y - 6, 0, x, y - 6, 44); gr.addColorStop(0, 'rgba(255,230,170,0.8)'); gr.addColorStop(1, 'rgba(255,230,170,0)'); g.save(); g.globalAlpha = night ? 0.5 : 0.24; g.fillStyle = gr; g.fillRect(x - 46, y - 52, 92, 92); g.restore(); }
}
const LK = (cols: Look['cols'], o: Partial<Look> = {}): Look => ({ sex: o.sex ?? 'm', build: o.build ?? 1, skin: o.skin ?? 1, hair: o.hair ?? 0, hairColor: o.hairColor ?? 0, top: 0, bottom: 0, outfit: o.outfit, cols } as Look);
const look = (_d: CiFoeDef, key: string, seed: number): Look => key === 'vlowner' ? LK({ 3: '#f2ece0', 4: '#d8ceb8', 5: '#7a5a32', 10: '#c9a23e' }, { build: 2, skin: 1, hair: 1 })
  : key === 'vllady' ? LK({ 3: '#8a2a4a', 4: '#6a1e38', 5: '#c9a23e' }, { sex: 'f', build: 0, skin: 0, hair: 3, hairColor: 1 }) : key === 'vlguest' ? LK({ 3: '#e8d8e0', 4: '#2a2c36', 5: '#141416' }, { skin: 2, hair: 5, hairColor: 2 })
  : key === 'vlbutler' ? LK({ 3: '#1c1c22', 4: '#16161a', 5: '#0e0e10', 10: '#f4f1e8' }, { build: 0, skin: 0, hair: 1, hairColor: 3 }) : key === 'vlcook' ? LK({ 3: '#f8f6f0', 4: '#3a3e48', 5: '#1a1a1e', 7: '#ffffff' }, { build: 2, skin: 2, hair: 5, outfit: 'apron' })
  : LK({ 3: '#23262e', 4: '#1c1e24', 5: '#101012' }, { build: 1 + (seed % 2), skin: seed % 3, hair: [0, 5][seed % 2] });

// ───────── 글 ─────────
export interface Villa329 {
  boatOpt: string; boatAsk: string; boatGo: string; boatNo: string; boatPoor: string;
  door: string; doorIn: string; doorNo: string; doorShut: string;
  /** 섬 경호원 · 별장 주인: 처음 말 → 절반이 지나서 → 마지막 */ isleWarn: string[]; isleHalf: string[]; isleLast: string[]; homeWarn: string[]; homeHalf: string[]; homeLast: string[];
  isleToast: string; homeToast: string; hitToast: string; empty: string; left: string;
}
export const X329V: Record<Lang, Villa329> = {
  ko: {
    boatOpt: '물방울 섬으로 다시', boatAsk: '그 섬이요? 이제 눈 감고도 갑니다. 기름값만 주세요. {p}. 대신 오래는 못 기다려요. 거기 사람들이 배를 좋아하지 않거든요.', boatGo: '간다 ({p})', boatNo: '그만둔다', boatPoor: '바다는 외상이 없어요. 모터도 그렇고요.',
    door: '유리문이 손가락 한 마디쯤 열려 있다. 안에서 피아노 소리가 난다. 들어가면 남의 집이다.', doorIn: '들어간다', doorNo: '물러난다', doorShut: '안에서 잠갔다. 지금은 열리지 않는다.',
    isleWarn: ['거기 서세요. 개인 소유의 섬입니다. 배로 돌아가세요.', '손님 명단에 없는 얼굴이네요. 돌아가 주시죠.', '또 오셨네. 이번엔 삽이 없군요. 그래도 나가세요.'], isleHalf: ['좋게 말할 때 가시죠. 배가 아직 있잖아요.', '모래에 발자국 더 남기지 마세요.', '팀장님이 시계를 보고 계십니다.'], isleLast: ['시간 다 됐습니다.', '그럼 우리 방식으로 하죠.', '셋. 둘. 하나.'],
    homeWarn: ['누구지? 초대장은 내가 직접 쓰는데 자네 이름은 쓴 기억이 없군. 나가게.', '여긴 박물관이 아니야. 내 집이지. 문은 들어온 쪽에 있네.', '피아노가 멈췄군. 자네 때문이야. 나가 주게.'], homeHalf: ['집사, 손님이 귀가 어두운가 봐.', '정중한 건 여기까지네.', '양탄자에서 내려오게. 그건 자네보다 나이가 많아.'], homeLast: ['그래, 소란을 원했군.', '치우게.', '생선이 식기 전에 끝내지.'],
    isleToast: '경호원이 나가라고 한다. {s}초 안에 배로 돌아가지 않으면 싸움이 난다', homeToast: '집주인이 나가라고 한다. {s}초 안에 문으로 나가지 않으면 싸움이 난다', hitToast: '남의 집에서 먼저 손을 댔다. 모두가 덤빈다',
    empty: '빈 집이다. 피아노 뚜껑만 열려 있다.', left: '섬에서 물러났다',
  },
  th: {
    boatOpt: 'กลับไปเกาะหยดน้ำ', boatAsk: 'เกาะนั้นเหรอ ตอนนี้หลับตาก็ไปถึง ขอแค่ค่าน้ำมัน {p} แต่รอนานไม่ได้นะ คนที่นั่นไม่ค่อยชอบเรือ', boatGo: 'ไป ({p})', boatNo: 'ไม่ไป', boatPoor: 'ทะเลไม่ให้ติดหนี้ เครื่องยนต์ก็เหมือนกัน',
    door: 'ประตูกระจกแง้มอยู่ราวหนึ่งข้อนิ้ว ข้างในมีเสียงเปียโน ถ้าเข้าไปก็คือบ้านคนอื่น', doorIn: 'เข้าไป', doorNo: 'ถอยออกมา', doorShut: 'ล็อกจากข้างใน ตอนนี้เปิดไม่ได้',
    isleWarn: ['หยุดตรงนั้น เกาะนี้เป็นของส่วนตัว กลับไปที่เรือซะ', 'หน้านี้ไม่มีในรายชื่อแขก เชิญกลับ', 'มาอีกแล้วเหรอ คราวนี้ไม่มีพลั่ว แต่ก็ต้องออกไปอยู่ดี'], isleHalf: ['ไปตอนที่ยังพูดดี ๆ เถอะ เรือยังจอดอยู่นี่', 'อย่าทิ้งรอยเท้าบนทรายเพิ่มอีก', 'หัวหน้าทีมกำลังดูนาฬิกาอยู่'], isleLast: ['หมดเวลาแล้ว', 'งั้นเอาแบบของเรา', 'สาม สอง หนึ่ง'],
    homeWarn: ['ใครกัน บัตรเชิญฉันเขียนเอง จำไม่ได้ว่าเขียนชื่อเธอ ออกไป', 'ที่นี่ไม่ใช่พิพิธภัณฑ์ นี่บ้านฉัน ประตูอยู่ทางที่เธอเข้ามา', 'เปียโนหยุดแล้ว เพราะเธอนั่นแหละ ออกไปเถอะ'], homeHalf: ['พ่อบ้าน แขกคนนี้คงหูไม่ค่อยดี', 'ความสุภาพหมดแค่นี้', 'ลงจากพรมผืนนั้น มันแก่กว่าเธออีก'], homeLast: ['ได้ อยากให้วุ่นวายสินะ', 'เก็บกวาดซะ', 'จบก่อนปลาจะเย็นก็แล้วกัน'],
    isleToast: 'บอดี้การ์ดไล่ให้ออกไป ถ้าไม่กลับไปที่เรือใน {s} วินาที จะมีเรื่อง', homeToast: 'เจ้าของบ้านไล่ให้ออกไป ถ้าไม่ออกทางประตูใน {s} วินาที จะมีเรื่อง', hitToast: 'ลงมือก่อนในบ้านคนอื่น ทุกคนพุ่งเข้ามา',
    empty: 'บ้านว่างเปล่า มีแต่ฝาเปียโนที่เปิดอยู่', left: 'ถอยออกจากเกาะแล้ว',
  },
  en: {
    boatOpt: 'Back to the teardrop island', boatAsk: 'That island? I could find it with my eyes shut now. Just cover the fuel. {p}. I can’t wait long, though. The people there don’t care for boats.', boatGo: 'Go ({p})', boatNo: 'Never mind', boatPoor: 'The sea gives no credit. Neither does the engine.',
    door: 'The glass door is open by a finger’s width. A piano plays inside. Step through and you are in someone’s home.', doorIn: 'Go in', doorNo: 'Step back', doorShut: 'Locked from the inside. It won’t open now.',
    isleWarn: ['Stop there. This is a private island. Go back to your boat.', 'Yours isn’t a face on the guest list. Please leave.', 'You again. No shovel this time. Still, out.'], isleHalf: ['Go while we’re being nice. The boat’s still there.', 'Don’t leave any more footprints in the sand.', 'The chief is looking at his watch.'], isleLast: ['Time’s up.', 'Our way, then.', 'Three. Two. One.'],
    homeWarn: ['And who are you? I write the invitations myself, and I don’t recall your name. Out.', 'This is not a museum. It is my house. The door is where you came in.', 'The piano stopped. That was you. Kindly leave.'], homeHalf: ['Butler, I believe our guest is hard of hearing.', 'That was the last of the manners.', 'Get off the carpet. It is older than you.'], homeLast: ['So it’s trouble you wanted.', 'Clear this away.', 'Let’s finish before the fish gets cold.'],
    isleToast: 'The guards want you gone. Return to the boat within {s} s or there will be a fight', homeToast: 'The owner wants you gone. Leave by the door within {s} s or there will be a fight', hitToast: 'You struck first in someone else’s home. Everyone comes at you',
    empty: 'An empty house. Only the piano lid is open.', left: 'You backed away from the island',
  },
};
const T = (o: { bldg: string; floor: string; in: string[]; title: Record<string, string>; bark: Record<string, string[]>; hurt: string[]; spot: string[] }) => ({ bldg: o.bldg, plate: '', floors: [o.floor], find: [''], findToast: '', locked: '', enterAsk: '', floorIn: [o.in], title: o.title, bark: o.bark, hurt: o.hurt, spot: o.spot, bossDown: '', resetNote: '', floorClear: '', floorLeft: '' });
export const VILLA_DEF: CiDef = {
  id: VILLA_ID, kind: VILLA_KIND, zone: '-', city: 'dubai', floors: 1, boss: '-', poi: 'hotel', plan, foes: VILLA_FOES, look, night: () => false, drawFurn, extra: EXTRA, drawWalls,
  floorsCol: { vlmarble: ['#ebe5d8', '#e2dbcb'] },
  X: {
    ko: T({ bldg: '물방울 섬', floor: '별장 1층', in: ['신발을 벗어야 하나 잠깐 고민한다. 바닥이 너무 희다.', '바다가 창문 하나마다 들어 있다. 창문이 몇 개인지 세다 만다.', '생선 굽는 냄새와 꽃 냄새가 섞여 있다. 부자의 집은 냄새부터 조용하다.'],
      title: { vlowner: '별장 주인', vllady: '별장 안주인', vlguest: '저녁 손님', vlbutler: '집사', vlcook: '요리사', vlguard: '실내 경호원' },
      bark: { vlowner: ['내 집에서!', '저 화병이 자네 연봉이야!', '경호원들은 다 뭐 하나!', '변호사가 셋일세. 셋!'], vllady: ['칼은 요리사만 쓰는 게 아니야!', '이 옷에 피 튀면 알아서 해!', '파티 때부터 이상했어!'], vlguest: ['난 저녁만 먹으러 왔다고!', '우산으로 싸우는 건 처음이야!', '후식도 아직인데!'], vlbutler: ['손님, 이쪽이 출구입니다.', '펜싱은 취미였습니다만.', '은식기는 세어 두었습니다.'], vlcook: ['내 부엌 근처엔 오지 마!', '생선만 써는 칼이 아니야!', '소스가 타잖아!'], vlguard: ['주인님 뒤로!', '실내에선 조용히 끝내자!', '카펫 조심해!'] },
      hurt: ['윽! 카펫에!', '여기까지 배로 네 시간인데!', '아야, 진짜로?', '누가 좀 말려!'], spot: ['침입자다!', '안에 들어왔어!', '문 막아!'] }),
    th: T({ bldg: 'เกาะหยดน้ำ', floor: 'ชั้น 1 ของวิลลา', in: ['ลังเลอยู่ครู่หนึ่งว่าต้องถอดรองเท้าไหม พื้นขาวเกินไป', 'ทะเลอยู่ในหน้าต่างทุกบาน นับไปได้ครึ่งทางก็เลิก', 'กลิ่นปลาย่างปนกลิ่นดอกไม้ บ้านคนรวยเงียบตั้งแต่กลิ่น'],
      title: { vlowner: 'เจ้าของวิลลา', vllady: 'คุณนายของวิลลา', vlguest: 'แขกมื้อค่ำ', vlbutler: 'พ่อบ้าน', vlcook: 'พ่อครัว', vlguard: 'บอดี้การ์ดในบ้าน' },
      bark: { vlowner: ['ในบ้านฉันเนี่ยนะ!', 'แจกันใบนั้นเท่าเงินเดือนเธอทั้งปี!', 'พวกบอดี้การ์ดทำอะไรอยู่!', 'ฉันมีทนายสามคน สามคน!'], vllady: ['มีดไม่ได้มีไว้ให้พ่อครัวคนเดียว!', 'เลือดเปื้อนชุดนี้เมื่อไหร่ เจอดี!', 'สงสัยตั้งแต่งานเลี้ยงแล้ว!'], vlguest: ['ฉันแค่มากินข้าวเย็น!', 'เพิ่งเคยสู้ด้วยร่ม!', 'ของหวานยังไม่มาเลย!'], vlbutler: ['ท่านครับ ทางออกอยู่ทางนี้', 'ฟันดาบเป็นแค่งานอดิเรกครับ', 'เครื่องเงินผมนับไว้แล้ว'], vlcook: ['อย่าเข้าใกล้ครัวฉัน!', 'มีดนี้ไม่ได้หั่นแต่ปลา!', 'ซอสไหม้แล้ว!'], vlguard: ['หลบหลังท่าน!', 'ในบ้าน จบให้เงียบ!', 'ระวังพรม!'] },
      hurt: ['โอ๊ย! พรม!', 'นั่งเรือมาที่นี่ตั้งสี่ชั่วโมงนะ!', 'โอ๊ย เอาจริงเหรอ', 'ใครก็ได้ห้ามที!'], spot: ['ผู้บุกรุก!', 'เข้ามาในบ้านแล้ว!', 'ปิดประตู!'] }),
    en: T({ bldg: 'Teardrop Island', floor: 'Villa, ground floor', in: ['For a moment you wonder about taking off your shoes. The floor is too white.', 'There is a piece of sea in every window. You give up counting halfway.', 'Grilled fish and flowers. A rich house is quiet from the smell onward.'],
      title: { vlowner: 'Villa owner', vllady: 'Lady of the villa', vlguest: 'Dinner guest', vlbutler: 'Butler', vlcook: 'Cook', vlguard: 'House guard' },
      bark: { vlowner: ['In my own house!', 'That vase is your yearly salary!', 'What are the guards doing!', 'I have three lawyers. Three!'], vllady: ['Knives aren’t only for the cook!', 'Get blood on this dress and see!', 'I knew something was off since the party!'], vlguest: ['I only came for dinner!', 'First time fighting with an umbrella!', 'We haven’t even had dessert!'], vlbutler: ['The exit is this way, sir or madam.', 'Fencing was only a hobby.', 'I have counted the silver.'], vlcook: ['Stay away from my kitchen!', 'This knife isn’t just for fish!', 'The sauce is burning!'], vlguard: ['Behind you, boss!', 'Indoors, so keep it quiet!', 'Mind the carpet!'] },
      hurt: ['Ugh! The carpet!', 'It’s four hours here by boat!', 'Ow, seriously?', 'Somebody stop this!'], spot: ['Intruder!', 'They’re inside!', 'Block the door!'] }),
  },
};
