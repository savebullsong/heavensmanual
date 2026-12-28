/**
 * 331차 지옥 16층 지워진 문패길 — 집 안 (장사꾼의 집 여덟 · 모라의 집 · 빈집 여섯 갈래)
 *   20세기 단칸집: 시멘트 바닥 봉당 하나와 장판 깐 방. 벽지는 누렇고, 가구를 떼어 간 자리만 색이 다르다.
 *   틀은 도시 인스턴스(cityinst.ts)의 벽 · 가구 그림 고리만 빌린다 — 싸우는 곳이 아니라 드나드는 방이라 inst 는 없다 (나가면 골목).
 */
import type { CiDef, CiWallCtx, CiPlan } from './cityinst.ts';
import { finalize, TYPES, type Furn, type InteriorInfo, type Zone } from './zone.ts';
import type { FCtx } from './furn120.ts';
import type { House16 } from './hell16.ts';
import type { Inn16 } from './inn334.ts';

export const H16_KIND = 'h16';
export interface H16Info { role: House16; v: number; k: number; /** 334차 빈집에 든 이들 */ inn?: Inn16 }
const W = 12, H = 9;
/** 장사꾼이 서는 자리 · 모라의 집에 쓰러진 사람들 */
export const H16_VEND: [number, number] = [6, 3];
export const MORA_DEAD: [i: number, j: number, rot: number][] = [[3, 4, 1], [5, 5, -1], [7, 3, 1], [8, 6, -1], [4, 7, 1], [9, 4, 1], [6, 7, -1], [2, 6, -1], [9, 7, 1], [5, 3, -1], [7, 5, 1]];
const SHELF: Partial<Record<House16, number>> = { trader: 0, medic: 1, arms: 2, butcher: 3, water: 4, junk: 5, hotel: 6, smith: 7 };

function furnOf(role: House16, v: number): Furn[] {
  const f: Furn[] = [], F = (i: number, j: number, w: number, d: number, h: number, kind: string, vv = 0) => f.push({ i, j, w, d, h, kind, v: vv });
  F(1, 7, 10, 1, 0, 'h6step');
  const s = SHELF[role];
  if (s !== undefined) { // 장사꾼의 집: 뒤 벽 진열장 둘 · 낮은 셈대 · 난로 · 장부상
    F(2, 1, 3, 1, 58, 'h6shelf', s); F(7, 1, 3, 1, 58, 'h6shelf', s + 10); F(1, 3, 1, 3, 20, 'h6count', s); F(10, 3, 1, 1, 30, 'h6stove'); F(10, 5, 1, 2, 24, 'h6stack', s); F(5, 1, 1, 1, 40, 'h6tv', v);
    if (role === 'hotel') { F(8, 4, 2, 2, 1, 'h6bed', 1); F(3, 5, 2, 2, 1, 'h6bed', 2); } else F(4, 5, 2, 2, 1, 'h6mat', s);
    return f;
  }
  if (role === 'mora') { F(1, 1, 3, 2, 30, 'h6kitchen'); F(5, 1, 2, 1, 26, 'h6steam', 0); F(8, 1, 3, 1, 56, 'h6shelf', 8); F(1, 4, 1, 2, 24, 'h6steam', 1); F(10, 5, 1, 2, 14, 'h6boxes', 1); return f; }
  // 빈집 여섯 갈래: 텅 빈 방 · 차려 놓고 떠난 밥상 · 깔린 이부자리 · 키 재던 방 · 싸다 만 이삿짐 · 전기가 끊긴 방
  if (v === 0) { F(9, 1, 2, 1, 26, 'h6boxes', 0); F(3, 3, 1, 1, 1, 'h6paper'); F(7, 5, 1, 1, 1, 'h6paper', 1); }
  else if (v === 1) { F(5, 3, 2, 2, 11, 'h6meal'); F(1, 1, 3, 1, 62, 'h6chest', 0); F(9, 1, 1, 1, 40, 'h6tv', 1); F(9, 5, 1, 1, 1, 'h6paper'); }
  else if (v === 2) { F(3, 3, 2, 3, 1, 'h6bed', 0); F(6, 3, 2, 3, 1, 'h6bed', 3); F(8, 1, 3, 1, 62, 'h6chest', 1); F(10, 4, 1, 1, 30, 'h6stove', 1); }
  else if (v === 3) { F(1, 1, 2, 1, 26, 'h6desk'); F(5, 4, 1, 1, 1, 'h6toys'); F(8, 1, 3, 1, 62, 'h6chest', 0); F(7, 5, 1, 1, 1, 'h6paper', 1); }
  else if (v === 4) { F(1, 1, 3, 2, 34, 'h6boxes', 2); F(6, 1, 2, 1, 26, 'h6boxes', 0); F(9, 3, 2, 2, 30, 'h6boxes', 3); F(4, 5, 1, 1, 1, 'h6paper'); }
  else { F(5, 1, 1, 1, 40, 'h6tv', 2); F(1, 3, 1, 2, 24, 'h6stack', 5); F(7, 3, 2, 2, 11, 'h6meal', 1); F(9, 1, 2, 1, 26, 'h6boxes', 0); }
  return f;
}
export function h16Zone(role: House16, v: number, k: number, name: string, from: InteriorInfo['from'], inn?: Inn16): Zone {
  const furn = furnOf(role, v), TI = (x: string) => TYPES.indexOf(x as never), tiles = new Uint8Array(W * H);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) tiles[j * W + i] = i === 0 || j === 0 ? TI('block') : i === W - 1 || j === H - 1 ? TI('void') : TI('walk');
  for (const f of furn) if (f.h > 2) for (let j = f.j; j < f.j + f.d; j++) for (let i = f.i; i < f.i + f.w; i++) tiles[j * W + i] = TI('block');
  const exit = { i: 6, j: H - 2 };
  const info = { kind: H16_KIND, rest: false, name, floor: role === 'empty' || role === 'mora' ? 'h6mudo' : 'h6lino', wall: '#a8946c', trim: '#5a4630', exit, furn, from, seats: [], hellFloor: 16, h16: { role, v, k, inn }, ...(inn ? { mobs: true, hellFight: true } : {}) } as unknown as InteriorInfo;
  return finalize({ id: `in-h16-${k}`, W, H, tiles, buildings: [], props: [], lanes: [], door: exit, spawn: { i: exit.i, j: exit.j - 1 }, interior: info });
}
export const h16Of = (info: InteriorInfo | undefined): H16Info | undefined => (info as { h16?: H16Info } | undefined)?.h16;

function drawFurn(kind: string, c: FCtx): boolean {
  if (!kind.startsWith('h6')) return false;
  const { g, P, poly, box, i, j, i1, j1, v } = c;
  let sd = 91 + i * 37 + j * 53 + v * 7; const rr = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  const oval = (x: number, y: number, rx: number, ry: number, col: string) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fill(); };
  const line = (a: [number, number], b: [number, number], col: string, w = 1) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); };
  const onF = (x0: number, x2: number, z0: number, z1: number, col: string, a = 1, y = j1 + 0.01) => poly([P(x0, y, z0), P(x2, y, z0), P(x2, y, z1), P(x0, y, z1)], col, a);
  const onS = (y0: number, y2: number, z0: number, z1: number, col: string, a = 1, x = i1 + 0.01) => poly([P(x, y0, z0), P(x, y2, z0), P(x, y2, z1), P(x, y0, z1)], col, a);
  const top = (x0: number, y0: number, x2: number, y2: number, z: number, col: string, a = 1) => poly([P(x0, y0, z), P(x2, y0, z), P(x2, y2, z), P(x0, y2, z)], col, a);
  const glow = (x: number, y: number, r: number, col: string, a: number) => { g.save(); g.translate(x, y); g.scale(1, 0.55); const gr = g.createRadialGradient(0, 0, 0, 0, 0, r); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = a; g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.restore(); };
  const sit = (x: number, y: number, z: number) => P(x, y, z);
  /** 진열장 한 칸의 물건 (장사마다) */
  const ware = (s: number, x: number, z: number) => {
    const [a, b] = P(x, j1 - 0.25, z), q = rr();
    if (s === 0) { if (q < 0.35) { g.fillStyle = ['#b8432e', '#3a6a7a', '#c8a04a'][Math.floor(rr() * 3)]; g.fillRect(a - 4, b - 9, 8, 9); g.fillStyle = 'rgba(255,255,255,0.3)'; g.fillRect(a - 4, b - 9, 2, 9); } else if (q < 0.7) { oval(a, b - 4, 5, 5, ['#8a6a4a', '#7a7a80'][Math.floor(rr() * 2)]); oval(a - 1.5, b - 5.5, 1.6, 1.4, '#d8c8a8'); } else { g.fillStyle = '#d8ccb0'; g.fillRect(a - 5, b - 4, 10, 4); g.fillStyle = '#6a4a2a'; g.fillRect(a - 5, b - 2, 10, 1); } }
    else if (s === 1) { const col = ['#5a2e16', '#2a5a3a', '#c8c0a0', '#6a3a5a'][Math.floor(rr() * 4)]; g.fillStyle = col; g.fillRect(a - 2.5, b - 9, 5, 9); g.fillRect(a - 1.2, b - 12, 2.4, 3); g.fillStyle = '#f0e6cc'; g.fillRect(a - 2.5, b - 6, 5, 3); g.fillStyle = '#c83a2a'; g.fillRect(a - 0.5, b - 5.6, 1, 2.2); g.fillRect(a - 1.2, b - 5, 2.4, 1); }
    else if (s === 2) { if (q < 0.5) line([a - 5, b - 1], [a + 4, b - 12], '#c8ccd0', 2); else { g.fillStyle = '#6a4a2a'; g.fillRect(a - 5, b - 7, 10, 7); g.fillStyle = '#8a9098'; for (let k = 0; k < 4; k++) g.fillRect(a - 4 + k * 2.4, b - 11, 1.2, 5); } }
    else if (s === 3) { line([a, b - 15], [a, b - 11], '#c0c4c8', 1.4); oval(a, b - 5, 4.5, 7, ['#a83a34', '#8a2a2a', '#c86a5a'][Math.floor(rr() * 3)]); oval(a - 1, b - 7, 1.6, 3.4, '#f0d0c0'); }
    else if (s === 4) { oval(a, b - 5, 5.5, 5.5, ['#3a5a6a', '#5a7a86', '#2e4a5a'][Math.floor(rr() * 3)]); oval(a, b - 10, 3, 1.4, '#a8d0d8'); oval(a - 2, b - 6, 1.2, 2, 'rgba(255,255,255,0.5)'); }
    else if (s === 5) { g.strokeStyle = ['#8a8278', '#a8603a', '#5a5048'][Math.floor(rr() * 3)]; g.lineWidth = 1.6; for (let k = 0; k < 4; k++) { g.beginPath(); g.ellipse(a, b - 2 - k * 2.4, 4, 1.6, 0, 0, 7); g.stroke(); } if (q < 0.4) { g.fillStyle = '#6a3a22'; g.fillRect(a - 5, b - 3, 11, 3); } }
    else if (s === 6) { if (q < 0.5) { g.fillStyle = ['#b86a7a', '#6a7ab8', '#c8b06a'][Math.floor(rr() * 3)]; g.fillRect(a - 7, b - 5, 14, 5); g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(a - 7, b - 5, 14, 1.4); } else { line([a, b - 12], [a, b - 8], '#c8a04a', 1); oval(a, b - 7, 2, 2, '#e0b84a'); g.fillStyle = '#e0b84a'; g.fillRect(a - 0.7, b - 6, 1.4, 5); } }
    else if (s === 7) { line([a - 4, b - 1], [a + 3, b - 10], '#7a5a3a', 2); g.fillStyle = '#5a6068'; g.fillRect(a, b - 13, 7, 4); if (q < 0.4) oval(a - 4, b - 3, 3, 3, '#3a3e44'); }
    else { oval(a, b - 2, 6, 3, '#e8e2d2'); oval(a, b - 3, 4.4, 2, '#c8c0ae'); if (q < 0.5) oval(a, b - 5, 6, 3, '#f4efe2'); }
  };
  switch (kind) {
    case 'h6step': // 봉당: 문 앞의 낮은 시멘트 바닥 · 벗어 놓은 신발
      top(i, j, i1, j1, 0.3, '#5e574f'); for (let k = 0; k < 26; k++) { const x = i + rr() * (i1 - i - 0.3), y = j + rr() * 0.9; top(x, y, x + 0.1 + rr() * 0.3, y + 0.05, 0.4, k % 2 ? '#4a443e' : '#6e665c'); } onF(i, i1, 0, 0.4, '#3a342e'); line(P(i, j, 1), P(i1, j, 1), '#3a2a1a', 2.4); line(P(i, j, 2.2), P(i1, j, 2.2), '#7a5a3a', 1.6);
      for (const [x, y, col] of [[i + 0.7, j + 0.35, '#2a2422'], [i + 1.0, j + 0.42, '#2a2422'], [i + 7.9, j + 0.4, '#c8b89a'], [i + 8.2, j + 0.3, '#c8b89a']] as const) { const [a, b] = P(x, y, 1); g.save(); g.translate(a, b); g.rotate(0.45); g.fillStyle = col; g.beginPath(); g.ellipse(0, 0, 5.5, 2.5, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(0,0,0,0.5)'; g.beginPath(); g.ellipse(-1.6, 0, 2.6, 1.3, 0, 0, 7); g.fill(); g.restore(); } return true;
    case 'h6shelf': { // 진열장: 나무 짜임 · 네 층 · 장사마다의 물건
      const s = v % 10; box(i + 0.03, j + 0.05, i1 - 0.03, j1 - 0.12, 0, 56, '#5a3e26', '#3c2818', '#2e1e12'); onF(i + 0.12, i1 - 0.12, 4, 53, '#1c120c', 1, j1 - 0.11);
      for (let n = 0; n < 4; n++) { const z = 5 + n * 12.4; onF(i + 0.1, i1 - 0.1, z - 1.6, z, '#7a5836', 1, j1 - 0.1); const m = s === 3 ? 6 : 8; for (let k = 0; k < m; k++) if (rr() < 0.88) ware(s, i + 0.3 + (k * (i1 - i - 0.6)) / (m - 1), z); }
      for (let k = 1; k < 3; k++) onF(i + k * ((i1 - i) / 3) - 0.03, i + k * ((i1 - i) / 3) + 0.03, 3, 54, '#6a4a2e', 1, j1 - 0.09); onF(i + 0.03, i1 - 0.03, 53, 56, '#7a5836', 1, j1 - 0.1); if (v >= 10) { const [a, b] = P(i + 1.5, j + 0.5, 56); g.fillStyle = '#8a6a42'; g.fillRect(a - 12, b - 9, 24, 9); g.fillStyle = '#c8b088'; g.fillRect(a - 1, b - 9, 2, 9); } return true; }
    case 'h6count': { // 셈대: 주판 · 외상 장부 · 돈통
      box(i + 0.1, j + 0.05, i1 - 0.1, j1 - 0.05, 0, 18, '#7a5836', '#5a3e26', '#46301c'); for (let k = 1; k < 4; k++) onS(j + k * 0.75 - 0.02, j + k * 0.75 + 0.02, 1, 17, '#2e1e12', 1, i1 - 0.09); top(i + 0.05, j, i1 - 0.05, j1, 19, '#8a6844');
      { const [a, b] = sit(i + 0.5, j + 0.6, 20); g.save(); g.translate(a, b); g.transform(1, 0.5, -1, 0.5, 0, 0); g.fillStyle = '#3a2416'; g.fillRect(-7, -4, 14, 8); for (let k = 0; k < 6; k++) { g.fillStyle = '#c8a878'; g.fillRect(-6 + k * 2.2, -3, 1.4, 1.4); g.fillRect(-6 + k * 2.2, 0.4 + (k % 2), 1.4, 1.4); } g.restore(); } { const [a, b] = sit(i + 0.5, j + 1.5, 20); poly([[a - 11, b], [a, b - 5], [a + 11, b], [a, b + 5]], '#e8dcbc'); line([a - 5, b], [a + 2, b + 3], '#6a5a42', 1); line([a - 3, b - 2], [a + 4, b + 1], '#b83a2a', 1); }
      { const [a, b] = sit(i + 0.5, j + 2.4, 20); g.fillStyle = '#4a5a4a'; g.fillRect(a - 8, b - 9, 16, 9); g.fillStyle = '#6a7a66'; g.fillRect(a - 8, b - 9, 16, 2); g.fillStyle = '#e0b84a'; g.fillRect(a - 1, b - 5, 3, 3); } return true; }
    case 'h6stove': { // 연탄난로 · 주전자 · 연통 (v 1 꺼졌다)
      const [a, b] = P(i + 0.5, j + 0.5, 0); oval(a, b, 14, 7, '#2a2220'); g.fillStyle = '#4a443e'; g.fillRect(a - 9, b - 24, 18, 24); g.fillStyle = '#6a625a'; g.fillRect(a - 9, b - 24, 5, 24); oval(a, b, 9, 4, '#4a443e'); oval(a, b - 24, 10, 4.6, '#5a524a'); oval(a, b - 24, 6, 2.6, v ? '#1a1412' : '#ff7a2a'); g.fillStyle = v ? '#141010' : '#ffb04a'; g.fillRect(a - 4, b - 8, 8, 4);
      g.fillStyle = '#6a6258'; g.fillRect(a + 4, b - 74, 5, 50); g.fillRect(a + 4, b - 76, 26, 5); if (!v) { oval(a - 1, b - 30, 8, 6, '#a8a49a'); oval(a - 3, b - 32, 3, 2.4, '#e0dcd0'); line([a + 6, b - 31], [a + 12, b - 36], '#a8a49a', 2.4); g.strokeStyle = '#3a3430'; g.lineWidth = 1.4; g.beginPath(); g.arc(a - 1, b - 35, 6, Math.PI, 0); g.stroke(); glow(a, b, 30, 'rgba(255,140,60,0.9)', 0.4); } return true; }
    case 'h6tv': { // 다리 달린 텔레비전 (v 2 = 꺼졌다 · 그 밖은 지지직)
      box(i + 0.1, j + 0.15, i1 - 0.1, j1 - 0.15, 9, 34, '#7a5836', '#5a3e26', '#46301c'); for (const x of [i + 0.18, i1 - 0.18]) line(P(x, j1 - 0.2, 9), P(x, j1 - 0.2, 0), '#3a2818', 2.2); onF(i + 0.16, i + 0.7, 13, 31, '#1a1814', 1, j1 - 0.14); onF(i + 0.19, i + 0.67, 14.5, 29.5, v % 3 === 2 ? '#2a3230' : '#b8c8c8', 1, j1 - 0.13); if (v % 3 !== 2) for (let k = 0; k < 46; k++) { const x = i + 0.2 + rr() * 0.42, z = 15 + rr() * 13; onF(x, x + 0.05, z, z + 1, rr() < 0.5 ? '#4a5a5a' : '#f0fafa', 0.9, j1 - 0.12); }
      for (let k = 0; k < 3; k++) { const [a, b] = P(i + 0.8, j1 - 0.13, 27 - k * 5); oval(a, b, 1.8, 2, '#c8b080'); } { const [a, b] = P(i + 0.45, j + 0.5, 34); line([a, b], [a - 9, b - 18], '#a8a8a8', 1.2); line([a, b], [a + 10, b - 16], '#a8a8a8', 1.2); } return true; }
    case 'h6stack': { // 구석에 쌓은 짐 (장사마다): 포대 · 약장 · 화살통 · 뼈 양동이 · 물동이 · 고철 · 이불 · 숯
      const s = v; for (let k = 0; k < 3; k++) { const y = j + 0.4 + k * 0.6, [a, b] = P(i + 0.5, y, 0); if (s === 0 || s === 7) { oval(a, b - 7, 12, 9, s === 7 ? '#2a2624' : '#a89068'); oval(a - 3, b - 10, 5, 4, s === 7 ? '#4a4440' : '#c8b088'); line([a - 3, b - 15], [a + 3, b - 15], '#6a4a2a', 2); } else if (s === 1) { g.fillStyle = '#6a4a2e'; g.fillRect(a - 11, b - 22 + k * 2, 22, 22); for (let q = 0; q < 6; q++) { g.fillStyle = '#8a6844'; g.fillRect(a - 9 + (q % 3) * 6.4, b - 19 + Math.floor(q / 3) * 9 + k * 2, 5.4, 7); g.fillStyle = '#e0b84a'; g.fillRect(a - 7 + (q % 3) * 6.4, b - 16 + Math.floor(q / 3) * 9 + k * 2, 1.6, 1.6); } } else if (s === 2) { g.fillStyle = '#5a3e26'; g.fillRect(a - 5, b - 18, 10, 18); for (let q = 0; q < 5; q++) { line([a - 4 + q * 2, b - 18], [a - 6 + q * 3, b - 30], '#c8a878', 1); g.fillStyle = '#e8e0cc'; g.fillRect(a - 7 + q * 3, b - 32, 2, 4); } } else if (s === 3) { g.fillStyle = '#7a7a78'; g.fillRect(a - 8, b - 13, 16, 13); oval(a, b - 13, 8, 3.6, '#5a1a18'); for (let q = 0; q < 4; q++) line([a - 5 + q * 3, b - 12], [a - 7 + q * 4, b - 22], '#e8dcc4', 2); } else if (s === 4) { oval(a, b - 9, 10, 10, '#3a5a6a'); oval(a - 3, b - 12, 3, 4, '#6a92a2'); oval(a, b - 18, 6, 2.6, '#a8d0d8'); } else if (s === 5) { for (let q = 0; q < 5; q++) line([a - 9 + rr() * 5, b - 2 - q * 4], [a + 5 + rr() * 6, b - 6 - q * 4], ['#8a4a2a', '#7a7a80', '#5a5048'][q % 3], 2.6); } else { g.fillStyle = ['#b86a7a', '#6a7ab8', '#c8b06a'][k]; g.fillRect(a - 12, b - 9 - k * 6, 24, 8); g.fillStyle = 'rgba(255,255,255,0.3)'; g.fillRect(a - 12, b - 9 - k * 6, 24, 2); } } return true; }
    case 'h6mat': top(i + 0.05, j + 0.05, i1 - 0.05, j1 - 0.05, 0.5, '#b8a06a'); for (let k = 0; k < 13; k++) line(P(i + 0.1 + k * 0.145, j + 0.05, 0.7), P(i + 0.1 + k * 0.145, j1 - 0.05, 0.7), k % 2 ? '#a08a56' : '#c8b480', 1.4); for (const y of [j + 0.05, j1 - 0.13]) top(i + 0.05, y, i1 - 0.05, y + 0.08, 0.8, '#7a2a34'); return true; // 돗자리
    case 'h6bed': { // 이부자리 (v 갈래): 요 · 누비이불 · 베개
      const col = ['#8a3a4a', '#4a5a8a', '#6a7a4a', '#a8783a'][v % 4]; top(i + 0.08, j + 0.05, i1 - 0.08, j1 - 0.05, 1.2, '#e0d8c4'); top(i + 0.05, j + 0.75, i1 - 0.05, j1 - 0.05, 2.2, col); onF(i + 0.05, i1 - 0.05, 0.4, 2.2, '#2a1a1c', 0.6, j1 - 0.04); for (let a = 0; a < 6; a++) for (let b = 0; b < 6; b++) { const x = i + 0.2 + a * 0.3, y = j + 0.9 + b * ((j1 - j - 1.05) / 6); if (x < i1 - 0.2) top(x, y, x + 0.13, y + 0.12, 2.5, (a + b) % 2 ? '#e8d0a0' : '#f4ead8', 0.75); } top(i + 0.05, j + 0.75, i1 - 0.05, j + 1.0, 2.6, '#f4efe4'); { const [a, b] = P(i + (i1 - i) / 2, j + 0.42, 3); oval(a, b, 16, 6.4, '#f0ead8'); oval(a, b - 1, 12, 4, '#fffaf0'); g.fillStyle = '#c84a3a'; g.fillRect(a - 15, b - 1, 3, 3); g.fillRect(a + 12, b - 1, 3, 3); } return true; }
    case 'h6meal': { // 차려 놓고 떠난 밥상: 밥그릇 셋 · 국 · 식은 찌개 · 젓가락 (v 1 = 엎어졌다)
      for (const [x, y] of [[i + 0.3, j + 0.3], [i1 - 0.3, j + 0.3], [i + 0.3, j1 - 0.3], [i1 - 0.3, j1 - 0.3]] as const) line(P(x, y, 0), P(x, y, 8), '#3a2416', 2.6); const [a, b] = P(i + 1, j + 1, 9); oval(a, b + 2, 40, 20, '#3a2014'); oval(a, b, 40, 20, '#6a3a22'); oval(a, b, 36, 17.6, '#7e4a2c');
      const bowl = (x: number, y: number, r: number, c1: string, c2: string) => { oval(x, y, r, r * 0.55, c1); oval(x, y - 1.6, r * 0.82, r * 0.42, c2); }; if (v) { bowl(a - 12, b + 3, 7, '#d8d0c0', '#5a4a3a'); g.fillStyle = '#c8bca0'; g.beginPath(); g.ellipse(a + 12, b - 1, 9, 4, 0.5, 0, 7); g.fill(); oval(a + 16, b + 5, 12, 5, 'rgba(90,40,20,0.7)'); } else { bowl(a - 20, b - 2, 7, '#e8e2d4', '#f8f4ea'); bowl(a + 18, b - 4, 7, '#e8e2d4', '#f8f4ea'); bowl(a + 2, b + 11, 7, '#e8e2d4', '#f8f4ea'); bowl(a, b - 3, 10, '#4a3a34', '#8a3a1e'); for (const [x, y] of [[-8, 8], [12, 6], [-6, -11], [9, -12]] as const) bowl(a + x, b + y, 4.6, '#d8d0c0', ['#6a8a3a', '#c84a2a', '#c8a84a'][Math.abs(x) % 3]); } line([a - 28, b + 3], [a - 14, b + 8], '#c8a878', 1.2); line([a - 27, b + 5], [a - 13, b + 10], '#c8a878', 1.2); return true; }
    case 'h6chest': { // 자개 박은 옷장 · 위에 갠 이불 (v 1 = 문이 열린 채 비었다)
      box(i + 0.03, j + 0.05, i1 - 0.03, j1 - 0.1, 0, 58, '#3a1a16', '#2a100e', '#1e0b0a'); for (let k = 0; k < 3; k++) { const x0 = i + 0.1 + k * ((i1 - i - 0.2) / 3), x1 = x0 + (i1 - i - 0.2) / 3 - 0.05; onF(x0, x1, 4, 54, v && k === 1 ? '#080404' : '#381612', 1, j1 - 0.09); if (!(v && k === 1)) { for (let q = 0; q < 14; q++) { const x = x0 + 0.1 + rr() * (x1 - x0 - 0.2), z = 8 + rr() * 40; const [a, b] = P(x, j1 - 0.08, z); oval(a, b, 2.4, 1.4, ['#c8e8e0', '#e8d0e8', '#d8f0c8'][q % 3]); if (q % 3 === 0) line([a, b], [a + 5, b - 6], '#a8d0c8', 1); } onF((x0 + x1) / 2 - 0.02, (x0 + x1) / 2 + 0.02, 24, 32, '#e0b84a', 1, j1 - 0.07); } }
      if (!v) for (let k = 0; k < 3; k++) { const [a, b] = P(i + 1.4, j + 0.5, 58 + k * 6); g.fillStyle = ['#a83a4a', '#4a6a9a', '#c8a04a'][k]; g.beginPath(); g.ellipse(a, b - 2, 26 - k * 2, 8, 0.12, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,0.25)'; g.beginPath(); g.ellipse(a - 6, b - 4, 14, 3.4, 0.12, 0, 7); g.fill(); } return true; }
    case 'h6boxes': { // 노끈으로 묶은 이삿짐 상자 · 붉은 딱지
      const n = v >= 2 ? 6 : 3; for (let k = 0; k < n; k++) { const wv = 0.75 + rr() * 0.3, x = i + 0.05 + (k % 3) * ((i1 - i - wv) / 2.2) * (n > 3 ? 1 : 1), y = j + 0.08 + (n > 3 && k > 2 ? 0 : 0.0), z = k > 2 ? 17 : 0, hh = 13 + rr() * 5; if (x + wv > i1) continue; const c0 = ['#a8845a', '#94724a', '#b8946a'][k % 3]; box(x, y, x + wv, Math.min(j1 - 0.06, y + 0.85), z, z + hh, c0, '#8a6a42', '#6e5232'); onF(x + wv / 2 - 0.03, x + wv / 2 + 0.03, z, z + hh, '#d8c8a0', 1, Math.min(j1 - 0.05, y + 0.86)); if (k % 2 === 0) onF(x + 0.08, x + 0.3, z + 3, z + 10, '#c83a2a', 1, Math.min(j1 - 0.04, y + 0.87)); } if (v === 3) { const [a, b] = P(i + 1.4, j + 1.5, 0); oval(a, b - 8, 16, 11, '#7a2a44'); oval(a - 4, b - 12, 7, 5, '#a84a62'); g.fillStyle = '#a84a62'; g.fillRect(a - 3, b - 22, 6, 6); } return true; }
    case 'h6kitchen': { // 모라의 부엌: 아궁이 둘 · 큰 솥 · 도마와 칼 · 밀가루
      box(i + 0.03, j + 0.05, i1 - 0.03, j1 - 0.08, 0, 24, '#7a6a58', '#5e5042', '#483c32'); for (const x of [i + 0.8, i + 2.1]) { onF(x - 0.3, x + 0.3, 2, 14, '#120a08', 1, j1 - 0.07); const [q, z] = P(x, j1 - 0.06, 4); oval(q, z - 2, 6, 6, '#e8541a'); oval(q, z, 3.4, 4, '#ffc850'); const [a, b] = P(x, j + 0.8, 25); oval(a, b, 19, 9.5, '#2a2624'); oval(a, b - 3, 17, 8, '#4a4440'); oval(a, b - 4, 14, 6.4, x < i + 1 ? '#d8cbb0' : '#8a4a2a'); } { const [a, b] = P(i + 1.45, j1 - 0.35, 25); g.fillStyle = '#c8a878'; g.save(); g.translate(a, b); g.transform(1, 0.5, -1, 0.5, 0, 0); g.fillRect(-9, -5, 18, 10); g.fillStyle = '#d0d4d8'; g.fillRect(-6, -2, 9, 4); g.fillStyle = '#3a2a1a'; g.fillRect(3, -1, 4, 2); g.restore(); } { const [a, b] = P(i + 1.5, j1 + 0.5, 0); glow(a, b, 74, 'rgba(255,140,60,0.9)', 0.38); } return true; }
    case 'h6steam': { // 대나무 찜통 탑: 김이 오른다
      box(i + 0.05, j + 0.08, i1 - 0.05, j1 - 0.08, 0, 14, '#8a6844', '#6a4e30', '#523a22'); const n = v ? 2 : 3; for (let q = 0; q < n; q++) { const [x, y] = v ? P(i + 0.5, j + 0.5 + q * 0.9, 14) : P(i + 0.4 + q * 0.62, j + 0.5, 14), m = 3 + ((q + v) % 2); for (let k = 0; k < m; k++) { oval(x, y - k * 6, 12, 6, '#a88048'); g.fillStyle = '#c89e60'; g.fillRect(x - 12, y - 5 - k * 6, 24, 5); g.fillStyle = '#8a6636'; g.fillRect(x - 12, y - 3 - k * 6, 24, 1); oval(x, y - 5 - k * 6, 12, 6, '#d8b878'); } if (q === 0) { for (let k = 0; k < 3; k++) { oval(x - 5 + k * 5, y - 6 - (m - 1) * 6 + (k % 2) * 2, 3.6, 2.6, '#fbf4e4'); } } else { oval(x, y - 6 - (m - 1) * 6, 10, 4.6, '#b89058'); oval(x, y - 8 - (m - 1) * 6, 2, 1.6, '#6a4a26'); } g.globalAlpha = 0.16; for (let k = 0; k < 5; k++) oval(x + Math.sin(k * 1.7) * 5, y - m * 6 - 10 - k * 7, 6 + k * 1.6, 5 + k, '#f4f0e8'); g.globalAlpha = 1; } return true; }
    case 'h6desk': box(i + 0.05, j + 0.08, i1 - 0.05, j1 - 0.12, 14, 19, '#8a6844', '#6a4e30', '#523a22'); for (const x of [i + 0.12, i1 - 0.12]) line(P(x, j1 - 0.16, 14), P(x, j1 - 0.16, 0), '#523a22', 2.6); { const [a, b] = P(i + 0.6, j + 0.5, 20); poly([[a - 12, b], [a, b - 6], [a + 12, b], [a, b + 6]], '#f0e8d0'); line([a - 5, b], [a + 3, b + 4], '#5a6a8a', 1); line([a - 3, b - 2], [a + 5, b + 2], '#5a6a8a', 1); const [q, z] = P(i + 1.5, j + 0.5, 20); g.fillStyle = '#3a6a5a'; g.fillRect(q - 1.4, z - 12, 2.8, 12); poly([[q - 9, z - 12], [q + 9, z - 12], [q + 5, z - 19], [q - 5, z - 19]], '#4a8a72'); oval(q, z, 6, 2.6, '#3a6a5a'); glow(q, z, 34, 'rgba(255,230,160,0.9)', 0.4); } return true; // 앉은뱅이책상과 전등
    case 'h6toys': { const [a, b] = P(i + 0.5, j + 0.5, 0); g.fillStyle = '#c84a3a'; g.fillRect(a - 12, b - 6, 9, 7); g.fillStyle = '#3a6aa0'; g.fillRect(a - 2, b - 7, 8, 7); g.fillStyle = '#e0b84a'; g.fillRect(a - 8, b - 13, 8, 7); oval(a + 12, b, 5, 5, '#c84a3a'); oval(a + 10.6, b - 1.6, 1.6, 1.4, '#ffd0c0'); line([a - 18, b + 5], [a - 6, b + 9], '#8a6a42', 2); return true; } // 나무 토막 · 공
    default: // h6paper: 바닥에 떨어진 독촉장
      for (let k = 0; k < 7; k++) { const [a, b] = P(i + rr(), j + rr(), 0.6); g.save(); g.translate(a, b); g.rotate(rr() * 3); g.scale(1, 0.55); g.fillStyle = k % 3 ? '#e0d6bc' : '#c84a3a'; g.fillRect(-6, -4, 12, 8); g.fillStyle = k % 3 ? '#8a7a62' : '#f0d8c8'; g.fillRect(-4, -2, 8, 1); g.fillRect(-4, 0, 6, 1); g.restore(); } return true;
  }
}
/** 벽: 누런 꽃무늬 벽지 · 물 샌 자국 · 가구가 있던 자리 · 멎은 벽시계 · 찢긴 달력 · 두꺼비집 */
function drawWalls(c: CiWallCtx) {
  const { g, P, poly, W: w, H: h, WALL, info } = c, I = h16Of(info), v = I?.v ?? 0, k0 = I?.k ?? 0;
  let sd = 331 + k0 * 71; const rr = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  const onR = (x0: number, x2: number, z0: number, z1: number, col: string, a = 1) => poly([P(x0, 1, z0), P(x2, 1, z0), P(x2, 1, z1), P(x0, 1, z1)], col, a);
  const onL = (y0: number, y2: number, z0: number, z1: number, col: string, a = 1) => poly([P(1, y0, z0), P(1, y2, z0), P(1, y2, z1), P(1, y0, z1)], col, a);
  const pal = [['#a8946c', '#8e7c58', '#7a4a3a'], ['#8a9a86', '#74846f', '#5a3a4a'], ['#a88a7a', '#8e7264', '#4a5a4a'], ['#9a8e9a', '#807480', '#7a5a2a'], ['#b0a07a', '#968662', '#3a5a6a'], ['#8a8a78', '#727262', '#6a3a2a']][k0 % 6];
  onR(1, w - 1, 0, WALL - 2, pal[0]); onL(1, h - 1, 0, WALL - 2, pal[1]);
  for (let x = 1.25; x < w - 1; x += 0.5) for (let z = 14; z < WALL - 10; z += 13) { const o = (Math.round(x * 2) % 2) * 6; onR(x, x + 0.1, z + o, z + o + 4, pal[2], 0.42); onR(x + 0.03, x + 0.07, z + o - 3, z + o, '#4a5a3a', 0.4); } for (let y = 1.25; y < h - 1; y += 0.5) for (let z = 14; z < WALL - 10; z += 13) { const o = (Math.round(y * 2) % 2) * 6; onL(y, y + 0.1, z + o, z + o + 4, pal[2], 0.34); }
  onR(1, w - 1, 0, 8, '#5a4630'); onL(1, h - 1, 0, 8, '#4a3826'); onR(1, w - 1, WALL - 8, WALL - 2, '#6a563e'); onL(1, h - 1, WALL - 8, WALL - 2, '#584630');
  for (let k = 0; k < 6; k++) { const x = 1.2 + rr() * (w - 3.4), L = 14 + rr() * 34; onR(x, x + 0.5 + rr() * 0.7, WALL - 8 - L, WALL - 8, '#6a4e2a', 0.2); onR(x + 0.1, x + 0.35, WALL - 12 - L, WALL - 8, '#4a3418', 0.18); } // 물 샌 자국
  // 가구를 떼어 간 자리: 벽지 색이 그대로 남았다 (빈집)
  if (I?.role === 'empty') { onR(4.6, 6.6, 8, 58, '#d0bc92', 0.55); onR(7.4, 8.4, 40, 66, '#d0bc92', 0.5); onL(5.2, 7.2, 8, 48, '#b8a67e', 0.5); for (const [a, b] of [[3.2, 60], [9.6, 48]] as const) { onR(a, a + 0.34, b, b + 15, '#c83a2a'); onR(a + 0.05, a + 0.29, b + 9, b + 10.4, '#f0d8b8'); onR(a + 0.05, a + 0.22, b + 6, b + 7.2, '#f0d8b8'); } if (v === 3) for (let k = 0; k < 7; k++) { onR(5.0, 5.3 + (k % 2) * 0.1, 22 + k * 5.5, 23 + k * 5.5, '#3a2a22'); } } // 키를 재던 금
  // 창: 창살 너머 붉은 골목 불빛
  { const a = I?.role === 'mora' ? 5.2 : 3.0; onL(a, a + 1.9, 36, 76, '#3a2a1c'); onL(a + 0.1, a + 1.8, 39, 73, '#241a2a'); onL(a + 0.1, a + 1.8, 39, 52, '#6a2a22', 0.6); onL(a + 0.3, a + 0.6, 60, 64, '#ffb84a', 0.8); for (let k = 1; k < 5; k++) onL(a + k * 0.36, a + k * 0.36 + 0.05, 37, 75, '#0e0a0a'); onL(a + 0.92, a + 0.98, 38, 74, '#3a2a1c'); onL(a, a + 1.9, 55, 57, '#3a2a1c'); }
  { const [x, y] = P(6.5, 1.02, 84); g.save(); g.translate(x, y); g.transform(1, 0.5, 0, 1, 0, 0); g.fillStyle = '#3a2416'; g.fillRect(-9, -9, 18, 28); g.fillStyle = '#e8dcc0'; g.beginPath(); g.arc(0, 0, 7, 0, 7); g.fill(); g.strokeStyle = '#2a1a10'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -5); g.moveTo(0, 0); g.lineTo(3.4, 2); g.stroke(); g.fillStyle = '#c8a04a'; g.beginPath(); g.arc(0, 13, 2.6, 0, 7); g.fill(); g.restore(); } // 멎은 벽시계
  { const [x, y] = P(1.7, 1.02, 74); g.save(); g.translate(x, y); g.transform(1, 0.5, 0, 1, 0, 0); g.fillStyle = '#e8e0cc'; g.fillRect(-8, -10, 16, 20); g.fillStyle = '#a83a2a'; g.fillRect(-8, -10, 16, 5); g.fillStyle = '#6a5a4a'; for (let q = 0; q < 12; q++) g.fillRect(-6 + (q % 4) * 3.4, -3 + Math.floor(q / 4) * 4, 1.8, 1.6); g.fillStyle = pal[0]; g.beginPath(); g.moveTo(8, 10); g.lineTo(-1, 10); g.lineTo(8, 2); g.fill(); g.restore(); } // 찢긴 달력
  onR(10.3, 10.75, 62, 78, '#3a3a3e'); onR(10.35, 10.7, 64, 76, '#5a5a60'); onR(10.48, 10.58, 67, 73, '#c83a2a'); { const a = P(10.52, 1.02, 78), b = P(10.52, 1.02, WALL - 8); g.strokeStyle = '#141010'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); } // 두꺼비집
  { const [x, y] = P(6, 4.6, WALL - 6); g.strokeStyle = '#141010'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x, y - 26); g.lineTo(x, y); g.stroke(); g.fillStyle = '#2a2622'; g.fillRect(x - 2, y, 4, 5); const on = !(I?.role === 'empty' && v === 5); g.fillStyle = on ? '#fff0c0' : '#5a5448'; g.beginPath(); g.arc(x, y + 8, 4, 0, 7); g.fill(); if (on) { const gr = g.createRadialGradient(x, y + 8, 0, x, y + 8, 110); gr.addColorStop(0, 'rgba(255,226,160,0.42)'); gr.addColorStop(1, 'rgba(255,226,160,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y + 8, 110, 0, 7); g.fill(); } } // 알전구
}
const none = (): CiPlan => ({ W, H, floor: 'h6lino', wall: '#a8946c', trim: '#5a4630', furn: [], mobs: [], exit: { i: 6, j: 7 }, fromBelow: { i: 6, j: 6 } });
/** 벽 · 가구 · 바닥 그림만 쓰는 정의 (적 · 말 없음 — 문은 골목의 집들) */
export const H16_DEF: CiDef = {
  id: 'h16', kind: H16_KIND, zone: '-', city: 'bkk', floors: 1, boss: '-', poi: 'hotel', plan: none, foes: {}, look: () => ({}) as never, night: () => true, drawFurn, drawWalls,
  extra: { h6shelf: 14, h6stove: 60, h6tv: 24, h6steam: 60, h6kitchen: 14, h6chest: 24, h6stack: 22, h6boxes: 22, h6meal: 10, h6desk: 22, h6count: 14 },
  floorsCol: { h6lino: ['#9a7a4a', '#8e7042'], h6mudo: ['#7e6a4e', '#746046'] }, X: {} as never,
};
