// 196차 우주새 (Cosmic Bird) 리모델링 — 현실에서는 어느 동네에나 있을 법한 2층짜리 꼬마 빌딩의 애완동물 가게 (바닥 2×2칸)
//   앞면(간판 면 · +j): 화강석 판 마감 · 1층 통유리(사료 · 간식 선반 · 캣타워가 보이는 진열창 + 유리문) · 짙은 간판 띠(글자 없이 새 · 발자국 · 뼈 · 물고기 그림)
//                      2층 가로로 긴 띠창(블라인드 없이 천장 형광등만) · 위 돌림띠와 난간
//   옆면(+i): 붉은 벽돌 · 2층으로 오르는 유리문(계단이 비친다 — 들어가는 아이콘은 없다) · 계량기 · 빗물 홈통 · 2층 작은 창 · 벽걸이 실외기
//   옥상: 계단실(문 · 벽돌 옆면) · 실외기 둘 · 환기통 · 가는 안테나 끝의 작은 새 (어느 세계에서나 같은 자리)
// 이 가게는 여러 우주를 건너다닌다 — 천국 · 지옥에서는 같은 몸이 그 세계의 재료와 날씨에 맞춰 바뀌고,
//   밑에는 늘 처음 서 있던 동네의 보도블록 한 조각(점자 블록 노란 줄까지)을 끌고 다닌다. 문 유리에는 지나온 세계의 작은 표가 붙는다.
import { TW, TH } from './gfx.ts';
import type { Building } from './zone.ts';
import { floorDef, type Theme } from './hell.ts';

export const COSMIC_TOP = 128; // 땅에서 옥상 계단실 · 안테나 새 끝까지 (px)
const G = 50, BAND = 10, U = 30, CAP = 5; // 1층 유리 · 간판 띠 · 2층 · 위 돌림띠 (사람 키 44px — 문은 그보다 조금 높게)
const Z2 = G + BAND, ZT = Z2 + U + 4, ZR = ZT + CAP; // 2층 시작 · 2층 끝(돌림띠 아래) · 난간 위 (= 108)

type Pt = [number, number];
type Seal = 'none' | 'shutter' | 'iron' | 'board' | 'frost' | 'bars' | 'paper' | 'mirror' | 'crystal' | 'cloth' | 'vine' | 'gild' | 'flour' | 'mask' | 'mold';
interface Look {
  front: string; frontJ: string; frontSpeck: string; plinth: string;
  side: 'brick' | 'stone'; sideA: string; sideB: string; mortar: string;
  band: string; logoBg: string; logoFg: string; frame: string; frameD: string;
  glass: string; glassTop: string; lit: number; // 1층 안쪽 불빛 (0 ~ 1)
  roof: string; cap: string; capD: string; pent: string; pentD: string;
  seal1: Seal; seal2: Seal; slab: 'none' | 'walk' | 'cloud' | 'hell'; ground: string; groundD: string;
  stamps: string[]; // 문 유리의 지나온 세계 표 (색)
  ac: string; acD: string; acT: string; metal: string; // 실외기 앞 · 옆 · 위 · 환기통 · 안테나
  night: boolean; halo?: boolean;
}

function rng(seed: number) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const hx = (c: string) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
const mixc = (a: string, b: string, t: number) => { const x = hx(a), y = hx(b); return `#${x.map((v, k) => Math.round(v + (y[k] - v) * t).toString(16).padStart(2, '0')).join('')}`; };

/** 공통 몸: 현실 · 천국 · 지옥 모두 이 몸 — 재료(Look)와 세계의 손질(dress)만 다르다 */
function build(b: Building, L: Look, seed: number, dress?: (k: Kit) => void) {
  const { i0, j0, w, d } = b;
  const i1 = i0 + w, j1 = j0 + d;
  const MX = 22, MT = 20;
  const minX = (i0 - j1) * (TW / 2) - MX;
  const minY = (i0 + j0) * (TH / 2) - COSMIC_TOP - MT;
  const W = (w + d) * (TW / 2) + MX * 2, H = (w + d) * (TH / 2) + COSMIC_TOP + MT + 10;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d')!;
  const r = rng(seed);
  const P = (x: number, y: number, z: number): Pt => [(x - y) * (TW / 2) - minX, (x + y) * (TH / 2) - z - minY];
  const poly = (pts: Pt[], fill: string | CanvasGradient, alpha = 1) => {
    g.globalAlpha = alpha; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) g.lineTo(p[0], p[1]); g.closePath(); g.fillStyle = fill; g.fill(); g.globalAlpha = 1;
  };
  const line = (a: Pt, bb: Pt, col: string, wd = 1, alpha = 1) => { g.globalAlpha = alpha; g.strokeStyle = col; g.lineWidth = wd; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(bb[0], bb[1]); g.stroke(); g.globalAlpha = 1; };
  // 앞면(y = j1) · 옆면(x = i1) 위의 네모 (dd: 면에서 바깥으로 · −는 벽 속)
  const qF = (a: number, bb: number, z0: number, z1: number, fill: string | CanvasGradient, alpha = 1, dd = 0) => poly([P(a, j1 + dd, z0), P(bb, j1 + dd, z0), P(bb, j1 + dd, z1), P(a, j1 + dd, z1)], fill, alpha);
  const qS = (a: number, bb: number, z0: number, z1: number, fill: string | CanvasGradient, alpha = 1, dd = 0) => poly([P(i1 + dd, a, z0), P(i1 + dd, bb, z0), P(i1 + dd, bb, z1), P(i1 + dd, a, z1)], fill, alpha);
  const vgrad = (face: 'F' | 'S', a: number, z0: number, z1: number, stops: [number, string][]) => { const [x0, y0] = face === 'F' ? P(a, j1, z1) : P(i1, a, z1), [, y1] = face === 'F' ? P(a, j1, z0) : P(i1, a, z0); const gr = g.createLinearGradient(x0, y0, x0, y1); for (const [o, col] of stops) gr.addColorStop(o, col); return gr; };
  // 상자 (옥상 계단실 · 실외기): 앞(+j) · 옆(+i) · 윗면
  const box = (a0: number, a1: number, b0: number, b1: number, z0: number, z1: number, front: string, side: string, top: string) => {
    poly([P(a0, b1, z0), P(a1, b1, z0), P(a1, b1, z1), P(a0, b1, z1)], front);
    poly([P(a1, b0, z0), P(a1, b1, z0), P(a1, b1, z1), P(a1, b0, z1)], side);
    poly([P(a0, b0, z1), P(a1, b0, z1), P(a1, b1, z1), P(a0, b1, z1)], top);
  };
  const kit: Kit = { g, P, poly, line, qF, qS, box, r, i0, i1, j0, j1, W, H, L, vgrad };

  // ── 끌고 다니는 보도블록 한 조각 (현실에선 그냥 보도) · 그림자
  if (L.slab !== 'none') {
    const ex = 0.32, sz = L.slab === 'walk' ? 0 : 3;
    const s0: Pt[] = [P(i0 - ex, j1 + ex, 0), P(i1 + ex, j1 + ex, 0), P(i1 + ex, j0 - ex * 0.4, 0), P(i0 - ex, j0 - ex * 0.4, 0)];
    if (sz) { poly([P(i0 - ex, j1 + ex, 0), P(i1 + ex, j1 + ex, 0), P(i1 + ex, j1 + ex, -sz), P(i0 - ex, j1 + ex, -sz)], L.slab === 'cloud' ? '#c8ccd8' : L.groundD); poly([P(i1 + ex, j0 - ex * 0.4, 0), P(i1 + ex, j1 + ex, 0), P(i1 + ex, j1 + ex, -sz), P(i1 + ex, j0 - ex * 0.4, -sz)], L.slab === 'cloud' ? '#b4b8c8' : mixc(L.groundD, '#000000', 0.3)); }
    poly(s0, '#9a9690');
    for (let k = 0; k <= 9; k++) { const t = k / 9; line(P(i0 - ex + (w + 2 * ex) * t, j1 + ex, 0.1), P(i0 - ex + (w + 2 * ex) * t, j0 - ex * 0.4, 0.1), '#7e7a74', 0.6, 0.7); }
    for (let k = 0; k <= 8; k++) { const t = k / 8; line(P(i0 - ex, j0 - ex * 0.4 + (d + ex * 1.4) * t, 0.1), P(i1 + ex, j0 - ex * 0.4 + (d + ex * 1.4) * t, 0.1), '#7e7a74', 0.6, 0.7); }
    poly([P(i0 - ex, j1 + ex - 0.14, 0.2), P(i1 + ex, j1 + ex - 0.14, 0.2), P(i1 + ex, j1 + ex - 0.02, 0.2), P(i0 - ex, j1 + ex - 0.02, 0.2)], '#e0b640'); // 점자 블록 노란 줄
    if (L.slab !== 'walk') for (let k = 0; k < 7; k++) { const t = r(); const [x, y] = P(i0 - ex + (w + 2 * ex) * t, j1 + ex, 0); poly([[x - 2, y], [x + 2, y], [x, y + 3 + r() * 3]], L.slab === 'cloud' ? '#e8ecf4' : L.groundD); } // 깨진 가장자리
    if (L.slab === 'cloud') for (let k = 0; k < 9; k++) { const t = k / 8, [x, y] = P(i0 - ex + (w + 2 * ex) * t, j1 + ex, -2); g.fillStyle = 'rgba(255,255,255,0.92)'; g.beginPath(); g.ellipse(x, y + 2, 7 + r() * 4, 3.5, 0, 0, Math.PI * 2); g.fill(); }
  }
  poly([P(i0 + 0.05, j1 + 0.28, 0), P(i1 + 0.3, j1 + 0.28, 0), P(i1 + 0.3, j0 + 0.08, 0), P(i1, j0, 0), P(i0, j1, 0)], '#000', 0.26);

  // ── 옆면: 벽돌(현실) · 돌(천국) — 앞면 화강석이 모서리를 0.14칸 감싼다
  qS(j0, j1, 0, ZR, L.sideA);
  if (L.side === 'brick') {
    for (let z = 2; z < ZR; z += 3) {
      line(P(i1, j0, z), P(i1, j1 - 0.14, z), L.mortar, 0.7, 0.8);
      const off = (Math.floor(z / 3) % 2) * 0.09;
      for (let y = j0 + off; y < j1 - 0.16; y += 0.18) { const [x0, y0] = P(i1, y, z), [, y1] = P(i1, y, z + 3); line([x0, y0], [x0, y1], L.mortar, 0.6, 0.65); }
    }
    for (let k = 0; k < 60; k++) { const y = j0 + r() * (d - 0.2), z = r() * ZR; qS(y, y + 0.09, z, z + 2.4, r() < 0.5 ? L.sideB : mixc(L.sideA, '#ffffff', 0.12), 0.55); }
  } else {
    for (let z = 10; z < ZR; z += 12) line(P(i1, j0, z), P(i1, j1 - 0.14, z), L.mortar, 0.7, 0.7);
    for (let y = j0 + 0.45; y < j1 - 0.2; y += 0.45) line(P(i1, y, 0), P(i1, y, ZR), L.mortar, 0.6, 0.45);
  }
  qS(j1 - 0.14, j1, 0, ZR, mixc(L.front, '#000000', 0.16)); // 모서리를 감싼 화강석

  // ── 앞면: 화강석 판 (판마다 빛이 조금씩 다르다)
  qF(i0, i1, 0, ZR, L.front);
  for (let z = 0; z < ZR; z += 13) for (let x = i0; x < i1 - 0.01; x += 0.5) qF(x, Math.min(i1, x + 0.5), z, Math.min(ZR, z + 13), r() < 0.5 ? mixc(L.front, '#ffffff', 0.06 * r()) : mixc(L.front, '#000000', 0.05 * r()), 0.9);
  for (let z = 13; z < ZR; z += 13) line(P(i0, j1, z), P(i1, j1, z), L.frontJ, 0.8);
  for (let x = i0 + 0.5; x < i1 - 0.01; x += 0.5) line(P(x, j1, 0), P(x, j1, ZR), L.frontJ, 0.7);
  for (let k = 0; k < 140; k++) { const [x, y] = P(i0 + r() * w, j1, r() * ZR); g.fillStyle = L.frontSpeck; g.globalAlpha = 0.35; g.fillRect(Math.round(x), Math.round(y), 1, 1); g.globalAlpha = 1; }
  qF(i0, i1, 0, 3, L.plinth); qS(j0, j1, 0, 3, mixc(L.plinth, '#000000', 0.2));

  // ── 1층 통유리: 진열창(왼쪽) · 유리문(오른쪽 — 들어가는 아이콘이 서는 자리)
  const fa = i0 + 0.07, fb = i1 - 0.07, fz0 = 3, fz1 = G - 1, mid = i0 + 1.1, da = i0 + 1.17, db = i1 - 0.13;
  qF(fa, fb, fz0, fz1, L.frameD, 1, -0.02);
  const inLit = L.lit;
  // 진열창 안: 선반 셋 · 사료 봉투 · 간식 통 · 캣타워 · 방석
  qF(fa + 0.03, mid - 0.03, fz0 + 2, fz1 - 2, vgrad('F', fa, fz0, fz1, [[0, mixc('#3a3228', '#fff0c8', inLit * 0.7)], [1, mixc('#2a241e', '#e8c890', inLit * 0.5)]]), 1, -0.06);
  if (L.seal1 === 'none' || L.seal1 === 'frost' || L.seal1 === 'bars' || L.seal1 === 'mirror' || L.seal1 === 'vine' || L.seal1 === 'mold' || L.seal1 === 'flour') {
    const BAG = ['#d84a3a', '#3a7ac8', '#f2c23a', '#4aa86a', '#e88ac0', '#8a5ad8', '#f08a2a', '#2ab0b8'];
    for (const [zs, kind] of [[fz0 + 3, 'bag'], [fz0 + 17, 'bag'], [fz0 + 31, 'can']] as [number, string][]) {
      qF(fa + 0.04, fa + 0.62, zs - 1.2, zs, '#7a5a3a', 1, -0.07); // 선반
      if (kind === 'bag') for (let x = fa + 0.06; x < fa + 0.55; x += 0.105) { const hh = 9 + r() * 3, col = BAG[Math.floor(r() * BAG.length)]; qF(x, x + 0.092, zs, zs + hh, col, 1, -0.08); qF(x + 0.01, x + 0.082, zs + hh * 0.35, zs + hh * 0.62, '#fff8e8', 0.85, -0.081); qF(x + 0.03, x + 0.06, zs + hh * 0.42, zs + hh * 0.55, col, 0.9, -0.082); qF(x, x + 0.092, zs + hh - 1.2, zs + hh, mixc(col, '#000000', 0.3), 1, -0.081); } // 사료 봉투: 흰 상표 띠 · 접힌 윗단
      else for (let x = fa + 0.06; x < fa + 0.56; x += 0.06) { qF(x, x + 0.045, zs, zs + 5, ['#c8ccd0', '#e8c84a', '#d86a5a', '#7ab0d8'][Math.floor(r() * 4)], 1, -0.08); qF(x, x + 0.045, zs + 4, zs + 5, '#f4f4f0', 0.9, -0.081); } // 간식 캔
    }
    // 캣타워 (기둥 둘 · 판 셋 · 동그란 집)
    const cx = fa + 0.72;
    qF(cx, cx + 0.04, fz0 + 2, fz0 + 34, '#c8a878', 1, -0.07); qF(cx + 0.22, cx + 0.26, fz0 + 2, fz0 + 24, '#c8a878', 1, -0.07);
    for (const [zz, a0, a1] of [[fz0 + 10, cx - 0.06, cx + 0.32], [fz0 + 24, cx - 0.04, cx + 0.3], [fz0 + 34, cx - 0.06, cx + 0.12]] as [number, number, number][]) qF(a0, a1, zz, zz + 2.5, '#e8dcc8', 1, -0.075);
    { const [x, y] = P(cx + 0.16, j1 - 0.075, fz0 + 15); g.fillStyle = '#b89a70'; g.beginPath(); g.ellipse(x, y, 5, 4.5, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#3a2a1e'; g.beginPath(); g.ellipse(x, y + 0.5, 2.6, 2.6, 0, 0, Math.PI * 2); g.fill(); }
    qF(cx - 0.02, cx + 0.3, fz0 + 2, fz0 + 5, '#f0b8c0', 1, -0.075); // 분홍 방석
  }
  // 유리문: 안쪽 어둑한 매장 · 천장 조명 · 세로 손잡이 둘
  qF(da, db, fz0 + 1, fz1 - 2, vgrad('F', da, fz0, fz1, [[0, mixc('#2e2a26', '#ffe6b0', inLit * 0.8)], [0.6, mixc('#24201c', '#f0d098', inLit * 0.6)], [1, mixc('#1c1814', '#c8a070', inLit * 0.4)]]), 1, -0.06);
  for (const x of [da + 0.12, da + 0.36, da + 0.58]) { const [px, py] = P(x, j1 - 0.06, fz1 - 6); g.fillStyle = L.night || inLit > 0.4 ? '#fff4d0' : '#9a9288'; g.fillRect(Math.round(px) - 1, Math.round(py), 3, 1); }
  qF(da + 0.05, db - 0.05, fz0 + 2, fz0 + 13, mixc('#5a4a3a', '#c8a878', inLit * 0.4), 0.9, -0.1); for (let x = da + 0.07; x < db - 0.09; x += 0.07) qF(x, x + 0.05, fz0 + 13, fz0 + 17 + r() * 3, ['#c84a3a', '#3a6ac8', '#e8c040', '#5a9a5a', '#e88ac0'][Math.floor(r() * 5)], 0.75, -0.1); // 안쪽 낮은 진열대와 그 위 물건
  const dm = (da + db) / 2;
  qF(dm - 0.008, dm + 0.008, fz0 + 1, fz1 - 2, L.frame, 1, -0.02); // 두 짝 문 사이
  qF(dm - 0.07, dm - 0.045, fz0 + 14, fz0 + 32, '#a07848', 1, -0.01); qF(dm + 0.045, dm + 0.07, fz0 + 14, fz0 + 32, '#a07848', 1, -0.01); // 나무 손잡이
  // 지나온 세계의 작은 표 (문 유리 위쪽 · 세계를 건널 때마다 하나씩)
  L.stamps.forEach((col, k) => { const x = db - 0.08 - k * 0.07; qF(x - 0.05, x, fz1 - 12, fz1 - 7, col, 0.95, -0.01); qF(x - 0.05, x, fz1 - 8, fz1 - 7, '#ffffff', 0.4, -0.01); });
  // 유리 반사 · 틀
  for (const [a, bb] of [[fa + 0.04, mid - 0.04], [da, db]] as [number, number][]) { const t0 = a + (bb - a) * 0.15, t1 = a + (bb - a) * 0.32; poly([P(t0, j1 - 0.02, fz1 - 3), P(t1, j1 - 0.02, fz1 - 3), P(t1 - 0.12, j1 - 0.02, fz0 + 3), P(t0 - 0.12, j1 - 0.02, fz0 + 3)], '#ffffff', L.night ? 0.05 : 0.16); }
  qF(fa, fb, fz1 - 1, fz1 + 1, L.frame); qF(fa, fb, fz0, fz0 + 1.5, L.frame);
  for (const x of [fa, mid - 0.02, da - 0.02, db]) qF(x, x + 0.03, fz0, fz1, L.frame);
  qF(fb, fb + 0.03, fz0, fz1, L.frame);

  // ── 간판 띠: 글자 없이 그림만 (새 · 발자국 · 뼈 · 물고기) — 어느 나라 말로도 같은 가게
  const bz0 = G + 1, bz1 = G + BAND - 1;
  qF(i0 + 0.04, i1 - 0.04, bz0, bz1, L.band, 1, 0.03);
  poly([P(i1 - 0.04, j1 + 0.03, bz0), P(i1 - 0.04, j1, bz0), P(i1 - 0.04, j1, bz1), P(i1 - 0.04, j1 + 0.03, bz1)], mixc(L.band, '#000000', 0.3));
  qF(i0 + 0.04, i1 - 0.04, bz1 - 1, bz1, '#ffffff', 0.12, 0.03);
  qF(i0 + 0.09, i0 + 0.5, bz0 + 1, bz1 - 1, L.logoBg, 1, 0.035); // 로고 판
  { // 작은 새: 둥근 몸 · 볏 · 부리 · 꼬리 · 눈 (앵무새 옆모습)
    const [x, y] = P(i0 + 0.3, j1 + 0.04, (bz0 + bz1) / 2); const X = Math.round(x), Y = Math.round(y);
    g.fillStyle = L.logoFg; g.beginPath(); g.ellipse(X - 0.5, Y + 0.5, 3.2, 2.4, -0.2, 0, Math.PI * 2); g.fill();
    g.fillRect(X + 1, Y - 3, 3, 3); g.fillRect(X + 4, Y - 2, 2, 1); g.fillRect(X + 1, Y - 5, 1, 2); g.fillRect(X + 2, Y - 6, 1, 2); g.fillRect(X - 6, Y + 1, 3, 1); g.fillRect(X - 7, Y + 2, 2, 1);
    g.fillStyle = L.logoBg; g.fillRect(X + 2, Y - 2, 1, 1);
  }
  const ICON = (cx: number, kind: number) => { const [x, y] = P(cx, j1 + 0.04, (bz0 + bz1) / 2); const X = Math.round(x), Y = Math.round(y); g.fillStyle = L.logoBg;
    if (kind === 0) { g.fillRect(X - 1, Y - 1, 3, 3); g.fillRect(X - 3, Y - 3, 1, 2); g.fillRect(X - 1, Y - 4, 1, 2); g.fillRect(X + 1, Y - 4, 1, 2); g.fillRect(X + 3, Y - 3, 1, 2); } // 발자국
    else if (kind === 1) { g.fillRect(X - 3, Y, 7, 1); g.fillRect(X - 4, Y - 1, 2, 3); g.fillRect(X + 3, Y - 1, 2, 3); } // 뼈
    else { g.fillRect(X - 3, Y - 1, 5, 3); g.fillRect(X + 2, Y - 2, 1, 1); g.fillRect(X + 2, Y + 2, 1, 1); g.fillRect(X + 3, Y - 2, 1, 5); } }; // 물고기
  ICON(i0 + 0.78, 0); ICON(i0 + 1.08, 1); ICON(i0 + 1.38, 2); ICON(i0 + 1.68, 0);
  if (L.night || L.halo) qF(i0 + 0.09, i0 + 0.5, bz0 + 1, bz1 - 1, '#fff6d0', 0.18, 0.04); // 밤엔 간판 불

  // ── 2층 띠창 (블라인드 없이) — 유리 너머 천장 형광등 둘 · 기둥 하나
  const wa = i0 + 0.12, wb = i1 - 0.12, wz0 = Z2 + 4, wz1 = ZT - 5;
  qF(wa, wb, wz0, wz1, L.frameD, 1, -0.02);
  qF(wa + 0.02, wb - 0.02, wz0 + 1, wz1 - 1, vgrad('F', wa, wz0, wz1, [[0, L.glassTop], [0.55, L.glass], [1, mixc(L.glass, '#000000', 0.2)]]), 1, -0.05);
  if (L.seal2 !== 'shutter' && L.seal2 !== 'iron' && L.seal2 !== 'board' && L.seal2 !== 'paper' && L.seal2 !== 'crystal' && L.seal2 !== 'cloth' && L.seal2 !== 'mask') {
    for (const zz of [wz1 - 4, wz1 - 8]) line(P(wa + 0.1, j1 - 0.05, zz), P(wb - 0.1, j1 - 0.05, zz), L.night ? '#f4f8ff' : '#d8e4e8', 1, L.night ? 0.9 : 0.45);
    qF(i0 + 0.95, i0 + 1.05, wz0 + 1, wz1 - 1, '#6a7a7c', 0.5, -0.05);
    poly([P(wa + 0.15, j1 - 0.02, wz1 - 1), P(wa + 0.32, j1 - 0.02, wz1 - 1), P(wa + 0.2, j1 - 0.02, wz0 + 1), P(wa + 0.03, j1 - 0.02, wz0 + 1)], '#ffffff', L.night ? 0.04 : 0.14);
  }
  for (const x of [wa, i0 + 0.7, i0 + 1.3, wb - 0.025]) qF(x, x + 0.025, wz0, wz1, L.frame);
  qF(wa, wb, wz0, wz0 + 1.5, L.frame); qF(wa, wb, wz1 - 1, wz1, L.frame);
  qF(wa - 0.02, wb + 0.02, wz0 - 1.5, wz0, mixc(L.front, '#ffffff', 0.25), 1, 0.02); // 창턱

  // ── 옆면: 2층 오르는 유리문 (아이콘 없음) · 계량기 · 홈통 · 2층 작은 창 · 벽걸이 실외기
  const sa = j1 - 0.74, sb = j1 - 0.24;
  qS(sa - 0.04, sb + 0.04, 0, 47, mixc(L.front, '#000000', 0.12)); // 화강석 문틀
  qS(sa, sb, 1, 44, vgrad('S', sa, 0, 44, [[0, mixc(L.glass, '#dce8e8', 0.25)], [1, mixc(L.glass, '#000000', 0.45)]]), 1, -0.03);
  for (let k = 0; k < 6; k++) { const zz = 4 + k * 6, yy = sa + 0.04 + k * 0.05; line(P(i1 - 0.03, yy, zz), P(i1 - 0.03, yy + 0.2, zz), '#8a9698', 1, 0.6); } // 비친 계단
  qS(sa, sb, 43, 44.5, L.frame); qS(sa, sa + 0.025, 1, 44, L.frame); qS(sb - 0.025, sb, 1, 44, L.frame);
  qS(sa + 0.06, sa + 0.32, 22, 23.5, '#b8bcbe', 1, 0.01); // 가로 손잡이
  qS(sb + 0.08, sb + 0.2, 34, 39, '#2a4a8a', 1, 0.01); qS(sb + 0.1, sb + 0.18, 36, 37, '#e8ecf0', 0.9, 0.012); // 파란 번지 판 (글자 없이 흰 줄)
  qS(j0 + 0.2, j0 + 0.36, 24, 36, '#9aa0a2', 1, 0.03); qS(j0 + 0.4, j0 + 0.56, 26, 34, '#8a9092', 1, 0.03); qS(j0 + 0.22, j0 + 0.34, 30, 33, '#e8ece8', 0.7, 0.035); // 계량기 둘
  qS(j0 + 0.06, j0 + 0.1, 0, ZT, '#8a3a2a', 1, 0.04); qS(j0 + 0.06, j0 + 0.1, ZT - 2, ZT, '#6a2a1e', 1, 0.05); // 빗물 홈통
  qS(j0 + 0.5, j0 + 0.95, Z2 + 8, Z2 + 26, L.frameD, 1, -0.01); qS(j0 + 0.53, j0 + 0.92, Z2 + 9, Z2 + 25, vgrad('S', j0 + 0.5, Z2 + 8, Z2 + 26, [[0, L.glassTop], [1, L.glass]]), 1, -0.03);
  qS(j0 + 0.715, j0 + 0.735, Z2 + 9, Z2 + 25, L.frame, 1, -0.02);
  if (L.seal2 === 'none' || L.seal2 === 'frost' || L.seal2 === 'mirror' || L.seal2 === 'vine' || L.seal2 === 'gild' || L.seal2 === 'flour' || L.seal2 === 'mold') {
    box(i1 + 0.02, i1 + 0.2, j1 - 0.95, j1 - 0.55, Z2 + 2, Z2 + 13, L.ac, L.acD, L.acT); // 벽걸이 실외기
    { const [x, y] = P(i1 + 0.2, j1 - 0.75, Z2 + 7.5); g.strokeStyle = '#8a8a86'; g.lineWidth = 1; g.beginPath(); g.ellipse(x, y, 3, 4, 0.4, 0, Math.PI * 2); g.stroke(); }
    line(P(i1 + 0.01, j1 - 0.96, Z2 + 1), P(i1 + 0.2, j1 - 0.96, Z2 + 1), '#6a6a66', 1);
  }

  // ── 위 돌림띠 · 난간 · 옥상
  qF(i0 - 0.03, i1 + 0.03, ZT, ZR, L.cap, 1, 0.03); qS(j0 - 0.03, j1 + 0.03, ZT, ZR, L.capD, 1, 0.03);
  qF(i0 - 0.03, i1 + 0.03, ZT - 1, ZT, '#000000', 0.25, 0.03);
  poly([P(i0 - 0.03, j0 - 0.03, ZR), P(i1 + 0.03, j0 - 0.03, ZR), P(i1 + 0.03, j1 + 0.03, ZR), P(i0 - 0.03, j1 + 0.03, ZR)], mixc(L.cap, '#ffffff', 0.12));
  poly([P(i0 + 0.12, j0 + 0.12, ZR), P(i1 - 0.12, j0 + 0.12, ZR), P(i1 - 0.12, j1 - 0.12, ZR), P(i0 + 0.12, j1 - 0.12, ZR)], L.roof);
  // 계단실 (뒤쪽 · 앞면에 문) · 실외기 둘 · 환기통
  const pa0 = i0 + 0.16, pa1 = i0 + 1.02, pb0 = j0 + 0.16, pb1 = j0 + 1.0, pz1 = ZR + 18;
  box(pa0, pa1, pb0, pb1, ZR, pz1, L.pent, L.pentD, mixc(L.pent, '#ffffff', 0.1));
  poly([P(pa0 - 0.04, pb0 - 0.04, pz1), P(pa1 + 0.04, pb0 - 0.04, pz1), P(pa1 + 0.04, pb1 + 0.04, pz1), P(pa0 - 0.04, pb1 + 0.04, pz1)], mixc(L.cap, '#ffffff', 0.15));
  poly([P(pa0 - 0.04, pb1 + 0.04, pz1), P(pa1 + 0.04, pb1 + 0.04, pz1), P(pa1 + 0.04, pb1 + 0.04, pz1 - 2), P(pa0 - 0.04, pb1 + 0.04, pz1 - 2)], L.capD);
  poly([P(pa0 + 0.45, pb1, ZR), P(pa0 + 0.72, pb1, ZR), P(pa0 + 0.72, pb1, ZR + 14), P(pa0 + 0.45, pb1, ZR + 14)], '#8a8e92'); // 계단실 문
  poly([P(pa0 + 0.66, pb1 + 0.005, ZR + 6), P(pa0 + 0.69, pb1 + 0.005, ZR + 6), P(pa0 + 0.69, pb1 + 0.005, ZR + 8), P(pa0 + 0.66, pb1 + 0.005, ZR + 8)], '#d8dcdc');
  if (L.side === 'brick') for (let z = ZR + 2; z < pz1; z += 3) line(P(pa1, pb0, z), P(pa1, pb1, z), L.mortar, 0.6, 0.6);
  box(i0 + 1.2, i0 + 1.6, j0 + 0.35, j0 + 0.7, ZR, ZR + 9, L.ac, L.acD, L.acT); // 실외기
  { const [x, y] = P(i0 + 1.4, j0 + 0.7, ZR + 4.5); g.strokeStyle = '#8a8a86'; g.lineWidth = 1; g.beginPath(); g.ellipse(x, y, 4, 3, -0.45, 0, Math.PI * 2); g.stroke(); }
  box(i0 + 1.25, i0 + 1.55, j0 + 1.05, j0 + 1.35, ZR, ZR + 7, mixc(L.ac, '#000000', 0.04), mixc(L.acD, '#000000', 0.04), L.acT);
  for (let k = 0; k < 4; k++) line(P(i0 + 1.28 + k * 0.07, j0 + 1.35, ZR + 1), P(i0 + 1.28 + k * 0.07, j0 + 1.35, ZR + 6), '#7a7a76', 0.8, 0.8);
  box(i0 + 1.7, i0 + 1.78, j0 + 0.25, j0 + 0.33, ZR, ZR + 12, L.metal, mixc(L.metal, '#000000', 0.15), mixc(L.metal, '#ffffff', 0.15)); // 환기통
  box(i0 + 1.66, i0 + 1.82, j0 + 0.21, j0 + 0.37, ZR + 12, ZR + 14, mixc(L.metal, '#000000', 0.08), mixc(L.metal, '#000000', 0.22), mixc(L.metal, '#ffffff', 0.05));
  // 가는 안테나와 그 끝의 작은 새 — 어느 세계에서나 같은 자리 (이 가게의 표)
  { const [x, y] = P(pa0 + 0.3, pb0 + 0.3, pz1); const X = Math.round(x), Y = Math.round(y);
    g.fillStyle = mixc(L.metal, '#000000', 0.45); g.fillRect(X, Y - 16, 1, 16); g.fillRect(X - 3, Y - 11, 7, 1);
    const bx = X - 2, by = Y - 21; g.fillStyle = L.halo ? '#fff4c8' : '#2e2a26'; g.fillRect(bx + 1, by + 2, 4, 3); g.fillRect(bx + 2, by + 1, 2, 1); g.fillRect(bx + 5, by + 3, 2, 1); g.fillRect(bx, by + 4, 1, 2);
    if (L.halo) { g.strokeStyle = 'rgba(255,214,90,0.95)'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(X, by - 3, 6, 2, 0, 0, Math.PI * 2); g.stroke(); } }

  // ── 창 막기 (지옥의 열기 · 냉기 · 그 세계의 손질)
  seal(kit, L.seal1, fa, fb, fz0, fz1, true);
  seal(kit, L.seal2, wa, wb, wz0, wz1, false);
  if (dress) dress(kit);
  return { canvas: c, x: minX, y: minY };
}

interface Kit {
  g: CanvasRenderingContext2D; P: (x: number, y: number, z: number) => Pt; poly: (pts: Pt[], fill: string | CanvasGradient, alpha?: number) => void;
  line: (a: Pt, b: Pt, col: string, wd?: number, alpha?: number) => void;
  qF: (a: number, b: number, z0: number, z1: number, fill: string | CanvasGradient, alpha?: number, dd?: number) => void;
  qS: (a: number, b: number, z0: number, z1: number, fill: string | CanvasGradient, alpha?: number, dd?: number) => void;
  box: (a0: number, a1: number, b0: number, b1: number, z0: number, z1: number, front: string, side: string, top: string) => void;
  vgrad: (face: 'F' | 'S', a: number, z0: number, z1: number, stops: [number, string][]) => CanvasGradient;
  r: () => number; i0: number; i1: number; j0: number; j1: number; W: number; H: number; L: Look;
}

/** 창을 막는다: 1층 진열창은 문(오른쪽)을 남기고 진열창만 · 2층 띠창은 통째로 */
function seal(k: Kit, s: Seal, a: number, b: number, z0: number, z1: number, ground: boolean) {
  if (s === 'none') return;
  const { qF, line, P, r, j1, L } = k;
  const bb = ground ? k.i0 + 1.08 : b; // 1층은 진열창만 (문은 열려 있다 — 가게는 늘 연다)
  const dd = 0.015;
  if (s === 'shutter') { // 셔터: 가로 골 · 그을음
    qF(a, bb, z0, z1, mixc(L.ground, '#5a5a58', 0.4), 1, dd);
    for (let z = z0 + 2; z < z1; z += 2.5) line(P(a, j1 + dd, z), P(bb, j1 + dd, z), '#000000', 0.7, 0.35);
    qF(a, bb, z1 - 3, z1, '#2a2826', 1, dd + 0.01);
  } else if (s === 'iron') { // 리벳 박은 쇠판 (용광로의 열기)
    for (let x = a; x < bb - 0.01; x += (bb - a) / 3) { qF(x + 0.005, Math.min(bb, x + (bb - a) / 3) - 0.005, z0, z1, mixc(L.ground, '#3a3430', 0.5), 1, dd); for (const zz of [z0 + 2, z1 - 3]) for (const xx of [x + 0.04, x + (bb - a) / 3 - 0.05]) { const [px, py] = P(xx, j1 + dd, zz); k.g.fillStyle = '#9a8a7a'; k.g.fillRect(Math.round(px), Math.round(py), 1, 1); } }
    qF(a, bb, z0, z0 + (z1 - z0) * 0.25, '#ff6a1a', 0.18, dd + 0.005); // 아래로 번지는 열
  } else if (s === 'board') { // 판자를 엇대어 막음
    for (let z = z0; z < z1; z += 5) qF(a - 0.02, bb + 0.02, z, Math.min(z1, z + 4.2), mixc(L.ground, '#6a5038', 0.55 + r() * 0.15), 1, dd);
    for (const [x0, x1] of [[a, bb], [bb, a]] as [number, number][]) line(P(x0, j1 + dd + 0.01, z0 + 2), P(x1, j1 + dd + 0.01, z1 - 2), mixc(L.ground, '#3a2a1a', 0.5), 2.2);
  } else if (s === 'frost') { // 서리 · 성에 낀 단열판 (냉기)
    qF(a, bb, z0, z1, '#dfe8f0', 0.72, dd);
    for (let n = 0; n < 40; n++) { const x = a + r() * (bb - a), z = z0 + r() * (z1 - z0); line(P(x, j1 + dd, z), P(x + (r() - 0.5) * 0.12, j1 + dd, z + (r() - 0.5) * 6), '#ffffff', 0.8, 0.8); }
    for (let x = a + 0.05; x < bb; x += 0.09) { const [px, py] = P(x, j1 + 0.02, z1 + 1); k.g.fillStyle = 'rgba(230,244,255,0.9)'; k.g.fillRect(Math.round(px), Math.round(py), 1, 3 + Math.floor(r() * 5)); } // 고드름
  } else if (s === 'bars') { // 쇠창살 · 사슬
    for (let x = a + 0.06; x < bb; x += 0.11) qF(x, x + 0.025, z0, z1, '#2a2e32', 1, dd + 0.02);
    qF(a, bb, z0 + (z1 - z0) * 0.5, z0 + (z1 - z0) * 0.5 + 1.5, '#2a2e32', 1, dd + 0.02);
  } else if (s === 'paper') { // 이름 칸이 빈 벽보를 겹겹이 붙였다
    for (let n = 0; n < 9; n++) { const x = a + r() * (bb - a - 0.18), z = z0 + r() * (z1 - z0 - 9); qF(x, x + 0.18, z, z + 9, mixc('#e8dcc0', '#b8a880', r()), 1, dd + n * 0.001); qF(x + 0.03, x + 0.15, z + 6, z + 7, '#3a3028', 0.6, dd + n * 0.001 + 0.0005); qF(x + 0.03, x + 0.1, z + 3, z + 4, '#3a3028', 0.4, dd + n * 0.001 + 0.0005); }
  } else if (s === 'mirror') { // 거울판 — 하늘 대신 다른 나를 비춘다
    qF(a, bb, z0, z1, k.vgrad('F', a, z0, z1, [[0, '#e8f0fa'], [0.5, '#a8b4c4'], [1, '#6a7484']]), 0.92, dd);
    for (let n = 0; n < 3; n++) { const x = a + (bb - a) * (0.15 + n * 0.3); k.poly([P(x, j1 + dd, z1), P(x + 0.06, j1 + dd, z1), P(x - 0.06, j1 + dd, z0), P(x - 0.12, j1 + dd, z0)], '#ffffff', 0.35); }
  } else if (s === 'crystal') { // 심연의 냉기: 검보라 수정이 창을 메웠다 · 틈으로 별빛
    qF(a, bb, z0, z1, '#2a2040', 0.95, dd);
    for (let n = 0; n < 7; n++) { const x = a + r() * (bb - a), z = z0 + r() * (z1 - z0); k.poly([P(x, j1 + dd, z + 6), P(x + 0.06, j1 + dd, z), P(x, j1 + dd, z - 6), P(x - 0.06, j1 + dd, z)], '#6a4aa8', 0.85); }
    for (let n = 0; n < 10; n++) { const [px, py] = P(a + r() * (bb - a), j1 + dd, z0 + r() * (z1 - z0)); k.g.fillStyle = '#f4ecff'; k.g.fillRect(Math.round(px), Math.round(py), 1, 1); }
  } else if (s === 'cloth') { // 핏빛 천을 걸어 가렸다 (시장의 열기)
    qF(a, bb, z0, z1, '#8a1a1a', 0.92, dd);
    for (let x = a + 0.05; x < bb; x += 0.1) line(P(x, j1 + dd + 0.005, z1), P(x + 0.02, j1 + dd + 0.005, z0), '#5a0a0a', 0.8, 0.7);
  } else if (s === 'vine') { // 검은 덩굴이 창을 반쯤 덮었다
    for (let n = 0; n < 12; n++) { const x = a + r() * (bb - a); line(P(x, j1 + dd, z1 + 2), P(x + (r() - 0.5) * 0.2, j1 + dd, z0 + r() * 10), '#1e2a14', 1.6, 0.9); }
  } else if (s === 'gild') { // 벗겨진 금칠 틀
    qF(a - 0.02, bb + 0.02, z1, z1 + 2, '#c8a040', 1, dd); qF(a - 0.02, bb + 0.02, z0 - 2, z0, '#c8a040', 1, dd);
  } else if (s === 'flour') { // 밀가루 김이 서린 유리
    qF(a, bb, z0, z1, '#f4ece0', 0.45, dd);
  } else if (s === 'mask') { // 가면들이 창을 가렸다
    qF(a, bb, z0, z1, '#2a2624', 0.85, dd);
    for (let x = a + 0.12; x < bb - 0.06; x += 0.2) { const [px, py] = P(x, j1 + dd, (z0 + z1) / 2); const X = Math.round(px), Y = Math.round(py); k.g.fillStyle = '#ece8e0'; k.g.beginPath(); k.g.ellipse(X, Y, 4, 5, 0, 0, Math.PI * 2); k.g.fill(); k.g.fillStyle = '#1a1614'; k.g.fillRect(X - 2, Y - 1, 1, 2); k.g.fillRect(X + 1, Y - 1, 1, 2); k.g.fillRect(X - 1, Y + 2, 3, 1); }
  } else if (s === 'mold') { // 곰팡이가 핀 유리
    for (let n = 0; n < 30; n++) { const [px, py] = P(a + r() * (bb - a), j1 + dd, z0 + r() * (z1 - z0)); k.g.fillStyle = r() < 0.5 ? 'rgba(160,170,90,0.6)' : 'rgba(90,96,50,0.6)'; k.g.beginPath(); k.g.ellipse(px, py, 1.5 + r() * 2.5, 1 + r() * 2, 0, 0, Math.PI * 2); k.g.fill(); }
  }
}

/** 현실의 우주새: 동네 2층 꼬마 빌딩의 애완동물 가게 */
export function drawCosmicBird(b: Building, night: boolean): { canvas: HTMLCanvasElement; x: number; y: number } {
  return build(b, {
    front: '#cdc4b6', frontJ: '#a89e90', frontSpeck: '#7a7268', plinth: '#9a9288',
    side: 'brick', sideA: '#8e4c3a', sideB: '#7a3e30', mortar: '#b89a88',
    band: '#38393b', logoBg: '#efe4c8', logoFg: '#38393b', frame: '#8e9294', frameD: '#4a4e52',
    glass: night ? '#2e3e44' : '#4e6268', glassTop: night ? '#3e5058' : '#a8c0c8', lit: night ? 1 : 0.35,
    roof: '#8e8a84', cap: '#d6cec0', capD: '#b4aa9c', pent: '#d2cabc', pentD: '#8e4c3a',
    seal1: 'none', seal2: 'none', slab: 'none', ground: '#8a8680', groundD: '#6a6660', stamps: [], night,
    ac: '#dcdcd6', acD: '#c6c6c0', acT: '#ececE6'.toLowerCase(), metal: '#9a9ea2',
  }, b.i0 * 131 + b.j0 * 17 + 7);
}

/** 천국의 우주새: 같은 몸이 흰 대리석 · 금빛 줄눈으로 — 구름 위에 동네 보도블록 한 조각을 끌고 왔다 */
export function drawCosmicBirdHeaven(b: Building): { canvas: HTMLCanvasElement; x: number; y: number } {
  return build(b, {
    front: '#f4f0e6', frontJ: '#e2c878', frontSpeck: '#d8c8a0', plinth: '#e8dcc0',
    side: 'stone', sideA: '#e8e0d0', sideB: '#dcd2c0', mortar: '#e0c070',
    band: '#f8f2e2', logoBg: '#d8b04a', logoFg: '#fffaf0', frame: '#d8b860', frameD: '#b89a50',
    glass: '#e8f0f8', glassTop: '#ffffff', lit: 0.85,
    roof: '#e4ded2', cap: '#fbf6ea', capD: '#e0d6c2', pent: '#f6f0e4', pentD: '#e2d8c6',
    seal1: 'none', seal2: 'none', slab: 'cloud', ground: '#e8ecf4', groundD: '#c8ccd8', stamps: ['#c84a3a', '#3a6ac8'], night: false, halo: true,
    ac: '#f6f2ea', acD: '#e6dece', acT: '#fffcf4', metal: '#d8c890',
  }, b.i0 * 131 + b.j0 * 17 + 11);
}

/** 층마다 그 땅의 재료 · 날씨 (열기 · 냉기는 창을 막는다) — 땅 빛은 그 층 바위 빛 [밑 · 밝은 · 어두운] */
const HELL: Record<Theme, { pal: [string, string, string]; seal1: Seal; seal2: Seal; side: 'brick' | 'stone'; band: string; logo: string }> = {
  ash: { pal: ['#2e2a28', '#4a4440', '#161210'], seal1: 'shutter', seal2: 'shutter', side: 'brick', band: '#1e1c1a', logo: '#c87a3a' },
  swamp: { pal: ['#3a3e30', '#565c46', '#1e2018'], seal1: 'mold', seal2: 'board', side: 'brick', band: '#262a1e', logo: '#a8b46a' },
  market: { pal: ['#5a2a22', '#7e4234', '#2e1410'], seal1: 'cloth', seal2: 'cloth', side: 'brick', band: '#3a1410', logo: '#e8c070' },
  forge: { pal: ['#262222', '#3e3836', '#0e0c0c'], seal1: 'iron', seal2: 'iron', side: 'stone', band: '#1a1616', logo: '#ff9a3a' },
  mask: { pal: ['#8a8680', '#b8b2a8', '#3a3634'], seal1: 'none', seal2: 'mask', side: 'stone', band: '#3a3634', logo: '#ece8e0' },
  mirror: { pal: ['#6a7484', '#a8b4c4', '#2a2e38'], seal1: 'mirror', seal2: 'mirror', side: 'stone', band: '#2a2e38', logo: '#e8f0fa' },
  prison: { pal: ['#2e3234', '#4a5052', '#101214'], seal1: 'bars', seal2: 'frost', side: 'stone', band: '#1a1e20', logo: '#a8b4bc' },
  forest: { pal: ['#3a3a30', '#5a5a48', '#16160e'], seal1: 'vine', seal2: 'board', side: 'brick', band: '#1e1e16', logo: '#c8c0a0' },
  clock: { pal: ['#6a6660', '#9a948a', '#2a2824'], seal1: 'none', seal2: 'bars', side: 'stone', band: '#2a2824', logo: '#d8b048' },
  rot: { pal: ['#5a5446', '#7a7460', '#2a2820'], seal1: 'mold', seal2: 'mold', side: 'brick', band: '#2a2820', logo: '#d8d070' },
  archive: { pal: ['#4a4038', '#6a5e50', '#1e1a16'], seal1: 'paper', seal2: 'paper', side: 'brick', band: '#1e1a16', logo: '#e8dcc0' },
  palace: { pal: ['#6a6460', '#948c86', '#2a2624'], seal1: 'gild', seal2: 'cloth', side: 'stone', band: '#3a1830', logo: '#e8c050' },
  abyss: { pal: ['#1a1622', '#2e2838', '#06040a'], seal1: 'frost', seal2: 'crystal', side: 'stone', band: '#0e0a16', logo: '#b89af0' },
  bakery: { pal: ['#3a2e28', '#5a4a40', '#1a1412'], seal1: 'flour', seal2: 'shutter', side: 'brick', band: '#2a1e18', logo: '#f0c878' },
};
/** 지나온 세계의 표 (현실 · 천국 · 지나온 층) */
const STAMP = ['#c84a3a', '#e8d070', '#4a8ac8'];

/** 지옥의 우주새(유황새): 같은 몸이 그 층의 바위 · 날씨에 맞춰 — 열기에는 셔터 · 쇠판, 냉기에는 서리 · 수정으로 창을 막는다 */
export function drawHellCosmic(b: Building, floor: number): { canvas: HTMLCanvasElement; x: number; y: number } {
  const th = floorDef(floor).theme, T = HELL[th] ?? HELL.ash;
  const [base, lit, dark] = T.pal;
  const front = mixc(lit, '#8a8070', 0.25);
  return build(b, {
    front, frontJ: mixc(base, '#000000', 0.2), frontSpeck: dark, plinth: dark,
    side: T.side, sideA: T.side === 'brick' ? mixc(base, '#6a2a1e', 0.35) : mixc(base, lit, 0.4), sideB: mixc(base, '#000000', 0.25), mortar: mixc(lit, '#000000', 0.15),
    band: T.band, logoBg: T.logo, logoFg: T.band, frame: mixc(lit, '#000000', 0.35), frameD: dark,
    glass: mixc(dark, '#3a1a14', 0.4), glassTop: mixc(base, '#ff6a3a', 0.15), lit: 0.9,
    roof: mixc(base, '#000000', 0.15), cap: mixc(lit, '#ffffff', 0.08), capD: base, pent: mixc(lit, '#8a8070', 0.2), pentD: T.side === 'brick' ? mixc(base, '#6a2a1e', 0.35) : base,
    seal1: T.seal1, seal2: T.seal2, slab: 'hell', ground: lit, groundD: dark, stamps: STAMP.slice(0, 1 + (floor % 3)), night: true,
    ac: mixc(lit, '#c8c4bc', 0.45), acD: mixc(base, '#a8a49c', 0.35), acT: mixc(lit, '#d8d4cc', 0.5), metal: mixc(base, '#7a7e82', 0.4),
  }, b.i0 * 131 + b.j0 * 17 + floor * 977, (k) => dressHell(k, th));
}

/** 층의 손질: 그을음 · 진흙 · 등롱 · 열기 · 가면 · 사슬 · 덩굴 · 톱니 · 곰팡이 · 먹물 · 금칠 · 떠오른 돌 · 밀가루 */
function dressHell(k: Kit, th: Theme) {
  const { g, P, qF, qS, line, r, i0, i1, j0, j1 } = k;
  g.save(); g.globalCompositeOperation = 'source-atop';
  const soot = (z0: number, z1: number, alpha: number) => { for (let n = 0; n < 6; n++) { qF(i0, i1, z0 + n * ((z1 - z0) / 6), z0 + (n + 1) * ((z1 - z0) / 6), '#000000', alpha * (1 - n / 7)); qS(j0, j1, z0 + n * ((z1 - z0) / 6), z0 + (n + 1) * ((z1 - z0) / 6), '#000000', alpha * (1 - n / 7)); } };
  if (th === 'ash' || th === 'forge' || th === 'bakery') soot(ZT - 20, ZR + 30, th === 'forge' ? 0.18 : 0.12);
  if (th === 'swamp') { qF(i0, i1, 0, 14, '#2e3018', 0.6); qS(j0, j1, 0, 14, '#24260f', 0.6); qF(i0, i1, 13, 15, '#5a5430', 0.6); qS(j0, j1, 13, 15, '#4a4428', 0.6); }
  if (th === 'rot') for (let n = 0; n < 40; n++) { const [x, y] = r() < 0.5 ? P(i0 + r() * (i1 - i0), j1, r() * ZR) : P(i1, j0 + r() * (j1 - j0), r() * ZR); g.fillStyle = r() < 0.5 ? 'rgba(150,160,80,0.5)' : 'rgba(80,84,40,0.5)'; g.beginPath(); g.ellipse(x, y, 1 + r() * 3, 1 + r() * 2, 0, 0, Math.PI * 2); g.fill(); }
  if (th === 'archive') for (let n = 0; n < 12; n++) { const [x, y] = P(i0 + r() * (i1 - i0), j1, Z2 + r() * 30); g.fillStyle = 'rgba(16,12,10,0.55)'; g.fillRect(Math.round(x), Math.round(y), 1, 3 + Math.floor(r() * 8)); } // 흘러내린 먹물
  if (th === 'palace') { qF(i0, i1, G - 1, G + 1, '#c8a040', 0.8); qF(i0, i1, ZT - 1, ZT + 1, '#c8a040', 0.7); for (let n = 0; n < 20; n++) { const [x, y] = P(i0 + r() * (i1 - i0), j1, G + r() * 2); g.fillStyle = '#5a4a30'; g.fillRect(Math.round(x), Math.round(y), 2, 1); } }
  if (th === 'mirror') for (let n = 0; n < 6; n++) { const x = i0 + 0.2 + r() * 1.6; k.poly([P(x, j1, ZT), P(x + 0.04, j1, ZT), P(x - 0.1, j1, 4), P(x - 0.14, j1, 4)], '#ffffff', 0.12); }
  g.restore();
  // 그 바깥 (건물에 매단 것)
  if (th === 'market') for (const x of [i0 + 0.2, i0 + 1.0, i0 + 1.8]) { const [px, py] = P(x, j1 + 0.08, G + BAND + 2); g.strokeStyle = '#2a1410'; g.lineWidth = 1; g.beginPath(); g.moveTo(px, py - 6); g.lineTo(px, py); g.stroke(); g.fillStyle = '#c8261a'; g.beginPath(); g.ellipse(px, py + 4, 3.5, 4.5, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#ffb04a'; g.globalAlpha = 0.6; g.fillRect(Math.round(px) - 1, Math.round(py) + 2, 2, 4); g.globalAlpha = 1; } // 붉은 종이 등롱
  if (th === 'ash' || th === 'forge') for (let n = 0; n < 18; n++) { const [x, y] = P(i0 + r() * (i1 - i0) * 1.1 - 0.05, j1 + 0.15 + r() * 0.2, r() * 2); g.fillStyle = r() < 0.6 ? '#ff7a1a' : '#ffc24a'; g.globalAlpha = 0.85; g.fillRect(Math.round(x), Math.round(y), 1, 1); g.globalAlpha = 1; } // 발치의 불씨
  if (th === 'prison') { for (const x of [i0 + 0.08, i1 - 0.1]) { for (let z = G + 2; z > 8; z -= 4) { const [px, py] = P(x, j1 + 0.03, z); g.strokeStyle = '#4a5052'; g.lineWidth = 1; g.beginPath(); g.ellipse(px, py, 1.5, 2, 0, 0, Math.PI * 2); g.stroke(); } } qF(i0, i1, ZT, ZR, '#e8f0f4', 0.25, 0.04); } // 늘어진 사슬 · 돌림띠의 서리
  if (th === 'mask') for (const [x, z] of [[i0 + 0.08, 30], [i1 - 0.1, 36]] as [number, number][]) { const [px, py] = P(x, j1 + 0.03, z); g.fillStyle = '#ece8e0'; g.beginPath(); g.ellipse(px, py, 4, 5, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#1a1614'; g.fillRect(Math.round(px) - 2, Math.round(py) - 1, 1, 2); g.fillRect(Math.round(px) + 1, Math.round(py) - 1, 1, 2); g.fillStyle = '#c8261a'; g.fillRect(Math.round(px) - 1, Math.round(py) + 2, 3, 1); } // 벽에 건 가면
  if (th === 'forest') for (let n = 0; n < 14; n++) { const side = r() < 0.5, t = r(); const a = side ? P(i0 + t * (i1 - i0), j1 + 0.01, ZR) : P(i1 + 0.01, j0 + t * (j1 - j0), ZR); const b2: Pt = [a[0] + (r() - 0.5) * 6, a[1] + 14 + r() * 30]; line(a, b2, '#1a2210', 1.6, 0.9); } // 지붕에서 늘어진 덩굴
  if (th === 'clock') { const [px, py] = P(i0 + 1.0, j1 + 0.05, ZT - 13); g.fillStyle = '#e8e0c8'; g.beginPath(); g.ellipse(px, py, 7, 7.5, 0, 0, Math.PI * 2); g.fill(); g.strokeStyle = '#2a2824'; g.lineWidth = 1; g.stroke(); g.beginPath(); g.moveTo(px, py); g.lineTo(px, py - 5); g.moveTo(px, py); g.lineTo(px + 3, py + 1); g.stroke(); } // 멈춘 시계
  if (th === 'abyss') for (let n = 0; n < 5; n++) { const x = i0 - 0.3 + r() * 2.6, y = j0 + r() * 2.2, z = ZR + 8 + r() * 30; const [px, py] = P(x, y, z); g.fillStyle = '#2e2838'; g.beginPath(); g.moveTo(px - 4, py); g.lineTo(px + 4, py - 1); g.lineTo(px + 2, py + 4); g.lineTo(px - 3, py + 3); g.closePath(); g.fill(); g.fillStyle = '#d8c8ff'; g.fillRect(Math.round(px), Math.round(py) - 2, 1, 1); } // 떠오른 돌 · 별빛
  if (th === 'bakery') for (let n = 0; n < 3; n++) { const [px, py] = P(i0 + 1.4, j0 + 0.3, ZR + 16 + n * 7); g.fillStyle = 'rgba(240,234,224,0.35)'; g.beginPath(); g.ellipse(px + n * 3, py, 4 + n * 2, 3 + n, 0, 0, Math.PI * 2); g.fill(); } // 환기통의 빵 김
  void line;
}
