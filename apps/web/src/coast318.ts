/**
 * 318차 물가 — 땅과 물 사이의 높낮이. 도시의 바다 · 강 · 연못을 한 붓으로 다시 그린다 (홍콩은 203차 호안, 파리는 238차 분수 못 그대로).
 *
 *  예전엔 물과 맞닿은 보도 칸을 모두 '나무 다리'로 여겨(이웃 네 칸 중 둘이 물이면) 비스듬한 물가마다 나무판과 돌바닥이 톱니처럼 뒤섞였고,
 *  땅과 물이 같은 높이로 맞붙어 종이를 오려 붙인 듯했다. 이제 물가를 다섯으로 가른다:
 *   · 잔교(1)  폭 네 칸이 안 되는 물 위 보도 — 결이 한쪽으로 고른 널 · 테두리 판 · 물에 박은 말뚝 · 그 아래 그늘
 *   · 호안(2)  도시의 땅 끝 — 덮개돌 · 돌벽 · 물때 · 벽에 부딪는 물결
 *   · 모래(3)  벽이 없다 — 젖은 모래가 부드러운 곡선으로 물에 잠기고, 얕은 물빛 · 밀려온 거품 줄
 *   · 찻길 다리(4)  난간벽 · 그 아래 어두운 다리 밑 · 교각
 *   · 풀 둑(5)  공원 연못 — 낮은 돌 테두리
 *  계단처럼 꺾이는 끝은 모서리를 이어 곧은 선으로 편다.
 *
 *  덩어리(CHUNK)마다 둘레 14칸을 더 보고 그 자리에서 셈한다 — 이웃 덩어리와 이음매가 맞는다 (난수는 칸 자리로만).
 */
import { groundAt, mirror, type Zone, type TileType } from './zone.ts';
import { softCorners } from './street.ts';

type G = CanvasRenderingContext2D;
type Pt = [number, number];
type SFn = (x: number, y: number) => Pt;
type Kind = 0 | 1 | 2 | 3 | 4 | 5 | 9;
const M = 16;
const hsh = (a: number, b: number) => { let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

/** 이 붓으로 그리는 구역인가 */
export function coastOn(z: Zone): boolean { return z.city !== 'hk' && z.city !== 'paris' && !z.hell && !z.heavenGen && !z.interior; }

interface Edge { a: Pt; b: Pt; n: Pt; k: Kind; i: number; j: number }
interface Win { x0: number; y0: number; w: number; h: number; k: Uint8Array; axis: Int8Array; edges: Edge[]; cuts: { i: number; j: number; c: number; k: Kind; from: Pt; t: TileType; tri: Pt[] }[]; cutAt: Map<number, number> }

function windowOf(z: Zone, i0: number, j0: number, i1: number, j1: number): Win | null {
  const x0 = i0 - M, y0 = j0 - M, w = i1 - i0 + M * 2, h = j1 - j0 + M * 2, n = w * h, m = z.beyond?.m ?? 0;
  const T: TileType[] = new Array(n), land = new Uint8Array(n); let wet = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const t = groundAt(z, x + x0, y + y0); T[y * w + x] = t; if (t === 'water') wet++; else if (t !== 'void') land[y * w + x] = 1; }
  if (!wet) return null;
  const sum = (f: (q: number) => number) => { const s = new Int32Array((w + 1) * (h + 1)); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) s[(y + 1) * (w + 1) + x + 1] = f(y * w + x) + s[y * (w + 1) + x + 1] + s[(y + 1) * (w + 1) + x] - s[y * (w + 1) + x]; return s; };
  const box = (s: Int32Array, xa: number, ya: number, xb: number, yb: number) => { xa = Math.max(0, xa); ya = Math.max(0, ya); xb = Math.min(w, xb); yb = Math.min(h, yb); return xb <= xa || yb <= ya ? 0 : s[yb * (w + 1) + xb] - s[ya * (w + 1) + xb] - s[yb * (w + 1) + xa] + s[ya * (w + 1) + xa]; };
  // 폭 다섯 칸짜리 네모가 들어가면 '땅', 안 들어가면 물 위의 좁은 것
  const L = sum((q) => land[q]), solid = new Uint8Array(n), B = 5;
  for (let y = 0; y + B <= h; y++) for (let x = 0; x + B <= w; x++) if (box(L, x, y, x + B, y + B) === B * B) for (let b = 0; b < B; b++) for (let a = 0; a < B; a++) solid[(y + b) * w + x + a] = 1;
  // 넓어도 둘레 아홉 칸에 보도 말고 다른 땅이 없으면 물 위의 마당(잔교가 만나는 곳)
  const NW = sum((q) => (solid[q] && T[q] !== 'walk' ? 1 : 0));
  const sandAt = (x: number, y: number) => { if (!z.sand) return false; const i = x + x0, j = y + y0; return z.sand.has(m ? mirror(z.H, m, j) * z.W + mirror(z.W, m, i) : j * z.W + i); };
  const k = new Uint8Array(n);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const q = y * w + x, t = T[q];
    if (t === 'void') { k[q] = 9; continue; }
    if (!land[q]) continue;
    if ((t === 'lot' || t === 'park') && sandAt(x, y)) { k[q] = 3; continue; }
    if (t === 'walk' && (!solid[q] || box(NW, x - 9, y - 9, x + 10, y + 10) === 0)) { k[q] = 1; continue; }
    k[q] = t === 'park' ? 5 : 2;
  }
  // 물을 가로지르는 찻길: 폭 열한 칸 안에 양쪽이 물이고 그 사이에 찻길이 있다
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (!land[y * w + x] || k[y * w + x] === 1) continue;
    for (const [dx, dy] of [[1, 0], [0, 1]] as const) {
      let a = 0, b = 0, car = 0;
      while (a <= 11) { const X = x - dx * (a + 1), Y = y - dy * (a + 1); if (X < 0 || Y < 0 || X >= w || Y >= h) { a = 99; break; } if (!land[Y * w + X]) break; a++; }
      while (b <= 11 && a < 99) { const X = x + dx * (b + 1), Y = y + dy * (b + 1); if (X < 0 || Y < 0 || X >= w || Y >= h) { b = 99; break; } if (!land[Y * w + X]) break; b++; }
      if (a > 11 || b > 11 || a + b + 1 > 12) continue;
      for (let c = -a; c <= b; c++) { const t = T[(y + dy * c) * w + x + dx * c]; if (t === 'soi' || t === 'road' || t === 'median') car++; }
      if (car >= 3) { k[y * w + x] = 4; break; }
    }
  }
  const at = (i: number, j: number): Kind => { const x = i - x0, y = j - y0; return x < 0 || y < 0 || x >= w || y >= h ? 9 : (k[y * w + x] as Kind); };
  const isL = (v: Kind) => v !== 0 && v !== 9;
  // 널의 결: 잔교가 길게 뻗은 쪽 (둘레 셋의 다수결 — 비스듬한 잔교에서 칸마다 뒤집히지 않게)
  const runs = new Int8Array(n), axis = new Int8Array(n);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (k[y * w + x] !== 1) continue;
    let a = 1, b = 1;
    for (let q = 1; x + q < w && k[y * w + x + q] === 1 && a < 30; q++) a++; for (let q = 1; x - q >= 0 && k[y * w + x - q] === 1 && a < 30; q++) a++;
    for (let q = 1; y + q < h && k[(y + q) * w + x] === 1 && b < 30; q++) b++; for (let q = 1; y - q >= 0 && k[(y - q) * w + x] === 1 && b < 30; q++) b++;
    runs[y * w + x] = Math.max(-12, Math.min(12, a - b));
  }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (k[y * w + x] !== 1) continue;
    let s = runs[y * w + x] * 1.5;
    if (Math.abs(runs[y * w + x]) < 4) for (let b = -3; b <= 3; b++) for (let a = -3; a <= 3; a++) { const X = x + a, Y = y + b; if (X >= 0 && Y >= 0 && X < w && Y < h) s += runs[Y * w + X] * 0.4; }
    axis[y * w + x] = s >= 0 ? 0 : 1; // 0: i 쪽으로 길다 · 1: j 쪽으로
  }
  const edges: Edge[] = [], cuts: Win['cuts'] = [], cutAt = new Map<number, number>();
  const push = (a: Pt, b: Pt, nn: Pt, kd: Kind, i: number, j: number) => { const dx = b[0] - a[0], dy = b[1] - a[1]; if (-dy * nn[0] + dx * nn[1] < 0) [a, b] = [b, a]; edges.push({ a, b, n: nn, k: kd, i, j }); };
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    if (k[y * w + x] !== 0) continue;
    const i = x + x0, j = y + y0, N = (a: number, b: number) => at(i + a, j + b);
    const W1 = N(-1, 0), E1 = N(1, 0), N1 = N(0, -1), S1 = N(0, 1);
    const corners: [Kind, Kind, Kind, Kind, Kind, Pt[], Pt, Pt, Pt, Pt][] = [
      [W1, N1, N(-1, -1), E1, S1, [[i, j], [i + 1, j], [i, j + 1]], [i + 1, j], [i, j + 1], [1, 1], [-1, 0]],
      [E1, N1, N(1, -1), W1, S1, [[i + 1, j], [i + 1, j + 1], [i, j]], [i, j], [i + 1, j + 1], [-1, 1], [1, 0]],
      [E1, S1, N(1, 1), W1, N1, [[i + 1, j + 1], [i, j + 1], [i + 1, j]], [i + 1, j], [i, j + 1], [-1, -1], [1, 0]],
      [W1, S1, N(-1, 1), E1, N1, [[i, j + 1], [i, j], [i + 1, j + 1]], [i, j], [i + 1, j + 1], [1, -1], [-1, 0]],
    ];
    let cut = -1;
    for (let c = 0; c < 4; c++) {
      const [n1, n2, dg, o1, o2, tri, a, b, nn, src] = corners[c];
      if (!isL(n1) || !isL(n2) || !isL(dg) || isL(o1) || isL(o2)) continue;
      const kd = (n1 === 1 && n2 === 1 ? 1 : n1 === 3 || n2 === 3 ? 3 : n1 === 1 ? n2 : n1) as Kind;
      cut = c; cutAt.set(y * w + x, c);
      const from: Pt = n1 === kd ? [i + src[0], j + src[1]] : [i, j + (c < 2 ? -1 : 1)];
      cuts.push({ i, j, c, k: kd, from, t: T[(from[1] - y0) * w + from[0] - x0], tri });
      push(a, b, nn, kd, i, j);
      break;
    }
    if (isL(N1) && cut !== 0 && cut !== 1) push([i, j], [i + 1, j], [0, 1], N1, i, j);
    if (isL(W1) && cut !== 0 && cut !== 3) push([i, j], [i, j + 1], [1, 0], W1, i, j);
    if (isL(S1) && cut !== 2 && cut !== 3) push([i, j + 1], [i + 1, j + 1], [0, -1], S1, i, j);
    if (isL(E1) && cut !== 1 && cut !== 2) push([i + 1, j], [i + 1, j + 1], [-1, 0], E1, i, j);
  }
  return { x0, y0, w, h, k, axis, edges, cuts, cutAt };
}

interface Look { sea: string; shallow: string; top: string; topHi: string; lit: string; mid: string; dark: string; seam: string; moss: string; H: number; plank: string[]; trim: string; fascia: string; kerb: number }
const LOOKS: Record<string, Look> = {
  dubai: { sea: 'rgba(22,132,150,0.34)', shallow: '132,222,210', top: '#e9dfc9', topHi: '#fbf5e6', lit: '#c3b291', mid: '#b3a283', dark: '#94856a', seam: 'rgba(92,78,54,0.42)', moss: 'rgba(58,84,66,0.62)', H: 15, plank: ['#b99f7b', '#b0956f', '#c0a783', '#a98d68'], trim: '#ddd0b6', fascia: '#8b7250', kerb: 5 },
  baba: { sea: '', shallow: '190,176,120', top: '#c9c3b4', topHi: '#e4dfd2', lit: '#a19a8a', mid: '#928b7c', dark: '#777062', seam: 'rgba(60,54,44,0.42)', moss: 'rgba(78,84,46,0.62)', H: 14, plank: ['#8d6c49', '#846341', '#977551', '#7a5a3a'], trim: '#a98a62', fascia: '#5d432b', kerb: 5 },
  bkk: { sea: '', shallow: '150,196,176', top: '#c8c2b2', topHi: '#e2ddd0', lit: '#a39d8e', mid: '#948e80', dark: '#7b7568', seam: 'rgba(56,52,44,0.42)', moss: 'rgba(66,88,54,0.6)', H: 8, plank: ['#93704a', '#8a6843', '#9c7a53', '#80603c'], trim: '#b1905f', fascia: '#5f4630', kerb: 4 },
};
const DECK_H = 6;

/** 모래 물가의 이어진 선들 (window 안에서) — 다듬은 바깥 선까지 */
function sandLines(E: Edge[]): { raw: Pt[]; out: Pt[]; nrm: Pt[] }[] {
  const key = (p: Pt) => `${p[0]},${p[1]}`, st = new Map<string, Edge[]>(), used = new Set<Edge>(), ends = new Set<string>();
  const S = E.filter((e) => e.k === 3);
  for (const e of S) { const a = st.get(key(e.a)); if (a) a.push(e); else st.set(key(e.a), [e]); ends.add(key(e.b)); }
  const lines: { raw: Pt[]; out: Pt[]; nrm: Pt[] }[] = [];
  const walk = (e0: Edge) => { const pts: Pt[] = [e0.a]; let e: Edge | undefined = e0; while (e && !used.has(e)) { used.add(e); pts.push(e.b); e = st.get(key(e.b))?.find((q) => !used.has(q)); } return pts; };
  for (const pass of [0, 1]) for (const e of S) {
    if (used.has(e) || (!pass && ends.has(key(e.a)))) continue;
    const raw = walk(e); if (raw.length < 2) continue;
    const n = raw.length, loop = n > 6 && key(raw[0]) === key(raw[n - 1]), R = 5;
    const g = (q: number): Pt => raw[loop ? ((q % (n - 1)) + n - 1) % (n - 1) : Math.max(0, Math.min(n - 1, q))];
    const sm: Pt[] = raw.map((_, q) => { let x = 0, y = 0, c = 0; for (let d = -R; d <= R; d++) { const ww = R + 1 - Math.abs(d), p = g(q + d); x += p[0] * ww; y += p[1] * ww; c += ww; } return [x / c, y / c]; });
    const nrm: Pt[] = sm.map((_, q) => { const a = sm[Math.max(0, q - 2)], b = sm[Math.min(n - 1, q + 2)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; });
    const out: Pt[] = sm.map((p, q) => { const taper = loop ? 1 : Math.min(1, q / 4, (n - 1 - q) / 4), wob = Math.sin(p[0] * 0.71 + p[1] * 0.43) * 0.1 + Math.sin(p[0] * 0.23 - p[1] * 0.37) * 0.12, d = (0.62 + wob) * taper; return [p[0] + nrm[q][0] * d, p[1] + nrm[q][1] * d]; });
    lines.push({ raw, out, nrm });
  }
  return lines;
}

/**
 * 한 덩어리의 물가. stamp(t, i, j, tri): 그 땅의 바닥 그림을 세모 안에만 찍어 준다 (종류가 다른 두 땅이 만나는 모서리)
 */
export function paintCoast(g: G, z: Zone, i0: number, i1: number, j0: number, j1: number, S: SFn, stamp: (t: TileType, i: number, j: number, tri: Pt[]) => void) {
  const C = windowOf(z, i0, j0, i1, j1);
  if (!C) return;
  const LK = LOOKS[z.city ?? 'bkk'] ?? LOOKS.bkk, { x0, y0, w } = C;
  const kAt = (i: number, j: number) => C.k[(j - y0) * w + i - x0] as Kind;
  const poly = (p: Path2D | G, pts: Pt[]) => { pts.forEach(([x, y], q) => { const [a, b] = S(x, y); if (q) p.lineTo(a, b); else p.moveTo(a, b); }); p.closePath(); };
  const fillQ = (pts: Pt[], col: string) => { g.beginPath(); pts.forEach(([x, y], q) => (q ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fillStyle = col; g.fill(); };
  const TRI = (i: number, j: number, c: number): Pt[] => (c === 0 ? [[i + 1, j], [i + 1, j + 1], [i, j + 1]] : c === 1 ? [[i, j], [i + 1, j + 1], [i, j + 1]] : c === 2 ? [[i, j], [i + 1, j], [i, j + 1]] : [[i, j], [i + 1, j], [i + 1, j + 1]]); // 물로 남는 쪽
  // ── 물 자리 (이 덩어리 안)
  const water = new Path2D(); let any = false;
  for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) {
    if (kAt(i, j) !== 0) continue; any = true;
    const c = C.cutAt.get((j - y0) * w + i - x0);
    poly(water, c === undefined ? [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]] : TRI(i, j, c));
  }
  const near = C.edges.filter((e) => e.i >= i0 - 5 && e.i < i1 + 5 && e.j >= j0 - 5 && e.j < j1 + 5);
  // ── 모서리를 덮은 땅
  for (const c of C.cuts) if (c.i >= i0 && c.i < i1 && c.j >= j0 && c.j < j1 && c.k !== 1 && c.k !== 3) stamp(c.t, c.from[0], c.from[1], c.tri);
  for (const c of C.cuts) if (c.k === 3 && c.i >= i0 && c.i < i1 && c.j >= j0 && c.j < j1) { g.beginPath(); poly(g, c.tri); g.closePath(); g.fillStyle = '#e8d4a2'; g.fill(); g.strokeStyle = '#e8d4a2'; g.lineWidth = 1; g.stroke(); }
  const lines = C.edges.some((e) => e.k === 3) ? sandLines(C.edges) : [];
  const nearPt = (p: Pt, r = 6) => p[0] > i0 - r && p[0] < i1 + r && p[1] > j0 - r && p[1] < j1 + r;
  const trace = (pts: Pt[]) => { g.beginPath(); let on = false; for (const p of pts) { if (!nearPt(p, 9)) { on = false; continue; } const [x, y] = S(p[0], p[1]); if (on) g.lineTo(x, y); else g.moveTo(x, y); on = true; } };
  if (any) {
    g.save(); g.clip(water);
    if (LK.sea) { const [ax, ay] = S(i0, j0), [bx] = S(i1, j0), [cx] = S(i0, j1), [, dy] = S(i1, j1); g.fillStyle = LK.sea; g.fillRect(cx - 2, ay - 2, bx - cx + 4, dy - ay + 4); void ax; }
    g.lineJoin = 'round'; g.lineCap = 'round';
    // 얕은 물빛: 모래에서 멀어질수록 깊어진다
    for (const l of lines) for (let q = 0; q < 13; q++) { const ww = 262 - q * 19, a = 0.026 + q * 0.0034; trace(l.out); g.strokeStyle = `rgba(${LK.shallow},${a})`; g.lineWidth = ww; g.stroke(); }
    // 벽 · 잔교 곁의 짙은 물
    for (const [ww, a] of [[34, 0.1], [16, 0.16]] as const) { g.beginPath(); for (const e of near) if (e.k !== 3) { const [ax, ay] = S(e.a[0], e.a[1]), [bx, by] = S(e.b[0], e.b[1]); g.moveTo(ax, ay + 5); g.lineTo(bx, by + 5); } g.strokeStyle = `rgba(6,26,40,${a})`; g.lineWidth = ww; g.stroke(); }
    // 잔물결 (칸마다 정해진 자리)
    for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) { const r = hsh(i * 3 + 1, j * 5 + 7); if (r > 0.22) continue; const [x, y] = S(i + hsh(i, j), j + hsh(j, i)), L = 5 + hsh(i + 9, j) * 12; g.strokeStyle = r < 0.1 ? 'rgba(226,246,248,0.26)' : 'rgba(8,46,66,0.16)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x - L, y); g.quadraticCurveTo(x, y - 2.4, x + L, y); g.stroke(); }
    // 모래 치마: 계단진 칸 끝에서 다듬은 선까지
    for (const l of lines) {
      for (let q = 0; q + 1 < l.raw.length; q++) { if (!nearPt(l.raw[q])) continue; const P4 = [l.raw[q], l.raw[q + 1], l.out[q + 1], l.out[q]].map((p) => S(p[0], p[1])); g.beginPath(); P4.forEach(([x, y], n) => (n ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fillStyle = '#d3bb87'; g.fill(); g.strokeStyle = '#d3bb87'; g.lineWidth = 1.5; g.stroke(); }
      trace(l.out); g.strokeStyle = 'rgba(164,136,88,0.55)'; g.lineWidth = 9; g.stroke(); // 물에 젖어 짙은 끝
      trace(l.out); g.strokeStyle = 'rgba(150,196,180,0.5)'; g.lineWidth = 5; g.stroke();
      // 거품: 밀려온 줄 하나는 또렷하게, 밖의 두 줄은 끊기며 옅게
      for (const [d, a, ww] of [[0.05, 0.92, 2.4], [0.5, 0.5, 1.5], [1.15, 0.3, 1.1], [2.0, 0.17, 1]] as const) for (let q = 0; q + 1 < l.out.length; q++) {
        const p = l.out[q], p2 = l.out[q + 1]; if (!nearPt(p)) continue;
        const r = hsh(Math.round(p[0] * 2.1 + d * 9), Math.round(p[1] * 2.3 - d * 5)); if (d > 0.1 && r < 0.18 + d * 0.16) continue;
        const wob = d > 0.1 ? Math.sin(p[0] * 0.9 + p[1] * 0.7 + d * 7) * 0.12 : 0, wob2 = d > 0.1 ? Math.sin(p2[0] * 0.9 + p2[1] * 0.7 + d * 7) * 0.12 : 0;
        const [ax, ay] = S(p[0] + l.nrm[q][0] * (d + wob), p[1] + l.nrm[q][1] * (d + wob)), [bx, by] = S(p2[0] + l.nrm[q + 1][0] * (d + wob2), p2[1] + l.nrm[q + 1][1] * (d + wob2));
        g.strokeStyle = `rgba(250,254,252,${(a * (0.6 + r * 0.4)).toFixed(3)})`; g.lineWidth = ww; g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.stroke();
      }
    }
    // ── 앞에서 보이는 벽 (물이 앞쪽인 끝)
    for (const e of near) {
      if (e.k === 3 || e.n[0] + e.n[1] <= 0) continue;
      const [ax, ay] = S(e.a[0], e.a[1]), [bx, by] = S(e.b[0], e.b[1]), sd = Math.floor(hsh(e.i * 7 + e.n[0], e.j * 5 + e.n[1] * 3) * 997);
      const col = e.n[0] === 0 ? LK.lit : e.n[1] === 0 ? LK.dark : LK.mid;
      const band = (a: number, b: number, c: string) => fillQ([[ax, ay + a], [bx, by + a], [bx, by + b], [ax, ay + b]], c);
      const along = (t: number, dy: number): Pt => [ax + (bx - ax) * t, ay + (by - ay) * t + dy];
      if (e.k === 1) { // 잔교: 테두리 판 · 그 아래 어두운 틈 · 말뚝 · 물에 진 그림자
        band(DECK_H, DECK_H + 12, 'rgba(6,24,36,0.34)');
        for (const t of [0.12, 0.62]) { const [px, py] = along(t + (sd % 5) * 0.03, 0); g.fillStyle = '#4c3b29'; g.fillRect(Math.round(px) - 2, Math.round(py) + DECK_H - 1, 4, 11); g.fillStyle = '#6d563c'; g.fillRect(Math.round(px) - 2, Math.round(py) + DECK_H - 1, 1, 11); g.fillStyle = 'rgba(240,250,250,0.55)'; g.fillRect(Math.round(px) - 4, Math.round(py) + DECK_H + 10, 8, 1); }
        band(0, DECK_H, LK.fascia); band(0, 1.6, LK.trim); band(DECK_H - 1.2, DECK_H, 'rgba(30,20,10,0.45)');
        continue;
      }
      if (e.k === 4) { // 찻길 다리: 난간벽 · 들보 · 다리 밑 어둠 · 교각
        band(7, 26, 'rgba(8,22,32,0.62)'); band(26, 32, 'rgba(8,22,32,0.28)');
        if (((e.i + e.j) % 9 + 9) % 9 === 0) { const [px, py] = along(0.5, 7); g.fillStyle = '#8d8778'; g.fillRect(Math.round(px) - 6, Math.round(py), 12, 21); g.fillStyle = '#aaa391'; g.fillRect(Math.round(px) - 6, Math.round(py), 4, 21); g.fillStyle = 'rgba(240,250,250,0.6)'; g.fillRect(Math.round(px) - 9, Math.round(py) + 20, 18, 1); }
        band(0, 9, col); band(0, 2, LK.top); band(6.6, 9, 'rgba(40,34,24,0.35)');
        continue;
      }
      const H = e.k === 5 ? Math.min(7, LK.H) : LK.H;
      band(0, H, col); band(0, 2.4, LK.top); band(2.4, 3.4, 'rgba(40,34,24,0.28)');
      band(H - 4.4, H - 1, LK.moss); band(H - 1, H + 2.5, 'rgba(8,26,38,0.42)');
      g.strokeStyle = LK.seam; g.lineWidth = 1; // 돌 이음매
      if (H > 9) { const mid = 3.4 + (H - 7.8) / 2; g.beginPath(); const q0 = along(0, mid), q1 = along(1, mid); g.moveTo(q0[0], q0[1]); g.lineTo(q1[0], q1[1]); for (let c = 0; c < 3; c++) { const [px, py] = along((c + 0.3) / 3, 3.4); g.moveTo(Math.round(px) + 0.5, py); g.lineTo(Math.round(px) + 0.5, py + mid - 3.4); const [rx, ry] = along((c + 0.8) / 3, mid); g.moveTo(Math.round(rx) + 0.5, ry); g.lineTo(Math.round(rx) + 0.5, ry + H - 4.4 - mid); } g.stroke(); }
      else { g.beginPath(); for (let c = 0; c < 2; c++) { const [px, py] = along((c + 0.4) / 2, 3); g.moveTo(Math.round(px) + 0.5, py); g.lineTo(Math.round(px) + 0.5, py + H - 5); } g.stroke(); }
      for (let c = 0; c < 3; c++) { const [px, py] = along(((sd * 7 + c * 31) % 97) / 97, H + 1 + (c % 2)); g.fillStyle = 'rgba(244,252,252,0.62)'; g.fillRect(Math.round(px) - 2, Math.round(py), 5, 1); }
      if (z.city === 'dubai' && e.k === 2 && sd % 11 === 0) { const [px, py] = along(0.5, 5); g.fillStyle = '#d2453a'; g.beginPath(); g.arc(px, py + 2, 3.4, 0, 7); g.fill(); g.fillStyle = col; g.beginPath(); g.arc(px, py + 2, 1.7, 0, 7); g.fill(); g.fillStyle = '#f4f0e6'; g.fillRect(px - 3.6, py + 1.3, 1.8, 1.6); g.fillRect(px + 1.8, py + 1.3, 1.8, 1.6); } // 벽에 건 구명환
    }
    g.restore();
  }
  // ── 모래: 물에 가까울수록 젖어 짙다
  if (lines.length) {
    const sand = new Path2D(); let n = 0;
    for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) if (kAt(i, j) === 3) { poly(sand, [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]]); n++; }
    for (const c of C.cuts) if (c.k === 3 && c.i >= i0 && c.i < i1 && c.j >= j0 && c.j < j1) { poly(sand, c.tri); n++; }
    if (n) { g.save(); g.clip(sand); g.lineJoin = 'round'; g.lineCap = 'round'; for (const l of lines) for (let q = 0; q < 9; q++) { const ww = 140 - q * 14, a = 0.03 + q * 0.011; trace(l.out); g.strokeStyle = `rgba(150,112,58,${a})`; g.lineWidth = ww; g.stroke(); } g.restore(); }
  }
  // ── 잔교의 널
  const deck = (i: number, j: number, tri?: Pt[], ax = C.axis[(j - y0) * w + i - x0]) => {
    const T4: Pt[] = tri ?? [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]];
    g.save(); g.beginPath(); poly(g, T4); g.clip();
    const N = 5;
    for (let q = 0; q < N; q++) { const a = q / N, b = (q + 1) / N + 0.02, pts: Pt[] = ax === 0 ? [[i + a, j], [i + b, j], [i + b, j + 1], [i + a, j + 1]] : [[i, j + a], [i + 1, j + a], [i + 1, j + b], [i, j + b]]; fillQ(pts.map((p) => S(p[0], p[1])), LK.plank[Math.floor(hsh(ax === 0 ? i * 5 + q : i * 3, ax === 0 ? j * 3 : j * 5 + q) * LK.plank.length)]); }
    g.strokeStyle = 'rgba(58,40,22,0.34)'; g.lineWidth = 1; g.beginPath();
    for (let q = 0; q < N; q++) { const a = q / N, p = ax === 0 ? S(i + a, j) : S(i, j + a), r = ax === 0 ? S(i + a, j + 1) : S(i + 1, j + a); g.moveTo(p[0], p[1]); g.lineTo(r[0], r[1]); }
    g.stroke();
    if (hsh(i * 11, j * 13) < 0.25) { const [x, y] = S(i + 0.3 + hsh(i, j) * 0.4, j + 0.5); g.fillStyle = 'rgba(255,246,226,0.14)'; g.beginPath(); g.ellipse(x, y, 12, 5, 0, 0, 7); g.fill(); }
    g.restore();
  };
  for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) if (kAt(i, j) === 1) deck(i, j);
  for (const c of C.cuts) if (c.k === 1 && c.i >= i0 && c.i < i1 && c.j >= j0 && c.j < j1) deck(c.i, c.j, c.tri, C.axis[(c.from[1] - y0) * w + c.from[0] - x0]);
  // ── 땅 끝 덮개돌 · 잔교 테두리 (뒤쪽에 물이 있는 끝은 낮은 턱이 솟아 물을 가린다)
  const inset = (e: Edge, d: number): [Pt, Pt] => { const l = Math.hypot(e.n[0], e.n[1]); const nx = (e.n[0] / l) * d, ny = (e.n[1] / l) * d; return [[e.a[0] - nx, e.a[1] - ny], [e.b[0] - nx, e.b[1] - ny]]; };
  const mine = near.filter((e) => e.i >= i0 - 1 && e.i <= i1 && e.j >= j0 - 1 && e.j <= j1).sort((p, q) => p.i + p.j - q.i - q.j);
  g.save();
  { const [ax, ay] = S(i0, j0), [bx, by] = S(i1, j0), [cx, cy] = S(i1, j1), [dx, dy] = S(i0, j1); g.beginPath(); g.moveTo(ax, ay - 14); g.lineTo(bx + 4, by - 12); g.lineTo(bx + 4, by + 2); g.lineTo(cx, cy + 18); g.lineTo(dx - 4, dy + 2); g.lineTo(dx - 4, dy - 12); g.closePath(); g.clip(); }
  for (const e of mine) {
    if (e.k === 3) continue;
    const s = e.n[0] + e.n[1], hid = s < 0, A = S(e.a[0], e.a[1]), Bp = S(e.b[0], e.b[1]);
    if (e.k === 1) {
      const [p, q] = inset(e, 0.09), P2 = S(p[0], p[1]), Q2 = S(q[0], q[1]), up = hid ? 2.5 : 0;
      if (hid) { fillQ([[P2[0], P2[1]], [Q2[0], Q2[1]], [Q2[0], Q2[1] - up], [P2[0], P2[1] - up]], 'rgba(90,70,44,0.8)'); }
      fillQ([[A[0], A[1] - up], [Bp[0], Bp[1] - up], [Q2[0], Q2[1] - up], [P2[0], P2[1] - up]], LK.trim);
      continue;
    }
    const D = e.k === 5 ? 0.12 : 0.2, KH = hid ? (e.k === 4 ? 8 : LK.kerb) : 0, [p, q] = inset(e, D), P2 = S(p[0], p[1]), Q2 = S(q[0], q[1]);
    if (hid) { // 뒤쪽 물에 진 벽 그늘 → 턱의 앞면 → 윗면
      g.strokeStyle = 'rgba(6,26,40,0.26)'; g.lineWidth = 5; g.beginPath(); g.moveTo(A[0], A[1] - KH - 2); g.lineTo(Bp[0], Bp[1] - KH - 2); g.stroke();
      fillQ([P2, Q2, [Q2[0], Q2[1] - KH], [P2[0], P2[1] - KH]], e.n[0] === 0 ? LK.lit : e.n[1] === 0 ? LK.dark : LK.mid);
    }
    fillQ([[A[0], A[1] - KH], [Bp[0], Bp[1] - KH], [Q2[0], Q2[1] - KH], [P2[0], P2[1] - KH]], LK.top);
    g.strokeStyle = LK.topHi; g.lineWidth = 1; g.beginPath(); g.moveTo(A[0], A[1] - KH + 0.5); g.lineTo(Bp[0], Bp[1] - KH + 0.5); g.stroke();
    if (!hid) { g.strokeStyle = 'rgba(80,66,42,0.35)'; g.beginPath(); g.moveTo(P2[0], P2[1]); g.lineTo(Q2[0], Q2[1]); g.stroke(); }
    { const t = 0.5, x = A[0] + (P2[0] - A[0]), y = A[1] + (P2[1] - A[1]); g.strokeStyle = 'rgba(90,76,50,0.3)'; g.beginPath(); g.moveTo(A[0], A[1] - KH); g.lineTo(x, y - KH); g.stroke(); void t; } // 돌 사이 줄눈
  }
  g.restore();
  // ── 잔교의 말뚝(흰 머리) · 전기함: 끝 모서리마다 정해진 자리에
  for (const e of mine) {
    if (e.k !== 1 || e.i < i0 || e.i >= i1 || e.j < j0 || e.j >= j1) continue;
    const r = hsh(e.i * 17 + e.n[0] * 3, e.j * 19 + e.n[1] * 5);
    if (r < 0.3) { // 말뚝
      const [x, y] = S((e.a[0] + e.b[0]) / 2 + e.n[0] * 0.06, (e.a[1] + e.b[1]) / 2 + e.n[1] * 0.06), top = 13;
      g.fillStyle = '#5a4632'; g.fillRect(Math.round(x) - 2, Math.round(y) - top, 5, top + (e.n[0] + e.n[1] > 0 ? 9 : 1)); g.fillStyle = '#7d6547'; g.fillRect(Math.round(x) - 2, Math.round(y) - top, 2, top + (e.n[0] + e.n[1] > 0 ? 9 : 1));
      g.fillStyle = '#f3f1ea'; g.fillRect(Math.round(x) - 3, Math.round(y) - top - 2, 7, 3); g.fillStyle = '#c9c6bc'; g.fillRect(Math.round(x) + 1, Math.round(y) - top - 2, 3, 3);
    } else if (z.city === 'dubai' && r > 0.955) { // 배에 물 · 전기를 대는 흰 기둥
      const [p] = [inset(e, 0.2)[0]], [x, y] = S(p[0], p[1]); g.fillStyle = 'rgba(0,0,0,0.2)'; g.fillRect(Math.round(x) - 3, Math.round(y) - 1, 9, 3); g.fillStyle = '#eef0f0'; g.fillRect(Math.round(x) - 2, Math.round(y) - 15, 5, 15); g.fillStyle = '#c2c8cc'; g.fillRect(Math.round(x) + 1, Math.round(y) - 15, 2, 15); g.fillStyle = '#4ab4e8'; g.fillRect(Math.round(x) - 2, Math.round(y) - 14, 5, 2);
    }
  }
}

/** 잔교(물 위의 좁은 보도)인가 — 나무를 심거나 차를 세우지 않는 칸 */
export function onPier(z: Zone, i: number, j: number): boolean {
  if (groundAt(z, i, j) !== 'walk') return false;
  for (let b = -4; b <= 0; b++) for (let a = -4; a <= 0; a++) {
    let ok = true;
    for (let y = 0; y < 5 && ok; y++) for (let x = 0; x < 5 && ok; x++) { const t = groundAt(z, i + a + x, j + b + y); if (t === 'water' || t === 'void') ok = false; }
    if (ok) return false;
  }
  return true;
}

/**
 * 318차 두바이의 바닥: 잿빛 빈터를 모래빛 블록 바닥으로 · 보도는 밝은 석재 판 · 안쪽 길(아스팔트)에는 연석 — 모래밭과 맞닿은 끝은 모래가 흩어져 넘어온다.
 *  (빈터가 도시의 절반이라 어디나 시멘트 마당 같았다)
 */
export function paintDubaiFloor(g: G, z: Zone, i0: number, i1: number, j0: number, j1: number, S: SFn) {
  const m = z.beyond?.m ?? 0, sand = (i: number, j: number) => !!z.sand?.has(m ? mirror(z.H, m, j) * z.W + mirror(z.W, m, i) : j * z.W + i);
  const isS = (i: number, j: number) => { const t = groundAt(z, i, j); return (t === 'lot' || t === 'park') && sand(i, j); };
  const lot = new Path2D(), walk = new Path2D(), lots: Pt[] = [], walks: Pt[] = [];
  const dia = (p: Path2D, i: number, j: number) => { [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].forEach(([x, y], q) => { const [a, b] = S(x, y); if (q) p.lineTo(a, b); else p.moveTo(a, b); }); p.closePath(); };
  for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) { const t = groundAt(z, i, j); if ((t === 'lot' || t === 'block') && !sand(i, j)) { dia(lot, i, j); lots.push([i, j]); } else if (t === 'walk') { dia(walk, i, j); walks.push([i, j]); } }
  g.fillStyle = 'rgba(224,204,164,0.46)'; g.fill(lot); g.fillStyle = 'rgba(246,235,212,0.46)'; g.fill(walk);
  const ln = (a: Pt, b: Pt) => { g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); };
  g.lineWidth = 1; g.strokeStyle = 'rgba(116,92,54,0.13)'; g.beginPath(); for (const [i, j] of lots) { ln(S(i, j + 0.5), S(i + 1, j + 0.5)); ln(S(i, j), S(i + 1, j)); ln(S(i + (j % 2 ? 0.25 : 0.75), j), S(i + (j % 2 ? 0.25 : 0.75), j + 0.5)); ln(S(i + (j % 2 ? 0.75 : 0.25), j + 0.5), S(i + (j % 2 ? 0.75 : 0.25), j + 1)); } g.stroke();
  for (const [i, j] of lots) for (let q = 0; q < 2; q++) { const r = hsh(i * 7 + q, j * 9 + 3); if (r > 0.2) continue; const a = q * 0.5, p = [S(i + a, j + a), S(i + a + 0.5, j + a), S(i + a + 0.5, j + a + 0.5), S(i + a, j + a + 0.5)]; g.beginPath(); p.forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fillStyle = r < 0.1 ? 'rgba(150,116,66,0.13)' : 'rgba(255,246,222,0.16)'; g.fill(); }
  g.strokeStyle = 'rgba(128,108,72,0.2)'; g.beginPath(); for (const [i, j] of walks) { ln(S(i, j), S(i + 1, j)); ln(S(i, j), S(i, j + 1)); } g.stroke();
  g.strokeStyle = 'rgba(255,255,255,0.12)'; g.beginPath(); for (const [i, j] of walks) ln(S(i + 0.5, j), S(i + 0.5, j + 1)); g.stroke();
  // 연석: 아스팔트와 다른 바닥이 만나는 줄
  const curb = (p: Pt, q: Pt, up: boolean) => { g.strokeStyle = 'rgba(70,62,50,0.55)'; g.lineWidth = 3; g.beginPath(); ln([p[0], p[1] + (up ? 1 : -0.5)], [q[0], q[1] + (up ? 1 : -0.5)]); g.stroke(); g.strokeStyle = '#e6dcc6'; g.lineWidth = 1.6; g.beginPath(); ln([p[0], p[1] - (up ? 0.5 : 1)], [q[0], q[1] - (up ? 0.5 : 1)]); g.stroke(); };
  const cutC = (i: number, j: number) => softCorners(z, i, j).filter((c) => c.X === 'soi'), gone = new Set<string>(); // 모서리를 비스듬히 깎은 칸은 연석도 비스듬히
  for (let j = j0 - 1; j <= j1; j++) for (let i = i0 - 1; i <= i1; i++) { const t = groundAt(z, i, j); if (t !== 'lot' && t !== 'park' && t !== 'block') continue; for (const c of cutC(i, j)) { const [q, a, b] = c.tri; gone.add(`${i},${j},${c.from[0] - i},0`); gone.add(`${i},${j},0,${q[1] > j ? 1 : -1}`); if (i >= i0 && i < i1 && j >= j0 && j < j1) curb(S(a[0], a[1]), S(b[0], b[1]), false); } }
  for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) {
    if (groundAt(z, i, j) !== 'soi') continue;
    for (const [dx, dy, a, b] of [[0, -1, [i, j], [i + 1, j]], [0, 1, [i, j + 1], [i + 1, j + 1]], [-1, 0, [i, j], [i, j + 1]], [1, 0, [i + 1, j], [i + 1, j + 1]]] as [number, number, Pt, Pt][]) {
      const t = groundAt(z, i + dx, j + dy); if (t === 'soi' || t === 'road' || t === 'cross' || t === 'water' || t === 'void') continue;
      if (gone.has(`${i + dx},${j + dy},${-dx},${-dy}`)) continue;
      curb(S(a[0], a[1]), S(b[0], b[1]), dx + dy < 0);
    }
  }
  // 모래가 흩어져 넘어온 끝
  if (z.sand) for (const [i, j] of [...lots, ...walks]) {
    const N = [[-1, 0], [1, 0], [0, -1], [0, 1]].filter(([a, b]) => isS(i + a, j + b)); if (!N.length) continue;
    g.save(); g.beginPath(); { const p = [S(i, j), S(i + 1, j), S(i + 1, j + 1), S(i, j + 1)]; p.forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); } g.clip();
    if (N.length >= 2 && N.some(([a]) => a) && N.some(([, b]) => b)) { const a = N.find((q) => q[0])![0], b = N.find((q) => q[1])![1], cx = a > 0 ? i + 1 : i, cy = b > 0 ? j + 1 : j, p = [S(cx, cy), S(cx - a, cy), S(cx, cy - b)]; g.beginPath(); p.forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fillStyle = '#e8d4a2'; g.fill(); }
    for (const [a, b] of N) for (let q = 0; q < 9; q++) { const u = hsh(i * 5 + q * 3 + a, j * 7 + b * 2 + q), v = Math.pow(hsh(j * 3 + q, i * 9 + a + b * 3), 1.7) * 0.75, x = a ? (a > 0 ? i + 1 - v : i + v) : i + u, y = b ? (b > 0 ? j + 1 - v : j + v) : j + u, [px, py] = S(x, y), r = 9 * (1 - v) + 1.5; g.fillStyle = `rgba(232,212,162,${(0.85 - v * 0.7).toFixed(2)})`; g.beginPath(); g.ellipse(px, py, r * 1.5, r * 0.75, 0, 0, 7); g.fill(); }
    g.restore();
  }
}
