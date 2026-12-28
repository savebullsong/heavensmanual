// 197차 우주새 (Cosmic Bird) — 어느 동네에나 있을 법한 2층짜리 꼬마 빌딩의 애완동물 가게. 바닥 3×2칸 (앞면이 긴 직사각형)
//   앞면(간판 면 · +j): 화강석 판 마감 · 1층은 가운데 유리문과 양쪽의 넓은 통유리(물건 없이 유리만 — 반사 · 충돌 방지 띠 · 천장 불빛)
//                      그 위 상자 간판(글자만 — 보는 사람의 말로) · 2층 가로로 긴 띠창(블라인드 없이 천장 형광등만) · 위 돌림띠와 난간
//   옆면(+i): 붉은 벽돌 · 2층으로 오르는 유리문(계단이 비친다 — 들어가는 아이콘은 없다) · 계량기 · 빗물 홈통 · 2층 작은 창 · 벽걸이 실외기
//   옥상: 계단실(문 · 벽돌 옆면) · 실외기 · 물탱크 · 환기통 · 가는 안테나 끝의 작은 새 (어느 세계에서나 같은 자리)
// 이 가게는 여러 우주를 건너다닌다 — 천국 · 지옥에서는 같은 몸이 그 세계의 재료와 날씨에 맞춰 바뀌고,
//   밑에는 늘 처음 서 있던 동네의 보도블록 한 조각(점자 블록 노란 줄까지)을 끌고 다닌다. 문 유리에는 지나온 세계의 작은 표가 붙는다.
//   지옥은 깊을수록(험할수록) 금이 가고 부서졌다 — 창 모서리에서 번진 금 · 떨어져 나간 화강석 · 깨진 난간 · 무너진 모서리 · 발치의 잔해
// 문은 늘 가운데 칸(i0 + ⌊w/2⌋) — 바닥이 2×2로 남은 곳(넓힐 자리가 없던 지도)도 같은 그림이 오른쪽 칸 문으로 그려진다
import { TW, TH } from './gfx.ts';
import type { Building } from './zone.ts';
import { floorDef, type Theme } from './hell.ts';
import { captureText, textLayer, TEXT_K, type TextLayer } from './textlayer.ts';

export const COSMIC_TOP = 140; // 땅에서 옥상 계단실 · 안테나 새 끝까지 (px)
const G = 50, BAND = 16, U = 30, CAP = 5; // 1층 유리 · 간판 띠 · 2층 · 위 돌림띠 (사람 키 44px — 문은 그보다 조금 높게)
const Z2 = G + BAND, ZT = Z2 + U + 4, ZR = ZT + CAP; // 2층 시작 · 2층 끝(돌림띠 아래) · 난간 위 (= 105)

type Pt = [number, number];
type Out = { canvas: HTMLCanvasElement; x: number; y: number; txt: TextLayer | null };
type Seal = 'none' | 'shutter' | 'iron' | 'board' | 'frost' | 'bars' | 'paper' | 'mirror' | 'crystal' | 'cloth' | 'vine' | 'gild' | 'flour' | 'mask' | 'mold';
/** 유리가 그대로 보이는 막음 (덮개가 아닌 것) — 이 창에만 유리 금을 긋는다 */
const SEE: Seal[] = ['none', 'frost', 'mirror', 'vine', 'mold', 'flour', 'gild', 'bars'];
interface Look {
  front: string; frontJ: string; frontSpeck: string; plinth: string;
  side: 'brick' | 'stone'; sideA: string; sideB: string; mortar: string;
  band: string; signFg: string; signGlow: string | null; frame: string; frameD: string;
  glass: string; glassTop: string; lit: number; // 1층 안쪽 불빛 (0 ~ 1)
  roof: string; cap: string; capD: string; pent: string; pentD: string;
  seal1: Seal; seal2: Seal; slab: 'none' | 'walk' | 'cloud' | 'hell'; ground: string; groundD: string;
  stamps: string[]; // 문 유리의 지나온 세계 표 (색)
  ac: string; acD: string; acT: string; metal: string; tank: string; // 실외기 앞 · 옆 · 위 · 환기통 · 안테나 · 물탱크
  night: boolean; halo?: boolean;
  name: string; dmg: number; // 간판 글씨 · 부서진 정도 (0 = 멀쩡 ~ 1 = 가장 깊은 지옥)
}

function rng(seed: number) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const hx = (c: string) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
const mixc = (a: string, b: string, t: number) => { const x = hx(a), y = hx(b); return `#${x.map((v, k) => Math.round(v + (y[k] - v) * t).toString(16).padStart(2, '0')).join('')}`; };
const SEG = typeof Intl !== 'undefined' && 'Segmenter' in Intl ? new Intl.Segmenter() : null;
/** 글자 덩어리: 타이 글자의 윗 · 아랫 모음 · 성조 · 사라 암(ำ)은 앞 글자에, 앞 모음(เ แ โ ใ ไ)은 뒤 글자에 붙인다 (한 글자씩 끄고 기울일 때 떨어지지 않게) */
const glyphs = (s: string) => {
  const base = SEG ? Array.from(SEG.segment(s), (x) => x.segment) : Array.from(s);
  const out: string[] = [];
  let lead = '';
  for (const c of base) {
    const cp = c.codePointAt(0) ?? 0;
    if (cp >= 0x0e40 && cp <= 0x0e44) { lead += c; continue; }
    if (out.length && !lead && (cp === 0x0e31 || (cp >= 0x0e33 && cp <= 0x0e3a) || (cp >= 0x0e47 && cp <= 0x0e4e))) { out[out.length - 1] += c; continue; }
    out.push(lead + c); lead = '';
  }
  if (lead) out.push(lead);
  return out;
};
const SIGN_FONT = (fs: number) => `800 ${fs}px 'Noto Sans KR', 'Apple SD Gothic Neo', 'Malgun Gothic', 'Noto Sans Thai Looped', 'Noto Sans Thai', Thonburi, 'Helvetica Neue', Arial, sans-serif`;

interface Kit {
  g: CanvasRenderingContext2D; P: (x: number, y: number, z: number) => Pt; poly: (pts: Pt[], fill: string | CanvasGradient, alpha?: number) => void;
  line: (a: Pt, b: Pt, col: string, wd?: number, alpha?: number) => void;
  qF: (a: number, b: number, z0: number, z1: number, fill: string | CanvasGradient, alpha?: number, dd?: number) => void;
  qS: (a: number, b: number, z0: number, z1: number, fill: string | CanvasGradient, alpha?: number, dd?: number) => void;
  box: (a0: number, a1: number, b0: number, b1: number, z0: number, z1: number, front: string, side: string, top: string) => void;
  vgrad: (face: 'F' | 'S', a: number, z0: number, z1: number, stops: [number, string][]) => CanvasGradient;
  dot: (x: number, y: number, col: string, alpha?: number) => void;
  seg: (a: Pt, b: Pt, col: string, alpha?: number) => void;
  r: () => number; i0: number; i1: number; j0: number; j1: number; w: number; d: number; W: number; H: number; L: Look;
  /** 1층 유리 칸 [왼쪽 · 오른쪽 진열창, 문] · 2층 띠창 · 옆 계단문 · 옆 2층 창 · 간판 띠 */
  win: [number, number][]; door: [number, number]; fz0: number; fz1: number; wa: number; wb: number; wz0: number; wz1: number;
  sideDoor: [number, number]; sideWin: [number, number]; bz0: number; bz1: number;
}

/** 공통 몸: 현실 · 천국 · 지옥 모두 이 몸 — 재료(Look)와 세계의 손질(dress)만 다르다 */
function build(b: Building, L: Look, seed: number, dress?: (k: Kit) => void): Out {
  const { i0, j0, w, d } = b;
  const i1 = i0 + w, j1 = j0 + d;
  const MX = 24, MT = 20;
  const minX = (i0 - j1) * (TW / 2) - MX;
  const minY = (i0 + j0) * (TH / 2) - COSMIC_TOP - MT;
  const W = (w + d) * (TW / 2) + MX * 2, H = (w + d) * (TH / 2) + COSMIC_TOP + MT + 12;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d')!;
  const texts = captureText(g); // 간판 글씨는 3배 판으로 따로 (건물 그림은 1배)
  const r = rng(seed);
  const P = (x: number, y: number, z: number): Pt => [(x - y) * (TW / 2) - minX, (x + y) * (TH / 2) - z - minY];
  const poly = (pts: Pt[], fill: string | CanvasGradient, alpha = 1) => {
    g.globalAlpha = alpha; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) g.lineTo(p[0], p[1]); g.closePath(); g.fillStyle = fill; g.fill(); g.globalAlpha = 1;
  };
  const line = (a: Pt, bb: Pt, col: string, wd = 1, alpha = 1) => { g.globalAlpha = alpha; g.strokeStyle = col; g.lineWidth = wd; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(bb[0], bb[1]); g.stroke(); g.globalAlpha = 1; };
  const dot = (x: number, y: number, col: string, alpha = 1) => { g.globalAlpha = alpha; g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), 1, 1); g.globalAlpha = 1; };
  /** 도트 한 줄 (금 · 철근처럼 또렷해야 하는 선) */
  const seg = (a: Pt, bb: Pt, col: string, alpha = 1) => {
    let x0 = Math.round(a[0]), y0 = Math.round(a[1]); const x1 = Math.round(bb[0]), y1 = Math.round(bb[1]);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy;
    g.globalAlpha = alpha; g.fillStyle = col;
    for (let n = 0; n < 400; n++) { g.fillRect(x0, y0, 1, 1); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } }
    g.globalAlpha = 1;
  };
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
  // 1층 칸 나누기: 문은 가운데 칸 (buildingFront와 같은 칸) · 그 양쪽은 진열창 (자리가 0.3칸보다 좁으면 없다)
  const dk = Math.floor(w / 2);
  const fz0 = 3, fz1 = G - 1, fa = i0 + 0.08, fb = i1 - 0.08;
  const door: [number, number] = [i0 + dk + 0.12, i0 + dk + 0.88];
  const win = ([[fa, door[0] - 0.05], [door[1] + 0.05, fb]] as [number, number][]).filter(([a, bb]) => bb - a > 0.3);
  const wa = i0 + 0.12, wb = i1 - 0.12, wz0 = Z2 + 4, wz1 = ZT - 5;
  const bz0 = G + 1, bz1 = G + BAND - 1;
  const sideDoor: [number, number] = [j1 - 0.74, j1 - 0.24], sideWin: [number, number] = [j0 + 0.5, j0 + 0.95];
  const kit: Kit = { g, P, poly, line, qF, qS, box, vgrad, dot, seg, r, i0, i1, j0, j1, w, d, W, H, L, win, door, fz0, fz1, wa, wb, wz0, wz1, sideDoor, sideWin, bz0, bz1 };

  // ── 끌고 다니는 보도블록 한 조각 (현실에선 그냥 보도) · 그림자
  if (L.slab !== 'none') {
    const ex = 0.32, sz = L.slab === 'walk' ? 0 : 3;
    const s0: Pt[] = [P(i0 - ex, j1 + ex, 0), P(i1 + ex, j1 + ex, 0), P(i1 + ex, j0 - ex * 0.4, 0), P(i0 - ex, j0 - ex * 0.4, 0)];
    if (sz) { poly([P(i0 - ex, j1 + ex, 0), P(i1 + ex, j1 + ex, 0), P(i1 + ex, j1 + ex, -sz), P(i0 - ex, j1 + ex, -sz)], L.slab === 'cloud' ? '#c8ccd8' : L.groundD); poly([P(i1 + ex, j0 - ex * 0.4, 0), P(i1 + ex, j1 + ex, 0), P(i1 + ex, j1 + ex, -sz), P(i1 + ex, j0 - ex * 0.4, -sz)], L.slab === 'cloud' ? '#b4b8c8' : mixc(L.groundD, '#000000', 0.3)); }
    poly(s0, '#9a9690');
    const nx = Math.round((w + 2 * ex) * 4.2);
    for (let k = 0; k <= nx; k++) { const t = k / nx; line(P(i0 - ex + (w + 2 * ex) * t, j1 + ex, 0.1), P(i0 - ex + (w + 2 * ex) * t, j0 - ex * 0.4, 0.1), '#7e7a74', 0.6, 0.7); }
    for (let k = 0; k <= 8; k++) { const t = k / 8; line(P(i0 - ex, j0 - ex * 0.4 + (d + ex * 1.4) * t, 0.1), P(i1 + ex, j0 - ex * 0.4 + (d + ex * 1.4) * t, 0.1), '#7e7a74', 0.6, 0.7); }
    poly([P(i0 - ex, j1 + ex - 0.14, 0.2), P(i1 + ex, j1 + ex - 0.14, 0.2), P(i1 + ex, j1 + ex - 0.02, 0.2), P(i0 - ex, j1 + ex - 0.02, 0.2)], '#e0b640'); // 점자 블록 노란 줄
    if (L.slab !== 'walk') for (let k = 0; k < 9; k++) { const t = r(); const [x, y] = P(i0 - ex + (w + 2 * ex) * t, j1 + ex, 0); poly([[x - 2, y], [x + 2, y], [x, y + 3 + r() * 3]], L.slab === 'cloud' ? '#e8ecf4' : L.groundD); } // 깨진 가장자리
    if (L.slab === 'cloud') for (let k = 0; k < 11; k++) { const t = k / 10, [x, y] = P(i0 - ex + (w + 2 * ex) * t, j1 + ex, -2); g.fillStyle = 'rgba(255,255,255,0.92)'; g.beginPath(); g.ellipse(x, y + 2, 7 + r() * 4, 3.5, 0, 0, Math.PI * 2); g.fill(); }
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
    for (let k = 0; k < 70; k++) { const y = j0 + r() * (d - 0.2), z = r() * ZR; qS(y, y + 0.09, z, z + 2.4, r() < 0.5 ? L.sideB : mixc(L.sideA, '#ffffff', 0.12), 0.55); }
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
  for (let k = 0; k < 70 * w; k++) { const [x, y] = P(i0 + r() * w, j1, r() * ZR); g.fillStyle = L.frontSpeck; g.globalAlpha = 0.35; g.fillRect(Math.round(x), Math.round(y), 1, 1); g.globalAlpha = 1; }
  qF(i0, i1, 0, 3, L.plinth); qS(j0, j1, 0, 3, mixc(L.plinth, '#000000', 0.2));

  // ── 1층: 짙은 알루미늄 틀 속에 넓은 유리 (물건 없이 유리만 — 안쪽 불빛 · 하늘과 길 건너의 반사 · 충돌 방지 띠)
  qF(fa, fb, fz0, fz1, L.frameD, 1, -0.02);
  const inLit = L.lit;
  const pane = (a: number, bb: number, z0: number, z1: number) => {
    qF(a, bb, z0, z1, vgrad('F', a, z0, z1, [[0, mixc('#34302a', '#fff0cc', inLit * 0.72)], [0.7, mixc('#2a2620', '#f2d8a4', inLit * 0.55)], [1, mixc('#1e1a16', '#c8a476', inLit * 0.42)]]), 1, -0.06);
    // 천장 불빛 한 줄 (안쪽 깊이 — 매장 천장의 매입등)
    for (let x = a + 0.08; x < bb - 0.04; x += 0.16) { const [px, py] = P(x, j1 - 0.06, z1 - 4); g.fillStyle = L.night || inLit > 0.5 ? '#fff6dc' : '#b8b0a2'; g.globalAlpha = L.night || inLit > 0.5 ? 0.95 : 0.6; g.fillRect(Math.round(px) - 1, Math.round(py), 3, 1); g.globalAlpha = 1; }
    qF(a, bb, z0, z0 + 6, '#000000', 0.18, -0.061); // 바닥 쪽 그늘
    if (!L.night) {
      // 낮: 하늘이 비친다 (위) · 길 건너 건물 지붕선 (가운데) — 유리라서 안이 흐리다
      qF(a, bb, z0, z1, vgrad('F', a, z0, z1, [[0, L.glassTop], [0.45, mixc(L.glassTop, L.glass, 0.6)], [1, L.glass]]), 0.42, -0.03);
      const sky = Math.round(z1 - (z1 - z0) * 0.38);
      let x = a; while (x < bb - 0.01) { const x2 = Math.min(bb, x + 0.12 + r() * 0.22), top = sky - 2 + Math.floor(r() * 6); qF(x, x2, z0 + 4, top, mixc(L.glass, '#000000', 0.35), 0.22, -0.029); x = x2; }
    }
    // 비스듬한 반사 두 줄
    for (const [t0, t1] of [[0.14, 0.3], [0.38, 0.44]] as [number, number][]) { const s0 = a + (bb - a) * t0, s1 = a + (bb - a) * t1; poly([P(s0, j1 - 0.02, z1 - 2), P(s1, j1 - 0.02, z1 - 2), P(s1 - 0.14, j1 - 0.02, z0 + 2), P(s0 - 0.14, j1 - 0.02, z0 + 2)], '#ffffff', L.night ? 0.05 : 0.15); }
    // 충돌 방지 띠 (반투명 흰 필름 · 눈높이)
    qF(a, bb, 26, 28, '#ffffff', L.night ? 0.22 : 0.42, -0.02);
  };
  for (const [a, bb] of win) { pane(a, bb, fz0 + 1, fz1 - 1); qF(a, bb, 38, 39.5, L.frame, 1, -0.015); } // 진열창 · 위쪽 고정창을 나누는 가로 살
  // 유리문 (두 짝): 안쪽 · 반사 · 세로 막대 손잡이 · 지나온 세계의 표
  const [da, db] = door;
  pane(da, db, fz0 + 1, fz1 - 2);
  const dm = (da + db) / 2;
  qF(dm - 0.008, dm + 0.008, fz0 + 1, fz1 - 2, L.frame, 1, -0.02); // 두 짝 문 사이
  for (const x of [dm - 0.06, dm + 0.04]) { qF(x, x + 0.02, fz0 + 12, fz0 + 34, '#c8ccce', 1, 0.005); qF(x, x + 0.02, fz0 + 33, fz0 + 34, '#7a7e80', 1, 0.006); } // 스테인리스 막대 손잡이
  L.stamps.forEach((col, k) => { const x = db - 0.07 - k * 0.07; qF(x - 0.05, x, fz1 - 12, fz1 - 7, col, 0.95, -0.01); qF(x - 0.05, x, fz1 - 8, fz1 - 7, '#ffffff', 0.4, -0.01); });
  // 틀 (위 · 아래 걸레받이 · 세로 살)
  qF(fa, fb, fz1 - 1, fz1 + 1, L.frame); qF(fa, fb, fz0, fz0 + 2.5, mixc(L.frameD, L.frame, 0.4));
  for (const [a, bb] of win) { qF(a - 0.025, a, fz0, fz1, L.frame); qF(bb, bb + 0.025, fz0, fz1, L.frame); }
  qF(da - 0.03, da, fz0, fz1, L.frame); qF(db, db + 0.03, fz0, fz1, L.frame);
  qF(da - 0.03, db + 0.03, fz0, fz0 + 1, '#9a9a96', 1, 0.01); // 문턱

  // ── 간판: 앞면을 거의 채운 상자 간판 — 글자만 (보는 사람의 말로 · 동물 그림 없이)
  qF(i0 + 0.05, i1 - 0.05, bz0, bz1, L.band, 1, 0.04);
  poly([P(i1 - 0.05, j1 + 0.04, bz0), P(i1 - 0.05, j1, bz0), P(i1 - 0.05, j1, bz1), P(i1 - 0.05, j1 + 0.04, bz1)], mixc(L.band, '#000000', 0.35)); // 간판 두께
  qF(i0 + 0.05, i1 - 0.05, bz1 - 1, bz1, '#ffffff', 0.14, 0.04); qF(i0 + 0.05, i1 - 0.05, bz0, bz0 + 1, '#000000', 0.25, 0.04);
  if (L.night || L.halo) qF(i0 + 0.05, i1 - 0.05, bz0, bz1, '#fff6d0', L.halo ? 0.06 : 0.08, 0.041); // 속에 불 켠 판
  qF(i0 + 0.05, i1 - 0.05, bz0 - 2, bz0, '#000000', 0.18, 0.0); // 간판 밑 그늘
  const broken = L.dmg > 0.6; // 깊은 지옥: 간판 오른쪽 끝이 떨어져 나갔다 (글씨는 그 자리를 피한다)
  {
    const room = ((i1 - i0) - 0.1 - (broken ? 0.75 : 0.36)) * (TW / 2);
    const cx = (i0 + i1) / 2 - (broken ? 0.18 : 0);
    let fs = 13; g.font = SIGN_FONT(fs);
    while (fs > 7 && g.measureText(L.name).width > room) { fs -= 1; g.font = SIGN_FONT(fs); }
    const zb = (bz0 + bz1) / 2 - fs * 0.36;
    const [sx, sy] = P(cx, j1 + 0.045, zb);
    g.save(); g.translate(Math.round(sx), Math.round(sy)); g.transform(1, 0.5, 0, 1, 0, 0);
    g.textBaseline = 'alphabetic'; g.lineJoin = 'round';
    const gl = /[\u0600-\u06FF]/.test(L.name) ? [L.name] : glyphs(L.name), ws = // 230차: 아랍어는 글자를 떼면 모양이 깨지고 순서가 뒤집힌다 — 한 줄 그대로
      gl.map((s) => g.measureText(s).width), tw = ws.reduce((s, v) => s + v, 0);
    // 꺼진 글자 · 기운 글자 (지옥이 깊을수록)
    const dead = new Set<number>(), nDead = L.dmg > 0.25 ? Math.min(gl.length - 1, Math.round(L.dmg * gl.length * 0.5)) : 0;
    while (dead.size < nDead) dead.add(Math.floor(r() * gl.length));
    const tilt = L.dmg > 0.5 && gl.length > 1 ? Math.floor(r() * gl.length) : -1;
    let x = -tw / 2;
    gl.forEach((s, n) => {
      if (s.trim()) {
        g.save(); g.translate(x, 0);
        if (n === tilt) { g.translate(ws[n], -fs * 0.82); g.rotate(0.3); g.translate(-ws[n], fs * 0.82); } // 오른쪽 위 나사 하나에 매달렸다
        g.textAlign = 'left';
        g.shadowColor = 'rgba(0,0,0,0)';
        g.fillStyle = 'rgba(0,0,0,0.5)'; g.fillText(s, 1, 1); // 글자 두께 (채널 글자)
        if (dead.has(n)) { g.fillStyle = mixc(L.band, L.signFg, 0.55); g.fillText(s, 0, 0); } // 불이 나간 글자 (빛 없이 · 그래도 읽힌다 — 이름이 다른 말로 읽히지 않게)
        else { if (L.signGlow) { g.shadowColor = L.signGlow; g.shadowBlur = 4; } g.fillStyle = L.signFg; g.fillText(s, 0, 0); }
        g.restore();
      }
      x += ws[n];
    });
    g.restore();
  }

  // ── 2층 띠창 (블라인드 없이) — 유리 너머 천장 형광등 둘 · 기둥 하나
  qF(wa, wb, wz0, wz1, L.frameD, 1, -0.02);
  qF(wa + 0.02, wb - 0.02, wz0 + 1, wz1 - 1, vgrad('F', wa, wz0, wz1, [[0, L.glassTop], [0.55, L.glass], [1, mixc(L.glass, '#000000', 0.2)]]), 1, -0.05);
  const nM = Math.max(2, Math.round((wb - wa) / 0.62)); // 세로 살 칸 수
  if (!['shutter', 'iron', 'board', 'paper', 'crystal', 'cloth', 'mask'].includes(L.seal2)) {
    for (const zz of [wz1 - 4, wz1 - 8]) line(P(wa + 0.1, j1 - 0.05, zz), P(wb - 0.1, j1 - 0.05, zz), L.night ? '#f4f8ff' : '#d8e4e8', 1, L.night ? 0.9 : 0.45);
    qF((i0 + i1) / 2 - 0.05, (i0 + i1) / 2 + 0.05, wz0 + 1, wz1 - 1, '#6a7a7c', 0.5, -0.05);
    for (const t0 of [0.06, 0.55]) { const s0 = wa + (wb - wa) * t0; poly([P(s0 + 0.12, j1 - 0.02, wz1 - 1), P(s0 + 0.28, j1 - 0.02, wz1 - 1), P(s0 + 0.17, j1 - 0.02, wz0 + 1), P(s0 + 0.01, j1 - 0.02, wz0 + 1)], '#ffffff', L.night ? 0.04 : 0.14); }
  }
  for (let k = 0; k <= nM; k++) { const x = k === nM ? wb - 0.025 : wa + ((wb - wa) * k) / nM; qF(x, x + 0.025, wz0, wz1, L.frame); }
  qF(wa, wb, wz0, wz0 + 1.5, L.frame); qF(wa, wb, wz1 - 1, wz1, L.frame);
  qF(wa - 0.02, wb + 0.02, wz0 - 1.5, wz0, mixc(L.front, '#ffffff', 0.25), 1, 0.02); // 창턱

  // ── 옆면: 2층 오르는 유리문 (아이콘 없음) · 계량기 · 홈통 · 2층 작은 창 · 벽걸이 실외기
  const [sa, sb] = sideDoor;
  qS(sa - 0.04, sb + 0.04, 0, 47, mixc(L.front, '#000000', 0.12)); // 화강석 문틀
  qS(sa, sb, 1, 44, vgrad('S', sa, 0, 44, [[0, mixc(L.glass, '#dce8e8', 0.25)], [1, mixc(L.glass, '#000000', 0.45)]]), 1, -0.03);
  for (let k = 0; k < 6; k++) { const zz = 4 + k * 6, yy = sa + 0.04 + k * 0.05; line(P(i1 - 0.03, yy, zz), P(i1 - 0.03, yy + 0.2, zz), '#8a9698', 1, 0.6); } // 비친 계단
  qS(sa, sb, 43, 44.5, L.frame); qS(sa, sa + 0.025, 1, 44, L.frame); qS(sb - 0.025, sb, 1, 44, L.frame);
  qS(sa + 0.06, sa + 0.32, 22, 23.5, '#b8bcbe', 1, 0.01); // 가로 손잡이
  qS(sb + 0.08, sb + 0.2, 34, 39, '#2a4a8a', 1, 0.01); qS(sb + 0.1, sb + 0.18, 36, 37, '#e8ecf0', 0.9, 0.012); // 파란 번지 판 (글자 없이 흰 줄)
  qS(j0 + 0.2, j0 + 0.36, 24, 36, '#9aa0a2', 1, 0.03); qS(j0 + 0.4, j0 + 0.56, 26, 34, '#8a9092', 1, 0.03); qS(j0 + 0.22, j0 + 0.34, 30, 33, '#e8ece8', 0.7, 0.035); // 계량기 둘
  qS(j0 + 0.06, j0 + 0.1, 0, ZT, '#8a3a2a', 1, 0.04); qS(j0 + 0.06, j0 + 0.1, ZT - 2, ZT, '#6a2a1e', 1, 0.05); // 빗물 홈통
  const [swa, swb] = sideWin;
  qS(swa, swb, Z2 + 6, Z2 + 24, L.frameD, 1, -0.01); qS(swa + 0.03, swb - 0.03, Z2 + 7, Z2 + 23, vgrad('S', swa, Z2 + 6, Z2 + 24, [[0, L.glassTop], [1, L.glass]]), 1, -0.03);
  qS((swa + swb) / 2 - 0.01, (swa + swb) / 2 + 0.01, Z2 + 7, Z2 + 23, L.frame, 1, -0.02);
  if (['none', 'frost', 'mirror', 'vine', 'gild', 'flour', 'mold'].includes(L.seal2)) {
    box(i1 + 0.02, i1 + 0.2, j1 - 0.95, j1 - 0.55, Z2 + 2, Z2 + 13, L.ac, L.acD, L.acT); // 벽걸이 실외기
    { const [x, y] = P(i1 + 0.2, j1 - 0.75, Z2 + 7.5); g.strokeStyle = '#8a8a86'; g.lineWidth = 1; g.beginPath(); g.ellipse(x, y, 3, 4, 0.4, 0, Math.PI * 2); g.stroke(); }
    line(P(i1 + 0.01, j1 - 0.96, Z2 + 1), P(i1 + 0.2, j1 - 0.96, Z2 + 1), '#6a6a66', 1);
  }

  // ── 위 돌림띠 · 난간 · 옥상
  qF(i0 - 0.03, i1 + 0.03, ZT, ZR, L.cap, 1, 0.03); qS(j0 - 0.03, j1 + 0.03, ZT, ZR, L.capD, 1, 0.03);
  qF(i0 - 0.03, i1 + 0.03, ZT - 1, ZT, '#000000', 0.25, 0.03);
  poly([P(i0 - 0.03, j0 - 0.03, ZR), P(i1 + 0.03, j0 - 0.03, ZR), P(i1 + 0.03, j1 + 0.03, ZR), P(i0 - 0.03, j1 + 0.03, ZR)], mixc(L.cap, '#ffffff', 0.12));
  poly([P(i0 + 0.12, j0 + 0.12, ZR), P(i1 - 0.12, j0 + 0.12, ZR), P(i1 - 0.12, j1 - 0.12, ZR), P(i0 + 0.12, j1 - 0.12, ZR)], L.roof);
  for (let x = i0 + 0.6; x < i1 - 0.2; x += 0.6) line(P(x, j0 + 0.12, ZR + 0.1), P(x, j1 - 0.12, ZR + 0.1), mixc(L.roof, '#000000', 0.12), 0.6, 0.6); // 옥상 방수 이음
  // 계단실 (뒤 왼쪽 · 앞면에 문)
  const pa0 = i0 + 0.16, pa1 = i0 + 1.02, pb0 = j0 + 0.16, pb1 = j0 + 1.0, pz1 = ZR + 18;
  box(pa0, pa1, pb0, pb1, ZR, pz1, L.pent, L.pentD, mixc(L.pent, '#ffffff', 0.1));
  poly([P(pa0 - 0.04, pb0 - 0.04, pz1), P(pa1 + 0.04, pb0 - 0.04, pz1), P(pa1 + 0.04, pb1 + 0.04, pz1), P(pa0 - 0.04, pb1 + 0.04, pz1)], mixc(L.cap, '#ffffff', 0.15));
  poly([P(pa0 - 0.04, pb1 + 0.04, pz1), P(pa1 + 0.04, pb1 + 0.04, pz1), P(pa1 + 0.04, pb1 + 0.04, pz1 - 2), P(pa0 - 0.04, pb1 + 0.04, pz1 - 2)], L.capD);
  poly([P(pa0 + 0.45, pb1, ZR), P(pa0 + 0.72, pb1, ZR), P(pa0 + 0.72, pb1, ZR + 14), P(pa0 + 0.45, pb1, ZR + 14)], '#8a8e92'); // 계단실 문
  poly([P(pa0 + 0.66, pb1 + 0.005, ZR + 6), P(pa0 + 0.69, pb1 + 0.005, ZR + 6), P(pa0 + 0.69, pb1 + 0.005, ZR + 8), P(pa0 + 0.66, pb1 + 0.005, ZR + 8)], '#d8dcdc');
  if (L.side === 'brick') for (let z = ZR + 2; z < pz1; z += 3) line(P(pa1, pb0, z), P(pa1, pb1, z), L.mortar, 0.6, 0.6);
  // 실외기 둘 · 환기통 · (넓으면) 물탱크 — 오른쪽 끝에 맞춘다
  const ax = w >= 3 ? i1 - 1.62 : i0 + 1.2;
  box(ax, ax + 0.4, j0 + 0.35, j0 + 0.7, ZR, ZR + 9, L.ac, L.acD, L.acT);
  { const [x, y] = P(ax + 0.2, j0 + 0.7, ZR + 4.5); g.strokeStyle = '#8a8a86'; g.lineWidth = 1; g.beginPath(); g.ellipse(x, y, 4, 3, -0.45, 0, Math.PI * 2); g.stroke(); }
  box(ax + 0.05, ax + 0.35, j0 + 1.05, j0 + 1.35, ZR, ZR + 7, mixc(L.ac, '#000000', 0.04), mixc(L.acD, '#000000', 0.04), L.acT);
  for (let k = 0; k < 4; k++) line(P(ax + 0.08 + k * 0.07, j0 + 1.35, ZR + 1), P(ax + 0.08 + k * 0.07, j0 + 1.35, ZR + 6), '#7a7a76', 0.8, 0.8);
  const vx = w >= 3 ? i1 - 0.42 : i0 + 1.7;
  box(vx, vx + 0.08, j0 + 0.25, j0 + 0.33, ZR, ZR + 12, L.metal, mixc(L.metal, '#000000', 0.15), mixc(L.metal, '#ffffff', 0.15)); // 환기통
  box(vx - 0.04, vx + 0.12, j0 + 0.21, j0 + 0.37, ZR + 12, ZR + 14, mixc(L.metal, '#000000', 0.08), mixc(L.metal, '#000000', 0.22), mixc(L.metal, '#ffffff', 0.05));
  if (w >= 3) { // 동네 옥상의 물탱크 (둥근 통 · 띠 둘)
    const [tx, ty] = P(i1 - 0.62, j0 + 0.95, ZR); const X = Math.round(tx), Y = Math.round(ty), R = 8, Ht = 13;
    g.fillStyle = mixc(L.tank, '#000000', 0.25); g.fillRect(X - R, Y - Ht, R * 2, Ht);
    g.fillStyle = L.tank; g.fillRect(X - R, Y - Ht, R, Ht);
    g.fillStyle = mixc(L.tank, '#000000', 0.25); g.beginPath(); g.ellipse(X, Y, R, R / 2, 0, 0, Math.PI); g.fill();
    g.fillStyle = mixc(L.tank, '#ffffff', 0.2); g.beginPath(); g.ellipse(X, Y - Ht, R, R / 2, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = mixc(L.tank, '#000000', 0.35); g.beginPath(); g.ellipse(X, Y - Ht, 3, 1.5, 0, 0, Math.PI * 2); g.fill();
    for (const yy of [Y - 4, Y - 9]) { g.fillStyle = mixc(L.tank, '#000000', 0.4); g.globalAlpha = 0.7; g.fillRect(X - R, yy, R * 2, 1); g.globalAlpha = 1; }
  }
  // 가는 안테나와 그 끝의 작은 새 — 어느 세계에서나 같은 자리 (이 가게의 표)
  { const [x, y] = P(pa0 + 0.3, pb0 + 0.3, pz1); const X = Math.round(x), Y = Math.round(y);
    g.fillStyle = mixc(L.metal, '#000000', 0.45); g.fillRect(X, Y - 16, 1, 16); g.fillRect(X - 3, Y - 11, 7, 1);
    const bx = X - 2, by = Y - 21; g.fillStyle = L.halo ? '#fff4c8' : '#2e2a26'; g.fillRect(bx + 1, by + 2, 4, 3); g.fillRect(bx + 2, by + 1, 2, 1); g.fillRect(bx + 5, by + 3, 2, 1); g.fillRect(bx, by + 4, 1, 2);
    if (L.halo) { g.strokeStyle = 'rgba(255,214,90,0.95)'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(X, by - 3, 6, 2, 0, 0, Math.PI * 2); g.stroke(); } }

  // ── 창 막기 (지옥의 열기 · 냉기 · 그 세계의 손질) → 부서짐 (깊은 지옥)
  for (const [a, bb] of win) seal(kit, L.seal1, a, bb, fz0, fz1);
  seal(kit, L.seal2, wa, wb, wz0, wz1);
  if (dress) dress(kit);
  if (L.dmg > 0) ruin(kit, L.dmg);
  return { canvas: c, x: minX, y: minY, txt: textLayer(texts, TEXT_K, 32) };
}

/** 창을 막는다: 1층은 진열창만 (가운데 유리문은 열려 있다 — 가게는 늘 연다) · 2층 띠창은 통째로 */
function seal(k: Kit, s: Seal, a: number, bb: number, z0: number, z1: number) {
  if (s === 'none') return;
  const { qF, line, P, r, j1, L } = k;
  const dd = 0.015;
  if (s === 'shutter') { // 셔터: 가로 골 · 그을음
    qF(a, bb, z0, z1, mixc(L.ground, '#5a5a58', 0.4), 1, dd);
    for (let z = z0 + 2; z < z1; z += 2.5) line(P(a, j1 + dd, z), P(bb, j1 + dd, z), '#000000', 0.7, 0.35);
    qF(a, bb, z1 - 3, z1, '#2a2826', 1, dd + 0.01);
  } else if (s === 'iron') { // 리벳 박은 쇠판 (용광로의 열기)
    const n = Math.max(2, Math.round((bb - a) / 0.3)), st = (bb - a) / n;
    for (let m = 0; m < n; m++) { const x = a + m * st; qF(x + 0.005, x + st - 0.005, z0, z1, mixc(L.ground, '#3a3430', 0.5), 1, dd); for (const zz of [z0 + 2, z1 - 3]) for (const xx of [x + 0.04, x + st - 0.05]) { const [px, py] = P(xx, j1 + dd, zz); k.g.fillStyle = '#9a8a7a'; k.g.fillRect(Math.round(px), Math.round(py), 1, 1); } }
    qF(a, bb, z0, z0 + (z1 - z0) * 0.25, '#ff6a1a', 0.18, dd + 0.005); // 아래로 번지는 열
  } else if (s === 'board') { // 판자를 엇대어 막음
    for (let z = z0; z < z1; z += 5) qF(a - 0.02, bb + 0.02, z, Math.min(z1, z + 4.2), mixc(L.ground, '#6a5038', 0.55 + r() * 0.15), 1, dd);
    for (const [x0, x1] of [[a, bb], [bb, a]] as [number, number][]) line(P(x0, j1 + dd + 0.01, z0 + 2), P(x1, j1 + dd + 0.01, z1 - 2), mixc(L.ground, '#3a2a1a', 0.5), 2.2);
  } else if (s === 'frost') { // 서리 · 성에 낀 단열판 (냉기)
    qF(a, bb, z0, z1, '#dfe8f0', 0.72, dd);
    for (let n = 0; n < 50 * (bb - a); n++) { const x = a + r() * (bb - a), z = z0 + r() * (z1 - z0); line(P(x, j1 + dd, z), P(x + (r() - 0.5) * 0.12, j1 + dd, z + (r() - 0.5) * 6), '#ffffff', 0.8, 0.8); }
    for (let x = a + 0.05; x < bb; x += 0.09) { const [px, py] = P(x, j1 + 0.02, z1 + 1); k.g.fillStyle = 'rgba(230,244,255,0.9)'; k.g.fillRect(Math.round(px), Math.round(py), 1, 3 + Math.floor(r() * 5)); } // 고드름
  } else if (s === 'bars') { // 쇠창살 · 사슬
    for (let x = a + 0.06; x < bb; x += 0.11) qF(x, x + 0.025, z0, z1, '#2a2e32', 1, dd + 0.02);
    qF(a, bb, z0 + (z1 - z0) * 0.5, z0 + (z1 - z0) * 0.5 + 1.5, '#2a2e32', 1, dd + 0.02);
  } else if (s === 'paper') { // 이름 칸이 빈 벽보를 겹겹이 붙였다
    for (let n = 0; n < 10 * (bb - a); n++) { const x = a + r() * Math.max(0.01, bb - a - 0.18), z = z0 + r() * (z1 - z0 - 9); qF(x, x + 0.18, z, z + 9, mixc('#e8dcc0', '#b8a880', r()), 1, dd + n * 0.001); qF(x + 0.03, x + 0.15, z + 6, z + 7, '#3a3028', 0.6, dd + n * 0.001 + 0.0005); qF(x + 0.03, x + 0.1, z + 3, z + 4, '#3a3028', 0.4, dd + n * 0.001 + 0.0005); }
  } else if (s === 'mirror') { // 거울판 — 하늘 대신 다른 나를 비춘다
    qF(a, bb, z0, z1, k.vgrad('F', a, z0, z1, [[0, '#e8f0fa'], [0.5, '#a8b4c4'], [1, '#6a7484']]), 0.92, dd);
    for (let n = 0; n < 3; n++) { const x = a + (bb - a) * (0.15 + n * 0.3); k.poly([P(x, j1 + dd, z1), P(x + 0.06, j1 + dd, z1), P(x - 0.06, j1 + dd, z0), P(x - 0.12, j1 + dd, z0)], '#ffffff', 0.35); }
  } else if (s === 'crystal') { // 심연의 냉기: 검보라 수정이 창을 메웠다 · 틈으로 별빛
    qF(a, bb, z0, z1, '#2a2040', 0.95, dd);
    for (let n = 0; n < 8 * (bb - a); n++) { const x = a + r() * (bb - a), z = z0 + r() * (z1 - z0); k.poly([P(x, j1 + dd, z + 6), P(x + 0.06, j1 + dd, z), P(x, j1 + dd, z - 6), P(x - 0.06, j1 + dd, z)], '#6a4aa8', 0.85); }
    for (let n = 0; n < 12 * (bb - a); n++) { const [px, py] = P(a + r() * (bb - a), j1 + dd, z0 + r() * (z1 - z0)); k.g.fillStyle = '#f4ecff'; k.g.fillRect(Math.round(px), Math.round(py), 1, 1); }
  } else if (s === 'cloth') { // 핏빛 천을 걸어 가렸다 (시장의 열기)
    qF(a, bb, z0, z1, '#8a1a1a', 0.92, dd);
    for (let x = a + 0.05; x < bb; x += 0.1) line(P(x, j1 + dd + 0.005, z1), P(x + 0.02, j1 + dd + 0.005, z0), '#5a0a0a', 0.8, 0.7);
  } else if (s === 'vine') { // 검은 덩굴이 창을 반쯤 덮었다
    for (let n = 0; n < 14 * (bb - a); n++) { const x = a + r() * (bb - a); line(P(x, j1 + dd, z1 + 2), P(x + (r() - 0.5) * 0.2, j1 + dd, z0 + r() * 10), '#1e2a14', 1.6, 0.9); }
  } else if (s === 'gild') { // 벗겨진 금칠 틀
    qF(a - 0.02, bb + 0.02, z1, z1 + 2, '#c8a040', 1, dd); qF(a - 0.02, bb + 0.02, z0 - 2, z0, '#c8a040', 1, dd);
  } else if (s === 'flour') { // 밀가루 김이 서린 유리
    qF(a, bb, z0, z1, '#f4ece0', 0.45, dd);
  } else if (s === 'mask') { // 가면들이 창을 가렸다
    qF(a, bb, z0, z1, '#2a2624', 0.85, dd);
    for (let x = a + 0.14; x < bb - 0.08; x += 0.3 + r() * 0.12) { if (r() < 0.2) continue; const [px, py] = P(x, j1 + dd, (z0 + z1) / 2 + (r() - 0.5) * 6); const X = Math.round(px), Y = Math.round(py); k.g.fillStyle = '#ece8e0'; k.g.beginPath(); k.g.ellipse(X, Y, 4, 5, 0, 0, Math.PI * 2); k.g.fill(); k.g.fillStyle = '#1a1614'; k.g.fillRect(X - 2, Y - 1, 1, 2); k.g.fillRect(X + 1, Y - 1, 1, 2); k.g.fillRect(X - 1, Y + 2, 3, 1); }
  } else if (s === 'mold') { // 곰팡이가 핀 유리
    for (let n = 0; n < 40 * (bb - a); n++) { const [px, py] = P(a + r() * (bb - a), j1 + dd, z0 + r() * (z1 - z0)); k.g.fillStyle = r() < 0.5 ? 'rgba(160,170,90,0.6)' : 'rgba(90,96,50,0.6)'; k.g.beginPath(); k.g.ellipse(px, py, 1.5 + r() * 2.5, 1 + r() * 2, 0, 0, Math.PI * 2); k.g.fill(); }
  }
}

/**
 * 부서짐 (지옥이 깊을수록): 창 모서리에서 번진 금 · 옆 벽돌의 계단 금 · 떨어져 나간 화강석(속 벽돌) · 깨진 난간 · 유리 금 · 깨진 간판 끝
 *   0.6~ 간판 오른쪽 끝이 떨어졌다 · 0.7~ 앞 왼쪽 위 모서리가 무너졌다(철근) · 0.85~ 옆 2층 벽에 구멍 · 발치엔 늘 잔해
 */
function ruin(k: Kit, dmg: number) {
  const { g, P, poly, qF, qS, seg, dot, r, i0, i1, j0, j1, L, win, door, fz1, wa, wb, wz0, wz1, sideWin, sideDoor, bz0, bz1 } = k;
  const DARK = '#0c0806', LIT = mixc(L.front, '#ffffff', 0.35), CORE = mixc(L.front, '#000000', 0.5), BRICK = mixc(L.sideA, '#000000', 0.15);
  const F = (x: number, z: number) => P(x, j1 + 0.003, z), S = (y: number, z: number) => P(i1 + 0.003, y, z);
  /** 금 한 줄: 면 위 (u: 칸 · z: px) — 방향으로 걸으며 흔들린다 · 가끔 갈래 */
  /** 금이 들어가지 않는 자리: 유리(진열창 · 문 · 2층 창 · 옆 계단문 · 옆 창) · 간판 — 벽의 금은 거기서 멈춘다 */
  const open = (face: 'F' | 'S', u: number, z: number) => face === 'F'
    ? (z < fz1 + 0.5 && (win.some(([a, bb]) => u > a - 0.03 && u < bb + 0.03) || (u > door[0] - 0.03 && u < door[1] + 0.03))) || (z > bz0 - 1.5 && z < bz1 + 1.5) || (u > wa - 0.02 && u < wb + 0.02 && z > wz0 - 1.5 && z < wz1 + 0.5)
    : (u > sideDoor[0] - 0.05 && u < sideDoor[1] + 0.05 && z < 47.5) || (u > sideWin[0] - 0.01 && u < sideWin[1] + 0.01 && z > Z2 + 5 && z < Z2 + 25);
  const crack = (face: 'F' | 'S', u: number, z: number, du: number, dz: number, steps: number, depth = 0) => {
    const lo = face === 'F' ? i0 + 0.02 : j0 + 0.02, hi = face === 'F' ? i1 - 0.02 : j1 - 0.16, at = face === 'F' ? F : S;
    let pu = u, pz = z;
    for (let s = 0; s < steps; s++) {
      const nu = Math.max(lo, Math.min(hi, pu + du * (0.6 + r() * 0.8) + (r() - 0.5) * 0.04)), nz = Math.max(4, Math.min(ZR - 1, pz + dz * (0.6 + r() * 0.8) + (r() - 0.5) * 2.2));
      if (open(face, nu, nz)) break;
      const a = at(pu, pz), b = at(nu, nz);
      seg([a[0], a[1] + 1], [b[0], b[1] + 1], LIT, 0.3); // 깨진 가장자리에 걸린 빛
      seg(a, b, DARK, 0.85);
      if (depth < 2 && r() < 0.16 + dmg * 0.14) crack(face, nu, nz, du * (r() < 0.5 ? 1.4 : -0.4), dz * (0.5 + r()), Math.max(2, Math.floor(steps * 0.45)), depth + 1);
      pu = nu; pz = nz;
    }
  };
  // ① 창 · 문 모서리에서 비스듬히 번지는 금 (실제 건물이 가장 먼저 갈라지는 자리)
  const corners: [number, number, number, number][] = [];
  for (const [a, bb] of win) corners.push([a, fz1 + 1, -0.07, 3], [bb, fz1 + 1, 0.07, 3]);
  corners.push([door[0], fz1 + 1, -0.06, 3], [wa, wz0, -0.06, -3], [wb, wz0, 0.06, -3], [wa, wz1, -0.07, 3], [wb, wz1, 0.07, 3]);
  const nC = Math.round(1 + dmg * 7);
  for (let n = 0; n < nC; n++) { const [u, z, du, dz] = corners[Math.floor(r() * corners.length)]; crack('F', u, z, du, dz, 4 + Math.floor(r() * 4 + dmg * 4)); }
  for (let n = 0; n < Math.round(dmg * 3); n++) crack('F', i0 + 0.2 + r() * (i1 - i0 - 0.4), ZT - 1, (r() - 0.5) * 0.12, -3, 3 + Math.floor(r() * 3)); // 돌림띠 밑에서 내려온 금 (내려앉음 · 2층 창에서 멈춘다)
  for (let n = 0; n < Math.round(dmg * 2); n++) crack('S', j0 + 0.2 + r() * (j1 - j0 - 0.5), 4, (r() - 0.5) * 0.1, 3.5, 5 + Math.floor(r() * 6)); // 옆 벽 아래에서 올라온 금
  // ② 옆 벽돌: 줄눈을 따라 계단처럼 (벽돌 벽이 갈라지는 모양)
  for (let n = 0; n < Math.round(dmg * 3 + 0.4); n++) {
    let y = j0 + 0.2 + r() * (j1 - j0 - 0.6), z = 20 + r() * (ZT - 30); const dir = r() < 0.5 ? 1 : -1;
    for (let s = 0; s < 6 + Math.floor(dmg * 6); s++) { const a = S(y, z); y += 0.09 * dir; const b = S(y, z); seg(a, b, DARK, 0.8); const c2 = S(y, z - 3); seg(b, c2, DARK, 0.8); z -= 3; if (y < j0 + 0.1 || y > j1 - 0.2 || z < 6) break; }
  }
  // ③ 떨어져 나간 화강석 (속 벽돌이 드러났다)
  for (let n = 0; n < Math.round(dmg * 4); n++) {
    const u = i0 + 0.1 + r() * (i1 - i0 - 0.4), z = 8 + r() * (ZT - 20), du = 0.14 + r() * 0.16, dz = 6 + r() * 7;
    const pts: Pt[] = []; for (let m = 0; m < 9; m++) { const t = (m / 9) * Math.PI * 2, rr = 0.75 + r() * 0.35; pts.push(F(u + du / 2 + Math.cos(t) * (du / 2) * rr, z + dz / 2 + Math.sin(t) * (dz / 2) * rr)); }
    if (win.some(([a, bb]) => u + du > a && u < bb && z < fz1 + 2) || (u + du > door[0] && u < door[1] && z < fz1 + 2) || (z + dz > bz0 - 1 && z < bz1 + 1) || (u + du > wa && u < wb && z + dz > wz0 - 1 && z < wz1 + 1)) continue; // 유리 · 간판 위는 피한다
    poly(pts, BRICK);
    g.save(); g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) g.lineTo(p[0], p[1]); g.closePath(); g.clip();
    for (let zz = z; zz < z + dz; zz += 3) seg(F(u - 0.05, zz), F(u + du + 0.05, zz), mixc(L.mortar, '#000000', 0.2), 0.7);
    g.restore();
    for (let m = 0; m < pts.length; m++) { const a = pts[m], b = pts[(m + 1) % pts.length]; seg(a, b, m < pts.length / 2 ? CORE : LIT, 0.7); }
  }
  // ④ 유리 금 (덮지 않은 창만): 맞은 자리에서 퍼진 거미줄 · 깊으면 조각이 빠진 구멍
  const glassHit = (face: 'F' | 'S', a: number, bb: number, z0: number, z1: number) => {
    const at = face === 'F' ? (u: number, z: number) => P(u, j1 - 0.02, z) : (u: number, z: number) => P(i1 - 0.02, u, z);
    const u = a + (bb - a) * (0.25 + r() * 0.5), z = z0 + (z1 - z0) * (0.3 + r() * 0.45), c0 = at(u, z);
    if (dmg > 0.55) { const hole: Pt[] = []; for (let m = 0; m < 6; m++) { const t = (m / 6) * Math.PI * 2; hole.push(at(u + Math.cos(t) * 0.06 * (0.6 + r() * 0.6), z + Math.sin(t) * 4 * (0.6 + r() * 0.6))); } poly(hole, DARK, 0.9); for (let m = 0; m < hole.length; m++) seg(hole[m], hole[(m + 1) % hole.length], '#e8f0f4', 0.55); }
    const nR = 6 + Math.floor(r() * 3);
    for (let m = 0; m < nR; m++) { const t = (m / nR) * Math.PI * 2 + r() * 0.4, L1 = 0.1 + r() * 0.16; const e = at(Math.max(a, Math.min(bb, u + Math.cos(t) * L1)), Math.max(z0, Math.min(z1, z + Math.sin(t) * L1 * 34))); seg(c0, e, '#eef4f8', 0.6); }
    for (const rr of [0.045, 0.09]) { let prev: Pt | null = null; for (let m = 0; m <= 8; m++) { const t = (m / 8) * Math.PI * 2; const q = at(u + Math.cos(t) * rr, z + Math.sin(t) * rr * 30); if (prev && r() < 0.75) seg(prev, q, '#eef4f8', 0.45); prev = q; } }
  };
  if (SEE.includes(L.seal1)) for (const [a, bb] of win) if (r() < 0.45 + dmg * 0.5) glassHit('F', a, bb, k.fz0 + 4, fz1 - 4);
  if (SEE.includes(L.seal2) && r() < 0.4 + dmg * 0.5) glassHit('F', wa + 0.1, wb - 0.1, wz0 + 2, wz1 - 2);
  if (dmg > 0.3) glassHit('S', sideDoor[0] + 0.05, sideDoor[1] - 0.05, 6, 40);
  // ⑤ 깨진 난간 (돌림띠 위가 이 빠지듯 떨어졌다 — 그 뒤로 옥상 바닥 그늘이 보인다)
  for (let n = 0; n < Math.round(dmg * 5); n++) {
    const onF = r() < 0.65, u = onF ? i0 + 0.5 + r() * (i1 - i0 - 0.8) : j0 + 0.25 + r() * (j1 - j0 - 0.6), wd = 0.08 + r() * 0.14, dz = 2 + r() * (2 + dmg * 3);
    const at = onF ? (x: number, z: number) => P(x, j1 + 0.031, z) : (y: number, z: number) => P(i1 + 0.031, y, z);
    const pts: Pt[] = [at(u, ZR + 0.5), at(u + wd * 0.2, ZR - dz), at(u + wd * 0.55, ZR - dz * 0.7), at(u + wd * 0.8, ZR - dz * 1.05), at(u + wd, ZR + 0.5)];
    poly(pts, mixc(L.roof, '#000000', 0.4));
    for (let m = 1; m < pts.length - 2; m++) seg(pts[m], pts[m + 1], CORE, 0.9);
    const [fx, fy] = at(u + wd / 2, 0); poly([[fx - 3, fy + 2], [fx + 2, fy + 1], [fx + 3, fy + 4], [fx - 2, fy + 5]], mixc(L.cap, '#000000', 0.2)); // 그 아래 떨어진 조각
  }
  // ⑥ 간판: 금 · 깊으면 오른쪽 끝이 떨어져 나가 앞면 화강석이 드러났다 (끊긴 전선 · 땅에 기댄 조각)
  for (let n = 0; n < Math.round(dmg * 3); n++) { const u = i0 + 0.2 + r() * (i1 - i0 - 0.5); seg(P(u, j1 + 0.042, bz1), P(u + 0.04 + r() * 0.06, j1 + 0.042, bz0 + r() * 4), DARK, 0.7); }
  if (dmg > 0.6) {
    const e0 = i1 - 0.05, cut = 0.32 + r() * 0.1;
    const edge: Pt[] = [P(e0 - cut, j1 + 0.041, bz1 + 0.5), P(e0 - cut + 0.08, j1 + 0.041, bz1 - 5), P(e0 - cut + 0.02, j1 + 0.041, bz0 + 6), P(e0 - cut + 0.12, j1 + 0.041, bz0 - 0.5)];
    poly([...edge, P(e0 + 0.01, j1 + 0.041, bz0 - 0.5), P(e0 + 0.01, j1 + 0.041, bz1 + 0.5)], L.front);
    poly([...edge, P(e0 + 0.01, j1 + 0.041, bz0 - 0.5), P(e0 + 0.01, j1 + 0.041, bz1 + 0.5)], '#000000', 0.12);
    for (let m = 0; m < 4; m++) { const [px, py] = P(e0 - cut * r(), j1 + 0.041, bz0 + r() * (bz1 - bz0)); dot(px, py, '#6a6460', 0.8); } // 간판을 걸었던 볼트 자리
    for (let m = 0; m < edge.length - 1; m++) seg(edge[m], edge[m + 1], CORE, 0.95);
    const w0 = P(e0 - cut + 0.06, j1 + 0.045, bz0 + 2); seg(w0, [w0[0] + 3, w0[1] + 9], '#1a1a1a', 0.9); seg([w0[0] + 3, w0[1] + 9], [w0[0] + 1, w0[1] + 14], '#1a1a1a', 0.9); // 끊긴 전선
    poly([P(i1 - 0.4, j1 + 0.16, 0), P(i1 - 0.08, j1 + 0.16, 0), P(i1 - 0.1, j1 + 0.05, 11), P(i1 - 0.42, j1 + 0.05, 11)], L.band); // 땅에 기댄 간판 조각
    seg(P(i1 - 0.42, j1 + 0.05, 11), P(i1 - 0.1, j1 + 0.05, 11), mixc(L.band, '#ffffff', 0.2), 0.6);
  }
  // ⑦ 무너진 모서리 (앞 왼쪽 위): 벽 · 난간 · 옥상 바닥이 함께 떨어졌다 — 철근이 삐져나왔다
  if (dmg > 0.7) {
    const cz = 16 + dmg * 14, cu = 0.3 + dmg * 0.25, cv = 0.28 + dmg * 0.2;
    const fr: Pt[] = [], tp: Pt[] = [];
    for (let m = 0; m <= 5; m++) { const t = m / 5; fr.push(P(i0 + cu * t + (m && m < 5 ? (r() - 0.5) * 0.05 : 0), j1, ZR - cz * (1 - t) + (m && m < 5 ? (r() - 0.5) * 4 : 0))); }
    for (let m = 1; m <= 4; m++) { const t = m / 4; tp.push(P(i0 + cu * (1 - t) + (m < 4 ? (r() - 0.5) * 0.06 : 0), j1 - cv * t + (m < 4 ? (r() - 0.5) * 0.06 : 0), ZR)); }
    const brk = [...fr, ...tp];
    const s2 = tp[tp.length - 1], s0 = fr[0];
    g.save(); g.globalCompositeOperation = 'destination-out';
    g.beginPath(); g.moveTo(brk[0][0], brk[0][1]); for (const p of brk.slice(1)) g.lineTo(p[0], p[1]); g.lineTo(s2[0] - 60, s2[1] - 30); g.lineTo(s0[0] - 60, s0[1] + 4); g.closePath(); g.fill();
    g.restore();
    // 드러난 단면: 앞 끊긴 면(두께) · 옥상 바닥 단면 · 철근
    for (let m = 0; m < fr.length - 1; m++) { const a = fr[m], b = fr[m + 1]; poly([a, b, [b[0] + 1, b[1] + 3], [a[0] + 1, a[1] + 3]], CORE); }
    for (let m = 0; m < tp.length - 1; m++) { const a = tp[m], b = tp[m + 1]; poly([a, b, [b[0], b[1] + 3], [a[0], a[1] + 3]], mixc(L.roof, '#000000', 0.45)); }
    for (let m = 0; m < 3 + Math.round(dmg * 2); m++) { const p = brk[1 + Math.floor(r() * (brk.length - 2))]; const ang = -Math.PI * (0.55 + r() * 0.35), ln = 4 + r() * 6; seg(p, [p[0] + Math.cos(ang) * ln, p[1] + Math.sin(ang) * ln], '#6a4030', 1); }
    // 그 아래 쌓인 덩어리
    for (let m = 0; m < 6; m++) { const [x, y] = P(i0 + r() * 0.5, j1 + 0.1 + r() * 0.3, 0); const s = 2 + Math.floor(r() * 4); poly([[x - s, y], [x - s / 3, y - s], [x + s, y - s / 2], [x + s * 0.8, y + 1]], r() < 0.5 ? L.front : CORE); }
  }
  // ⑧ 옆 2층 벽의 구멍 (가장 깊은 곳)
  if (dmg > 0.85) {
    const y0 = sideWin[1] + 0.12, y1 = Math.min(j1 - 0.3, y0 + 0.42), z0 = Z2 + 6, z1 = Z2 + 24;
    if (y1 - y0 > 0.2) {
      const hole: Pt[] = []; for (let m = 0; m < 10; m++) { const t = (m / 10) * Math.PI * 2; hole.push(S((y0 + y1) / 2 + Math.cos(t) * ((y1 - y0) / 2) * (0.7 + r() * 0.3), (z0 + z1) / 2 + Math.sin(t) * ((z1 - z0) / 2) * (0.7 + r() * 0.3))); }
      poly(hole, '#120c0a');
      g.save(); g.beginPath(); g.moveTo(hole[0][0], hole[0][1]); for (const p of hole.slice(1)) g.lineTo(p[0], p[1]); g.closePath(); g.clip();
      seg(S(y0, z0 + 2), S(y1, z0 + 2), '#2a2420', 1); seg(S(y0, z0 + 3), S(y1, z0 + 3), '#2a2420', 1); // 안쪽 바닥
      g.restore();
      for (let m = 0; m < hole.length; m++) { const a = hole[m], b = hole[(m + 1) % hole.length]; seg(a, b, m < hole.length / 2 ? BRICK : CORE, 0.95); }
      for (let m = 0; m < 3; m++) { const p = hole[Math.floor(r() * hole.length)]; poly([[p[0] - 1, p[1] - 1], [p[0] + 3, p[1] - 2], [p[0] + 3, p[1] + 1], [p[0] - 1, p[1] + 2]], L.sideA); } // 매달린 벽돌
    }
  }
  // ⑨ 발치의 잔해 (화강석 · 벽돌 · 유리 조각)
  for (let n = 0; n < Math.round(4 + dmg * 18); n++) {
    const onF = r() < 0.7, [x, y] = onF ? P(i0 + r() * (i1 - i0), j1 + 0.05 + r() * 0.25, 0) : P(i1 + 0.05 + r() * 0.2, j0 + r() * (j1 - j0), 0);
    const s = 1 + Math.floor(r() * (2 + dmg * 2)), col = r() < 0.15 ? '#c8d8e0' : r() < 0.5 ? (onF ? L.front : L.sideA) : CORE;
    poly([[x - s, y], [x - s / 3, y - s * 0.8], [x + s, y - s / 2], [x + s * 0.7, y + 1]], col, 0.95);
  }
  // 깊으면 금 아래로 흘러내린 얼룩
  for (let n = 0; n < Math.round(dmg * 6); n++) { const u = i0 + 0.1 + r() * (i1 - i0 - 0.2), z = 20 + r() * (ZT - 24); qF(u, u + 0.02, z - 10 - r() * 14, z, '#000000', 0.1, 0.002); }
  void qS;
}

/** 현실의 우주새: 동네 2층 꼬마 빌딩의 애완동물 가게 */
export function drawCosmicBird(b: Building, night: boolean, name: string): Out {
  return build(b, {
    front: '#cdc4b6', frontJ: '#a89e90', frontSpeck: '#7a7268', plinth: '#9a9288',
    side: 'brick', sideA: '#8e4c3a', sideB: '#7a3e30', mortar: '#b89a88',
    band: '#2e3236', signFg: night ? '#fff4d8' : '#f2e8cc', signGlow: night ? 'rgba(255,232,180,0.95)' : null, frame: '#8e9294', frameD: '#4a4e52',
    glass: night ? '#2e3e44' : '#4e6268', glassTop: night ? '#3e5058' : '#a8c0c8', lit: night ? 1 : 0.35,
    roof: '#8e8a84', cap: '#d6cec0', capD: '#b4aa9c', pent: '#d2cabc', pentD: '#8e4c3a',
    seal1: 'none', seal2: 'none', slab: 'none', ground: '#8a8680', groundD: '#6a6660', stamps: [], night,
    ac: '#dcdcd6', acD: '#c6c6c0', acT: '#ecece6', metal: '#9a9ea2', tank: '#3a7a9a',
    name, dmg: 0,
  }, b.i0 * 131 + b.j0 * 17 + 7);
}

/** 천국의 우주새: 같은 몸이 흰 대리석 · 금빛 줄눈으로 — 구름 위에 동네 보도블록 한 조각을 끌고 왔다 */
export function drawCosmicBirdHeaven(b: Building, name: string): Out {
  return build(b, {
    front: '#f4f0e6', frontJ: '#e2c878', frontSpeck: '#d8c8a0', plinth: '#e8dcc0',
    side: 'stone', sideA: '#e8e0d0', sideB: '#dcd2c0', mortar: '#e0c070',
    band: '#fbf6ea', signFg: '#b8902e', signGlow: 'rgba(255,226,140,0.8)', frame: '#d8b860', frameD: '#b89a50',
    glass: '#e8f0f8', glassTop: '#ffffff', lit: 0.85,
    roof: '#e4ded2', cap: '#fbf6ea', capD: '#e0d6c2', pent: '#f6f0e4', pentD: '#e2d8c6',
    seal1: 'none', seal2: 'none', slab: 'cloud', ground: '#e8ecf4', groundD: '#c8ccd8', stamps: ['#c84a3a', '#3a6ac8'], night: false, halo: true,
    ac: '#f6f2ea', acD: '#e6dece', acT: '#fffcf4', metal: '#d8c890', tank: '#f0e8d4',
    name, dmg: 0,
  }, b.i0 * 131 + b.j0 * 17 + 11);
}

/** 층마다 그 땅의 재료 · 날씨 (열기 · 냉기는 창을 막는다) — 땅 빛은 그 층 바위 빛 [밑 · 밝은 · 어두운] · 험한 정도(rough: 깊이에 더한다) */
const HELL: Record<Theme, { pal: [string, string, string]; seal1: Seal; seal2: Seal; side: 'brick' | 'stone'; band: string; logo: string; rough: number }> = {
  alley: { pal: ['#5a5450', '#7a726a', '#2e2a28'], seal1: 'shutter', seal2: 'board', side: 'brick', band: '#2a2422', logo: '#e8c07a', rough: 0.02 }, // 331차 16층 (유황새는 없다 — 표만 채운다)
  ash: { pal: ['#2e2a28', '#4a4440', '#161210'], seal1: 'shutter', seal2: 'shutter', side: 'brick', band: '#1e1c1a', logo: '#e8964a', rough: 0 },
  swamp: { pal: ['#3a3e30', '#565c46', '#1e2018'], seal1: 'mold', seal2: 'board', side: 'brick', band: '#262a1e', logo: '#b8c47a', rough: 0.02 },
  market: { pal: ['#5a2a22', '#7e4234', '#2e1410'], seal1: 'cloth', seal2: 'cloth', side: 'brick', band: '#3a1410', logo: '#f0c878', rough: 0 },
  forge: { pal: ['#262222', '#3e3836', '#0e0c0c'], seal1: 'iron', seal2: 'iron', side: 'stone', band: '#1a1616', logo: '#ff9a3a', rough: 0.08 },
  mask: { pal: ['#8a8680', '#b8b2a8', '#3a3634'], seal1: 'none', seal2: 'mask', side: 'stone', band: '#3a3634', logo: '#f4f0e8', rough: -0.04 },
  mirror: { pal: ['#6a7484', '#a8b4c4', '#2a2e38'], seal1: 'mirror', seal2: 'mirror', side: 'stone', band: '#2a2e38', logo: '#eef4fc', rough: -0.06 },
  prison: { pal: ['#2e3234', '#4a5052', '#101214'], seal1: 'bars', seal2: 'frost', side: 'stone', band: '#1a1e20', logo: '#b8c4cc', rough: 0.05 },
  forest: { pal: ['#3a3a30', '#5a5a48', '#16160e'], seal1: 'vine', seal2: 'board', side: 'brick', band: '#1e1e16', logo: '#d8d0b0', rough: 0.02 },
  clock: { pal: ['#6a6660', '#9a948a', '#2a2824'], seal1: 'none', seal2: 'bars', side: 'stone', band: '#2a2824', logo: '#e0b850', rough: -0.06 },
  rot: { pal: ['#5a5446', '#7a7460', '#2a2820'], seal1: 'mold', seal2: 'mold', side: 'brick', band: '#2a2820', logo: '#e0d880', rough: 0.04 },
  archive: { pal: ['#4a4038', '#6a5e50', '#1e1a16'], seal1: 'paper', seal2: 'paper', side: 'brick', band: '#1e1a16', logo: '#f0e4c8', rough: 0 },
  palace: { pal: ['#6a6460', '#948c86', '#2a2624'], seal1: 'gild', seal2: 'cloth', side: 'stone', band: '#3a1830', logo: '#f0c858', rough: -0.08 },
  abyss: { pal: ['#1a1622', '#2e2838', '#06040a'], seal1: 'frost', seal2: 'crystal', side: 'stone', band: '#0e0a16', logo: '#c8aaff', rough: 0.1 },
  bakery: { pal: ['#3a2e28', '#5a4a40', '#1a1412'], seal1: 'flour', seal2: 'shutter', side: 'brick', band: '#2a1e18', logo: '#f0c878', rough: -0.1 },
  well: { pal: ['#6e5a46', '#9a8266', '#3a2e24'], seal1: 'board', seal2: 'shutter', side: 'stone', band: '#3a2e24', logo: '#e8d8b0', rough: 0.03 }, // 206차 15층 (유황새는 없다 — 표만 채운다)
};
/** 층의 험한 정도 (0 ~ 1): 깊을수록 · 층의 날씨가 거칠수록 */
export function hellRuin(floor: number): number {
  const th = floorDef(floor).theme;
  return Math.max(0.1, Math.min(1, 0.12 + (floor - 1) * 0.075 + (HELL[th]?.rough ?? 0)));
}
/** 지나온 세계의 표 (현실 · 천국 · 지나온 층) */
const STAMP = ['#c84a3a', '#e8d070', '#4a8ac8'];

/** 지옥의 우주새(유황새): 같은 몸이 그 층의 바위 · 날씨에 맞춰 — 열기에는 셔터 · 쇠판, 냉기에는 서리 · 수정으로 창을 막는다 · 깊을수록 부서졌다 */
export function drawHellCosmic(b: Building, floor: number, name: string): Out {
  const th = floorDef(floor).theme, T = HELL[th] ?? HELL.ash;
  const [base, lit, dark] = T.pal;
  const front = mixc(lit, '#8a8070', 0.25);
  return build(b, {
    front, frontJ: mixc(base, '#000000', 0.2), frontSpeck: dark, plinth: dark,
    side: T.side, sideA: T.side === 'brick' ? mixc(base, '#6a2a1e', 0.35) : mixc(base, lit, 0.4), sideB: mixc(base, '#000000', 0.25), mortar: mixc(lit, '#000000', 0.15),
    band: T.band, signFg: T.logo, signGlow: `${T.logo}cc`, frame: mixc(lit, '#000000', 0.35), frameD: dark,
    glass: mixc(dark, '#3a1a14', 0.4), glassTop: mixc(base, '#ff6a3a', 0.15), lit: 0.9,
    roof: mixc(base, '#000000', 0.15), cap: mixc(lit, '#ffffff', 0.08), capD: base, pent: mixc(lit, '#8a8070', 0.2), pentD: T.side === 'brick' ? mixc(base, '#6a2a1e', 0.35) : base,
    seal1: T.seal1, seal2: T.seal2, slab: 'hell', ground: lit, groundD: dark, stamps: STAMP.slice(0, 1 + (floor % 3)), night: true,
    ac: mixc(lit, '#c8c4bc', 0.45), acD: mixc(base, '#a8a49c', 0.35), acT: mixc(lit, '#d8d4cc', 0.5), metal: mixc(base, '#7a7e82', 0.4), tank: mixc(base, '#4a6a7a', 0.45),
    name, dmg: hellRuin(floor),
  }, b.i0 * 131 + b.j0 * 17 + floor * 977, (k) => dressHell(k, th));
}

/** 층의 손질: 그을음 · 진흙 · 등롱 · 열기 · 가면 · 사슬 · 덩굴 · 톱니 · 곰팡이 · 먹물 · 금칠 · 떠오른 돌 · 밀가루 */
function dressHell(k: Kit, th: Theme) {
  const { g, P, qF, qS, line, r, i0, i1, j0, j1, w } = k;
  g.save(); g.globalCompositeOperation = 'source-atop';
  const soot = (z0: number, z1: number, alpha: number) => { for (let n = 0; n < 6; n++) { qF(i0, i1, z0 + n * ((z1 - z0) / 6), z0 + (n + 1) * ((z1 - z0) / 6), '#000000', alpha * (1 - n / 7)); qS(j0, j1, z0 + n * ((z1 - z0) / 6), z0 + (n + 1) * ((z1 - z0) / 6), '#000000', alpha * (1 - n / 7)); } };
  if (th === 'ash' || th === 'forge' || th === 'bakery') soot(ZT - 20, ZR + 30, th === 'forge' ? 0.18 : 0.12);
  if (th === 'swamp') { qF(i0, i1, 0, 14, '#2e3018', 0.6); qS(j0, j1, 0, 14, '#24260f', 0.6); qF(i0, i1, 13, 15, '#5a5430', 0.6); qS(j0, j1, 13, 15, '#4a4428', 0.6); }
  if (th === 'rot') for (let n = 0; n < 20 * w; n++) { const [x, y] = r() < 0.5 ? P(i0 + r() * (i1 - i0), j1, r() * ZR) : P(i1, j0 + r() * (j1 - j0), r() * ZR); g.fillStyle = r() < 0.5 ? 'rgba(150,160,80,0.5)' : 'rgba(80,84,40,0.5)'; g.beginPath(); g.ellipse(x, y, 1 + r() * 3, 1 + r() * 2, 0, 0, Math.PI * 2); g.fill(); }
  if (th === 'archive') for (let n = 0; n < 6 * w; n++) { const [x, y] = P(i0 + r() * (i1 - i0), j1, Z2 + r() * 30); g.fillStyle = 'rgba(16,12,10,0.55)'; g.fillRect(Math.round(x), Math.round(y), 1, 3 + Math.floor(r() * 8)); } // 흘러내린 먹물
  if (th === 'palace') { qF(i0, i1, G - 1, G + 1, '#c8a040', 0.8); qF(i0, i1, ZT - 1, ZT + 1, '#c8a040', 0.7); for (let n = 0; n < 10 * w; n++) { const [x, y] = P(i0 + r() * (i1 - i0), j1, G + r() * 2); g.fillStyle = '#5a4a30'; g.fillRect(Math.round(x), Math.round(y), 2, 1); } }
  if (th === 'mirror') for (let n = 0; n < 3 * w; n++) { const x = i0 + 0.2 + r() * (w - 0.4); k.poly([P(x, j1, ZT), P(x + 0.04, j1, ZT), P(x - 0.1, j1, 4), P(x - 0.14, j1, 4)], '#ffffff', 0.12); }
  g.restore();
  // 그 바깥 (건물에 매단 것)
  if (th === 'market') for (let x = i0 + 0.2; x < i1; x += 0.8) { const [px, py] = P(x, j1 + 0.08, G + BAND + 2); g.strokeStyle = '#2a1410'; g.lineWidth = 1; g.beginPath(); g.moveTo(px, py - 6); g.lineTo(px, py); g.stroke(); g.fillStyle = '#c8261a'; g.beginPath(); g.ellipse(px, py + 4, 3.5, 4.5, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#ffb04a'; g.globalAlpha = 0.6; g.fillRect(Math.round(px) - 1, Math.round(py) + 2, 2, 4); g.globalAlpha = 1; } // 붉은 종이 등롱
  if (th === 'ash' || th === 'forge') for (let n = 0; n < 9 * w; n++) { const [x, y] = P(i0 + r() * (i1 - i0) * 1.1 - 0.05, j1 + 0.15 + r() * 0.2, r() * 2); g.fillStyle = r() < 0.6 ? '#ff7a1a' : '#ffc24a'; g.globalAlpha = 0.85; g.fillRect(Math.round(x), Math.round(y), 1, 1); g.globalAlpha = 1; } // 발치의 불씨
  if (th === 'prison') { for (const x of [i0 + 0.08, i1 - 0.1]) { for (let z = G + 2; z > 8; z -= 4) { const [px, py] = P(x, j1 + 0.03, z); g.strokeStyle = '#4a5052'; g.lineWidth = 1; g.beginPath(); g.ellipse(px, py, 1.5, 2, 0, 0, Math.PI * 2); g.stroke(); } } qF(i0, i1, ZT, ZR, '#e8f0f4', 0.25, 0.04); } // 늘어진 사슬 · 돌림띠의 서리
  if (th === 'mask') for (const [x, z] of [[i0 + 0.08, 30], [i1 - 0.1, 36]] as [number, number][]) { const [px, py] = P(x, j1 + 0.03, z); g.fillStyle = '#ece8e0'; g.beginPath(); g.ellipse(px, py, 4, 5, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#1a1614'; g.fillRect(Math.round(px) - 2, Math.round(py) - 1, 1, 2); g.fillRect(Math.round(px) + 1, Math.round(py) - 1, 1, 2); g.fillStyle = '#c8261a'; g.fillRect(Math.round(px) - 1, Math.round(py) + 2, 3, 1); } // 벽에 건 가면
  if (th === 'forest') for (let n = 0; n < 7 * w; n++) { const side = r() < 0.5, t = r(); const a = side ? P(i0 + t * (i1 - i0), j1 + 0.01, ZR) : P(i1 + 0.01, j0 + t * (j1 - j0), ZR); const b2: Pt = [a[0] + (r() - 0.5) * 6, a[1] + 14 + r() * 30]; line(a, b2, '#1a2210', 1.6, 0.9); } // 지붕에서 늘어진 덩굴
  if (th === 'clock') { const [px, py] = P(i1 - 0.5, j1 + 0.05, ZT - 13); g.fillStyle = '#e8e0c8'; g.beginPath(); g.ellipse(px, py, 7, 7.5, 0, 0, Math.PI * 2); g.fill(); g.strokeStyle = '#2a2824'; g.lineWidth = 1; g.stroke(); g.beginPath(); g.moveTo(px, py); g.lineTo(px, py - 5); g.moveTo(px, py); g.lineTo(px + 3, py + 1); g.stroke(); } // 멈춘 시계 (2층 창 오른쪽 벽)
  if (th === 'abyss') for (let n = 0; n < 6; n++) { const x = i0 - 0.3 + r() * (w + 0.6), y = j0 + r() * 2.2, z = ZR + 8 + r() * 30; const [px, py] = P(x, y, z); g.fillStyle = '#2e2838'; g.beginPath(); g.moveTo(px - 4, py); g.lineTo(px + 4, py - 1); g.lineTo(px + 2, py + 4); g.lineTo(px - 3, py + 3); g.closePath(); g.fill(); g.fillStyle = '#d8c8ff'; g.fillRect(Math.round(px), Math.round(py) - 2, 1, 1); } // 떠오른 돌 · 별빛
  if (th === 'bakery') for (let n = 0; n < 3; n++) { const [px, py] = P(i1 - 0.38, j0 + 0.3, ZR + 16 + n * 7); g.fillStyle = 'rgba(240,234,224,0.35)'; g.beginPath(); g.ellipse(px + n * 3, py, 4 + n * 2, 3 + n, 0, 0, Math.PI * 2); g.fill(); } // 환기통의 빵 김
}
