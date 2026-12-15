// 57차: 강남 거리 소품 — 쿼터뷰 입체로 (테헤란로 사진 기준: 은행나무 가로수와 쇠 덮개 · 가는 LED 가로등 · 유리 버스 쉼터 ·
//   2호선 지하철 출입구 · 화강석 화단 · 돌 벤치 · 스테인리스 볼라드). 방콕의 줄무늬 차양 · 플라스틱 의자 · 노점 수레는 강남에 두지 않는다
// 좌표: 칸 한가운데 바닥이 (cx, cy). i 한 칸 = 화면 (+32, +16), j 한 칸 = (−32, +16), 높이 1 = 위로 1점
import { captureText, textLayer } from './textlayer.ts';
import { seasonDate } from './clock.ts';
import type { PropPic } from './propgfx.ts';

type Pt = [number, number];
type G = CanvasRenderingContext2D;
type P3 = (i: number, j: number, z?: number) => Pt;
const isoAt = (cx: number, cy: number): P3 => (i, j, z = 0) => [cx + (i - j) * 32, cy + (i + j) * 16 - z];
function poly(g: G, pts: Pt[], fill: string, line?: string, lw = 1) {
  g.beginPath(); pts.forEach(([x, y], n) => (n ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath();
  g.fillStyle = fill; g.fill();
  if (line) { g.strokeStyle = line; g.lineWidth = lw; g.lineJoin = 'round'; g.stroke(); }
}
function ell(g: G, x: number, y: number, rx: number, ry: number, fill: string) { g.fillStyle = fill; g.beginPath(); g.ellipse(x, y, Math.max(0.5, rx), Math.max(0.5, ry), 0, 0, Math.PI * 2); g.fill(); }
function seg(g: G, a: Pt, b: Pt, col: string, w = 1) { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }
/** 상자: 보이는 면 = 왼쪽 아래(+j) · 오른쪽 아래(+i) · 위 */
function box(g: G, P: P3, i0: number, j0: number, i1: number, j1: number, z0: number, z1: number, top: string, left: string, right: string, line?: string) {
  poly(g, [P(i0, j1, z0), P(i1, j1, z0), P(i1, j1, z1), P(i0, j1, z1)], left, line);
  poly(g, [P(i1, j0, z0), P(i1, j1, z0), P(i1, j1, z1), P(i1, j0, z1)], right, line);
  poly(g, [P(i0, j0, z1), P(i1, j0, z1), P(i1, j1, z1), P(i0, j1, z1)], top, line);
}
/** 세운 원기둥 (기둥 · 볼라드): 왼쪽이 밝고 오른쪽이 어둡다 */
function post(g: G, P: P3, i: number, j: number, z0: number, z1: number, r: number, light: string, dark: string) {
  const [x0, y0] = P(i, j, z0), [, y1] = P(i, j, z1);
  g.fillStyle = dark; g.fillRect(Math.round(x0 - r), Math.round(y1), Math.max(1, Math.round(r * 2)), Math.round(y0 - y1));
  g.fillStyle = light; g.fillRect(Math.round(x0 - r), Math.round(y1), Math.max(1, Math.round(r)), Math.round(y0 - y1));
}
function make(w: number, h: number, ax: number, ay: number, draw: (g: G, P: P3) => void): PropPic {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d')!;
  const texts = captureText(g); // 175차: 출구 번호 · EXIT 글씨는 고해상도 판으로
  draw(g, isoAt(ax, ay));
  return { canvas: c, ax: ax / w, ay: ay / h, txt: textLayer(texts) };
}
const hash = (a: number, b: number) => { let h = Math.imul(a + 1, 374761393) ^ Math.imul(b + 7, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

/** 서울의 계절 (가로수): 0 봄 · 1 여름 · 2 가을(단풍) · 3 겨울(맨가지) — 59차: 사용자 기준 봄여름 초록 · 가을 단풍 · 겨울 가지만 */
export function seoulLeaf(): number {
  let m = 11;
  m = seasonDate().m; // 198차: 계절은 게임 달력 (154차엔 기기 날짜)
  if (m >= 3 && m <= 5) return 0;
  if (m >= 6 && m <= 8) return 1;
  if (m >= 9 && m <= 11) return 2;
  return 3;
}
// 잎 빛 네 단 (그늘 · 중간 · 밝음 · 빛받이). 가을은 나무마다 은행 노랑 · 느티 주황 · 단풍 빨강
const LEAF: Record<string, string[]> = {
  spring: ['#355c1e', '#4f8228', '#78ae3c', '#acd86a'],
  summer: ['#1d3a16', '#2b5824', '#3f7a34', '#62a04a'],
  fallY: ['#7c4e0a', '#b88212', '#e2b428', '#f8e06c'],
  fallO: ['#6e280c', '#ac4c18', '#dc8228', '#f4bc5c'],
  fallR: ['#561210', '#922218', '#c63e22', '#ec7846'],
};
const hexRgb = (h: string) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const seeded = (n: number) => { let x = (n * 2654435761) >>> 0 || 1; return () => ((x = (Math.imul(x, 1664525) + 1013904223) >>> 0) / 4294967296); };

export function seoulProp(kind: string, v: number, o: number, night: boolean): PropPic | null {
  if (kind === 'ktree') return ginkgo(v, seoulLeaf());
  if (kind === 'klamp') return lamp(o, night);
  if (kind === 'kbusstop') return busStop(o, v, night);
  if (kind === 'kmetro') return metro((o % 100) || 1 + (v % 8), night, o >= 100); // o = 출구 번호 (+100 = 세로 큰길)
  if (kind === 'kplanter') return planter(v, seoulLeaf() === 3 ? 5 : 1);
  if (kind === 'kbench') return bench(o);
  if (kind === 'kbollard') return bollards(o);
  return null;
}

// ── 가로수 (59차 다시): 둥근 풍선 덩어리 대신 — 갈라지며 가늘어지는 가지 위에, 잎 덩이가 작은 점으로 뭉친 불규칙한 수관.
//   빛은 왼쪽 위에서, 수관 가장자리는 들쭉날쭉, 군데군데 틈으로 가지가 비친다. 봄여름 초록 · 가을 단풍 · 겨울은 가지만 (눈이 얹힘)
function ginkgo(v: number, season: number): PropPic {
  return make(128, 206, 64, 184, (g, P) => {
    const rnd = seeded(v * 97 + 13);
    const [cx, cy] = P(0, 0, 0);
    ell(g, cx + 12, cy + 3, 34, 12, 'rgba(0,0,0,0.13)');
    // 쇠 덮개: 네모 판 · 가운데로 모이는 홈 · 흙
    poly(g, [P(-0.42, -0.42), P(0.42, -0.42), P(0.42, 0.42), P(-0.42, 0.42)], '#3c3f42', '#26282b');
    for (let k = 1; k < 6; k++) { const t = -0.42 + k * 0.14; seg(g, P(t, -0.4), P(t, 0.4), '#56595d', 1); }
    ell(g, cx, cy, 7, 3.5, '#2a2018');
    const pal = season === 0 ? LEAF.spring : season === 1 ? LEAF.summer : [LEAF.fallY, LEAF.fallO, LEAF.fallR][v % 3];
    if (season === 2) for (let k = 0; k < 30; k++) { const [x, y] = P(rnd() * 1.8 - 0.9, rnd() * 1.8 - 0.9, 0); g.fillStyle = pal[1 + (k % 3)]; g.fillRect(Math.round(x), Math.round(y), 2, 1); } // 떨어진 잎
    const H = 106 + Math.round(rnd() * 16);
    const tx = cx, ty = cy - H * 0.42;
    // 줄기: 왼쪽 밝게 · 오른쪽 어둡게, 위로 가늘게
    poly(g, [[cx - 4, cy - 1], [cx + 4, cy - 1], [tx + 2.5, ty], [tx - 2.5, ty]], '#3a2e26');
    poly(g, [[cx - 4, cy - 1], [cx, cy - 1], [tx, ty], [tx - 2.5, ty]], '#5e4c3e');
    for (let k = 0; k < 5; k++) { g.fillStyle = 'rgba(30,22,16,0.5)'; g.fillRect(cx - 3 + (k % 2), cy - 8 - k * 9, 2, 1); }
    // 가지: 갈라질 때마다 짧고 가늘게
    const segs: [number, number, number, number, number][] = [];
    const branch = (x: number, y: number, ang: number, len: number, w: number, depth: number) => {
      const x1 = x + Math.sin(ang) * len, y1 = y - Math.cos(ang) * len;
      segs.push([x, y, x1, y1, w]);
      if (depth <= 0) return;
      const n = depth > 2 ? 2 : 2 + (rnd() < 0.45 ? 1 : 0);
      for (let k = 0; k < n; k++) branch(x1, y1, ang + (k - (n - 1) / 2) * 0.62 + (rnd() - 0.5) * 0.3, len * (0.66 + rnd() * 0.12), w * 0.66, depth - 1);
    };
    branch(tx, ty, (rnd() - 0.5) * 0.1, 30, 3.2, 3);
    for (const a of [-0.62, -0.25, 0.3, 0.66]) branch(tx, ty + 4 - rnd() * 8, a + (rnd() - 0.5) * 0.2, 22 + rnd() * 6, 2.6, 3);
    const drawBranches = (alpha = 1) => {
      g.globalAlpha = alpha;
      for (const [x0, y0, x1, y1, w] of segs) seg(g, [x0, y0], [x1, y1], '#3a2d24', Math.max(0.8, w));
      for (const [x0, y0, x1, y1, w] of segs) if (w >= 1.6) seg(g, [x0 - w * 0.25, y0], [x1 - w * 0.25, y1], '#5a4636', Math.max(0.6, w * 0.35));
      g.globalAlpha = 1;
    };
    if (season === 3) drawBranches();
    if (season === 3) { // 겨울: 맨가지 위로 얹힌 눈
      for (const [x0, y0, x1, y1, w] of segs) if (w >= 1.2 && Math.abs(x1 - x0) > Math.abs(y1 - y0) * 0.35) { g.fillStyle = '#f2f5f8'; g.fillRect(Math.round(Math.min(x0, x1)), Math.round(Math.min(y0, y1)) - 1, Math.max(2, Math.round(Math.abs(x1 - x0) * 0.6)), 1); }
      return;
    }
    // 수관: 잎 덩이를 점으로 (작은 캔버스에 그려 붙인다)
    const CW = 100, CH = 96, ox = Math.round(cx - CW / 2), oy = Math.round(cy - H - 4);
    const ccx = CW / 2, ccy = CH * 0.56, rx = 36, ry = 38;
    const lobes: [number, number, number][] = [[ccx, ccy, 1]];
    for (let k = 0; k < 9; k++) { const a = (k / 9) * Math.PI * 2 + rnd() * 0.5; lobes.push([ccx + Math.cos(a) * rx * 0.78, ccy + Math.sin(a) * ry * 0.74, 0.42 + rnd() * 0.18]); }
    const inside = (x: number, y: number) => lobes.some(([lx, ly, s], n) => { const ax = n ? rx * s : rx, ay = n ? ry * s * 0.9 : ry; return ((x - lx) / ax) ** 2 + ((y - ly) / ay) ** 2 <= 1; });
    // 잎이 있는 철엔 수관 밖으로 삐져나온 잔가지를 그리지 않는다 (잎 위로 마른 가지가 솟아 보이지 않게)
    segs.splice(0, segs.length, ...segs.filter(([, , x1, y1]) => inside(x1 - ox, y1 - oy) || y1 > oy + ccy + ry * 0.55));
    drawBranches();
    const c2 = document.createElement('canvas'); c2.width = CW; c2.height = CH;
    const g2 = c2.getContext('2d')!;
    const img = g2.createImageData(CW, CH);
    const cols = pal.map(hexRgb);
    const hh = (a: number, b: number) => hash(a * 7 + v * 131, b * 13 + 5);
    for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) {
      if (!inside(x, y)) continue;
      let edge = 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [2, 0], [-2, 0], [0, 2], [0, -2]]) if (!inside(x + dx, y + dy)) edge++;
      if (edge && hh(x, y) < 0.18 + edge * 0.08) continue; // 들쭉날쭉한 가장자리
      const cxl = x >> 2, cyl = y >> 2;
      if (hh(cxl + 50, cyl + 50) < 0.05 && !edge) continue; // 군데군데 틈 (가지가 비친다)
      const nx = (x - ccx) / rx, ny = (y - ccy) / ry;
      let val = 0.5 - 0.32 * nx - 0.42 * ny + 0.18 * (1 - Math.min(1, nx * nx + ny * ny));
      val += (hh(cxl, cyl) - 0.5) * 0.36; // 잎 덩이마다 밝기
      val += ((1.5 - (x & 3)) + (1.5 - (y & 3))) * 0.045; // 덩이 안에서 왼쪽 위가 밝게 (볼록)
      val += (hh(x, y) - 0.5) * 0.16;
      const k = val < 0.3 ? 0 : val < 0.52 ? 1 : val < 0.74 ? 2 : 3;
      const o = (y * CW + x) * 4;
      img.data[o] = cols[k][0]; img.data[o + 1] = cols[k][1]; img.data[o + 2] = cols[k][2]; img.data[o + 3] = 255;
    }
    g2.putImageData(img, 0, 0);
    g.drawImage(c2, ox, oy);
    // 수관 아래쪽 가장자리로 삐져나온 가지 몇 개 (앞쪽에)
    for (const [x0, y0, x1, y1, w] of segs) if (w < 1.3 && y1 > oy + CH * 0.7) seg(g, [x0, y0], [x1, y1], '#3a2d24', 0.9);
  });
}

// ── 가는 LED 가로등: 회색 기둥 · 차도 쪽으로 뻗은 팔 · 납작한 등 머리. o = 0: 차도가 +j · 1: −j · 2: +i · 3: −i
function lamp(o: number, night: boolean): PropPic {
  return make(90, 160, 45, 146, (g, P) => {
    const [dx, dy] = o === 0 ? [0, 1] : o === 1 ? [0, -1] : o === 2 ? [1, 0] : [-1, 0];
    const [cx, cy] = P(0, 0, 0);
    ell(g, cx, cy + 1, 7, 3.5, 'rgba(0,0,0,0.25)');
    box(g, P, -0.08, -0.08, 0.08, 0.08, 0, 8, '#8e959b', '#6e757b', '#575d63');
    post(g, P, 0, 0, 8, 122, 2, '#7c848a', '#4e555b');
    const top = P(0, 0, 122), end = P(dx * 0.62, dy * 0.62, 126);
    seg(g, top, end, '#4e555b', 2.2);
    seg(g, top, end, '#7c848a', 0.8);
    box(g, P, dx * 0.62 - 0.14, dy * 0.62 - 0.14, dx * 0.62 + 0.14, dy * 0.62 + 0.14, 123, 127, '#5e666c', '#454b50', '#3a4045');
    const [lx, ly] = P(dx * 0.62, dy * 0.62, 123);
    if (night) { ell(g, lx, ly + 2, 14, 5, 'rgba(255,240,200,0.22)'); ell(g, lx, ly + 1, 6, 2.5, '#fff4d8'); }
    else ell(g, lx, ly + 0.5, 5, 2, '#dfe8ee');
  });
}

// ── 유리 버스 쉼터: 지붕 · 기둥 넷 · 뒤 유리벽 · 긴 의자 · 끝의 빛나는 광고판 · 도착 안내 화면. o = 0: 차도가 +j (뒤 유리벽이 −j), 1: 차도가 −j
function busStop(o: number, v: number, night: boolean): PropPic {
  return make(170, 120, 85, 78, (g, P) => {
    const back = o === 0 ? -0.36 : 0.36, front = -back;
    poly(g, [P(-1.1, -0.5), P(1.1, -0.5), P(1.1, 0.5), P(-1.1, 0.5)], 'rgba(0,0,0,0.12)');
    const glass = (j: number) => {
      poly(g, [P(-1, j, 4), P(0.9, j, 4), P(0.9, j, 40), P(-1, j, 40)], 'rgba(176,214,232,0.32)', '#4a5258');
      for (const i of [-0.35, 0.3]) seg(g, P(i, j, 4), P(i, j, 40), '#5a636a', 1);
      seg(g, P(-1, j, 20), P(0.9, j, 20), 'rgba(255,255,255,0.35)', 1);
    };
    const postAt = (i: number, j: number) => post(g, P, i, j, 0, 44, 1.2, '#8a939a', '#4e565c');
    // 뒤쪽 (멀리 있는 것부터)
    if (o === 0) { postAt(-1, back); postAt(0.9, back); glass(back); }
    else { postAt(-1, front); postAt(0.9, front); }
    // 긴 의자: 뒤 유리벽 앞
    const bj = back + (o === 0 ? 0.16 : -0.16);
    for (const i of [-0.7, 0.5]) box(g, P, i - 0.03, bj - 0.03, i + 0.03, bj + 0.03, 0, 10, '#555c62', '#454b50', '#3a4045');
    box(g, P, -0.8, bj - 0.1, 0.6, bj + 0.1, 10, 12, '#c8a678', '#9a7a52', '#86683f');
    // 끝의 광고판 (+i 끝 · 오른쪽 면이 보인다)
    box(g, P, 0.92, -0.3, 1.04, 0.3, 2, 40, '#3a4045', '#2e3438', night ? '#f6f2e6' : '#e8e2d2');
    const ad = [['#2a5aa8', '#f2c84a'], ['#c83a5a', '#f6f0e8'], ['#2a8a6a', '#f2f0e0']][v % 3];
    poly(g, [P(1.045, -0.24, 6), P(1.045, 0.24, 6), P(1.045, 0.24, 36), P(1.045, -0.24, 36)], ad[0]);
    poly(g, [P(1.045, -0.24, 14), P(1.045, 0.24, 14), P(1.045, 0.24, 22), P(1.045, -0.24, 22)], ad[1]);
    // 앞쪽
    if (o === 0) { postAt(-1, front); postAt(0.9, front); }
    else { postAt(-1, back); postAt(0.9, back); glass(back); }
    // 지붕: 얇은 판, 앞뒤로 조금 나온 처마
    box(g, P, -1.08, -0.48, 1.08, 0.48, 44, 48, '#e6eaed', '#9aa4ac', '#7f8a93');
    seg(g, P(-1.08, 0.48, 48), P(1.08, 0.48, 48), '#f6f8fa', 1);
    // 도착 안내 화면 (지붕 아래, 차도 쪽)
    const sj = front * 0.75;
    box(g, P, -0.3, sj - 0.04, 0.3, sj + 0.04, 34, 42, '#2a2e32', '#15181b', '#0f1214');
    const [sx, sy] = P(-0.22, sj + 0.04, 39);
    g.fillStyle = '#ffb030';
    for (let k = 0; k < 9; k++) if (hash(k, v) > 0.25) g.fillRect(Math.round(sx + k * 3.2), Math.round(sy + k * 1.6), 2, 1);
  });
}

// ── 지하철 출입구: 유리 덮개 상자 · 안으로 내려가는 계단 · 위의 남색 띠에 초록 2호선 동그라미와 역 이름. v = 출구 번호
function metro(v: number, night: boolean, vert = false): PropPic {
  return make(200, 150, 100, 104, (g, P0) => {
    const P: P3 = vert ? (u, w, z = 0) => P0(w, u, z) : P0; // 세로 큰길(강남대로)에선 긴 쪽을 j로 — 보이는 면이 그대로 앞쪽에 온다
    poly(g, [P(-1.1, -0.55), P(1.1, -0.55), P(1.1, 0.55), P(-1.1, 0.55)], 'rgba(0,0,0,0.13)');
    // 바닥 구멍과 계단 (땅 밑으로)
    poly(g, [P(-0.9, -0.4), P(0.95, -0.4), P(0.95, 0.4), P(-0.9, 0.4)], '#1c1e21');
    for (let k = 0; k < 8; k++) {
      const i1 = 0.95 - k * 0.2, i0 = i1 - 0.2, z = -k * 5;
      poly(g, [P(i0, -0.38, z - 5), P(i1, -0.38, z - 5), P(i1, 0.38, z - 5), P(i0, 0.38, z - 5)], k % 2 ? '#8e9296' : '#a2a6aa');
      poly(g, [P(i0, 0.38, z - 5), P(i0, 0.38, z), P(i0, -0.38, z), P(i0, -0.38, z - 5)], '#4a4e52');
    }
    poly(g, [P(-0.9, 0.4), P(0.95, 0.4), P(0.95, 0.4, -40), P(-0.9, 0.4, -40)], 'rgba(20,22,25,0.0)');
    // 난간 (계단 양쪽)
    for (const j of [-0.33, 0.33]) seg(g, P(0.95, j, 9), P(-0.7, j, -26), '#c8ced3', 1.2);
    // 유리 상자: 뒤 두 면은 옅게, 앞 두 면(+j 긴 면 · +i 끝은 열려 있다)
    const frame = '#3a4148';
    poly(g, [P(-1, -0.45, 0), P(1, -0.45, 0), P(1, -0.45, 40), P(-1, -0.45, 40)], 'rgba(170,205,225,0.22)', frame);
    poly(g, [P(-1, -0.45, 0), P(-1, 0.45, 0), P(-1, 0.45, 40), P(-1, -0.45, 40)], 'rgba(170,205,225,0.22)', frame);
    poly(g, [P(-1, 0.45, 0), P(1, 0.45, 0), P(1, 0.45, 40), P(-1, 0.45, 40)], 'rgba(176,214,232,0.3)', frame);
    for (const i of [-0.5, 0, 0.5]) seg(g, P(i, 0.45, 0), P(i, 0.45, 40), '#55606a', 1);
    for (const j of [-0.45, 0.45]) post(g, P, 1, j, 0, 40, 1.3, '#7c868e', '#454d54');
    // 지붕: 남색 띠 + 유리 지붕
    box(g, P, -1.05, -0.5, 1.05, 0.5, 40, 48, 'rgba(190,220,236,0.55)', '#1e2f5a', '#18264a', '#0f1830');
    seg(g, P(-1.05, 0.5, 48), P(1.05, 0.5, 48), '#d8e4ee', 1);
    // 띠의 표시: 초록 동그라미 '2' · 역 이름 · 출구 번호 (긴 면에 기울여)
    const [ox, oy] = vert ? P(0.75, 0.5, 44) : P(-0.75, 0.5, 44);
    g.save(); g.translate(ox, oy); g.transform(1, vert ? -0.5 : 0.5, 0, 1, 0, 0);
    g.fillStyle = '#3cb44a'; g.beginPath(); g.arc(0, 0, 3.6, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#ffffff'; g.font = '700 6px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('2', 0, 0.4);
    g.textAlign = 'left'; g.font = '700 6px sans-serif'; g.fillStyle = night ? '#fffbe8' : '#f2f4f6';
    g.fillText(`${v}`, 8, 0.4);
    g.fillStyle = '#f6b42a'; g.fillRect(16, -2.5, 30, 5); g.fillStyle = '#1e2f5a'; g.font = '700 5px sans-serif'; g.fillText('EXIT', 20, 0.4);
    g.restore();
    if (night) { const [lx, ly] = P(0, 0, 38); ell(g, lx, ly, 22, 8, 'rgba(255,246,220,0.12)'); }
  });
}

// ── 화강석 화단: 낮은 돌 상자에 다듬은 회양목 (철마다 빛만 조금)
function planter(v: number, season: number): PropPic {
  return make(90, 70, 45, 50, (g, P) => {
    poly(g, [P(-0.55, -0.32), P(0.55, -0.32), P(0.55, 0.32), P(-0.55, 0.32)], 'rgba(0,0,0,0.14)');
    box(g, P, -0.5, -0.28, 0.5, 0.28, 0, 12, '#bdb8ae', '#a39e94', '#8a857c');
    seg(g, P(-0.5, 0.28, 12), P(0.5, 0.28, 12), '#dcd8d0', 1);
    poly(g, [P(-0.44, -0.22, 12), P(0.44, -0.22, 12), P(0.44, 0.22, 12), P(-0.44, 0.22, 12)], '#3a2c22');
    const cols = season === 5 ? ['#1e3a24', '#2e5232', '#4a6e46'] : ['#244a22', '#356a2e', '#58904a'];
    for (let k = 0; k < 5; k++) {
      const [x, y] = P(-0.32 + k * 0.16, (hash(k, v) - 0.5) * 0.15, 16);
      ell(g, x + 1, y + 1.5, 8, 6, cols[0]); ell(g, x, y, 7.4, 5.4, cols[1]); ell(g, x - 2, y - 2, 3.5, 2.5, cols[2]);
      if (season === 5) { g.fillStyle = '#f2f4f6'; g.fillRect(Math.round(x - 4), Math.round(y - 5), 6, 1); }
    }
    if (season <= 1 && v % 2) for (let k = 0; k < 6; k++) { const [x, y] = P(-0.35 + hash(k, v + 3) * 0.7, -0.15 + hash(v, k + 3) * 0.3, 20); g.fillStyle = ['#f2f0f6', '#f6c8d8', '#f6e08a'][k % 3]; g.fillRect(Math.round(x), Math.round(y), 2, 2); }
  });
}

// ── 돌 벤치: 화강석 받침 둘 위에 나무 널. o = 0: i 방향으로 길게 · 1: j 방향
function bench(o: number): PropPic {
  return make(90, 60, 45, 42, (g, P) => {
    const [a, b] = o ? [0.18, 0.5] : [0.5, 0.18];
    poly(g, [P(-a - 0.05, -b - 0.05), P(a + 0.05, -b - 0.05), P(a + 0.05, b + 0.05), P(-a - 0.05, b + 0.05)], 'rgba(0,0,0,0.14)');
    for (const s of [-0.7, 0.7]) { const ci = o ? 0 : s * a, cj = o ? s * b : 0; box(g, P, ci - 0.07, cj - 0.07, ci + 0.07, cj + 0.07, 0, 9, '#c4bfb6', '#a8a39a', '#8f8a82'); }
    box(g, P, -a, -b, a, b, 9, 12, '#b88a58', '#8e6a42', '#7a5a36');
    for (let k = 1; k < 4; k++) { const t = -1 + k * 0.5; seg(g, o ? P(-a, t * b, 12) : P(t * a, -b, 12), o ? P(a, t * b, 12) : P(t * a, b, 12), 'rgba(80,56,30,0.6)', 0.7); }
  });
}

// ── 스테인리스 볼라드 셋 (건널목 앞). o = 0: i 방향으로 줄 · 1: j 방향
function bollards(o: number): PropPic {
  return make(90, 50, 45, 34, (g, P) => {
    for (const s of [-0.35, 0, 0.35]) {
      const i = o ? 0 : s, j = o ? s : 0;
      const [x, y] = P(i, j, 0);
      ell(g, x + 1, y + 1, 4, 2, 'rgba(0,0,0,0.25)');
      post(g, P, i, j, 0, 15, 2, '#dfe4e8', '#8e969c');
      const [hx, hy] = P(i, j, 15);
      ell(g, hx, hy, 2, 1.4, '#f4f6f8');
      g.fillStyle = '#d8a020'; g.fillRect(Math.round(x - 2), Math.round(hy + 3), 4, 1);
    }
  });
}
