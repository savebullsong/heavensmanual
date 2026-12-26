/**
 * 318차 배 — 선체를 정말로 깎아 만든다: 늑골(단면)을 배 길이로 이어 붙인 몸통에 선실 · 난간 · 돛대를 얹고, 네 방향 어디서 봐도 같은 배로 그린다.
 *  (128차 삼판 · 230차까지 두바이 부두에도 떠 있던 나무 거룻배와 돛단배를 갈았다 — 두바이 마리나에는 흰 요트 · 쾌속정 · 쌍동선 · 고무보트 · 나무 다우 · 나룻배 아브라)
 *
 *  좌표: u = 배 길이(+ 뱃머리) · v = 배 너비(+ 뱃머리를 볼 때 오른쪽) · z = 높이(화소). 1칸 = 32화소 높이로 친다. dir 0 +i · 1 +j · 2 -i · 3 -j
 */
import type { PropPic } from './propgfx.ts';

type G = CanvasRenderingContext2D;
type V3 = [number, number, number];
type RGB = [number, number, number];
export type BoatKind = 'yl' | 'ym' | 'ys' | 'sp' | 'rib' | 'sail' | 'cat' | 'dhow' | 'abra';
/** [길이, 너비] (칸) — 지도 손질(tools/dubai-gen/fix318.py)의 자리 셈과 같은 값 */
export const BOAT_SIZE: Record<BoatKind, [number, number]> = { yl: [5.2, 1.5], ym: [3.9, 1.2], ys: [2.9, 0.98], sp: [2.1, 0.78], rib: [1.8, 0.74], sail: [3.3, 1.0], cat: [3.5, 1.75], dhow: [4.7, 1.5], abra: [2.7, 1.0] };

const rgb = (h: string): RGB => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const css = (c: RGB, k: number, a = 1) => { const f = (v: number) => Math.round(Math.max(0, Math.min(255, k > 1 ? v + (255 - v) * (k - 1) : v * k))); return a >= 1 ? `rgb(${f(c[0])},${f(c[1])},${f(c[2])})` : `rgba(${f(c[0])},${f(c[1])},${f(c[2])},${a})`; };
const LIGHT: V3 = (() => { const l: V3 = [-0.42, 0.5, 0.76], n = Math.hypot(...l); return [l[0] / n, l[1] / n, l[2] / n]; })();

interface Face { p: V3[]; col: RGB; flat?: number; a?: number; bias: number; two?: boolean }
interface Line { a: V3; b: V3; col: string; w: number; bias: number }
/** 면 · 선을 모아 뒤에서부터 칠한다 */
class Mesh {
  faces: Face[] = []; lines: Line[] = [];
  constructor(readonly dir: number) {}
  /** 배 좌표 → 땅 좌표 */
  w(p: V3): V3 { const [u, v, z] = p; return this.dir === 0 ? [u, v, z] : this.dir === 1 ? [-v, u, z] : this.dir === 2 ? [-u, -v, z] : [v, -u, z]; }
  f(p: V3[], col: string, o: { flat?: number; a?: number; bias?: number; two?: boolean } = {}) { this.faces.push({ p: p.map((q) => this.w(q)), col: rgb(col), flat: o.flat, a: o.a, bias: o.bias ?? 0, two: o.two }); }
  l(a: V3, b: V3, col: string, w = 1, bias = 0.05) { this.lines.push({ a: this.w(a), b: this.w(b), col, w, bias }); }
  /** 상자 (뱃머리 쪽 · 고물 쪽 벽을 기울일 수 있다) — 옆벽에 유리 띠 */
  cabin(u0: number, u1: number, hw: number, z0: number, z1: number, o: { nose?: number; tail?: number; tuck?: number; col?: string; glass?: [number, number] | null; roof?: string; mull?: number; gcol?: string; bias?: number } = {}) {
    const nose = o.nose ?? 0.25, tail = o.tail ?? 0.05, tk = o.tuck ?? 0.06, col = o.col ?? '#f6f5f1', b = o.bias ?? 0, G0 = o.gcol ?? '#1b2a38', ht = hw - tk;
    const at = (t: number, s: 1 | -1, end: 0 | 1): V3 => [end ? u1 - nose * t : u0 + tail * t, s * (hw - tk * t), z0 + (z1 - z0) * t];
    const band = (t0: number, t1: number, c: string, fl?: number) => {
      const n = Math.max(1, Math.round((u1 - u0) / 0.4));
      for (const s of [1, -1] as const) for (let k = 0; k < n; k++) { const L = (t: number, q: number): V3 => { const a = at(t, s, 0), z = at(t, s, 1); return [a[0] + (z[0] - a[0]) * q, a[1], a[2]]; }; this.f([L(t0, k / n), L(t0, (k + 1) / n), L(t1, (k + 1) / n), L(t1, k / n)], c, { flat: fl, bias: b }); }
      this.f([at(t0, 1, 1), at(t0, -1, 1), at(t1, -1, 1), at(t1, 1, 1)], c, { flat: fl, bias: b }); this.f([at(t0, 1, 0), at(t0, -1, 0), at(t1, -1, 0), at(t1, 1, 0)], c, { flat: fl, bias: b });
    };
    const g = o.glass === undefined ? [0.34, 0.8] : o.glass;
    if (g) { band(0, g[0], col); band(g[0], g[1], G0); band(g[1], 1, col); } else band(0, 1, col);
    if (g) for (const s of [1, -1] as const) for (let k = 1; k <= (o.mull ?? 0); k++) { const q = k / ((o.mull ?? 0) + 1), a0 = at(g[0], s, 0), a1 = at(g[0], s, 1), c0 = at(g[1], s, 0), c1 = at(g[1], s, 1); this.l([a0[0] + (a1[0] - a0[0]) * q, a0[1], a0[2]], [c0[0] + (c1[0] - c0[0]) * q, c0[1], c0[2]], '#e9eaea', 1, b + 0.04); }
    const n = Math.max(1, Math.round((u1 - u0) / 0.5)), a = u0 + tail, z = u1 - nose;
    for (let k = 0; k < n; k++) this.f([[a + ((z - a) * k) / n, ht, z1], [a + ((z - a) * (k + 1)) / n, ht, z1], [a + ((z - a) * (k + 1)) / n, -ht, z1], [a + ((z - a) * k) / n, -ht, z1]], o.roof ?? '#fbfaf6', { bias: b + 0.02 });
  }
  paint(g: G, ax: number, ay: number) {
    const P = (p: V3): [number, number] => [ax + (p[0] - p[1]) * 32, ay + (p[0] + p[1]) * 16 - p[2]];
    const items: { d: number; go: () => void }[] = [];
    for (const f of this.faces) {
      const [A, B, C] = f.p, e1: V3 = [B[0] - A[0], B[1] - A[1], (B[2] - A[2]) / 32], e2: V3 = [C[0] - A[0], C[1] - A[1], (C[2] - A[2]) / 32];
      let n: V3 = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]]; const l = Math.hypot(...n) || 1; n = [n[0] / l, n[1] / l, n[2] / l];
      let c: V3 = [0, 0, 0]; for (const q of f.p) c = [c[0] + q[0] / f.p.length, c[1] + q[1] / f.p.length, c[2] + q[2] / f.p.length];
      // 바깥쪽을 보게: 가운데 줄에서 멀어지는 쪽 (윗면은 위로)
      if (Math.abs(n[2]) > 0.8 ? n[2] < 0 : n[0] * c[0] + n[1] * c[1] + n[2] * 0.2 < 0) n = [-n[0], -n[1], -n[2]];
      if (!f.two && n[0] + n[1] + n[2] <= 0.002) continue;
      const lam = Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]), k = f.flat ?? 0.66 + 0.45 * lam;
      items.push({ d: c[0] + c[1] + c[2] / 32 + f.bias, go: () => { g.beginPath(); f.p.forEach((q, m) => { const [x, y] = P(q); if (m) g.lineTo(x, y); else g.moveTo(x, y); }); g.closePath(); const s = css(f.col, k, f.a ?? 1); g.fillStyle = s; g.fill(); if (!f.a || f.a >= 1) { g.strokeStyle = s; g.lineWidth = 0.7; g.stroke(); } } });
    }
    for (const q of this.lines) items.push({ d: (q.a[0] + q.b[0] + q.a[1] + q.b[1]) / 2 + (q.a[2] + q.b[2]) / 64 + q.bias, go: () => { const [x0, y0] = P(q.a), [x1, y1] = P(q.b); g.strokeStyle = q.col; g.lineWidth = q.w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); } });
    items.sort((a, b) => a.d - b.d).forEach((q) => q.go());
  }
}

interface Hull { L: number; B: number; H: number; /** 뱃머리가 들리는 높이 */ bow: number; /** 고물이 들리는 높이 */ stern?: number; col: string; boot: string; band?: string; deck: string; /** 고물 너비 비율 */ tr?: number; /** 뱃머리 뾰족함 */ sharp?: number; v?: number; bias?: number; bul?: number }
/** 몸통: 앞뒤 열두 늑골 — 옆면(물 닿는 띠 · 몸 · 뱃전 줄) · 고물 판 · 갑판. 돌려주는 것: 그 자리의 갑판 높이 · 반너비 */
function hull(m: Mesh, h: Hull) {
  const N = 12, tr = h.tr ?? 0.86, sh = h.sharp ?? 2.4, v0 = h.v ?? 0, bs = h.bias ?? 0;
  const beam = (s: number) => (h.B / 2) * (s < 0.5 ? tr + (1 - tr) * Math.sin((s / 0.5) * Math.PI / 2) : 1 - Math.pow((s - 0.5) / 0.5, sh));
  const top = (s: number) => h.H + h.bow * Math.pow(Math.max(0, (s - 0.35) / 0.65), 2) + (h.stern ?? 0) * Math.pow(Math.max(0, (0.4 - s) / 0.4), 2);
  const U = (s: number, t: number) => -h.L / 2 + h.L * s * (0.9 + 0.1 * t) + 0; // 물 닿는 곳은 조금 짧다 (앞으로 기운 뱃머리)
  const pt = (s: number, side: 1 | -1, t: number): V3 => [U(s, t), v0 + side * beam(s) * (0.7 + 0.3 * t), top(s) * t];
  const rows: [number, number, string][] = [[0, 0.24, h.boot], [0.24, 0.8, h.col], [0.8, 1, h.band ?? h.col]];
  for (let k = 0; k < N; k++) { const a = k / N, b = (k + 1) / N; for (const s of [1, -1] as const) for (const [t0, t1, c] of rows) m.f([pt(a, s, t0), pt(b, s, t0), pt(b, s, t1), pt(a, s, t1)], c, { bias: bs - 0.1 }); }
  for (const [t0, t1, c] of rows) m.f([pt(0, 1, t0), pt(0, -1, t0), pt(0, -1, t1), pt(0, 1, t1)], c, { bias: bs - 0.1 });
  const bul = h.bul ?? 0.07, dz = 2;
  for (let k = 0; k < N; k++) { // 뱃전 윗면 · 안으로 한 뼘 낮은 갑판
    const a = k / N, b = (k + 1) / N, za = top(a), zb = top(b), ba = beam(a), bb = beam(b), ia = Math.max(0, ba - bul), ib = Math.max(0, bb - bul);
    for (const s of [1, -1] as const) m.f([[U(a, 1), v0 + s * ba, za], [U(b, 1), v0 + s * bb, zb], [U(b, 1), v0 + s * ib, zb], [U(a, 1), v0 + s * ia, za]], h.band ?? '#fbfaf6', { bias: bs - 0.04, flat: 1.03 });
    const n = 2; for (let q = 0; q < n; q++) { const y = (t: number, w: number) => v0 - w + 2 * w * t; m.f([[U(a, 1), y(q / n, ia), za - dz], [U(b, 1), y(q / n, ib), zb - dz], [U(b, 1), y((q + 1) / n, ib), zb - dz], [U(a, 1), y((q + 1) / n, ia), za - dz]], h.deck, { bias: bs - 0.09, flat: 1 - (k % 2) * 0.045 }); }
  }
  return { beam: (u: number) => beam(Math.max(0, Math.min(1, u / h.L + 0.5))), top: (u: number) => top(Math.max(0, Math.min(1, u / h.L + 0.5))) };
}
const rail = (m: Mesh, hl: { beam(u: number): number; top(u: number): number }, u0: number, u1: number, hgt = 8, ins = 0.05) => {
  const n = Math.max(2, Math.round((u1 - u0) / 0.3));
  for (const s of [1, -1] as const) for (let k = 0; k <= n; k++) { const u = u0 + ((u1 - u0) * k) / n, q = u0 + ((u1 - u0) * (k + 1)) / n, y = (x: number) => s * Math.max(0, hl.beam(x) - ins), z = (x: number) => hl.top(x); m.l([u, y(u), z(u)], [u, y(u), z(u) + hgt], 'rgba(206,212,216,0.9)', 1, 0.06); if (k < n) m.l([u, y(u), z(u) + hgt], [q, y(q), z(q) + hgt], 'rgba(238,242,244,0.95)', 1.1, 0.07); }
};
const TEAK = '#c39a68';

function build(m: Mesh, kind: BoatKind, v: number, night: boolean): number {
  const [L, B] = BOAT_SIZE[kind], lit = night ? '#ffdf9a' : '#1b2a38';
  if (kind === 'yl') { // 세 층 큰 요트
    const col = ['#f7f6f2', '#f7f6f2', '#1d2a40', '#e9e4d8'][v % 4], h = hull(m, { L, B, H: 17, bow: 12, col, boot: '#7a2420', band: col === '#1d2a40' ? '#eef0f0' : '#24405e', deck: TEAK, sharp: 2.6 });
    m.f([[-L / 2 - 0.22, B * 0.36, 4], [-L / 2 + 0.05, B * 0.4, 4], [-L / 2 + 0.05, -B * 0.4, 4], [-L / 2 - 0.22, -B * 0.36, 4]], TEAK, { bias: 0.02 });
    m.cabin(-1.75, 1.35, 0.52, 15, 31, { nose: 0.62, tail: 0.02, glass: [0.3, 0.82], mull: 6, gcol: lit });
    m.cabin(-1.45, 0.62, 0.44, 31, 44, { nose: 0.5, tail: 0.02, glass: [0.28, 0.84], mull: 4, gcol: lit, bias: 0.25 });
    m.f([[-2.05, 0.5, 32], [-1.4, 0.5, 32], [-1.4, -0.5, 32], [-2.05, -0.5, 32]], '#f4f3ee', { bias: 0.22 }); for (const s of [1, -1] as const) m.l([-2.0, s * 0.46, 15], [-2.0, s * 0.46, 32], '#e4e6e6', 1.6, 0.1);
    m.cabin(-1.15, -0.05, 0.36, 44, 47, { nose: 0.1, glass: null, bias: 0.5 }); for (const s of [1, -1] as const) for (const u of [-1.05, -0.15]) m.l([u, s * 0.32, 47], [u + 0.06, s * 0.32, 57], '#d9dcdd', 1.4, 0.55);
    m.f([[-1.2, 0.38, 58], [0.02, 0.38, 58], [0.02, -0.38, 58], [-1.2, -0.38, 58]], '#fbfaf6', { bias: 0.7 }); m.f([[-1.2, 0.38, 56], [0.02, 0.38, 56], [0.02, 0.38, 58], [-1.2, 0.38, 58]], '#e6e6e2', { bias: 0.7 });
    m.l([-0.95, 0, 58], [-0.95, 0, 74], '#e9ebec', 2, 0.9); m.l([-0.95, -0.2, 68], [-0.95, 0.2, 68], '#f4f5f5', 2.4, 0.92); m.f([[-0.78, 0.13, 61], [-0.52, 0.13, 61], [-0.52, -0.13, 61], [-0.78, -0.13, 61]], '#f2f2f0', { bias: 0.9 });
    m.cabin(1.3, 1.95, 0.3, h.top(1.6) - 2, h.top(1.6) + 1, { nose: 0.1, glass: null, roof: '#e8dcc4' }); // 앞 갑판의 방석
    rail(m, h, 0.6, L / 2 - 0.12, 9); return 84;
  }
  if (kind === 'ym') { // 두 층 플라이브리지
    const h = hull(m, { L, B, H: 14, bow: 10, col: ['#f8f7f3', '#f8f7f3', '#223349'][v % 3], boot: ['#1d3a5a', '#7a2420', '#c9ccd0'][v % 3], band: '#f8f7f3', deck: TEAK });
    m.f([[-L / 2 - 0.2, B * 0.34, 4], [-L / 2 + 0.05, B * 0.38, 4], [-L / 2 + 0.05, -B * 0.38, 4], [-L / 2 - 0.2, -B * 0.34, 4]], TEAK, { bias: 0.02 });
    m.cabin(-1.15, 0.95, 0.42, 12, 26, { nose: 0.6, tail: 0.02, glass: [0.3, 0.84], mull: 4, gcol: lit });
    m.cabin(-1.2, 0.2, 0.38, 26, 31, { nose: 0.22, tail: 0, glass: null, bias: 0.22 }); m.f([[-1.1, 0.3, 31.5], [0, 0.3, 31.5], [0, -0.3, 31.5], [-1.1, -0.3, 31.5]], '#d9b98a', { bias: 0.28, flat: 0.95 }); m.f([[-0.08, 0.34, 31], [-0.02, 0.34, 38], [-0.02, -0.34, 38], [-0.08, -0.34, 31]], '#7fa6bc', { a: 0.7, bias: 0.4, two: true });
    for (const s of [1, -1] as const) m.l([-0.95, s * 0.34, 31], [-0.7, s * 0.3, 43], '#eef0f0', 2, 0.35); m.l([-0.7, -0.3, 43], [-0.7, 0.3, 43], '#f6f7f7', 2.4, 0.5); m.l([-0.7, 0, 43], [-0.7, 0, 54], '#dfe3e5', 1.2, 0.55);
    m.f([[-0.55, 0.32, 44], [0.05, 0.32, 43], [0.05, -0.32, 43], [-0.55, -0.32, 44]], v % 2 ? '#2a4a6e' : '#f4efe2', { bias: 0.62 });
    rail(m, h, 0.4, L / 2 - 0.1, 8); return 64;
  }
  if (kind === 'ys') { // 낮고 긴 스포츠 크루저
    const h = hull(m, { L, B, H: 11, bow: 7, col: ['#f8f7f3', '#16202c', '#f8f7f3', '#8f1f24'][v % 4], boot: ['#24405e', '#9a9ea2', '#7a2420', '#1a1a1c'][v % 4], band: '#f3f2ee', deck: '#e4d3b2', sharp: 2.1 });
    m.cabin(-0.35, 0.75, 0.33, 9, 18, { nose: 0.62, tail: 0.02, glass: [0.18, 0.9], gcol: lit }); m.f([[-0.95, 0.3, 11], [-0.4, 0.3, 11], [-0.4, -0.3, 11], [-0.95, -0.3, 11]], '#f0eadc', { bias: 0.06 }); m.cabin(-1.1, -0.92, 0.32, 9, 14, { nose: 0.02, tail: 0.02, glass: null, col: '#e9dfca' });
    for (const s of [1, -1] as const) m.l([-0.62, s * 0.34, 10], [-0.42, s * 0.3, 21], '#eceeee', 1.8, 0.2); m.l([-0.42, -0.3, 21], [-0.42, 0.3, 21], '#f7f8f8', 2.2, 0.3);
    rail(m, h, 0.5, L / 2 - 0.1, 6); return 34;
  }
  if (kind === 'sp') { // 쾌속정
    const c = ['#f8f7f3', '#1a2a44', '#c8452c', '#e8b422'][v % 4]; hull(m, { L, B, H: 8.5, bow: 5, col: c, boot: '#20242a', band: v % 4 ? '#f3f2ee' : '#2a5a8a', deck: '#efe6d2', sharp: 1.9 });
    m.f([[0.12, 0.28, 8], [0.12, -0.28, 8], [-0.02, -0.25, 15], [-0.02, 0.25, 15]], '#86b2c8', { a: 0.78, bias: 0.12, two: true }); m.l([-0.02, -0.25, 15], [-0.02, 0.25, 15], '#e6ecef', 1.2, 0.2);
    for (const y of [0.15, -0.15]) m.cabin(-0.42, -0.2, 0.1, 7, 12, { nose: 0.02, tail: 0.06, glass: null, col: c === '#f8f7f3' ? '#c8452c' : '#f3efe4' }), void y;
    m.cabin(-0.85, -0.55, 0.3, 7, 10.5, { nose: 0.02, tail: 0.02, glass: null, col: '#d9c9a6' }); m.cabin(-L / 2 - 0.16, -L / 2 + 0.06, 0.12, 2, 15, { nose: 0.03, tail: 0.05, glass: null, col: '#2a2d33', roof: '#3b3f46' }); return 24;
  }
  if (kind === 'rib') { // 고무보트
    hull(m, { L, B, H: 7, bow: 4, col: ['#4a5058', '#e8622a', '#2c3a4c'][v % 3], boot: '#2a2d31', band: ['#646b74', '#f07a42', '#42546a'][v % 3], deck: '#c4c8ca', bul: 0.15, tr: 0.92, sharp: 2.8 });
    m.cabin(-0.12, 0.12, 0.13, 6, 15, { nose: 0.08, tail: 0.02, glass: [0.7, 1], col: '#eef0f0' }); m.cabin(-0.5, -0.24, 0.15, 6, 11, { nose: 0.02, tail: 0.04, glass: null, col: '#2f343b' }); m.cabin(-L / 2 - 0.14, -L / 2 + 0.05, 0.1, 2, 14, { nose: 0.03, tail: 0.05, glass: null, col: '#1c1f24' });
    for (const s of [1, -1] as const) m.l([-0.62, s * 0.24, 6], [-0.62, s * 0.18, 20], '#c9ced2', 1.4, 0.2); m.l([-0.62, -0.18, 20], [-0.62, 0.18, 20], '#dfe3e6', 1.6, 0.3); return 26;
  }
  if (kind === 'sail') { // 돛배 (돛은 접어 두었다)
    const h = hull(m, { L, B, H: 11, bow: 5, col: ['#f8f7f3', '#1d3350', '#f8f7f3', '#2c5a4a'][v % 4], boot: ['#8c2a24', '#c9ccd0', '#1d3a5a', '#c9ccd0'][v % 4], band: '#f6f5f0', deck: '#cfa873', sharp: 1.9, tr: 0.7 });
    m.cabin(-0.35, 0.62, 0.27, 9, 16, { nose: 0.3, tail: 0.04, glass: [0.35, 0.8], mull: 3, gcol: lit }); m.cabin(-1.15, -0.45, 0.22, 7, 9, { nose: 0.02, tail: 0.02, glass: null, col: '#a07a4c', roof: '#b98f5c' }); m.l([-0.95, 0, 9], [-0.95, 0, 17], '#c9ced2', 1.4, 0.1); m.l([-0.95, -0.12, 17], [-0.95, 0.12, 17], '#8a9096', 2, 0.12);
    const T = 116; m.l([0.32, 0, 14], [0.32, 0, T], '#8f959a', 3.2, 0.3); m.l([0.32, 0, 14], [0.32, 0, T], '#eef1f2', 1.6, 0.31); for (const z of [52, 84]) m.l([0.32, -0.22, z], [0.32, 0.22, z], '#d7dbde', 1.3, 0.32);
    m.l([L / 2 - 0.06, 0, h.top(L / 2)], [0.32, 0, T - 2], 'rgba(214,220,224,0.75)', 1, 0.33); m.l([-L / 2 + 0.05, 0, 12], [0.32, 0, T - 2], 'rgba(214,220,224,0.6)', 1, 0.2); for (const s of [1, -1] as const) m.l([0.25, s * 0.42, 11], [0.32, s * 0.2, 84], 'rgba(214,220,224,0.45)', 0.8, 0.3);
    m.l([0.32, 0, 26], [-0.95, 0, 25], '#7c8388', 2, 0.36); m.l([0.26, 0, 29], [-0.9, 0, 28], ['#24466e', '#f2ece0', '#8c2a24', '#e9e2d2'][v % 4], 5, 0.38); m.l([L / 2 - 0.12, 0, h.top(L / 2) + 3], [0.42, 0, T - 22], ['#24466e', '#f2ece0', '#8c2a24', '#e9e2d2'][v % 4], 2.2, 0.34);
    rail(m, h, 0.5, L / 2 - 0.08, 7); return 124;
  }
  if (kind === 'cat') { // 쌍동선
    for (const s of [1, -1] as const) hull(m, { L, B: 0.5, H: 12, bow: 4, col: '#f8f7f3', boot: v % 2 ? '#1d3a5a' : '#6a7076', band: v % 2 ? '#2a5a8a' : '#c9b48a', deck: '#e9dfc8', v: s * (B / 2 - 0.27), sharp: 2, tr: 0.8, bias: s === 1 ? 0.12 : -0.12 });
    m.f([[-1.5, 0.62, 11], [0.95, 0.62, 11], [0.95, -0.62, 11], [-1.5, -0.62, 11]], '#efe7d4', { bias: -0.02 }); m.f([[0.95, 0.6, 11], [1.5, 0.6, 12], [1.5, -0.6, 12], [0.95, -0.6, 11]], '#8f979c', { a: 0.85, bias: -0.02 });
    m.cabin(-0.95, 0.75, 0.6, 11, 24, { nose: 0.55, tail: 0.04, glass: [0.3, 0.84], mull: 3, gcol: lit, bias: 0.1 }); m.f([[-1.45, 0.58, 27], [-0.2, 0.58, 27], [-0.2, -0.58, 27], [-1.45, -0.58, 27]], '#fbfaf6', { bias: 0.4 }); for (const s of [1, -1] as const) m.l([-1.38, s * 0.54, 12], [-1.38, s * 0.54, 27], '#dfe3e5', 1.6, 0.2);
    if (v % 3 === 0) { const T = 112; m.l([0.1, 0, 24], [0.1, 0, T], '#8f959a', 3.2, 0.5); m.l([0.1, 0, 24], [0.1, 0, T], '#eef1f2', 1.6, 0.51); m.l([0.1, 0, 36], [-1.3, 0, 35], '#e9e2d2', 5, 0.55); m.l([1.4, 0, 14], [0.1, 0, T - 2], 'rgba(214,220,224,0.7)', 1, 0.5); return 120; }
    return 38;
  }
  if (kind === 'dhow') { // 나무 다우: 높은 고물 · 길게 뻗은 뱃머리 · 뒤로 기운 돛대
    const h = hull(m, { L, B, H: 17, bow: 17, stern: 12, col: '#7b4e2b', boot: '#e6dfcf', band: ['#2a7a86', '#a8382c'][v % 2], deck: '#b58554', sharp: 1.7, tr: 0.78 });
    m.l([L / 2 - 0.05, 0, h.top(L / 2)], [L / 2 + 0.45, 0, h.top(L / 2) + 12], '#5e3a1e', 3, 0.1);
    m.cabin(-2.0, -0.75, 0.5, 20, 36, { nose: 0.02, tail: 0.02, tuck: 0.02, glass: [0.42, 0.78], mull: 4, col: '#8d5c34', roof: '#c9a26a', gcol: night ? '#ffc870' : '#2a1c12' }); m.f([[-2.2, 0.6, 38], [-0.6, 0.6, 38], [-0.6, -0.6, 38], [-2.2, -0.6, 38]], '#e9dcc0', { bias: 0.4 }); for (const s of [1, -1] as const) for (const u of [-0.55, 0.35, 1.15]) m.l([u, s * 0.5, h.top(u)], [u, s * 0.5, h.top(u) + 22], '#6a4426', 1.8, 0.12);
    for (let k = 0; k < 4; k++) m.f([[-0.6 + k * 0.45, 0.55, 39], [-0.6 + (k + 1) * 0.45, 0.55, 39.6], [-0.6 + (k + 1) * 0.45, -0.55, 39.6], [-0.6 + k * 0.45, -0.55, 39]], k % 2 ? '#f1e8d2' : ['#3a8f9a', '#b8483a'][v % 2], { bias: 0.42 });
    m.l([0.55, 0, 16], [0.32, 0, 128], '#5a3a20', 4, 0.6); m.l([1.75, 0, 58], [-1.0, 0, 122], '#6f4a28', 3, 0.7); m.l([1.65, 0, 64], [-0.9, 0, 125], '#eadfc6', 4.5, 0.72); m.l([0.32, 0, 126], [L / 2 + 0.2, 0, h.top(L / 2) + 6], 'rgba(90,70,50,0.6)', 1, 0.6);
    for (let k = 0; k < 7; k++) { const u = -1.9 + k * 0.6, q = u + 0.6; for (const s of [1, -1] as const) m.l([u, s * (h.beam(u) - 0.03), h.top(u) + 5], [q, s * (h.beam(q) - 0.03), h.top(q) + 5], '#8a5f38', 1.6, 0.08); }
    return 134;
  }
  // 아브라: 낮은 나무 나룻배 — 가운데 등을 맞댄 긴 의자 · 평평한 차양
  const h = hull(m, { L, B, H: 10, bow: 6, stern: 4, col: '#8a5a32', boot: '#d9d0ba', band: '#2f8a92', deck: '#c79a64', sharp: 1.6, tr: 0.6 });
  m.cabin(-0.75, 0.75, 0.13, 8, 15, { nose: 0.01, tail: 0.01, glass: null, col: '#a87444', roof: '#c8935a' }); for (const s of [1, -1] as const) for (const u of [-0.85, 0, 0.85]) m.l([u, s * 0.34, h.top(u) - 1], [u, s * 0.34, 38], '#e6e1d2', 1.7, 0.1);
  for (let k = 0; k < 6; k++) m.f([[-1.0 + k / 3, 0.44, 39], [-1.0 + (k + 1) / 3, 0.44, 39], [-1.0 + (k + 1) / 3, -0.44, 39], [-1.0 + k / 3, -0.44, 39]], k % 2 ? '#2f8a92' : '#f3ecdb', { bias: 0.5 }); for (const s of [1, -1] as const) m.f([[-1.0, s * 0.44, 35], [1.0, s * 0.44, 35], [1.0, s * 0.44, 39], [-1.0, s * 0.44, 39]], '#e9e0cb', { bias: 0.48 });
  return 48;
}

const cache = new Map<string, PropPic>();
/** 배 그림 한 장 (기준점 = 배 한가운데의 물 높이) */
export function boatPic(kind: BoatKind, dir: number, v: number, night: boolean): PropPic {
  const key = `${kind}:${dir & 3}:${v % 12}:${night ? 1 : 0}`; let hit = cache.get(key); if (hit) return hit;
  const [L, B] = BOAT_SIZE[kind], m = new Mesh(dir & 3), tall = build(m, kind, v, night), half = Math.ceil((L / 2 + 0.6) * 32 + (B / 2) * 32) + 8, up = Math.ceil(tall + (L / 2 + 0.6) * 16 + (B / 2) * 16) + 6, dn = Math.ceil((L / 2 + B / 2 + 0.4) * 16) + 14;
  const c = document.createElement('canvas'); c.width = half * 2; c.height = up + dn; const g = c.getContext('2d')!;
  // 물에 진 그늘과 뱃전에 이는 물결
  const P = (u: number, w: number, z = 0): [number, number] => { const q = m.w([u, w, z]); return [half + (q[0] - q[1]) * 32, up + (q[0] + q[1]) * 16 - q[2]]; };
  const ring = (k: number, y: number) => { g.beginPath(); for (let a = 0; a <= 24; a++) { const t = (a / 24) * Math.PI * 2, u = Math.cos(t) * (L / 2) * k, w = Math.sin(t) * (B / 2) * k * (Math.cos(t) > 0 ? 1 - Math.cos(t) * 0.35 : 1), [x, yy] = P(u, w); if (a) g.lineTo(x, yy + y); else g.moveTo(x, yy + y); } g.closePath(); };
  g.fillStyle = 'rgba(4,26,40,0.2)'; ring(1.12, 5); g.fill(); g.fillStyle = 'rgba(4,26,40,0.24)'; ring(0.98, 2); g.fill();
  m.paint(g, half, up);
  g.strokeStyle = 'rgba(236,250,252,0.5)'; g.lineWidth = 1.2; for (const s of dir === 0 ? [1] : dir === 1 ? [-1] : dir === 2 ? [-1] : [1]) { const a = P(-L * 0.44, (s * B) / 2 * 0.72), b = P(L * 0.2, (s * B) / 2 * 0.74); g.beginPath(); g.moveTo(a[0], a[1] + 1.5); g.lineTo(b[0], b[1] + 1.5); g.stroke(); }
  hit = { canvas: c, ax: half / c.width, ay: up / c.height }; cache.set(key, hit);
  return hit;
}
/** 달리는 배가 뒤에 남기는 물살 (기준점 = 배 한가운데) */
const wakes = new Map<string, PropPic>();
export function wakePic(kind: BoatKind, dir: number): PropPic {
  const key = `${kind}:${dir}`; let hit = wakes.get(key); if (hit) return hit;
  const [L, B] = BOAT_SIZE[kind], len = L * 1.5, half = Math.ceil((L / 2 + len) * 32) + 20, hh = Math.ceil((L / 2 + len) * 16) + 20, c = document.createElement('canvas'); c.width = half * 2; c.height = hh * 2; const g = c.getContext('2d')!, m = new Mesh(dir);
  const P = (u: number, w: number): [number, number] => { const q = m.w([u, w, 0]); return [half + (q[0] - q[1]) * 32, hh + (q[0] + q[1]) * 16]; };
  for (const s of [1, -1]) for (let k = 0; k < 14; k++) { const t = k / 14, u = L * 0.36 - t * (len + L * 0.7), w = s * (B * 0.34 + t * B * 0.95), a = P(u, w), b = P(u - 0.34, w + s * 0.1); g.strokeStyle = `rgba(244,252,252,${(0.62 * (1 - t)).toFixed(3)})`; g.lineWidth = 3 - t * 1.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }
  for (let k = 0; k < 16; k++) { const t = k / 16, [x, y] = P(-L / 2 - t * len * 0.8, Math.sin(k * 2.3) * B * 0.2); g.fillStyle = `rgba(238,250,252,${(0.42 * (1 - t)).toFixed(3)})`; g.beginPath(); g.ellipse(x, y, 10 - t * 5, 4 - t * 2, 0, 0, 7); g.fill(); }
  hit = { canvas: c, ax: 0.5, ay: 0.5 }; wakes.set(key, hit); return hit;
}
