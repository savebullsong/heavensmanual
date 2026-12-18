// 230차 두바이 거리 소품 — 쿼터뷰 입체 (harbourprop과 같은 좌표: 칸 한가운데 바닥 = (cx, cy), i 한 칸 = (+32, +16), j 한 칸 = (−32, +16))
//   dxdock 수상택시 승강장 (o = 0: 물이 ±i 쪽 · 1: ±j 쪽) — 나무 잔교 끝 · 파랑 흰 표지 'WATER TAXI · تاكسي مائي' · 흰 차양
//   dxumb 야자 잎 해변 파라솔(아리시) · dxlife 인명구조 망루(흰 · 붉은 줄 · 깃발) · dxvalet 발레 파킹 받침대(빨간 우산) · dxcar 세워 둔 슈퍼카(o: 빛깔)
//   dxlamp 두바이 가로등 (가는 기둥 · 양쪽으로 뻗은 두 등 · 기둥에 감은 금빛 띠)
import type { PropPic } from './propgfx.ts';

type Pt = [number, number];
type G = CanvasRenderingContext2D;
type P3 = (i: number, j: number, z?: number) => Pt;
export const DUBAI_KINDS = new Set(['dxdock', 'dxumb', 'dxlife', 'dxvalet', 'dxcar', 'dxlamp']);
/** 막지 않는 소품 (모래 위 파라솔은 지나갈 수 있다 — 승강장 표지 · 망루 · 차는 막는다) */
export const DUBAI_SOFT = new Set(['dxumb']);

const isoAt = (cx: number, cy: number): P3 => (i, j, z = 0) => [cx + (i - j) * 32, cy + (i + j) * 16 - z];
function poly(g: G, pts: Pt[], fill: string, line?: string, lw = 1) {
  g.beginPath(); pts.forEach(([x, y], n) => (n ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath();
  g.fillStyle = fill; g.fill();
  if (line) { g.strokeStyle = line; g.lineWidth = lw; g.lineJoin = 'round'; g.stroke(); }
}
function seg(g: G, a: Pt, b: Pt, col: string, w = 1) { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }
function box(g: G, P: P3, i0: number, j0: number, i1: number, j1: number, z0: number, z1: number, top: string, left: string, right: string, line?: string) {
  poly(g, [P(i0, j1, z0), P(i1, j1, z0), P(i1, j1, z1), P(i0, j1, z1)], left, line);
  poly(g, [P(i1, j0, z0), P(i1, j1, z0), P(i1, j1, z1), P(i1, j0, z1)], right, line);
  poly(g, [P(i0, j0, z1), P(i1, j0, z1), P(i1, j1, z1), P(i0, j1, z1)], top, line);
}
function post(g: G, P: P3, i: number, j: number, z0: number, z1: number, r: number, light: string, dark: string) {
  const [x0, y0] = P(i, j, z0), [, y1] = P(i, j, z1);
  g.fillStyle = dark; g.fillRect(Math.round(x0 - r), Math.round(y1), Math.max(1, Math.round(r * 2)), Math.round(y0 - y1));
  g.fillStyle = light; g.fillRect(Math.round(x0 - r), Math.round(y1), Math.max(1, Math.round(r)), Math.round(y0 - y1));
}
function make(w: number, h: number, ax: number, ay: number, draw: (g: G, P: P3) => void): PropPic {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d')!;
  draw(g, isoAt(ax, ay));
  return { canvas: c, ax: ax / w, ay: ay / h };
}
const shade = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16), f = (v: number) => Math.round(Math.max(0, Math.min(255, k < 0 ? v * (1 + k) : v + (255 - v) * k)));
  return '#' + [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => f(v).toString(16).padStart(2, '0')).join('');
};

export function dubaiProp(kind: string, v: number, o: number, night: boolean): PropPic | null {
  if (kind === 'dxdock') return dock(o, night);
  if (kind === 'dxumb') return umbrella(o + v);
  if (kind === 'dxlife') return lifeguard();
  if (kind === 'dxvalet') return valet();
  if (kind === 'dxcar') return supercar(o, night);
  if (kind === 'dxlamp') return lamp(night);
  return null;
}

/** 수상택시 승강장: 물 쪽으로 반 칸 나온 나무 데크 · 쇠 난간 · 두 기둥 표지판(파란 바탕 흰 글씨 — 영어 위 · 아랍어 아래) · 흰 돛천 차양 */
function dock(o: number, night: boolean): PropPic {
  return make(132, 176, 66, 150, (g, P) => {
    // 데크 (물 쪽으로 나온 판 — o에 따라 길이 방향)
    const [a0, a1, b0, b1] = o === 0 ? [-0.5, 0.95, -0.45, 0.45] : [-0.45, 0.45, -0.5, 0.95];
    box(g, P, a0, b0, a1, b1, -3, 2, '#a8865a', '#7a5a38', '#8e6c44');
    for (let k = 0; k < 6; k++) { const t = a0 + ((a1 - a0) * (k + 0.5)) / 6; seg(g, o === 0 ? P(t, b0, 2) : P(a0, t, 2), o === 0 ? P(t, b1, 2) : P(a1, t, 2), 'rgba(70,48,28,0.55)', 1); }
    // 물 쪽 끝 계선주 둘
    for (const s of [-0.32, 0.32]) { const [i, j] = o === 0 ? [a1 - 0.08, s] : [s, b1 - 0.08]; post(g, P, i, j, 2, 12, 2.5, '#3a3e44', '#22252a'); }
    // 차양: 흰 돛천 (기둥 넷)
    const cv: [number, number][] = [[-0.38, -0.32], [0.38, -0.32], [0.38, 0.32], [-0.38, 0.32]];
    for (const [i, j] of cv) post(g, P, i, j, 2, 62, 1.2, '#d8dade', '#9aa0a8');
    poly(g, [P(-0.46, -0.4, 64), P(0.46, -0.4, 64), P(0.46, 0.4, 58), P(-0.46, 0.4, 58)], '#f6f4ee', 'rgba(120,120,128,0.6)');
    poly(g, [P(-0.46, 0.4, 58), P(0.46, 0.4, 58), P(0.46, 0.4, 54), P(-0.46, 0.4, 54)], '#e2ded4');
    // 표지판 (차양 앞, 길 쪽을 본다)
    post(g, P, -0.3, -0.42, 2, 98, 1.6, '#c8ccd2', '#8a9098'); post(g, P, 0.3, -0.42, 2, 98, 1.6, '#c8ccd2', '#8a9098');
    const [sx0, sy0] = P(-0.42, -0.42, 104), [sx1] = P(0.42, -0.42, 104);
    const w = sx1 - sx0, top = sy0 - 4;
    g.save(); g.translate(sx0, top); g.transform(1, 0.5 * 0, 0, 1, 0, 0);
    g.fillStyle = '#0e4a8a'; g.fillRect(-2, -2, w + 4, 30); g.fillStyle = '#f4f6f8'; g.fillRect(-2, -2, w + 4, 2); g.fillRect(-2, 26, w + 4, 2);
    g.fillStyle = night ? '#ffffff' : '#f4f6f8'; g.font = 'bold 9px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('WATER TAXI', w / 2, 7); g.font = 'bold 10px sans-serif'; g.fillText('تاكسي مائي', w / 2, 19);
    if (night) { g.fillStyle = 'rgba(150,200,255,0.25)'; g.fillRect(-6, -6, w + 12, 38); }
    g.restore();
    // 둥근 물결 무늬 (승강장 번호판 자리)
    const [rx, ry] = P(0.42, -0.42, 84); g.fillStyle = '#f2c21a'; g.beginPath(); g.arc(rx + 3, ry, 5, 0, 7); g.fill(); g.fillStyle = '#0e4a8a'; g.font = 'bold 7px sans-serif'; g.textAlign = 'center'; g.fillText('W', rx + 3, ry + 2.5);
  });
}

/** 야자 잎 파라솔(아리시): 나무 기둥 위 마른 야자 잎을 엮어 얹은 고깔 — 해변 줄 */
function umbrella(v: number): PropPic {
  return make(116, 120, 58, 98, (g, P) => {
    g.fillStyle = 'rgba(60,40,20,0.22)'; g.beginPath(); g.ellipse(58 + 10, 98 + 2, 34, 13, 0, 0, 7); g.fill(); // 그늘
    post(g, P, 0, 0, 0, 62, 2, '#a07a4a', '#6a4a2a');
    const [cx, cy] = P(0, 0, 66);
    const R = 40, rows = 5, dry = ['#c8a560', '#b8924a', '#d8b874', '#a88440'];
    for (let r = rows; r >= 1; r--) {
      const rr = (R * r) / rows, yy = cy + (rows - r) * -3.2 + r * 2.2;
      g.fillStyle = dry[(r + v) % dry.length];
      g.beginPath(); g.ellipse(cx, yy, rr, rr * 0.42, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = 'rgba(90,64,30,0.55)'; g.lineWidth = 1;
      for (let k = 0; k < 18; k++) { const a = (k / 18) * Math.PI * 2 + r * 0.3; g.beginPath(); g.moveTo(cx + Math.cos(a) * rr * 0.6, yy + Math.sin(a) * rr * 0.25); g.lineTo(cx + Math.cos(a) * rr, yy + Math.sin(a) * rr * 0.42 + 2); g.stroke(); }
    }
    g.fillStyle = '#8a6a3a'; g.beginPath(); g.ellipse(cx, cy - 14, 4, 6, 0, 0, 7); g.fill(); // 꼭지
    for (let k = 0; k < 26; k++) { const a = (k / 26) * Math.PI * 2; const x = cx + Math.cos(a) * R, y = cy + 9 + Math.sin(a) * R * 0.42; seg(g, [x, y], [x + Math.cos(a) * 2, y + 6 + (k % 3)], k % 2 ? '#b8924a' : '#9a7a3a', 1); } // 늘어진 잎 끝
  });
}

/** 인명구조 망루: 흰 나무 다리 넷 · 붉은 줄 지붕 · 사다리 · 붉은 깃발 */
function lifeguard(): PropPic {
  return make(124, 206, 62, 178, (g, P) => {
    g.fillStyle = 'rgba(60,40,20,0.2)'; g.beginPath(); g.ellipse(72, 182, 40, 14, 0, 0, 7); g.fill();
    for (const [i, j] of [[-0.42, -0.42], [0.42, -0.42], [0.42, 0.42], [-0.42, 0.42]] as [number, number][]) post(g, P, i, j, 0, 70, 2.2, '#f4f2ee', '#c8c4bc');
    for (const [a, b] of [[[-0.42, 0.42], [0.42, 0.42]], [[0.42, -0.42], [0.42, 0.42]]] as [Pt, Pt][]) seg(g, P(a[0], a[1], 8), P(b[0], b[1], 60), '#d8d4cc', 2);
    box(g, P, -0.5, -0.5, 0.5, 0.5, 70, 76, '#e8e4dc', '#c4beb2', '#d4cec4');
    box(g, P, -0.42, -0.42, 0.42, 0.42, 76, 112, '#f6f4f0', '#e2ded6', '#ece8e0');
    poly(g, [P(-0.42, 0.42, 88), P(0.42, 0.42, 88), P(0.42, 0.42, 104), P(-0.42, 0.42, 104)], '#3a5a7a'); // 창
    for (let k = 0; k < 4; k++) poly(g, [P(-0.5 + k * 0.25, 0.58, 118), P(-0.25 + k * 0.25, 0.58, 118), P(-0.25 + k * 0.25, 0.58, 112), P(-0.5 + k * 0.25, 0.58, 112)], k % 2 ? '#f4f2ee' : '#d02a22');
    poly(g, [P(-0.58, -0.58, 126), P(0.58, -0.58, 126), P(0.58, 0.58, 118), P(-0.58, 0.58, 118)], '#d02a22', 'rgba(90,10,10,0.6)');
    for (let k = 1; k < 4; k++) seg(g, P(-0.58 + k * 0.29, -0.58, 126), P(-0.58 + k * 0.29, 0.58, 118), '#f4f2ee', 3);
    // 사다리
    for (const s of [-0.18, 0.18]) seg(g, P(s, 0.92, 0), P(s, 0.5, 70), '#c8c4bc', 2);
    for (let k = 1; k < 7; k++) { const t = k / 7; seg(g, P(-0.18, 0.92 - 0.42 * t, 70 * t), P(0.18, 0.92 - 0.42 * t, 70 * t), '#e8e4dc', 1.5); }
    // 깃발
    post(g, P, 0.5, -0.5, 126, 166, 1, '#c8ccd2', '#8a9098');
    const [fx, fy] = P(0.5, -0.5, 166); poly(g, [[fx, fy], [fx + 18, fy + 4], [fx, fy + 10]], '#e0281e');
  });
}

/** 발레 파킹 받침대: 짙은 나무 탁자 · 열쇠 상자 · 'VALET' 금빛 글씨 · 위로 빨간 차양 우산 */
function valet(): PropPic {
  return make(96, 150, 48, 128, (g, P) => {
    box(g, P, -0.22, -0.16, 0.22, 0.16, 0, 34, '#3a2a20', '#22160e', '#2e2016');
    box(g, P, -0.26, -0.2, 0.26, 0.2, 34, 38, '#5a4030', '#3a2a1e', '#4a3426');
    const [x, y] = P(0, 0.16, 26); g.fillStyle = '#d8b050'; g.font = 'bold 7px sans-serif'; g.textAlign = 'center'; g.fillText('VALET', x - 4, y - 2);
    box(g, P, -0.1, -0.1, 0.1, 0.06, 38, 46, '#8a8e96', '#5a5e66', '#6e727a'); // 열쇠 상자
    post(g, P, 0.3, -0.3, 0, 92, 1.4, '#c8ccd2', '#8a9098');
    const [cx, cy] = P(0.3, -0.3, 96);
    g.fillStyle = '#b8141a'; g.beginPath(); g.moveTo(cx - 30, cy + 8); g.quadraticCurveTo(cx, cy - 14, cx + 30, cy + 8); g.closePath(); g.fill();
    g.fillStyle = '#e8343a'; g.beginPath(); g.moveTo(cx - 30, cy + 8); g.quadraticCurveTo(cx - 10, cy - 8, cx, cy - 6); g.lineTo(cx, cy + 6); g.closePath(); g.fill();
    for (let k = -3; k <= 3; k++) seg(g, [cx + k * 9, cy + 8 - Math.abs(k) * 0.3], [cx + k * 9, cy + 11], '#f4f2ee', 1);
  });
}

/** 세워 둔 슈퍼카 (o: 0 주황 · 1 연두 · 2 금빛 · 3 흰빛): 낮고 넓은 몸통 · 검은 유리 · 큰 휠 */
function supercar(o: number, night: boolean): PropPic {
  const col = ['#f0700a', '#a8d20e', '#d4a830', '#f2f2ee'][o % 4];
  return make(168, 96, 84, 66, (g, P) => {
    g.fillStyle = 'rgba(0,0,0,0.28)'; g.beginPath(); g.ellipse(84, 70, 66, 20, 0, 0, 7); g.fill();
    const L0 = -1.1, L1 = 1.1, W0 = -0.48, W1 = 0.48;
    for (const [i, j] of [[L0 + 0.3, W1], [L1 - 0.32, W1], [L1 - 0.32, W0]] as [number, number][]) { const [x, y] = P(i, j, 7); g.fillStyle = '#141414'; g.beginPath(); g.ellipse(x, y, 8, 7, 0, 0, 7); g.fill(); g.fillStyle = '#3a3c40'; g.beginPath(); g.ellipse(x, y, 4.5, 4, 0, 0, 7); g.fill(); }
    box(g, P, L0, W0, L1, W1, 4, 16, shade(col, 0.15), shade(col, -0.25), shade(col, -0.05));
    poly(g, [P(L0 + 0.15, W0 + 0.06, 16), P(L1, W0 + 0.04, 16), P(L1, W1 - 0.04, 16), P(L0 + 0.15, W1 - 0.06, 16)], shade(col, 0.22));
    // 지붕 · 유리 (가운데 조금 뒤로)
    poly(g, [P(-0.45, W0 + 0.08, 16), P(0.35, W0 + 0.1, 16), P(0.15, W0 + 0.12, 27), P(-0.42, W0 + 0.12, 28)], '#16181c');
    poly(g, [P(-0.45, W1 - 0.08, 16), P(0.35, W1 - 0.1, 16), P(0.15, W1 - 0.12, 27), P(-0.42, W1 - 0.12, 28)], '#202428');
    poly(g, [P(-0.42, W0 + 0.12, 28), P(0.15, W0 + 0.12, 27), P(0.15, W1 - 0.12, 27), P(-0.42, W1 - 0.12, 28)], shade(col, 0.05));
    poly(g, [P(0.15, W0 + 0.12, 27), P(0.35, W0 + 0.1, 16), P(0.35, W1 - 0.1, 16), P(0.15, W1 - 0.12, 27)], '#2a3440');
    // 옆 흡입구 · 앞등 · 뒤등
    poly(g, [P(-0.6, W1, 8), P(-0.2, W1, 8), P(-0.25, W1, 14), P(-0.6, W1, 13)], '#111214');
    const hl = night ? '#fff8dc' : '#e8eef2';
    poly(g, [P(L1, W0 + 0.08, 10), P(L1, W0 + 0.2, 10), P(L1, W0 + 0.2, 13), P(L1, W0 + 0.08, 13)], hl);
    poly(g, [P(L1, W1 - 0.2, 10), P(L1, W1 - 0.08, 10), P(L1, W1 - 0.08, 13), P(L1, W1 - 0.2, 13)], hl);
    poly(g, [P(L0, W1 - 0.4, 11), P(L0 + 0.02, W1 - 0.05, 11), P(L0 + 0.02, W1 - 0.05, 14), P(L0, W1 - 0.4, 14)], '#d82a26');
  });
}

/** 두바이 가로등: 가는 은빛 기둥 · 위에서 양쪽으로 뻗은 두 등 · 기둥에 감은 금빛 띠 둘 */
function lamp(night: boolean): PropPic {
  return make(84, 196, 42, 184, (g, P) => {
    post(g, P, 0, 0, 0, 150, 2, '#c8ccd2', '#7a8088');
    for (const z of [42, 46]) { const [x, y] = P(0, 0, z); g.fillStyle = '#c8a040'; g.fillRect(x - 3, y, 6, 2); }
    const [x, y] = P(0, 0, 150);
    for (const s of [-1, 1]) {
      seg(g, [x, y], [x + s * 20, y - 6], '#a8aeb6', 2);
      g.fillStyle = '#3a3e44'; g.fillRect(x + s * 20 - 7, y - 9, 14, 4);
      g.fillStyle = night ? '#fff2c8' : '#e4e8ec'; g.fillRect(x + s * 20 - 6, y - 5, 12, 2);
    }
    g.fillStyle = '#8a9098'; g.beginPath(); g.arc(x, y - 2, 3, 0, 7); g.fill();
  });
}

/** 모래 칸 한 칸 (쿼터뷰 마름모) — 결이 고운 밝은 모래 · 물결 자국 · 조개껍데기 점 */
export function paintSand(g: G, x: number, y: number, TW: number, TH: number, h: number, nearWater: boolean) {
  g.beginPath(); g.moveTo(x, y); g.lineTo(x + TW / 2, y + TH / 2); g.lineTo(x, y + TH); g.lineTo(x - TW / 2, y + TH / 2); g.closePath();
  const base = nearWater ? ['#d8c08a', '#d2b984', '#dcc592'] : ['#ead5a0', '#e6cf98', '#efdbaa', '#e2ca92'];
  g.fillStyle = base[h % base.length]; g.fill();
  // 바람 결 (비스듬한 옅은 줄)
  g.save(); g.clip();
  g.strokeStyle = nearWater ? 'rgba(150,120,70,0.18)' : 'rgba(180,140,80,0.16)'; g.lineWidth = 1;
  for (let k = 0; k < 3; k++) { const o = ((h >> (k * 3)) % 7) - 3; g.beginPath(); g.moveTo(x - TW / 2 + 6, y + TH / 2 + o + k * 6 - 6); g.quadraticCurveTo(x, y + TH / 2 + o + k * 6 - 9, x + TW / 2 - 6, y + TH / 2 + o + k * 6 - 6); g.stroke(); }
  if (h % 5 === 0) { g.fillStyle = 'rgba(255,250,240,0.85)'; g.fillRect(x - 6 + (h % 11), y + TH / 2 - 3 + (h % 5), 2, 1); }
  if (h % 7 === 0) { g.fillStyle = 'rgba(120,96,60,0.35)'; g.fillRect(x + 4 - (h % 9), y + TH / 2 + 2, 1, 1); }
  if (nearWater) { g.fillStyle = 'rgba(90,70,40,0.10)'; g.fillRect(x - TW / 2, y, TW, TH); }
  g.restore();
}
