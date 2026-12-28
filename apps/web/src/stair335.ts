/**
 * 335차 내려가는 계단 — 인스턴스(명월빌딩 · 장부회 · 링 · 사라브 호 · 흑월채 · 교도소 · 납골당 · 장례식장)가 모두 이 하나를 쓴다.
 * 왜: 여섯 칸짜리 구멍 위를 사람이 걸어 다녔고(떠 있었다) 그 가운데 한 칸을 밟아야만 내려갔다. 그림의 디딤판도 구멍 밖으로 쏟아져 나와 '올라오는 판자'로 보였다.
 *
 * 규칙
 *  - 들머리는 늘 왼쪽(−i) 짧은 변 — 거기서 오른쪽 아래(+i)로 여섯 단을 내려간다. 디딤판과 챌면이 모두 보이는 방향이다.
 *  - 걸을 수 있는 칸은 들머리 첫 줄뿐이고 나머지는 막힌 칸이다(구멍 위에 설 수 없다). 나가는 칸(exit) · 다음 층 칸(up)도 들머리로 옮긴다.
 *  - 난간은 따로 세운 가구('strail' 앞 · 오른쪽, 'strailb' 뒤)라 사람이 난간 뒤로 들어간다.
 *  - 새 계단을 놓을 땐 왼쪽에 한 칸을 비운다 (i ≥ 2).
 */
import type { FCtx } from './furn120.ts';
import type { Furn } from './zone.ts';

type At = { i: number; j: number };
export const isHole = (f: Furn) => (f.v === 1 && (f.kind === 'ghstair' || f.kind === 'jlstair' || f.kind === 'ossstair')) || (f.kind === 'fnstair' && (f.v === 1 || f.v === 2));
export const isStair = (f: Furn) => f.kind.endsWith('stair') || f.kind === 'fnstairlift'; // 장례식장의 관 승강기도
/** 그 칸이 구멍 안인가 */
const inside = (f: Furn, q?: At) => !!q && q.i >= f.i && q.i < f.i + f.w && q.j >= f.j && q.j < f.j + f.d;
/** 구멍의 들머리 — 앞줄 첫 칸 */
export const holeMouth = (f: Furn): At => ({ i: f.i, j: f.j + f.d - 1 });
/** 들머리 앞 (올라와서 서는 칸) */
export const holeLand = (f: Furn): At => ({ i: f.i - 1, j: f.j + f.d - 1 });

/** 층의 짜임을 새 계단에 맞춘다: 나가는 칸 · 다음 층 칸 · 들어서는 칸 · 난간 */
export function holeFix<T extends { furn: Furn[]; exit?: At; up?: At; fromBelow?: At; fromAbove?: At }>(p: T): T {
  const holes = p.furn.filter(isHole);
  if (!holes.length || p.furn.some((f) => f.kind === 'strail')) return p;
  for (const f of holes) {
    const kind = f.kind === 'fnstair' && f.v === 2 ? 1 : 0;
    p.furn.push({ i: f.i, j: f.j, w: f.w, d: f.d, h: 2, kind: 'strail', v: RAIL[f.kind] + kind });
    if (f.j > 1) p.furn.push({ i: f.i, j: f.j, w: f.w, d: 0, h: 2, kind: 'strailb', v: RAIL[f.kind] + kind });
    if (inside(f, p.exit)) { p.exit = holeMouth(f); if (p.fromBelow) p.fromBelow = holeLand(f); }
    if (inside(f, p.up)) { p.up = holeMouth(f); if (p.fromAbove) p.fromAbove = holeLand(f); }
  }
  return p;
}
/** 구멍의 칸을 막는다 (들머리 첫 줄은 남긴다) */
export function holeTiles(furn: Furn[], tiles: Uint8Array, W: number, walk: number, block: number) {
  for (const f of furn) if (isHole(f)) for (let j = f.j; j < f.j + f.d; j++) for (let i = f.i; i < f.i + f.w; i++) tiles[j * W + i] = i === f.i ? walk : block;
}
const RAIL: Record<string, number> = { ghstair: 0, jlstair: 2, ossstair: 3, fnstair: 4 }; // 5 = 장례식장 지하(콘크리트)

type Skin = { tread: string; riser: string; wall: string; curb: string; nose: string; rail: string; rail2: string; glass?: boolean; glow: string };
const SKIN: Record<string, Skin> = {
  gh: { tread: '#b4afa6', riser: '#7d786f', wall: '#57534c', curb: '#8e8a82', nose: '#e2b93a', rail: '#9aa0a4', rail2: '#62676b', glow: 'rgba(255,214,140,0.9)' },
  yacht: { tread: '#efe9dc', riser: '#b9a98c', wall: '#8a7a62', curb: '#8a5a32', nose: '#d9b25a', rail: '#e2c06a', rail2: '#a07a34', glass: true, glow: 'rgba(255,224,160,0.95)' },
  jl: { tread: '#a8b2b8', riser: '#6c777d', wall: '#454e54', curb: '#6a747a', nose: '#e8c03a', rail: '#e8c03a', rail2: '#a8841e', glow: 'rgba(190,220,255,0.9)' },
  oss: { tread: '#b3a992', riser: '#7e7564', wall: '#524b3f', curb: '#9a9282', nose: '#d8ceb4', rail: '#5a5044', rail2: '#3a332a', glow: 'rgba(255,170,80,0.95)' },
  fn: { tread: '#e6dccb', riser: '#a88f74', wall: '#6a4a48', curb: '#b89a62', nose: '#c9a23e', rail: '#d8b85a', rail2: '#94742a', glow: 'rgba(255,220,170,0.9)' },
  cold: { tread: '#aeb9ba', riser: '#728082', wall: '#4a5658', curb: '#7c8a8c', nose: '#c9302a', rail: '#8c9a9e', rail2: '#56646a', glow: 'rgba(255,80,60,0.85)' },
};
const skinOf = (kind: string, v: number, room: string): Skin => {
  if (kind === 'jlstair') return SKIN.jl; if (kind === 'ossstair') return SKIN.oss; if (kind === 'fnstair') return v === 2 ? SKIN.cold : SKIN.fn;
  if (kind === 'ghstair') return room === 'yacht' ? SKIN.yacht : SKIN.gh;
  return v === 2 ? SKIN.jl : v === 3 ? SKIN.oss : v === 4 ? SKIN.fn : v === 5 ? SKIN.cold : room === 'yacht' ? SKIN.yacht : SKIN.gh; // 난간
};
const mul = (hex: string, k: number) => { const n = parseInt(hex.slice(1), 16), q = (s: number) => Math.max(0, Math.min(255, Math.round(((n >> s) & 255) * k))); return `rgb(${q(16)},${q(8)},${q(0)})`; };

/** 단의 수 · 한 단의 높이 (걸어 내려가는 몸도 이 값으로 가라앉는다) */
export const HOLE_STEPS = 6, HOLE_RISE = 9;

/** 구멍과 계단 (바닥 아래) */
export function drawHole(kind: string, c: FCtx): void {
  const { g, P, poly, i, j, i1, j1, v, info, night } = c, S = skinOf(kind, v, info.kind);
  const dep = (i1 - i) / HOLE_STEPS, r = HOLE_RISE, zb = -HOLE_STEPS * r;
  // 테두리: 바닥에 두른 띠
  const e = 0.1; poly([P(i, j, 0.2), P(i1, j, 0.2), P(i1, j1, 0.2), P(i, j1, 0.2)], S.curb);
  const a = i, b = i1 - e, y0 = j + e, y1 = j1 - e;
  g.save();
  g.beginPath(); [P(a, y0, 0), P(b, y0, 0), P(b, y1, 0), P(a, y1, 0)].forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.clip();
  poly([P(a, y0, 0), P(b, y0, 0), P(b, y1, 0), P(a, y1, 0)], mul(S.wall, 0.16));
  // 뒤 벽: 아래로 갈수록 어둡다
  for (let q = 0; q < 6; q++) { const z0 = (zb * q) / 6, z1 = (zb * (q + 1)) / 6; poly([P(a, y0, z0), P(b, y0, z0), P(b, y0, z1), P(a, y0, z1)], mul(S.wall, 1.05 - q * 0.17)); }
  // 단: 챌면(+i 를 보는 면) · 디딤판 · 디딤판 끝의 띠
  for (let k = 0; k < HOLE_STEPS; k++) {
    const x = a + k * dep, z0 = -k * r, z1 = -(k + 1) * r, sh = 1.04 - k * 0.145;
    poly([P(x, y0, z1), P(x, y1, z1), P(x, y1, z0), P(x, y0, z0)], mul(S.riser, sh * 0.92));
    poly([P(x, y0, z1), P(x + dep, y0, z1), P(x + dep, y1, z1), P(x, y1, z1)], mul(S.tread, sh));
    poly([P(x + dep - 0.07, y0, z1), P(x + dep, y0, z1), P(x + dep, y1, z1), P(x + dep - 0.07, y1, z1)], mul(k === 0 ? S.nose : S.tread, k === 0 ? sh : sh * 1.16));
    poly([P(x, y0, z1), P(x + dep, y0, z1), P(x + dep, y0, z1 + 5), P(x, y0, z1 + 5)], mul(S.riser, sh * 0.7)); // 벽 밑 걸레받이
  }
  // 벽에 단 손잡이 (비탈을 따라)
  { const p = P(a + 0.2, y0 + 0.02, 12), q = P(b, y0 + 0.02, zb + 16); g.strokeStyle = mul(S.rail2, 0.9); g.lineWidth = 3; g.beginPath(); g.moveTo(p[0], p[1] + 1); g.lineTo(q[0], q[1] + 1); g.stroke(); g.strokeStyle = S.rail; g.lineWidth = 1; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.stroke(); }
  // 아래층의 불빛
  { const [x, y] = P(i1 - 0.7, (j + j1) / 2, zb + 26), gr = g.createRadialGradient(x, y, 2, x, y, 40); gr.addColorStop(0, S.glow); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = night ? 0.34 : 0.26; g.fillStyle = gr; g.fillRect(x - 40, y - 40, 80, 80); g.globalAlpha = 1; }
  g.restore();
  // 들머리: 밟는 끝의 도드라진 띠
  poly([P(i, j + 0.02, 0.4), P(i + 0.12, j + 0.02, 0.4), P(i + 0.12, j1 - 0.02, 0.4), P(i, j1 - 0.02, 0.4)], S.nose);
  for (let y = j + 0.1; y < j1 - 0.1; y += 0.24) poly([P(i, y, 0.5), P(i + 0.12, y, 0.5), P(i + 0.12, y + 0.1, 0.5), P(i, y + 0.1, 0.5)], mul(S.nose, 0.62));
}

/** 난간: 앞(j1) · 오른쪽(i1) — 들머리 쪽은 트여 있다. back = 뒤 난간만 (벽에 붙지 않은 구멍) */
export function drawRail(c: FCtx, back: boolean): void {
  const { g, P, poly, B3, i, j, i1, j1, v, info } = c, S = skinOf('rail', v, info.kind), H = 27;
  const bar = (p: [number, number], q: [number, number], w: number) => { g.strokeStyle = S.rail2; g.lineWidth = w + 1; g.beginPath(); g.moveTo(p[0], p[1] + 1); g.lineTo(q[0], q[1] + 1); g.stroke(); g.strokeStyle = S.rail; g.lineWidth = w; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.stroke(); };
  const post = (x: number, y: number) => B3(x - 0.035, y - 0.035, x + 0.035, y + 0.035, 0, H, S.rail);
  const run = (x0: number, y0: number, x2: number, y2: number, n: number) => {
    if (S.glass) poly([P(x0, y0, 3), P(x2, y2, 3), P(x2, y2, H - 3), P(x0, y0, H - 3)], '#cfe6f2', 0.2);
    for (let k = 0; k <= n; k++) post(x0 + ((x2 - x0) * k) / n, y0 + ((y2 - y0) * k) / n);
    if (!S.glass) bar(P(x0, y0, H * 0.5), P(x2, y2, H * 0.5), 1);
    bar(P(x0, y0, H), P(x2, y2, H), 2);
  };
  if (back) { run(i + 0.05, j + 0.05, i1 - 0.05, j + 0.05, 2); return; }
  run(i1 - 0.05, j + 0.08, i1 - 0.05, j1 - 0.05, 1);
  run(i + 0.05, j1 - 0.05, i1 - 0.05, j1 - 0.05, 2);
}
