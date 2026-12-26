// 311차 바바오요 그림 — 소품 · 건물 꾸밈 · 대성당 (쿼터뷰 입체 · 칸 한가운데 바닥 = (cx, cy), i 한 칸 = (+32, +16), j 한 칸 = (−32, +16))
//   소품: eclamp 강변 청록 가로등 · ecpav 붉은 기와 정자 · ecbench 강변 의자 · ecpalm 대왕야자 · ecboat 파이버 배(o 0~4 묶인 배 · 5~7 떠가는 배)
//         echouse 발사나무 뗏목 위 수상가옥 · eclily 부레옥잠 · ecjet 분수못 · ecperg 광장 회랑 · ecplaque 돌 표지 · ecumb 시장 파라솔 좌판 · ectrici 짐 삼륜차
//   건물: 파스텔 벽 · 1층 회랑의 두 빛깔 기둥 · 함석지붕 · 짓다 만 옥상 철근 · 빨래 · 안테나 (b.ec) · 빌딩 1층에 든 우주새 (b.inb) · 두 시계탑의 대성당 (lmk bbcathedral)
import type { PropPic } from './propgfx.ts';
import type { Building } from './zone.ts';
import { TW, TH } from './gfx.ts';
import { captureText, textLayer, TEXT_K, type TextLayer } from './textlayer.ts';

type Pt = [number, number];
type G = CanvasRenderingContext2D;
type P3 = (i: number, j: number, z?: number) => Pt;
/** 물결 따라 흔들리는 것 */
export const EC_BOB = new Set(['ecboat', 'eclily']);
/** 막지 않는 것 (없다 — 모두 제 칸을 막는다) */
const isoAt = (cx: number, cy: number): P3 => (i, j, z = 0) => [cx + (i - j) * 32, cy + (i + j) * 16 - z];
const h32 = (n: number) => { let x = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b); x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35); return ((x ^ (x >>> 16)) >>> 0) / 4294967296; };
const shade = (c: string, k: number) => { const n = parseInt(c.slice(1), 16), f = (v: number) => Math.round(Math.max(0, Math.min(255, k < 0 ? v * (1 + k) : v + (255 - v) * k))); return '#' + [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => f(v).toString(16).padStart(2, '0')).join(''); };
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
const cube = (g: G, P: P3, i0: number, j0: number, i1: number, j1: number, z0: number, z1: number, c: string, line?: string) => box(g, P, i0, j0, i1, j1, z0, z1, shade(c, 0.2), c, shade(c, -0.18), line);
function post(g: G, P: P3, i: number, j: number, z0: number, z1: number, r: number, light: string, dark: string) {
  const [x0, y0] = P(i, j, z0), [, y1] = P(i, j, z1);
  g.fillStyle = dark; g.fillRect(Math.round(x0 - r), Math.round(y1), Math.max(1, Math.round(r * 2)), Math.round(y0 - y1));
  g.fillStyle = light; g.fillRect(Math.round(x0 - r), Math.round(y1), Math.max(1, Math.round(r)), Math.round(y0 - y1));
}
function shadow(g: G, x: number, y: number, rx: number, ry: number, a = 0.22) { g.fillStyle = `rgba(20,16,10,${a})`; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); }
function ell(g: G, x: number, y: number, rx: number, ry: number, c: string) { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); }
function make(w: number, h: number, ax: number, ay: number, draw: (g: G, P: P3) => void): PropPic {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d')!; draw(g, isoAt(ax, ay));
  return { canvas: c, ax: ax / w, ay: ay / h };
}

export function babaProp(kind: string, v: number, o: number, night: boolean): PropPic | null {
  switch (kind) {
    case 'eclamp': return lamp(night);
    case 'ecpav': return pavilion(o);
    case 'ecbench': return bench(o);
    case 'ecpalm': return palm(v);
    case 'ecboat': return boat(o, v);
    case 'echouse': return house(o, night);
    case 'eclily': return lily(o * 3 + v);
    case 'ecjet': return pool();
    case 'ecperg': return pergola();
    case 'ecplaque': return plaque();
    case 'ecumb': return stall(o, v);
    case 'ectrici': return trici(o, v);
  }
  return null;
}
/** 강변 가로등: 청록 주물 기둥 · 양쪽 팔 · 둥근 유리 등 둘 */
function lamp(night: boolean): PropPic {
  return make(72, 168, 36, 158, (g, P) => {
    const T = '#2f8f86', D = '#1c5f5a';
    shadow(g, 40, 159, 10, 4);
    box(g, P, -0.13, -0.13, 0.13, 0.13, 0, 9, '#4aaea4', T, D);
    post(g, P, 0, 0, 9, 116, 2.2, T, D);
    for (const z of [22, 60, 104]) { const [x, y] = P(0, 0, z); g.fillStyle = '#58bcb0'; g.fillRect(x - 4, y, 8, 2); }
    const [x, y] = P(0, 0, 116);
    for (const s of [-1, 1]) {
      g.strokeStyle = T; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y + 2); g.quadraticCurveTo(x + s * 14, y + 8, x + s * 17, y - 4); g.stroke();
      if (night) ell(g, x + s * 17, y - 11, 13, 13, 'rgba(255,238,190,0.22)');
      ell(g, x + s * 17, y - 11, 7, 7.5, night ? '#fff3cc' : '#eef2ee'); ell(g, x + s * 17 - 2, y - 13, 2.4, 2.6, '#ffffff');
      g.fillStyle = D; g.fillRect(x + s * 17 - 4, y - 5, 8, 3); g.fillRect(x + s * 17 - 2, y - 20, 4, 3);
    }
    g.fillStyle = '#58bcb0'; g.beginPath(); g.moveTo(x - 3, y); g.lineTo(x, y - 12); g.lineTo(x + 3, y); g.fill();
  });
}
/** 강변 정자: 크림색 기둥 여섯 · 붉은 기와 여섯모 지붕 · 안쪽 시멘트 의자 */
function pavilion(o: number): PropPic {
  return make(236, 214, 118, 170, (g, P) => {
    const R = 1.42, pts: Pt[] = Array.from({ length: 6 }, (_, k) => [Math.cos((k / 6) * Math.PI * 2 + 0.26) * R, Math.sin((k / 6) * Math.PI * 2 + 0.26) * R]);
    poly(g, pts.map(([a, b]) => P(a * 1.12, b * 1.12, 5)), '#cdbfa6', '#8f8470'); poly(g, pts.map(([a, b]) => P(a * 1.12, b * 1.12, 6)), '#d9cbb2');
    for (let k = -4; k <= 4; k++) { seg(g, P(k * 0.3, -1.25, 6), P(k * 0.3, 1.25, 6), 'rgba(120,100,76,0.25)'); }
    box(g, P, -0.55, -0.12, 0.55, 0.12, 6, 20, '#e8e0cc', '#b8ac94', '#a2967e');
    const back = pts.filter(([a, b]) => a + b < 0.1), front = pts.filter(([a, b]) => a + b >= 0.1);
    for (const [a, b] of back) post(g, P, a, b, 6, 92, 3.4, '#efe6d0', '#b9ac90');
    // 지붕: 처마 → 꼭대기 (아래에서 뒤쪽 안벽이 조금 보인다)
    const eave = pts.map(([a, b]) => [a * 1.28, b * 1.28] as Pt), zE = 88, zT = 138;
    poly(g, eave.map(([a, b]) => P(a, b, zE)), '#5a3a2a');
    for (const [a, b] of front) { post(g, P, a, b, 6, 90, 3.8, '#fff6e0', '#c6b99c'); const [x, y] = P(a, b, 16); g.fillStyle = '#8a3a2c'; g.fillRect(x - 4, y, 8, 10); }
    const top = P(0, 0, zT), order = [...Array(6).keys()].sort((x, y) => (eave[x][0] + eave[x][1] + eave[(x + 1) % 6][0] + eave[(x + 1) % 6][1]) - (eave[y][0] + eave[y][1] + eave[(y + 1) % 6][0] + eave[(y + 1) % 6][1]));
    for (const k of order) {
      const a = eave[k], b = eave[(k + 1) % 6], A = P(a[0], a[1], zE), B = P(b[0], b[1], zE), mid = (a[0] - a[1] + b[0] - b[1]) / 2;
      const c = shade(o ? '#b5442e' : '#a83c28', mid > 0.4 ? -0.16 : mid < -0.4 ? 0.1 : 0);
      poly(g, [A, B, top], c, 'rgba(70,20,10,0.5)');
      for (let t = 1; t < 7; t++) { const u = t / 7; seg(g, [A[0] + (top[0] - A[0]) * u, A[1] + (top[1] - A[1]) * u], [B[0] + (top[0] - B[0]) * u, B[1] + (top[1] - B[1]) * u], 'rgba(60,16,8,0.28)'); }
      for (let t = 1; t < 5; t++) { const u = t / 5; seg(g, [A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u], [top[0] + (A[0] + (B[0] - A[0]) * u - top[0]) * 0.1, top[1] + (A[1] + (B[1] - A[1]) * u - top[1]) * 0.1], 'rgba(255,190,150,0.16)'); }
    }
    ell(g, top[0], top[1] - 3, 4, 5, '#e8dcc0');
  });
}
/** 강변 의자: 시멘트 받침 · 나무 널 (o 0 = 강을 본다 · 1 = 광장) */
function bench(o: number): PropPic {
  return make(92, 66, 46, 44, (g, P) => {
    shadow(g, 48, 47, 32, 11, 0.18);
    const a = o === 0, B = (u0: number, v0: number, u1: number, v1: number, z0: number, z1: number, c: string) => (a ? cube(g, P, u0, v0, u1, v1, z0, z1, c) : cube(g, P, v0, u0, v1, u1, z0, z1, c));
    if (a) for (let k = 0; k < 3; k++) B(-0.62, -0.22, 0.62, -0.17, 17 + k * 6, 21 + k * 6, '#9a6a3c');
    B(-0.52, -0.16, -0.4, 0.18, 0, 12, '#cfc7b6'); B(0.4, -0.16, 0.52, 0.18, 0, 12, '#cfc7b6');
    for (let k = 0; k < 3; k++) B(-0.64, -0.16 + k * 0.12, 0.64, -0.07 + k * 0.12, 12, 15, k % 2 ? '#a8763f' : '#b58248');
    if (!a) for (let k = 0; k < 3; k++) B(-0.62, -0.22, 0.62, -0.17, 17 + k * 6, 21 + k * 6, '#9a6a3c');
  });
}
/** 대왕야자: 매끈한 회색 줄기(가운데가 조금 부푼) · 초록 목 · 늘어진 깃 잎 */
function palm(v: number): PropPic {
  return make(190, 306, 95, 292, (g) => {
    shadow(g, 104, 293, 34, 11);
    const lean = (v - 1) * 4, x0 = 95, y0 = 292, H = 190 + v * 12;
    for (let k = 0; k < H; k++) { const t = k / H, w = 7.5 - t * 2.6 + Math.sin(t * Math.PI) * 2.2, x = x0 + lean * t * t; g.fillStyle = '#8f8a80'; g.fillRect(Math.round(x - w), y0 - k, Math.round(w * 2), 1); g.fillStyle = '#c9c4b8'; g.fillRect(Math.round(x - w), y0 - k, Math.round(w * 0.9), 1); if (k % 9 === 0) { g.fillStyle = 'rgba(70,64,54,0.4)'; g.fillRect(Math.round(x - w), y0 - k, Math.round(w * 2), 1); } }
    const tx = x0 + lean, ty = y0 - H;
    for (let k = 0; k < 26; k++) { const w = 5.5 - k * 0.09; g.fillStyle = '#5f8a3c'; g.fillRect(Math.round(tx - w), ty - k, Math.round(w * 2), 1); g.fillStyle = '#8fb65a'; g.fillRect(Math.round(tx - w), ty - k, Math.round(w * 0.8), 1); }
    const top: Pt = [tx, ty - 26];
    const fr = (ang: number, len: number, c: string, d: string) => {
      const ex = top[0] + Math.cos(ang) * len, ey = top[1] - Math.sin(ang) * len * 0.55 + len * 0.36, cx = top[0] + Math.cos(ang) * len * 0.55, cy = top[1] - Math.sin(ang) * len * 0.75 - 16;
      for (let s = 2; s <= 22; s++) {
        const t = s / 22, q = (a: number, b: number, e: number) => (1 - t) * (1 - t) * a + 2 * (1 - t) * t * b + t * t * e, x = q(top[0], cx, ex), y = q(top[1], cy, ey), L = 17 * Math.sin(Math.min(1, t * 1.25) * Math.PI * 0.86) + 3;
        seg(g, [x, y], [x + Math.cos(ang) * 5 - 3, y + L], s % 2 ? c : d, 1.6); seg(g, [x, y], [x + Math.cos(ang) * 8 + 3, y + L * 0.82], s % 2 ? d : c, 1.4);
      }
      g.strokeStyle = '#a8bc68'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(top[0], top[1]); g.quadraticCurveTo(cx, cy, ex, ey); g.stroke();
    };
    for (const [a, l] of [[2.5, 62], [0.6, 62], [1.9, 54], [1.2, 54]] as Pt[]) fr(a + (v - 1) * 0.1, l, '#33602c', '#284e24');
    for (const [a, l] of [[3.3, 74], [-0.15, 74], [2.9, 78], [0.24, 78], [3.7, 58], [-0.55, 58]] as Pt[]) fr(a, l, '#4a8438', '#396c2e');
    ell(g, tx - 6, ty + 1, 4, 6, '#c9b25a'); ell(g, tx + 5, ty + 2, 4, 6, '#b89c44');
  });
}
/** 강배: 길쭉한 파이버글라스 배 — 묶인 배는 노 · 그물 · 통, 떠가는 배(5~7)는 바깥 엔진 */
function boat(o: number, v: number): PropPic {
  const HULL = ['#f4f2ea', '#e8b52c', '#d9652b', '#3a7ab8', '#4a9a6a', '#f4f2ea', '#e8b52c', '#c4402e'], TRIM = ['#2a7a9a', '#b8402a', '#f4f2ea', '#f2d24a', '#f4f2ea', '#c4402e', '#2a5a8a', '#f4f2ea'];
  const c = HULL[o % 8], t = TRIM[o % 8];
  return make(232, 128, 116, 72, (g, P) => {
    const L = 1.75, W = 0.42;
    const rim: Pt[] = [], low: Pt[] = [];
    const wid = (u: number) => W * Math.sqrt(Math.max(0, 1 - Math.pow(Math.max(0, (u - 0.2) / (L - 0.2)), 2.2))) * (u < -L + 0.25 ? 0.9 : 1);
    const zr = (u: number) => 13 + Math.max(0, u - 0.6) * 9;
    for (let k = 0; k <= 16; k++) { const u = -L + (k / 16) * 2 * L; rim.push([u, wid(u)]); low.push([u, wid(u)]); }
    const all: Pt[] = [...rim, ...rim.slice().reverse().map(([u, w]) => [u, -w] as Pt)];
    poly(g, all.map(([u, w]) => P(u * 1.05, w * 1.25 + 0.14, -2)), 'rgba(30,34,20,0.3)'); // 물에 진 그늘: 배 모양대로
    // 바깥 옆면 (보이는 쪽 = +j)
    poly(g, [...rim.map(([u, w]) => P(u, w, zr(u))), ...rim.slice().reverse().map(([u, w]) => P(u * 0.94, w * 0.72, -2))], c, 'rgba(30,24,18,0.45)');
    poly(g, [...rim.map(([u, w]) => P(u, w, zr(u) - 1)), ...rim.slice().reverse().map(([u, w]) => P(u, w * 0.97, zr(u) - 5))], t);
    poly(g, [P(L, 0, zr(L)), P(L * 0.9, wid(L * 0.9), zr(L * 0.9)), P(L * 0.94, 0, -2)], shade(c, -0.15));
    poly(g, all.map(([u, w]) => P(u, w, zr(u))), shade(c, -0.08), 'rgba(30,24,18,0.6)', 1.4);
    poly(g, all.map(([u, w]) => P(u * 0.93, w * 0.78, zr(u) - 5)), '#6a5a46');
    poly(g, all.map(([u, w]) => P(u * 0.9, w * 0.7, zr(u) - 9)), '#54472f');
    for (const u of [-0.95, -0.1, 0.7]) poly(g, [P(u, -wid(u) * 0.95, zr(u) - 2), P(u + 0.2, -wid(u) * 0.95, zr(u) - 2), P(u + 0.2, wid(u) * 0.95, zr(u) - 2), P(u, wid(u) * 0.95, zr(u) - 2)], '#b88a54', 'rgba(60,40,20,0.5)');
    if (o < 5) {
      const s = o + v;
      if (s % 3 === 0) { const [x, y] = P(0.3, 0, 10); for (let k = 0; k < 9; k++) { ell(g, x - 8 + (k % 5) * 4, y - (k > 4 ? 5 : 1), 4, 3, k % 2 ? '#3f7a6a' : '#5a9a86'); } g.strokeStyle = 'rgba(230,240,230,0.5)'; g.lineWidth = 0.7; for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(x - 10 + k * 4, y - 8); g.lineTo(x - 6 + k * 3, y + 3); g.stroke(); } }
      else if (s % 3 === 1) { cube(g, P, 0.15, -0.16, 0.5, 0.16, 6, 20, '#e8e8e4'); cube(g, P, 0.13, -0.18, 0.52, 0.18, 20, 23, '#c4402e'); }
      else { for (const u of [0.1, 0.4]) { const [x, y] = P(u, 0, 6); g.fillStyle = '#2a6ac0'; g.fillRect(x - 5, y - 16, 10, 16); ell(g, x, y - 16, 5, 2.4, '#4a8ae0'); } }
      seg(g, P(-1.1, -0.1, 16), P(0.95, 0.24, 18), '#c89a5c', 2.2); { const [x, y] = P(1.02, 0.25, 18); ell(g, x, y, 7, 3, '#b8884a'); }
      seg(g, P(L, 0, zr(L)), P(L + 0.3, -0.7, 6), '#d8d0b8', 1);
    } else { cube(g, P, -L - 0.12, -0.1, -L + 0.08, 0.1, 6, 28, '#2a2c30'); const [x, y] = P(-L - 0.3, 0, -2); g.strokeStyle = 'rgba(255,255,255,0.55)'; g.lineWidth = 1.4; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(x, y - 2 + k * 2); g.quadraticCurveTo(x - 18, y - 12 + k * 8, x - 34, y - 14 + k * 9); g.stroke(); } }
  });
}
/** 수상가옥: 발사 통나무 뗏목 · 널벽 집 · 함석지붕 · 빨래 · 화분 · 라디오 안테나 */
function house(o: number, night: boolean): PropPic {
  const WALL = ['#8ab0a2', '#d8b070', '#b98a7a'][o % 3], DOOR = ['#c4583a', '#2f6a7a', '#e0c060'][o % 3];
  return make(300, 236, 150, 156, (g, P) => {
    poly(g, [P(-2.0, -1.4, -3), P(2.08, -1.4, -3), P(2.08, 1.86, -3), P(-2.0, 1.86, -3)], 'rgba(30,34,20,0.3)');
    for (let k = 0; k < 9; k++) { const j = -1.35 + k * 0.33; box(g, P, -1.95, j, 1.95, j + 0.27, -3, 6, '#b7986a', '#8a6c44', '#d8bc8c', 'rgba(60,40,20,0.35)'); const [x, y] = P(1.95, j + 0.13, 2); ell(g, x - 1, y, 3.4, 4.2, '#e2c898'); ell(g, x - 1, y, 1.6, 2, '#b08a54'); }
    for (const i of [-1.5, 0, 1.5]) seg(g, P(i, -1.35, 7), P(i, 1.6, 7), '#5a4630', 2);
    // 집
    const i0 = -1.35, i1 = 1.0, j0 = -1.05, j1 = 0.5, H = 58;
    box(g, P, i0, j0, i1, j1, 8, H, WALL, WALL, shade(WALL, -0.2), 'rgba(40,30,20,0.4)');
    for (let k = 1; k < 9; k++) { const z = 8 + (k * (H - 8)) / 9; seg(g, P(i0, j1, z), P(i1, j1, z), 'rgba(50,40,30,0.28)'); seg(g, P(i1, j0, z), P(i1, j1, z), 'rgba(40,30,22,0.32)'); }
    poly(g, [P(-0.2, j1, 8), P(0.25, j1, 8), P(0.25, j1, 44), P(-0.2, j1, 44)], DOOR, 'rgba(40,24,14,0.6)');
    const win = night ? '#ffd88a' : '#4a5a5e';
    poly(g, [P(-1.1, j1, 24), P(-0.55, j1, 24), P(-0.55, j1, 42), P(-1.1, j1, 42)], win, '#efe6d0', 1.4); poly(g, [P(i1, -0.75, 24), P(i1, -0.1, 24), P(i1, -0.1, 42), P(i1, -0.75, 42)], win, '#efe6d0', 1.4);
    seg(g, P(-0.82, j1, 24), P(-0.82, j1, 42), '#efe6d0'); seg(g, P(i1, -0.42, 24), P(i1, -0.42, 42), '#efe6d0');
    // 함석지붕 (앞으로 기운 한 장)
    const r0 = i0 - 0.25, r1 = i1 + 0.28, q0 = j0 - 0.25, q1 = j1 + 0.62, zb = H + 17, zf = H - 1;
    poly(g, [P(r0, q1, zf), P(r1, q1, zf), P(r1, q1, zf - 3), P(r0, q1, zf - 3)], '#6e767a'); poly(g, [P(r1, q0, zb), P(r1, q1, zf), P(r1, q1, zf - 3), P(r1, q0, zb - 3)], '#5a6266');
    poly(g, [P(r0, q0, zb), P(r1, q0, zb), P(r1, q1, zf), P(r0, q1, zf)], '#a8b0b2', 'rgba(50,56,60,0.6)');
    for (let k = 1; k < 18; k++) { const i = r0 + ((r1 - r0) * k) / 18; seg(g, P(i, q0, zb), P(i, q1, zf), k % 2 ? 'rgba(70,78,82,0.45)' : 'rgba(236,242,244,0.4)'); }
    for (let k = 0; k < 9; k++) { const u = h32(o * 31 + k), w = h32(o * 57 + k * 3), i = r0 + (r1 - r0) * u, j = q0 + (q1 - q0) * w, z = zb + (zf - zb) * w, [x, y] = P(i, j, z); ell(g, x, y, 5 + u * 6, 2 + w * 2, 'rgba(168,84,40,0.42)'); }
    for (const i of [r0 + 0.12, r1 - 0.12]) post(g, P, i, q1 - 0.1, 7, zf - 3, 1.6, '#c8a878', '#7a5a38');
    // 빨랫줄 · 해먹 · 화분 · 물통
    post(g, P, 1.8, -1.0, 6, 60, 1.4, '#b89060', '#6a4c2c'); post(g, P, 1.8, 1.1, 6, 58, 1.4, '#b89060', '#6a4c2c');
    seg(g, P(1.8, -1.0, 56), P(1.8, 1.1, 54), '#e8e4d8');
    for (const [j, c, h] of [[-0.75, '#f4f2ea', 18], [-0.35, '#c4402e', 14], [0.02, '#3a7ab8', 20], [0.42, '#f2d24a', 13], [0.75, '#f4f2ea', 16]] as [number, string, number][]) { const a = P(1.8, j - 0.13, 55), b = P(1.8, j + 0.15, 55); poly(g, [a, b, [b[0] + 1, b[1] + h], [a[0] + 1, a[1] + h]], c, 'rgba(40,40,40,0.25)'); }
    for (const [i, j, c] of [[-1.65, 1.25, '#d8503a'], [-1.25, 1.3, '#e8c040'], [1.35, 1.25, '#c86aa0']] as [number, number, string][]) { cube(g, P, i - 0.12, j - 0.12, i + 0.12, j + 0.12, 7, 17, '#b86a3a'); const [x, y] = P(i, j, 22); ell(g, x, y, 8, 6, '#3f7a34'); ell(g, x - 3, y - 3, 2.4, 2, c); ell(g, x + 3, y - 1, 2.4, 2, c); }
    { const [x, y] = P(1.35, 0.85, 7); g.fillStyle = '#2a6ac0'; g.fillRect(x - 8, y - 24, 16, 24); g.fillStyle = '#4a8ae0'; g.fillRect(x - 8, y - 24, 5, 24); ell(g, x, y - 24, 8, 3.4, '#6aa8ee'); }
    { const [x, y] = P(-1.0, -0.8, zb); seg(g, [x, y], [x, y - 28], '#7a8084', 1.4); for (let k = 0; k < 3; k++) seg(g, [x - 8 + k * 2, y - 26 + k * 6], [x + 8 - k * 2, y - 26 + k * 6], '#9aa0a4', 1); }
  });
}
/** 부레옥잠: 둥근 잎 무더기 · 연보라 꽃 */
function lily(v: number): PropPic {
  return make(104, 60, 52, 32, (g) => {
    for (let k = 0; k < 34; k++) { const a = h32(v * 97 + k) * 6.28, r = Math.sqrt(h32(v * 41 + k * 7)), x = 52 + Math.cos(a) * r * 42, y = 32 + Math.sin(a) * r * 18, s = 3.4 + h32(v + k * 3) * 3; ell(g, x + 1, y + 1.4, s, s * 0.62, '#1e4a26'); ell(g, x, y, s, s * 0.62, ['#4a8a3a', '#5a9c44', '#3c7834', '#74b054'][k % 4]); }
    for (let k = 0; k < 7; k++) { const a = h32(v * 13 + k) * 6.28, r = h32(v * 29 + k) * 0.8, x = 52 + Math.cos(a) * r * 40, y = 28 + Math.sin(a) * r * 16; seg(g, [x, y + 4], [x, y - 2], '#5a8a44', 1); ell(g, x, y - 4, 2.6, 3.2, '#a88ad8'); ell(g, x - 0.6, y - 5, 1.2, 1.4, '#d8c4f4'); }
  });
}
/** 광장의 분수못: 청록 물 · 물줄기 셋 · 둘레 꽃밭 */
function pool(): PropPic {
  return make(196, 140, 98, 88, (g, P) => {
    box(g, P, -1.35, -0.85, 1.35, 0.85, 0, 9, '#d8ccb4', '#b0a288', '#9a8c72', 'rgba(70,60,44,0.4)');
    poly(g, [P(-1.18, -0.68, 9), P(1.18, -0.68, 9), P(1.18, 0.68, 9), P(-1.18, 0.68, 9)], '#1f7f86'); poly(g, [P(-1.18, -0.68, 6), P(1.18, -0.68, 6), P(1.18, 0.68, 6), P(-1.18, 0.68, 6)], '#3fb0b0');
    for (let k = 0; k < 9; k++) { const [x, y] = P(-1 + h32(k) * 2, -0.5 + h32(k * 5) * 1, 6); g.strokeStyle = 'rgba(220,250,246,0.6)'; g.lineWidth = 1; g.beginPath(); g.ellipse(x, y, 8, 3, 0, 0, 7); g.stroke(); }
    for (const [i, h] of [[-0.6, 34], [0, 48], [0.6, 34]] as Pt[]) { const [x, y] = P(i, 0, 6); for (let k = 0; k < 9; k++) { const s = (k - 4) / 4; g.strokeStyle = k % 2 ? 'rgba(255,255,255,0.85)' : 'rgba(190,236,240,0.8)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + s * 5, y - h * 1.25, x + s * 15, y - 2 + Math.abs(s) * 3); g.stroke(); } ell(g, x, y, 9, 3.4, 'rgba(255,255,255,0.5)'); }
    for (let k = 0; k < 26; k++) { const s = k % 2, i = -1.3 + (k / 25) * 2.6, [x, y] = s ? P(i, 0.98, 4) : P(1.48, -0.9 + (k / 25) * 1.8, 4); ell(g, x, y, 5, 4, '#3f7a34'); ell(g, x - 1, y - 3, 2, 1.8, ['#e84a6a', '#f2c23a', '#f4f2ea'][k % 3]); }
  });
}
/** 광장 회랑: 붉은 테 · 초록 물결 지붕 · 가는 기둥 (j 방향으로 긴) */
function pergola(): PropPic {
  return make(330, 232, 165, 132, (g, P) => {
    const W = 0.8, L = 3.6;
    for (const j of [-L + 0.3, -1.2, 1.2, L - 0.3]) post(g, P, -W + 0.1, j, 0, 80, 2.4, '#efe6d0', '#a89c80');
    poly(g, [P(-0.35, -L + 0.4, 12), P(0.35, -L + 0.4, 12), P(0.35, L - 0.4, 12), P(-0.35, L - 0.4, 12)], '#b98a54'); for (let k = 0; k < 6; k++) { const j = -L + 0.7 + k * 1.15; post(g, P, 0, j, 0, 12, 2, '#8a8478', '#5e584e'); }
    const zt = (t: number) => 88 + Math.sin(t * Math.PI) * 12;
    for (let k = 0; k < 10; k++) { const a = k / 10, b = (k + 1) / 10, i0 = -W - 0.25 + a * (2 * W + 0.5), i1 = -W - 0.25 + b * (2 * W + 0.5); poly(g, [P(i0, -L, zt(a)), P(i1, -L, zt(b)), P(i1, L, zt(b)), P(i0, L, zt(a))], shade('#6f9a54', 0.12 - a * 0.32)); }
    for (let k = 1; k < 24; k++) { const j = -L + (k / 24) * 2 * L; g.strokeStyle = 'rgba(30,50,20,0.3)'; g.lineWidth = 1; g.beginPath(); for (let s = 0; s <= 8; s++) { const a = s / 8, [x, y] = P(-W - 0.25 + a * (2 * W + 0.5), j, zt(a)); if (s) g.lineTo(x, y); else g.moveTo(x, y); } g.stroke(); }
    poly(g, [P(W + 0.25, -L, 88), P(W + 0.25, L, 88), P(W + 0.25, L, 78), P(W + 0.25, -L, 78)], '#b83424', 'rgba(70,16,8,0.5)');
    { const e: Pt[] = []; for (let s = 0; s <= 8; s++) { const a = s / 8; e.push(P(-W - 0.25 + a * (2 * W + 0.5), L, zt(a))); } for (let s = 8; s >= 0; s--) { const a = s / 8; e.push(P(-W - 0.25 + a * (2 * W + 0.5), L, zt(a) - 10)); } poly(g, e, '#c84430', 'rgba(70,16,8,0.5)'); }
    for (const j of [-L + 0.3, -1.2, 1.2, L - 0.3]) post(g, P, W - 0.05, j, 0, 78, 2.8, '#fff6e0', '#bfb294');
  });
}
/** 광장 앞 돌 표지: 비스듬한 청동 판 (글씨는 가는 줄로만 — 실제 이름을 쓰지 않는다) */
function plaque(): PropPic {
  return make(92, 76, 46, 58, (g, P) => {
    shadow(g, 50, 61, 26, 9);
    box(g, P, -0.42, -0.24, 0.42, 0.24, 0, 24, '#4a4640', '#34312c', '#2a2824');
    poly(g, [P(-0.4, -0.2, 40), P(0.4, -0.2, 40), P(0.4, 0.24, 24), P(-0.4, 0.24, 24)], '#8a5a3a', '#3a2416', 1.4);
    for (let k = 0; k < 5; k++) { const t = 0.16 + k * 0.17, j = -0.2 + t * 0.44, z = 40 - t * 16; seg(g, P(-0.3 + (k === 0 ? 0.12 : 0), j, z), P(0.3 - (k === 0 ? 0.12 : k * 0.03), j, z), '#e8c890', k === 0 ? 1.8 : 1); }
  });
}
/** 시장 파라솔 좌판 (o 0 과일 · 1 옷 · 2 잡화 · 3 플랜틴 · 4 생선국 솥 · 5 민물고기 상자) */
function stall(o: number, v: number): PropPic {
  const SETS = [['#d83a2a', '#f2c42a', '#2f8a4a', '#f2c42a'], ['#2a5a9a', '#f4f2ea', '#2a5a9a', '#f4f2ea'], ['#8a4a9a', '#e88ab0', '#f2c42a', '#3a8ab8'], ['#2f8a4a', '#f4f2ea', '#d83a2a', '#f4f2ea'], ['#1f3f7a', '#2a5aa0', '#1f3f7a', '#2a5aa0'], ['#d83a2a', '#2f8a4a', '#f2c42a', '#1f3f7a']];
  const cs = SETS[(o >= 4 ? o : o + v) % 6];
  return make(166, 176, 83, 138, (g, P) => {
    shadow(g, 90, 142, 62, 25, 0.2);
    // 탁자 · 천
    const T = ['#7a4a3a', '#3a5a7a', '#5a5a3a', '#7a3a3a', '#6a4a30', '#4a6a72'][o % 6];
    for (const [i, j] of [[-0.42, 0.24], [0.42, 0.24], [0.42, -0.24]] as Pt[]) post(g, P, i, j, 0, 26, 1.4, '#a8a29a', '#6a645c');
    box(g, P, -0.5, -0.3, 0.5, 0.3, 24, 28, '#d8cbb0', T, shade(T, -0.2)); poly(g, [P(-0.5, 0.3, 26), P(0.5, 0.3, 26), P(0.5, 0.3, 10), P(-0.5, 0.3, 12)], T); poly(g, [P(0.5, -0.3, 26), P(0.5, 0.3, 26), P(0.5, 0.3, 10), P(0.5, -0.3, 12)], shade(T, -0.2));
    const at = (i: number, j: number, z = 28) => P(i, j, z);
    if (o === 4) { // 국솥 둘 · 그릇 · 양파
      for (const [i, r] of [[-0.24, 13], [0.18, 10]] as Pt[]) { const [x, y] = at(i, 0); g.fillStyle = '#8a9096'; g.fillRect(x - r, y - 16, r * 2, 15); g.fillStyle = '#c4cace'; g.fillRect(x - r, y - 16, r * 0.7, 15); ell(g, x, y - 1, r, r * 0.4, '#7a8086'); ell(g, x, y - 16, r, r * 0.42, '#d4dade'); ell(g, x, y - 16, r * 0.82, r * 0.32, '#c8883a'); for (let k = 0; k < 4; k++) ell(g, x - 6 + k * 4, y - 16 + (k % 2), 2, 1.2, k % 2 ? '#e8dcc0' : '#6a9a3a'); g.fillStyle = 'rgba(255,255,255,0.22)'; for (let k = 0; k < 3; k++) { g.beginPath(); g.ellipse(x - 3 + k * 4, y - 26 - k * 7, 5 + k, 5, 0, 0, 7); g.fill(); } }
      for (let k = 0; k < 4; k++) { const [x, y] = at(0.4, -0.16 + k * 0.1); ell(g, x, y - 2 - k, 5, 2.4, '#f4f2ea'); ell(g, x, y - 3 - k, 4, 1.8, '#e8c890'); }
    } else if (o === 5) { // 얼음 상자 위 민물고기
      cube(g, P, -0.44, -0.24, 0.04, 0.24, 28, 36, '#f0f2f0'); cube(g, P, 0.08, -0.24, 0.46, 0.24, 28, 36, '#e4ecee');
      for (let k = 0; k < 11; k++) { const [x, y] = at(-0.36 + (k % 6) * 0.15, -0.16 + Math.floor(k / 6) * 0.22, 38); g.save(); g.translate(x, y); g.rotate(0.46); ell(g, 0, 0, 7.5, 2.8, k % 3 ? '#a8b4b8' : '#c8a878'); ell(g, -1, -1, 5, 1.2, '#e8eef0'); g.fillStyle = '#7a868a'; g.beginPath(); g.moveTo(6, 0); g.lineTo(11, -3); g.lineTo(11, 3); g.fill(); g.fillStyle = '#1a1a1a'; g.fillRect(-6, -1, 1, 1); g.restore(); }
    } else if (o === 1) for (let k = 0; k < 9; k++) { const [x, y] = at(-0.38 + (k % 5) * 0.18, k > 4 ? 0.14 : -0.12); g.fillStyle = ['#d83a2a', '#3a7ab8', '#f2c42a', '#f4f2ea', '#4a9a6a'][k % 5]; g.fillRect(x - 6, y - 6, 12, 6); g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(x - 6, y - 2, 12, 2); }
    else if (o === 2) for (let k = 0; k < 10; k++) { const [x, y] = at(-0.4 + (k % 5) * 0.2, k > 4 ? 0.14 : -0.12); const c = ['#e88ab0', '#2a2c30', '#58bcb0', '#e8b52c', '#c84430'][k % 5]; if (k % 2) ell(g, x, y - 4, 4, 4, c); else { g.fillStyle = c; g.fillRect(x - 4, y - 10, 8, 10); g.fillStyle = 'rgba(255,255,255,0.4)'; g.fillRect(x - 3, y - 9, 2, 8); } }
    else for (let k = 0; k < 16; k++) { const [x, y] = at(-0.4 + (k % 8) * 0.115, k > 7 ? 0.14 : -0.12); if (o === 3) { g.save(); g.translate(x, y - 3); g.rotate(-0.5 + (k % 3) * 0.2); ell(g, 0, 0, 2, 7, k % 3 ? '#6a9a3a' : '#d8c23a'); g.restore(); } else ell(g, x, y - 3 - (k % 3), 4, 3.8, ['#e8802a', '#d83a2a', '#e8c83a', '#7ab04a'][k % 4]); }
    // 양동이 둘 (좌판 아래)
    { const [x, y] = P(-0.72, 0.3, 0); g.fillStyle = '#e8e4d8'; g.fillRect(x - 6, y - 13, 12, 13); ell(g, x, y - 13, 6, 2.4, '#c4bfae'); const [x2, y2] = P(-0.4, 0.62, 0); g.fillStyle = '#e8b52c'; g.fillRect(x2 - 6, y2 - 12, 11, 12); g.fillStyle = '#b88a1c'; g.fillRect(x2 + 2, y2 - 12, 3, 12); }
    // 파라솔
    post(g, P, 0, -0.3, 0, 96, 1.6, '#d8d4ca', '#8a867c');
    const [cx, cy] = P(0, -0.3, 104), R = 60, n = 8, zE = 22;
    const rim = (k: number): Pt => { const a = (k / n) * Math.PI * 2 + 0.2; return [cx + Math.cos(a) * R, cy + zE + Math.sin(a) * R * 0.46]; };
    const ord = [...Array(n).keys()].sort((a, b) => rim(a + 0.5)[1] - rim(b + 0.5)[1]);
    for (const k of ord) { const a = rim(k), b = rim(k + 1), m = rim(k + 0.5), c = cs[k % 4]; poly(g, [[cx, cy], a, [(a[0] + b[0]) / 2 + (m[0] - (a[0] + b[0]) / 2) * 0.6, (a[1] + b[1]) / 2 + (m[1] - (a[1] + b[1]) / 2) * 0.6], b], shade(c, Math.cos(((k + 0.5) / n) * Math.PI * 2 + 0.2) > 0.2 ? -0.16 : 0.06), 'rgba(30,20,10,0.28)'); if (m[1] > cy + zE) poly(g, [a, b, [b[0], b[1] + 5], [a[0], a[1] + 5]], shade(c, -0.24)); }
    ell(g, cx, cy - 1, 3, 3, '#f4f2ea');
  });
}
/** 짐 삼륜차: 앞에 짐칸 · 뒤에 안장 (o 0 빈 것 · 1 플랜틴 · 2 쌀자루 · 3 얼음) */
function trici(o: number, v: number): PropPic {
  const C = ['#c4402e', '#2a6a9a', '#3a8a5a'][v % 3];
  return make(150, 110, 75, 74, (g, P) => {
    shadow(g, 78, 78, 46, 17);
    const wheel = (i: number, j: number) => { const [x, y] = P(i, j, 12); g.strokeStyle = '#1e1e20'; g.lineWidth = 3; g.beginPath(); g.ellipse(x, y, 9, 12, 0.2, 0, 7); g.stroke(); g.strokeStyle = 'rgba(220,220,220,0.6)'; g.lineWidth = 0.7; for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI; g.beginPath(); g.moveTo(x - Math.cos(a) * 8, y - Math.sin(a) * 11); g.lineTo(x + Math.cos(a) * 8, y + Math.sin(a) * 11); g.stroke(); } };
    wheel(-0.85, 0); wheel(0.3, -0.42);
    seg(g, P(-0.85, 0, 12), P(-0.35, 0, 28), C, 3); seg(g, P(-0.85, 0, 12), P(0.1, 0, 14), C, 3); seg(g, P(-0.62, 0, 20), P(-0.62, 0, 36), '#c8c4bc', 2); { const [x, y] = P(-0.62, 0, 38); ell(g, x, y, 8, 3.4, '#2a2622'); }
    box(g, P, -0.12, -0.42, 0.78, 0.42, 16, 20, shade(C, 0.2), C, shade(C, -0.2)); 
    if (o === 1) for (let k = 0; k < 18; k++) { const [x, y] = P(0 + (k % 6) * 0.13, -0.3 + Math.floor(k / 6) * 0.28, 24 + (k % 3) * 3); g.save(); g.translate(x, y); g.rotate(-0.4 + (k % 4) * 0.25); ell(g, 0, 0, 2.6, 9, k % 4 ? '#5f8f36' : '#8aa83a'); g.restore(); }
    else if (o === 2) for (let k = 0; k < 4; k++) { const [x, y] = P(0.12 + (k % 2) * 0.36, -0.14 + (k % 2) * 0.16, 26 + Math.floor(k / 2) * 9); ell(g, x, y, 15, 7, '#d8ccac'); ell(g, x - 2, y - 2, 12, 4.6, '#efe6cc'); g.fillStyle = '#b8402a'; g.fillRect(x - 6, y - 2, 10, 1.4); }
    else if (o === 3) for (let k = 0; k < 3; k++) cube(g, P, -0.05 + k * 0.27, -0.3, 0.18 + k * 0.27, 0.3, 20, 36, '#cfe6ee');
    seg(g, P(-0.12, -0.42, 40), P(-0.12, 0.42, 40), '#c8c4bc', 2); for (const j of [-0.42, 0.42]) seg(g, P(-0.12, j, 20), P(-0.12, j, 40), '#c8c4bc', 2);
    wheel(0.3, 0.46);
  });
}

// ───────────────────────── 건물 꾸밈 (drawBuildingKit 이 다 그린 뒤 덧그린다) ─────────────────────────
type PK = (x: number, y: number, z: number) => [number, number];
const hb = (b: Building, k: number) => h32(b.i0 * 7919 + b.j0 * 104729 + k * 31);
const GP = 100, UP = 52, PP = 20; // 1층 · 위층 · 난간 (street.ts GPX · UPX · PPX)
/** 1층 회랑 기둥 · 위층 처마 · 함석지붕 · 옥상 철근 · 빨래 · 안테나 · 얼룩 */
export function dressEc(g: G, P: PK, b: Building, nU: number, night: boolean, wall: string) {
  const { i0, j0, w, d } = b, i1 = i0 + w, j1 = j0 + d;
  const q = (pts: Pt[], f: string) => { g.beginPath(); pts.forEach((p, n) => (n ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.fillStyle = f; g.fill(); };
  const S = (a0: number, a1: number, z0: number, z1: number, f: string, out = 0) => q([P(a0, j1 + out, z0), P(a1, j1 + out, z0), P(a1, j1 + out, z1), P(a0, j1 + out, z1)], f);
  const E = (a0: number, a1: number, z0: number, z1: number, f: string, out = 0) => q([P(i1 + out, a0, z0), P(i1 + out, a1, z0), P(i1 + out, a1, z1), P(i1 + out, a0, z1)], f);
  const low = ['#2f5f9a', '#a8402c', '#2f7f6a', '#8a6a2c', '#6a7a86'][Math.floor(hb(b, 1) * 5)], up = ['#f2d060', '#f4ecd8', '#f4f2ea', '#e8dcc0', '#dfe6ea'][Math.floor(hb(b, 2) * 5)];
  if (nU >= 1 && w >= 3 && d >= 3) {
    // 처마 띠 (위층이 앞으로 나온 만큼) + 그 아래 그늘
    S(i0, i1, GP - 34, GP - 27, 'rgba(0,0,0,0.16)'); E(j0, j1, GP - 34, GP - 27, 'rgba(0,0,0,0.2)');
    q([P(i0, j1, GP + 3), P(i1, j1, GP + 3), P(i1 + 0.12, j1 + 0.12, GP + 1), P(i0, j1 + 0.12, GP + 1)], shade(wall, 0.16)); q([P(i1, j0, GP + 3), P(i1, j1, GP + 3), P(i1 + 0.12, j1 + 0.12, GP + 1), P(i1 + 0.12, j0, GP + 1)], shade(wall, 0.04));
    S(i0, i1 + 0.12, GP - 3, GP + 1, shade(wall, -0.12), 0.12); E(j0, j1 + 0.12, GP - 3, GP + 1, shade(wall, -0.26), 0.12);
    // 기둥: 두 칸마다 · 아래 셋 중 하나는 짙은 빛
    const door = b.door as [string, number] | null | undefined;
    const pillarS = (a: number) => { S(a - 0.13, a + 0.13, 0, GP - 3, shade(up, -0.04), 0.1); S(a + 0.05, a + 0.13, 0, GP - 3, shade(up, -0.2), 0.1); S(a - 0.13, a + 0.13, 0, 36, low, 0.1); S(a + 0.05, a + 0.13, 0, 36, shade(low, -0.2), 0.1); S(a - 0.15, a + 0.15, 36, 38, shade(up, -0.3), 0.1); };
    const pillarE = (a: number) => { E(a - 0.13, a + 0.13, 0, GP - 3, shade(up, -0.2), 0.1); E(a - 0.13, a - 0.05, 0, GP - 3, shade(up, -0.06), 0.1); E(a - 0.13, a + 0.13, 0, 36, shade(low, -0.22), 0.1); E(a - 0.13, a - 0.05, 0, 36, low, 0.1); E(a - 0.15, a + 0.15, 36, 38, shade(up, -0.4), 0.1); };
    const near = (f: string, a: number) => !!door && door[0] === f && Math.abs(door[1] + 0.5 - a) < 0.62;
    const step = 2, offS = (w % step) / 2, offE = (d % step) / 2;
    for (let a = offS || 0.16; a <= w; a += step) if (!near('L', a)) pillarS(i0 + Math.min(w - 0.16, a));
    if (offS === 0) pillarS(i1 - 0.16);
    for (let a = offE || 0.16; a <= d; a += step) if (!near('R', a)) pillarE(j0 + Math.min(d - 0.16, a));
  }
  // 빗물 얼룩 · 벗겨진 칠
  for (let k = 0; k < Math.floor(w * 1.4); k++) { const a = i0 + 0.1 + hb(b, 20 + k) * (w - 0.2), z = GP + nU * UP * (0.25 + 0.75 * hb(b, 40 + k)), L = 8 + hb(b, 60 + k) * 22; if (nU) S(a, a + 0.05 + hb(b, 80 + k) * 0.06, Math.max(GP + 4, z - L), z, 'rgba(70,60,44,0.16)'); }
  for (let k = 0; k < Math.floor(d); k++) { const a = j0 + 0.1 + hb(b, 120 + k) * (d - 0.2), z = GP + nU * UP * (0.25 + 0.75 * hb(b, 140 + k)); if (nU) E(a, a + 0.07, Math.max(GP + 4, z - 20), z, 'rgba(50,44,34,0.18)'); }
  // 옆면의 드러난 벽돌 (짓다 만 벽)
  if (nU >= 1 && hb(b, 3) < 0.3) { const f = Math.floor(hb(b, 4) * nU), z0 = GP + f * UP + 6, z1 = z0 + UP - 10, a0 = j0 + 0.2 + hb(b, 5) * Math.max(0, d - 2), a1 = Math.min(j1 - 0.2, a0 + 1 + hb(b, 6) * 1.4); E(a0, a1, z0, z1, '#a8644a'); for (let z = z0 + 5; z < z1; z += 5) E(a0, a1, z, z + 0.8, 'rgba(232,214,190,0.55)'); for (let r = 0, z = z0; z < z1; z += 5, r++) for (let a = a0 + (r % 2 ? 0.14 : 0.28); a < a1; a += 0.28) E(a, a + 0.02, z, Math.min(z1, z + 5), 'rgba(232,214,190,0.5)'); }
  const R0 = GP + nU * UP, zin = nU <= 3 && hb(b, 7) < 0.62 && w >= 3 && d >= 3;
  if (zin) { // 함석지붕: 뒤가 높은 외쪽 지붕 (녹 · 골)
    const zb = R0 + PP + 14 + Math.min(18, d * 2.4), zf = R0 + PP - 2, o = 0.24, tone = ['#a6aeb0', '#98a0a2', '#b4b0a6', '#8f9a96'][Math.floor(hb(b, 8) * 4)];
    q([P(i1 + o, j0 - 0.05, R0 + 4), P(i1 + o - 0.24, j1, R0 + 4), P(i1 + o, j1 + o, zf), P(i1 + o, j0 - 0.05, zb)], shade(wall, -0.3));
    q([P(i0 - 0.05, j0 - 0.05, zb), P(i1 + o, j0 - 0.05, zb), P(i1 + o, j1 + o, zf), P(i0 - 0.05, j1 + o, zf)], tone);
    const n = Math.floor(w * 6); g.lineWidth = 1;
    for (let k = 1; k < n; k++) { const a = i0 - 0.05 + ((w + o + 0.05) * k) / n, A = P(a, j0 - 0.05, zb), B = P(a, j1 + o, zf); g.strokeStyle = k % 2 ? 'rgba(48,54,56,0.3)' : 'rgba(244,248,248,0.28)'; g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(B[0], B[1]); g.stroke(); }
    for (let k = 1; k < Math.ceil(d / 2); k++) { const t = (k * 2) / d, z = zb + (zf - zb) * t, j = j0 + (d + o) * t; if (t < 0.97) { const A = P(i0 - 0.05, j, z), B = P(i1 + o, j, z); g.strokeStyle = 'rgba(40,44,46,0.45)'; g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(B[0], B[1]); g.stroke(); } }
    for (let k = 0; k < w * d * 0.35; k++) { const u = hb(b, 200 + k), t = hb(b, 300 + k), [x, y] = P(i0 + u * w, j0 + t * d, zb + (zf - zb) * t); g.fillStyle = `rgba(${150 + Math.floor(u * 30)},${76 + Math.floor(t * 20)},36,${0.18 + u * 0.24})`; g.beginPath(); g.ellipse(x, y, 5 + u * 12, 2 + t * 4, 0.4, 0, 7); g.fill(); }
    S(i0 - 0.05, i1 + o, zf - 3, zf, shade(tone, -0.35), o); q([P(i1 + o, j0 - 0.05, zb - 3), P(i1 + o, j1 + o, zf - 3), P(i1 + o, j1 + o, zf), P(i1 + o, j0 - 0.05, zb)], shade(tone, -0.45));
    if (hb(b, 9) < 0.5) { const [x, y] = P(i0 + w * 0.6, j0 + d * 0.4, zb + (zf - zb) * 0.4); g.fillStyle = '#5a5248'; g.fillRect(x - 9, y - 6, 16, 7); g.fillStyle = '#8a7e6c'; g.fillRect(x - 9, y - 7, 16, 2); } // 바람에 날리지 말라고 올린 벽돌 · 타이어
  } else if (hb(b, 10) < 0.42 && w >= 3 && d >= 3) { // 언젠가 올릴 다음 층: 기둥 도막과 철근
    for (const [a, c] of [[i0 + 0.4, j0 + 0.4], [i1 - 0.4, j0 + 0.4], [i0 + 0.4, j1 - 0.4], [i1 - 0.4, j1 - 0.4]]) { const [x, y] = P(a, c, R0 + 2); g.fillStyle = '#8f8a80'; g.fillRect(x - 5, y - 30, 10, 30); g.fillStyle = '#b8b2a6'; g.fillRect(x - 5, y - 30, 4, 30); g.strokeStyle = '#7a4a30'; g.lineWidth = 1; for (const dx of [-3, 0, 3]) { g.beginPath(); g.moveTo(x + dx, y - 30); g.lineTo(x + dx + dx * 0.5, y - 50 - Math.abs(dx)); g.stroke(); } }
  }
  if (!zin && hb(b, 11) < 0.4 && w >= 3) { // 옥상 빨래
    const A = P(i0 + 0.5, j0 + d * 0.5, R0 + 40), B = P(i1 - 0.5, j0 + d * 0.5, R0 + 40); g.strokeStyle = '#e8e4d8'; g.lineWidth = 1; g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(B[0], B[1]); g.stroke();
    const cs = ['#f4f2ea', '#c4402e', '#3a7ab8', '#f2d24a', '#4a9a6a']; for (let k = 0; k < w * 1.6; k++) { const t = (k + 0.5) / (w * 1.6), x = A[0] + (B[0] - A[0]) * t, y = A[1] + (B[1] - A[1]) * t, h = 12 + hb(b, 400 + k) * 10; q([[x - 5, y - 2.5], [x + 5, y + 2.5], [x + 5, y + h + 2], [x - 5, y + h - 2]], cs[Math.floor(hb(b, 420 + k) * 5)]); }
  }
  if (hb(b, 12) < 0.55) { // 물고기 뼈 안테나
    const [x, y] = P(i0 + 0.6 + hb(b, 13) * Math.max(0, w - 1.2), j0 + 0.6, R0 + (zin ? PP + 18 : 4)); g.strokeStyle = '#6e7478'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 40); g.stroke(); g.lineWidth = 1; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(x - 9 + k * 2, y - 38 + k * 5 - 2); g.lineTo(x + 9 - k * 2, y - 38 + k * 5 + 2); g.stroke(); }
  }
  void night;
}
/** 빌딩 1층에 든 우주새: 짙은 나무 틀 · 넓은 진열창(불빛) · 두 짝 유리문 · 세로로 솟은 간판 — 위층은 남의 집 */
export function dressInb(g: G, P: PK, b: Building, night: boolean, name: string) {
  const { i0, j0, w, d } = b, j1 = j0 + d;
  const S = (a0: number, a1: number, z0: number, z1: number, f: string, out = 0.03) => { const p = [P(i0 + a0, j1 + out, z0), P(i0 + a1, j1 + out, z0), P(i0 + a1, j1 + out, z1), P(i0 + a0, j1 + out, z1)]; g.beginPath(); p.forEach((q, n) => (n ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); g.fillStyle = f; g.fill(); };
  const c = Math.floor(w / 2), a0 = c - 2.3, a1 = c + 3.3; // 문 칸(가운데) 양옆으로 진열창
  S(a0, a1, 0, 78, '#3a2a1e'); S(a0, a1, 0, 10, '#6e665a');
  for (const [x0, x1] of [[a0 + 0.14, c - 0.14], [c + 1.14, a1 - 0.14]]) {
    S(x0, x1, 12, 70, night ? '#ffdf9c' : '#54686c');
    S(x0, x1, 52, 70, night ? '#ffeec4' : '#8fa8ac'); // 하늘빛
    for (const z of [30, 46]) S(x0, x1, z, z + 1.6, '#4a3422'); // 선반
    for (let k = 0; k < (x1 - x0) * 5; k++) for (const [z, r] of [[13, 1], [31.6, 2]] as [number, number][]) { const u = h32(b.i0 + k * 17 + r * 101 + Math.round(x0 * 7)), a = x0 + 0.1 + k * 0.2, h = 6 + u * 10; if (a < x1 - 0.12) S(a, a + 0.1 + u * 0.05, z, z + h, ['#c4402e', '#e8b52c', '#3a7ab8', '#e8e4d8', '#4a9a6a', '#8a5a9a', '#b8884a'][Math.floor(u * 7)]); }
    S(x0, x0 + 0.05, 12, 70, '#2a1c12'); S(x1 - 0.05, x1, 12, 70, '#2a1c12'); S((x0 + x1) / 2 - 0.03, (x0 + x1) / 2 + 0.03, 12, 70, '#2a1c12');
    { const A = P(i0 + x0 + 0.2, j1 + 0.03, 66), B = P(i0 + x0 + 0.7, j1 + 0.03, 20); g.strokeStyle = 'rgba(255,255,255,0.3)'; g.lineWidth = 3; g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(B[0], B[1]); g.stroke(); }
  }
  // 문
  S(c - 0.08, c + 1.08, 0, 74, '#241810'); S(c, c + 1, 2, 70, night ? '#ffe7b0' : '#6a7e80'); S(c + 0.48, c + 0.52, 2, 70, '#241810'); for (const x of [0.4, 0.56]) S(c + x, c + x + 0.05, 28, 42, '#d8b050');
  // 간판 띠
  S(a0 - 0.1, a1 + 0.1, 76, 98, '#1e2226', 0.14); S(a0 - 0.1, a1 + 0.1, 97, 98.6, '#d8b050', 0.14); S(a0 - 0.1, a1 + 0.1, 76, 77.4, '#d8b050', 0.14);
  const [sx, sy] = P(i0 + c + 0.5, j1 + 0.14, 82);
  g.save(); g.translate(sx, sy); g.transform(1, 0.5, 0, 1, 0, 0); g.textAlign = 'center'; if (night) { g.shadowColor = 'rgba(255,220,140,0.9)'; g.shadowBlur = 6; }
  g.font = "700 15px Georgia, 'Times New Roman', serif"; g.fillStyle = night ? '#fff0c0' : '#f2e2b4'; g.fillText(name, 8, 0); g.restore();
  // 간판 왼쪽의 새
  { const [x, y] = P(i0 + a0 + 0.45, j1 + 0.14, 88); g.fillStyle = '#e8b040'; g.beginPath(); g.ellipse(x, y, 6, 4.4, 0.5, 0, 7); g.fill(); g.beginPath(); g.ellipse(x + 5, y - 1, 3, 2.8, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(x - 4, y - 2); g.lineTo(x - 12, y - 8); g.lineTo(x - 8, y + 1); g.fill(); g.fillStyle = '#1e2226'; g.fillRect(Math.round(x + 5), Math.round(y - 2), 1.6, 1.6); g.fillStyle = '#c4402e'; g.beginPath(); g.moveTo(x + 7, y - 1); g.lineTo(x + 12, y + 1.6); g.lineTo(x + 7, y + 2); g.fill(); }
  // 문간 화분 · 발판
  for (const a of [c - 0.35, c + 1.3]) { const [x, y] = P(i0 + a, j1 + 0.22, 0); g.fillStyle = '#8a4a2c'; g.fillRect(x - 5, y - 11, 10, 11); g.fillStyle = '#b8663c'; g.fillRect(x - 5, y - 11, 4, 11); for (let k = 0; k < 5; k++) { g.strokeStyle = k % 2 ? '#3f7a34' : '#5a9a44'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y - 11); g.quadraticCurveTo(x - 6 + k * 3, y - 26, x - 11 + k * 5.5, y - 21 - (k % 2) * 6); g.stroke(); } }
}

/** 대성당: 두 시계탑 · 큰 박공의 모자이크(강 · 배 · 햇살 — 사람의 모습은 없다) · 뒤로 긴 몸통 */
export const BBC_TOP = 470;
export function bbCathedral(b: { i0: number; j0: number; w: number; d: number }, night: boolean): { canvas: HTMLCanvasElement; x: number; y: number; txt?: TextLayer | null } {
  const { i0, j0, w, d } = b, i1 = i0 + w, j1 = j0 + d, H = BBC_TOP;
  const minX = Math.floor((i0 - j1) * (TW / 2) - 14), maxX = Math.ceil((i1 - j0) * (TW / 2) + 14), minY = Math.floor((i0 + j0) * (TH / 2) - H * 0.62), maxY = Math.ceil((i1 + j1) * (TH / 2) + 10);
  const c = document.createElement('canvas'); c.width = maxX - minX; c.height = maxY - minY;
  const g = c.getContext('2d')!, texts = captureText(g);
  const P: P3 = (i, j, z = 0) => [(i - j) * (TW / 2) - minX, (i + j) * (TH / 2) - minY - z];
  const q = (pts: Pt[], f: string, l?: string, lw = 1) => poly(g, pts, f, l, lw);
  const bx = (a0: number, b0: number, a1: number, b1: number, z0: number, z1: number, s: string) => box(g, P, a0, b0, a1, b1, z0, z1, shade(s, 0.16), s, shade(s, -0.2));
  const S = (a0: number, a1: number, z0: number, z1: number, f: string, jj = j1) => q([P(a0, jj, z0), P(a1, jj, z0), P(a1, jj, z1), P(a0, jj, z1)], f);
  const E = (a0: number, a1: number, z0: number, z1: number, f: string, ii = i1) => q([P(ii, a0, z0), P(ii, a1, z0), P(ii, a1, z1), P(ii, a0, z1)], f);
  const W = '#dfe0cf', GR = '#9fb48a', GRD = '#7a9268', ST = '#c9c7b4', glass = night ? '#ffd890' : '#5f7f86';
  // 몸통 (뒤로 긴 신자석 — 양옆 낮은 곁칸)
  const nx0 = i0 + 2.2, nx1 = i1 - 2.2, nf = j1 - 3.2; // 신자석의 좌우 · 앞
  bx(i0 + 0.3, j0 + 0.4, i1 - 0.3, nf, 0, 92, W);
  for (let k = 0; k < 6; k++) { const a = j0 + 1.4 + k * ((nf - j0 - 2) / 6); E(a, a + 1.1, 26, 74, '#8f9a86', i1 - 0.3); E(a + 0.12, a + 0.98, 28, 72, glass, i1 - 0.3); for (const z of [40, 56]) E(a, a + 1.1, z, z + 2, ST, i1 - 0.3); E(a + 0.5, a + 0.58, 28, 72, ST, i1 - 0.3); }
  E(j0 + 0.4, nf, 0, 12, '#a8a692', i1 - 0.3); E(j0 + 0.4, nf, 84, 92, GR, i1 - 0.3);
  q([P(i0 + 0.3, j0 + 0.4, 92), P(i1 - 0.3, j0 + 0.4, 92), P(i1 - 0.3, nf, 92), P(i0 + 0.3, nf, 92)], '#b4b8a4');
  bx(nx0, j0 + 0.8, nx1, nf, 92, 150, W);
  for (let k = 0; k < 8; k++) { const a = j0 + 1.5 + k * ((nf - j0 - 2) / 8); E(a, a + 0.8, 104, 138, '#8f9a86', nx1); E(a + 0.1, a + 0.7, 106, 136, glass, nx1); }
  { const mid = (nx0 + nx1) / 2, zR = 206; q([P(nx1 + 0.2, j0 + 0.6, 148), P(nx1 + 0.2, nf, 148), P(mid, nf, zR), P(mid, j0 + 0.6, zR)], '#8f9c8a'); q([P(nx0 - 0.2, j0 + 0.6, 148), P(nx0 - 0.2, nf, 148), P(mid, nf, zR), P(mid, j0 + 0.6, zR)], '#aab6a2'); g.lineWidth = 1; for (let k = 1; k < 26; k++) { const j = j0 + 0.6 + ((nf - j0 - 0.6) * k) / 26; seg(g, P(nx1 + 0.2, j, 148), P(mid, j, zR), 'rgba(40,50,40,0.25)'); seg(g, P(nx0 - 0.2, j, 148), P(mid, j, zR), 'rgba(40,50,40,0.18)'); } }
  // 왼쪽 탑 (앞면 줄에 맞춰)
  const tower = (a0: number) => {
    const a1 = a0 + 2.1, b0 = nf - 0.4, b1 = b0 + 2.1, Z = 332;
    bx(a0, b0, a1, b1, 0, Z, W);
    for (const x of [0.12, 0.62, 1.12, 1.62]) { S(a0 + x, a0 + x + 0.34, 20, Z - 74, shade(GR, 0.1), b1); S(a0 + x + 0.28, a0 + x + 0.34, 20, Z - 74, GRD, b1); E(b0 + x, b0 + x + 0.34, 20, Z - 74, GRD, a1); }
    S(a0, a1, 0, 18, '#a8a692', b1); E(b0, b1, 0, 18, '#8f8e7c', a1);
    // 격자 창 (종소리 구멍)
    for (let r = 0; r < 5; r++) for (let k = 0; k < 5; k++) { S(a0 + 0.3 + k * 0.31, a0 + 0.52 + k * 0.31, Z - 158 + r * 16, Z - 147 + r * 16, night ? '#d8a850' : '#4a5a50', b1 + 0.01); E(b0 + 0.3 + k * 0.31, b0 + 0.52 + k * 0.31, Z - 158 + r * 16, Z - 147 + r * 16, night ? '#b88a3c' : '#3a4840', a1 + 0.01); }
    // 시계
    for (const f of ['S', 'E'] as const) { const [x, y] = f === 'S' ? P((a0 + a1) / 2, b1 + 0.02, Z - 40) : P(a1 + 0.02, (b0 + b1) / 2, Z - 40); g.save(); g.translate(x, y); g.transform(1, f === 'S' ? 0.5 : -0.5, 0, 1, 0, 0); g.scale(0.9, 1); ell(g, 0, 0, 24, 22, '#6a7a5e'); ell(g, 0, 0, 21, 19, night ? '#fff2c8' : '#f6f4e8'); g.strokeStyle = '#2a2e26'; g.lineWidth = 1.6; for (let k = 0; k < 12; k++) { const an = (k / 12) * Math.PI * 2; g.beginPath(); g.moveTo(Math.cos(an) * 18, Math.sin(an) * 16.4); g.lineTo(Math.cos(an) * 15, Math.sin(an) * 13.6); g.stroke(); } g.lineWidth = 2.4; g.beginPath(); g.moveTo(0, 0); g.lineTo(-7, 6); g.stroke(); g.lineWidth = 1.8; g.beginPath(); g.moveTo(0, 0); g.lineTo(3, -14); g.stroke(); g.restore(); }
    bx(a0 - 0.12, b0 - 0.12, a1 + 0.12, b1 + 0.12, Z, Z + 8, ST); bx(a0 + 0.25, b0 + 0.25, a1 - 0.25, b1 - 0.25, Z + 8, Z + 20, W);
    { const t = P((a0 + a1) / 2, (b0 + b1) / 2, Z + 42), A = [P(a0 + 0.25, b1 - 0.25, Z + 20), P(a1 - 0.25, b1 - 0.25, Z + 20), P(a1 - 0.25, b0 + 0.25, Z + 20)]; q([A[0], A[1], t], '#a8bc94'); q([A[1], A[2], t], '#7f966c'); }
  };
  tower(i0 + 0.7);
  // 앞 박공: 오각형 큰 벽 + 모자이크
  const fx0 = i0 + 2.8, fx1 = i1 - 2.8, fz = j1 - 1.7, fm = (fx0 + fx1) / 2;
  bx(fx0, nf - 0.2, fx1, fz, 0, 164, W);
  q([P(fx1, nf - 0.2, 164), P(fx1, fz, 164), P(fm, fz, 224), P(fm, nf - 0.2, 224)], '#8a9a7c');
  q([P(fx0, fz, 0), P(fx1, fz, 0), P(fx1, fz, 164), P(fm, fz, 224), P(fx0, fz, 164)], '#e6e6d6', 'rgba(90,96,76,0.6)', 1.5);
  q([P(fx0 + 0.25, fz, 0), P(fx0 + 0.6, fz, 0), P(fx0 + 0.6, fz, 160), P(fx0 + 0.25, fz, 158)], GR); q([P(fx1 - 0.6, fz, 0), P(fx1 - 0.25, fz, 0), P(fx1 - 0.25, fz, 158), P(fx1 - 0.6, fz, 160)], GRD);
  // 박공 테
  for (const [o, col] of [[0, '#b8bfa4'], [7, '#8ea27a']] as [number, string][]) { q([P(fx0, fz, 164 - o), P(fm, fz, 224 - o), P(fm, fz, 219 - o), P(fx0, fz, 159 - o)], col); q([P(fx1, fz, 164 - o), P(fm, fz, 224 - o), P(fm, fz, 219 - o), P(fx1, fz, 159 - o)], shade(col, -0.12)); }
  // 모자이크: 금빛 하늘 · 해 · 세 갈래 강 · 배 — 조각마다 조금씩 다른 빛
  const mx0 = fx0 + 1.0, mx1 = fx1 - 1.0, mz0 = 74, mzS = 150, mzT = 196;
  const ceil = (a: number) => mzS + (mzT - mzS) * (1 - Math.abs(a - fm) / ((mx1 - mx0) / 2));
  q([P(mx0 - 0.12, fz, mz0 - 4), P(mx1 + 0.12, fz, mz0 - 4), P(mx1 + 0.12, fz, mzS + 1), P(fm, fz, mzT + 4), P(mx0 - 0.12, fz, mzS + 1)], '#6a5a3a');
  const NA = Math.round((mx1 - mx0) / 0.13);
  for (let n = 0; n < NA; n++) for (let z = mz0; z < mzT; z += 4) {
    const a = mx0 + n * 0.13, top = ceil(a + 0.06); if (z > top - 2) continue;
    const u = (a - fm) / ((mx1 - mx0) / 2), t = (z - mz0) / (mzT - mz0), r = h32(n * 131 + z * 17);
    const ray = Math.atan2(z - 128, (a - fm) * 34), sun = Math.hypot((a - fm) * 34, z - 128);
    let col = sun < 15 ? '#f6d468' : sun < 19 ? '#d8842e' : Math.floor((ray + 7) * 5.1) % 2 ? '#d8a648' : '#c4843a';
    if (t < 0.34 + Math.sin(u * 5) * 0.05) col = Math.floor((z + Math.sin(a * 5) * 5) / 6) % 2 ? '#3f8f9a' : '#2a6a80';
    if (t < 0.1) col = '#6a8a4a';
    if (Math.abs(u) < 0.36 && t > 0.24 + u * u * 0.8 && t < 0.34) col = '#7a3a26'; // 배
    if (Math.abs(u + 0.02) < 0.03 && t > 0.33 && t < 0.42) col = '#5a2c1c';
    const k = 0.18 * (r - 0.5) * 2; q([P(a, fz + 0.01, z), P(a + 0.12, fz + 0.01, z), P(a + 0.12, fz + 0.01, z + 3.4), P(a, fz + 0.01, z + 3.4)], shade(col, k));
  }
  if (night) { g.globalAlpha = 0.16; q([P(mx0, fz, mz0), P(mx1, fz, mz0), P(mx1, fz, mzS), P(fm, fz, mzT), P(mx0, fz, mzS)], '#ffdf90'); g.globalAlpha = 1; }
  // 문 셋 · 처마 · 계단
  bx(fx0 - 0.1, fz, fx1 + 0.1, fz + 0.75, 56, 62, ST);
  for (let k = 0; k < 6; k++) { const a = fx0 + 0.3 + k * ((fx1 - fx0 - 0.6) / 5); S(a - 0.1, a + 0.1, 8, 56, k % 2 ? '#c9c7b4' : '#d6d4c2', fz + 0.6); }
  for (let k = 0; k < 3; k++) { const m = fx0 + (fx1 - fx0) * ((k + 0.5) / 3), hw = k === 1 ? 0.75 : 0.55; S(m - hw, m + hw, 8, 50, '#4a3020', fz + 0.01); S(m - hw + 0.08, m - 0.03, 10, 48, k === 1 && night ? '#ffcf80' : '#7a5232', fz + 0.02); S(m + 0.03, m + hw - 0.08, 10, 48, k === 1 && night ? '#ffcf80' : '#7a5232', fz + 0.02); for (const z of [22, 36]) S(m - hw + 0.08, m + hw - 0.08, z, z + 1.4, '#4a3020', fz + 0.03); }
  for (let k = 0; k < 3; k++) bx(fx0 - 0.5 - (2 - k) * 0.0, fz, fx1 + 0.5, j1 - 0.15 - k * 0.4, k * 2.8, (k + 1) * 2.8, '#c4b9a0');
  tower(i1 - 2.8);
  // 앞마당 화단
  for (const [a0, a1] of [[i0 + 0.3, fx0 - 0.7], [fx1 + 0.7, i1 - 0.3]]) { bx(a0, j1 - 1.0, a1, j1 - 0.2, 0, 7, '#b0a488'); for (let k = 0; k < 9; k++) { const [x, y] = P(a0 + 0.15 + ((a1 - a0 - 0.3) * k) / 8, j1 - 0.6 + (k % 2) * 0.24, 10); ell(g, x, y, 9, 7, k % 2 ? '#3f7a34' : '#4f8c40'); ell(g, x + (k % 3) * 3 - 3, y - 4, 2.4, 2, ['#e84a6a', '#f2c23a', '#f4f2ea'][k % 3]); } }
  return { canvas: c, x: minX, y: minY, txt: textLayer(texts, TEXT_K, 32) };
}
