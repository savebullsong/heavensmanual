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
  const finish = () => {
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
  const Hw = b.h;
  const rise = 26;
  const k = cv(b, Hw + rise + 26);
  const { g, P, poly, R, line, qL, qR, walls, finish, i0, j0, i1, j1, w, d } = k;
  const seed = i0 * 41 + j0 * 23;
  walls(Hw, stoneWall(floor, seed + 5, Hw));
  qL(i0, i1, 0, 5, shade(STONE[floor], 0.5)); qR(j0, j1, 0, 5, shade(STONE[floor], 0.4));
  // 버팀 기둥 (오른쪽 면)
  for (let t = 0; t <= d; t++) { const y = j0 + t * (d / Math.max(1, d)); qR(Math.max(j0, y - 0.08), Math.min(j1, y + 0.08), 0, Hw - 6, shade(STONE[floor], 0.85), 1, 0.06); }
  // 뾰족 아치 문 (앞면 가운데): 안에서 새는 창백한 빛
  const m = i0 + w / 2;
  const door: Pt[] = [];
  for (let a = 0; a <= 16; a++) { const t = a / 16; const x = m - 0.42 + t * 0.84; const z = t < 0.5 ? 30 + Math.sin(t * Math.PI) * 14 : 30 + Math.sin(t * Math.PI) * 14; door.push(P(x, j1, Math.min(44, z + (0.5 - Math.abs(t - 0.5)) * 10))); }
  poly([P(m + 0.42, j1, 0), P(m - 0.42, j1, 0), ...door], '#14100c');
  const inner = door.map(([x, y], n) => [x + (n < 8 ? 1.5 : -1.5), y + 2] as Pt);
  poly([P(m + 0.34, j1, 0), P(m - 0.34, j1, 0), ...inner], floor === 3 ? '#c8a898' : '#e8e0cc');
  qL(m - 0.06, m + 0.06, 0, 38, '#3a2a20'); // 문 가운데 기둥
  // 금 간 후광 (문 위 둥근 고리, 한쪽이 깨져 있다)
  { const [hx, hy] = P(m, j1 + 0.01, Hw - 4);
    g.strokeStyle = '#c9a23e'; g.lineWidth = 2; g.beginPath(); g.ellipse(hx, hy, 9, 6, 0, 0.5, Math.PI * 2 - 0.2); g.stroke();
    g.strokeStyle = '#0c0806'; g.lineWidth = 1; g.beginPath(); g.moveTo(hx + 7, hy - 5); g.lineTo(hx + 4, hy - 1); g.lineTo(hx + 6, hy + 2); g.stroke(); }
  // 좁고 긴 창 (오른쪽 면)
  for (let t = 0; t < d; t++) { const y = j0 + 0.35 + t; qR(y, y + 0.3, 20, 48, '#14100c'); qR(y + 0.04, y + 0.26, 22, 46, floor === 2 ? '#6a8a6a' : '#b8b0d8', 0.7); }
  // 박공 지붕 (i 방향 용마루) + 종탑
  const jm = (j0 + j1) / 2, ov = 0.12, rz = Hw + rise;
  const roofC = floor === 2 ? '#2e3624' : floor === 3 ? '#3a1a14' : '#2a2624';
  poly([P(i0 - ov, j0 - ov, Hw), P(i1 + ov, j0 - ov, Hw), P(i1 + ov, jm, rz), P(i0 - ov, jm, rz)], shade(roofC, 0.8));
  poly([P(i1, j0, Hw), P(i1, j1, Hw), P(i1, jm, rz - 2)], shade(STONE[floor], 0.6));
  poly([P(i0 - ov, jm, rz), P(i1 + ov, jm, rz), P(i1 + ov, j1 + ov, Hw - 2), P(i0 - ov, j1 + ov, Hw - 2)], roofC);
  for (let t = 1; t < w * 3; t++) { const x = i0 - ov + t / 3; line(P(x, jm, rz), P(x, j1 + ov, Hw - 2), 1, shade(roofC, 0.7)); }
  // 깊은 층: 지붕 구멍
  if (floor >= 2) for (let t = 0; t < floor - 1; t++) { const [hx, hy] = P(i0 + 0.5 + t * 0.9, jm + 0.4, rz - 10); g.fillStyle = '#0a0806'; g.beginPath(); g.ellipse(hx, hy, 4, 2.5, 0.4, 0, Math.PI * 2); g.fill(); }
  // 종탑: 용마루 끝 작은 아치와 종
  { const [bx, by] = P(i0 + 0.3, jm, rz); R(bx - 6, by - 18, 12, 18, shade(STONE[floor], 0.9)); R(bx - 4, by - 15, 8, 11, '#0c0806'); R(bx - 2, by - 13, 5, 6, '#8a6a2a'); R(bx - 3, by - 8, 7, 2, '#a8823a'); R(bx - 7, by - 20, 14, 3, shade(STONE[floor], 0.7)); }
  // 문 앞: 무릎 꿇는 돌 둘, 촛불, 늘어진 사슬
  for (const x of [m - 0.7, m + 0.45]) { poly([P(x, j1 + 0.15, 3), P(x + 0.25, j1 + 0.15, 3), P(x + 0.25, j1 + 0.4, 0), P(x, j1 + 0.4, 0)], shade(STONE[floor], 0.7)); }
  for (let t = 0; t < 5; t++) { const [x, y] = P(i0 + 0.15 + t * 0.12, j1 + 0.15, 0); R(x, y - 5, 1, 5, '#efe6d0'); R(x, y - 7, 1, 2, '#ffc04a'); }
  for (const x of [i0 + 0.12, i1 - 0.15]) { const [sx, sy] = P(x, j1 + 0.02, Hw - 8); for (let t = 0; t < 7; t++) R(sx + (t % 2), sy + t * 3, 2, 2, '#5a5650'); }
  void R;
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
