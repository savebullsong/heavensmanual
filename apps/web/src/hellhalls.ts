// 지옥 마을의 공공 건물 (1배 점 그림)
// · 지옥 은행: 두꺼운 돌 금고 건물, 돌 아치 문틀 속 쇠띠 두 짝 나무문(17차), 문 위의 큰 노전 문장, 창살 창, 문 옆 돌화로
// · 속죄의 회당: 좁고 높은 돌 회당, 종탑 박공의 종, 금 간 후광 표시, 문 앞 촛불과 무릎 돌
// · 환생 로비 입구(1층 불탄 도시 골목 끝): 폐허 사이에 홀로 멀쩡한 현대식 건물, 흰 빛이 새는 유리문
// 층마다 돌 색이 다르다 (1층 그을린 회색 · 2층 이끼 낀 녹회색 · 3층 붉은 갈색) — 깊을수록 금 가고 지저분하다
import { TW, TH } from './gfx.ts';
import type { Building } from './zone.ts';

type Pt = [number, number];
const hash = (a: number, b: number, c = 0) => { let h = (a * 374761393 + b * 668265263 + c * 1274126177) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function shade(hex: string, k: number) {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(v * k))).toString(16).padStart(2, '0');
  return `#${f(n >> 16)}${f((n >> 8) & 255)}${f(n & 255)}`;
}
const STONE: Record<number, string> = { 1: '#5a5652', 2: '#4a5244', 3: '#5a3e36', 4: '#3e3a38', 5: '#76706c', 6: '#6a707c', 7: '#3a3e40', 8: '#3a3a30', 9: '#5a5448', 10: '#4a4030', 11: '#5a5650', 12: '#3a3436', 13: '#26222a' }; // 59차 6층 은빛 돌 · 7층 젖은 검은 돌 // 43차 5층: 분칠한 듯 바랜 돌 // 24차 4층: 그을린 쇳빛 돌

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
    // 93차: 꼭대기는 십자 없이 — 가는 금 바늘 위 둥근 구슬과 불꽃 (어느 한 종교의 표지가 아니게)
    const [ax, ay] = apex; R(ax - 0.3, ay - 10, 1.2, 10, '#c9a23e'); g.fillStyle = '#e8c45a'; g.beginPath(); g.arc(ax + 0.3, ay - 11, 2.6, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#fff0b8'; g.fillRect(Math.round(ax) - 1, Math.round(ay) - 13, 1, 1);
    g.fillStyle = '#ff9a3a'; g.beginPath(); g.moveTo(ax - 1.4, ay - 13); g.quadraticCurveTo(ax + 0.3, ay - 19, ax + 2, ay - 13); g.closePath(); g.fill();
  }
  // 문 앞: 무릎 꿇는 돌 둘, 촛불, 늘어진 사슬
  for (const x of [m - 1.05, m + 0.8]) { poly([P(x, j1 + 0.3, 3), P(x + 0.25, j1 + 0.3, 3), P(x + 0.25, j1 + 0.55, 0), P(x, j1 + 0.55, 0)], shade(ST, 0.7)); }
  for (let t = 0; t < 5; t++) { const [x, y] = P(i0 + 0.15 + t * 0.12, j1 + 0.25, 0); R(x, y - 5, 1, 5, '#efe6d0'); R(x, y - 7, 1, 2, '#ffc04a'); }
  for (const x of [i0 + 0.12, i1 - 0.15]) { const [sx, sy] = P(x, j1 + 0.1, Hw - 8); for (let t = 0; t < 7; t++) R(sx + (t % 2), sy + t * 3, 2, 2, '#5a5650'); }
  return finish();
}

/** 환생 로비 입구: 불탄 도시에서 홀로 멀쩡한 현대식 건물 (밝은 콘크리트, 세로 유리창, 흰 빛의 유리문, 둥근 화살 표시) */
export function drawRebirthGate(b: Building) {
  const Hw = b.h;
  const k = cv(b, Hw + 10, 18);
  const { g, P, poly, R, qL, qR, walls, finish, i0, j0, i1, j1, w, d } = k;
  const seed = i0 * 13 + j0 * 7;
  walls(Hw, (face, u, z) => {
    const panel = z % 24 === 0 || u % 24 === 0;
    let c = panel ? (face ? '#8a8c90' : '#a8aab0') : face ? '#9a9ca2' : '#c4c6cc';
    if (z < 14 && hash(u >> 2, z >> 2, seed) < 0.22) c = '#5a5856'; // 아래쪽 재와 그을음
    return c;
  });
  // 세로 띠 유리창 (위층마다 흰 빛)
  for (let t = 0; t < w * 2; t++) { const a = i0 + 0.2 + t * 0.5; if (Math.abs(a + 0.15 - (i0 + w / 2)) < 0.9) continue; qL(a, a + 0.3, 30, Hw - 8, '#20262e'); qL(a + 0.03, a + 0.27, 32, Hw - 10, '#d8e8f2', 0.85); }
  for (let t = 0; t < d * 2; t++) { const a = j0 + 0.2 + t * 0.5; qR(a, a + 0.3, 30, Hw - 8, '#1a1e24'); qR(a + 0.03, a + 0.27, 32, Hw - 10, '#a8c0d0', 0.75); }
  // 차양 (얇은 콘크리트 판이 앞으로 튀어나옴)
  const m = i0 + w / 2;
  poly([P(m - 1.3, j1, 30), P(m + 1.3, j1, 30), P(m + 1.3, j1 + 0.5, 30), P(m - 1.3, j1 + 0.5, 30)], '#dcdee2');
  poly([P(m - 1.3, j1 + 0.5, 30), P(m + 1.3, j1 + 0.5, 30), P(m + 1.3, j1 + 0.5, 27), P(m - 1.3, j1 + 0.5, 27)], '#8a8c90');
  // 유리문: 안에서 쏟아지는 흰 빛
  qL(m - 0.9, m + 0.9, 0, 27, '#2a3038');
  qL(m - 0.82, m + 0.82, 0, 25, '#f6f8fa');
  for (const x of [m - 0.42, m, m + 0.42]) qL(x - 0.02, x + 0.02, 0, 25, '#9aa4ae');
  // 바닥에 번진 빛
  g.globalAlpha = 0.35; g.fillStyle = '#f2f6ff'; { const [x, y] = P(m, j1 + 0.6, 0); g.beginPath(); g.ellipse(x, y, 34, 10, 0, 0, Math.PI * 2); g.fill(); } g.globalAlpha = 1;
  // 둥근 화살 표시 (돌고 돌아 다시 태어남) — 문 위 흰 원판
  { const [sx, sy] = P(m, j1 + 0.01, Hw - 18);
    g.fillStyle = '#f4f6f8'; g.beginPath(); g.ellipse(sx, sy, 10, 8, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#3a4a5a'; g.lineWidth = 2; g.beginPath(); g.ellipse(sx, sy, 6, 4.6, 0, 0.6, Math.PI * 2 - 0.3); g.stroke();
    R(sx + 4, sy - 5, 3, 2, '#3a4a5a'); R(sx + 5, sy - 3, 2, 2, '#3a4a5a'); }
  // 옥상 가장자리
  poly([P(i0, j0, Hw), P(i1, j0, Hw), P(i1, j1, Hw), P(i0, j1, Hw)], '#7a7c80');
  qL(i0, i1, Hw, Hw + 4, '#d0d2d6'); qR(j0, j1, Hw, Hw + 4, '#9a9ca0');
  return finish();
}

/**
 * 93차 위층으로 가는 문 → 94차: 건물이 아니라 산을 타고 오르는 계단의 첫 단에 선 문 (너비 3 · 깊이 1칸, 계단 첫 줄).
 * 양옆 바위 문설주와 그 사이를 막은 층마다의 문짝만 그린다 — 그 뒤 계단과 산은 hellvista가 그린다 (문 너머로 계단이 위층 빛 속까지 보인다).
 * 4층 쇠사슬과 쇳물 도랑(열리면 사슬이 끊기고 도랑 위로 디딤돌) · 5층 웃는 얼굴과 우는 얼굴 두 쪽의 가면 문 · 6층 거울 · 8층 가시 덤불(열리면 양옆으로 휜다) ·
 * 9층 맞물린 톱니 · 10층 내리닫이 쇠창살 · 11층 책장(열리면 안으로 돈다) · 12층 해골 얼굴(턱이 떨어진다) · 13층 보랏빛 소용돌이(열리면 별가루만)
 */
export function drawUpGate(b: Building, floor: number, open: boolean) {
  const TH9: Record<number, string> = { 4: 'forge', 5: 'mask', 6: 'mirror', 8: 'forest', 9: 'clock', 10: 'rot', 11: 'archive', 12: 'palace', 13: 'abyss' };
  const th = TH9[floor] ?? 'rot';
  const JH = th === 'forest' ? 120 : 150, FH = 116;
  const k = cv(b, JH + 70, 24);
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
    // 6층: 은빛 문설주 · 사이에 금 간 거대한 거울. 열리면 거울 면이 사라지고 테만 남아 계단이 그대로 보인다 (가장자리에 은빛 일렁임)
    jambs('#8a94a2', (x) => { const [cx, cy] = P(x, y + 0.02, JH + 4); g.fillStyle = '#e8eef4'; g.beginPath(); g.arc(cx, cy, 6, 0, Math.PI * 2); g.fill(); });
    front(L1, R0, FH, FH + 8, '#c8d0da');
    if (!open) {
      const face: Pt[] = [P(L1, y, 0), P(R0, y, 0), P(R0, y, FH), P(L1, y, FH)];
      const [ax, ay] = face[3], [bx, by] = face[1]; const sg = g.createLinearGradient(ax, ay, bx, by); sg.addColorStop(0, '#eef2f8'); sg.addColorStop(0.5, '#a8b4c4'); sg.addColorStop(1, '#dae2ec');
      g.fillStyle = sg; g.beginPath(); face.forEach((q, n) => (n ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); g.fill();
      const [cx, cy] = P(m + 0.2, y, 64); g.strokeStyle = 'rgba(40,46,56,0.7)'; g.lineWidth = 1; for (let t2 = 0; t2 < 8; t2++) { const a = rnd() * Math.PI * 2, Ln = 14 + rnd() * 40; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * Ln, cy + Math.sin(a) * Ln); g.stroke(); }
      g.fillStyle = 'rgba(60,64,80,0.35)'; g.beginPath(); g.ellipse(cx - 8, cy + 22, 6, 18, 0, 0, Math.PI * 2); g.fill();
    } else for (let t2 = 0; t2 < 26; t2++) { const s2 = rnd() < 0.5 ? L1 + rnd() * 0.15 : R0 - rnd() * 0.15; const [x, yy] = P(s2, y, rnd() * FH); R(x, yy, 1, 2, 'rgba(230,240,255,0.9)'); }
  } else if (th === 'forest') {
    // 8층: 검은 나무 둥치들이 문설주 · 사이는 엉킨 가시 덤불. 열리면 덤불이 양옆으로 휘어 오솔길이 난다
    const trunk = (x: number, h2: number, lean: number, w2 = 6) => { const [bx, by] = P(x, y - 0.2, 0), [tx, ty] = P(x + lean, y - 0.2, h2); g.strokeStyle = '#141410'; g.lineWidth = w2; g.beginPath(); g.moveTo(bx, by); g.quadraticCurveTo(bx + lean * 18, by - h2 * 0.5, tx, ty); g.stroke(); g.strokeStyle = '#2a2a1e'; g.lineWidth = 2; g.beginPath(); g.moveTo(bx - 2, by); g.quadraticCurveTo(bx - 2 + lean * 18, by - h2 * 0.5, tx - 2, ty); g.stroke(); g.fillStyle = '#1c2616'; for (let q = 0; q < 5; q++) { g.beginPath(); g.ellipse(tx + (rnd() - 0.5) * 26, ty + (rnd() - 0.2) * 16, 12 + rnd() * 8, 8 + rnd() * 5, 0, 0, Math.PI * 2); g.fill(); } };
    for (const x of [L0 + 0.1, L1, R0, R1 - 0.1]) trunk(x, JH * (0.9 + rnd() * 0.2), (x < m ? -1 : 1) * 0.12, 8);
    if (!open) { for (let t2 = 0; t2 < 9; t2++) trunk(L1 + 0.2 + rnd() * (R0 - L1 - 0.4), 60 + rnd() * 50, (rnd() - 0.5) * 0.4, 5); for (let t2 = 0; t2 < 50; t2++) { const [sx, sy] = P(L1 + rnd() * (R0 - L1), y, 6 + rnd() * 90); g.strokeStyle = '#2a2a1c'; g.lineWidth = 1; g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + (rnd() - 0.5) * 26, sy + (rnd() - 0.5) * 14); g.stroke(); } }
    else for (const sd of [-1, 1]) for (let t2 = 0; t2 < 3; t2++) trunk(sd < 0 ? L1 + 0.1 : R0 - 0.1, 70 + rnd() * 40, sd * (0.5 + rnd() * 0.3), 5);
  } else if (th === 'clock') {
    // 9층: 놋쇠 띠 두른 돌 문설주 · 사이를 맞물린 톱니 둘이 막는다. 열리면 톱니가 문설주 쪽으로 굴러 반쯤 숨는다
    jambs('#5a5244', (x) => { for (const z of [30, 90, JH - 6]) front(x - 0.24, x + 0.24, z, z + 5, '#a8823a', y + 0.01); });
    const gear = (cx: number, cy: number, r: number, teeth: number, col: string) => { g.fillStyle = col; g.beginPath(); for (let q = 0; q < teeth * 2; q++) { const a = (q / (teeth * 2)) * Math.PI * 2, rr = q % 2 ? r : r * 1.14; if (q) g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.88); else g.moveTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.88); } g.closePath(); g.fill(); g.fillStyle = shade(col, 0.6); g.beginPath(); g.ellipse(cx, cy, r * 0.3, r * 0.26, 0, 0, Math.PI * 2); g.fill(); g.strokeStyle = shade(col, 0.5); g.lineWidth = 1.5; for (let q = 0; q < 4; q++) { const a = q * Math.PI / 2; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * r * 0.85, cy + Math.sin(a) * r * 0.75); g.stroke(); } };
    if (!open) { const [ax, ay] = P(m - 0.55, y + 0.02, 58), [bx, by] = P(m + 0.6, y + 0.02, 70); gear(ax, ay, 38, 14, '#a8823a'); gear(bx, by, 30, 11, '#8a6a2e'); const [cx, cy] = P(m, y + 0.03, FH - 8); g.fillStyle = '#ece2c8'; g.beginPath(); g.ellipse(cx, cy, 16, 13, 0, 0, Math.PI * 2); g.fill(); g.strokeStyle = '#2a2420'; g.lineWidth = 1.5; g.stroke(); g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx - 1, cy - 10); g.moveTo(cx, cy); g.lineTo(cx + 7, cy - 2); g.stroke(); }
    else { const [ax, ay] = P(L1 - 0.1, y + 0.03, 60), [bx, by] = P(R0 + 0.1, y + 0.03, 66); gear(ax, ay, 34, 13, '#a8823a'); gear(bx, by, 30, 11, '#8a6a2e'); }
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
    // 12층: 척추뼈를 쌓은 문설주 · 위에는 붉게 타는 눈구멍의 거대한 해골이 문 위를 덮는다. 닫히면 이를 앙다물고, 열리면 아래턱이 떨어져 입이 문이 된다
    for (const [a, c] of [[L0, L1], [R0, R1]] as const) for (let z = 0; z < JH - 30; z += 13) { const [cx, cy] = P((a + c) / 2, y, z + 6); g.fillStyle = '#d8ccb0'; g.beginPath(); g.ellipse(cx, cy, 10, 6, 0, 0, Math.PI * 2); g.fill(); g.strokeStyle = '#7a6a50'; g.lineWidth = 1; g.stroke(); }
    const [sx, sy] = P(m, y + 0.03, FH + 18);
    g.fillStyle = '#d8ccb0'; g.beginPath(); g.ellipse(sx, sy, 62, 46, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(120,100,80,0.35)'; g.beginPath(); g.ellipse(sx + 18, sy + 4, 40, 38, 0, 0, Math.PI * 2); g.fill();
    for (const s2 of [-1, 1]) { g.fillStyle = '#120a0a'; g.beginPath(); g.ellipse(sx + s2 * 22, sy - 4, 14, 12, 0, 0, Math.PI * 2); g.fill(); glow(sx + s2 * 22, sy - 4, 14, 'rgba(255,60,30,0.9)'); }
    g.fillStyle = '#120a0a'; g.beginPath(); g.moveTo(sx, sy + 10); g.lineTo(sx - 5, sy + 20); g.lineTo(sx + 5, sy + 20); g.closePath(); g.fill();
    const upper = sy + 26;
    g.fillStyle = '#d8ccb0'; g.fillRect(sx - 46, upper - 6, 92, 8);
    for (let x = -40; x <= 40; x += 10) { g.fillStyle = '#e8dcc0'; g.fillRect(sx + x - 4, upper, 8, 12); g.strokeStyle = '#7a6a50'; g.strokeRect(sx + x - 4, upper, 8, 12); }
    const [bx, by] = P(m, y + 0.03, 0);
    if (!open) { g.fillStyle = '#c8bca0'; g.beginPath(); g.moveTo(sx - 46, upper + 12); g.lineTo(sx + 46, upper + 12); g.lineTo(bx + 40, by); g.lineTo(bx - 40, by); g.closePath(); g.fill(); for (let x = -40; x <= 40; x += 10) { g.fillStyle = '#e8dcc0'; g.fillRect(sx + x - 4, upper + 12, 8, 11); g.strokeStyle = '#7a6a50'; g.strokeRect(sx + x - 4, upper + 12, 8, 11); } g.strokeStyle = 'rgba(90,70,50,0.5)'; for (let t2 = 0; t2 < 6; t2++) { g.beginPath(); g.moveTo(bx - 30 + t2 * 12, by - 4); g.lineTo(sx - 30 + t2 * 12, upper + 26); g.stroke(); } }
    else { g.fillStyle = '#c8bca0'; g.fillRect(bx - 48, by - 10, 96, 10); for (let x = -40; x <= 40; x += 10) { g.fillStyle = '#e8dcc0'; g.fillRect(bx + x - 4, by - 22, 8, 12); } glow(bx, upper + 20, 60, 'rgba(255,90,60,0.35)'); }
  } else {
    // 13층: 떠 있는 검은 오벨리스크 둘 · 사이를 막은 보랏빛 소용돌이. 열리면 소용돌이가 흩어져 별가루만 남는다
    for (const [a, c] of [[L0, L1], [R0, R1]] as const) { const h2 = JH - 10; poly([P(a, y, 14), P(c, y, 14), P((a + c) / 2 + 0.05, y, h2 + 18), P((a + c) / 2 - 0.05, y, h2 + 18)], '#14101e'); line(P(a + 0.05, y, 16), P((a + c) / 2 - 0.03, y, h2 + 14), 1, '#6a5aa8'); const [ex, ey] = P((a + c) / 2, y, h2 - 10); glow(ex, ey, 14, 'rgba(160,130,255,0.8)'); }
    const star = (x: number, yy: number, a: number) => R(x, yy, 1, 1, `rgba(230,235,255,${a})`);
    if (!open) { const [cx, cy] = P(m, y + 0.02, FH * 0.55); for (let r2 = 54; r2 > 4; r2 -= 7) { g.strokeStyle = `rgba(${120 + r2},${70 + r2},255,${0.25 + (54 - r2) / 80})`; g.lineWidth = 3; g.beginPath(); g.ellipse(cx, cy, r2, r2 * 1.12, (54 - r2) * 0.09, 0.3, Math.PI * 1.7); g.stroke(); } glow(cx, cy, 40, 'rgba(200,170,255,0.8)'); }
    for (let q = 0; q < (open ? 70 : 40); q++) { const [x, yy] = P(L1 + rnd() * (R0 - L1), y - rnd() * 0.6, 8 + rnd() * (open ? 140 : FH)); star(x, yy, 0.4 + rnd() * 0.6); }
  }
  return finish(true);
}

/** 93차 아래층 계단 대기소의 직원 전용 문: 낮은 돌 창고 · 녹슨 쇠문 · 노란 줄무늬 · '직원 전용' 팻말 · 열쇠 구멍 위 작은 등 */
export function drawStaffDoor(b: Building, floor: number, sign: string) {
  const Hw = b.h;
  const k = cv(b, Hw + 24);
  const { g, P, poly, R, qL, qR, walls, finish, i0, i1, j0, j1, w } = k;
  const seed = i0 * 13 + j0 * 29;
  walls(Hw, stoneWall(floor, seed, Hw));
  const ST = STONE[floor] ?? STONE[1];
  poly([P(i0, j0, Hw), P(i1, j0, Hw), P(i1, j1, Hw), P(i0, j1, Hw)], shade(ST, 0.55));
  qL(i0, i1, Hw - 4, Hw, shade(ST, 0.4)); qR(j0, j1, Hw - 4, Hw, shade(ST, 0.3));
  const m = i0 + w / 2;
  // 쇠문 (녹 · 리벳 · 손잡이)
  qL(m - 0.42, m + 0.42, 0, 44, '#3a3230', 1, 0.02);
  qL(m - 0.38, m + 0.38, 2, 42, '#5a4a40', 1, 0.03);
  for (const z of [8, 22, 36]) for (let x = m - 0.32; x <= m + 0.33; x += 0.16) { const [rx, ry] = P(x, j1 + 0.04, z); R(rx, ry, 1, 1, '#8a7a6a'); }
  for (let t = 0; t < 18; t++) { const x = m - 0.36 + Math.random() * 0.72, z = 3 + Math.random() * 38; const [rx, ry] = P(x, j1 + 0.04, z); R(rx, ry, 2, 1, '#7a3a1e', 0.8); }
  { const [hx, hy] = P(m + 0.26, j1 + 0.05, 20); R(hx - 1, hy - 3, 2, 6, '#c9a23e'); }
  // 노란 · 검은 줄무늬 문틀
  for (let z = 0; z < 46; z += 4) for (const x of [m - 0.5, m + 0.42]) qL(x, x + 0.08, z, z + 2, (z / 4) % 2 ? '#e8c43a' : '#1a1410', 1, 0.03);
  // 팻말 (현재 언어)
  { const [sx, sy] = P(m, j1 + 0.05, 54); g.fillStyle = '#e8c43a'; g.fillRect(Math.round(sx) - 22, Math.round(sy) - 8, 44, 11); g.fillStyle = '#1a1410'; g.fillRect(Math.round(sx) - 21, Math.round(sy) - 7, 42, 9);
    g.fillStyle = '#e8c43a'; g.font = 'bold 7px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(sign, Math.round(sx), Math.round(sy) - 2); }
  // 문 위 작은 등 (붉은 빛)
  { const [lx, ly] = P(m, j1 + 0.08, 48); R(lx - 2, ly - 2, 4, 3, '#ff5a3a'); }
  return finish();
}
