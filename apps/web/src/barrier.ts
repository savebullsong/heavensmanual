// 118차 길목 막기: 걸을 수 있어 보이지만 못 가는 곳 — 그 경계에 막힌 것이 눈에 보이게 세운다.
//   · 달동네 산비탈(hill)과 골목 사이: 낮은 시멘트 · 벽돌 담장 (겨울엔 위에 눈)
//   · 구역 끝(걷는 범위 밖)으로 이어지는 길: 찻길 · 골목은 붉고 흰 플라스틱 방호벽, 보도 · 빈터는 긴 화단
//   이웃 구역으로 나가는 끝(서 · 동, 131차부터 북 · 남도)은 막지 않는다 (그쪽은 걸어 나가는 길)
// 좌표: 칸 한가운데 바닥이 (cx, cy). i 한 칸 = 화면 (+32, +16), j 한 칸 = (−32, +16), 높이 1 = 위로 1점
import { TYPES, type Zone, type Prop } from './zone.ts';
import type { PropPic } from './propgfx.ts';
import { seoulLeaf } from './seoulprop.ts';

export const BARRIER_KINDS = new Set(['dwall', 'xbarrier', 'xhedge', 'xhedgek']);

/** o = 막힌 칸의 어느 모서리에 세우는가: 0 +i(오른쪽 아래) · 1 +j(왼쪽 아래) · 2 −i(왼쪽 위) · 3 −j(오른쪽 위) */
export function barrierProps(z: Zone): Prop[] {
  if (z.interior || z.hell || z.heavenGen) return [];
  const W = z.W, H = z.H, e = z.edges;
  const under = new Uint8Array(W * H); // 건물 바닥 (건물이 보이니 따로 막을 것 없다)
  for (const b of z.buildings) for (let j = Math.max(0, b.j0); j < Math.min(H, b.j0 + b.d); j++) for (let i = Math.max(0, b.i0); i < Math.min(W, b.i0 + b.w); i++) under[j * W + i] = 1;
  const propAt = new Set<number>();
  for (const p of z.props) propAt.add(p.j * W + p.i);
  const inRect = (i: number, j: number) => !e || (i >= e.i0 && i < e.i1 && j >= e.j0 && j < e.j1);
  const walk = (i: number, j: number) => i >= 0 && j >= 0 && i < W && j < H && !z.blocked[j * W + i] && inRect(i, j);
  const out: Prop[] = [];
  const seen = new Set<string>();
  const seoul = z.city === 'seoul';
  // 막힌 칸 x(a, b)에서 본 걸을 수 있는 칸 쪽 모서리
  const SIDES: [number, number, number][] = [[1, 0, 0], [0, 1, 1], [-1, 0, 2], [0, -1, 3]];
  for (let b = 0; b < H; b++) for (let a = 0; a < W; a++) {
    const k = b * W + a;
    if (!z.blocked[k] || propAt.has(k)) continue;
    const t = TYPES[z.tiles[k]];
    if (t === 'water' || t === 'void') continue;
    const inside = inRect(a, b);
    if (under[k] && (inside || !['road', 'cross', 'median'].includes(t))) continue; // 건물 (구역 밖 찻길이 건물 밑으로 그려진 곳만 빼고)
    for (const [di, dj, o] of SIDES) {
      const ni = a + di, nj = b + dj;
      if (!walk(ni, nj)) continue;
      let kind: string | null = null;
      if (t === 'hill') kind = 'dwall';
      else if (!inside && e) {
        // 이웃 구역으로 걸어 나가는 끝(서 · 동)은 열어 둔다
        if ((a < e.i0 && e.w) || (a >= e.i1 && e.e)) continue;
        if ((b < e.j0 && e.n) || (b >= e.j1 && e.s)) continue; // 131차: 북 · 남으로 이어지는 끝(코즈웨이베이 ↔ 부두)도 열어 둔다 — 방호벽 · 화단이 길을 막은 것처럼 보였다
        kind = t === 'road' || t === 'cross' || t === 'median' || t === 'soi' ? 'xbarrier' : seoul ? 'xhedgek' : 'xhedge';
      }
      if (!kind) continue;
      const key = `${a},${b},${o}`;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({ i: a, j: b, kind: kind as Prop['kind'], o });
    }
  }
  return out;
}

type Pt = [number, number];
type G = CanvasRenderingContext2D;
type P3 = (i: number, j: number, z?: number) => Pt;
const hsh = (a: number, b: number) => { let h = Math.imul(a + 3, 374761393) ^ Math.imul(b + 11, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function poly(g: G, pts: Pt[], fill: string) { g.beginPath(); pts.forEach(([x, y], n) => (n ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fillStyle = fill; g.fill(); }
function mix(a: string, b: string, t: number) {
  const pa = [1, 3, 5].map((n) => parseInt(a.slice(n, n + 2), 16)), pb = [1, 3, 5].map((n) => parseInt(b.slice(n, n + 2), 16));
  return `#${pa.map((v, n) => Math.round(v + (pb[n] - v) * t).toString(16).padStart(2, '0')).join('')}`;
}
/** 상자: 보이는 면 = 왼쪽 아래(+j) · 오른쪽 아래(+i) · 위 */
function box(g: G, P: P3, i0: number, j0: number, i1: number, j1: number, z0: number, z1: number, top: string, left: string, right: string) {
  poly(g, [P(i0, j1, z0), P(i1, j1, z0), P(i1, j1, z1), P(i0, j1, z1)], left);
  poly(g, [P(i1, j0, z0), P(i1, j1, z0), P(i1, j1, z1), P(i1, j0, z1)], right);
  poly(g, [P(i0, j0, z1), P(i1, j0, z1), P(i1, j1, z1), P(i0, j1, z1)], top);
}
const CW = 76, CH = 70, AX = 38, AY = 50;
function make(draw: (g: G, P: P3) => void): PropPic {
  const c = document.createElement('canvas');
  c.width = CW; c.height = CH;
  const g = c.getContext('2d')!;
  const P: P3 = (i, j, z = 0) => [AX + (i - j) * 32, AY + (i + j) * 16 - z];
  draw(g, P);
  return { canvas: c, ax: AX / CW, ay: AY / CH };
}
/** 모서리 o를 따라 선 띠: [i0, j0, i1, j1] (두께 th) · 긴 면이 어느 쪽(+i 면 'r' · +j 면 'l')으로 보이는지 */
function band(o: number, th: number): { r: [number, number, number, number]; face: 'r' | 'l' } {
  if (o === 0) return { r: [0.5 - th, -0.5, 0.5, 0.5], face: 'r' };
  if (o === 2) return { r: [-0.5, -0.5, -0.5 + th, 0.5], face: 'r' };
  if (o === 1) return { r: [-0.5, 0.5 - th, 0.5, 0.5], face: 'l' };
  return { r: [-0.5, -0.5, 0.5, -0.5 + th], face: 'l' };
}
/** 긴 면 위의 한 점 (u = 0..1 길이 방향, z = 높이) */
function onFace(P: P3, r: [number, number, number, number], face: 'r' | 'l', u: number, z: number): Pt {
  const [i0, j0, i1, j1] = r;
  return face === 'r' ? P(i1, j0 + (j1 - j0) * u, z) : P(i0 + (i1 - i0) * u, j1, z);
}

export function barrierProp(kind: string, v: number, o: number): PropPic {
  const snow = seoulLeaf() === 3;
  if (kind === 'dwall') return dalWall(v, o, snow);
  if (kind === 'xbarrier') return jersey(v, o);
  return hedge(v, o, kind === 'xhedgek', kind === 'xhedgek' && snow);
}

/** 달동네 담장: 시멘트 블록(세 가지 빛) · 붉은 벽돌 · 아랫단을 칠한 담 — 위 덮개, 이음매, 금, 이끼, 겨울엔 눈 */
function dalWall(v: number, o: number, snow: boolean): PropPic {
  return make((g, P) => {
    const H0 = 21 + (v % 3), { r, face } = band(o, 0.13);
    const brick = v === 3, painted = v === 4;
    const base = brick ? '#8e4a38' : ['#a8a296', '#9a958a', '#b2ab9e', '#8e4a38', '#a39d90', '#aaa39a'][v % 6];
    const lit = mix(base, '#ffffff', 0.12), dark = mix(base, '#000000', 0.22);
    const [i0, j0, i1, j1] = r;
    // 땅 그늘
    poly(g, [P(i0 - 0.04, j1 + 0.05, 0), P(i1 + 0.05, j1 + 0.05, 0), P(i1 + 0.05, j0 - 0.04, 0), P(i0 - 0.04, j0 - 0.04, 0)], 'rgba(0,0,0,0.16)');
    box(g, P, i0, j0, i1, j1, 0, H0, lit, face === 'l' ? base : dark, face === 'r' ? base : dark);
    // 긴 면의 무늬
    const F = (u: number, z: number) => onFace(P, r, face, u, z);
    const line = (u0: number, z0: number, u1: number, z1: number, col: string) => { const a = F(u0, z0), b = F(u1, z1); g.strokeStyle = col; g.lineWidth = 1; g.beginPath(); g.moveTo(Math.round(a[0]) + 0.5, Math.round(a[1]) + 0.5); g.lineTo(Math.round(b[0]) + 0.5, Math.round(b[1]) + 0.5); g.stroke(); };
    if (brick) {
      for (let z = 3, row = 0; z < H0 - 2; z += 3, row++) { line(0, z, 1, z, '#c8b8a0'); for (let u = (row % 2) * 0.06; u < 1; u += 0.12) line(u, z, u, z + 3, '#c8b8a0'); }
    } else {
      for (let z = 7; z < H0 - 2; z += 7) line(0, z, 1, z, mix(base, '#000000', 0.18)); // 블록 이음매
      for (let z = 0, row = 0; z < H0 - 3; z += 7, row++) for (let u = (row % 2) * 0.17; u < 1; u += 0.34) line(u, z, u, Math.min(H0 - 3, z + 7), mix(base, '#000000', 0.14));
      if (painted) { const a = F(0, 0), b = F(1, 0), c = F(1, 9), d = F(0, 9); poly(g, [a, b, c, d], '#4f7e7a'); line(0, 9, 1, 9, '#3a605c'); }
      if (hsh(v, o) < 0.6) { const u = 0.2 + hsh(o, v) * 0.6; line(u, H0 - 4, u + 0.05, H0 - 9, mix(base, '#000000', 0.35)); line(u + 0.05, H0 - 9, u + 0.02, H0 - 13, mix(base, '#000000', 0.35)); } // 금
    }
    // 아랫단 때 · 이끼
    for (let u = 0.03; u < 1; u += 0.07) { const a = F(u, 0), h = 1 + Math.floor(hsh(Math.round(u * 100), v) * 3); g.fillStyle = hsh(v, Math.round(u * 50)) < 0.4 ? 'rgba(70,90,40,0.55)' : 'rgba(40,34,28,0.35)'; g.fillRect(Math.round(a[0]), Math.round(a[1]) - h, 2, h); }
    // 위 덮개 (조금 넓게) · 겨울엔 눈
    const ov = 0.025;
    box(g, P, i0 - ov, j0 - ov, i1 + ov, j1 + ov, H0, H0 + 2, mix(base, '#ffffff', 0.3), mix(base, '#ffffff', 0.05), mix(base, '#000000', 0.1));
    if (snow) {
      box(g, P, i0 - ov, j0 - ov, i1 + ov, j1 + ov, H0 + 2, H0 + 4, '#f4f7fa', '#e2e8ee', '#cfd8e2');
      for (let u = 0.08; u < 1; u += 0.13 + hsh(v, Math.round(u * 77)) * 0.1) { const a = F(u, H0 + 1); g.fillStyle = '#eef2f6'; g.fillRect(Math.round(a[0]), Math.round(a[1]), 1, 1 + Math.floor(hsh(o, Math.round(u * 31)) * 3)); } // 녹아 흐른 자국
    }
  });
}

/** 구역 끝 찻길 · 골목: 붉고 흰 플라스틱 방호벽 두 덩이 (물을 채우는 마개 · 반사띠) */
function jersey(v: number, o: number): PropPic {
  return make((g, P) => {
    const { r, face } = band(o, 0.2);
    const [i0, j0, i1, j1] = r;
    poly(g, [P(i0 - 0.04, j1 + 0.06, 0), P(i1 + 0.06, j1 + 0.06, 0), P(i1 + 0.06, j0 - 0.04, 0), P(i0 - 0.04, j0 - 0.04, 0)], 'rgba(0,0,0,0.18)');
    for (let n = 0; n < 2; n++) {
      const red = (n + v) % 2 === 0;
      const col = red ? '#d8322c' : '#f0eee8', top = red ? '#ec4a40' : '#ffffff', sd = red ? '#a8221e' : '#c8c6c0';
      const s0 = n * 0.5 + 0.02, s1 = n * 0.5 + 0.48;
      const seg = face === 'r' ? [i0, j0 + (j1 - j0) * s0, i1, j0 + (j1 - j0) * s1] : [i0 + (i1 - i0) * s0, j0, i0 + (i1 - i0) * s1, j1];
      box(g, P, seg[0], seg[1], seg[2], seg[3], 0, 8, top, face === 'l' ? col : sd, face === 'r' ? col : sd); // 넓은 아랫단
      const sh = 0.05;
      const up = face === 'r' ? [seg[0] + sh, seg[1], seg[2] - sh, seg[3]] : [seg[0], seg[1] + sh, seg[2], seg[3] - sh];
      box(g, P, up[0], up[1], up[2], up[3], 8, 17, top, face === 'l' ? col : sd, face === 'r' ? col : sd); // 좁은 윗단
      const a = onFace(P, [up[0], up[1], up[2], up[3]], face, 0.5, 12);
      g.fillStyle = '#e8e2a0'; g.fillRect(Math.round(a[0]) - 3, Math.round(a[1]), 6, 2); // 반사띠
      const c = P((up[0] + up[2]) / 2, (up[1] + up[3]) / 2, 17);
      g.fillStyle = red ? '#7a1814' : '#9a9890'; g.fillRect(Math.round(c[0]) - 1, Math.round(c[1]) - 1, 3, 2); // 물 마개
    }
  });
}

/** 구역 끝 보도 · 빈터: 긴 화단 (강남은 화강석 테 · 방콕 · 홍콩은 시멘트 테) — 촘촘한 회양목 · 겨울 강남은 눈 얹힌 상록수 */
function hedge(v: number, o: number, granite: boolean, snow: boolean): PropPic {
  return make((g, P) => {
    const { r, face } = band(o, 0.34);
    const [i0, j0, i1, j1] = r;
    const rim = granite ? '#bdb7ab' : '#a8a296', rimL = mix(rim, '#ffffff', 0.15), rimD = mix(rim, '#000000', 0.22);
    poly(g, [P(i0 - 0.04, j1 + 0.06, 0), P(i1 + 0.06, j1 + 0.06, 0), P(i1 + 0.06, j0 - 0.04, 0), P(i0 - 0.04, j0 - 0.04, 0)], 'rgba(0,0,0,0.16)');
    box(g, P, i0, j0, i1, j1, 0, 9, rimL, face === 'l' ? rim : rimD, face === 'r' ? rim : rimD);
    poly(g, [P(i0 + 0.03, j0 + 0.03, 9), P(i1 - 0.03, j0 + 0.03, 9), P(i1 - 0.03, j1 - 0.03, 9), P(i0 + 0.03, j1 - 0.03, 9)], '#3a2a1e'); // 흙
    const leaf = ['#22441c', '#2f5a24', '#3f7430', '#5a9040'];
    // 덤불 덩이: 길이 방향으로 여섯 덩이, 뒤에서 앞으로
    const along = (u: number, w: number) => face === 'r' ? [(i0 + i1) / 2 + (w - 0.5) * (i1 - i0) * 0.7, j0 + (j1 - j0) * u] : [i0 + (i1 - i0) * u, (j0 + j1) / 2 + (w - 0.5) * (j1 - j0) * 0.7];
    const lumps: [number, number, number, number][] = [];
    for (const w of [0.2, 0.8]) for (let n = 0; n < 6; n++) { const [ci, cj] = along(0.09 + n * 0.165, w); lumps.push([ci, cj, n, w]); }
    lumps.sort((p0, p1) => p0[0] + p0[1] - (p1[0] + p1[1])); // 뒤에서 앞으로
    for (const [ci, cj, n, w] of lumps) {
      const [x, y] = P(ci, cj, 9);
      const rr = 6 + hsh(v * 7 + n, o + Math.round(w * 10)) * 2.5;
      g.fillStyle = leaf[0]; g.beginPath(); g.ellipse(x, y - rr * 0.55, rr, rr * 0.8, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = leaf[1]; g.beginPath(); g.ellipse(x - 1, y - rr * 0.7, rr * 0.8, rr * 0.62, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = leaf[2]; g.beginPath(); g.ellipse(x - 2, y - rr * 0.9, rr * 0.5, rr * 0.4, 0, 0, Math.PI * 2); g.fill();
      for (let q = 0; q < 4; q++) { g.fillStyle = leaf[3]; g.fillRect(Math.round(x - rr * 0.6 + hsh(n, q) * rr), Math.round(y - rr * 1.1 + hsh(q, n) * rr * 0.6), 1, 1); }
      if (snow) { g.fillStyle = '#f2f6fa'; g.beginPath(); g.ellipse(x - 1, y - rr * 1.12, rr * 0.62, rr * 0.26, 0, 0, Math.PI * 2); g.fill(); }
    }
  });
}
