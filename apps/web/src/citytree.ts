/**
 * 203차 도시 가로수 — 서울 은행나무(seoulprop ginkgo)처럼: 갈라지며 가늘어지는 가지 위에 잎 덩이를 작은 점으로 찍은 들쭉날쭉한 수관.
 * 미리 구운 둥근 풍선 나무(솜사탕 같은 덩어리)와 밑동 가지가 똑같이 삐죽 나온 파리 나무를 대신한다. 도시마다 그 거리의 나무:
 *  · 뉴욕: 주엽나무(성글고 노란빛 초록 · 꽃병꼴) · 런던플라타너스(넓고 둥근 · 얼룩 껍질) · 핀오크(뾰족한 원뿔) — 쇠 울타리 두른 나무 구덩이
 *  · 파리: 가지치기한 플라타너스(네모 커튼꼴) · 자연꼴 플라타너스 · 마로니에(짙은 둥근 지붕 · 4~5월 흰 꽃촛대) — 둥근 무쇠 나무 덮개
 *  · 방콕: 비나무 ฉำฉา(우산처럼 넓고 납작 · 가지에 붙은 고사리) · 신목 보리수(공기뿌리 · 줄기에 감은 세 빛 천) · 라차프륵(3~5월 노란 꽃 송이가 늘어진다)
 *  · 홍콩: 반얀 細葉榕(짙고 둥근 · 공기뿌리 · 둥근 화단) · 목면 木棉(2~3월 잎 없이 붉은 꽃) · 야자(부두 쪽 · 마디 진 줄기 · 부채살 잎)
 * 겨울 나목 · 가을 단풍은 world 가 그대로 (bareTreeCanvas · autumnTreeCanvas) — 여기 그림은 초록 잎이라 단풍으로 바꿀 수 있다.
 */
import { seasonDate } from './clock.ts';
import type { PropPic } from './propgfx.ts';

type G = CanvasRenderingContext2D;
type Shape = 'round' | 'umbrella' | 'vase' | 'oval' | 'box' | 'cone';
type Base = 'guard' | 'parisgrate' | 'curb' | 'planter' | 'soil';
interface Spec {
  w: number; h: number; ax: number; ay: number;
  trunk: [number, number]; tw: number; bark: [string, string, string]; plane?: boolean;
  shape: Shape; rx: number; ry: number; up: number;
  cell: number; gap: number; rag: number; pal: [string, string, string, string];
  limbs: number; spread: number; len: number; clump: number; fill?: number;
  base: Base; roots?: boolean; ribbon?: boolean; ferns?: boolean;
  bloom?: { cols: string[]; months: number[]; amt: number; hang?: boolean; leafless?: boolean; candle?: boolean };
}

const hexRgb = (h: string): [number, number, number] => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const seeded = (n: number) => { let x = (n * 2654435761) >>> 0 || 1; return () => ((x = (Math.imul(x, 1664525) + 1013904223) >>> 0) / 4294967296); };
const hash = (a: number, b: number) => { let h = Math.imul(a + 1, 374761393) ^ Math.imul(b + 7, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const seg = (g: G, x0: number, y0: number, x1: number, y1: number, col: string, w: number) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
const ell = (g: G, x: number, y: number, rx: number, ry: number, col: string) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, Math.max(0.5, rx), Math.max(0.5, ry), 0, 0, Math.PI * 2); g.fill(); };

const SPECS: Record<string, Spec> = {
  // ── 뉴욕
  locust: { w: 150, h: 210, ax: 75, ay: 192, trunk: [58, 66], tw: 6, bark: ['#2e2a26', '#4a433c', '#625a50'], shape: 'vase', rx: 52, ry: 40, up: 26, cell: 2, gap: 0.16, rag: 0.34, pal: ['#40581a', '#617c22', '#8ca434', '#c0d064'], limbs: 4, spread: 0.55, len: 34, clump: 7, fill: 0.6, base: 'guard' },
  nyplane: { w: 160, h: 220, ax: 80, ay: 200, trunk: [52, 60], tw: 8, bark: ['#5e5848', '#8e8670', '#c6bea0'], plane: true, shape: 'round', rx: 58, ry: 46, up: 34, cell: 3, gap: 0.05, rag: 0.22, pal: ['#22401a', '#345c22', '#4c7c2e', '#74a44a'], limbs: 4, spread: 0.7, len: 34, clump: 12, base: 'guard' },
  pinoak: { w: 130, h: 224, ax: 65, ay: 206, trunk: [40, 48], tw: 6, bark: ['#2a2622', '#463e36', '#5e554a'], shape: 'cone', rx: 42, ry: 64, up: 50, cell: 3, gap: 0.04, rag: 0.24, pal: ['#1c3618', '#2c5020', '#406e2c', '#5e9244'], limbs: 5, spread: 0.85, len: 26, clump: 9, base: 'guard' },
  // ── 파리
  rideau: { w: 150, h: 236, ax: 75, ay: 216, trunk: [80, 88], tw: 10, bark: ['#5e5848', '#9a9076', '#d2c8a6'], plane: true, shape: 'box', rx: 48, ry: 40, up: 30, cell: 3, gap: 0.04, rag: 0.12, pal: ['#27461a', '#3a6426', '#548634', '#80b052'], limbs: 4, spread: 0.6, len: 30, clump: 9, base: 'parisgrate' },
  platane: { w: 160, h: 240, ax: 80, ay: 220, trunk: [84, 92], tw: 8, bark: ['#5e5848', '#9a9076', '#d2c8a6'], plane: true, shape: 'round', rx: 56, ry: 46, up: 34, cell: 3, gap: 0.06, rag: 0.24, pal: ['#2a481c', '#3e6a28', '#5a8c36', '#86b456'], limbs: 4, spread: 0.72, len: 34, clump: 12, base: 'parisgrate' },
  marron: { w: 150, h: 220, ax: 75, ay: 200, trunk: [56, 64], tw: 8, bark: ['#2e2622', '#4a3e34', '#64564a'], shape: 'round', rx: 54, ry: 48, up: 36, cell: 3, gap: 0.03, rag: 0.2, pal: ['#16301a', '#224626', '#326234', '#4e8448'], limbs: 4, spread: 0.7, len: 30, clump: 13, base: 'parisgrate', bloom: { cols: ['#fbf6ea', '#f4d8d0'], months: [4, 5], amt: 0.09, candle: true } },
  // ── 방콕
  raintree: { w: 190, h: 196, ax: 95, ay: 180, trunk: [40, 46], tw: 9, bark: ['#2e2a24', '#4c463c', '#6a6254'], shape: 'umbrella', rx: 84, ry: 34, up: 22, cell: 2, gap: 0.05, rag: 0.26, pal: ['#173418', '#244e20', '#376c2c', '#58923e'], limbs: 5, spread: 1.05, len: 40, clump: 10, fill: 0.86, base: 'curb', ferns: true },
  bodhi: { w: 170, h: 212, ax: 85, ay: 194, trunk: [44, 50], tw: 12, bark: ['#4a443c', '#6e665a', '#8e8676'], shape: 'round', rx: 64, ry: 50, up: 34, cell: 3, gap: 0.03, rag: 0.2, pal: ['#14301a', '#1f4624', '#2e6232', '#4a8646'], limbs: 5, spread: 0.85, len: 32, clump: 13, base: 'curb', roots: true, ribbon: true },
  goldshower: { w: 140, h: 206, ax: 70, ay: 190, trunk: [54, 62], tw: 6, bark: ['#3e3a32', '#5e584c', '#7c7464'], shape: 'oval', rx: 44, ry: 46, up: 34, cell: 2, gap: 0.08, rag: 0.28, pal: ['#2e4a1a', '#456a24', '#628c32', '#90b44e'], limbs: 4, spread: 0.6, len: 28, clump: 9, base: 'curb', bloom: { cols: ['#f2c414', '#ffe25a', '#d89a0a'], months: [3, 4, 5], amt: 0.14, hang: true } },
  // ── 홍콩
  banyan: { w: 170, h: 206, ax: 85, ay: 188, trunk: [38, 44], tw: 12, bark: ['#4e4a44', '#726c62', '#948c80'], shape: 'round', rx: 64, ry: 46, up: 30, cell: 3, gap: 0.03, rag: 0.2, pal: ['#122c16', '#1c4220', '#2a5c2c', '#447e40'], limbs: 5, spread: 0.9, len: 30, clump: 13, base: 'planter', roots: true },
  bombax: { w: 150, h: 236, ax: 75, ay: 216, trunk: [96, 104], tw: 8, bark: ['#5a5248', '#7c7466', '#9a9282'], shape: 'vase', rx: 50, ry: 36, up: 24, cell: 2, gap: 0.2, rag: 0.36, pal: ['#2c4a1c', '#406a26', '#5c8c34', '#88b456'], limbs: 4, spread: 0.78, len: 30, clump: 8, fill: 0.62, base: 'planter', bloom: { cols: ['#d8281e', '#f04a2a', '#a8140e'], months: [2, 3], amt: 0.5, leafless: true } },
};
/** 도시 · 그루 번호 → 나무 */
const KINDS: Record<string, string[]> = { // 그루 번호(0~5) → 나무: 거리마다 흔한 것을 더 자주
  nyc: ['locust', 'nyplane', 'locust', 'pinoak', 'nyplane', 'locust'],
  paris: ['rideau', 'rideau', 'platane', 'rideau', 'marron', 'rideau'], // 샹젤리제는 커튼꼴로 다듬은 플라타너스 줄
  bkk: ['raintree', 'goldshower', 'raintree', 'bodhi', 'goldshower', 'raintree'], // 신목(보리수)은 드물게
  hk: ['banyan', 'banyan', 'bombax', 'banyan', 'bombax', 'banyan'],
  dubai: ['datepalm', 'datepalm', 'datepalm', 'datepalm', 'datepalm', 'datepalm'], // 318차: 가늘고 높은 부채야자는 멀리서 흐린 막대처럼 보였다
  baba: ['raintree', 'banyan', 'raintree', 'fanpalm', 'raintree', 'banyan'], // 311차 바바오요: 광장의 그늘 넓은 나무
  // 230차 두바이: 대추야자(줄기에 잎자루 비늘 · 회녹색 깃꼴 잎 · 6~9월 주황 대추 송이) · 가늘고 높은 부채야자
};

const cache = new Map<string, PropPic>();
/** 그 도시 거리의 나무 한 그루 (v: 그루마다 다른 수 — 종류와 생김을 함께 고른다). 서울은 seoulprop 의 은행나무를 쓴다 */
export function cityTreePic(city: string, v: number, opts: { harbour?: boolean } = {}): PropPic | null {
  const list = KINDS[city];
  if (!list) return null;
  const m = seasonDate().m;
  const kind = opts.harbour && city === 'hk' ? (v % 3 === 2 ? 'banyan' : 'palm') : list[v % list.length]; // 부두 쪽은 야자 · 반얀
  const key = `${kind}:${v % 6}:${m}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const pic = kind === 'palm' ? palmPic(v) : kind === 'datepalm' ? datePalmPic(v, m) : kind === 'fanpalm' ? fanPalmPic(v) : leafTree(SPECS[kind], v, m);
  cache.set(key, pic);
  return pic;
}

function make(w: number, h: number, ax: number, ay: number, draw: (g: G) => void): PropPic {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d')!);
  return { canvas: c, ax: ax / w, ay: ay / h, txt: null };
}

/** 나무 발밑 (그루 둘레) */
function drawBase(g: G, b: Base, cx: number, cy: number, rnd: () => number) {
  const P = (i: number, j: number): [number, number] => [cx + (i - j) * 32, cy + (i + j) * 16];
  const quad = (a: number, fill: string, line?: string) => { const pts = [P(-a, -a), P(a, -a), P(a, a), P(-a, a)]; g.beginPath(); pts.forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fillStyle = fill; g.fill(); if (line) { g.strokeStyle = line; g.lineWidth = 1; g.stroke(); } };
  if (b === 'guard') { // 뉴욕: 흙 구덩이 · 낮은 검은 쇠 울타리 (모서리 기둥 넷 · 위 가로대)
    quad(0.42, '#3a2c22', '#55524e'); for (let k = 0; k < 14; k++) { const [x, y] = P(rnd() * 0.76 - 0.38, rnd() * 0.76 - 0.38); g.fillStyle = k % 3 ? '#4a3a2c' : '#5c6a34'; g.fillRect(Math.round(x), Math.round(y), 2, 1); }
    const corners: [number, number][] = [[-0.4, -0.4], [0.4, -0.4], [0.4, 0.4], [-0.4, 0.4]];
    const rail = (a: [number, number], c: [number, number]) => { const [x0, y0] = P(a[0], a[1]), [x1, y1] = P(c[0], c[1]); seg(g, x0, y0 - 9, x1, y1 - 9, '#1e2022', 1.4); for (let k = 1; k < 6; k++) { const t = k / 6; seg(g, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t - 9, '#2a2c2e', 0.8); } };
    rail(corners[0], corners[1]); rail(corners[3], corners[0]); // 뒤쪽 두 변 먼저
    return () => { rail(corners[1], corners[2]); rail(corners[2], corners[3]); for (const [i, j] of corners) { const [x, y] = P(i, j); g.fillStyle = '#16181a'; g.fillRect(Math.round(x) - 1, Math.round(y) - 11, 2, 11); } };
  }
  if (b === 'parisgrate') { // 파리: 둥근 무쇠 덮개 (가운데로 모이는 살)
    ell(g, cx, cy, 30, 15, '#2a2c2c'); ell(g, cx, cy, 27, 13.5, '#3c3f3f');
    g.strokeStyle = '#242626'; g.lineWidth = 1; for (let k = 0; k < 16; k++) { const a = (k / 16) * Math.PI * 2; g.beginPath(); g.moveTo(cx + Math.cos(a) * 8, cy + Math.sin(a) * 4); g.lineTo(cx + Math.cos(a) * 26, cy + Math.sin(a) * 13); g.stroke(); }
    g.strokeStyle = '#555a5a'; g.beginPath(); g.ellipse(cx, cy, 18, 9, 0, 0, Math.PI * 2); g.stroke(); ell(g, cx, cy, 7, 3.5, '#2a2018');
    return null;
  }
  if (b === 'curb') { // 방콕: 낮은 시멘트 턱 · 흙 · 낙엽
    quad(0.46, '#9a948a', '#6e6a62'); quad(0.38, '#4a3a2a'); for (let k = 0; k < 10; k++) { const [x, y] = P(rnd() * 0.7 - 0.35, rnd() * 0.7 - 0.35); g.fillStyle = k % 2 ? '#7a5a2a' : '#6a7a34'; g.fillRect(Math.round(x), Math.round(y), 2, 1); }
    const [x0, y0] = P(-0.46, 0.46), [x1, y1] = P(0.46, 0.46), [x2, y2] = P(0.46, -0.46);
    g.fillStyle = '#7e7970'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.lineTo(x1, y1 + 3); g.lineTo(x0, y0 + 3); g.closePath(); g.fill();
    g.fillStyle = '#6a665e'; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.lineTo(x2, y2 + 3); g.lineTo(x1, y1 + 3); g.closePath(); g.fill();
    return null;
  }
  if (b === 'planter') { // 홍콩: 둥근 화강석 화단 (높이 · 덤불)
    const H = 10;
    ell(g, cx, cy + 2, 32, 15, 'rgba(0,0,0,0.18)');
    g.fillStyle = '#9c9890'; g.fillRect(cx - 30, cy - H, 60, H); ell(g, cx, cy, 30, 14, '#8a867e'); ell(g, cx, cy - H, 30, 14, '#b4b0a6'); ell(g, cx, cy - H, 26, 12, '#3a2e22');
    g.fillStyle = '#a8a49a'; g.fillRect(cx - 30, cy - H, 4, H);
    for (let k = 0; k < 7; k++) { const a = (k / 7) * Math.PI * 2 + rnd(), x = cx + Math.cos(a) * 18, y = cy - H + Math.sin(a) * 7; ell(g, x, y - 3, 6, 4, k % 2 ? '#2e5a26' : '#3e7232'); ell(g, x - 1.5, y - 4.5, 2.5, 1.6, '#5e9244'); }
    return null;
  }
  ell(g, cx, cy, 8, 4, '#2a2018');
  return null;
}

/** 잎 나무 한 그루 (은행나무 그림 방식을 일반화) — 수관은 가지 끝마다 맺힌 잎 뭉치(작은 타원)들이 모여 이룬다: 윤곽이 울퉁불퉁하고, 뭉치 사이로 가지가 비친다 */
function leafTree(S: Spec, v: number, month: number): PropPic {
  return make(S.w, S.h, S.ax, S.ay, (g) => {
    const rnd = seeded(v * 131 + S.w * 7 + S.h);
    const cx = S.ax, cy = S.ay;
    const bloomNow = !!S.bloom && S.bloom.months.includes(month);
    const leafless = bloomNow && !!S.bloom?.leafless;
    ell(g, cx + 12, cy + 3, S.rx * 0.62, S.rx * 0.22, 'rgba(0,0,0,0.13)'); // 그늘
    const front = drawBase(g, S.base, cx, cy, rnd);
    const TH = S.trunk[0] + Math.round(rnd() * (S.trunk[1] - S.trunk[0]));
    const lean = (rnd() - 0.5) * 4;
    const tx = cx + lean, ty = cy - TH;
    // 줄기 (왼쪽 밝게 · 오른쪽 어둡게 · 위로 가늘게)
    const tw = S.tw, tt = Math.max(2, tw * 0.6);
    g.fillStyle = S.bark[0]; g.beginPath(); g.moveTo(cx - tw / 2, cy - 1); g.lineTo(cx + tw / 2, cy - 1); g.lineTo(tx + tt / 2, ty); g.lineTo(tx - tt / 2, ty); g.closePath(); g.fill();
    g.fillStyle = S.bark[1]; g.beginPath(); g.moveTo(cx - tw / 2, cy - 1); g.lineTo(cx, cy - 1); g.lineTo(tx, ty); g.lineTo(tx - tt / 2, ty); g.closePath(); g.fill();
    if (S.roots || S.tw >= 10) for (const sd of [-1, 1]) { g.fillStyle = S.bark[0]; g.beginPath(); g.moveTo(cx + sd * tw * 0.4, cy - 10); g.quadraticCurveTo(cx + sd * tw * 0.7, cy - 2, cx + sd * tw * 1.05, cy); g.lineTo(cx + sd * tw * 0.3, cy); g.closePath(); g.fill(); } // 밑동 버팀뿌리
    if (S.plane) for (let k = 0; k < 18; k++) { const u = rnd(), y = cy - 2 - u * TH, w = tw - (tw - tt) * u; g.fillStyle = [S.bark[2], '#b8b48a', '#7c7a5a', '#e2dcc0'][k % 4]; g.globalAlpha = 0.85; g.fillRect(Math.round(cx + lean * u - w / 2 + rnd() * w * 0.7), Math.round(y), 2 + Math.round(rnd() * 2), 2 + Math.round(rnd() * 3)); g.globalAlpha = 1; } // 얼룩 껍질
    else for (let k = 0; k < 6; k++) { g.fillStyle = 'rgba(20,14,10,0.45)'; g.fillRect(Math.round(cx - tw / 4 + (k % 2)), Math.round(cy - 8 - k * TH / 7), 2, 1); }
    if (S.ribbon) { // 신목: 세 빛 천을 줄기에 감는다 (분홍 · 노랑 · 초록) · 매듭 끝이 늘어진다
      const yb = cy - 22;
      ([['#e8508a', 0], ['#f2c832', 5], ['#3aa65a', 10]] as [string, number][]).forEach(([col, dy]) => { g.fillStyle = col; g.fillRect(Math.round(cx - tw / 2 - 1), Math.round(yb - dy), tw + 2, 4); g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(Math.round(cx + tw / 4), Math.round(yb - dy), Math.ceil(tw / 4) + 1, 4); });
      g.fillStyle = '#e8508a'; g.fillRect(Math.round(cx + tw / 2), yb + 3, 2, 8); g.fillStyle = '#f2c832'; g.fillRect(Math.round(cx + tw / 2 + 2), yb - 2, 2, 7);
    }
    // 수관 틀 (모양마다) — 수관 그림판 안 좌표
    const CW = S.w, CH = Math.round(S.ry * 2 + 26);
    const ox = Math.round(tx - CW / 2), oy = Math.round(ty - S.up - CH / 2);
    const ccx = CW / 2, ccy = CH / 2, rx = S.rx, ry = S.ry;
    const env = (x: number, y: number): boolean => {
      const nx = (x - ccx) / rx, ny = (y - ccy) / ry;
      if (S.shape === 'box') { const dx = Math.abs(x - ccx) - (rx - 9), dy = Math.abs(y - ccy) - (ry - 9); return Math.hypot(Math.max(0, dx), Math.max(0, dy)) <= 9; }
      if (S.shape === 'umbrella') return ny <= 0.5 && nx * nx + ny * ny <= 1;
      if (S.shape === 'vase') { const t = (1 - ny) / 2; return ny >= -1 && ny <= 1 && Math.abs(nx) <= 0.42 + 0.58 * Math.sqrt(Math.max(0, t)) && (ny > -0.55 || nx * nx + ((ny + 0.55) / 0.45) ** 2 <= 1); }
      if (S.shape === 'cone') { const t = (ny + 1) / 2; return ny >= -1 && ny <= 1 && Math.abs(nx) <= 0.16 + 0.84 * t && (ny < 0.7 || nx * nx + ((ny - 0.7) / 0.3) ** 2 <= 1); }
      return nx * nx + ny * ny <= 1;
    };
    // 가지 (수관 틀 안으로 자란다)
    const segs: [number, number, number, number, number][] = [];
    const branch = (x: number, y: number, ang: number, len: number, w: number, depth: number) => {
      const x1 = x + Math.sin(ang) * len, y1 = y - Math.cos(ang) * len;
      segs.push([x, y, x1, y1, w]);
      if (depth <= 0) return;
      const n = depth > 2 ? 2 : 2 + (rnd() < 0.45 ? 1 : 0);
      for (let k = 0; k < n; k++) branch(x1, y1, ang + (k - (n - 1) / 2) * 0.58 + (rnd() - 0.5) * 0.3, len * (0.64 + rnd() * 0.12), w * 0.66, depth - 1);
    };
    branch(tx, ty, (rnd() - 0.5) * 0.12, S.len * 0.9, tt * 0.9, 3);
    for (let k = 0; k < S.limbs; k++) { const a = (k / (S.limbs - 1) - 0.5) * 2 * S.spread + (rnd() - 0.5) * 0.2; branch(tx, ty + 4 - rnd() * 8, a, S.len * (0.7 + rnd() * 0.25), tt * 0.75, 3); }
    // 잎 뭉치: 가지 끝마다 하나 + 틀 안을 고루 채우는 것
    const rC = S.clump, clumps: [number, number, number][] = [], fill = S.fill ?? 0.92;
    // 틀을 고루 덮는 뭉치 (엇갈린 격자 · 흔들림 · 군데군데 빠짐 — 빠진 자리로 가지가 비친다)
    for (let row = 0, y = ccy - ry + rC * 0.5; y <= ccy + ry; y += rC * 1.05, row++) for (let x = ccx - rx + (row % 2 ? rC * 0.6 : 0); x <= ccx + rx; x += rC * 1.2) {
      const jx = x + (rnd() - 0.5) * rC * 0.7, jy = y + (rnd() - 0.5) * rC * 0.6;
      if (env(jx, jy) && rnd() < fill) clumps.push([jx, jy, rC * (0.7 + rnd() * 0.5)]);
    }
    // 가지 끝의 뭉치 몇 (윤곽이 들쭉날쭉하게)
    for (const [, , x1, y1, w] of segs) if (w < 1.7 && rnd() < 0.35) { const lx = x1 - ox, ly = y1 - oy; if (env(lx, ly)) clumps.push([lx, ly - 2, rC * (0.6 + rnd() * 0.45)]); }
    clumps.sort((a, b) => a[1] - b[1]); // 뒤(위)에서 앞(아래)으로 — 아래 뭉치가 위 뭉치를 덮는다
    const owner = (x: number, y: number): number => { // 이 점을 덮는 가장 앞의 뭉치 (없으면 -1)
      for (let n = clumps.length - 1; n >= 0; n--) { const [lx, ly, r] = clumps[n]; if (((x - lx) / r) ** 2 + ((y - ly) / (r * 0.86)) ** 2 <= 1) return n; }
      return -1;
    };
    const envL = (x: number, y: number) => env(ccx + (x - ccx) / 1.14, ccy + (y - ccy) / 1.14); // 뭉치가 틀 밖으로 조금 부풀 수 있게 (윤곽이 울퉁불퉁)
    const inside = (x: number, y: number) => S.shape === 'box' ? env(x, y) : envL(x, y) && owner(x, y) >= 0;
    // 잎이 있으면 수관 밖으로 삐져나온 잔가지는 지운다 (밑동 가까이 아래로 비치는 가지만 남긴다) · 꽃만 피는 철(목면)은 가지를 다 보인다
    const kept = leafless ? segs : segs.filter(([x0, , x1, y1]) => env(x1 - ox, y1 - oy) || (y1 > oy + ccy + ry * 0.4 && Math.abs(x1 - tx) < rx * 0.35 && Math.abs(x0 - tx) < rx * 0.35));
    for (const [x0, y0, x1, y1, w] of kept) seg(g, x0, y0, x1, y1, S.bark[0], Math.max(0.8, w));
    for (const [x0, y0, x1, y1, w] of kept) if (w >= 1.6) seg(g, x0 - w * 0.25, y0, x1 - w * 0.25, y1, S.bark[1], Math.max(0.6, w * 0.35));
    // 공기뿌리 (반얀 · 보리수): 수관 아래에서 가늘게 늘어진다 — 몇 가닥은 땅에 닿아 기둥이 된다
    if (S.roots) for (let k = 0; k < 14; k++) {
      const x = tx + (rnd() - 0.5) * rx * 1.3, y0 = oy + ccy + ry * (0.3 + rnd() * 0.3), long = rnd() < 0.3, y1 = long ? cy - 2 - rnd() * 4 : y0 + 14 + rnd() * 26;
      seg(g, x, y0, x + (rnd() - 0.5) * 3, y1, k % 3 ? '#5e564a' : '#423a32', long ? 1.4 : 0.8);
    }
    if (leafless) { // 2~3월 목면: 잎 없이 붉은 꽃만 가지 끝에
      const cols = S.bloom!.cols;
      for (const [, , x1, y1, w] of segs) if (w < 2.2) for (let k = 0; k < 3; k++) { const fx = x1 + (rnd() - 0.5) * 5, fy = y1 + (rnd() - 0.5) * 4; g.fillStyle = cols[k % cols.length]; g.fillRect(Math.round(fx), Math.round(fy), 2, 2); g.fillStyle = '#ffd27a'; if (rnd() < 0.3) g.fillRect(Math.round(fx), Math.round(fy), 1, 1); }
      front?.();
      return;
    }
    // 수관: 점마다 그 점을 덮은 뭉치 안의 자리로 밝기를 정한다 (뭉치마다 왼쪽 위가 밝고 · 뒤 뭉치와 닿는 가장자리는 어둡다)
    const c2 = document.createElement('canvas'); c2.width = CW; c2.height = CH;
    const g2 = c2.getContext('2d')!;
    const img = g2.createImageData(CW, CH);
    const cols = S.pal.map(hexRgb);
    const hh = (a: number, b: number) => hash(a * 7 + v * 131 + S.w, b * 13 + 5);
    const own = new Int16Array(CW * CH).fill(-1);
    for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) if (S.shape === 'box' ? env(x, y) : envL(x, y)) own[y * CW + x] = owner(x, y);
    const isIn = (x: number, y: number) => x >= 0 && y >= 0 && x < CW && y < CH && (S.shape === 'box' ? env(x, y) : own[y * CW + x] >= 0);
    for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) {
      if (!isIn(x, y)) continue;
      let edge = 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [2, 0], [-2, 0], [0, 2], [0, -2]]) if (!isIn(x + dx, y + dy)) edge++;
      if (edge && hh(x, y) < S.rag + edge * 0.06) continue; // 들쭉날쭉한 가장자리
      const cs = S.cell, cxl = Math.floor(x / cs), cyl = Math.floor(y / cs);
      if (hh(cxl + 50, cyl + 50) < S.gap && !edge) continue; // 군데군데 틈 (가지가 비친다)
      const n = own[y * CW + x];
      const gx = (x - ccx) / rx, gy = (y - ccy) / ry;
      let val = 0.46 - 0.18 * gx - 0.26 * gy; // 수관 전체: 왼쪽 위에서 빛
      if (n >= 0) {
        const [lx, ly, r] = clumps[n], qx = (x - lx) / r, qy = (y - ly) / (r * 0.86);
        val += 0.24 - 0.26 * qx - 0.34 * qy - 0.16 * (qx * qx + qy * qy); // 뭉치 하나: 볼록
        const up = y > 0 ? own[(y - 1) * CW + x] : -1;
        if (up >= 0 && up !== n && clumps[up][1] < ly) val += 0.14; // 앞 뭉치의 윗가장자리 (빛받이)
        const dn = y + 1 < CH ? own[(y + 1) * CW + x] : -1;
        if (dn >= 0 && dn !== n && clumps[dn][1] > ly) val -= 0.18; // 앞 뭉치 아래로 드리운 그늘
      }
      if (S.shape === 'box') val += 0.1 - Math.max(0, gy) * 0.3; // 네모 수관: 윗면 밝게 · 아랫면 그늘
      val += (hh(cxl, cyl) - 0.5) * 0.18 + (hh(x, y) - 0.5) * 0.14;
      const k = val < 0.3 ? 0 : val < 0.5 ? 1 : val < 0.7 ? 2 : 3;
      const o = (y * CW + x) * 4;
      img.data[o] = cols[k][0]; img.data[o + 1] = cols[k][1]; img.data[o + 2] = cols[k][2]; img.data[o + 3] = 255;
    }
    g2.putImageData(img, 0, 0);
    // 꽃 (그 달에만): 흰 촛대(마로니에) · 늘어진 노란 송이(라차프륵) · 점
    if (bloomNow && S.bloom) {
      const B = S.bloom;
      for (const [lx, ly, r] of clumps) {
        if (rnd() > B.amt * 4) continue;
        if (B.hang) { for (let c = 0; c < 1 + Math.floor(rnd() * 3); c++) { const x = Math.round(lx + (rnd() - 0.5) * r), y0 = Math.round(ly + r * 0.5), L = 5 + Math.floor(rnd() * 6); for (let k = 0; k < L; k++) { g2.fillStyle = B.cols[(k + c) % B.cols.length]; g2.fillRect(x + (k > L / 2 ? 1 : 0), y0 + k, k < 2 ? 1 : 2, 1); } } }
        else if (B.candle) { const x = Math.round(lx - r * 0.3 + rnd() * r * 0.5), y = Math.round(ly - r * 0.45); g2.fillStyle = B.cols[1]; g2.fillRect(x, y + 2, 3, 3); g2.fillStyle = B.cols[0]; g2.fillRect(x, y, 3, 3); g2.fillRect(x + 1, y - 2, 1, 2); }
        else for (let k = 0; k < 4; k++) { g2.fillStyle = B.cols[k % B.cols.length]; g2.fillRect(Math.round(lx + (rnd() - 0.5) * r), Math.round(ly + (rnd() - 0.5) * r), 2, 2); }
      }
    }
    g.drawImage(c2, ox, oy);
    // 비나무: 굵은 가지에 붙어 자란 고사리 · 착생 식물 (수관 아래 가장자리)
    if (S.ferns) for (const [x0, y0, x1, y1, w] of kept) if (w >= 2.5 && rnd() < 0.6) { const fx = (x0 + x1) / 2, fy = (y0 + y1) / 2; for (let k = 0; k < 5; k++) { g.fillStyle = k % 2 ? '#4a8a34' : '#6aa844'; g.fillRect(Math.round(fx - 3 + k * 1.5), Math.round(fy - 2 - (k % 3)), 2, 1); } }
    front?.();
  });
}

/** 홍콩 부두의 야자: 마디 진 가는 줄기가 살짝 휘고 · 위에 부채살 잎 (잎줄기마다 작은 잎을 점으로) */
function palmPic(v: number): PropPic {
  return make(130, 230, 65, 212, (g) => {
    const rnd = seeded(v * 77 + 5);
    const cx = 65, cy = 212;
    drawBase(g, 'planter', cx, cy, rnd);
    const H = 150 + Math.round(rnd() * 26), bend = (rnd() < 0.5 ? -1 : 1) * (6 + rnd() * 8);
    const at = (t: number): [number, number] => [cx + bend * t * t, cy - 10 - H * t];
    for (let k = 0; k < 60; k++) { // 줄기: 마디마다 밝고 어둡게
      const t0 = k / 60, t1 = (k + 1) / 60, [x0, y0] = at(t0), [x1, y1] = at(t1), w = 6.5 - t0 * 2.2;
      seg(g, x0, y0, x1, y1, k % 4 === 0 ? '#6a5e4a' : '#8e826a', w);
      if (k % 4 !== 0) seg(g, x0 - w * 0.28, y0, x1 - w * 0.28, y1, '#aea288', w * 0.3);
    }
    const [hx, hy] = at(1);
    // 잎: 뒤쪽 잎 먼저 (어둡게) → 앞쪽 (밝게)
    const fronds: [number, number][] = [];
    for (let k = 0; k < 11; k++) fronds.push([(k / 11) * Math.PI * 2 + rnd() * 0.3, 0.8 + rnd() * 0.35]);
    fronds.sort((a, b) => Math.sin(a[0]) - Math.sin(b[0]));
    for (const [a, s] of fronds) {
      const back = Math.sin(a) < 0, L = 46 * s, dx = Math.cos(a), dy = Math.sin(a) * 0.45;
      const pts: [number, number][] = [];
      for (let k = 0; k <= 12; k++) { const t = k / 12; pts.push([hx + dx * L * t, hy + dy * L * t - Math.sin(t * Math.PI) * 10 * s + t * t * 16]); }
      const [d0, d1, d2] = back ? ['#244a22', '#30602a', '#3e7432'] : ['#2e5e28', '#4a8a36', '#6aac4a'];
      for (let k = 0; k < 12; k++) seg(g, pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], '#3e5a22', 1);
      for (let k = 1; k < 12; k++) { const [px, py] = pts[k], ln = (1 - Math.abs(k / 12 - 0.45)) * 7; for (const sd of [-1, 1]) { const ex = px + (-dy) * sd * ln * 0.9, ey = py + dx * sd * ln * 0.5 + ln * 0.6; seg(g, px, py, ex, ey, k % 3 ? d1 : d2, 1.2); g.fillStyle = d0; g.fillRect(Math.round(ex), Math.round(ey), 1, 1); } }
    }
    ell(g, hx, hy + 2, 4, 3, '#5a4a2a'); // 열매 송이
  });
}
/** 230차 대추야자: 굵고 곧은 줄기에 잘라 낸 잎자루가 비늘처럼 엇갈려 박혔다 · 회녹색 깃꼴 잎이 둥글게 퍼지고 아래 잎은 처진다 ·
 *  6~9월엔 잎 아래로 주황 · 붉은 대추 송이가 늘어진다 (두바이 해변 길 · 팜 잎 사이) */
function datePalmPic(v: number, m: number): PropPic {
  return make(150, 236, 75, 218, (g) => {
    const rnd = seeded(v * 131 + 9);
    const cx = 75, cy = 218;
    drawBase(g, 'soil', cx, cy, rnd);
    const H = 128 + Math.round(rnd() * 30), lean = (rnd() - 0.5) * 6;
    const at = (t: number): [number, number] => [cx + lean * t, cy - 6 - H * t];
    for (let k = 0; k < 34; k++) { // 줄기: 잎자루 비늘 (엇갈린 마름모)
      const t0 = k / 34, [x, y] = at(t0), w = 8.5 - t0 * 1.5;
      g.fillStyle = k % 2 ? '#8a6a44' : '#7a5c3a'; g.fillRect(Math.round(x - w), Math.round(y - 4), Math.round(w * 2), 5);
      g.fillStyle = '#a8865a'; g.fillRect(Math.round(x - w + (k % 2 ? 2 : 0)), Math.round(y - 4), Math.round(w * 0.9), 2);
      g.fillStyle = '#5a4228'; g.fillRect(Math.round(x + (k % 2 ? -w : w - 3)), Math.round(y - 2), 3, 2);
    }
    const [hx, hy] = at(1);
    if (m >= 6 && m <= 9) for (let k = 0; k < 4; k++) { // 대추 송이
      const a = (k / 4) * Math.PI * 2 + 0.4, bx = hx + Math.cos(a) * 9, by = hy + 8 + Math.abs(Math.sin(a)) * 3;
      seg(g, hx, hy + 4, bx, by + 10, '#c8a040', 1);
      for (let q = 0; q < 9; q++) ell(g, bx + (q % 3) * 2.4 - 2.4, by + 10 + Math.floor(q / 3) * 2.6, 1.6, 1.4, q % 2 ? '#e07a1a' : '#c0501a');
    }
    const fronds: [number, number, number][] = [];
    for (let k = 0; k < 16; k++) fronds.push([(k / 16) * Math.PI * 2 + rnd() * 0.25, 0.75 + rnd() * 0.4, k < 5 ? 1 : 0]);
    fronds.sort((a, b) => Math.sin(a[0]) - Math.sin(b[0]));
    for (const [a, sc, old] of fronds) {
      const back = Math.sin(a) < 0, L = 54 * sc, dx = Math.cos(a), dy = Math.sin(a) * 0.42, droop = old ? 34 : 20;
      const pts: [number, number][] = [];
      for (let k = 0; k <= 12; k++) { const t = k / 12; pts.push([hx + dx * L * t, hy + dy * L * t - Math.sin(t * Math.PI * 0.8) * 12 * sc + t * t * droop]); }
      const [d0, d1, d2] = old ? ['#7a6a3a', '#9a8a4a', '#b0a060'] : back ? ['#3a5232', '#4a6a40', '#5a7a4e'] : ['#46623a', '#6a8a5a', '#8aa878'];
      for (let k = 0; k < 12; k++) seg(g, pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], '#5a6a3a', 1.2);
      for (let k = 1; k < 12; k++) { const [px, py] = pts[k], ln = (1 - Math.abs(k / 12 - 0.4)) * 8; for (const sd of [-1, 1]) { const ex = px + (-dy) * sd * ln, ey = py + dx * sd * ln * 0.45 + ln * 0.55; seg(g, px, py, ex, ey, k % 3 ? d1 : d2, 1.1); g.fillStyle = d0; g.fillRect(Math.round(ex), Math.round(ey), 1, 1); } }
    }
    ell(g, hx, hy + 1, 5, 3.5, '#6a5a30');
  });
}
/** 230차 부채야자(워싱토니아): 아주 가늘고 높은 회갈색 줄기 · 꼭대기에 작은 부채 잎 다발 · 아래로 마른 잎 치마 */
function fanPalmPic(v: number): PropPic {
  return make(110, 276, 55, 258, (g) => {
    const rnd = seeded(v * 57 + 3);
    const cx = 55, cy = 258;
    drawBase(g, 'soil', cx, cy, rnd);
    const H = 196 + Math.round(rnd() * 28), bend = (rnd() < 0.5 ? -1 : 1) * (2 + rnd() * 5);
    const at = (t: number): [number, number] => [cx + bend * t * t, cy - 6 - H * t];
    for (let k = 0; k < 70; k++) { const t0 = k / 70, t1 = (k + 1) / 70, [x0, y0] = at(t0), [x1, y1] = at(t1), w = 5.5 - t0 * 2.4; seg(g, x0, y0, x1, y1, k % 5 === 0 ? '#7a6e5e' : '#9a8e7a', w); seg(g, x0 - w * 0.25, y0, x1 - w * 0.25, y1, '#b4aa96', w * 0.25); }
    const [hx, hy] = at(1);
    for (let k = 0; k < 9; k++) { const a = -Math.PI / 2 + (k - 4) * 0.32; seg(g, hx, hy + 6, hx + Math.cos(a) * 10, hy + 22 + Math.abs(k - 4), '#8a7650', 2); } // 마른 잎 치마
    for (let k = 0; k < 11; k++) {
      const a = (k / 11) * Math.PI * 2 + rnd() * 0.3, L = 17 + rnd() * 5, ex = hx + Math.cos(a) * L, ey = hy - 4 + Math.sin(a) * L * 0.55;
      seg(g, hx, hy, ex, ey, '#5a7a3a', 1.2);
      for (let q = -3; q <= 3; q++) { const b = a + q * 0.12; seg(g, ex, ey, ex + Math.cos(b) * 9, ey + Math.sin(b) * 6, q % 2 ? '#4e7034' : '#6a9046', 1); }
    }
  });
}
/** 개발 화면: 나무 하나를 그 달로 */
export const treeTest = (k: string, v: number, m: number): PropPic => (k === 'palm' ? palmPic(v) : leafTree(SPECS[k], v, m));
