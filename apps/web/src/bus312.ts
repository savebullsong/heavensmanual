/**
 * 312차 바바오요의 시내버스 — 번호를 달고 정해진 길을 도는 버스 다섯 대. 세워서 타고 다닐 수 있다.
 *
 *  길: 큰길(동쪽으로) → 남북 골목 → 강 쪽 길(서쪽으로) → 남북 골목 — 모두 시계 방향 (오른쪽 통행 · 서로 마주치지 않는다)
 *  때: 어디쯤 있는지는 시계로 정해진다 (busSched) — 누구 화면에서나 같은 자리. 세우거나 길이 막혀 늦으면 조금 서둘러 제때로 돌아온다.
 *  그림: 어느 쪽으로 돌아도 보이게 그 자리에서 그린다 (세 토막 — 곁에 선 사람과 앞뒤가 맞게)
 */
import { iso } from './gfx.ts';
import { TYPES, type Zone } from './zone.ts';

export const BUS_L = 4.6, BUS_W = 1.34;
export interface BusLiv { a: string; b: string; s: string; name: string }
export interface BusLine { n: number; liv: BusLiv; /** 큰길의 서쪽 · 동쪽 골목, 남쪽 길 (칸의 어림값) */ w: number; e: number; s: number; off: number; /** 시장길: 두 갈래 길 사이 한가운데로 (양쪽에 좌판이 있다) */ dual?: 1 }
/** 번호 · 색 · 도는 길. 차체의 글은 어느 곳에나 있을 말로만 (실제 회사 이름은 쓰지 않는다) */
export const BUS_LINES: readonly BusLine[] = [
  { n: 3, liv: { a: '#e9b52a', b: '#f6efdc', s: '#2f7a46', name: 'MALECÓN' }, w: 70, e: 205, s: 112, off: 0 },
  { n: 7, liv: { a: '#2f8a58', b: '#f2f0e6', s: '#e8c33a', name: 'MERCADO' }, w: 46, e: 128, s: 67, off: 0.35 },
  { n: 12, liv: { a: '#2c63b0', b: '#eef2f5', s: '#d8402e', name: 'CATEDRAL' }, w: 99, e: 177, s: 89.5, off: 0.6, dual: 1 },
  { n: 15, liv: { a: '#c8402c', b: '#f5eee2', s: '#f0c84a', name: 'PUERTO' }, w: 148, e: 234, s: 112, off: 0.2 },
  { n: 21, liv: { a: '#7a4a9a', b: '#f3eee6', s: '#58b0a8', name: 'CENTRO' }, w: 70, e: 177, s: 112, off: 0.82 },
];
/** 차장이 서 있는 정류장 셋에 더해, 사람이 타고 내리는 두 곳 (강변 · 동쪽 골목) */
export const BUS_MORE: readonly [number, number][] = [[152, 111], [234, 88]];
export interface BusRoute { n: number; pts: [number, number][]; cum: number[]; len: number; /** 정류장 (길 위의 자리 · 몇 번째 정류장인가) */ stops: { s: number; k: number }[]; /** 시계: 0.5칸마다 지나는 때 (초) */ T: number[]; total: number; off: number }

const SPD_AVE = 5, SPD_SOI = 3.5, SPD_TURN = 2.1, DWELL = 5;
/** 그 길의 가운데를 따라 점을 놓는다 */
function ave(z: Zone, i: number): number { let e = -1; for (let j = 30; j < 56; j++) { const t = TYPES[z.tiles[j * z.W + Math.max(0, Math.min(z.W - 1, i))]]; if (t === 'road' || t === 'cross') e = j; } return e; }
function mid(z: Zone, along: number, guess: number, vertical: boolean): number {
  const at = (k: number) => TYPES[vertical ? z.tiles[along * z.W + k] : z.tiles[k * z.W + along]];
  let best = guess, bd = 1.7;
  for (let k = Math.round(guess) - 4; k <= Math.round(guess) + 3; k++) if (at(k) === 'soi' && at(k + 1) === 'soi' && at(k + 2) !== 'soi' && at(k - 1) !== 'soi') { const d = Math.abs(k + 1 - guess); if (d < bd) { bd = d; best = k + 1; } } else if (at(k) === 'soi' && at(k + 1) !== 'soi' && at(k - 1) !== 'soi' && Math.abs(k + 0.5 - guess) < 1 && bd > 1) { best = k + 0.2; bd = 1; } // 한 칸으로 좁아지는 목
  return best;
}
function dual(z: Zone, i: number, g: number): number { let a = -1, b = -1; for (let j = 83; j <= 93; j++) if (TYPES[z.tiles[j * z.W + i]] === 'soi') { if (a < 0) a = j; b = j; } return b - a >= 3 && b - a <= 5 ? (a + b + 1) / 2 : g; }
const smooth = (a: number[], r: number) => a.map((_, k) => { let s = 0, n = 0; for (let q = Math.max(0, k - r); q <= Math.min(a.length - 1, k + r); q++) { s += a[q]; n++; } return s / n; });
export function busRoutes(z: Zone, stopAt: readonly (readonly number[])[]): BusRoute[] {
  return BUS_LINES.map((l) => {
    const run = (a: number, b: number, f: (k: number, g: number) => number, g0: number) => { const ks: number[] = [], vs: number[] = []; let g = g0; for (let k = a; a < b ? k <= b : k >= b; k += a < b ? 1 : -1) { g = f(k, g); ks.push(k + 0.5); vs.push(g); } return [ks, vs] as const; };
    const J0 = 45, S = l.s;
    const [nx, ny0] = run(l.w, l.e, (i) => ave(z, i) + 0.05, 45), [ey, ex0] = run(J0 + 1, Math.round(S), (j, g) => mid(z, j, g, true), l.e), [sx, sy0] = run(l.e, l.w, (i, g) => (l.dual ? dual(z, i, g) : mid(z, i, g, false)), S), [wy, wx0] = run(Math.round(S), J0 + 1, (j, g) => mid(z, j, g, true), l.w);
    // 부드럽게 펴고, 건물 모서리에 차체가 닿는 곳은 반대쪽으로 비켜 간다
    const hard = (i: number, j: number) => { const t = TYPES[z.tiles[j * z.W + i]]; return t === 'block' || t === 'water' || t === 'void'; };
    const ease = (ks: number[], vs: number[], vertical: boolean) => { const a = smooth(vs, 5); for (let q = 0; q < 2; q++) { for (let k = 0; k < a.length; k++) for (let n = 0; n < 8; n++) { const c = Math.floor(ks[k]), h = (o: number) => [-1, 0, 1].some((d) => (vertical ? hard(Math.floor(a[k] + o), c + d) : hard(c + d, Math.floor(a[k] + o)))); const lo = h(-0.8), hi = h(0.8); if (lo === hi) break; a[k] += hi ? -0.1 : 0.1; } const b = smooth(a, 1); for (let k = 0; k < a.length; k++) a[k] = b[k]; } return a; };
    const ny = smooth(ny0, 5), ex = ease(ey, ex0, true), sy = ease(sx, sy0, false), wx = ease(wy, wx0, true);
    // 네 변을 모서리에서 만나게 잘라 잇는다
    const top: [number, number][] = nx.map((x, k) => [x, ny[k]]), right: [number, number][] = ey.map((y, k) => [ex[k], y]), bot: [number, number][] = sx.map((x, k) => [x, sy[k]]), left: [number, number][] = wy.map((y, k) => [wx[k], y]);
    const R = 2.4, xe = right[0][0], yb = bot[0][1], xe2 = right[right.length - 1][0], xw = left[0][0], xw2 = left[left.length - 1][0], yb2 = bot[bot.length - 1][1], yt = top[top.length - 1][1], yt0 = top[0][1];
    const T = top.filter(([x]) => x > xw2 + R && x < xe - R), E = right.filter(([, y]) => y > yt + R && y < yb - R), B = bot.filter(([x]) => x < xe2 - R && x > xw + R), W = left.filter(([, y]) => y < yb2 - R && y > yt0 + R);
    const arc = (p: [number, number], c: [number, number], q: [number, number]): [number, number][] => [0.15, 0.3, 0.45, 0.6, 0.75, 0.9].map((u) => [(1 - u) ** 2 * p[0] + 2 * u * (1 - u) * c[0] + u * u * q[0], (1 - u) ** 2 * p[1] + 2 * u * (1 - u) * c[1] + u * u * q[1]]);
    const lst = <X,>(a: X[]) => a[a.length - 1];
    const pts: [number, number][] = [...T, ...arc(lst(T), [E[0][0], lst(T)[1]], E[0]), ...E, ...arc(lst(E), [lst(E)[0], B[0][1]], B[0]), ...B, ...arc(lst(B), [W[0][0], lst(B)[1]], W[0]), ...W, ...arc(lst(W), [lst(W)[0], T[0][1]], T[0])];
    pts.push([...pts[0]]);
    const cum = [0]; for (let k = 1; k < pts.length; k++) cum.push(cum[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]));
    const rt: BusRoute = { n: l.n, pts, cum, len: lst(cum), stops: [], T: [], total: 0, off: l.off };
    stopAt.forEach((c, k) => { let b = -1, bd = 5; for (let s = 0; s < rt.len; s += 0.5) { const q = busAt(rt, s), d = Math.hypot(q.x - c[0], q.y - c[1]); if (d < bd) { bd = d; b = s; } } if (b >= 0) rt.stops.push({ s: b, k }); });
    let t = 0; rt.T = [0];
    for (let s = 0; s < rt.len; s += 0.5) { t += Math.min(0.5, rt.len - s) / busSpeed(rt, s); if (rt.stops.some((q) => q.s >= s && q.s < s + 0.5)) t += DWELL; rt.T.push(t); }
    rt.total = t;
    return rt;
  });
}
/** 길 위의 자리 · 향한 쪽 (모퉁이에서는 부드럽게) */
export function busAt(r: BusRoute, s: number): { x: number; y: number; hx: number; hy: number } {
  const P = (u: number): [number, number] => { u = ((u % r.len) + r.len) % r.len; let a = 0, b = r.cum.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (r.cum[m] <= u) a = m; else b = m; } const L = r.cum[b] - r.cum[a] || 1, v = (u - r.cum[a]) / L; return [r.pts[a][0] + (r.pts[b][0] - r.pts[a][0]) * v, r.pts[a][1] + (r.pts[b][1] - r.pts[a][1]) * v]; };
  const [x, y] = P(s), f = P(s + 1.5), b = P(s - 1.5), hx = f[0] - b[0], hy = f[1] - b[1], h = Math.hypot(hx, hy) || 1;
  return { x, y, hx: hx / h, hy: hy / h };
}
export function busSpeed(r: BusRoute, s: number): number { const a = busAt(r, s), b = busAt(r, s + 2.2), turn = a.hx * b.hx + a.hy * b.hy < 0.94 || (Math.abs(a.hx) > 0.2 && Math.abs(a.hy) > 0.2); return turn ? SPD_TURN : a.y < 50 && a.hx > 0.9 ? SPD_AVE : SPD_SOI; }
/** 지금 시계로 있어야 할 자리 */
export function busSched(r: BusRoute, now = Date.now()): number {
  const t = ((now / 1000 + r.off * r.total) % r.total + r.total) % r.total; let a = 0, b = r.T.length - 1;
  while (b - a > 1) { const m = (a + b) >> 1; if (r.T[m] <= t) a = m; else b = m; }
  const st = r.stops.find((q) => q.s >= a * 0.5 && q.s < a * 0.5 + 0.5), mv = r.T[b] - r.T[a] - (st ? DWELL : 0), u = t - r.T[a];
  if (st) { const u0 = ((st.s - a * 0.5) / 0.5) * mv; return Math.min(r.len, a * 0.5 + (u < u0 ? (u / mv) * 0.5 : u < u0 + DWELL ? st.s - a * 0.5 : ((u - DWELL) / mv) * 0.5)); }
  return Math.min(r.len, a * 0.5 + (u / (mv || 1)) * 0.5);
}

// ───────── 그림 ─────────
const K = 2, ANG = 16, HB = 5, HT = 47;
const hex = (c: string) => [1, 3, 5].map((k) => parseInt(c.slice(k, k + 2), 16));
const lit = (c: string, k: number) => { const [r, g, b] = hex(c); return `rgb(${[r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v * k)))).join(',')})`; };
export const busAng = (hx: number, hy: number) => ((Math.round(Math.atan2(hy, hx) / (Math.PI * 2 / ANG)) % ANG) + ANG) % ANG;
export const busDir = (a: number): [number, number] => [Math.cos((a * Math.PI * 2) / ANG), Math.sin((a * Math.PI * 2) / ANG)];
const HEADS = ['#2a201a', '#3a2a1e', '#1a1614', '#4a3424', '#d8d0c0'], SHIRT = ['#c4503a', '#e8e0c8', '#3a6a94', '#e8a83a', '#4a7a4a'];
/** 버스 한 토막 (0 앞 · 1 가운데 · 2 뒤) — 원점은 그 토막의 바닥 한가운데 */
export function busPart(line: BusLine, a: number, part: 0 | 1 | 2, night: boolean): { canvas: HTMLCanvasElement; ax: number; ay: number } {
  const c = document.createElement('canvas'), Wd = 106, Hd = 118, ox = 53, oy = 88; c.width = Wd * K; c.height = Hd * K;
  const g = c.getContext('2d')!; g.scale(K, K); g.translate(ox, oy); g.lineJoin = 'round';
  const [hx, hy] = busDir(a), Lp = BUS_L / 3, w = BUS_W / 2, u1 = Lp / 2 + (part === 0 ? 0 : 0.03), u0 = -Lp / 2 - (part === 2 ? 0 : 0.03), liv = line.liv;
  const P = (u: number, v: number, h: number): [number, number] => { const [sx, sy] = iso(u * hx - v * hy, u * hy + v * hx); return [sx, sy - h]; };
  const poly = (ps: [number, number][], f: string) => { g.beginPath(); ps.forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fillStyle = f; g.fill(); };
  const quad = (ua: number, ub: number, v: number, za: number, zb: number, f: string) => poly([P(ua, v, za), P(ub, v, za), P(ub, v, zb), P(ua, v, zb)], f);
  const cross = (u: number, va: number, vb: number, za: number, zb: number, f: string) => poly([P(u, va, za), P(u, vb, za), P(u, vb, zb), P(u, va, zb)], f);
  /** 면에 적은 글 (o 원점 · ex 글이 나아가는 쪽) */
  const text = (s: string, o: [number, number], ex: [number, number], ey: [number, number], px: number, f: string, maxW: number, st?: string) => {
    g.save(); g.transform(ex[0], ex[1], ey[0], ey[1], o[0], o[1]); g.font = `900 ${px}px 'Arial Black', Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    const m = g.measureText(s).width; if (m > maxW) g.scale(maxW / m, 1); if (st) { g.lineWidth = 2.2; g.strokeStyle = st; g.strokeText(s, 0, 0); } g.fillStyle = f; g.fillText(s, 0, 0); g.restore();
  };
  const T = 32; // 글의 자: 한 칸 = 32
  // 그림자
  g.save(); g.filter = 'blur(2px)'; poly([P(u0 - 0.05, -w - 0.12, 0), P(u1 + 0.05, -w - 0.12, 0), P(u1 + 0.05, w + 0.12, 0), P(u0 - 0.05, w + 0.12, 0)], 'rgba(20,14,10,0.42)'); g.restore();
  // 보이는 옆면: 법선이 화면 앞(+i +j)을 보는 쪽
  const nr: [number, number] = [-hy, hx], side = nr[0] + nr[1] > 0 ? 1 : -1, sn: [number, number] = [nr[0] * side, nr[1] * side], ks = 0.8 + 0.2 * Math.max(0, sn[1]) - (Math.abs(sn[0] + sn[1]) < 0.2 ? 0.1 : 0), vS = w * side, right = side > 0;
  const front = hx + hy > 0.02, back = hx + hy < -0.02, fn: [number, number] = front ? [hx, hy] : [-hx, -hy], kf = 0.8 + 0.2 * Math.max(0, fn[1]);
  const wheel = (u: number) => { const ps: [number, number][] = [], hub: [number, number][] = []; for (let k = 0; k < 18; k++) { const t = (k / 18) * Math.PI * 2; ps.push(P(u + Math.cos(t) * 0.215, vS * 1.01, 6.4 + Math.sin(t) * 6.6)); hub.push(P(u + Math.cos(t) * 0.1, vS * 1.02, 6.4 + Math.sin(t) * 3.1)); } poly(ps, '#17171a'); poly(hub, '#9a9ca2'); };
  // 옆면
  quad(u0, u1, vS, HB, 25, lit(liv.a, ks)); quad(u0, u1, vS, 25, HT, lit(liv.b, ks)); quad(u0, u1, vS, 22.6, 25.4, lit(liv.s, ks)); quad(u0, u1, vS, HB, 9, lit(liv.a, ks * 0.62));
  for (const [z0, z1, al] of [[HB, 8, 0.34], [8, 11, 0.22], [11, 14, 0.12], [14, 17, 0.05]] as const) quad(u0, u1, vS, z0, z1, `rgba(128,98,62,${al})`); // 길의 먼지
  const door = right && part !== 2, du: [number, number] = part === 0 ? [u1 - 0.66, u1 - 0.18] : [-0.22, 0.22];
  const wins: [number, number][] = part === 0 && right ? [[u0 + 0.08, u0 + 0.74]] : part === 1 && right ? [[u0 + 0.06, -0.29], [0.29, u1 - 0.06]] : [[u0 + 0.08, -0.05], [0.05, u1 - (part === 0 ? 0.16 : 0.08)]];
  wins.forEach(([p, q], k) => {
    quad(p - 0.02, q + 0.02, vS, 27.6, 42.6, lit('#20262c', 1)); quad(p + 0.02, q - 0.02, vS, 28.6, 41.8, night ? '#e8c67a' : lit('#5f7886', ks));
    const seed = line.n * 7 + part * 3 + k; // 창가에 앉은 사람
    if (seed % 4 !== 1) { const m = (p + q) / 2 + ((seed % 3) - 1) * 0.06, [x, y] = P(m, vS, 31); g.save(); g.beginPath(); [P(p + 0.02, vS, 28.6), P(q - 0.02, vS, 28.6), P(q - 0.02, vS, 41.8), P(p + 0.02, vS, 41.8)].forEach(([a2, b2], z) => (z ? g.lineTo(a2, b2) : g.moveTo(a2, b2))); g.clip(); g.fillStyle = lit(SHIRT[seed % 5], night ? 0.7 : 0.8); g.beginPath(); g.ellipse(x, y + 3, 5.4, 4.6, 0, 0, 7); g.fill(); g.fillStyle = '#a87450'; g.beginPath(); g.arc(x, y - 4, 3.2, 0, 7); g.fill(); g.fillStyle = HEADS[seed % 5]; g.beginPath(); g.arc(x, y - 5.2, 3.3, Math.PI, 0); g.fill(); g.restore(); }
    if (!night) { g.globalAlpha = 0.22; poly([P(p + 0.08, vS, 41.8), P(p + 0.22, vS, 41.8), P(p + 0.12, vS, 28.6), P(p + 0.02, vS, 28.6)], '#ffffff'); g.globalAlpha = 1; }
    quad(p, q, vS, 34.8, 35.5, lit('#20262c', 1));
  });
  if (door) { quad(du[0], du[1], vS, 7, 43, '#1b2026'); for (const [p, q] of [[du[0] + 0.03, (du[0] + du[1]) / 2 - 0.02], [(du[0] + du[1]) / 2 + 0.02, du[1] - 0.03]]) quad(p, q, vS, 10, 41.4, night ? '#c8a864' : lit('#4c5f6b', ks)); quad(du[0], du[1], vS, 7, 8.6, '#caa040'); }
  if (part === 0) wheel(right ? u0 + 0.42 : u1 - 0.62); if (part === 2) wheel(u0 + 0.86);
  { // 옆구리의 글: 가운데 토막엔 번호 · 앞뒤 토막엔 길 이름
    const o0 = P(0, vS, 0), o1 = P(1, vS, 0), sgn = o1[0] >= o0[0] ? 1 : -1, ex: [number, number] = [((o1[0] - o0[0]) / T) * sgn, ((o1[1] - o0[1]) / T) * sgn];
    if (Math.abs(ex[0]) > 0.25) { if (part === 1) text(`Nº ${line.n}`, P(right ? (u0 - 0.24) / 2 : 0, vS, 15.6), ex, [0, 1], right ? 10 : 12, '#fffaf0', right ? 15 : 40, 'rgba(20,16,12,0.55)'); else if (part === 2) text(liv.name, P(u0 + 0.3, vS, 17.6), ex, [0, 1], 6.4, '#fffaf0', 15); }
  }
  // 지붕
  const roof = [P(u0, -w, HT), P(u1, -w, HT), P(u1, w, HT), P(u0, w, HT)] as [number, number][]; poly(roof, lit(liv.b, 0.97)); poly([P(u0, -w * 0.86, HT + 2.4), P(u1 - (part === 0 ? 0.06 : 0), -w * 0.86, HT + 2.4), P(u1 - (part === 0 ? 0.06 : 0), w * 0.86, HT + 2.4), P(u0, w * 0.86, HT + 2.4)], lit(liv.b, 1.03));
  quad(u0, u1, vS, HT - 1.2, HT + 0.6, lit(liv.a, ks * 1.05));
  const RZ = HT + 2.6;
  if (part === 1) { // 지붕에 칠한 번호 (위에서 보는 화면이라 멀리서도 읽힌다)
    const o0 = P(0, 0, 0), eu = P(1, 0, 0), ev = P(0, 1, 0), U: [number, number] = [(eu[0] - o0[0]) / T, (eu[1] - o0[1]) / T], V: [number, number] = [(ev[0] - o0[0]) / T, (ev[1] - o0[1]) / T];
    let ex = U, ey = V; if (Math.abs(V[0]) > Math.abs(U[0]) + 0.2) { ex = V; ey = U; } if (ex[0] < 0) ex = [-ex[0], -ex[1]]; if (ey[1] < 0) ey = [-ey[0], -ey[1]];
    g.save(); poly([P(-0.62, -w * 0.72, RZ), P(0.62, -w * 0.72, RZ), P(0.62, w * 0.72, RZ), P(-0.62, w * 0.72, RZ)], lit(liv.a, 1)); g.restore(); text(String(line.n), P(0, 0, RZ), ex, ey, 27, '#fffaf0', 30);
  } else { const m = part === 0 ? -0.2 : 0.1; poly([P(m - 0.3, -w * 0.5, RZ), P(m + 0.3, -w * 0.5, RZ), P(m + 0.3, w * 0.5, RZ), P(m - 0.3, w * 0.5, RZ)], '#3a3e44'); poly([P(m - 0.25, -w * 0.42, RZ + 1.6), P(m + 0.25, -w * 0.42, RZ + 1.6), P(m + 0.25, w * 0.42, RZ + 1.6), P(m - 0.25, w * 0.42, RZ + 1.6)], '#555b62'); }
  // 앞 · 뒤
  if (part === 0 && front) {
    cross(u1, -w, w, HB, 22.6, lit(liv.a, kf)); cross(u1, -w, w, 22.6, HT, lit(liv.b, kf)); cross(u1, -w * 0.92, w * 0.92, 21.5, 40.5, '#1c2228'); cross(u1, -w * 0.86, w * 0.86, 22.6, 39.6, night ? '#d8b468' : lit('#56707e', kf));
    for (let k = 0; k < 9; k++) { const v = -w * 0.84 + (k / 8) * w * 1.68, col = [liv.a, liv.s, '#f2f0e6'][k % 3]; poly([P(u1, v - 0.06, 39.6), P(u1, v + 0.06, 39.6), P(u1, v, 36.6)], lit(col, kf)); } // 앞유리 위의 술 장식
    cross(u1, -w * 0.9, w * 0.9, 40.8, HT - 0.4, '#141210');
    { const o0 = P(u1, 0, 0), ev = P(u1, 1, 0), sg = ev[0] >= o0[0] ? 1 : -1, ex: [number, number] = [((ev[0] - o0[0]) / T) * sg, ((ev[1] - o0[1]) / T) * sg]; if (Math.abs(ex[0]) > 0.2) { text(String(line.n), P(u1, 0, 43.6), ex, [0, 1], 8, '#ffc23a', 26); text(liv.name, P(u1, 0, 15.4), ex, [0, 1], 6.4, '#fffaf0', 26); } }
    cross(u1, -w, w, HB, 8.6, '#2a2a2e'); for (const v of [-w * 0.74, w * 0.74]) { const [x, y] = P(u1, v, 11.6); g.fillStyle = night ? '#fff6cc' : '#eef4f6'; g.beginPath(); g.ellipse(x, y, 2.3, 2.6, 0, 0, 7); g.fill(); if (night) { const gl = g.createRadialGradient(x, y, 0, x, y, 12); gl.addColorStop(0, 'rgba(255,240,180,0.75)'); gl.addColorStop(1, 'rgba(255,240,180,0)'); g.fillStyle = gl; g.fillRect(x - 12, y - 12, 24, 24); } }
  }
  if (part === 2 && back) {
    cross(u0, -w, w, HB, 24, lit(liv.a, kf)); cross(u0, -w, w, 24, HT, lit(liv.b, kf)); cross(u0, -w * 0.78, w * 0.78, 29, 42, '#1c2228'); cross(u0, -w * 0.72, w * 0.72, 30, 41, night ? '#c8a660' : lit('#4c5f6b', kf)); cross(u0, -w, w, HB, 8.6, '#2a2a2e');
    { const o0 = P(u0, 0, 0), ev = P(u0, 1, 0), sg = ev[0] >= o0[0] ? 1 : -1, ex: [number, number] = [((ev[0] - o0[0]) / T) * sg, ((ev[1] - o0[1]) / T) * sg]; if (Math.abs(ex[0]) > 0.2) text(String(line.n), P(u0, 0, 18.4), ex, [0, 1], 13, '#fffaf0', 26); }
    for (const v of [-w * 0.8, w * 0.8]) { const [x, y] = P(u0, v, 13); g.fillStyle = '#e23a2a'; g.fillRect(x - 1.8, y - 3, 3.6, 5.4); }
  }
  if (part === 0) { // 앞지붕 위의 번호판 — 늘 화면을 본다 (어느 쪽으로 돌아도 읽힌다)
    const [x, y] = P(u1 - 0.3, 0, RZ); g.fillStyle = '#2a2622'; g.fillRect(x - 0.9, y - 7, 1.8, 7); g.beginPath(); g.roundRect(x - 12, y - 21, 24, 15, 3); g.fillStyle = '#fff3d0'; g.fill(); g.lineWidth = 1.6; g.strokeStyle = liv.a; g.stroke(); text(String(line.n), [x, y - 13], [1, 0], [0, 1], 12, '#1c1814', 20);
  }
  return { canvas: c, ax: ox / Wd, ay: oy / Hd };
}
