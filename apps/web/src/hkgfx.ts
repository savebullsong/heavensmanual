// 113차 홍콩 그림 — 2층 전차(달리며 그때그때 그린다) · 캐널 로드 고가(鵝頸橋 — 줄마다 한 조각) · 고가 기둥 · 고가 밑 타소인(打小人) 제단 · 자딘스 크레센트 노점
// 모두 칸 좌표(i, j)와 높이(px)로 그린다. 화면 좌표 = iso(i, j) 에서 높이만큼 위로.
import type { Graphics } from 'pixi.js';
import { iso } from './gfx.ts';

type Pt = [number, number];
const P = (i: number, j: number, z = 0): Pt => { const [x, y] = iso(i, j); return [x, y - z]; };
const hexN = (s: string) => parseInt(s.slice(1), 16);
/** 색에 밝기(k)를 곱한다 */
export function shadeN(col: string, k: number): number {
  const n = hexN(col), c = (v: number) => Math.max(0, Math.min(255, Math.round(v * k)));
  return (c((n >> 16) & 255) << 16) | (c((n >> 8) & 255) << 8) | c(n & 255);
}
const poly = (g: Graphics, pts: Pt[], color: number, alpha = 1) => { g.poly(pts.flat(), true).fill({ color, alpha }); };
/** 면의 밝기: 왼쪽 앞(+j)을 보는 면이 조금 더 밝다 (차 그림과 같은 빛) */
const faceK = (ni: number, nj: number) => 0.86 + 0.08 * (nj - ni) / Math.SQRT2;

// ───────────────────────── 2층 전차 ─────────────────────────
/** 색: 옛 초록 · 자주 · 광고 두른 파랑 */
export const TRAM_LIVERY: { body: string; cream: string; ad?: string[] }[] = [
  { body: '#1f5a3a', cream: '#efe6cc' },
  { body: '#8a2a2c', cream: '#f1e6cc' },
  { body: '#24457e', cream: '#f4f2ec', ad: ['#f2b630', '#e2483a', '#ffffff'] },
  { body: '#1f5a3a', cream: '#efe6cc', ad: ['#e85a8a', '#ffffff', '#2a2a2a'] },
];
/** 전차 한 토막 (긴 차를 세 토막으로 나눠 토막마다 앞뒤 순서를 따로 준다) — 가운데 cx·cy, 진행 방향 hx·hy(단위), 길이 len(칸) */
export interface TramPart { cx: number; cy: number; hx: number; hy: number; len: number; front: boolean; back: boolean; mid: boolean }
export const TRAM_W = 1.1, TRAM_TOP = 94;
export function drawTramPart(g: Graphics, p: TramPart, liv: number, night: boolean, seed = 0) {
  const L = TRAM_LIVERY[liv % TRAM_LIVERY.length];
  const nx = -p.hy, ny = p.hx, hl = p.len / 2, hw = TRAM_W / 2;
  const at = (a: number, b: number): Pt => [p.cx + p.hx * a + nx * b, p.cy + p.hy * a + ny * b];
  const glass = night ? '#ffdf9a' : '#2c3846', glassHi = night ? '#fff2c8' : '#4a5a6a';
  type Face = { n: Pt; a0: Pt; a1: Pt; kind: 'side' | 'front' | 'back' };
  const faces: Face[] = [
    { n: [nx, ny], a0: [-hl, hw], a1: [hl, hw], kind: 'side' },
    { n: [-nx, -ny], a0: [hl, -hw], a1: [-hl, -hw], kind: 'side' },
  ];
  if (p.front) faces.push({ n: [p.hx, p.hy], a0: [hl, hw], a1: [hl, -hw], kind: 'front' });
  if (p.back) faces.push({ n: [-p.hx, -p.hy], a0: [-hl, -hw], a1: [-hl, hw], kind: 'back' });
  for (const f of faces) {
    if (f.n[0] + f.n[1] <= 0.001) continue; // 보이지 않는 면
    const k = faceK(f.n[0], f.n[1]);
    const A = at(f.a0[0], f.a0[1]), B = at(f.a1[0], f.a1[1]);
    const F = (u: number, z: number) => P(A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u, z);
    const q = (u0: number, u1: number, z0: number, z1: number, col: string, a = 1, kk = k) => poly(g, [F(u0, z0), F(u1, z0), F(u1, z1), F(u0, z1)], shadeN(col, kk), a);
    q(0, 1, 0, 10, '#1b1c1e'); // 바퀴 가리개
    q(0, 1, 10, 33, L.body);
    q(0, 1, 33, 35, L.cream);
    q(0, 1, 35, 57, L.cream);
    q(0, 1, 57, 66, L.body);
    q(0, 1, 66, 87, L.cream);
    q(0, 1, 87, TRAM_TOP, L.body);
    if (f.kind === 'side') {
      // 아래층 창 셋 · 위층 창 셋 (토막마다) · 문(앞 토막의 한쪽)
      for (let w = 0; w < 3; w++) {
        const u0 = (w + 0.12) / 3, u1 = (w + 0.88) / 3;
        q(u0, u1, 38, 55, glass, 1, 1); q(u0, u0 + (u1 - u0) * 0.3, 50, 55, glassHi, 0.35, 1);
        q((w + 0.08) / 3, (w + 0.92) / 3, 69, 85, glass, 1, 1); q((w + 0.08) / 3, (w + 0.08) / 3 + 0.08, 80, 85, glassHi, 0.35, 1);
      }
      if (L.ad) { // 광고: 두 층 사이 띠와 아래 몸통에 색 판 · 글자 막대
        q(0.06, 0.94, 58, 65, L.ad[0]); for (let b = 0; b < 4; b++) q(0.12 + b * 0.2, 0.24 + b * 0.2, 60, 63, L.ad[1]);
        q(0.1, 0.9, 13, 30, L.ad[(seed + 1) % 3]); q(0.18, 0.7, 19, 24, L.ad[(seed + 2) % 3]);
      }
      if (p.front && Math.abs(B[0] - A[0]) + Math.abs(B[1] - A[1]) > 0) { // 앞 토막 앞쪽 문 (아래층)
        const fwd = (B[0] - A[0]) * p.hx + (B[1] - A[1]) * p.hy > 0;
        const u0 = fwd ? 0.84 : 0.04, u1 = fwd ? 0.96 : 0.16;
        q(u0, u1, 10, 56, '#2a2a2c', 1, 1); q(u0 + 0.01, u1 - 0.01, 30, 54, glass, 0.8, 1);
      }
    } else {
      // 앞 · 뒤: 큰 아래 유리 · 행선지 판(점 글자) · 위층 앞창 둘 · 앞등 / 뒷등
      q(0.12, 0.88, 37, 56, glass, 1, 1);
      q(0.16, 0.84, 58.5, 64.5, '#141414', 1, 1);
      for (let d = 0; d < 9; d++) if ((d * 7 + seed * 3) % 5 !== 0) q(0.2 + d * 0.068, 0.2 + d * 0.068 + 0.04, 60, 63, '#ffb43a', 1, 1);
      q(0.08, 0.47, 69, 85, glass, 1, 1); q(0.53, 0.92, 69, 85, glass, 1, 1);
      const lamp = f.kind === 'front' ? (night ? '#fff6d8' : '#f2ead0') : '#d82a26';
      q(0.12, 0.24, 15, 20, lamp, 1, 1); q(0.76, 0.88, 15, 20, lamp, 1, 1);
      q(0.02, 0.98, 4, 8, '#3a3c40', 1, 1); // 범퍼
    }
  }
  // 지붕: 회색 판 · 가운데 짙은 통로
  const roof = [at(-hl, -hw), at(hl, -hw), at(hl, hw), at(-hl, hw)].map(([a, b]) => P(a, b, TRAM_TOP));
  poly(g, roof, shadeN('#b9bdb8', 1));
  poly(g, [at(-hl + 0.1, -0.12), at(hl - 0.1, -0.12), at(hl - 0.1, 0.12), at(-hl + 0.1, 0.12)].map(([a, b]) => P(a, b, TRAM_TOP + 0.5)), shadeN('#8a8e8a', 1));
  if (p.mid) { // 전깃줄 집게 막대 (지붕 가운데에서 뒤로 비스듬히)
    const [a0, b0] = at(0.2, 0), [a1, b1] = at(-1.6, 0);
    const s0 = P(a0, b0, TRAM_TOP + 2), s1 = P(a1, b1, TRAM_TOP + 44);
    g.moveTo(s0[0], s0[1]).lineTo(s1[0], s1[1]).stroke({ color: 0x222222, width: 1.6 });
    poly(g, [P(a0 - 0.1, b0 - 0.1, TRAM_TOP), P(a0 + 0.1, b0 - 0.1, TRAM_TOP), P(a0 + 0.1, b0 + 0.1, TRAM_TOP + 4), P(a0 - 0.1, b0 + 0.1, TRAM_TOP + 4)], 0x2a2a2a);
  }
}

// ───────────────────────── 캐널 로드 고가 (鵝頸橋) ─────────────────────────
export const DECK = { a: 5.4, b: 10.6, z0: 128, z1: 146, wall: 12 }; // 네 차로 (약 16 m) · 사람 키 세 배쯤 위
/** j 줄 하나의 고가 상판 (+i 옆면 · 윗면 · 양쪽 난간 · 차선) */
export function drawDeckRow(g: Graphics, j: number) {
  const { a, b, z0, z1, wall } = DECK;
  const side = [P(b, j, z0), P(b, j + 1, z0), P(b, j + 1, z1 + wall), P(b, j, z1 + wall)];
  poly(g, side, shadeN('#7d7a74', faceK(1, 0)));
  poly(g, [P(b, j, z0), P(b, j + 1, z0), P(b, j + 1, z0 + 4), P(b, j, z0 + 4)], shadeN('#5e5b56', 1)); // 아래 끝 그늘
  poly(g, [P(b, j, z1 + 2), P(b, j + 1, z1 + 2), P(b, j + 1, z1 + 4), P(b, j, z1 + 4)], shadeN('#9a968e', 1)); // 줄눈
  if (j % 3 === 0) poly(g, [P(b, j + 0.3, z0 + 5), P(b, j + 0.42, z0 + 5), P(b, j + 0.42, z1), P(b, j + 0.3, z1)], shadeN('#6e6a62', 1), 0.5); // 물 자국
  // 윗면 (찻길)
  poly(g, [P(a, j, z1), P(b, j, z1), P(b, j + 1, z1), P(a, j + 1, z1)], shadeN('#4a4b4f', 1));
  const mid = (a + b) / 2;
  poly(g, [P(mid - 0.06, j, z1), P(mid + 0.06, j, z1), P(mid + 0.06, j + 1, z1), P(mid - 0.06, j + 1, z1)], shadeN('#d8b63c', 1));
  if (j % 2 === 0) for (const x of [a + (mid - a) / 2, mid + (b - mid) / 2]) poly(g, [P(x - 0.05, j + 0.1, z1), P(x + 0.05, j + 0.1, z1), P(x + 0.05, j + 0.7, z1), P(x - 0.05, j + 0.7, z1)], shadeN('#e8e4d8', 1), 0.85);
  // 난간: 안쪽 면 · 위
  for (const x of [a, b - 0.22]) {
    poly(g, [P(x + 0.22, j, z1), P(x + 0.22, j + 1, z1), P(x + 0.22, j + 1, z1 + wall), P(x + 0.22, j, z1 + wall)], shadeN('#8c8880', faceK(1, 0)));
    poly(g, [P(x, j, z1 + wall), P(x + 0.22, j, z1 + wall), P(x + 0.22, j + 1, z1 + wall), P(x, j + 1, z1 + wall)], shadeN('#a8a49b', 1));
  }
}
/** 고가 그늘 (땅 위에 깔리는 짙은 띠) */
export function drawDeckShadow(g: Graphics, j0: number, j1: number) {
  const { a, b } = DECK;
  poly(g, [P(a + 0.6, j0), P(b + 0.6, j0), P(b + 0.6, j1), P(a + 0.6, j1)], 0x0e0e14, 0.26);
}
/** 고가 기둥 (칸 i, j) + 기둥 머리 보 — 보는 고가 폭만큼 i로 길다 */
export function drawPier(g: Graphics, i: number, j: number) {
  const { a, b, z0 } = DECK;
  const x0 = i + 0.15, x1 = i + 0.85, y0 = j + 0.2, y1 = j + 0.8, top = z0 - 14;
  poly(g, [P(x0, y1, 0), P(x1, y1, 0), P(x1, y1, top), P(x0, y1, top)], shadeN('#8e8a82', faceK(0, 1)));
  poly(g, [P(x1, y0, 0), P(x1, y1, 0), P(x1, y1, top), P(x1, y0, top)], shadeN('#8e8a82', faceK(1, 0)));
  poly(g, [P(x0, y1, 0), P(x1, y1, 0), P(x1, y1, 6), P(x0, y1, 6)], shadeN('#5e5a54', 1), 0.6);
  // 기둥에 붙은 전단 · 낙서 자국 (사람 눈높이)
  poly(g, [P(x0 + 0.1, y1, 30), P(x0 + 0.32, y1, 30), P(x0 + 0.32, y1, 44), P(x0 + 0.1, y1, 44)], shadeN('#e8e0c8', 1), 0.8);
  poly(g, [P(x0 + 0.4, y1, 22), P(x0 + 0.6, y1, 22), P(x0 + 0.6, y1, 32), P(x0 + 0.4, y1, 32)], shadeN('#d8504a', 1), 0.55);
  // 보: 고가 폭을 가로지른다
  poly(g, [P(a + 0.3, j + 0.75, top), P(b - 0.2, j + 0.75, top), P(b - 0.2, j + 0.75, z0), P(a + 0.3, j + 0.75, z0)], shadeN('#85817a', faceK(0, 1)));
  poly(g, [P(b - 0.2, j + 0.25, top), P(b - 0.2, j + 0.75, top), P(b - 0.2, j + 0.75, z0), P(b - 0.2, j + 0.25, z0)], shadeN('#85817a', faceK(1, 0)));
}

// ───────────────────────── 캔버스 소품 (제단 · 노점) ─────────────────────────
export interface HkPic { canvas: HTMLCanvasElement; ax: number; ay: number }
function pic(w: number, h: number, ax: number, ay: number, draw: (g: CanvasRenderingContext2D, Q: (i: number, j: number, z: number) => Pt) => void): HkPic {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d')!;
  // Q: 이 칸 안의 (i, j: 0~1, 0 = 칸 가운데에서 -0.5) 와 높이 → 캔버스 좌표 (칸 가운데 바닥 = ax, ay)
  const Q = (i: number, j: number, z: number): Pt => { const [x, y] = iso(i, j); const [x0, y0] = iso(0, 0); return [x - x0 + ax, y - y0 + ay - z]; };
  draw(g, Q);
  return { canvas: c, ax: ax / w, ay: ay / h };
}
const fillQ = (g: CanvasRenderingContext2D, pts: Pt[], col: string, a = 1) => { g.globalAlpha = a; g.fillStyle = col; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) g.lineTo(p[0], p[1]); g.closePath(); g.fill(); g.globalAlpha = 1; };
/** 상자 (바닥 i0..i1 · j0..j1, 높이 z0..z1) — 보이는 세 면만 */
function boxQ(g: CanvasRenderingContext2D, Q: (i: number, j: number, z: number) => Pt, i0: number, i1: number, j0: number, j1: number, z0: number, z1: number, col: string, top?: string) {
  fillQ(g, [Q(i0, j1, z0), Q(i1, j1, z0), Q(i1, j1, z1), Q(i0, j1, z1)], shadeHex(col, faceK(0, 1)));
  fillQ(g, [Q(i1, j0, z0), Q(i1, j1, z0), Q(i1, j1, z1), Q(i1, j0, z1)], shadeHex(col, faceK(1, 0)));
  fillQ(g, [Q(i0, j0, z1), Q(i1, j0, z1), Q(i1, j1, z1), Q(i0, j1, z1)], top ?? shadeHex(col, 1.06));
}
const shadeHex = (col: string, k: number) => `#${shadeN(col, k).toString(16).padStart(6, '0')}`;

/** 타소인 제단: 붉은 천 덮은 낮은 상 · 향 · 촛불 · 종이 인형 더미 · 깡통 화로 · (경칩이면) 종이 흰 호랑이 */
export function altarPic(tiger: boolean): HkPic {
  return pic(96, 96, 48, 72, (g, Q) => {
    boxQ(g, Q, -0.5, 0.2, -0.35, 0.15, 0, 14, '#5a3a24');            // 낮은 나무 상
    boxQ(g, Q, -0.52, 0.22, -0.37, 0.17, 12, 16, '#b8231e');         // 붉은 천
    fillQ(g, [Q(-0.52, 0.17, 4), Q(0.22, 0.17, 4), Q(0.22, 0.17, 12), Q(-0.52, 0.17, 12)], '#9a1c18'); // 늘어진 천
    // 종이 인형 더미 (흰 · 노랑 · 빨강) · 신발 한 짝
    for (const [i, j, c] of [[-0.35, -0.2, '#f2eee2'], [-0.28, -0.12, '#f0d860'], [-0.2, -0.22, '#e85a4a']] as const) fillQ(g, [Q(i, j, 16), Q(i + 0.14, j, 16), Q(i + 0.14, j + 0.1, 16.5), Q(i, j + 0.1, 16.5)], c);
    boxQ(g, Q, -0.05, 0.12, -0.2, -0.08, 16, 20, '#2a2420');          // 헌 신발
    // 향로와 향 세 대 · 촛불 둘
    boxQ(g, Q, 0.0, 0.12, 0.0, 0.1, 16, 21, '#b89a4a');
    for (let k = 0; k < 3; k++) { const [x, y] = Q(0.04 + k * 0.03, 0.05, 21); g.fillStyle = '#7a2a1a'; g.fillRect(Math.round(x), Math.round(y) - 12, 1, 12); g.fillStyle = '#ff8a3a'; g.fillRect(Math.round(x), Math.round(y) - 13, 1, 1); }
    for (const i of [-0.45, 0.15]) { const [x, y] = Q(i, -0.28, 16); g.fillStyle = '#d82a26'; g.fillRect(Math.round(x) - 1, Math.round(y) - 7, 3, 7); g.fillStyle = '#ffd86a'; g.fillRect(Math.round(x), Math.round(y) - 10, 1, 3); }
    // 깡통 화로 (상 앞 오른쪽) — 재와 불씨
    const [cx, cy] = Q(0.45, 0.3, 0);
    g.fillStyle = '#6a6a66'; g.fillRect(cx - 6, cy - 14, 12, 14); g.fillStyle = '#8a8a84'; g.fillRect(cx - 6, cy - 14, 3, 14);
    g.fillStyle = '#2a2420'; g.beginPath(); g.ellipse(cx, cy - 14, 6, 2.5, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#ff7a2a'; g.fillRect(cx - 2, cy - 16, 2, 2); g.fillStyle = '#ffc24a'; g.fillRect(cx + 1, cy - 17, 1, 2);
    if (tiger) { // 경칩: 상 왼쪽 끝에 종이 흰 호랑이 (노란 줄 · 입에 돼지기름)
      const [tx, ty] = Q(-0.42, 0.0, 16);
      g.fillStyle = '#f6f2e6'; g.fillRect(tx - 9, ty - 10, 16, 8); g.fillRect(tx + 5, ty - 14, 6, 7);
      g.fillStyle = '#e8b83a'; for (let k = 0; k < 4; k++) g.fillRect(tx - 7 + k * 4, ty - 10, 1, 7);
      g.fillStyle = '#1a1a1a'; g.fillRect(tx + 8, ty - 12, 1, 1); g.fillStyle = '#d82a26'; g.fillRect(tx + 9, ty - 9, 2, 1);
      g.fillStyle = '#f6f2e6'; g.fillRect(tx - 11, ty - 9, 2, 1);
    }
  });
}
/** 낮은 플라스틱 의자 (할머니가 앉는다) */
export function stoolPic(): HkPic {
  return pic(40, 40, 20, 30, (g, Q) => {
    boxQ(g, Q, -0.18, 0.18, -0.18, 0.18, 10, 13, '#c8302a');
    for (const [i, j] of [[0.12, 0.12], [-0.16, 0.12], [0.12, -0.16]] as const) boxQ(g, Q, i, i + 0.04, j, j + 0.04, 0, 10, '#a82822');
  });
}
/**
 * 자딘스 크레센트 노점: 줄무늬 천막 · 철제 진열대 · 걸어 놓은 양말 · 머리핀 판 (variant: 0 양말 · 1 머리 장식 · 2 계절 장난감/명절 물건)
 * season: '' · 'lny'(설 — 홍빠오 · 춘련) · 'moon'(중추 — 등롱) · 'xmas'
 */
export function stallPic(variant: number, season: string): HkPic {
  return pic(112, 150, 56, 120, (g, Q) => {
    const awn = [['#c8302a', '#f2ede0'], ['#2a6a9a', '#f2ede0'], ['#e8a020', '#f6f0dc'], ['#3a8a4a', '#f2ede0']][(variant + (season ? 2 : 0)) % 4];
    // 진열대
    boxQ(g, Q, -0.45, 0.45, -0.4, 0.35, 0, 30, '#6a6e74', '#8a8e94');
    fillQ(g, [Q(-0.45, 0.35, 6), Q(0.45, 0.35, 6), Q(0.45, 0.35, 28), Q(-0.45, 0.35, 28)], '#3a3e44'); // 앞 그늘
    // 기둥 넷
    for (const [i, j] of [[-0.45, 0.35], [0.43, 0.35], [0.43, -0.4]] as const) { const [x0, y0] = Q(i, j, 0), [, y1] = Q(i, j, 78); g.fillStyle = '#4a4e54'; g.fillRect(Math.round(x0) - 1, Math.round(y1), 2, Math.round(y0 - y1)); }
    // 물건: 진열대 위 · 걸린 줄
    const top = (i: number, j: number) => Q(i, j, 30);
    if (variant % 3 === 0) { // 양말 묶음
      for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) { const [x, y] = top(-0.38 + c * 0.14, -0.3 + r * 0.2); g.fillStyle = ['#f2f0ea', '#2a2a2e', '#c8302a', '#3a6aa8', '#e8c040', '#8a8a8a'][(c + r * 2) % 6]; g.fillRect(Math.round(x) - 3, Math.round(y) - 2, 6, 3); }
      for (let c = 0; c < 7; c++) { const [x, y] = Q(-0.42 + c * 0.13, 0.35, 70); g.fillStyle = ['#f2f0ea', '#2a2a2e', '#e86a8a', '#3a6aa8', '#8ac86a'][c % 5]; g.fillRect(Math.round(x) - 1, Math.round(y), 3, 12); g.fillRect(Math.round(x) - 1, Math.round(y) + 10, 5, 3); }
    } else if (variant % 3 === 1) { // 머리핀 · 머리끈 판
      fillQ(g, [Q(-0.35, 0.35, 34), Q(0.35, 0.35, 34), Q(0.35, 0.35, 62), Q(-0.35, 0.35, 62)], '#f2ece0');
      for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) { const [x, y] = Q(-0.3 + c * 0.12, 0.35, 58 - r * 7); g.fillStyle = ['#e85a8a', '#f2c230', '#5a9ad8', '#2a2a2a', '#c8a0e8', '#e8e4dc'][(c * 3 + r) % 6]; g.fillRect(Math.round(x) - 2, Math.round(y), 4, 2); }
      for (let c = 0; c < 8; c++) { const [x, y] = top(-0.38 + c * 0.1, -0.1); g.fillStyle = ['#e85a8a', '#2a2a2a', '#f2c230', '#5a9ad8'][c % 4]; g.beginPath(); g.ellipse(x, y - 1, 2.5, 1.5, 0, 0, Math.PI * 2); g.fill(); }
    } else { // 장난감 · 명절 물건
      if (season === 'lny') { // 홍빠오 · 춘련 (붉은 바탕 금빛)
        for (let c = 0; c < 5; c++) { const [x, y] = Q(-0.4 + c * 0.18, 0.35, 72); g.fillStyle = '#c8201c'; g.fillRect(Math.round(x) - 3, Math.round(y), 6, 20); g.fillStyle = '#f2c230'; g.fillRect(Math.round(x) - 1, Math.round(y) + 4, 2, 2); g.fillRect(Math.round(x) - 1, Math.round(y) + 11, 2, 2); }
        for (let r = 0; r < 2; r++) for (let c = 0; c < 5; c++) { const [x, y] = top(-0.35 + c * 0.17, -0.25 + r * 0.3); g.fillStyle = '#d8261e'; g.fillRect(Math.round(x) - 4, Math.round(y) - 3, 7, 5); g.fillStyle = '#f2c230'; g.fillRect(Math.round(x) - 1, Math.round(y) - 2, 2, 2); }
      } else if (season === 'moon') { // 등롱: 토끼 · 잉어 · 둥근 등
        for (let c = 0; c < 5; c++) { const [x, y] = Q(-0.4 + c * 0.18, 0.35, 66); g.fillStyle = ['#e8402a', '#f2b030', '#f6f2e6', '#e86a9a', '#f2d040'][c]; g.beginPath(); g.ellipse(x, y + 4, 5, 6, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#3a2a1a'; g.fillRect(Math.round(x), Math.round(y) - 4, 1, 4); }
      } else if (season === 'xmas') {
        for (let c = 0; c < 6; c++) { const [x, y] = Q(-0.4 + c * 0.15, 0.35, 64); g.fillStyle = ['#c8201c', '#2a7a3a', '#f2c230'][c % 3]; g.beginPath(); g.arc(x, y + 6, 3.5, 0, Math.PI * 2); g.fill(); }
      } else { // 양철 로봇 · 물총 · 공
        for (let c = 0; c < 4; c++) { const [x, y] = top(-0.32 + c * 0.2, -0.15); g.fillStyle = ['#9aa4ae', '#e8402a', '#3a8ad8', '#f2c230'][c]; g.fillRect(Math.round(x) - 3, Math.round(y) - 9, 6, 9); g.fillStyle = '#1a1a1a'; g.fillRect(Math.round(x) - 2, Math.round(y) - 7, 1, 1); g.fillRect(Math.round(x) + 1, Math.round(y) - 7, 1, 1); }
        for (let c = 0; c < 5; c++) { const [x, y] = Q(-0.4 + c * 0.18, 0.35, 66); g.fillStyle = ['#3ac8e8', '#e85a8a', '#8ad84a', '#f2a030', '#a86ae8'][c]; g.fillRect(Math.round(x) - 4, Math.round(y), 8, 4); g.fillRect(Math.round(x) - 4, Math.round(y) + 4, 2, 5); }
      }
    }
    // 천막: 줄무늬 · 앞으로 내려온 가장자리 물결
    const az = 80, a0 = -0.6, a1 = 0.6, b0 = -0.55, b1 = 0.55;
    for (let s = 0; s < 8; s++) {
      const u0 = a0 + ((a1 - a0) * s) / 8, u1 = a0 + ((a1 - a0) * (s + 1)) / 8;
      fillQ(g, [Q(u0, b0, az + 6), Q(u1, b0, az + 6), Q(u1, b1, az - 4), Q(u0, b1, az - 4)], s % 2 ? awn[1] : awn[0]);
    }
    for (let s = 0; s < 8; s++) {
      const u0 = a0 + ((a1 - a0) * s) / 8, u1 = a0 + ((a1 - a0) * (s + 1)) / 8;
      fillQ(g, [Q(u0, b1, az - 4), Q(u1, b1, az - 4), Q(u1, b1, az - 10), Q((u0 + u1) / 2, b1, az - 12), Q(u0, b1, az - 10)], shadeHex(s % 2 ? awn[1] : awn[0], 0.85));
    }
  });
}
