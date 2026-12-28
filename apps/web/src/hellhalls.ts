// 지옥 마을의 공공 건물 (1배 점 그림)
// · 지옥 은행: 두꺼운 돌 금고 건물, 돌 아치 문틀 속 쇠띠 두 짝 나무문(17차), 문 위의 큰 노전 문장, 창살 창, 문 옆 돌화로
// · 속죄의 회당: 좁고 높은 돌 회당, 종탑 박공의 종, 금 간 후광 표시, 문 앞 촛불과 무릎 돌
// · 환생 로비 입구(1층 불탄 도시 골목 끝): 95차부터 잿빛 폐허 빌딩 — 깨진 유리문 틈으로 흰 빛이 아주 가늘게 샌다
// 층마다 돌 색이 다르다 (1층 그을린 회색 · 2층 이끼 낀 녹회색 · 3층 붉은 갈색) — 깊을수록 금 가고 지저분하다
import { drawUpWire16 } from './town16.ts'; // 331차
import { TW, TH } from './gfx.ts';
import type { Building } from './zone.ts';

type Pt = [number, number];
const hash = (a: number, b: number, c = 0) => { let h = (a * 374761393 + b * 668265263 + c * 1274126177) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function shade(hex: string, k: number) {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(v * k))).toString(16).padStart(2, '0');
  return `#${f(n >> 16)}${f((n >> 8) & 255)}${f(n & 255)}`;
}
const STONE: Record<number, string> = { 1: '#5a5652', 2: '#4a5244', 3: '#5a3e36', 4: '#3e3a38', 5: '#76706c', 6: '#6a707c', 7: '#3a3e40', 8: '#3a3a30', 9: '#5a5448', 10: '#4a4030', 11: '#5a5650', 12: '#3a3436', 13: '#26222a', 14: '#4a3a32', 15: '#8a6e48', 16: '#5a4a42' }; // 59차 6층 은빛 돌 · 7층 젖은 검은 돌 // 43차 5층: 분칠한 듯 바랜 돌 // 24차 4층: 그을린 쇳빛 돌

function cv(b: Building, top: number, pad = 12) {
  const { i0, j0, w, d } = b;
  const minX = (i0 - (j0 + d)) * (TW / 2) - pad, minY = (i0 + j0) * (TH / 2) - top - pad;
  const W = (w + d) * (TW / 2) + pad * 2, H = (w + d) * (TH / 2) + top + pad * 2;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d')!;
  const P = (x: number, y: number, z: number): Pt => [(x - y) * (TW / 2) - minX, (x + y) * (TH / 2) - z - minY];
  const poly = (pts: Pt[], fill: string, a = 1) => { g.globalAlpha = a; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) g.lineTo(p[0], p[1]); g.closePath(); g.fillStyle = fill; g.fill(); g.globalAlpha = 1; };
  const R = (x: number, y: number, w2: number, h2: number, col: string, a = 1) => { g.globalAlpha = a; g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w2)), Math.max(1, Math.round(h2))); g.globalAlpha = 1; };
  const line = (a: Pt, bb: Pt, wd: number, col: string) => { g.strokeStyle = col; g.lineWidth = wd; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(bb[0], bb[1]); g.stroke(); };
  const i1 = i0 + w, j1 = j0 + d;
  const qL = (a: number, bb: number, z0: number, z1: number, col: string, al = 1, dd = 0) => poly([P(a, j1 + dd, z0), P(bb, j1 + dd, z0), P(bb, j1 + dd, z1), P(a, j1 + dd, z1)], col, al);
  const qR = (a: number, bb: number, z0: number, z1: number, col: string, al = 1, dd = 0) => poly([P(i1 + dd, a, z0), P(i1 + dd, bb, z0), P(i1 + dd, bb, z1), P(i1 + dd, a, z1)], col, al);
  /** 벽 두 면을 점마다 칠한다 (돌·얼룩) */
  const walls = (Hw: number, col: (face: number, u: number, z: number) => string) => {
    for (let k = 0; k < w * (TW / 2); k++) { const [sx, sy] = P(i0 + k / (TW / 2), j1, 0); for (let z = 0; z < Hw; z++) R(sx, sy - z - 1, 1, 1, col(0, k, z)); }
    for (let k = 0; k < d * (TW / 2); k++) { const [sx, sy] = P(i1, j1 - k / (TW / 2), 0); for (let z = 0; z < Hw; z++) R(sx, sy - z - 1, 1, 1, col(1, k, z)); }
  };
  const finish = (soft = false) => {
    if (soft) return { canvas: c, x: minX, y: minY }; // 93차: 빛 번짐을 그대로 (위층 문)
    const im = g.getImageData(0, 0, W, H), D = im.data;
    for (let k = 3; k < D.length; k += 4) D[k] = D[k] < 120 ? 0 : 255;
    g.putImageData(im, 0, 0);
    return { canvas: c, x: minX, y: minY };
  };
  return { c, g, P, poly, R, line, qL, qR, walls, finish, i0, j0, i1, j1, w, d };
}

/** 돌 벽돌 무늬 + 층 색 + 얼룩 */
function stoneWall(floor: number, seed: number, Hw: number) {
  const base = STONE[floor] ?? STONE[1];
  return (face: number, u: number, z: number) => {
    const row = Math.floor(z / 7), off = (row % 2) * 7;
    const brick = Math.floor((u + off) / 14), mortar = z % 7 === 0 || (u + off) % 14 === 0;
    const n = hash(brick, row, seed + face);
    let c = mortar ? '#18140f' : shade(base, (face ? 0.66 : 1) * (0.84 + n * 0.28));
    if (floor === 1 && z > Hw - 12 && hash(u >> 1, z >> 1, seed) < 0.5) c = '#22201e'; // 그을음
    if (floor === 2 && z < 12 && hash(u >> 1, z >> 1, seed) < 0.5) c = face ? '#2e3a1c' : '#3e4a26'; // 이끼
    if (floor === 3 && hash(u >> 2, z >> 2, seed + 9) < 0.06) c = '#5a0e0a'; // 핏자국
    if (floor >= 2 && hash(u, z, seed + 3) < 0.012 * floor) c = '#0c0a08'; // 금
    return c;
  };
}

/** 지옥 은행 — 84·85차: 안(원형 금고문 · 쇠창살 창구 · 영혼의 저울)에 맞춘 바깥.
 *  검게 다듬은 판석 벽(층 돌빛이 살짝) · 금빛 기둥머리의 기둥 · 이빨 처마 · 다락의 큰 노전 문장 · 지붕 위 금 저울 상 ·
 *  금 테 아치 안 쇠문 두 짝(금 징 · 붉은 틈 빛) · 문 위 금고 바퀴 · 붉은 깃발 · 키 큰 청동 화로 · 오른쪽 면 쇠창살 아치 창 */
export function drawHellBank(b: Building, floor: number) {
  const Hw = b.h + 26, ATT = 16, TOP = Hw + ATT;
  const LAN = 18, k = cv(b, TOP + LAN + 46);
  const { g, P, poly, R, line, qL, qR, walls, finish, i0, j0, i1, j1, w, d } = k;
  const seed = i0 * 31 + j0 * 17;
  const st = STONE[floor] ?? STONE[1];
  const mix = (a: string, c: string, t: number) => { const x = parseInt(a.slice(1), 16), y = parseInt(c.slice(1), 16); const ch = (s2: number) => Math.round(((x >> s2) & 255) * (1 - t) + ((y >> s2) & 255) * t); return `#${((ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).padStart(6, '0')}`; };
  const slab = mix(st, '#1c1618', 0.62), GOLD = '#c9a23e', GOLDD = '#8a6a2a', GOLDL = '#f2d27a';
  const fire = floor === 2 ? ['#5ab04a', '#c8f08a'] : floor === 3 ? ['#e8281e', '#ffb04a'] : floor >= 10 ? ['#8a4ae8', '#e0c8ff'] : ['#ff6a2a', '#ffd27a'];
  // 벽: 큰 판석 (가는 이음 · 드문 금빛 결)
  walls(Hw, (face, u, z) => {
    const row = Math.floor(z / 12), off = (row % 2) * 10, sl = Math.floor((u + off) / 20);
    if (z % 12 === 0 || (u + off) % 20 === 0) return '#0e0b0a';
    if (hash(u, z, seed + 7) < 0.004) return GOLDD;
    return shade(slab, (face ? 0.68 : 1) * (0.9 + hash(sl, row, seed + face) * 0.22));
  });
  // 굽돌 (금 띠)
  qL(i0, i1, 0, 9, shade(slab, 0.6)); qR(j0, j1, 0, 9, shade(slab, 0.45));
  qL(i0, i1, 8, 9.5, GOLDD); qR(j0, j1, 8, 9.5, '#6a521e');
  // 기둥: 앞면 넷 · 오른쪽 면 셋 (금빛 머리 · 받침)
  const m = i0 + w / 2;
  const pilL = (a: number) => { qL(a, a + 0.17, 9, Hw - 9, shade(slab, 1.25), 1, 0.05); qL(a, a + 0.035, 9, Hw - 9, shade(slab, 1.6), 1, 0.05); qL(a + 0.13, a + 0.17, 9, Hw - 9, shade(slab, 0.7), 1, 0.05); qL(a - 0.03, a + 0.2, Hw - 13, Hw - 9, GOLD, 1, 0.06); qL(a - 0.02, a + 0.19, 9, 12, GOLDD, 1, 0.06); };
  const pilR = (a: number) => { qR(a, a + 0.17, 9, Hw - 9, shade(slab, 0.92), 1, 0.05); qR(a + 0.13, a + 0.17, 9, Hw - 9, shade(slab, 0.6), 1, 0.05); qR(a - 0.03, a + 0.2, Hw - 13, Hw - 9, '#a8822e', 1, 0.06); qR(a - 0.02, a + 0.19, 9, 12, '#6a521e', 1, 0.06); };
  for (const a of [i0 + 0.08, m - 0.78, m + 0.61, i1 - 0.25]) pilL(a);
  for (let t = 0; t < 3; t++) pilR(j0 + 0.08 + t * ((d - 0.33) / 2));
  // 처마: 짙은 띠 · 금 선 · 이빨
  qL(i0, i1, Hw - 9, Hw, shade(slab, 0.75), 1, 0.04); qR(j0, j1, Hw - 9, Hw, shade(slab, 0.55), 1, 0.04);
  qL(i0, i1, Hw - 2, Hw - 1, GOLD, 1, 0.05); qR(j0, j1, Hw - 2, Hw - 1, GOLDD, 1, 0.05);
  for (let x = i0 + 0.05; x < i1 - 0.05; x += 0.14) qL(x, x + 0.07, Hw - 7, Hw - 4, '#0e0b0a', 1, 0.05);
  for (let y = j0 + 0.05; y < j1 - 0.05; y += 0.14) qR(y, y + 0.07, Hw - 7, Hw - 4, '#0a0808', 1, 0.05);
  // 다락 (조금 들여서) · 위 금 선
  const s2 = 0.12;
  poly([P(i0 + s2, j1 - s2, Hw), P(i1 - s2, j1 - s2, Hw), P(i1 - s2, j1 - s2, TOP), P(i0 + s2, j1 - s2, TOP)], shade(slab, 0.95));
  poly([P(i1 - s2, j0 + s2, Hw), P(i1 - s2, j1 - s2, Hw), P(i1 - s2, j1 - s2, TOP), P(i1 - s2, j0 + s2, TOP)], shade(slab, 0.62));
  poly([P(i0 + s2, j0 + s2, TOP), P(i1 - s2, j0 + s2, TOP), P(i1 - s2, j1 - s2, TOP), P(i0 + s2, j1 - s2, TOP)], shade(slab, 0.45));
  poly([P(i0 + s2, j1 - s2, TOP - 2), P(i1 - s2, j1 - s2, TOP - 2), P(i1 - s2, j1 - s2, TOP), P(i0 + s2, j1 - s2, TOP)], GOLD);
  poly([P(i1 - s2, j0 + s2, TOP - 2), P(i1 - s2, j1 - s2, TOP - 2), P(i1 - s2, j1 - s2, TOP), P(i1 - s2, j0 + s2, TOP)], GOLDD);
  for (const [x, y] of [[i0 + s2, j1 - s2], [i1 - s2, j1 - s2], [i1 - s2, j0 + s2]] as const) { const [fx, fy] = P(x, y, TOP); R(fx - 1, fy - 6, 3, 6, GOLDD); R(fx - 2, fy - 8, 5, 3, GOLD); R(fx - 1, fy - 9, 2, 1, GOLDL); } // 모서리 금 꼭지
  // 다락의 큰 노전 문장 (금 테 · 붉은 고리 · 네모 구멍)
  const T = 35.8;
  const ring = (cx: number, zc: number, r: number, dd: number): Pt[] => { const pts: Pt[] = []; for (let a = 0; a < 28; a++) { const t = (a / 28) * Math.PI * 2; pts.push(P(cx + (Math.cos(t) * r) / T, j1 - s2 + dd, zc + Math.sin(t) * r)); } return pts; };
  { const zc = Hw + ATT / 2; poly(ring(m, zc, 8.5, 0.02), '#0e0b0a'); poly(ring(m, zc, 7.5, 0.03), GOLD); poly(ring(m, zc, 5.6, 0.035), fire[0]); poly(ring(m, zc, 4.4, 0.04), GOLDL); poly([P(m - 0.05, j1 - s2 + 0.05, zc - 1.6), P(m + 0.05, j1 - s2 + 0.05, zc - 1.6), P(m + 0.05, j1 - s2 + 0.05, zc + 1.6), P(m - 0.05, j1 - s2 + 0.05, zc + 1.6)], '#1a0e08'); }
  // 지붕 판석 이음 (넓은 검은 지붕이 비어 보이지 않게)
  for (let x = i0 + s2 + 0.5; x < i1 - s2; x += 0.5) line(P(x, j0 + s2, TOP), P(x, j1 - s2, TOP), 1, shade(slab, 0.36));
  for (let y = j0 + s2 + 0.5; y < j1 - s2; y += 0.5) line(P(i0 + s2, y, TOP), P(i1 - s2, y, TOP), 1, shade(slab, 0.36));
  // 가운데 채광 탑: 금고의 붉은 빛이 가는 틈으로 새어 나온다 · 금 테 · 그 위에 저울 상
  { const a0 = i0 + 0.95, a1 = i1 - 0.95, b0 = j0 + 0.95, b1 = j1 - 0.95, z0 = TOP, z1 = TOP + LAN;
    poly([P(a0, b1, z0), P(a1, b1, z0), P(a1, b1, z1), P(a0, b1, z1)], shade(slab, 1.3)); poly([P(a0, b1, z0), P(a1, b1, z0), P(a1, b1, z0 + 2), P(a0, b1, z0 + 2)], GOLDD);
    poly([P(a1, b0, z0), P(a1, b1, z0), P(a1, b1, z1), P(a1, b0, z1)], shade(slab, 0.85)); poly([P(a1, b0, z0), P(a1, b1, z0), P(a1, b1, z0 + 2), P(a1, b0, z0 + 2)], '#6a521e');
    for (let t = 0; t < 3; t++) { const u = (t + 0.5) / 3, x = a0 + (a1 - a0) * u, y = b0 + (b1 - b0) * u;
      poly([P(x - 0.05, b1 + 0.01, z0 + 3), P(x + 0.05, b1 + 0.01, z0 + 3), P(x + 0.05, b1 + 0.01, z1 - 3), P(x - 0.05, b1 + 0.01, z1 - 3)], fire[0], 0.9);
      poly([P(a1 + 0.01, y - 0.05, z0 + 3), P(a1 + 0.01, y + 0.05, z0 + 3), P(a1 + 0.01, y + 0.05, z1 - 3), P(a1 + 0.01, y - 0.05, z1 - 3)], shade(fire[0], 0.7), 0.9); }
    poly([P(a0 - 0.05, b0 - 0.05, z1), P(a1 + 0.05, b0 - 0.05, z1), P(a1 + 0.05, b1 + 0.05, z1), P(a0 - 0.05, b1 + 0.05, z1)], shade(slab, 0.7));
    poly([P(a0 - 0.05, b1 + 0.05, z1 - 2), P(a1 + 0.05, b1 + 0.05, z1 - 2), P(a1 + 0.05, b1 + 0.05, z1), P(a0 - 0.05, b1 + 0.05, z1)], GOLD);
    poly([P(a1 + 0.05, b0 - 0.05, z1 - 2), P(a1 + 0.05, b1 + 0.05, z1 - 2), P(a1 + 0.05, b1 + 0.05, z1), P(a1 + 0.05, b0 - 0.05, z1)], GOLDD); }
  // 지붕 위 금 저울 상 (영혼의 무게)
  { const [cx, cy] = P(i0 + w / 2, j0 + d / 2, TOP + LAN);
    R(cx - 4, cy - 3, 9, 3, shade(slab, 0.7)); R(cx - 3, cy - 5, 7, 2, GOLDD);
    R(cx - 1, cy - 30, 2, 25, GOLD); R(cx, cy - 30, 1, 25, GOLDL);
    line([cx - 15, cy - 26], [cx + 15, cy - 30], 2, GOLD); R(cx - 2, cy - 33, 4, 3, GOLDL);
    for (const [px, py] of [[cx - 15, cy - 26], [cx + 15, cy - 30]] as const) { line([px, py], [px - 4, py + 10], 1, GOLDD); line([px, py], [px + 4, py + 10], 1, GOLDD); R(px - 5, py + 10, 11, 2, GOLD); R(px - 4, py + 12, 9, 1, GOLDD); }
    R(cx - 16, cy - 18, 3, 2, '#e8c86a'); R(cx + 14, cy - 22, 2, 2, '#d8604a'); }
  // 문: 금 테 아치 · 쇠문 두 짝(금 징) · 붉은 틈 빛 · 문 위 금고 바퀴
  const arch = (half: number, z0: number, rise: number, dd: number): Pt[] => { const pts: Pt[] = []; for (let a = 0; a <= 14; a++) { const t = a / 14; pts.push(P(m - half + t * half * 2, j1 + dd, z0 + Math.sin(t * Math.PI) * rise)); } return pts; };
  poly([P(m + 0.6, j1 + 0.07, 9), P(m - 0.6, j1 + 0.07, 9), ...arch(0.6, 40, 13, 0.07)], '#0c0908');
  poly([P(m + 0.55, j1 + 0.075, 9), P(m - 0.55, j1 + 0.075, 9), ...arch(0.55, 39, 12, 0.075)], GOLDD);
  poly([P(m + 0.5, j1 + 0.08, 9), P(m - 0.5, j1 + 0.08, 9), ...arch(0.5, 38, 11, 0.08)], GOLD);
  poly([P(m + 0.44, j1 + 0.085, 9), P(m - 0.44, j1 + 0.085, 9), ...arch(0.44, 37, 10, 0.085)], '#0a0706');
  for (const [a0, a1] of [[m - 0.42, m - 0.02], [m + 0.02, m + 0.42]] as [number, number][]) {
    qL(a0, a1, 9, 36, '#2e2a28', 1, 0.09); qL(a0 + 0.03, a1 - 0.03, 12, 33, '#3c3634', 1, 0.095);
    for (const z of [14, 22, 30]) for (let t = 0; t < 3; t++) { const [sx, sy] = P(a0 + 0.08 + t * ((a1 - a0 - 0.16) / 2), j1 + 0.1, z); R(sx, sy - 1, 2, 2, GOLD); }
  }
  qL(m - 0.02, m + 0.02, 9, 36, fire[0], 1, 0.1); qL(m - 0.01, m + 0.01, 12, 33, fire[1], 1, 0.1);
  { const [vx, vy] = P(m, j1 + 0.09, 44); g.strokeStyle = GOLD; g.lineWidth = 1.4; g.beginPath(); g.ellipse(vx, vy, 5, 4.4, 0, 0, Math.PI * 2); g.stroke(); for (let t = 0; t < 6; t++) { const a = (t / 6) * Math.PI * 2 + 0.3; line([vx, vy], [vx + Math.cos(a) * 5, vy + Math.sin(a) * 4.4], 1, GOLDD); } R(vx - 1, vy - 1, 2, 2, GOLDL); }
  // 계단 셋 (문 앞으로)
  for (let s3 = 0; s3 < 3; s3++) { const y0 = j1 + 0.12 + s3 * 0.14, zz = 9 - s3 * 3; poly([P(m - 0.62 - s3 * 0.06, y0, zz), P(m + 0.62 + s3 * 0.06, y0, zz), P(m + 0.62 + s3 * 0.06, y0 + 0.14, zz), P(m - 0.62 - s3 * 0.06, y0 + 0.14, zz)], shade(slab, 1.1 - s3 * 0.1)); poly([P(m - 0.62 - s3 * 0.06, y0 + 0.14, zz), P(m + 0.62 + s3 * 0.06, y0 + 0.14, zz), P(m + 0.62 + s3 * 0.06, y0 + 0.14, zz - 3), P(m - 0.62 - s3 * 0.06, y0 + 0.14, zz - 3)], shade(slab, 0.62)); }
  // 붉은 깃발 둘 (금 노전 무늬)
  for (const a of [i0 + 0.34, i1 - 0.62]) {
    qL(a, a + 0.26, Hw - 30, Hw - 12, '#8a1a16', 1, 0.07); qL(a, a + 0.26, Hw - 13, Hw - 12, GOLD, 1, 0.075);
    poly([P(a, j1 + 0.07, Hw - 30), P(a + 0.13, j1 + 0.07, Hw - 35), P(a + 0.26, j1 + 0.07, Hw - 30)], '#8a1a16');
    const [ex, ey] = P(a + 0.13, j1 + 0.08, Hw - 21); R(ex - 2, ey - 2, 5, 5, GOLD); R(ex - 1, ey - 1, 3, 3, '#3a0e0a'); R(ex, ey, 1, 1, GOLDL);
  }
  // 키 큰 청동 화로 (문 양옆)
  for (const x of [m - 0.82, m + 0.72]) {
    const [bx, by] = P(x + 0.05, j1 + 0.32, 0);
    R(bx - 1, by - 22, 2, 22, '#4a3220'); R(bx - 3, by - 2, 7, 2, '#3a2618');
    R(bx - 5, by - 25, 11, 3, '#8a6a2a'); R(bx - 4, by - 23, 9, 2, '#5a3a1a');
    R(bx - 3, by - 30, 7, 5, fire[0]); R(bx - 2, by - 34, 5, 4, fire[0]); R(bx - 1, by - 37, 3, 4, fire[1]); R(bx - 2, by - 28, 2, 2, fire[1]);
  }
  // 오른쪽 면: 쇠창살 아치 창 둘 (따뜻한 빛)
  const winR = (a: number) => {
    const pts: Pt[] = [P(i1 + 0.02, a, 26), P(i1 + 0.02, a + 0.38, 26), P(i1 + 0.02, a + 0.38, 46)]; for (let t = 1; t < 8; t++) { const q = t / 8; pts.push(P(i1 + 0.02, a + 0.38 - q * 0.38, 46 + Math.sin(q * Math.PI) * 5)); } pts.push(P(i1 + 0.02, a, 46));
    poly(pts, '#100c0a'); poly(pts.map(([x, y]) => [x, y + 1] as Pt), floor === 3 ? '#8a3018' : '#d8903a', 0.95);
    for (let t = 0; t <= 3; t++) qR(a + t * 0.12, a + t * 0.12 + 0.03, 26, 50, '#3a3634', 1, 0.03);
    qR(a - 0.03, a + 0.41, 25, 26.5, GOLDD, 1, 0.03);
  };
  for (let t = 0; t < 2; t++) winR(j0 + 0.45 + t * (d - 1.3) / 1);
  // 깊은 층: 판석에 금 (지옥답게 조금 상했다)
  if (floor >= 3) for (let t = 0; t < 3; t++) { const [sx, sy] = P(i0 + 0.3 + hash(t, 1, seed) * (w - 0.6), j1, 14 + hash(t, 2, seed) * (Hw - 30)); let p: Pt = [sx, sy]; for (let s4 = 0; s4 < 5; s4++) { const q: Pt = [p[0] + (hash(t, s4, seed) - 0.5) * 6, p[1] + 3]; line(p, q, 1, '#0a0806'); p = q; } }
  return finish();
}

/** 속죄의 회당 */
export function drawAtone(b: Building, floor: number) {
  // 92차: 종교 시설답게 — 계단 위 뾰족 아치 정문 · 그 위 붉은 장미창 · 모서리 첨탑 · 앞면 스테인드글라스 · 용마루의 높은 종탑과 첨탑
  const Hw = b.h;
  const rise = 26;
  const k = cv(b, Hw + rise + 110);
  const { g, P, poly, R, line, qL, qR, walls, finish, i0, j0, i1, j1, w, d } = k;
  const seed = i0 * 41 + j0 * 23;
  const ST = STONE[floor] ?? STONE[1];
  const glow = floor === 2 ? ['#7aa86a', '#c8e0a0'] : floor === 3 ? ['#c83a2a', '#ffb068'] : ['#b8362a', '#ffc46a'];
  walls(Hw, stoneWall(floor, seed + 5, Hw));
  qL(i0, i1, 0, 6, shade(ST, 0.5)); qR(j0, j1, 0, 6, shade(ST, 0.4));
  // 버팀 기둥 (두 면 · 위로 갈수록 가늘다)
  for (let t = 0; t <= d; t++) { const y = j0 + t * (d / Math.max(1, d)); qR(Math.max(j0, y - 0.1), Math.min(j1, y + 0.1), 0, Hw - 4, shade(ST, 0.85), 1, 0.08); qR(Math.max(j0, y - 0.06), Math.min(j1, y + 0.06), Hw - 4, Hw + 10, shade(ST, 0.95), 1, 0.08); }
  for (const x of [i0 + 0.12, i1 - 0.12]) { qL(x - 0.1, x + 0.1, 0, Hw - 4, shade(ST, 1.0), 1, 0.08); }
  const m = i0 + w / 2;
  // 앞면 스테인드글라스 (문 양옆 좁고 긴 뾰족 창 · 안에서 붉은 빛)
  const lancet = (x: number, z0: number, z1: number) => {
    const pts: Pt[] = [P(x - 0.16, j1 + 0.01, z0), P(x + 0.16, j1 + 0.01, z0), P(x + 0.16, j1 + 0.01, z1 - 8), P(x, j1 + 0.01, z1), P(x - 0.16, j1 + 0.01, z1 - 8)];
    poly(pts, '#14100c');
    const inner: Pt[] = [P(x - 0.11, j1 + 0.02, z0 + 2), P(x + 0.11, j1 + 0.02, z0 + 2), P(x + 0.11, j1 + 0.02, z1 - 9), P(x, j1 + 0.02, z1 - 3), P(x - 0.11, j1 + 0.02, z1 - 9)];
    poly(inner, glow[0]);
    for (let zz = z0 + 6; zz < z1 - 8; zz += 7) poly([P(x - 0.11, j1 + 0.03, zz), P(x, j1 + 0.03, zz), P(x, j1 + 0.03, zz + 3), P(x - 0.11, j1 + 0.03, zz + 3)], glow[1], 0.8);
    line(P(x, j1 + 0.03, z0 + 2), P(x, j1 + 0.03, z1 - 4), 1, '#2a1a12');
  };
  for (const x of [i0 + 0.55, i1 - 0.55]) lancet(x, 20, 52);
  // 정문: 두 단 계단 · 깊은 뾰족 아치(겹 아치) · 안에서 새는 빛 · 철 경첩 문
  for (let t = 0; t < 2; t++) poly([P(m - 0.75 + t * 0.1, j1 + 0.5 - t * 0.22, 3 * (t + 1)), P(m + 0.75 - t * 0.1, j1 + 0.5 - t * 0.22, 3 * (t + 1)), P(m + 0.75 - t * 0.1, j1 - 0.02, 3 * (t + 1)), P(m - 0.75 + t * 0.1, j1 - 0.02, 3 * (t + 1))], shade(ST, 1.15 - t * 0.1));
  for (let t = 0; t < 2; t++) poly([P(m - 0.75 + t * 0.1, j1 + 0.5 - t * 0.22, 3 * t), P(m + 0.75 - t * 0.1, j1 + 0.5 - t * 0.22, 3 * t), P(m + 0.75 - t * 0.1, j1 + 0.5 - t * 0.22, 3 * (t + 1)), P(m - 0.75 + t * 0.1, j1 + 0.5 - t * 0.22, 3 * (t + 1))], shade(ST, 0.7));
  const archPts = (hw: number, z0: number, zt: number, dd: number): Pt[] => { const pts: Pt[] = [P(m + hw, j1 + dd, z0), P(m - hw, j1 + dd, z0)]; for (let a = 0; a <= 16; a++) { const t = a / 16, x = m - hw + t * 2 * hw; const zz = zt - 14 + 14 * (1 - Math.pow(Math.abs(t - 0.5) * 2, 1.6)); pts.push(P(x, j1 + dd, Math.min(zt, zz + 0 * t))); } return pts; };
  poly(archPts(0.62, 6, 50, 0.02), shade(ST, 1.2));
  poly(archPts(0.5, 6, 46, 0.03), '#14100c');
  poly(archPts(0.4, 6, 42, 0.04), floor === 3 ? '#c8a898' : '#e8dcc0');
  poly(archPts(0.36, 6, 40, 0.05), '#3a2418');
  for (const zz of [14, 30]) for (const s2 of [-1, 1]) qL(m + s2 * 0.3 - 0.06, m + s2 * 0.3 + 0.06, zz, zz + 2, '#8a7a6a', 1, 0.06);
  qL(m - 0.02, m + 0.02, 6, 40, '#1a0e0a', 1, 0.06);
  // 문 위 장미창 (붉은 · 금 조각 유리, 바큇살)
  { const [rx, ry] = P(m, j1 + 0.03, Hw - 6);
    g.fillStyle = shade(ST, 1.25); g.beginPath(); g.ellipse(rx, ry, 11.5, 9.5, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#14100c'; g.beginPath(); g.ellipse(rx, ry, 9.5, 7.8, 0, 0, Math.PI * 2); g.fill();
    for (let q = 0; q < 8; q++) { const a0 = (q / 8) * Math.PI * 2, a1 = ((q + 1) / 8) * Math.PI * 2; g.fillStyle = q % 2 ? glow[0] : glow[1]; g.beginPath(); g.moveTo(rx, ry); g.ellipse(rx, ry, 8, 6.4, 0, a0, a1); g.closePath(); g.fill(); }
    g.strokeStyle = '#2a1a12'; g.lineWidth = 1; for (let q = 0; q < 8; q++) { const a = (q / 8) * Math.PI * 2; g.beginPath(); g.moveTo(rx, ry); g.lineTo(rx + Math.cos(a) * 8, ry + Math.sin(a) * 6.4); g.stroke(); }
    g.fillStyle = '#f2d27a'; g.beginPath(); g.ellipse(rx, ry, 2.4, 2, 0, 0, Math.PI * 2); g.fill();
    const gl = g.createRadialGradient(rx, ry, 2, rx, ry, 22); gl.addColorStop(0, 'rgba(255,170,90,0.35)'); gl.addColorStop(1, 'rgba(255,170,90,0)'); g.fillStyle = gl; g.fillRect(rx - 22, ry - 22, 44, 44); }
  // 오른쪽 면: 좁고 긴 스테인드글라스
  for (let t = 0; t < d; t++) { const y = j0 + 0.35 + t; qR(y, y + 0.3, 18, 50, '#14100c'); qR(y + 0.04, y + 0.26, 20, 48, glow[0], 0.95); for (let zz = 24; zz < 46; zz += 7) qR(y + 0.04, y + 0.15, zz, zz + 3, glow[1], 0.8); }
  // 박공 지붕 (i 방향 용마루)
  const jm = (j0 + j1) / 2, ov = 0.12, rz = Hw + rise;
  const roofC = floor === 2 ? '#2e3624' : floor === 3 ? '#3a1a14' : '#2a2624';
  poly([P(i0 - ov, j0 - ov, Hw), P(i1 + ov, j0 - ov, Hw), P(i1 + ov, jm, rz), P(i0 - ov, jm, rz)], shade(roofC, 0.8));
  poly([P(i1, j0, Hw), P(i1, j1, Hw), P(i1, jm, rz - 2)], shade(ST, 0.6));
  poly([P(i0 - ov, jm, rz), P(i1 + ov, jm, rz), P(i1 + ov, j1 + ov, Hw - 2), P(i0 - ov, j1 + ov, Hw - 2)], roofC);
  for (let t = 1; t < w * 3; t++) { const x = i0 - ov + t / 3; line(P(x, jm, rz), P(x, j1 + ov, Hw - 2), 1, shade(roofC, 0.7)); }
  if (floor >= 2) for (let t = 0; t < floor - 1 && t < 3; t++) { const [hx, hy] = P(i0 + 0.5 + t * 0.9, jm + 0.4, rz - 10); g.fillStyle = '#0a0806'; g.beginPath(); g.ellipse(hx, hy, 4, 2.5, 0.4, 0, Math.PI * 2); g.fill(); }
  // 앞 모서리 작은 첨탑 둘
  for (const [x, y] of [[i0 + 0.05, j1 + 0.05], [i1 + 0.05, j1 + 0.05]] as const) { const [sx, sy] = P(x, y, Hw + 6); poly([[sx - 3, sy], [sx + 3, sy], [sx, sy - 18]], shade(ST, 1.1)); poly([[sx, sy], [sx + 3, sy], [sx, sy - 18]], shade(ST, 0.75)); R(sx - 1, sy - 21, 2, 3, '#c9a23e'); }
  // 종탑: 용마루 뒤쪽 끝에 서는 네모 탑 → 종 · 뾰족 첨탑 · 금 꼭지
  { const tx = i0 + 0.75, ty = jm, tw = 0.42, z0 = rz - 8, z1 = rz + 30;
    const TL = (a: number, bb: number, za: number, zb: number, col: string) => poly([P(a, ty + tw, za), P(bb, ty + tw, za), P(bb, ty + tw, zb), P(a, ty + tw, zb)], col);
    const TR = (a: number, bb: number, za: number, zb: number, col: string) => poly([P(tx + tw, a, za), P(tx + tw, bb, za), P(tx + tw, bb, zb), P(tx + tw, a, zb)], col);
    TL(tx - tw, tx + tw, z0, z1, shade(ST, 1.0)); TR(ty - tw, ty + tw, z0, z1, shade(ST, 0.72));
    // 종 칸 (아치 구멍 · 안의 종)
    TL(tx - 0.24, tx + 0.24, z1 - 22, z1 - 6, '#0c0806');
    { const [bx, by] = P(tx, ty + tw + 0.01, z1 - 10); g.fillStyle = '#8a6a2a'; g.beginPath(); g.moveTo(bx - 4, by + 3); g.quadraticCurveTo(bx - 4, by - 6, bx, by - 6); g.quadraticCurveTo(bx + 4, by - 6, bx + 4, by + 3); g.closePath(); g.fill(); R(bx - 5, by + 3, 10, 2, '#a8823a'); R(bx - 1, by + 5, 2, 2, '#5a4218'); }
    TR(ty - 0.2, ty + 0.2, z1 - 22, z1 - 6, '#0c0806');
    TL(tx - tw - 0.04, tx + tw + 0.04, z1, z1 + 3, shade(ST, 1.2)); TR(ty - tw - 0.04, ty + tw + 0.04, z1, z1 + 3, shade(ST, 0.85));
    // 첨탑 (네 면 피라미드)
    const apex = P(tx, ty, z1 + 52);
    poly([P(tx - tw, ty + tw, z1 + 3), P(tx + tw, ty + tw, z1 + 3), apex], shade(roofC, 1.15));
    poly([P(tx + tw, ty + tw, z1 + 3), P(tx + tw, ty - tw, z1 + 3), apex], shade(roofC, 0.8));
    line(P(tx, ty + tw, z1 + 3), apex, 1, shade(roofC, 1.4));
    // 103차: 꼭대기는 속이 빈 네모 하나 (ㅁ) — 짧은 금 바늘 위, 무엇의 표지도 아닌 빈 틀
    const [ax, ay] = apex, qx = Math.round(ax) - 4, qy = Math.round(ay) - 14;
    R(Math.round(ax) - 1, ay - 6, 2, 6, '#9a7a2e');
    g.fillStyle = '#5a4416'; g.fillRect(qx - 1, qy - 1, 10, 10); // 그림자 테
    g.fillStyle = '#d8b04a'; g.fillRect(qx, qy, 8, 8);
    g.clearRect(qx + 2, qy + 2, 4, 4); // 속은 비었다 (뒤의 하늘이 비친다)
    g.fillStyle = '#f6dc8a'; g.fillRect(qx, qy, 8, 1); g.fillRect(qx, qy, 1, 8);
  }
  // 문 앞: 무릎 꿇는 돌 둘, 촛불, 늘어진 사슬
  for (const x of [m - 1.05, m + 0.8]) { poly([P(x, j1 + 0.3, 3), P(x + 0.25, j1 + 0.3, 3), P(x + 0.25, j1 + 0.55, 0), P(x, j1 + 0.55, 0)], shade(ST, 0.7)); }
  for (let t = 0; t < 5; t++) { const [x, y] = P(i0 + 0.15 + t * 0.12, j1 + 0.25, 0); R(x, y - 5, 1, 5, '#efe6d0'); R(x, y - 7, 1, 2, '#ffc04a'); }
  for (const x of [i0 + 0.12, i1 - 0.15]) { const [sx, sy] = P(x, j1 + 0.1, Hw - 8); for (let t = 0; t < 7; t++) R(sx + (t % 2), sy + t * 3, 2, 2, '#5a5650'); }
  return mirrorIfRight(b, finish());
}

/** 95차: 출입문이 오른쪽(+i) 면인 건물 — 왼쪽 면에 문을 그린 그림을 좌우로 뒤집는다 (10~13층 속죄의 회당: 그림의 문은 남서인데 들어가는 문은 남동이던 것).
 *  가로세로가 같은 건물은 뒤집어도 바닥 마름모가 그대로 맞는다 (캔버스 가운데 = 건물 가운데) */
function mirrorIfRight(b: Building, d: { canvas: HTMLCanvasElement; x: number; y: number }) {
  if (b.sign !== 'right') return d;
  const c = document.createElement('canvas'); c.width = d.canvas.width; c.height = d.canvas.height;
  const g = c.getContext('2d')!; g.translate(c.width, 0); g.scale(-1, 1); g.drawImage(d.canvas, 0, 0);
  return { canvas: c, x: d.x, y: d.y };
}

/** 환생 로비 입구 → 95차: 잿빛 폐허 빌딩 (밖에서 보면 불탄 도시의 무너진 콘크리트 빌딩 하나 — 들어가면 환생 로비).
 *  잿빛 콘크리트 · 층마다 튀어나온 바닥판 · 창마다 깊은 구멍(가끔 숯이 된 창틀 · 불씨) · 창 위로 번진 그을음 · 금 · 꺾여 삐져나온 철근 ·
 *  들쭉날쭉 허물어진 윗단 너머로 남은 층 바닥과 안쪽 벽 · 반쯤 내려앉은 차양 · 출입구는 깨진 유리문 틈으로 차갑고 흰 빛이 아주 가늘게 샌다 (예전의 하얀 건물 · 둥근 화살 문양은 지웠다) */
export function drawRebirthGate(b: Building) {
  const Hw = b.h, PXW = TW / 2;
  const k = cv(b, Hw + 30, 18);
  const { g, P, poly, R, line, qL, finish, i0, j0, i1, j1, w, d } = k;
  const seed = i0 * 13 + j0 * 7;
  const CON = '#6c6762', FH2 = 24, BAY = 16;
  const LW = Math.round(w * PXW), RW = Math.round(d * PXW);
  const vn = (u: number, s2: number, sp: number) => { const a = Math.floor(u / sp), t = u / sp - a, m2 = t * t * (3 - 2 * t); return hash(a, s2, seed) * (1 - m2) + hash(a + 1, s2, seed) * m2; };
  // 무너진 윗선: 왼쪽 앞면은 오른쪽 끝이 크게 무너졌고 · 오른쪽 면은 뒤로 갈수록 높다 (가운데 출입구 위는 성하다)
  const topL = (u: number) => Math.round(Hw + 18 - Math.pow(vn(u, 1, 26), 1.5) * 40 - vn(u, 5, 7) * 8 - (u > LW * 0.72 ? (u - LW * 0.72) * 0.9 : 0));
  const topR = (u: number) => Math.round(Hw - 6 - Math.pow(vn(u, 3, 22), 1.4) * 34 - vn(u, 9, 6) * 7 + u * 0.25);
  const bay = (face: number, u: number, story: number) => { const W2 = face ? RW : LW; if (u < 5 || u > W2 - 6) return 0; if (face === 0 && story === 0 && Math.abs(u - LW / 2) < 26) return 0; const h = hash(Math.floor(u / BAY), story, seed + face * 5); return h < 0.1 ? 0 : h < 0.16 ? 2 : h < 0.4 ? 3 : 1; };
  const px = (face: number, u: number, z: number, top: number) => {
    const kf = face ? 0.64 : 1, story = Math.floor(z / FH2), zz = z % FH2, cell = u % BAY, kind = bay(face, u, story);
    if (zz <= 1 && z > 2) return shade('#8e8880', kf * (0.92 + hash(u >> 2, story, seed + 9) * 0.12)); // 튀어나온 바닥판 끝
    if (zz === 2 && z > 2) return shade(CON, kf * 0.45);
    const inWin = kind && cell >= 4 && cell <= 11 && zz >= 7 && zz <= 18;
    if (inWin) {
      const jamb = face ? cell >= 10 : cell <= 5;
      if (zz === 7) return shade('#8a847c', kf);
      if (jamb) return shade('#3a3632', kf);
      if (kind === 3 && (cell === 7 || cell === 8 || zz === 13)) return '#201a16';
      if (kind === 2) return zz < 10 ? '#c8581a' : zz < 13 ? '#6a2410' : '#2a1610';
      return '#0c0a09';
    }
    let f = 0.8 + hash(u >> 1, z >> 1, seed + face) * 0.26;
    if (u % 32 === 0 || (z % FH2 === 12 && hash(u >> 4, story, seed + 2) < 0.4)) f *= 0.82; // 판 이음
    const wt = story * FH2 + 18, dz = z - wt, below = bay(face, u, story);
    if (below && dz > 0 && dz < 18 && cell >= 3 - (dz >> 2) && cell <= 12 + (dz >> 2)) f *= 0.32 + (dz / 18) * 0.6 + hash(u, z, seed) * 0.1; // 창 위 그을음
    if (z > top - 4) f *= 0.55 + (top - z) * 0.08; // 무너진 윗선
    { const st = hash(u >> 1, 7, seed + face * 3); if (st < 0.22 && z > top - 14 - st * 160) f *= 0.72 + st; } // 윗선에서 흘러내린 그을음 줄
    if (hash(u >> 3, z >> 3, seed + 17) < 0.07) f *= 0.6; // 불에 탄 얼룩
    if (z < 10 && hash(u >> 2, z >> 2, seed) < 0.4) return shade('#8a8680', 0.9 + hash(u, z, seed + 4) * 0.2); // 벽 밑 재
    return shade(CON, kf * f);
  };
  // ① 안: 남은 층 바닥 (가장 낮게 남은 윗선 아래 층) · 뒤 두 벽의 안쪽 면
  const slabZ = Math.floor(Math.min(...Array.from({ length: LW }, (_, u) => topL(u))) / FH2) * FH2 - FH2;
  poly([P(i0, j0, slabZ), P(i1, j0, slabZ), P(i1, j1, slabZ), P(i0, j1, slabZ)], '#3a3632');
  for (let q = 0; q < 22; q++) { const [x, y] = P(i0 + 0.3 + hash(q, 31, seed) * (w - 0.6), j0 + 0.3 + hash(q, 32, seed) * (d - 0.6), slabZ); g.fillStyle = q % 3 ? '#55504a' : '#6a655e'; g.beginPath(); g.ellipse(x, y, 3 + hash(q, 33, seed) * 7, 2 + hash(q, 34, seed) * 2.5, 0, 0, Math.PI * 2); g.fill(); if (q % 7 === 0) R(x, y - 1, 1, 1, '#ff7a2a'); }
  const innerTop = (u: number, s2: number) => Math.round(Hw + 10 - Math.pow(vn(u, s2, 24), 1.3) * 34);
  for (let u = 0; u < LW; u++) { const top = innerTop(u, 11); const [sx, sy] = P(i0 + u / PXW, j0, 0); for (let z = slabZ; z < top; z++) { const story = Math.floor(z / FH2), zz = z % FH2, cell = u % BAY; let c = shade('#3e3a36', 0.74 + hash(u >> 1, z >> 1, seed + 21) * 0.22); if (zz <= 2) c = zz === 2 ? '#1e1a18' : '#6a645c'; else if (hash(Math.floor(u / BAY), story, seed + 40) < 0.6 && cell >= 4 && cell <= 11 && zz >= 7 && zz <= 18) c = '#08070a'; if (z > top - 3) c = '#2a2624'; R(sx, sy - z - 1, 1, 1, c); } }
  for (let u = 0; u < RW; u++) { const top = innerTop(u, 13); const [sx, sy] = P(i0, j0 + u / PXW, 0); for (let z = slabZ; z < top; z++) { const story = Math.floor(z / FH2), zz = z % FH2, cell = u % BAY; let c = shade('#302c29', 0.74 + hash(u >> 1, z >> 1, seed + 23) * 0.22); if (zz <= 2) c = zz === 2 ? '#181412' : '#56504a'; else if (hash(Math.floor(u / BAY), story, seed + 44) < 0.6 && cell >= 4 && cell <= 11 && zz >= 7 && zz <= 18) c = '#060508'; if (z > top - 3) c = '#221e1c'; R(sx, sy - z - 1, 1, 1, c); } }
  // ② 앞 두 면 (점마다)
  for (let u = 0; u < LW; u++) { const top = topL(u); const [sx, sy] = P(i0 + u / PXW, j1, 0); for (let z = 0; z < top; z++) R(sx, sy - z - 1, 1, 1, px(0, u, z, top)); }
  for (let u = 0; u < RW; u++) { const top = topR(u); const [sx, sy] = P(i1, j1 - u / PXW, 0); for (let z = 0; z < top; z++) R(sx, sy - z - 1, 1, 1, px(1, u, z, top)); }
  // 무너진 윗선의 두께 (벽 윗면) · 꺾여 삐져나온 철근
  for (let u = 0; u < LW; u += 1) { const top = topL(u); const [sx, sy] = P(i0 + u / PXW, j1, top); R(sx, sy - 1, 1, 2, '#9a948c'); R(sx + 1, sy - 2, 1, 1, '#5a5650'); }
  for (let u = 0; u < RW; u += 1) { const top = topR(u); const [sx, sy] = P(i1, j1 - u / PXW, top); R(sx, sy - 1, 1, 2, '#7a746c'); }
  for (let q = 0; q < 14; q++) { const face = q % 3 === 0 ? 1 : 0, u = 4 + hash(q, 51, seed) * ((face ? RW : LW) - 8), top = face ? topR(u) : topL(u); const [sx, sy] = face ? P(i1, j1 - u / PXW, top) : P(i0 + u / PXW, j1, top); const l = 6 + hash(q, 52, seed) * 12, a = -Math.PI / 2 + (hash(q, 53, seed) - 0.5) * 1.2; line([sx, sy], [sx + Math.cos(a) * l, sy + Math.sin(a) * l], 1, hash(q, 54, seed) < 0.5 ? '#6a3a22' : '#4a2a1a'); }
  // 금 (벽을 타고 내려가는 지그재그)
  for (let q = 0; q < 6; q++) { const face = q % 2, W2 = face ? RW : LW, u0 = 8 + hash(q, 61, seed) * (W2 - 16); let u = u0, z = (face ? topR(u0) : topL(u0)) - 2; g.strokeStyle = 'rgba(20,16,14,0.85)'; g.lineWidth = 1; g.beginPath(); const at2 = (uu: number, zz: number) => face ? P(i1, j1 - uu / PXW, zz) : P(i0 + uu / PXW, j1, zz); let [x, y] = at2(u, z); g.moveTo(x, y); for (let s2 = 0; s2 < 8; s2++) { u += (hash(q, s2, seed + 70) - 0.5) * 8; z -= 5 + hash(s2, q, seed + 71) * 7; if (z < 12) break; [x, y] = at2(u, z); g.lineTo(x, y); } g.stroke(); }
  // ③ 출입구: 콘크리트 문틀 · 깨진 유리문 두 짝(검게 그을림) · 틈으로 아주 가늘게 새는 차가운 흰 빛 · 반쯤 내려앉은 차양
  const m = i0 + w / 2;
  qL(m - 0.95, m + 0.95, 0, 34, '#2a2724', 1, 0.01);
  qL(m - 0.85, m + 0.85, 0, 31, '#16130f', 1, 0.02);
  for (const [a2, b2] of [[m - 0.8, m - 0.04], [m + 0.04, m + 0.8]] as const) {
    qL(a2, b2, 0, 30, '#1e2226', 1, 0.03);
    for (let q = 0; q < 5; q++) { const x = a2 + 0.05 + hash(q, 81, seed + a2 * 9) * (b2 - a2 - 0.1), z = 6 + hash(q, 82, seed + a2 * 9) * 22; const [cx, cy] = P(x, j1 + 0.04, z); line([cx, cy], [cx + (hash(q, 83, seed) - 0.5) * 10, cy + 4 + hash(q, 84, seed) * 6], 1, '#5a646c'); } // 깨진 유리 금
    for (const x of [a2, b2]) qL(x - 0.02, x + 0.02, 0, 30, '#3a3632', 1, 0.035);
  }
  { const [ax, ay] = P(m - 0.04, j1 + 0.04, 0), [bx, by] = P(m + 0.04, j1 + 0.04, 29); const gr = g.createLinearGradient(ax, 0, bx, 0); g.fillStyle = '#e8f0ff'; g.fillRect(Math.round((ax + bx) / 2) - 1, Math.round(by), 2, Math.round(ay - by)); void gr;
    const gl = g.createRadialGradient((ax + bx) / 2, ay - 14, 1, (ax + bx) / 2, ay - 14, 26); gl.addColorStop(0, 'rgba(226,236,255,0.55)'); gl.addColorStop(1, 'rgba(226,236,255,0)'); g.fillStyle = gl; g.fillRect((ax + bx) / 2 - 26, ay - 40, 52, 52); }
  g.globalAlpha = 0.22; g.fillStyle = '#dfe8ff'; { const [x, y] = P(m + 0.1, j1 + 0.55, 0); g.beginPath(); g.ellipse(x, y, 18, 5, 0.46, 0, Math.PI * 2); g.fill(); } g.globalAlpha = 1;
  // 차양: 왼쪽은 벽에 붙어 있고 오른쪽 끝이 꺾여 내려앉았다
  poly([P(m - 1.2, j1, 37), P(m + 0.3, j1, 37), P(m + 0.3, j1 + 0.55, 36), P(m - 1.2, j1 + 0.55, 36)], '#8e8880');
  poly([P(m - 1.2, j1 + 0.55, 36), P(m + 0.3, j1 + 0.55, 36), P(m + 0.3, j1 + 0.55, 33), P(m - 1.2, j1 + 0.55, 33)], '#4e4a46');
  poly([P(m + 0.3, j1, 37), P(m + 1.25, j1 + 0.1, 22), P(m + 1.25, j1 + 0.65, 21), P(m + 0.3, j1 + 0.55, 36)], '#6e6a64');
  poly([P(m + 0.3, j1 + 0.55, 36), P(m + 1.25, j1 + 0.65, 21), P(m + 1.25, j1 + 0.65, 18), P(m + 0.3, j1 + 0.55, 33)], '#3a3632');
  for (let q = 0; q < 3; q++) { const [x, y] = P(m + 0.5 + q * 0.25, j1 + 0.6, 30 - q * 5); line([x, y], [x + 1, y + 7 + q * 2], 1, '#6a3a22'); } // 꺾인 차양 끝 철근
  // 벽 밑 콘크리트 덩이 · 재
  for (let q = 0; q < 12; q++) { const onL = q % 3 !== 0; const [x, y] = onL ? P(i0 + 0.2 + hash(q, 91, seed) * (w - 0.4), j1 + 0.15 + hash(q, 92, seed) * 0.35, 0) : P(i1 + 0.15 + hash(q, 93, seed) * 0.3, j0 + 0.2 + hash(q, 94, seed) * (d - 0.4), 0); if (onL && Math.abs(x - P(m, j1, 0)[0]) < 34) continue; const s2 = 2 + hash(q, 95, seed) * 4; poly([[x - s2, y], [x - s2 * 0.4, y - s2 * 0.9], [x + s2 * 0.8, y - s2 * 0.6], [x + s2, y]], q % 2 ? '#6a6660' : '#55514c'); }
  return finish(true);
}

/**
 * 93차 위층으로 가는 문 → 94차: 건물이 아니라 산을 타고 오르는 계단의 첫 단에 선 문 (너비 3 · 깊이 1칸, 계단 첫 줄).
 * 양옆 바위 문설주와 그 사이를 막은 층마다의 문짝만 그린다 — 그 뒤 계단과 산은 hellvista가 그린다 (문 너머로 계단이 위층 빛 속까지 보인다).
 * 4층 쇠사슬과 쇳물 도랑(열리면 사슬이 끊기고 도랑 위로 디딤돌) · 5층 웃는 얼굴과 우는 얼굴 두 쪽의 가면 문 · 6층 거울 · 8층 가시 덤불(열리면 양옆으로 휜다) ·
 * 9층 맞물린 톱니 · 10층 내리닫이 쇠창살 · 11층 책장(열리면 안으로 돈다) · 12층 해골 얼굴(턱이 떨어진다) · 13층 보랏빛 소용돌이(열리면 별가루만)
 */
export function drawUpGate(b: Building, floor: number, open: boolean) {
  if (floor === 16) return drawUpWire16(b, open); // 331차
  const TH9: Record<number, string> = { 4: 'forge', 5: 'mask', 6: 'mirror', 8: 'forest', 9: 'clock', 10: 'rot', 11: 'archive', 12: 'palace', 13: 'abyss', 14: 'bakery', 15: 'well' };
  const th = TH9[floor] ?? 'rot';
  const JH = th === 'forest' ? 120 : 150, FH = 116;
  const LAD_TOP = 1000; // 150차 14층 하늘 사다리: 그림 높이 (끝은 연기와 어둠에 녹아 보이지 않는다)
  const k = cv(b, th === 'bakery' ? LAD_TOP + 40 : JH + 70, 24);
  const { g, P, poly, R, line, finish, i0, j1 } = k;
  const i1 = i0 + b.w, m = i0 + b.w / 2, y = j1 - 0.04;
  const seed = i0 * 31 + j1 * 7 + floor;
  const rnd = (() => { let s2 = seed * 9301 + 49297; return () => ((s2 = (s2 * 16807) % 2147483647) / 2147483647); })();
  const front = (xa: number, xb: number, za: number, zb: number, col: string, yy = y) => poly([P(xa, yy, za), P(xb, yy, za), P(xb, yy, zb), P(xa, yy, zb)], col);
  const box = (xa: number, xb: number, depth: number, h: number, col: string) => {
    front(xa, xb, 0, h, col);
    poly([P(xb, y - depth, 0), P(xb, y, 0), P(xb, y, h), P(xb, y - depth, h)], shade(col, 0.64));
    poly([P(xa, y - depth, h), P(xb, y - depth, h), P(xb, y, h), P(xa, y, h)], shade(col, 1.24));
  };
  const glow = (x: number, yy: number, r: number, col: string) => { const gl = g.createRadialGradient(x, yy, 1, x, yy, r); gl.addColorStop(0, col); gl.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gl; g.fillRect(x - r, yy - r, r * 2, r * 2); };
  const JW = 0.42; // 문설주 너비
  const L0 = i0 - 0.1, L1 = L0 + JW, R1 = i1 + 0.1, R0 = R1 - JW; // 왼 · 오른 문설주
  const jambs = (col: string, cap?: (x: number) => void) => {
    for (const [a, c] of [[L0, L1], [R0, R1]] as const) {
      box(a, c, 0.45, JH, col);
      for (let z = 12; z < JH; z += 14 + Math.floor(rnd() * 8)) line(P(a, y, z), P(c, y, z + (rnd() - 0.5) * 3), 1, shade(col, 0.7)); // 돌 결
      cap?.((a + c) / 2);
    }
  };
  if (th === 'forge') {
    // 4층: 현무암 문설주 위 화로 · 사이엔 쇳물 도랑과 굵은 쇠사슬 셋(자물쇠). 열리면 사슬이 끊겨 늘어지고 도랑 위로 디딤돌 셋이 솟는다
    const tr: Pt[] = [P(L1, y - 0.9, 1), P(R0, y - 0.9, 1), P(R0, y - 0.08, 1), P(L1, y - 0.08, 1)];
    poly(tr, '#ff6a14'); poly([P(L1 + 0.1, y - 0.75, 1), P(R0 - 0.1, y - 0.75, 1), P(R0 - 0.1, y - 0.25, 1), P(L1 + 0.1, y - 0.25, 1)], '#ffc24a');
    for (let t2 = 0; t2 < 10; t2++) { const [x, yy] = P(L1 + rnd() * (R0 - L1), y - 0.2 - rnd() * 0.6, 1); R(x, yy, 3, 1, '#3a1a0a', 0.8); }
    if (open) for (const x of [m - 0.75, m, m + 0.75]) { const sy = y - 0.5; poly([P(x - 0.26, sy - 0.3, 10), P(x + 0.26, sy - 0.3, 10), P(x + 0.26, sy + 0.3, 10), P(x - 0.26, sy + 0.3, 10)], '#4a3a34'); poly([P(x - 0.26, sy + 0.3, 1), P(x + 0.26, sy + 0.3, 1), P(x + 0.26, sy + 0.3, 10), P(x - 0.26, sy + 0.3, 10)], '#241c18'); line(P(x - 0.26, sy + 0.3, 10), P(x + 0.26, sy + 0.3, 10), 1, '#ff9a4a'); }
    jambs('#2c2422', (x) => { const [bx, by] = P(x, y - 0.22, JH); g.fillStyle = '#1a1412'; g.beginPath(); g.ellipse(bx, by, 14, 6, 0, 0, Math.PI * 2); g.fill(); glow(bx, by - 8, 26, 'rgba(255,150,60,0.9)'); R(bx - 4, by - 12, 8, 8, '#ffd27a'); });
    for (const [a, c] of [[L0, L1], [R0, R1]] as const) for (let t2 = 0; t2 < 6; t2++) { const [x, yy] = P(a + rnd() * (c - a), y, 10 + rnd() * (JH - 20)); R(x, yy, 1, 6 + rnd() * 10, '#ff7a24', 0.9); }
    const [gx, gy] = P(m, y - 0.5, 4); glow(gx, gy, 70, 'rgba(255,120,40,0.45)');
    if (!open) {
      for (const z of [34, 66, 98]) { const a = P(L1, y, z), c = P(R0, y, z); const sag = 10; g.strokeStyle = '#1e1c1e'; g.lineWidth = 6; g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo((a[0] + c[0]) / 2, (a[1] + c[1]) / 2 + sag, c[0], c[1]); g.stroke(); g.strokeStyle = '#6a6460'; g.lineWidth = 2; g.setLineDash([5, 4]); g.beginPath(); g.moveTo(a[0], a[1] - 1); g.quadraticCurveTo((a[0] + c[0]) / 2, (a[1] + c[1]) / 2 + sag - 1, c[0], c[1] - 1); g.stroke(); g.setLineDash([]); }
      const [lx, ly] = P(m, y + 0.02, 62); g.fillStyle = '#3a3230'; g.fillRect(lx - 9, ly - 6, 18, 16); g.strokeStyle = '#6a6460'; g.lineWidth = 3; g.beginPath(); g.arc(lx, ly - 7, 6, Math.PI, 0); g.stroke(); R(lx - 1, ly, 2, 5, '#0a0808');
    } else for (const [x0, dir] of [[L1, 1], [R0, -1]] as const) for (const z of [34, 66, 98]) { const a = P(x0, y, z); g.strokeStyle = '#1e1c1e'; g.lineWidth = 5; g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo(a[0] + dir * 6, a[1] + 16, a[0] + dir * 3, a[1] + 30); g.stroke(); }
  } else if (th === 'mask') {
    // 5층: 흰 돌 문설주(작은 가면들) · 사이를 막은 거대한 가면 — 왼쪽 반은 웃고 오른쪽 반은 운다. 열리면 두 쪽이 문설주 뒤로 미끄러져 들어간다
    jambs('#9c948e', (x) => { const [cx, cy] = P(x, y + 0.02, JH - 20); g.fillStyle = '#efe8e0'; g.beginPath(); g.ellipse(cx, cy, 7, 9, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#1a1416'; g.fillRect(cx - 4, cy - 3, 3, 2); g.fillRect(cx + 1, cy - 3, 3, 2); g.strokeStyle = '#c9a23e'; g.lineWidth = 1.5; g.stroke(); });
    const half = (xa: number, xb: number, smile: boolean) => {
      front(xa, xb, 0, FH, '#e8e0d6');
      const xm = smile ? xb : xa, [ex, ey] = P(smile ? xb - 0.45 : xa + 0.45, y, FH * 0.62);
      g.fillStyle = '#120c10'; g.beginPath(); g.ellipse(ex, ey, 10, 6, smile ? -0.2 : 0.2, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#8a2a3a'; g.lineWidth = 3; g.beginPath(); const [mx0, my0] = P(smile ? xa + 0.2 : xa + 0.15, y, FH * 0.3), [mx1, my1] = P(smile ? xb : xb - 0.2, y, FH * 0.3); g.moveTo(mx0, my0); g.quadraticCurveTo((mx0 + mx1) / 2, (my0 + my1) / 2 + (smile ? 12 : -10), mx1, my1); g.stroke();
      if (!smile) { g.strokeStyle = 'rgba(201,162,62,0.9)'; g.lineWidth = 2; g.beginPath(); g.moveTo(ex, ey + 6); g.lineTo(ex - 2, ey + 34); g.stroke(); }
      g.fillStyle = 'rgba(230,120,140,0.35)'; const [cx, cy] = P(smile ? xb - 0.55 : xa + 0.55, y, FH * 0.45); g.beginPath(); g.ellipse(cx, cy, 9, 5, 0, 0, Math.PI * 2); g.fill();
      line(P(xa, y, FH), P(xb, y, FH), 2, '#c9a23e'); void xm;
    };
    if (!open) { half(L1, m, true); half(m, R0, false); line(P(m, y + 0.01, 0), P(m, y + 0.01, FH), 1, '#5a4a4e'); }
    else { front(L1, L1 + 0.12, 0, FH, '#d8d0c6'); front(R0 - 0.12, R0, 0, FH, '#d8d0c6'); }
  } else if (th === 'mirror') {
    // 6층 → 95차: 금 간 거울 가운데의 길쭉한 그림자와 사방으로 뻗은 금이 '벽에 붙은 큰 모기'처럼 보이던 것을 다시 그렸다.
    //   은빛 문설주 사이 두꺼운 은 테(빛 받는 윗변 · 그늘 진 아랫변 · 안쪽 경사) · 차가운 은빛 유리 · 비스듬한 빛 띠 두 줄 · 아래는 땅이 비쳐 어둡다 ·
    //   테 꼭대기 반달 박공과 은 원판 · 금은 아래 귀퉁이에서 올라온 가는 금 한 줄뿐. 열리면 유리가 사라지고 테만 남아 계단이 그대로 보인다 (테 안쪽에 은빛 일렁임 · 발치에 유리 조각)
    jambs('#8a94a2', (x) => { const [cx, cy] = P(x, y + 0.02, JH + 4); g.fillStyle = '#e8eef4'; g.beginPath(); g.arc(cx, cy, 6, 0, Math.PI * 2); g.fill(); g.fillStyle = '#9aa6b6'; g.beginPath(); g.arc(cx + 2, cy + 1, 3.5, 0, Math.PI * 2); g.fill(); });
    const FW = (R0 - L1) * (TW / 2); // 테 가로 (벽면 따라 잰 가로 점)
    const onFace = (draw: () => void) => { const [ox, oy] = P(L1, y, 0); g.save(); g.setTransform(1, 0.5, 0, 1, ox, oy); draw(); g.restore(); };
    const T = 7, TOP = FH + 10; // 테 두께 · 테 윗변 높이
    onFace(() => {
      // 테 바깥 (그늘 → 몸 → 빛)
      g.fillStyle = '#4a525e'; g.fillRect(0, -TOP - 2, FW, TOP + 2);
      g.fillStyle = '#aeb8c6'; g.fillRect(1, -TOP - 1, FW - 2, TOP);
      g.fillStyle = '#e4eaf2'; g.fillRect(1, -TOP - 1, FW - 2, 2); g.fillRect(1, -TOP - 1, 2, TOP);
      g.fillStyle = '#6a7482'; g.fillRect(FW - 3, -TOP - 1, 2, TOP); g.fillRect(1, -3, FW - 2, 2);
      // 테의 돋을새김 (작은 마름모가 줄지어)
      for (let x = 10; x < FW - 8; x += 12) { g.fillStyle = '#d8e0ea'; g.fillRect(x, -TOP + 2, 2, 2); g.fillStyle = '#5a6472'; g.fillRect(x + 1, -TOP + 3, 1, 1); }
      for (let z = 14; z < TOP - 8; z += 12) for (const x of [3, FW - 5]) { g.fillStyle = '#d8e0ea'; g.fillRect(x, -z, 2, 2); }
      // 안쪽 경사 (유리 쪽으로 꺾인 면)
      g.fillStyle = '#5e6876'; g.fillRect(T - 2, -TOP + T - 2, FW - 2 * T + 4, TOP - T);
      if (!open) {
        const gx0 = T, gx1 = FW - T, gz0 = 0, gz1 = TOP - T;
        const gr = g.createLinearGradient(0, -gz1, 0, -gz0); gr.addColorStop(0, '#dfe7f1'); gr.addColorStop(0.45, '#a9b6c8'); gr.addColorStop(1, '#5c6878');
        g.fillStyle = gr; g.fillRect(gx0, -gz1, gx1 - gx0, gz1 - gz0);
        // 비스듬한 빛 띠 두 줄 (유리 안에서만)
        g.save(); g.beginPath(); g.rect(gx0, -gz1, gx1 - gx0, gz1 - gz0); g.clip();
        const band = (x: number, wd: number, a: number) => { g.fillStyle = `rgba(250,252,255,${a})`; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + wd, 0); g.lineTo(x + wd + gz1 * 0.55, -gz1); g.lineTo(x + gz1 * 0.55, -gz1); g.closePath(); g.fill(); };
        band(gx0 - 10, 9, 0.5); band(gx0 + 6, 3, 0.4); band(gx0 + (gx1 - gx0) * 0.55, 5, 0.22);
        // 위층 빛이 아련히 비친다
        const lg = g.createRadialGradient((gx0 + gx1) / 2, -gz1 + 10, 2, (gx0 + gx1) / 2, -gz1 + 10, 40); lg.addColorStop(0, 'rgba(255,250,236,0.45)'); lg.addColorStop(1, 'rgba(255,250,236,0)'); g.fillStyle = lg; g.fillRect(gx0, -gz1, gx1 - gx0, 60);
        // 금 한 줄: 아래 왼쪽 귀퉁이에서 올라간다
        let cx = gx0 + 3, cz = 4; g.lineWidth = 1;
        for (let k = 0; k < 7; k++) { const nx = cx + 3 + rnd() * 7, nz = cz + 6 + rnd() * 9; g.strokeStyle = 'rgba(40,46,58,0.8)'; g.beginPath(); g.moveTo(cx + 1, -cz + 1); g.lineTo(nx + 1, -nz + 1); g.stroke(); g.strokeStyle = '#f8fbff'; g.beginPath(); g.moveTo(cx, -cz); g.lineTo(nx, -nz); g.stroke(); if (k === 3) { g.beginPath(); g.moveTo(nx, -nz); g.lineTo(nx + 9, -nz + 2); g.stroke(); } cx = nx; cz = nz; }
        g.restore();
      } else {
        for (let q = 0; q < 34; q++) { const side = rnd() < 0.5, x = side ? T + rnd() * 5 : FW - T - rnd() * 5, z = rnd() * (TOP - T); g.fillStyle = `rgba(230,240,255,${0.5 + rnd() * 0.5})`; g.fillRect(Math.round(x), Math.round(-z), 1, 2); }
      }
      // 꼭대기: 반달 박공과 은 원판
      const mx = FW / 2;
      g.fillStyle = '#4a525e'; g.beginPath(); g.moveTo(mx - 26, -TOP - 1); g.quadraticCurveTo(mx, -TOP - 30, mx + 26, -TOP - 1); g.closePath(); g.fill();
      g.fillStyle = '#b8c2d0'; g.beginPath(); g.moveTo(mx - 23, -TOP - 2); g.quadraticCurveTo(mx, -TOP - 26, mx + 23, -TOP - 2); g.closePath(); g.fill();
      g.fillStyle = '#eef3f8'; g.beginPath(); g.arc(mx, -TOP - 11, 6, 0, Math.PI * 2); g.fill(); g.fillStyle = '#8a96a6'; g.beginPath(); g.arc(mx + 1.5, -TOP - 10, 3.5, 0, Math.PI * 2); g.fill();
    });
    if (open) for (let q = 0; q < 10; q++) { const [x, yy] = P(L1 + 0.2 + rnd() * (R0 - L1 - 0.4), y + 0.15 + rnd() * 0.5, 0); g.fillStyle = q % 2 ? '#dfe8f4' : '#8a96a8'; g.beginPath(); g.moveTo(x, yy - 3); g.lineTo(x + 3, yy); g.lineTo(x - 2, yy + 1); g.closePath(); g.fill(); }
  } else if (th === 'forest') {
    // 8층: 검은 나무 둥치들이 문설주 · 사이는 엉킨 가시 덤불. 열리면 덤불이 양옆으로 휘어 오솔길이 난다
    const trunk = (x: number, h2: number, lean: number, w2 = 6) => { const [bx, by] = P(x, y - 0.2, 0), [tx, ty] = P(x + lean, y - 0.2, h2); g.strokeStyle = '#141410'; g.lineWidth = w2; g.beginPath(); g.moveTo(bx, by); g.quadraticCurveTo(bx + lean * 18, by - h2 * 0.5, tx, ty); g.stroke(); g.strokeStyle = '#2a2a1e'; g.lineWidth = 2; g.beginPath(); g.moveTo(bx - 2, by); g.quadraticCurveTo(bx - 2 + lean * 18, by - h2 * 0.5, tx - 2, ty); g.stroke(); g.fillStyle = '#1c2616'; for (let q = 0; q < 5; q++) { g.beginPath(); g.ellipse(tx + (rnd() - 0.5) * 26, ty + (rnd() - 0.2) * 16, 12 + rnd() * 8, 8 + rnd() * 5, 0, 0, Math.PI * 2); g.fill(); } };
    for (const x of [L0 + 0.1, L1, R0, R1 - 0.1]) trunk(x, JH * (0.9 + rnd() * 0.2), (x < m ? -1 : 1) * 0.12, 8);
    if (!open) { for (let t2 = 0; t2 < 9; t2++) trunk(L1 + 0.2 + rnd() * (R0 - L1 - 0.4), 60 + rnd() * 50, (rnd() - 0.5) * 0.4, 5); for (let t2 = 0; t2 < 50; t2++) { const [sx, sy] = P(L1 + rnd() * (R0 - L1), y, 6 + rnd() * 90); g.strokeStyle = '#2a2a1c'; g.lineWidth = 1; g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + (rnd() - 0.5) * 26, sy + (rnd() - 0.5) * 14); g.stroke(); } }
    else for (const sd of [-1, 1]) for (let t2 = 0; t2 < 3; t2++) trunk(sd < 0 ? L1 + 0.1 : R0 - 0.1, 70 + rnd() * 40, sd * (0.5 + rnd() * 0.3), 5);
  } else if (th === 'clock') {
    // 9층 → 95차: 태엽 장치 문 (사용자 참고 그림: 청동 문 두 짝 · 겹겹의 둥근 다이얼 · 맞물린 톱니 · 덩굴무늬 · 리벳 · 문틈으로 새는 금빛)
    //   벽면을 따라 비스듬히 선다. 닫히면 문틈 한가운데를 큰 다이얼 자물쇠가 덮고 둘레 톱니가 맞물려 있다 · 열리면 두 짝이 안쪽으로 돌아 금빛이 쏟아진다
    const BR = '#2c2216', BRL = '#5a4424', GD = '#a8823a', GDL = '#e8c870', GDD = '#6a4e22';
    const mx = (L1 + R0) / 2, DW = (R0 - L1) * (TW / 2), DH = FH + 14, half = DW / 2;
    const face = (draw: () => void) => { const [ox, oy] = P(mx, y + 0.01, 0); g.save(); g.setTransform(1, 0.5, 0, 1, ox, oy); draw(); g.restore(); };
    const gearPath = (cx: number, cz: number, r: number, teeth: number, rot: number) => { g.beginPath(); for (let q = 0; q < teeth * 4; q++) { const a = rot + (q / (teeth * 4)) * Math.PI * 2, rr = (q % 4 < 2) ? r * 1.13 : r; const px = cx + Math.cos(a) * rr, pz = cz + Math.sin(a) * rr; if (q) g.lineTo(px, -pz); else g.moveTo(px, -pz); } g.closePath(); };
    const gear = (cx: number, cz: number, r: number, teeth: number, rot: number, col: string) => {
      gearPath(cx + 2, cz - 2, r, teeth, rot); g.fillStyle = 'rgba(10,6,2,0.6)'; g.fill(); // 그늘
      gearPath(cx, cz, r, teeth, rot); g.fillStyle = col; g.fill(); g.strokeStyle = GDD; g.lineWidth = 1; g.stroke();
      g.fillStyle = shade(col, 0.55); g.beginPath(); g.arc(cx, -cz, r * 0.72, 0, Math.PI * 2); g.fill();
      for (let q = 0; q < 5; q++) { const a = rot + q * Math.PI * 2 / 5; g.strokeStyle = col; g.lineWidth = Math.max(1.5, r * 0.16); g.beginPath(); g.moveTo(cx, -cz); g.lineTo(cx + Math.cos(a) * r * 0.72, -(cz + Math.sin(a) * r * 0.72)); g.stroke(); }
      g.fillStyle = GDL; g.beginPath(); g.arc(cx, -cz, r * 0.22, 0, Math.PI * 2); g.fill(); g.fillStyle = GDD; g.beginPath(); g.arc(cx + 0.5, -cz, r * 0.09, 0, Math.PI * 2); g.fill();
    };
    const scroll = (x: number, z: number, s2: number, dir: number) => { g.strokeStyle = GD; g.lineWidth = 1; g.beginPath(); for (let t = 0; t <= 1.001; t += 0.05) { const a = t * Math.PI * 2.4, rr = s2 * (1 - t * 0.7); const px = x + dir * Math.cos(a) * rr, pz = z + Math.sin(a) * rr; if (t) g.lineTo(px, -pz); else g.moveTo(px, -pz); } g.stroke(); };
    const leaf = (x0: number, x1: number, side: number) => { // 문짝 한 장 (청동 · 테두리 · 판 두 칸 · 덩굴무늬 · 리벳)
      const w2 = x1 - x0;
      g.fillStyle = BR; g.fillRect(x0, -DH, w2, DH);
      g.fillStyle = BRL; g.fillRect(x0, -DH, w2, 2); g.fillRect(side < 0 ? x0 : x1 - 2, -DH, 2, DH);
      for (const [za, zb] of [[6, DH * 0.42], [DH * 0.46, DH - 6]]) { g.strokeStyle = GDD; g.lineWidth = 2; g.strokeRect(x0 + 4, -zb, w2 - 8, zb - za); g.strokeStyle = 'rgba(232,200,112,0.55)'; g.lineWidth = 1; g.strokeRect(x0 + 5, -zb + 1, w2 - 10, zb - za - 2); scroll(x0 + w2 / 2, (za + zb) / 2 + 4, Math.min(9, w2 * 0.22), side); scroll(x0 + w2 / 2, (za + zb) / 2 - 6, Math.min(6, w2 * 0.16), -side); }
      for (let z = 5; z < DH - 3; z += 7) for (const x of [x0 + 2, x1 - 3]) { g.fillStyle = GD; g.fillRect(Math.round(x), Math.round(-z), 1, 1); }
    };
    if (!open) {
      face(() => {
        leaf(-half, 0, -1); leaf(0, half, 1);
        // 문틈의 금빛
        const sl = g.createLinearGradient(-3, 0, 3, 0); sl.addColorStop(0, 'rgba(255,214,120,0)'); sl.addColorStop(0.5, 'rgba(255,236,170,0.95)'); sl.addColorStop(1, 'rgba(255,214,120,0)');
        g.fillStyle = sl; g.fillRect(-3, -DH, 6, DH);
        // 둘레 톱니 (다이얼 뒤에서 맞물린다)
        const DZ = DH * 0.54;
        gear(-half * 0.55, DZ + 26, 13, 12, 0.2, '#8a6a2e'); gear(half * 0.6, DZ - 24, 15, 13, 0.5, '#8a6a2e'); gear(-half * 0.48, DZ - 30, 10, 10, 0.1, GD); gear(half * 0.5, DZ + 30, 9, 9, 0.3, GD);
        // 큰 다이얼 자물쇠: 겹겹의 고리 · 눈금 · 가운데 축 · 양옆으로 뻗은 빗장 팔
        for (const sx of [-1, 1]) { g.fillStyle = GDD; g.fillRect(Math.min(0, sx * (half - 6)), -(DZ + 3), Math.abs(half - 6), 6); g.fillStyle = GDL; g.fillRect(Math.min(0, sx * (half - 6)), -(DZ + 3), Math.abs(half - 6), 1); g.fillStyle = GD; g.beginPath(); g.arc(sx * (half - 7), -DZ, 4, 0, Math.PI * 2); g.fill(); }
        const rings: [number, string][] = [[30, GDD], [28, GD], [25, '#3a2a14'], [22, GDL], [20, GD], [16, '#3a2a14'], [13, GD], [10, GDD], [7, GDL], [4, GDD]];
        for (const [r, c] of rings) { g.fillStyle = c; g.beginPath(); g.arc(0, -DZ, r, 0, Math.PI * 2); g.fill(); }
        for (let q = 0; q < 36; q++) { const a = q * Math.PI / 18, r0 = q % 3 ? 26 : 24; g.strokeStyle = '#1a1208'; g.lineWidth = 1; g.beginPath(); g.moveTo(Math.cos(a) * r0, -DZ + Math.sin(a) * r0); g.lineTo(Math.cos(a) * 28, -DZ + Math.sin(a) * 28); g.stroke(); }
        for (let q = 0; q < 8; q++) { const a = q * Math.PI / 4 + 0.2; g.fillStyle = '#1a1208'; g.fillRect(Math.round(Math.cos(a) * 18), Math.round(-DZ + Math.sin(a) * 18), 2, 2); }
        g.strokeStyle = 'rgba(255,244,210,0.75)'; g.lineWidth = 1.5; g.beginPath(); g.arc(0, -DZ, 27, Math.PI * 1.05, Math.PI * 1.45); g.stroke(); g.beginPath(); g.arc(0, -DZ, 19, Math.PI * 1.1, Math.PI * 1.4); g.stroke(); // 놋쇠 윤 (왼쪽 위 테에만)
      });
      const [lx, ly] = P(mx, y + 0.1, 0); glow(lx, ly, 46, 'rgba(255,200,110,0.4)'); // 문틈 빛이 바닥에
    } else {
      face(() => {
        // 안쪽으로 돈 두 짝 (돌쩌귀에서 뒤로) — 사이로 금빛이 쏟아진다
        const th2 = 1.2, cw = Math.cos(th2), sw = Math.sin(th2);
        const lg = g.createLinearGradient(0, -DH, 0, 0); lg.addColorStop(0, 'rgba(255,226,150,0.85)'); lg.addColorStop(1, 'rgba(255,190,90,0.35)');
        g.fillStyle = lg; g.fillRect(-half + 2, -DH, DW - 4, DH);
        for (const sd of [-1, 1]) {
          const hx = sd * half, fx = hx - sd * half * cw + half * sw, fdz = half * sw;
          g.fillStyle = sd < 0 ? '#3a2c18' : '#241a0e';
          g.beginPath(); g.moveTo(hx, 0); g.lineTo(fx, -fdz); g.lineTo(fx, -(DH + fdz)); g.lineTo(hx, -DH); g.closePath(); g.fill();
          g.strokeStyle = GD; g.lineWidth = 1; g.beginPath(); g.moveTo(fx, -fdz); g.lineTo(fx, -(DH + fdz)); g.stroke();
          for (let z = 12; z < DH; z += 22) { g.strokeStyle = GDD; g.beginPath(); g.moveTo(hx, -z); g.lineTo(fx, -(z + fdz)); g.stroke(); }
        }
        gear(-half - 2, 26, 11, 11, 0.4, '#8a6a2e'); gear(half + 2, DH - 30, 12, 12, 0.1, '#8a6a2e'); // 문틀 곁으로 비켜 선 톱니
      });
      const [gx, gy] = P(mx, y - 0.2, FH * 0.5); glow(gx, gy, 90, 'rgba(255,210,120,0.55)');
    }
    // 문 위 상인방: 청동 띠 · 작은 톱니 셋 · 가운데 시계판
    face(() => {
      g.fillStyle = '#1a140c'; g.fillRect(-half - 6, -(DH + 22), DW + 12, 24);
      g.fillStyle = BRL; g.fillRect(-half - 6, -(DH + 22), DW + 12, 3); g.fillStyle = GD; g.fillRect(-half - 6, -(DH + 2), DW + 12, 2);
      for (const [x, r, t2] of [[-half + 10, 7, 8], [half - 10, 7, 8]] as const) gear(x, DH + 11, r, t2, rnd(), GD);
      g.fillStyle = GDD; g.beginPath(); g.arc(0, -(DH + 12), 12, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#ece2c8'; g.beginPath(); g.arc(0, -(DH + 12), 10, 0, Math.PI * 2); g.fill();
      for (let q = 0; q < 12; q++) { const a = q * Math.PI / 6; g.fillStyle = '#2a2018'; g.fillRect(Math.round(Math.cos(a) * 8), Math.round(-(DH + 12) + Math.sin(a) * 8), 1, 1); }
      g.strokeStyle = '#1a1410'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, -(DH + 12)); g.lineTo(-1, -(DH + 19)); g.moveTo(0, -(DH + 12)); g.lineTo(5, -(DH + 11)); g.stroke(); // 멈춘 바늘
    });
    // 문설주: 청동 띠 두른 돌 + 꼭대기 작은 진자 시계
    jambs('#4a4234', (x) => { for (const z of [28, 70, 112]) front(x - 0.24, x + 0.24, z, z + 4, GD, y + 0.01); const [cx, cy] = P(x, y + 0.02, JH + 8); g.fillStyle = GDD; g.beginPath(); g.arc(cx, cy, 8, 0, Math.PI * 2); g.fill(); g.fillStyle = '#ece2c8'; g.beginPath(); g.arc(cx, cy, 6, 0, Math.PI * 2); g.fill(); g.strokeStyle = '#2a2018'; g.lineWidth = 1; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + 3, cy - 3); g.stroke(); });
  } else if (th === 'well') {
    // 206차 15층: 말라 버린 수문 — 14층 우물에서 흘러내리던 물길 끝. 사암을 쌓은 문설주(물이 줄며 남긴 흰 띠) 사이에 굵은 널빤지를 쇠띠로 묶은 수문짝 ·
    //   가로보 위 큰 쇠 바퀴(감는 손잡이) · 닫혀 있으면 사슬과 물방울 동전을 새긴 자물쇠, 문짝 밑으로 마른 진흙이 굳었다. 이기면 수문짝이 가로보 밑까지 감겨 올라간다
    jambs('#9a8266', (x) => { for (const z of [JH * 0.35, JH * 0.62]) front(x - 0.2, x + 0.2, z, z + 2, '#e2d6be', y + 0.01); });
    front(L1, R0, FH, FH + 14, '#7a6248'); front(L1, R0, FH + 14, FH + 17, '#9a8266');
    { const [wx, wy] = P(m, y + 0.02, FH + 34); g.strokeStyle = '#2e2a26'; g.lineWidth = 4; g.beginPath(); g.arc(wx, wy, 15, 0, Math.PI * 2); g.stroke(); g.strokeStyle = '#6a6460'; g.lineWidth = 1.5; g.beginPath(); g.arc(wx, wy, 15, 0, Math.PI * 2); g.stroke();
      for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2 + (open ? 0.4 : 0); line([wx, wy], [wx + Math.cos(a) * 14, wy + Math.sin(a) * 14], 2, '#3a3632'); }
      R(wx - 3, wy - 3, 6, 6, '#4a4440'); line([wx + 15, wy], [wx + 24, wy - 6], 2, '#5a4028'); R(wx + 23, wy - 9, 4, 6, '#7a5838'); }
    const lift = open ? FH - 26 : 0, plank = '#6a4e32';
    for (let x = L1 + 0.02, k = 0; x < R0 - 0.02; x += 0.3, k++) { front(x, Math.min(R0 - 0.02, x + 0.28), lift, FH, k % 2 ? plank : shade(plank, 1.12)); line(P(x, y + 0.01, lift + 4), P(x + 0.02, y + 0.01, FH - 6), 1, shade(plank, 0.7)); }
    for (const z of [lift + 14, (lift + FH) / 2, FH - 14]) { front(L1, R0, z, z + 5, '#3a3a3c', y + 0.015); for (let x = L1 + 0.15; x < R0; x += 0.55) { const [rx, ry] = P(x, y + 0.02, z + 2.5); R(rx - 1, ry - 1, 2, 2, '#8a8680'); } }
    if (!open) {
      for (let t2 = 0; t2 < 12; t2++) { const [x, yy] = P(L1 + rnd() * (R0 - L1), y + 0.05, 0); g.fillStyle = '#5a4430'; g.beginPath(); g.ellipse(x, yy, 6 + rnd() * 6, 2.5, 0, 0, Math.PI * 2); g.fill(); } // 문짝 밑에 굳은 진흙
      const a = P(L1 + 0.1, y + 0.03, FH * 0.55), c = P(R0 - 0.1, y + 0.03, FH * 0.45); g.strokeStyle = '#2a2826'; g.lineWidth = 5; g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo((a[0] + c[0]) / 2, (a[1] + c[1]) / 2 + 12, c[0], c[1]); g.stroke(); g.strokeStyle = '#5a5652'; g.lineWidth = 2; g.stroke();
      const [lx, ly] = P(m, y + 0.04, FH * 0.42); g.fillStyle = '#4a4440'; g.fillRect(lx - 9, ly - 4, 18, 15); g.strokeStyle = '#7a746e'; g.lineWidth = 3; g.beginPath(); g.arc(lx, ly - 5, 6, Math.PI, 0); g.stroke();
      g.fillStyle = '#c9a23e'; g.beginPath(); g.arc(lx, ly + 3, 4.5, 0, Math.PI * 2); g.fill(); g.fillStyle = '#9ad8e8'; g.beginPath(); g.moveTo(lx, ly); g.quadraticCurveTo(lx + 2.5, ly + 3.5, lx, ly + 5.5); g.quadraticCurveTo(lx - 2.5, ly + 3.5, lx, ly); g.fill();
    } else { const [gx, gy] = P(m, y - 0.4, 20); glow(gx, gy, 60, 'rgba(160,210,230,0.18)'); } // 열리면 위층(14층 우물)에서 서늘한 바람과 희미한 물빛
  } else if (th === 'rot') {
    // 10층: 곰팡이 핀 성벽 문설주(총안) · 돌 가로보 · 내리닫이 쇠창살. 열리면 창살이 가로보 밑까지 들려 올라간다
    jambs('#4e4434', (x) => { for (const dx of [-0.16, 0.08]) front(x + dx, x + dx + 0.1, JH, JH + 12, '#5e5444', y + 0.01); });
    front(L1, R0, FH, FH + 16, '#4a4032'); front(L1, R0, FH + 16, FH + 19, '#5e5444');
    for (let t2 = 0; t2 < 16; t2++) { const [sx, sy] = P(L0 + rnd() * (R1 - L0), y + 0.02, rnd() * JH); g.fillStyle = 'rgba(90,120,60,0.55)'; g.beginPath(); g.ellipse(sx, sy, 3 + rnd() * 5, 2 + rnd() * 2, 0, 0, Math.PI * 2); g.fill(); }
    const bottom = open ? FH - 22 : 0;
    for (let x = L1 + 0.12; x < R0; x += 0.24) line(P(x, y, bottom), P(x, y, FH), 2, '#2a2a2e');
    for (let z = bottom + 18; z < FH; z += 24) line(P(L1, y, z), P(R0, y, z), 2, '#3a3a40');
    if (!open) for (let x = L1 + 0.12; x < R0; x += 0.24) { const [px, py] = P(x, y, 0); g.fillStyle = '#4a4a50'; g.beginPath(); g.moveTo(px - 2, py - 4); g.lineTo(px + 2, py - 4); g.lineTo(px, py + 2); g.closePath(); g.fill(); }
  } else if (th === 'archive') {
    // 11층: 천장 없는 하늘로 솟은 책장 두 짝이 문설주 · 사이에 책이 빽빽한 책장 문. 열리면 책장 문이 안쪽으로 돌아 비스듬히 선다
    const wood = '#3e2c1e', cols = ['#6a2a24', '#2a3a5a', '#4a5a2a', '#7a6a3a', '#3a2a4a', '#5a4a3a', '#2a4a4a'];
    const shelf = (xa: number, xb: number, h2: number) => { front(xa, xb, 0, h2, wood); for (let z = 6; z < h2 - 6; z += 20) { front(xa, xb, z, z + 3, shade(wood, 1.3), y + 0.01); for (let x = xa + 0.05; x < xb - 0.05; x += 0.08 + rnd() * 0.04) front(x, x + 0.06, z + 3, z + 3 + 11 + rnd() * 5, cols[Math.floor(rnd() * cols.length)], y + 0.015); } };
    jambs(wood); shelf(L0 + 0.04, L1 - 0.04, JH - 6); shelf(R0 + 0.04, R1 - 0.04, JH - 6);
    if (!open) shelf(L1, R0, FH);
    else { const a = P(L1, y, 0), b2 = P(L1 + 0.35, y - 0.8, 0), c = P(L1 + 0.35, y - 0.8, FH), d2 = P(L1, y, FH); poly([a, b2, c, d2], shade(wood, 0.8)); for (let z = 8; z < FH; z += 20) line(P(L1, y, z), P(L1 + 0.35, y - 0.8, z), 2, '#6a2a24'); }
    const [lx, ly] = P(m, y + 0.03, JH - 2); g.fillStyle = '#c9a23e'; g.fillRect(lx - 18, ly - 5, 36, 7); g.fillStyle = '#1a1208'; g.fillRect(lx - 14, ly - 3, 28, 3);
  } else if (th === 'palace') {
    // 12층 → 95차: 정면으로 납작하던 해골을 벽면을 따라 비스듬히 선 입체로. 해골 · 척추뼈 문설주 모두 뒤(-j)로 두께가 있다 (오른쪽 옆면 · 윗면이 보인다).
    //   큰 해골이 문 위를 덮고(붉게 타는 깊은 눈구멍 · 콧구멍 · 광대 · 윗니 한 줄), 닫히면 아래턱이 땅까지 내려와 이를 앙다문 문짝이 되고, 열리면 턱이 땅으로 꺼져 입이 문이 된다
    const BONE = '#d8ccb0', BONEL = '#efe6cf', BONED = '#9c8e72', SIDE = '#7a6c54', SIDED = '#4e4434';
    const mx = (L0 + R1) / 2;
    const face = (draw: () => void) => { const [ox, oy] = P(mx, y + 0.02, 0); g.save(); g.setTransform(1, 0.5, 0, 1, ox, oy); draw(); g.restore(); };
    // 뒤로 두께: 지역 좌표에서 (+k, -k)로 밀며 겹쳐 칠한다 (뒤 → 앞, 어두운 → 덜 어두운)
    const extrude = (path: (dx: number, dz: number) => void, depth: number, front: string | CanvasGradient, side = SIDE, sideD = SIDED) => {
      for (let k = depth; k >= 1; k--) { g.fillStyle = k > depth * 0.6 ? sideD : side; g.beginPath(); path(k, k); g.fill(); }
      g.fillStyle = front; g.beginPath(); path(0, 0); g.fill();
    };
    const ell = (cx: number, cz: number, rx: number, rz: number) => (dx: number, dz: number) => g.ellipse(cx + dx, -(cz + dz), rx, rz, 0, 0, Math.PI * 2);
    face(() => {
      // 척추뼈 문설주 (양옆, 아래에서 위로 — 뼈마디 · 옆 돌기 · 마디 사이 연골)
      const jx = (R1 - L0) / 2 * (TW / 2) - 9;
      for (const sx of [-1, 1]) for (let z = 4, n = 0; z < JH - 36; z += 13, n++) {
        const cx = sx * jx, wd = 11 - Math.min(3, n * 0.25);
        extrude((dx, dz) => { g.ellipse(cx + dx - wd - 4, -(z + 6 + dz), 5, 3, 0, 0, Math.PI * 2); g.ellipse(cx + dx + wd + 4, -(z + 6 + dz), 5, 3, 0, 0, Math.PI * 2); }, 6, BONED);
        extrude((dx, dz) => g.roundRect(cx - wd + dx, -(z + 11 + dz), wd * 2, 10, 4), 9, BONE);
        g.fillStyle = BONEL; g.fillRect(Math.round(cx - wd + 2), Math.round(-(z + 10)), Math.round(wd * 2 - 6), 2);
        g.fillStyle = '#5a4c3a'; g.fillRect(Math.round(cx - wd + 1), Math.round(-z - 1), Math.round(wd * 2 - 2), 2);
      }
      // 해골
      const CZ = FH + 30;
      const skullPath = (dx: number, dz: number) => {
        g.ellipse(dx, -(CZ + 8 + dz), 56, 48, 0, Math.PI * 0.98, Math.PI * 2.02); // 머리뼈 둥근 윗부분
        g.lineTo(54 + dx, -(CZ - 8 + dz)); g.quadraticCurveTo(60 + dx, -(CZ - 24 + dz), 46 + dx, -(CZ - 30 + dz)); // 오른 광대
        g.quadraticCurveTo(38 + dx, -(CZ - 34 + dz), 36 + dx, -(CZ - 44 + dz)); g.lineTo(-36 + dx, -(CZ - 44 + dz)); // 위턱
        g.quadraticCurveTo(-38 + dx, -(CZ - 34 + dz), -46 + dx, -(CZ - 30 + dz)); g.quadraticCurveTo(-60 + dx, -(CZ - 24 + dz), -54 + dx, -(CZ - 8 + dz)); g.closePath();
      };
      const fr = g.createRadialGradient(-18, -(CZ + 26), 6, 0, -CZ, 70); fr.addColorStop(0, BONEL); fr.addColorStop(0.55, BONE); fr.addColorStop(1, BONED);
      extrude(skullPath, 16, fr);
      // 관자 · 광대 아래 그늘, 정수리 봉합선과 금
      g.fillStyle = 'rgba(90,72,50,0.35)'; g.beginPath(); g.ellipse(44, -(CZ + 2), 10, 18, -0.2, 0, Math.PI * 2); g.fill(); g.beginPath(); g.ellipse(-46, -(CZ + 2), 8, 16, 0.2, 0, Math.PI * 2); g.fill();
      g.fillStyle = 'rgba(110,88,60,0.4)'; g.beginPath(); g.ellipse(0, -(CZ - 30), 34, 8, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = 'rgba(96,78,56,0.8)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-6, -(CZ + 54)); for (let k = 0; k < 6; k++) g.lineTo(-6 + (k % 2 ? 4 : -3) + k * 3, -(CZ + 54 - k * 4)); g.stroke();
      g.beginPath(); g.moveTo(30, -(CZ + 40)); g.lineTo(26, -(CZ + 30)); g.lineTo(31, -(CZ + 24)); g.lineTo(28, -(CZ + 16)); g.stroke();
      // 눈구멍: 깊은 구멍(안쪽 벽이 아래 · 오른쪽에 보인다) · 안에서 붉게 타는 불
      for (const sx of [-1, 1]) {
        const ex = sx * 22, ez = CZ + 4;
        g.fillStyle = '#5a4a38'; g.beginPath(); g.ellipse(ex, -ez, 16, 14, sx * 0.12, 0, Math.PI * 2); g.fill(); // 눈두덩 그늘 테
        g.fillStyle = '#1a0c0a'; g.beginPath(); g.ellipse(ex, -ez, 14, 12.5, sx * 0.12, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#3a2418'; g.beginPath(); g.ellipse(ex + 3, -ez + 3, 10, 9, 0, 0, Math.PI); g.fill(); // 안쪽 아래 벽
        g.fillStyle = '#0a0404'; g.beginPath(); g.ellipse(ex + 1, -ez - 1, 9, 8, 0, 0, Math.PI * 2); g.fill();
        const fg = g.createRadialGradient(ex + 1, -ez, 0, ex + 1, -ez, 11); fg.addColorStop(0, 'rgba(255,214,120,1)'); fg.addColorStop(0.3, 'rgba(255,90,40,0.95)'); fg.addColorStop(1, 'rgba(120,10,6,0)'); g.fillStyle = fg; g.beginPath(); g.ellipse(ex + 1, -ez, 8, 7, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = BONEL; g.beginPath(); g.ellipse(ex - 2, -(ez + 13), 12, 2.5, 0, Math.PI, Math.PI * 2); g.fill(); // 눈썹뼈 빛
      }
      // 콧구멍 (뒤집힌 하트) · 안쪽 그늘
      g.fillStyle = '#140808'; g.beginPath(); g.moveTo(0, -(CZ - 22)); g.quadraticCurveTo(-9, -(CZ - 14), -5, -(CZ - 4)); g.quadraticCurveTo(-2, -(CZ - 2), 0, -(CZ - 7)); g.quadraticCurveTo(2, -(CZ - 2), 5, -(CZ - 4)); g.quadraticCurveTo(9, -(CZ - 14), 0, -(CZ - 22)); g.fill();
      g.fillStyle = BONED; g.fillRect(-1, -(CZ - 12), 2, 8);
      // 윗니 한 줄 (이 하나하나 두께가 있다)
      const tz = CZ - 44;
      for (let x = -32; x <= 26; x += 8.4) extrude((dx, dz) => g.roundRect(x + dx, -(tz + dz), 7.4, 13, [0, 0, 3, 3]), 4, x < 0 ? BONEL : BONE, '#8a7c60', '#6a5c44');
      // 아래턱
      const JAW = tz - 2; // 윗니 끝 높이
      if (!open) {
        // 닫힘: 아래턱이 땅까지 — 앙다문 아랫니 · 턱뼈 몸 · 양 끝 턱 가지가 광대 아래로 올라간다
        const jawPath = (dx: number, dz: number) => { g.moveTo(-40 + dx, -(JAW + dz)); g.lineTo(40 + dx, -(JAW + dz)); g.lineTo(42 + dx, -(JAW - 12 + dz)); g.lineTo(36 + dx, -(4 + dz)); g.lineTo(-36 + dx, -(4 + dz)); g.lineTo(-42 + dx, -(JAW - 12 + dz)); g.closePath(); };
        const jg = g.createLinearGradient(-40, 0, 40, 0); jg.addColorStop(0, BONEL); jg.addColorStop(0.6, BONE); jg.addColorStop(1, BONED);
        extrude(jawPath, 12, jg);
        for (let x = -32; x <= 26; x += 8.4) extrude((dx, dz) => g.roundRect(x + 0.6 + dx, -(JAW - 1 + dz), 7, 12, [3, 3, 0, 0]), 3, BONE, '#8a7c60', '#6a5c44');
        for (const sx of [-1, 1]) extrude((dx, dz) => { g.moveTo(sx * 40 + dx, -(JAW + dz)); g.lineTo(sx * 50 + dx, -(JAW + 26 + dz)); g.lineTo(sx * 44 + dx, -(JAW + 30 + dz)); g.lineTo(sx * 34 + dx, -(JAW + 4 + dz)); g.closePath(); }, 8, BONE);
        g.strokeStyle = 'rgba(90,70,50,0.55)'; g.lineWidth = 1; for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(-28 + k * 14, -8); g.lineTo(-26 + k * 14, -(JAW - 18)); g.stroke(); } // 턱뼈 결
        g.fillStyle = 'rgba(255,70,40,0.6)'; g.fillRect(-36, -(JAW - 12) - 1, 72, 1); // 앙다문 이 틈으로 새는 붉은 빛
      } else {
        // 열림: 턱이 땅으로 꺼졌다 — 바닥에 아랫니만 · 입 안은 붉게 타오른다 (그 너머로 계단)
        const mg = g.createLinearGradient(0, -JAW, 0, 0); mg.addColorStop(0, 'rgba(255,90,50,0.55)'); mg.addColorStop(1, 'rgba(255,90,50,0)');
        g.fillStyle = mg; g.fillRect(-38, -JAW, 76, 18);
        const lg2 = g.createLinearGradient(-40, 0, 40, 0); lg2.addColorStop(0, BONEL); lg2.addColorStop(1, BONED);
        extrude((dx, dz) => g.rect(-40 + dx, -(8 + dz), 80, 8), 10, lg2);
        for (let x = -32; x <= 26; x += 8.4) extrude((dx, dz) => g.roundRect(x + 0.6 + dx, -(18 + dz), 7, 11, [3, 3, 0, 0]), 3, BONE, '#8a7c60', '#6a5c44');
      }
    });
    if (open) { const [gx, gy] = P(mx, y, FH - 30); glow(gx, gy, 70, 'rgba(255,90,60,0.35)'); }
    for (const sx of [-1, 1]) { const [gx, gy] = P(mx + sx * 0.68, y + 0.02, FH + 34); glow(gx, gy, 26, 'rgba(255,70,30,0.55)'); } // 눈불이 벽에 번진다
  } else if (th === 'bakery') {
    // 150차 14층 (남쪽 바다 한가운데 디딤터): 굴뚝 없이 쇠사다리 하나만 — 하늘 끝까지 뻗고, 위로 갈수록 재 연기와 어둠에 녹아 끝이 보이지 않는다.
    //   사다리 뒤로 아주 희미한 빛줄기가 위에서 내려온다 (위층 대회당의 촛불빛). 높은 곳의 가로대 몇은 휘었거나 빠졌다 · 일흔 점마다 이음쇠.
    //   층주가 버티는 동안은 사다리가 걷어 올려져 아랫단이 허공에 떠 있다 (손이 닿지 않는다 · 끊어진 밧줄만 늘어졌다) · 이기면 디딤터 바닥까지 내려온다
    const lc = m, ly = y - 0.5, TOP = LAD_TOP, lift = open ? 0 : 48, HW = 0.32;
    const fade = (z: number) => (z < 180 ? 1 : z > 900 ? 0 : Math.pow(1 - (z - 180) / 720, 1.35));
    { // 빛줄기
      const [bx, by] = P(lc, ly - 0.02, 0), [, ty] = P(lc, ly, TOP);
      const gr = g.createLinearGradient(0, ty, 0, by); gr.addColorStop(0, 'rgba(240,226,190,0)'); gr.addColorStop(0.3, 'rgba(240,222,180,0.07)'); gr.addColorStop(0.75, 'rgba(255,196,130,0.05)'); gr.addColorStop(1, 'rgba(255,170,100,0)');
      g.fillStyle = gr; g.fillRect(bx - 15, ty, 30, by - ty);
    }
    const seg = (z0: number, z1: number, sx: number, wd: number, col: string) => { g.globalAlpha = fade((z0 + z1) / 2); line(P(lc + sx, ly, z0), P(lc + sx, ly, z1), wd, col); };
    for (let z = lift; z < TOP; z += 6) { const z1 = Math.min(TOP, z + 6.5); seg(z, z1, -HW, 3, '#6e665c'); seg(z, z1, HW, 3, '#4e4740'); seg(z, z1, -HW - 0.03, 1, '#a89a88'); if (z < 260) { g.globalAlpha = (1 - z / 260) * 0.8; line(P(lc + HW + 0.03, ly, z), P(lc + HW + 0.03, ly, z1), 1, '#e07a3a'); } } // 기둥 둘 (왼쪽 빛 · 아래쪽 오른편엔 등잔 · 숯불빛)
    for (let z = lift + 36; z < TOP; z += 70) for (const sx of [-HW, HW]) { g.globalAlpha = fade(z); const [x, yy] = P(lc + sx, ly, z); R(x - 2, yy - 5, 5, 7, '#2e2a26'); R(x - 1, yy - 4, 1, 1, '#8a8078'); R(x - 1, yy, 1, 1, '#8a8078'); } // 이음쇠
    for (let z = lift + 6, n = 0; z < TOP; z += 8, n++) { // 가로대
      const a = fade(z); if (a <= 0.02) continue;
      const gone = z > 280 && rnd() < 0.06, bent = !gone && z > 220 && rnd() < 0.07;
      if (gone) { g.globalAlpha = a; const [x, yy] = P(lc - HW, ly, z); R(x, yy - 1, 3, 2, '#4a443e'); continue; } // 빠진 가로대 (기둥에 토막만)
      g.globalAlpha = a;
      const A = P(lc - HW, ly, z), Bp = P(lc + HW, ly, z);
      if (bent) { g.strokeStyle = '#4e4842'; g.lineWidth = 2; g.beginPath(); g.moveTo(A[0], A[1]); g.quadraticCurveTo((A[0] + Bp[0]) / 2, (A[1] + Bp[1]) / 2 + 4, Bp[0], Bp[1]); g.stroke(); }
      else { line(A, Bp, 2, n % 5 === 0 ? '#5a534c' : '#665e56'); line([A[0], A[1] - 1], [Bp[0], Bp[1] - 1], 1, '#9a8e80'); }
      if (rnd() < 0.12) R(A[0] + (Bp[0] - A[0]) * rnd(), A[1] + (Bp[1] - A[1]) * 0.5, 2, 1, '#7a3a1a'); // 녹
    }
    g.globalAlpha = 1;
    for (let q = 0; q < 34; q++) { // 위쪽: 재 연기가 짙어진다 (끝이 보이지 않게)
      const z = 300 + Math.pow(rnd(), 0.7) * (TOP - 300), [x, yy] = P(lc + (rnd() - 0.5) * 1.5, ly, z);
      g.fillStyle = `rgba(16,10,8,${Math.min(0.6, ((z - 300) / (TOP - 300)) * 0.75)})`; g.beginPath(); g.ellipse(x, yy, 12 + rnd() * 20, 5 + rnd() * 9, 0, 0, Math.PI * 2); g.fill();
    }
    for (let q = 0; q < 18; q++) { const z = 20 + rnd() * 560, [x, yy] = P(lc + (rnd() - 0.5) * 1.1, ly, z); g.globalAlpha = fade(z); R(x, yy, 1, 1, rnd() < 0.5 ? '#ff7a24' : '#ffb04a'); } // 사다리를 타고 오르는 불티
    g.globalAlpha = 1;
    if (!open) {
      for (const sx of [-HW, HW]) { const [x, yy] = P(lc + sx, ly, lift); R(x - 1, yy, 3, 3, '#2a2420'); R(x, yy + 2, 2, 2, '#2a2420'); } // 갈고리 끝
      const [rx, ry] = P(lc + HW, ly, lift + 6); g.strokeStyle = '#8a7a5a'; g.lineWidth = 1; g.beginPath(); g.moveTo(rx, ry); g.quadraticCurveTo(rx + 5, ry + 18, rx + 2, ry + 34); g.stroke(); // 끊어진 밧줄
      const [sx2, sy2] = P(lc, ly, 0); g.fillStyle = 'rgba(0,0,0,0.28)'; g.beginPath(); g.ellipse(sx2, sy2, 13, 4, 0, 0, Math.PI * 2); g.fill(); // 디딤터에 그림자만
    } else {
      for (const sx of [-HW, HW]) { const [x, yy] = P(lc + sx, ly, 0); R(x - 3, yy - 1, 6, 3, '#2a2420'); R(x - 2, yy - 2, 4, 1, '#5a524a'); } // 디딤터에 닿은 받침
      const [gx, gy] = P(lc, ly, 6); glow(gx, gy, 30, 'rgba(255,140,60,0.22)');
    }
  } else {
    // 13층: 떠 있는 검은 오벨리스크 둘 · 사이를 막은 보랏빛 소용돌이. 열리면 소용돌이가 흩어져 별가루만 남는다
    for (const [a, c] of [[L0, L1], [R0, R1]] as const) { const h2 = JH - 10; poly([P(a, y, 14), P(c, y, 14), P((a + c) / 2 + 0.05, y, h2 + 18), P((a + c) / 2 - 0.05, y, h2 + 18)], '#14101e'); line(P(a + 0.05, y, 16), P((a + c) / 2 - 0.03, y, h2 + 14), 1, '#6a5aa8'); const [ex, ey] = P((a + c) / 2, y, h2 - 10); glow(ex, ey, 14, 'rgba(160,130,255,0.8)'); }
    const star = (x: number, yy: number, a: number) => R(x, yy, 1, 1, `rgba(230,235,255,${a})`);
    if (!open) { const [cx, cy] = P(m, y + 0.02, FH * 0.55); for (let r2 = 54; r2 > 4; r2 -= 7) { g.strokeStyle = `rgba(${120 + r2},${70 + r2},255,${0.25 + (54 - r2) / 80})`; g.lineWidth = 3; g.beginPath(); g.ellipse(cx, cy, r2, r2 * 1.12, (54 - r2) * 0.09, 0.3, Math.PI * 1.7); g.stroke(); } glow(cx, cy, 40, 'rgba(200,170,255,0.8)'); }
    for (let q = 0; q < (open ? 70 : 40); q++) { const [x, yy] = P(L1 + rnd() * (R0 - L1), y - rnd() * 0.6, 8 + rnd() * (open ? 140 : FH)); star(x, yy, 0.4 + rnd() * 0.6); }
  }
  return finish(true);
}

/**
 * 328차 직원 통로 — 절벽에 붙은 낮은 벙커. 안으로 내려가는 계단이 있다 (예전 93차 돌 창고와 쇠문은 '아래로 내려가는 문'으로 보이지 않았다).
 *   shut 평소: 바위 색 쇠 덮개 둘이 비스듬히 닫혀 있고 발치에 돌이 쌓여 있다 — 경비병이 서 있어야 문인 줄 안다
 *   open 경비병을 치웠다: 덮개가 양옆으로 젖혀지고 계단 밑에서 불빛이 올라온다 · 노란 줄무늬가 드러난다
 *   exit 아래층의 출구: 바위와 덩굴에 덮여 틈만 보인다 (밖에서는 열리지 않는다)
 */
export function drawStaffDoor(b: Building, floor: number, mode: 'shut' | 'open' | 'exit') {
  const flat = b.n === 1; // 절벽 면에 그대로 파 넣은 문 — 바위 등은 그리지 않는다 (산이 곧 벽이다)
  const H = b.h, k = cv(b, H + 26, 22), { c, g, P, poly, R, line, i0, i1, j0, j1 } = k, seed = i0 * 13 + j0 * 29 + floor;
  const ST = STONE[floor] ?? '#3e3a40', m = i0 + 1, N = (q: number) => hash(q, seed, 7);
  // 바위 등 — 앞면이 안쪽으로 기운 덩어리
  const A = P(i0 + 0.02, j1 - 0.02, 0), B2 = P(i1 - 0.02, j1 - 0.02, 0), C2 = P(i1 - 0.02, j0 + 0.05, 0);
  const tA = P(i0 + 0.34, j1 - 0.42, H * 0.86), tM = P(m - 0.1, j1 - 0.5, H), tB = P(i1 - 0.36, j1 - 0.46, H * 0.9), tC = P(i1 - 0.4, j0 + 0.3, H * 0.8), tD = P(i0 + 0.44, j0 + 0.42, H * 0.9), tK = P(m + 0.1, j0 + 0.5, H * 1.02);
  g.save(); g.lineJoin = 'round';
  if (!flat) { poly([A, B2, tB, tM, tA], shade(ST, 0.86)); poly([B2, C2, tC, tB], shade(ST, 0.52)); poly([tA, tM, tB, tC, tK, tD], shade(ST, 0.68)); poly([tM, tK, tD, tA], shade(ST, 0.8), 0.6); }
  // 결 · 금 · 이끼
  g.globalCompositeOperation = 'source-atop';
  for (let q = 0; q < 340; q++) { const x = N(q) * c.width, y = N(q + 999) * c.height, d = N(q + 5000); R(x, y, 1 + Math.floor(d * 3), 1 + (d > 0.7 ? 1 : 0), d > 0.5 ? shade(ST, 1.12) : '#120e0c', d > 0.5 ? 0.35 : 0.4); }
  for (let q = 0; q < 7; q++) { let x = N(q + 40) * c.width, y = N(q + 80) * c.height; g.strokeStyle = 'rgba(8,6,5,.55)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); for (let z = 0; z < 4; z++) { x += (N(q * 9 + z) - 0.4) * 12; y += 3 + N(q * 7 + z) * 6; g.lineTo(x, y); } g.stroke(); }
  if (floor === 2 || floor === 8 || floor === 10 || mode === 'exit') for (let q = 0; q < 60; q++) { const x = N(q + 300) * c.width, y = N(q + 340) * c.height * 0.62; R(x, y, 3 + N(q) * 5, 2, mode === 'exit' ? shade(ST, 0.42) : '#3a4626', 0.5); }
  g.globalCompositeOperation = 'source-over';
  // 입구: 앞면(왼쪽 아래)에 판 구멍 — 구멍 안쪽 벽 · 내려가는 디딤 여섯
  const w = mode === 'exit' ? 0.42 : 0.52, top = mode === 'exit' ? 21 : 25, y1 = j1 - 0.04, hole = (a: number, z: number, y = y1) => P(m + a, y - z * 0.012, z);
  poly([hole(-w - 0.09, 0), hole(w + 0.09, 0), hole(w + 0.09, top + 4), hole(-w - 0.09, top + 4)], mode === 'exit' ? shade(ST, 0.38) : '#4a4642'); // 콘크리트 테
  if (mode !== 'exit') { line(hole(-w - 0.09, top + 4), hole(w + 0.09, top + 4), 1.4, '#7a746c'); line(hole(-w - 0.09, 0), hole(-w - 0.09, top + 4), 1.2, '#6a645e'); }
  poly([hole(-w, 0), hole(w, 0), hole(w, top), hole(-w, top)], '#060405');
  const lit = mode === 'open';
  for (let q = 0; q < 6; q++) { const z0 = q * (top / 7.2), a = 1 - q * 0.15, ww = w * (1 - q * 0.075); poly([hole(-ww, z0), hole(ww, z0), hole(ww, z0 + top / 11), hole(-ww, z0 + top / 11)], lit ? `rgb(${Math.round(196 * a)},${Math.round(142 * a)},${Math.round(78 * a)})` : `rgb(${Math.round(74 * a)},${Math.round(68 * a)},${Math.round(62 * a)})`); poly([hole(-ww, z0 + top / 11), hole(ww, z0 + top / 11), hole(ww, z0 + top / 7.2), hole(-ww, z0 + top / 7.2)], '#0a0706', 0.9); }
  if (mode === 'shut') { // 비스듬히 닫힌 쇠 덮개 둘 (바위 색으로 칠했다 벗겨진)
    for (const [a0, a1, sh] of [[-w - 0.05, -0.02, 0.62], [0.02, w + 0.05, 0.54]] as const) { poly([hole(a0, 1), hole(a1, 1), hole(a1, top + 2), hole(a0, top + 2)], shade(ST, sh)); line(hole(a0, top + 1), hole(a1, top + 1), 1, shade(ST, 0.95)); for (let q = 0; q < 9; q++) { const [x, y] = hole(a0 + N(q + a0 * 10) * (a1 - a0), 3 + N(q + 60) * (top - 5)); R(x, y, 2 + N(q) * 3, 1, '#6e3a22', 0.75); } for (const z of [5, 12, 19]) for (const e of [a0 + 0.06, a1 - 0.06]) { const [x, y] = hole(e, z); R(x, y, 1, 1, '#8a8078'); } }
    line(hole(0, 1), hole(0, top + 2), 1.4, '#0a0808'); const [hx, hy] = hole(0.09, 13); R(hx - 1, hy - 2, 2, 5, '#a8842e');
    for (let q = 0; q < 7; q++) { const [x, y] = P(i0 + 0.2 + N(q + 3) * 1.6, j1 + 0.04 + N(q + 11) * 0.1, 0); g.fillStyle = shade(ST, 0.5 + N(q) * 0.5); g.beginPath(); g.ellipse(x, y - 2, 3 + N(q + 5) * 4, 2.4 + N(q + 9) * 2, 0, 0, Math.PI * 2); g.fill(); } // 발치의 돌
  } else if (lit) {
    for (const s of [-1, 1]) { const a0 = s * (w + 0.03), a1 = s * (w + 0.3); poly([P(m + a0, y1 + 0.02, 0), P(m + a1, y1 + 0.24, 0), P(m + a1, y1 + 0.2, top), P(m + a0, y1, top + 1)], s < 0 ? '#5c544c' : '#3e3832'); line(P(m + a0, y1, top + 1), P(m + a1, y1 + 0.2, top), 1, '#8a8076'); } // 젖혀진 덮개
    for (let z = 0; z < top; z += 4) for (const s of [-1, 1]) poly([hole(s * (w + 0.02), z), hole(s * (w + 0.09), z), hole(s * (w + 0.09), z + 2.4), hole(s * (w + 0.02), z + 2.4)], (z / 4) % 2 ? '#f0c83a' : '#17120d');
    for (let q = 0; q < 9; q++) { const a = -w - 0.09 + (q / 9) * (w * 2 + 0.18); poly([hole(a, top), hole(a + (w * 2 + 0.18) / 9, top), hole(a + (w * 2 + 0.18) / 9, top + 3.4), hole(a, top + 3.4)], q % 2 ? '#f0c83a' : '#17120d'); }
    const [gx, gy] = hole(0, 7), gl = g.createRadialGradient(gx, gy, 0, gx, gy, 40); gl.addColorStop(0, 'rgba(255,196,110,.62)'); gl.addColorStop(1, 'rgba(255,170,80,0)'); g.globalCompositeOperation = 'lighter'; g.fillStyle = gl; g.fillRect(gx - 42, gy - 42, 84, 84); g.globalCompositeOperation = 'source-over';
    const [lx, ly] = hole(0, top + 8); R(lx - 2, ly - 2, 4, 3, '#9aff7a'); R(lx - 1, ly - 1, 2, 1, '#ffffff');
  } else { // 숨은 출구: 큰 돌 셋과 늘어진 뿌리가 구멍을 반쯤 가린다
    for (const [a, z, r, s] of [[-0.44, 0, 9.5, 0.74], [0.46, 0, 11, 0.6], [0.1, 0, 6.5, 0.88], [-0.14, 19, 6.5, 0.7]] as const) { const [x, y] = hole(a, z, y1 + 0.1); g.fillStyle = '#0c0908'; g.beginPath(); g.ellipse(x, y - r * 0.5 + 1, r + 1, r * 0.74 + 1, 0.1, 0, Math.PI * 2); g.fill(); g.fillStyle = shade(ST, s); g.beginPath(); g.ellipse(x, y - r * 0.5, r, r * 0.72, 0.1, 0, Math.PI * 2); g.fill(); g.fillStyle = shade(ST, s * 1.3); g.beginPath(); g.ellipse(x - r * 0.25, y - r * 0.75, r * 0.5, r * 0.26, 0.1, 0, Math.PI * 2); g.fill(); }
    for (let q = 0; q < 8; q++) { const [x, y] = hole(-0.36 + q * 0.1, top + 4 + N(q) * 3), L = 7 + N(q + 20) * 9; g.strokeStyle = q % 2 ? '#2c2418' : '#3a3020'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + (N(q + 4) - 0.5) * 6, y + L * 0.5, x + (N(q + 6) - 0.5) * 4, y + L); g.stroke(); }
  }
  g.restore();
  return k.finish(true);
}


/** 96차: 직원 전용 팻말 — 화면 배율에 맞춘 고해상도(S배) 그림. 비스듬히 붙이는 건 world가 행렬로 한다.
 *  판 안에 들어가게 글자 크기를 고르고(12→9), 넘치면 낱말 사이에서 두 줄로 나눈다. 돌려주는 pw · ph는 1배 단위 크기 */
export function staffSignArt(sign: string, faceW: number, S: number): { canvas: HTMLCanvasElement; pw: number; ph: number } {
  const maxW = faceW - 8;
  const m = document.createElement('canvas').getContext('2d')!;
  const fontOf = (px: number) => `700 ${px}px system-ui, -apple-system, "Segoe UI", "Noto Sans KR", "Noto Sans Thai", sans-serif`;
  const text = sign.trim();
  const words = (() => {
    const Seg = (Intl as unknown as { Segmenter?: new (l?: string, o?: { granularity: string }) => { segment(s: string): Iterable<{ segment: string }> } }).Segmenter;
    if (/\s/.test(text) || !Seg) return text.split(/\s+/);
    return [...new Seg(undefined, { granularity: 'word' }).segment(text)].map((q) => q.segment).filter((q) => q.trim());
  })();
  const fit = (lines: string[], hi: number, lo: number) => { for (let px = hi; px >= lo; px -= 0.5) { m.font = fontOf(px); if (lines.every((l) => m.measureText(l).width <= maxW)) return px; } return 0; };
  let lines = [text];
  let px = fit(lines, 12, 9.5);
  if (!px && words.length > 1) {
    let best = [text], bw = Infinity; m.font = fontOf(10);
    const sep = /\s/.test(text) ? ' ' : '';
    for (let k = 1; k < words.length; k++) { const a = words.slice(0, k).join(sep), b2 = words.slice(k).join(sep); const wd = Math.max(m.measureText(a).width, m.measureText(b2).width); if (wd < bw) { bw = wd; best = [a, b2]; } }
    lines = best; px = fit(lines, 11, 7.5);
  }
  if (!px) px = fit(lines, 8, 6) || 6;
  m.font = fontOf(px);
  const lh = px * (lines.length > 1 ? 1.12 : 1.2), tw = Math.max(...lines.map((l) => m.measureText(l).width));
  const pw = Math.min(maxW + 6, Math.ceil(tw + 12)), ph = Math.ceil(lines.length * lh + 6);
  const c = document.createElement('canvas'); c.width = Math.ceil(pw * S); c.height = Math.ceil(ph * S);
  const g = c.getContext('2d')!; g.scale(S, S);
  g.fillStyle = '#100c09'; g.fillRect(0, 0, pw, ph);
  g.fillStyle = '#d9b43a'; g.fillRect(0.6, 0.6, pw - 1.2, ph - 1.2);
  g.fillStyle = '#17120d'; g.fillRect(1.8, 1.8, pw - 3.6, ph - 3.6);
  g.fillStyle = '#7a5e26'; for (const [x, y] of [[1.2, 1.2], [pw - 1.2, 1.2], [1.2, ph - 1.2], [pw - 1.2, ph - 1.2]]) { g.beginPath(); g.arc(x, y, 0.55, 0, Math.PI * 2); g.fill(); }
  g.font = fontOf(px); g.textAlign = 'center'; g.textBaseline = 'middle';
  lines.forEach((l, n) => { const y = 3 + lh * (n + 0.5) + px * 0.04; g.fillStyle = 'rgba(0,0,0,0.75)'; g.fillText(l, pw / 2 + 0.35, y + 0.45); g.fillStyle = '#f4d24a'; g.fillText(l, pw / 2, y); });
  return { canvas: c, pw, ph };
}

/**
 * 145차 13층 찬송의 대회당 — 속죄의 회당을 닮았지만 훨씬 크다 (봉인된 계단을 덮고 선다).
 * 앞면: 세 단 계단 · 겹겹의 뾰족 아치 정문(틈으로 보랏빛) · 그 위 큰 장미창 · 양옆 긴 창 · 정문 양옆의 쌍둥이 탑.
 * 탑의 종 칸에는 종 대신 회색 확성기가 사방을 향해 달려 있다 (새벽 다섯 시의 찬송 — 끌 수 없다). 꼭대기는 속죄의 회당처럼 빈 네모 틀.
 * 문은 그림의 왼쪽(+j) 면에 그리고, 동쪽(+i) 면이 문인 건물은 좌우로 뒤집는다 (mirrorIfRight · 가로세로가 같아야 한다)
 */
export function drawHymnHall(b: Building, floor: number) {
  const Hw = b.h, rise = 46, TOWER = 78, SPIRE = 66;
  const k = cv(b, Hw + TOWER + SPIRE + 40, 16);
  const { g, P, poly, R, line, qL, qR, walls, finish, i0, j0, i1, j1, w, d } = k;
  const seed = i0 * 37 + j0 * 29;
  const ST = '#3c3648';
  const glow = ['#7a3ae0', '#e8d0ff'], GOLD = '#c9a23e', GOLDL = '#f2d27a';
  const stone = (face: number, u: number, z: number) => {
    const row = Math.floor(z / 8), off = (row % 2) * 9;
    const brick = Math.floor((u + off) / 18), mortar = z % 8 === 0 || (u + off) % 18 === 0;
    const n = hash(brick, row, seed + face);
    let c = mortar ? '#141018' : shade(ST, (face ? 0.66 : 1) * (0.82 + n * 0.3));
    if (hash(u, z, seed + 3) < 0.016) c = '#0a080c'; // 금
    if (z < 10 && hash(u >> 1, z >> 1, seed) < 0.35) c = shade('#2a2234', face ? 0.7 : 1); // 발치의 그을음
    return c;
  };
  walls(Hw, stone);
  qL(i0, i1, 0, 8, shade(ST, 0.55)); qR(j0, j1, 0, 8, shade(ST, 0.42));
  // 버팀 기둥 (두 면)
  for (let t = 1; t < d; t++) { const y = j0 + t; qR(y - 0.12, y + 0.12, 0, Hw - 6, shade(ST, 0.86), 1, 0.12); qR(y - 0.08, y + 0.08, Hw - 6, Hw + 12, shade(ST, 0.95), 1, 0.12); }
  for (const x of [i0 + 1.6, i1 - 1.6]) qL(x - 0.13, x + 0.13, 0, Hw - 6, shade(ST, 1.06), 1, 0.12);
  const m = i0 + w / 2;
  // 긴 창 (앞면 넷 · 오른쪽 면 여섯) — 안에서 보랏빛
  const lancetL = (x: number, z0: number, z1: number) => {
    poly([P(x - 0.24, j1 + 0.01, z0), P(x + 0.24, j1 + 0.01, z0), P(x + 0.24, j1 + 0.01, z1 - 12), P(x, j1 + 0.01, z1), P(x - 0.24, j1 + 0.01, z1 - 12)], '#0e0a12');
    poly([P(x - 0.17, j1 + 0.02, z0 + 3), P(x + 0.17, j1 + 0.02, z0 + 3), P(x + 0.17, j1 + 0.02, z1 - 13), P(x, j1 + 0.02, z1 - 4), P(x - 0.17, j1 + 0.02, z1 - 13)], glow[0]);
    for (let zz = z0 + 8; zz < z1 - 12; zz += 9) poly([P(x - 0.17, j1 + 0.03, zz), P(x, j1 + 0.03, zz), P(x, j1 + 0.03, zz + 4), P(x - 0.17, j1 + 0.03, zz + 4)], glow[1], 0.7);
    line(P(x, j1 + 0.03, z0 + 3), P(x, j1 + 0.03, z1 - 6), 1, '#1e1426');
  };
  for (const x of [i0 + 0.75, i0 + 2.35, i1 - 2.35, i1 - 0.75]) lancetL(x, 30, 92);
  for (let t = 0; t < d; t++) { const y = j0 + 0.32 + t; qR(y, y + 0.36, 28, 90, '#0e0a12'); qR(y + 0.05, y + 0.31, 31, 87, glow[0], 0.95); for (let zz = 36; zz < 84; zz += 9) qR(y + 0.05, y + 0.18, zz, zz + 4, glow[1], 0.7); }
  // 정문: 세 단 계단 · 겹 아치 · 두 짝 문 (쇠띠 · 금 징) · 가운데 틈의 보랏빛
  for (let t = 0; t < 3; t++) poly([P(m - 1.5 + t * 0.12, j1 + 0.9 - t * 0.28, 3 * (t + 1)), P(m + 1.5 - t * 0.12, j1 + 0.9 - t * 0.28, 3 * (t + 1)), P(m + 1.5 - t * 0.12, j1 - 0.02, 3 * (t + 1)), P(m - 1.5 + t * 0.12, j1 - 0.02, 3 * (t + 1))], shade(ST, 1.18 - t * 0.06));
  for (let t = 0; t < 3; t++) poly([P(m - 1.5 + t * 0.12, j1 + 0.9 - t * 0.28, 3 * t), P(m + 1.5 - t * 0.12, j1 + 0.9 - t * 0.28, 3 * t), P(m + 1.5 - t * 0.12, j1 + 0.9 - t * 0.28, 3 * (t + 1)), P(m - 1.5 + t * 0.12, j1 + 0.9 - t * 0.28, 3 * (t + 1))], shade(ST, 0.7));
  const archPts = (hw: number, z0: number, zt: number, dd: number): Pt[] => {
    const pts: Pt[] = [P(m + hw, j1 + dd, z0), P(m - hw, j1 + dd, z0)];
    for (let a = 0; a <= 20; a++) { const t = a / 20, x = m - hw + t * 2 * hw, u = Math.abs(t - 0.5) * 2; pts.push(P(x, j1 + dd, zt - 30 + 30 * Math.sqrt(1 - u * u) * (1 - u * 0.35))); }
    return pts;
  };
  poly(archPts(1.22, 9, 100, 0.02), shade(ST, 1.28));
  poly(archPts(1.06, 9, 95, 0.03), shade(ST, 0.75));
  poly(archPts(0.92, 9, 90, 0.04), shade(ST, 1.15));
  poly(archPts(0.8, 9, 85, 0.05), '#0c080e');
  poly(archPts(0.72, 9, 80, 0.06), '#2a1a22');
  for (const [a2, b2] of [[m - 0.7, m - 0.03], [m + 0.03, m + 0.7]] as const) {
    for (const zz of [22, 46, 66]) qL(a2 + 0.04, b2 - 0.04, zz, zz + 3, '#4a4044', 1, 0.07);
    for (const zz of [23, 47, 67]) for (let q = 0; q < 4; q++) { const [sx, sy] = P(a2 + 0.12 + q * ((b2 - a2 - 0.24) / 3), j1 + 0.08, zz + 1.5); R(sx, sy, 2, 2, GOLD); }
  }
  { const [ax, ay] = P(m, j1 + 0.08, 9), [, by] = P(m, j1 + 0.08, 78); R(Math.round(ax) - 1, Math.round(by), 2, Math.round(ay - by), '#c8a0ff');
    const gl = g.createRadialGradient(ax, ay - 20, 1, ax, ay - 20, 46); gl.addColorStop(0, 'rgba(170,120,255,0.4)'); gl.addColorStop(1, 'rgba(170,120,255,0)'); g.fillStyle = gl; g.fillRect(ax - 46, ay - 70, 92, 92); }
  // 큰 장미창 (보라 · 금 조각 유리, 열여섯 바큇살)
  { const [rx, ry] = P(m, j1 + 0.03, Hw - 12);
    g.fillStyle = shade(ST, 1.3); g.beginPath(); g.ellipse(rx, ry, 25, 20, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#0e0a12'; g.beginPath(); g.ellipse(rx, ry, 22, 17.5, 0, 0, Math.PI * 2); g.fill();
    for (let q = 0; q < 16; q++) { const a0 = (q / 16) * Math.PI * 2, a1 = ((q + 1) / 16) * Math.PI * 2; g.fillStyle = q % 2 ? glow[0] : q % 4 === 0 ? GOLDL : '#b088f0'; g.beginPath(); g.moveTo(rx, ry); g.ellipse(rx, ry, 19.5, 15.5, 0, a0, a1); g.closePath(); g.fill(); }
    g.strokeStyle = '#1e1426'; g.lineWidth = 1; for (let q = 0; q < 16; q++) { const a = (q / 16) * Math.PI * 2; g.beginPath(); g.moveTo(rx, ry); g.lineTo(rx + Math.cos(a) * 19.5, ry + Math.sin(a) * 15.5); g.stroke(); }
    g.strokeStyle = '#1e1426'; g.beginPath(); g.ellipse(rx, ry, 11, 8.8, 0, 0, Math.PI * 2); g.stroke();
    g.fillStyle = GOLDL; g.beginPath(); g.ellipse(rx, ry, 4, 3.2, 0, 0, Math.PI * 2); g.fill();
    const gl = g.createRadialGradient(rx, ry, 4, rx, ry, 40); gl.addColorStop(0, 'rgba(180,120,255,0.32)'); gl.addColorStop(1, 'rgba(180,120,255,0)'); g.fillStyle = gl; g.fillRect(rx - 40, ry - 40, 80, 80); }
  // 박공 지붕 (i 방향 용마루) · 검은 슬레이트
  const jm = (j0 + j1) / 2, ov = 0.16, rz = Hw + rise, roofC = '#221c2a';
  poly([P(i0 - ov, j0 - ov, Hw), P(i1 + ov, j0 - ov, Hw), P(i1 + ov, jm, rz), P(i0 - ov, jm, rz)], shade(roofC, 0.8));
  poly([P(i1, j0, Hw), P(i1, j1, Hw), P(i1, jm, rz - 3)], shade(ST, 0.6));
  for (let t = 0; t < 4; t++) { const y = j0 + 0.8 + t * 1.5; poly([P(i1 + 0.01, y, Hw + 4), P(i1 + 0.01, y + 0.5, Hw + 4), P(i1 + 0.01, y + 0.5, Hw + 4 + (rise - 6) * (1 - Math.abs(y + 0.25 - jm) / (d / 2))), P(i1 + 0.01, y, Hw + 4 + (rise - 6) * (1 - Math.abs(y - jm) / (d / 2)))], '#0e0a12', 0.5); }
  poly([P(i0 - ov, jm, rz), P(i1 + ov, jm, rz), P(i1 + ov, j1 + ov, Hw - 2), P(i0 - ov, j1 + ov, Hw - 2)], roofC);
  for (let t = 1; t < w * 4; t++) { const x = i0 - ov + t / 4; line(P(x, jm, rz), P(x, j1 + ov, Hw - 2), 1, shade(roofC, 0.65)); }
  line(P(i0 - ov, jm, rz + 1), P(i1 + ov, jm, rz + 1), 2, shade(roofC, 1.5));
  // 쌍둥이 탑: 정문 양옆 (앞면에 붙어 선다) — 종 칸엔 종 대신 확성기 · 뾰족 첨탑 · 빈 네모 틀
  const tower = (tx: number, ty: number) => {
    const tw = 0.62, z0 = Hw - 30, z1 = Hw + TOWER;
    const TL = (a: number, bb: number, za: number, zb: number, col: string, al = 1) => poly([P(a, ty + tw, za), P(bb, ty + tw, za), P(bb, ty + tw, zb), P(a, ty + tw, zb)], col, al);
    const TR = (a: number, bb: number, za: number, zb: number, col: string, al = 1) => poly([P(tx + tw, a, za), P(tx + tw, bb, za), P(tx + tw, bb, zb), P(tx + tw, a, zb)], col, al);
    for (let z = z0; z < z1; z += 2) { const kk = 0.86 + hash(Math.floor(z / 8), 3, seed + tx * 9) * 0.22; TL(tx - tw, tx + tw, z, z + 2, shade(ST, 1.04 * kk)); TR(ty - tw, ty + tw, z, z + 2, shade(ST, 0.7 * kk)); }
    for (const zz of [Hw - 2, Hw + 30]) { TL(tx - tw - 0.05, tx + tw + 0.05, zz, zz + 4, shade(ST, 1.3)); TR(ty - tw - 0.05, ty + tw + 0.05, zz, zz + 4, shade(ST, 0.9)); }
    // 종 칸 (아치 구멍) 속 확성기
    TL(tx - 0.36, tx + 0.36, z1 - 40, z1 - 8, '#0a080c'); TR(ty - 0.36, ty + 0.36, z1 - 40, z1 - 8, '#0a080c');
    { const [hx, hy] = P(tx, ty + tw + 0.02, z1 - 22);
      g.fillStyle = '#6e6a72'; g.beginPath(); g.moveTo(hx - 2, hy - 3); g.lineTo(hx - 9, hy - 9); g.lineTo(hx - 9, hy + 7); g.lineTo(hx - 2, hy + 3); g.closePath(); g.fill();
      g.fillStyle = '#9a96a0'; g.fillRect(Math.round(hx - 10), Math.round(hy - 9), 2, 16);
      g.fillStyle = '#2a262e'; g.fillRect(Math.round(hx - 2), Math.round(hy - 3), 4, 6);
      g.fillStyle = '#6e6a72'; g.beginPath(); g.moveTo(hx + 2, hy - 3); g.lineTo(hx + 7, hy - 8); g.lineTo(hx + 7, hy + 6); g.lineTo(hx + 2, hy + 3); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(232,208,255,0.55)'; g.lineWidth = 1; for (let q = 1; q <= 3; q++) { g.beginPath(); g.arc(hx - 12, hy - 1, 3 + q * 4, Math.PI * 0.72, Math.PI * 1.28); g.stroke(); } }
    { const [hx, hy] = P(tx + tw + 0.02, ty, z1 - 22);
      g.fillStyle = '#5a565e'; g.beginPath(); g.moveTo(hx + 1, hy - 3); g.lineTo(hx + 8, hy - 8); g.lineTo(hx + 8, hy + 6); g.lineTo(hx + 1, hy + 3); g.closePath(); g.fill();
      g.fillStyle = '#86828c'; g.fillRect(Math.round(hx + 8), Math.round(hy - 8), 2, 14); }
    line(P(tx - 0.1, ty + tw + 0.03, z1 - 8), P(tx - 0.2, ty + tw + 0.03, z0 + 6), 1, '#1a161c'); // 늘어진 전선
    // 첨탑 (네 면 피라미드) · 꼭대기 빈 네모
    const apex = P(tx, ty, z1 + SPIRE);
    poly([P(tx - tw, ty + tw, z1 + 4), P(tx + tw, ty + tw, z1 + 4), apex], shade(roofC, 1.25));
    poly([P(tx + tw, ty + tw, z1 + 4), P(tx + tw, ty - tw, z1 + 4), apex], shade(roofC, 0.85));
    line(P(tx, ty + tw, z1 + 4), apex, 1, shade(roofC, 1.6));
    const [ax, ay] = apex, qx = Math.round(ax) - 4, qy = Math.round(ay) - 15;
    R(Math.round(ax) - 1, ay - 7, 2, 7, '#9a7a2e');
    g.fillStyle = '#5a4416'; g.fillRect(qx - 1, qy - 1, 10, 10);
    g.fillStyle = '#d8b04a'; g.fillRect(qx, qy, 8, 8);
    g.clearRect(qx + 2, qy + 2, 4, 4);
    g.fillStyle = '#f6dc8a'; g.fillRect(qx, qy, 8, 1); g.fillRect(qx, qy, 1, 8);
  };
  tower(i0 + 0.7, j1 - 0.7);
  tower(i1 - 0.7, j1 - 0.7);
  // 문 앞: 촛불 줄 · 바닥에 번진 보랏빛
  for (let t = 0; t < 7; t++) { const [x, y] = P(m - 1.6 + t * 0.12, j1 + 1.05, 0); R(x, y - 6, 1, 6, '#efe6d0'); R(x, y - 8, 1, 2, '#c8a0ff'); }
  for (let t = 0; t < 7; t++) { const [x, y] = P(m + 0.85 + t * 0.12, j1 + 1.05, 0); R(x, y - 6, 1, 6, '#efe6d0'); R(x, y - 8, 1, 2, '#c8a0ff'); }
  return mirrorIfRight(b, finish());
}
