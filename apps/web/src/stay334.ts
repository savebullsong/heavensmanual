/**
 * 334차 묵는 방 — 현실 호텔 객실(객실 · 작은 방 · 다인실) · 천국 호텔 객실 · 서큐버스의 천막 안
 *   쉬고 나면 그 방의 침대에 누워 있고, 눌러 일어나 문으로 걸어 나간다. 특실은 257차의 'suite'를 그대로 쓴다.
 *   틀은 16층의 집(house16.ts)처럼 도시 인스턴스의 벽 · 가구 그림 고리만 빌린다 (싸우는 곳이 아니다)
 */
import type { CiDef, CiWallCtx, CiPlan } from './cityinst.ts';
import { finalize, TYPES, type Furn, type InteriorInfo, type Zone } from './zone.ts';
import type { FCtx } from './furn120.ts';
import type { BedSpot } from './world.ts';
import type { Theme } from './hell.ts';

export const LODGE_KIND = 'lodge', TENT_KIND = 'suctent';
/** 1 객실 · 2 작은 방 · 3 다인실 · 4 천국 객실 */
export type LodgeTier = 1 | 2 | 3 | 4;
export interface StayInfo { tier?: LodgeTier; seed: number; bed: BedSpot; /** 다인실의 다른 손님 */ guests?: { i: number; j: number; lift: number }[]; theme?: Theme; host?: [number, number]; pal?: [string, string, string] }
export const stayOf = (info: InteriorInfo | undefined): StayInfo | undefined => (info as { stay?: StayInfo } | undefined)?.stay;

const LIFT = 14;
const bedAt = (i: number, j: number, w: number, near: [number, number], out: [number, number] = near): BedSpot => ({ cx: i + w / 2, cy: j + 1.24, fx: i + w / 2, fy: j + 2.1, dir: 'se', lift: LIFT, near, out });

const ROOMS: Record<LodgeTier, { W: number; H: number; floor: string; wall: string; trim: string; furn: [number, number, number, number, number, string, number?][]; bed: BedSpot; guests?: StayInfo['guests'] }> = {
  1: { W: 11, H: 9, floor: 's3carpet', wall: '#d8cbb4', trim: '#6a4a2e', bed: bedAt(7, 1, 2, [6, 3]),
    furn: [[7, 1, 2, 3, 15, 's3bed', 0], [6, 1, 1, 1, 19, 's3stand', 0], [9, 1, 1, 1, 19, 's3stand', 1], [5, 4, 4, 3, 0, 's3rug', 0], [1, 1, 1, 2, 66, 's3robe', 0], [1, 4, 1, 3, 26, 's3tv', 0], [3, 1, 2, 1, 22, 's3desk', 0], [3, 4, 1, 1, 24, 's3chair', 0], [9, 5, 1, 2, 16, 's3bag', 0], [1, 7, 1, 1, 34, 's3plant', 0]] },
  2: { W: 8, H: 7, floor: 's3vinyl', wall: '#a8b0a0', trim: '#5a5248', bed: bedAt(4, 1, 2, [3, 2]),
    furn: [[4, 1, 2, 3, 15, 's3bed', 1], [1, 1, 1, 1, 58, 's3fan', 0], [2, 1, 1, 1, 20, 's3stand', 2], [1, 3, 1, 1, 24, 's3tv', 1], [1, 5, 1, 1, 20, 's3chair', 1], [6, 4, 1, 1, 22, 's3basin', 0]] },
  3: { W: 13, H: 8, floor: 's3wood', wall: '#c8c4b0', trim: '#4a5a6a', bed: bedAt(10, 1, 2, [9, 4], [9, 4]),
    furn: [[1, 1, 2, 3, 15, 's3bed', 2], [4, 1, 2, 3, 15, 's3bed', 3], [7, 1, 2, 3, 15, 's3bed', 4], [10, 1, 2, 3, 15, 's3bed', 5], [3, 1, 1, 3, 58, 's3curt', 0], [6, 1, 1, 3, 58, 's3curt', 1], [9, 1, 1, 3, 58, 's3curt', 2], [1, 5, 1, 2, 54, 's3lock', 0], [5, 5, 3, 1, 16, 's3bench', 0], [11, 5, 1, 1, 16, 's3bag', 1]],
    guests: [{ i: 1, j: 1, lift: LIFT }, { i: 7, j: 1, lift: LIFT }] },
  4: { W: 11, H: 9, floor: 's3marble', wall: '#f2eee4', trim: '#c9a23e', bed: bedAt(7, 1, 2, [6, 3]),
    furn: [[7, 1, 2, 3, 15, 's3bed', 6], [6, 1, 1, 1, 19, 's3stand', 3], [9, 1, 1, 1, 19, 's3stand', 3], [5, 4, 4, 3, 0, 's3rug', 1], [1, 1, 1, 2, 66, 's3robe', 1], [3, 1, 2, 1, 22, 's3desk', 1], [1, 4, 1, 3, 30, 's3harp', 0], [3, 5, 1, 1, 24, 's3chair', 2], [1, 7, 1, 1, 34, 's3plant', 1], [9, 6, 1, 1, 34, 's3plant', 1]] },
};
/** 천막 천의 세 빛 (hellprops 의 천막과 같은 갈래 — 어두운 · 더 어두운 · 밝은) */
export const TENT_CLOTH: Record<Theme, [string, string, string]> = { alley: ['#6a2432', '#481622', '#c83a4e'], ash: ['#6a1a2e', '#4a1020', '#c8384e'], swamp: ['#4a2a5a', '#30183e', '#9a5ac8'], market: ['#8a1432', '#5e0a20', '#e83a5e'], forge: ['#5a1a1a', '#3a0e10', '#d84a2a'], mask: ['#5a4a7e', '#3a2e56', '#b8a2ea'], mirror: ['#4a5a7a', '#2e3a56', '#a8c0ea'], prison: ['#2a3a3a', '#1a2626', '#6aa0a0'], forest: ['#3a4a2a', '#24301a', '#8aaa5a'], clock: ['#5a4a3a', '#3a3026', '#d8b048'], rot: ['#4a3a4a', '#2e2430', '#a87aa8'], archive: ['#5a4a3a', '#3a3026', '#e8dcc0'], palace: ['#5a1a2a', '#3a0e1a', '#d8b048'], abyss: ['#2a2040', '#160e28', '#9a7aff'], bakery: ['#4a2a1a', '#2e1a10', '#c8783a'], well: ['#6a4a2e', '#4a321e', '#c8945a'] };

function build(id: string, W: number, H: number, furn: Furn[], info: InteriorInfo, exit: { i: number; j: number }, spawn: { i: number; j: number }): Zone {
  const TI = (x: string) => TYPES.indexOf(x as never), tiles = new Uint8Array(W * H);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) tiles[j * W + i] = i === 0 || j === 0 ? TI('block') : i === W - 1 || j === H - 1 ? TI('void') : TI('walk');
  for (const f of furn) if (f.h > 2) for (let j = f.j; j < f.j + f.d; j++) for (let i = f.i; i < f.i + f.w; i++) tiles[j * W + i] = TI('block');
  return finalize({ id, W, H, tiles, buildings: [], props: [], lanes: [], door: exit, spawn, interior: info });
}
export function lodgeZone(tier: LodgeTier, seed: number, name: string, from: InteriorInfo['from']): Zone {
  const R = ROOMS[tier], furn: Furn[] = R.furn.map(([i, j, w, d, h, kind, v = 0]) => ({ i, j, w, d, h, kind, v }));
  const exit = { i: tier === 2 ? 4 : 5, j: R.H - 2 };
  const info = { kind: LODGE_KIND, rest: true, name, floor: R.floor, wall: R.wall, trim: R.trim, exit, furn, from, seats: [], stay: { tier, seed, bed: { ...R.bed }, guests: R.guests } } as unknown as InteriorInfo;
  return build(`in-lodge-${tier}`, R.W, R.H, furn, info, exit, { i: R.bed.near![0], j: R.bed.near![1] });
}
export function tentZone(theme: Theme, seed: number, name: string, from: InteriorInfo['from']): Zone {
  const W = 9, H = 8, pal = TENT_CLOTH[theme];
  const furn: Furn[] = ([[3, 1, 3, 3, 9, 's3nest', 0], [1, 1, 1, 1, 24, 's3cens', 0], [1, 3, 1, 1, 13, 's3tray', 0], [7, 1, 1, 2, 22, 's3trunk', 0], [2, 4, 5, 2, 0, 's3rug', 2], [1, 6, 1, 1, 9, 's3cush', 0], [7, 5, 1, 1, 9, 's3cush', 1]] as [number, number, number, number, number, string, number][]).map(([i, j, w, d, h, kind, v]) => ({ i, j, w, d, h, kind, v }));
  const exit = { i: 4, j: H - 2 }, bed: BedSpot = { cx: 4.5, cy: 2.35, fx: 4.5, fy: 3.0, dir: 'se', lift: 9, near: [4, 4], out: [4, 4] };
  const info = { kind: TENT_KIND, rest: true, name, floor: 's3tent', wall: pal[0], trim: pal[1], exit, furn, from, seats: [], stay: { seed, bed, theme, pal, host: [2, 2] } } as unknown as InteriorInfo;
  return build('in-suctent', W, H, furn, info, exit, { i: 4, j: 4 });
}

const mix = (a: string, b: string, t: number) => { const p = (s: string, k: number) => parseInt(s.slice(1 + k * 2, 3 + k * 2), 16); return '#' + [0, 1, 2].map((k) => Math.round(p(a, k) + (p(b, k) - p(a, k)) * t).toString(16).padStart(2, '0')).join(''); };
/** 침대 갈래: [이불, 이불 그늘, 접힌 깃, 머리판, 틀] */
const BED: [string, string, string, string, string][] = [
  ['#3e5a72', '#2c4256', '#eae4d6', '#5a3c24', '#4a3220'], ['#8a6a5a', '#6a4e42', '#dcd6c4', '#6a625a', '#4e4842'],
  ['#5a7a6a', '#42604f', '#e6e2d4', '#7a8a94', '#56646e'], ['#a8785a', '#865c42', '#e6e2d4', '#7a8a94', '#56646e'], ['#6a6a94', '#4e4e74', '#e6e2d4', '#7a8a94', '#56646e'], ['#4a7a94', '#365e76', '#f0ece0', '#7a8a94', '#56646e'],
  ['#e8e0f2', '#c8bcdc', '#ffffff', '#e0bc5e', '#d8cfbe'],
];

function drawFurn(kind: string, c: FCtx): boolean {
  if (!kind.startsWith('s3')) return false;
  const { g, P, poly, box, i, j, i1, j1, v, info, night } = c, S = stayOf(info);
  let sd = 77 + i * 31 + j * 57 + v * 11; const rr = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  const oval = (x: number, y: number, rx: number, ry: number, col: string, a = 1) => { g.globalAlpha = a; g.fillStyle = col; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1; };
  const line = (a: [number, number], b: [number, number], col: string, w = 1) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); };
  const onF = (x0: number, x2: number, z0: number, z1: number, col: string, a = 1, y = j1 + 0.01) => poly([P(x0, y, z0), P(x2, y, z0), P(x2, y, z1), P(x0, y, z1)], col, a);
  const onS = (y0: number, y2: number, z0: number, z1: number, col: string, a = 1, x = i1 + 0.01) => poly([P(x, y0, z0), P(x, y2, z0), P(x, y2, z1), P(x, y0, z1)], col, a);
  const top = (x0: number, y0: number, x2: number, y2: number, z: number, col: string, a = 1) => poly([P(x0, y0, z), P(x2, y0, z), P(x2, y2, z), P(x0, y2, z)], col, a);
  const glow = (x: number, y: number, r: number, col: string, a: number) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, col); gr.addColorStop(1, col.replace(/[\d.]+\)$/, '0)')); g.globalAlpha = a; g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); g.globalAlpha = 1; };
  /** 둥글게 부푼 천 (베개 · 방석): 가운데 · 반지름 · 높이 */
  const puff = (x: number, y: number, z: number, rx: number, ry: number, h: number, col: string) => { const [a, b] = P(x, y, z); oval(a, b + 1, rx + 1, ry + 1, '#000000', 0.18); oval(a, b - h * 0.35, rx, ry + h * 0.35, mix(col, '#000000', 0.22)); oval(a, b - h * 0.75, rx - 0.5, ry, col); oval(a - rx * 0.25, b - h * 0.95, rx * 0.55, ry * 0.5, mix(col, '#ffffff', 0.4), 0.75); };
  switch (kind) {
    case 's3bed': { // 침대: 머리판 · 틀 · 두툼한 매트 · 베개 · 발치로 걷어 둔 이불
      const [q, qd, sh, hb, fr] = BED[v] ?? BED[0], heaven = v === 6, cheap = v === 1, dorm = v >= 2 && v <= 5;
      box(i + 0.02, j + 0.0, i1 - 0.02, j + 0.14, 0, dorm ? 24 : cheap ? 26 : 38, mix(hb, '#ffffff', 0.15), hb, mix(hb, '#000000', 0.3));
      if (dorm || cheap) for (let k = 1; k < 7; k++) onF(i + k * ((i1 - i) / 7) - 0.03, i + k * ((i1 - i) / 7) + 0.03, 14, dorm ? 21 : 23, mix(hb, '#000000', 0.45), 1, j + 0.15);
      else for (let k = 0; k < 4; k++) for (let r = 0; r < 2; r++) { const x0 = i + 0.12 + k * ((i1 - i - 0.24) / 4); onF(x0 + 0.03, x0 + (i1 - i - 0.24) / 4 - 0.03, 17 + r * 10, 25 + r * 10, mix(hb, heaven ? '#ffffff' : '#c89a6a', 0.24), 1, j + 0.15); const [a, b] = P(x0 + (i1 - i - 0.24) / 8, j + 0.16, 21 + r * 10); oval(a, b, 1, 1, heaven ? '#fff6d8' : '#2a1a10'); }
      if (dorm || cheap) for (const [x, y] of [[i + 0.08, j1 - 0.08], [i1 - 0.08, j1 - 0.08], [i1 - 0.08, j + 0.2]] as const) line(P(x, y, 0), P(x, y, 7), mix(fr, '#000000', 0.2), 3);
      box(i + 0.04, j + 0.12, i1 - 0.04, j1 - 0.04, dorm || cheap ? 5 : 2, 8, fr, mix(fr, '#000000', 0.15), mix(fr, '#000000', 0.35));
      box(i + 0.07, j + 0.14, i1 - 0.07, j1 - 0.07, 8, LIFT, '#f4f0e6', '#ded8c8', '#c8c0ae');
      for (let y = j + 0.5; y < j1 - 0.9; y += 0.32) line(P(i + 0.12, y, LIFT + 0.2), P(i1 - 0.12, y + 0.05, LIFT + 0.2), 'rgba(160,150,130,0.28)', 1); // 시트 주름
      if (cheap) { const [a, b] = P(i + 1.35, j + 1.5, LIFT + 0.2); oval(a, b, 7, 3.5, '#b8a878', 0.4); }
      // 걷어 둔 이불 (발치): 두툼한 접힘 · 옆으로 늘어진 자락
      const y0 = j1 - 1.02; box(i + 0.02, y0, i1 - 0.02, j1 - 0.02, 5, LIFT + 5, mix(q, '#ffffff', 0.1), q, qd);
      onF(i + 0.02, i1 - 0.02, 3, 6, mix(qd, '#000000', 0.15), 1, j1 - 0.01); poly([P(i + 0.02, y0, LIFT + 5.2), P(i1 - 0.02, y0, LIFT + 5.2), P(i1 - 0.02, y0 + 0.26, LIFT + 5.2), P(i + 0.02, y0 + 0.26, LIFT + 5.2)], sh); onS(y0, y0 + 0.26, LIFT - 1, LIFT + 5, mix(sh, '#000000', 0.18), 1, i1 - 0.01);
      for (let k = 0; k < 5; k++) { const x = i + 0.2 + k * 0.4; line(P(x, y0 + 0.32, LIFT + 5.3), P(x + 0.06, j1 - 0.08, LIFT + 5.3), mix(q, '#000000', 0.18), 1); line(P(x, j1, LIFT + 4), P(x + 0.03, j1, 7), mix(qd, '#000000', 0.12), 1); }
      if (heaven) for (let k = 0; k < 7; k++) { const [a, b] = P(i + 0.2 + k * 0.27, j1, 6); oval(a, b + 1, 4, 3, '#ffffff', 0.9); }
      // 베개
      if (dorm || cheap) puff(i + (i1 - i) / 2, j + 0.52, LIFT, 21, 9, 7, cheap ? '#e6e0cc' : '#f6f4ec');
      else { puff(i + 0.55, j + 0.5, LIFT, 16, 8, 8, '#fbf9f2'); puff(i + 1.45, j + 0.5, LIFT, 16, 8, 8, '#fbf9f2'); }
      return true;
    }
    case 's3stand': { // 협탁: 갓등(켜짐) · 전화기 · 물컵
      const m = v === 3 ? '#e8e0cc' : v === 2 ? '#7a6a58' : '#6a4a2e'; box(i + 0.12, j + 0.12, i1 - 0.12, j1 - 0.16, 0, 17, mix(m, '#ffffff', 0.18), m, mix(m, '#000000', 0.3)); onF(i + 0.2, i1 - 0.2, 9, 15, mix(m, '#000000', 0.18), 1, j1 - 0.15); { const [a, b] = P(i + 0.5, j1 - 0.14, 12); oval(a, b, 1.4, 1.4, '#e0c070'); }
      const [a, b] = P(i + 0.5, j + 0.42, 17); glow(a, b - 20, 40, v === 2 ? 'rgba(255,214,150,0.8)' : 'rgba(255,206,130,0.95)', night ? 0.55 : 0.35); oval(a, b, 5, 2.4, '#c8a86a'); g.fillStyle = '#c8a86a'; g.fillRect(a - 1, b - 12, 2, 12); g.fillStyle = '#ffe9b8'; g.beginPath(); g.moveTo(a - 5, b - 25); g.lineTo(a + 5, b - 25); g.lineTo(a + 9, b - 11); g.lineTo(a - 9, b - 11); g.closePath(); g.fill(); g.fillStyle = 'rgba(216,150,70,0.4)'; g.beginPath(); g.moveTo(a + 1, b - 25); g.lineTo(a + 5, b - 25); g.lineTo(a + 9, b - 11); g.lineTo(a + 2, b - 11); g.closePath(); g.fill();
      if (v === 1) { const [p, q] = P(i + 0.72, j + 0.62, 17); g.fillStyle = '#2a2622'; g.fillRect(p - 6, q - 4, 11, 4); g.fillRect(p - 7, q - 6, 13, 2.4); } else if (v === 0) { const [p, q] = P(i + 0.7, j + 0.66, 17); g.fillStyle = 'rgba(200,226,236,0.8)'; g.fillRect(p - 2, q - 6, 4, 6); }
      return true;
    }
    case 's3rug': { // 융단: 테두리 두 줄 · 마름모 (v 2 = 천막의 겹융단)
      const pal: [string, string, string] = v === 2 ? ['#5e1626', '#c89a3a', '#2e3a5a'] : v === 1 ? ['#e4dcf0', '#c9a23e', '#ffffff'] : ['#6e4238', '#c8a878', '#3e4a54'];
      if (v === 2) { top(i - 0.35, j + 0.35, i1 - 0.7, j1 + 0.15, 0.2, '#2a3a4a'); for (let k = 0; k < 9; k++) top(i - 0.25 + k * 0.5, j + 0.45, i - 0.05 + k * 0.5, j1 + 0.05, 0.3, k % 2 ? '#c8783a' : '#8a2a3a', 0.7); }
      top(i + 0.06, j + 0.08, i1 - 0.06, j1 - 0.08, 0.5, pal[0]); top(i + 0.16, j + 0.18, i1 - 0.16, j1 - 0.18, 0.6, pal[1]); top(i + 0.24, j + 0.26, i1 - 0.24, j1 - 0.26, 0.7, pal[0]);
      const n = Math.floor((i1 - i) / 0.8), my = (j + j1) / 2; for (let k = 0; k < n; k++) { const x = i + 0.55 + k * ((i1 - i - 1.1) / Math.max(1, n - 1)); poly([P(x, my - 0.5, 0.8), P(x + 0.3, my, 0.8), P(x, my + 0.5, 0.8), P(x - 0.3, my, 0.8)], pal[2]); poly([P(x, my - 0.24, 0.9), P(x + 0.14, my, 0.9), P(x, my + 0.24, 0.9), P(x - 0.14, my, 0.9)], pal[1]); }
      for (let y = j + 0.14; y < j1 - 0.1; y += 0.14) for (const x of [i, i1 - 0.06]) line(P(x, y, 0.5), P(x + 0.06, y, 0.5), mix(pal[1], '#ffffff', 0.2), 1);
      return true;
    }
    case 's3robe': { // 옷장: 문 둘 · 한쪽이 조금 열려 옷걸이가 보인다
      const m = v ? '#efe8d8' : '#6a4a2e'; box(i + 0.06, j + 0.04, i1 - 0.08, j1 - 0.04, 0, 64, mix(m, '#ffffff', 0.15), mix(m, '#000000', 0.12), m); const x = i1 - 0.07, my = (j + j1) / 2;
      onS(j + 0.1, my - 0.03, 3, 61, mix(m, '#000000', 0.1), 1, x); onS(my + 0.03, j1 - 0.1, 3, 61, v ? '#cfc4ac' : '#24180e', 1, x); for (let k = 0; k < 4; k++) { const y = my + 0.14 + k * 0.17; onS(y, y + 0.13, 22, 54, ['#8a3a3a', '#d8d0c0', '#3a4a5a', '#7a8a6a'][k], 0.95, x + 0.01); } onS(my + 0.03, my + 0.1, 3, 61, mix(m, '#ffffff', 0.12), 1, x + 0.02);
      onS(j + 0.2, my - 0.14, 8, 28, mix(m, '#000000', 0.2), 1, x + 0.01); onS(j + 0.2, my - 0.14, 33, 57, mix(m, '#000000', 0.2), 1, x + 0.01); { const [a, b] = P(x + 0.02, my - 0.1, 31); oval(a, b, 1.3, 2.6, '#e0c070'); }
      return true;
    }
    case 's3tv': { // 화면 (v 1 = 작은 브라운관)
      if (v) { box(i + 0.1, j + 0.1, i1 - 0.1, j1 - 0.1, 0, 12, '#7a6a58', '#6a5a4a', '#564838'); box(i + 0.14, j + 0.14, i1 - 0.2, j1 - 0.14, 12, 28, '#4a4a4e', '#3a3a3e', '#2e2e32'); onS(j + 0.2, j1 - 0.28, 14, 26, '#6a9ab0', 1, i1 - 0.19); onS(j + 0.24, j + 0.5, 19, 25, '#d8ecf0', 0.55, i1 - 0.18); return true; }
      box(i + 0.08, j + 0.1, i1 - 0.2, j1 - 0.1, 0, 13, '#7a5836', '#5a3e26', '#4a3220'); for (let k = 0; k < 3; k++) onS(j + 0.16 + k * 0.9, j + 1.0 + k * 0.9, 2, 11, '#5e4229', 1, i1 - 0.19); line(P(i + 0.5, j + 1.5, 13), P(i + 0.5, j + 1.5, 17), '#1a1a1c', 4); box(i + 0.42, j + 0.3, i + 0.56, j1 - 0.3, 16, 44, '#2a2a2e', '#1e1e22', '#141418'); onS(j + 0.38, j1 - 0.38, 18, 42, night ? '#1e2c44' : '#2a4a5a', 1, i + 0.57); onS(j + 0.38, j1 - 0.38, 18, 26, night ? '#3a5a4a' : '#5a8a6a', 0.9, i + 0.575); onS(j + 0.6, j + 1.2, 25, 36, '#e8d8b0', 0.35, i + 0.58); onS(j + 1.5, j + 2.3, 22, 24, '#f2f2ea', 0.5, i + 0.58);
      return true;
    }
    case 's3desk': { // 책상: 거울 · 쟁반의 차 도구 · 안내책
      const m = v ? '#efe8d8' : '#7a5634'; box(i + 0.06, j + 0.1, i1 - 0.06, j1 - 0.12, 15, 19, mix(m, '#ffffff', 0.2), m, mix(m, '#000000', 0.3)); for (const x of [i + 0.12, i1 - 0.12]) { line(P(x, j1 - 0.16, 15), P(x, j1 - 0.16, 0), mix(m, '#000000', 0.3), 2.6); line(P(x, j + 0.2, 15), P(x, j + 0.2, 0), mix(m, '#000000', 0.4), 2.2); } onF(i + 0.9, i1 - 0.14, 9, 15, mix(m, '#000000', 0.15), 1, j1 - 0.11);
      const [a, b] = P(i + 0.55, j + 0.55, 19); oval(a, b, 10, 5, '#3a2a1c'); oval(a, b - 0.8, 9, 4.4, '#5a4632'); g.fillStyle = '#e8e4da'; g.beginPath(); g.ellipse(a - 2, b - 5, 4.6, 4, 0, 0, 7); g.fill(); g.fillRect(a - 3, b - 10, 2.4, 2.4); g.fillStyle = '#f6f4ec'; g.fillRect(a + 3, b - 4, 3.6, 3); g.fillRect(a + 4.4, b - 1, 3.6, 3);
      { const [p, q] = P(i + 1.4, j + 0.5, 19); g.save(); g.translate(p, q); g.transform(1, 0.5, -1, 0.5, 0, 0); g.fillStyle = '#2a4a5a'; g.fillRect(-6, -5, 12, 9); g.fillStyle = '#e8dcc0'; g.fillRect(-4, -3, 8, 2); g.restore(); }
      return true;
    }
    case 's3chair': { // 안락의자 (v 1 = 플라스틱 의자 · 2 = 흰 의자)
      const m = v === 1 ? '#c84a3a' : v === 2 ? '#f0ead8' : '#8a5a3a'; if (v === 1) { for (const [x, y] of [[i + 0.24, j1 - 0.24], [i1 - 0.24, j1 - 0.24], [i1 - 0.24, j + 0.24]] as const) line(P(x, y, 0), P(x, y, 9), mix(m, '#000000', 0.3), 2); box(i + 0.2, j + 0.2, i1 - 0.2, j1 - 0.2, 9, 11, mix(m, '#ffffff', 0.15), m, mix(m, '#000000', 0.2)); box(i + 0.2, j + 0.2, i + 0.3, j1 - 0.2, 11, 24, mix(m, '#ffffff', 0.15), mix(m, '#000000', 0.1), m); return true; }
      box(i + 0.08, j + 0.1, i1 - 0.08, j1 - 0.1, 2, 10, mix(m, '#ffffff', 0.16), m, mix(m, '#000000', 0.24)); box(i + 0.08, j + 0.1, i + 0.3, j1 - 0.1, 10, 25, mix(m, '#ffffff', 0.18), mix(m, '#000000', 0.12), mix(m, '#ffffff', 0.05)); box(i + 0.3, j + 0.1, i1 - 0.08, j + 0.28, 10, 16, mix(m, '#ffffff', 0.18), m, mix(m, '#000000', 0.2)); box(i + 0.3, j1 - 0.28, i1 - 0.08, j1 - 0.1, 10, 16, mix(m, '#ffffff', 0.18), m, mix(m, '#000000', 0.2)); puff(i + 0.6, j + 0.5, 10, 10, 5, 5, v === 2 ? '#c8b0e0' : '#d8b070');
      return true;
    }
    case 's3bag': { // 짐받이 위의 여행 가방
      const two = j1 - j > 1; for (const [x, y] of [[i + 0.15, j1 - 0.15], [i1 - 0.15, j1 - 0.15], [i1 - 0.15, j + 0.2]] as const) line(P(x, y, 0), P(x, y, 7), '#4a3a2a', 2); const m = v ? '#3a6a5a' : '#8a5a34'; box(i + 0.12, j + 0.16, i1 - 0.12, j1 - (two ? 0.4 : 0.16), 7, 17, mix(m, '#ffffff', 0.2), m, mix(m, '#000000', 0.25)); for (const q of [0.3, 0.62]) onS(j + 0.16 + (j1 - j - 0.5) * q, j + 0.24 + (j1 - j - 0.5) * q, 7, 17, mix(m, '#000000', 0.5), 1, i1 - 0.11); { const [a, b] = P(i + 0.45, j + 0.5, 17); g.strokeStyle = '#2a1a10'; g.lineWidth = 2; g.beginPath(); g.ellipse(a, b - 1, 5, 3, 0, Math.PI, 0); g.stroke(); onF(i + 0.25, i + 0.55, 10, 14, '#e8dcc0', 0.9, j1 - (two ? 0.39 : 0.15)); }
      return true;
    }
    case 's3plant': { const [a, b] = P(i + 0.5, j + 0.5, 0), m = v ? '#efe8d8' : '#a86a4a'; oval(a, b, 10, 5, '#000000', 0.25); g.fillStyle = m; g.beginPath(); g.moveTo(a - 9, b - 13); g.lineTo(a + 9, b - 13); g.lineTo(a + 6, b); g.lineTo(a - 6, b); g.closePath(); g.fill(); oval(a, b - 13, 9, 3.6, mix(m, '#000000', 0.3)); for (let k = 0; k < 13; k++) { const t = (k / 12 - 0.5) * 2.5, L = 15 + rr() * 9; g.strokeStyle = ['#3a6a3a', '#4e8a48', '#2e5630'][k % 3]; g.lineWidth = 2.6; g.beginPath(); g.moveTo(a, b - 13); g.quadraticCurveTo(a + Math.sin(t) * L * 0.5, b - 16 - Math.cos(t) * L, a + Math.sin(t) * L, b - 13 - Math.cos(t) * L * 0.75); g.stroke(); } if (v) for (let k = 0; k < 5; k++) oval(a - 8 + k * 4, b - 26 - rr() * 7, 2, 2, '#ffffff'); return true; }
    case 's3fan': { const [a, b] = P(i + 0.5, j + 0.5, 0); oval(a, b, 9, 4.5, '#3a3e42'); oval(a, b - 2, 9, 4.5, '#5a6066'); g.fillStyle = '#8a9096'; g.fillRect(a - 1, b - 36, 2, 34); oval(a, b - 44, 12, 13, '#2e3236'); oval(a, b - 44, 10.6, 11.6, '#cfe0e4', 0.4); for (let k = 0; k < 3; k++) { g.save(); g.translate(a, b - 44); g.rotate((k * Math.PI * 2) / 3 + 0.4); oval(0, -5, 3.2, 5.4, '#4a8a9a', 0.9); g.restore(); } for (let k = 0; k < 8; k++) line([a, b - 44], [a + Math.cos((k * Math.PI) / 4) * 11, b - 44 + Math.sin((k * Math.PI) / 4) * 12], '#aab4ba', 0.7); oval(a, b - 44, 2.4, 2.4, '#e8ecee'); return true; }
    case 's3basin': { box(i + 0.16, j + 0.2, i1 - 0.1, j1 - 0.16, 11, 18, '#f0eee6', '#d8d4c8', '#c4c0b2'); const [a, b] = P(i + 0.52, j + 0.52, 18); oval(a, b, 11, 5.4, '#b8c4c4'); oval(a, b + 0.6, 9, 4.2, '#dfe8e8'); line(P(i + 0.52, j + 0.52, 11), P(i + 0.52, j + 0.52, 0), '#9aa0a0', 3); line([a - 2, b - 5], [a - 2, b - 12], '#9aa4aa', 2); line([a - 2, b - 12], [a + 4, b - 9], '#9aa4aa', 2); return true; }
    case 's3curt': { // 침대 사이의 가림막 (천장 봉에서 늘어진 천 — 반쯤 걷혀 있다)
      const col = ['#6a8a9a', '#9a7a6a', '#7a8a6a'][v % 3], x = i + 0.5; line(P(x, j + 0.05, 56), P(x, j1, 56), '#8a9096', 1.6); for (let k = 0; k < 13; k++) { const y = j + 0.05 + k * 0.115, w = Math.sin(k * 1.9) * 0.05; poly([P(x + w, y, 4), P(x - w, y + 0.115, 4), P(x, y + 0.115, 55), P(x, y, 55)], mix(col, k % 2 ? '#000000' : '#ffffff', k % 2 ? 0.18 : 0.12)); } line(P(x, j1 - 0.05, 56), P(x, j1 - 0.05, 0), '#8a9096', 1.6); return true;
    }
    case 's3lock': { box(i + 0.05, j + 0.05, i1 - 0.12, j1 - 0.05, 0, 52, '#7a8e9a', '#5e707c', '#6a7e8a'); const x = i1 - 0.11; for (let k = 0; k < 3; k++) for (let r = 0; r < 2; r++) { const y = j + 0.1 + k * 0.6; onS(y, y + 0.54, 3 + r * 25, 26 + r * 25, k === 1 && r ? '#8aa0ac' : '#627682', 1, x); for (let q = 0; q < 3; q++) onS(y + 0.14, y + 0.4, 19 + r * 25 + q * 2, 20 + r * 25 + q * 2, '#3e4c56', 1, x + 0.01); const [a, b] = P(x + 0.02, y + 0.46, 13 + r * 25); oval(a, b, 1.2, 1.6, '#e0c070'); } return true; }
    case 's3bench': { box(i + 0.08, j + 0.2, i1 - 0.08, j1 - 0.2, 11, 15, '#b08a5a', '#8a6a42', '#6e5434'); for (const x of [i + 0.2, i1 - 0.2]) line(P(x, j1 - 0.24, 11), P(x, j1 - 0.24, 0), '#5a4228', 3); const [a, b] = P(i + 0.8, j + 0.5, 15); g.save(); g.translate(a, b); g.transform(1, 0.5, -1, 0.5, 0, 0); g.fillStyle = '#e8e4da'; g.fillRect(-7, -5, 13, 9); g.fillStyle = '#5a8aa8'; g.fillRect(-7, -5, 13, 3); g.restore(); { const [p, q] = P(i + 2.1, j + 0.5, 15); g.fillStyle = '#c8543a'; g.fillRect(p - 2.4, q - 6, 5, 6); oval(p, q - 6, 2.5, 1.2, '#4a2418'); } return true; }
    case 's3harp': { box(i + 0.1, j + 0.2, i1 - 0.1, j1 - 0.2, 0, 5, '#f4efe2', '#d8cfbe', '#c4baa6'); const [a, b] = P(i + 0.5, j + 1.9, 5), [p, q] = P(i + 0.5, j + 0.6, 5); g.strokeStyle = '#d8b04a'; g.lineWidth = 3.4; g.beginPath(); g.moveTo(a, b); g.lineTo(a - 2, b - 44); g.quadraticCurveTo(a + 12, b - 58, p + 2, q - 40); g.lineTo(a, b); g.stroke(); g.strokeStyle = 'rgba(255,248,220,0.9)'; g.lineWidth = 0.8; for (let k = 1; k < 9; k++) { const t = k / 9; g.beginPath(); g.moveTo(a + (p - a) * t, b + (q - 38 - b) * t); g.lineTo(a - 2 + (p + 4 - a) * t, b - 46 - Math.sin(t * 3) * 6 + (q - 38 - b + 46) * t * 0.6); g.stroke(); } return true; }
    // ── 천막 안 ──
    case 's3nest': { // 자리: 낮은 단 · 겹친 누비 요 · 비단 이불 · 방석 더미
      const pal = S?.pal ?? ['#6a1a3a', '#480f26', '#d8406a']; box(i + 0.02, j + 0.02, i1 - 0.02, j1 - 0.02, 0, 4, '#5a3a22', '#46301c', '#382414'); box(i + 0.1, j + 0.1, i1 - 0.1, j1 - 0.1, 4, 9, '#efe0d0', '#cdb8a4', '#b8a08c');
      for (let x = i + 0.4; x < i1 - 0.2; x += 0.42) for (let y = j + 0.4; y < j1 - 0.2; y += 0.42) { const [a, b] = P(x, y, 9.2); oval(a, b, 1.3, 0.9, '#c8a890', 0.8); line(P(x, y, 9.2), P(x + 0.42, y + 0.42, 9.2), 'rgba(190,150,130,0.35)', 0.8); }
      poly([P(i + 0.05, j + 1.95, 10.5), P(i1 - 0.05, j + 1.75, 10.5), P(i1 - 0.05, j1 - 0.05, 10.5), P(i + 0.05, j1 - 0.05, 10.5)], pal[2]); onF(i + 0.05, i1 - 0.05, 2, 10.5, mix(pal[2], '#000000', 0.28), 1, j1 - 0.04); onS(j + 1.75, j1 - 0.05, 2, 10.5, mix(pal[2], '#000000', 0.42), 1, i1 - 0.04);
      for (let k = 0; k < 8; k++) { const x = i + 0.25 + k * 0.36; line(P(x, j + 2.0, 10.7), P(x + 0.12, j1 - 0.1, 10.7), mix(pal[2], k % 2 ? '#ffffff' : '#000000', 0.22), 1.3); line(P(x, j1 - 0.03, 10), P(x + 0.04, j1 - 0.03, 2.5), mix(pal[2], '#000000', 0.45), 1); } for (let k = 0; k < 15; k++) { const [a, b] = P(i + 0.12 + k * 0.2, j1 - 0.03, 2); oval(a, b, 1.2, 1.8, '#e8b84a'); }
      for (const [x, y, rx, col] of [[i + 0.5, j + 0.4, 15, pal[2]], [i + 1.35, j + 0.32, 17, '#e8c26a'], [i + 2.3, j + 0.42, 15, '#5a3a7a'], [i + 0.95, j + 0.66, 14, '#f2e6dc'], [i + 1.85, j + 0.7, 14, pal[0]]] as const) { puff(x, y, 9, rx, 7.5, 9, col); const [a, b] = P(x, y, 9); oval(a, b - 7, 1.3, 1, '#f8d86a'); }
      return true;
    }
    case 's3cens': { const [a, b] = P(i + 0.5, j + 0.5, 0); glow(a, b - 14, 26, 'rgba(255,130,80,0.9)', 0.5); for (const d of [-6, 6, 0]) line([a + d * 0.5, b - 10], [a + d, b + (d ? 0 : 2)], '#8a6a2a', 2); oval(a, b - 11, 9, 5, '#a87a2a'); oval(a, b - 13, 9, 4.4, '#e0b44a'); oval(a, b - 13, 6.4, 2.8, '#3a1410'); for (let k = 0; k < 5; k++) oval(a - 4 + k * 2, b - 13 + (k % 2), 1.4, 1, k % 2 ? '#ff8a3a' : '#ffd07a'); g.strokeStyle = 'rgba(232,214,226,0.5)'; g.lineWidth = 2.4; for (const q of [-1, 1]) { g.beginPath(); g.moveTo(a + q, b - 15); g.bezierCurveTo(a + q * 8, b - 24, a - q * 8, b - 32, a + q * 4, b - 42); g.stroke(); } return true; }
    case 's3tray': { const [a, b] = P(i + 0.5, j + 0.5, 0); for (const d of [-9, 9]) line([a + d, b - 8], [a + d * 0.8, b + 1], '#3a2414', 2.4); oval(a, b - 9, 16, 8, '#4a2e18'); oval(a, b - 10.5, 16, 8, '#8a5a30'); oval(a, b - 11, 12.5, 6, '#c89a3a'); oval(a, b - 11.3, 11.4, 5.4, '#a87a2a'); g.fillStyle = '#5a1030'; g.beginPath(); g.ellipse(a - 4, b - 17, 4, 5, 0, 0, 7); g.fill(); g.fillStyle = '#c86a8a'; g.fillRect(a - 5, b - 27, 2, 7); oval(a - 5, b - 19, 1.2, 2.2, '#e0a0b8', 0.7); for (const [x, y, col] of [[4, -13, '#a8283a'], [8, -12, '#c8a03a'], [6, -16, '#8a2a5a']] as const) { oval(a + x, b + y, 3, 3, col); oval(a + x - 1, b + y - 1, 1, 1, '#ffffff', 0.5); } return true; }
    case 's3trunk': { box(i + 0.1, j + 0.08, i1 - 0.1, j1 - 0.1, 0, 13, '#7a4a2a', '#5a3420', '#6a3e24'); box(i + 0.06, j + 0.04, i1 - 0.06, j1 - 0.06, 13, 19, '#8a5632', '#6a3e24', '#7a4a2a'); for (const q of [0.25, 1, 1.72]) { onS(j + q, j + q + 0.09, 0, 19, '#c8963a', 1, i1 - 0.05); } onS(j + 0.92, j + 1.17, 9, 15, '#e0b44a', 1, i1 - 0.04); { const [a, b] = P(i1 - 0.03, j + 1.05, 12); oval(a, b, 1, 1.4, '#2a1408'); } poly([P(i + 0.3, j + 0.3, 19.5), P(i1 - 0.04, j + 0.5, 19.5), P(i1 - 0.04, j + 1.0, 19.5), P(i + 0.4, j + 0.9, 19.5)], '#c83a5e'); onS(j + 0.5, j + 1.0, 8, 19, '#a82a4a', 1, i1 - 0.03); return true; }
    case 's3cush': puff(i + 0.5, j + 0.5, 0, 17, 9, 9, v ? '#5a3a7a' : '#c8963a'); { const [a, b] = P(i + 0.5, j + 0.5, 0); oval(a, b - 7, 1.5, 1.2, '#f8d86a'); for (const q of [-16, 16]) { oval(a + q, b - 2, 1.6, 1.6, '#f8d86a'); line([a + q, b - 1], [a + q, b + 4], '#e8b84a', 1.4); } } return true;
  }
  return false;
}

function drawWalls(c: CiWallCtx) {
  const S = stayOf(c.info); if (!S) return;
  if (c.info.kind === TENT_KIND) { drawTent(c, S); return; }
  const { g, P, poly, W: w, H: h, WALL, night } = c, tier = S.tier ?? 1;
  let sd = 334 + S.seed * 13; const rr = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  const onR = (x0: number, x2: number, z0: number, z1: number, col: string, a = 1) => poly([P(x0, 1, z0), P(x2, 1, z0), P(x2, 1, z1), P(x0, 1, z1)], col, a);
  const onL = (y0: number, y2: number, z0: number, z1: number, col: string, a = 1) => poly([P(1, y0, z0), P(1, y2, z0), P(1, y2, z1), P(1, y0, z1)], col, a);
  if (tier === 1) for (let x = 1; x < w - 1; x += 0.5) onR(x, x + 0.25, 8, WALL - 7, '#cdbfa6', 0.55); // 세로줄 벽지
  if (tier === 2) for (let k = 0; k < 7; k++) { const x = 1.1 + rr() * (w - 3); onR(x, x + 0.5 + rr() * 0.6, WALL - 7 - 10 - rr() * 22, WALL - 7, '#7a8474', 0.25); } // 물 샌 자국
  if (tier === 3) { onR(1, w - 1, 8, 34, '#7a94a4'); onL(1, h - 1, 8, 34, '#68808e'); } // 허리 높이까지 칠한 벽
  if (tier === 4) for (let x = 1.3; x < w - 1.6; x += 1.7) { onR(x, x + 1.3, 16, WALL - 14, '#e2dac6'); onR(x + 0.08, x + 1.22, 19, WALL - 17, '#f6f2e8'); }
  /** 창: 커튼 둘 사이로 도시 (천국은 구름) */
  const win = (x0: number, x2: number, z0: number, z1: number, cur: string) => {
    onR(x0 - 0.1, x2 + 0.1, z0 - 3, z1 + 3, mix(c.info.trim, '#000000', 0.1)); const N = 8;
    const sky = tier === 4 ? ['#a8d0f0', '#fdf6e4'] : night ? ['#0e1630', '#3a3a5e'] : ['#8ab8d8', '#e8e2cc'];
    for (let k = 0; k < N; k++) onR(x0, x2, z1 - ((k + 1) * (z1 - z0)) / N, z1 - (k * (z1 - z0)) / N + 0.4, mix(sky[0], sky[1], k / (N - 1)));
    if (tier === 4) for (let k = 0; k < 5; k++) { const [a, b] = P(x0 + 0.3 + rr() * (x2 - x0 - 0.6), 1.0, z0 + 6 + rr() * 16); g.fillStyle = 'rgba(255,255,255,0.9)'; for (const [dx, dy, r] of [[0, 0, 7], [-7, 3, 5], [7, 3, 5]]) { g.beginPath(); g.ellipse(a + dx, b + dy, r, r * 0.6, 0.4, 0, 7); g.fill(); } }
    else { let x = x0; while (x < x2 - 0.12) { const bw = Math.min(x2 - x, 0.22 + rr() * 0.3), hh = 8 + rr() * (z1 - z0) * 0.55; onR(x, x + bw, z0, z0 + hh, night ? mix('#141a30', '#2a2e4a', rr()) : mix('#8a98a4', '#b8bcb8', rr())); for (let z = z0 + 3; z < z0 + hh - 2; z += 4) for (let q = x + 0.05; q < x + bw - 0.05; q += 0.1) if (rr() < (night ? 0.45 : 0.25)) onR(q, q + 0.05, z, z + 2, night ? ['#ffd88a', '#ffefc0', '#8ac0e8'][Math.floor(rr() * 3)] : '#6a7a88', 0.9); x += bw; } }
    onR((x0 + x2) / 2 - 0.03, (x0 + x2) / 2 + 0.03, z0, z1, mix(c.info.trim, '#000000', 0.1));
    for (const [a, b, s] of [[x0 - 0.35, x0 + 0.35, 1], [x2 - 0.35, x2 + 0.35, -1]] as const) for (let k = 0; k < 7; k++) { const q = a + (k * (b - a)) / 7; onR(q, q + (b - a) / 7, 10, z1 + 5, mix(cur, k % 2 ? '#000000' : '#ffffff', k % 2 ? 0.16 : 0.1 + (s > 0 ? 0.04 : 0))); }
    onR(x0 - 0.45, x2 + 0.45, z1 + 4, z1 + 7, mix(cur, '#000000', 0.35));
  };
  const frame = (x: number, z: number, wd: number, hh: number, a: string, b: string, L = false) => { const f = L ? onL : onR; f(x, x + wd, z, z + hh, '#3a2a1c'); f(x + 0.05, x + wd - 0.05, z + 2.5, z + hh - 2.5, a); f(x + 0.05, x + wd - 0.05, z + 2.5, z + hh * 0.45, b); };
  if (tier === 1) { win(2.3, 5.2, 34, 82, '#7a4a42'); frame(7.55, 56, 0.9, 24, '#a8b8b0', '#5a7a6a'); frame(3.2, 50, 0.7, 26, '#d8c8a0', '#a86a4a', true); onR(9.35, 9.6, 34, 42, '#e8e2d4'); }
  else if (tier === 2) { win(2.1, 3.3, 42, 74, '#8a7a5a'); frame(4.6, 52, 0.8, 18, '#c8c0a0', '#6a8a9a'); onL(2.2, 2.9, 50, 68, '#e8e0cc'); onL(2.2, 2.9, 62, 68, '#a83a2a'); { const [a, b] = P(3.4, 3.2, WALL - 4); g.strokeStyle = '#2a2622'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(a, b - 24); g.lineTo(a, b); g.stroke(); g.fillStyle = '#ffe9b0'; g.beginPath(); g.arc(a, b + 4, 4, 0, 7); g.fill(); } }
  else if (tier === 3) { for (const [x, col] of [[1.7, '#c85a4a'], [4.7, '#e0b03a'], [7.7, '#4a8a6a'], [10.7, '#4a6aa8']] as const) { onR(x, x + 0.6, 48, 62, '#f2eee0'); onR(x, x + 0.6, 57, 62, col); const [a, b] = P(x + 0.3, 1, 70); g.fillStyle = '#ffe9b0'; g.beginPath(); g.ellipse(a, b, 4, 3, 0, 0, 7); g.fill(); } onL(2.2, 3.6, 46, 74, '#3a4a42'); for (let k = 0; k < 9; k++) { const y = 2.3 + rr() * 1.05; onL(y, y + 0.24, 49 + rr() * 16, 55 + rr() * 16, ['#f2eab0', '#f0c0b0', '#c0e0d0', '#ffffff'][k % 4]); } }
  else { win(2.3, 5.2, 30, 84, '#e6def2'); { const [a, b] = P(8, 1, 66); g.strokeStyle = '#d8b04a'; g.lineWidth = 3; g.beginPath(); g.ellipse(a, b, 13, 15, 0, 0, 7); g.stroke(); g.fillStyle = '#e8f2fa'; g.beginPath(); g.ellipse(a, b, 11.4, 13.4, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,0.8)'; g.beginPath(); g.ellipse(a - 4, b - 4, 3, 7, 0.5, 0, 7); g.fill(); } }
}
/** 천막 안: 벽마다 늘어진 줄무늬 천 · 금빛 술 띠 · 천장으로 모이는 천 · 꿰맨 부적 · 매단 등롱 · 틈으로 보이는 바깥 불빛 */
function drawTent(c: CiWallCtx, S: StayInfo) {
  const { g, P, poly, W: w, H: h, WALL } = c, [f1, f2, f3] = S.pal ?? ['#6a1a3a', '#480f26', '#d8406a'];
  const onR = (x0: number, x2: number, z0: number, z1: number, col: string, a = 1) => poly([P(x0, 1, z0), P(x2, 1, z0), P(x2, 1, z1), P(x0, 1, z1)], col, a);
  const onL = (y0: number, y2: number, z0: number, z1: number, col: string, a = 1) => poly([P(1, y0, z0), P(1, y2, z0), P(1, y2, z1), P(1, y0, z1)], col, a);
  const apex = P(w / 2 + 0.2, h / 2 - 0.6, WALL + 58);
  // 천장으로 모이는 천 (벽 위에서 꼭대기로)
  for (let x = 1; x < w - 1; x += 1) { const a = P(x, 1, WALL - 2), b = P(x + 1, 1, WALL - 2); g.fillStyle = (Math.round(x) % 2 ? mix(f1, '#000000', 0.34) : mix(f3, '#000000', 0.46)); g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo((a[0] + apex[0]) / 2, (a[1] + apex[1]) / 2 + 9, apex[0], apex[1]); g.quadraticCurveTo((b[0] + apex[0]) / 2, (b[1] + apex[1]) / 2 + 9, b[0], b[1]); g.closePath(); g.fill(); }
  for (let y = 1; y < h - 1; y += 1) { const a = P(1, y, WALL - 2), b = P(1, y + 1, WALL - 2); g.fillStyle = (Math.round(y) % 2 ? mix(f1, '#000000', 0.5) : mix(f3, '#000000', 0.6)); g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo((a[0] + apex[0]) / 2, (a[1] + apex[1]) / 2 + 9, apex[0], apex[1]); g.quadraticCurveTo((b[0] + apex[0]) / 2, (b[1] + apex[1]) / 2 + 9, b[0], b[1]); g.closePath(); g.fill(); }
  // 벽의 천: 굵은 줄무늬 · 줄마다 잔주름
  const N = 5; for (let x = 1; x < w - 1; x++) for (let k = 0; k < N; k++) { const q = k / N, s = Math.sin(q * Math.PI * 2 + x); onR(x + q, x + q + 1 / N + 0.01, 0, WALL, mix(x % 2 ? f1 : mix(f3, '#000000', 0.18), s > 0 ? '#ffffff' : '#000000', Math.abs(s) * 0.12)); }
  for (let y = 1; y < h - 1; y++) for (let k = 0; k < N; k++) { const q = k / N, s = Math.sin(q * Math.PI * 2 + y); onL(y + q, y + q + 1 / N + 0.01, 0, WALL, mix(y % 2 ? f2 : mix(f1, '#000000', 0.05), s > 0 ? '#ffffff' : '#000000', Math.abs(s) * 0.12)); }
  for (let z = 0; z < 26; z += 3) { onR(1, w - 1, z, z + 3, '#000000', 0.3 * (1 - z / 26)); onL(1, h - 1, z, z + 3, '#000000', 0.36 * (1 - z / 26)); }
  // 위쪽 늘어진 장식 천(반달) · 금 술
  const swag = (L: boolean) => { const M = (L ? h : w) - 2; for (let k = 0; k < M; k++) { const q = 1 + k, a = L ? P(1, q, WALL - 3) : P(q, 1, WALL - 3), b = L ? P(1, q + 1, WALL - 3) : P(q + 1, 1, WALL - 3), m = L ? P(1, q + 0.5, WALL - 25) : P(q + 0.5, 1, WALL - 25); g.fillStyle = L ? mix(f3, '#000000', 0.3) : f3; g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo(m[0], m[1], b[0], b[1]); g.closePath(); g.fill(); g.strokeStyle = '#e8b84a'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo(m[0], m[1], b[0], b[1]); g.stroke(); g.fillStyle = '#f8d86a'; g.beginPath(); g.arc(b[0], b[1] + 1, 2.2, 0, 7); g.fill(); g.fillRect(b[0] - 0.8, b[1] + 2, 1.6, 8); } };
  swag(true); swag(false);
  onR(1, w - 1, WALL - 4, WALL, '#c8963a'); onL(1, h - 1, WALL - 4, WALL, '#9a7028');
  // 수놓은 무늬: 초승달 · 별 · 박쥐
  const mark = (x: number, z: number, L: boolean, kind: number) => { const [a, b] = L ? P(1, x, z) : P(x, 1, z); g.save(); g.translate(a, b); g.transform(1, L ? -0.5 : 0.5, 0, 1, 0, 0); g.fillStyle = '#e8b84a'; if (kind === 0) { g.beginPath(); g.arc(0, 0, 6, 0.6, 5.7); g.arc(2.6, -0.6, 4.6, 5.4, 0.9, true); g.closePath(); g.fill(); } else if (kind === 1) for (let k = 0; k < 4; k++) { g.rotate(Math.PI / 4); g.fillRect(-0.7, -5, 1.4, 10); } else { g.beginPath(); g.moveTo(0, 2); g.quadraticCurveTo(-5, -5, -10, -1); g.quadraticCurveTo(-6, 0, -5, 4); g.quadraticCurveTo(-2, 1, 0, 4); g.quadraticCurveTo(2, 1, 5, 4); g.quadraticCurveTo(6, 0, 10, -1); g.quadraticCurveTo(5, -5, 0, 2); g.fill(); } g.restore(); };
  mark(2.5, 52, false, 0); mark(4.5, 60, false, 2); mark(6.5, 52, false, 1); mark(2.5, 50, true, 1); mark(4.5, 56, true, 0); mark(5.9, 48, true, 2);
  // 왼쪽 벽의 틈: 바깥의 붉은 불빛
  { const y = 5.15; poly([P(1, y, 6), P(1, y + 0.12, 6), P(1, y + 0.05, 62)], '#ff8a4a', 0.85); poly([P(1, y - 0.16, 4), P(1, y, 4), P(1, y + 0.05, 64), P(1, y - 0.05, 64)], mix(f2, '#000000', 0.3)); const [a, b] = P(1.5, y + 0.2, 0); const gr = g.createRadialGradient(a, b, 0, a, b, 46); gr.addColorStop(0, 'rgba(255,130,70,0.35)'); gr.addColorStop(1, 'rgba(255,130,70,0)'); g.fillStyle = gr; g.fillRect(a - 46, b - 30, 92, 60); }
  // 매단 등롱 셋
  for (const [x, y, z, r] of [[2.2, 1.6, 62, 6], [6.7, 1.6, 66, 6], [1.7, 4.2, 58, 5]] as const) { const [a, b] = P(x, y, z); g.strokeStyle = '#3a2414'; g.lineWidth = 1; g.beginPath(); g.moveTo(a, b - 26); g.lineTo(a, b - r); g.stroke(); const gr = g.createRadialGradient(a, b, 0, a, b, 34); gr.addColorStop(0, 'rgba(255,190,120,0.6)'); gr.addColorStop(1, 'rgba(255,150,90,0)'); g.fillStyle = gr; g.fillRect(a - 34, b - 34, 68, 68); g.fillStyle = '#ff9a5a'; g.beginPath(); g.ellipse(a, b, r, r * 1.2, 0, 0, 7); g.fill(); g.fillStyle = '#ffe2a8'; g.beginPath(); g.ellipse(a, b, r * 0.55, r * 0.8, 0, 0, 7); g.fill(); g.fillStyle = '#8a5a24'; g.fillRect(a - 3, b - r * 1.2 - 2, 6, 2.4); g.fillRect(a - 3, b + r * 1.2 - 0.6, 6, 2.4); g.fillRect(a - 0.6, b + r * 1.2 + 1.8, 1.2, 6); }
}
function drawTile(floor: string, i: number, j: number, P: CiWallCtx['P'], poly: CiWallCtx['poly']) {
  if (floor === 's3carpet') { const q = (i + j) % 2; poly([P(i + 0.5, j + 0.2, 0), P(i + 0.8, j + 0.5, 0), P(i + 0.5, j + 0.8, 0), P(i + 0.2, j + 0.5, 0)], q ? '#8a7a6c' : '#7a6a5e', 0.6); }
  else if (floor === 's3wood') for (let k = 0; k < 3; k++) poly([P(i, j + k / 3 + 0.3, 0), P(i + 1, j + k / 3 + 0.3, 0), P(i + 1, j + k / 3 + 0.33, 0), P(i, j + k / 3 + 0.33, 0)], '#5a4228', 0.7);
  else if (floor === 's3vinyl') poly([P(i, j, 0), P(i + 1, j, 0), P(i + 1, j + 0.04, 0), P(i, j + 0.04, 0)], '#6a6456', 0.6);
  else if (floor === 's3marble') poly([P(i + 0.1, j + 0.7, 0), P(i + 0.9, j + 0.2, 0), P(i + 0.92, j + 0.23, 0), P(i + 0.12, j + 0.74, 0)], '#cfc6b4', 0.6);
  else if (floor === 's3tent') for (let k = 0; k < 4; k++) poly([P(i, j + k / 4, 0), P(i + 1, j + k / 4, 0), P(i + 1, j + k / 4 + 0.05, 0), P(i, j + k / 4 + 0.05, 0)], (i + k) % 3 ? '#3a2020' : '#6a3a2a', 0.5);
}
const none = (): CiPlan => ({ W: 9, H: 8, floor: 's3tent', wall: '#6a1a3a', trim: '#480f26', furn: [], mobs: [], exit: { i: 4, j: 6 }, fromBelow: { i: 4, j: 5 } });
const base = { zone: '-', city: 'bkk' as const, floors: 1, boss: '-', poi: 'hotel', plan: none, foes: {}, look: () => ({}) as never, night: () => false, drawFurn, drawWalls, drawTile, X: {} as never,
  extra: { s3bed: 30, s3stand: 34, s3tv: 26, s3desk: 16, s3chair: 10, s3plant: 12, s3fan: 6, s3basin: 14, s3nest: 24, s3cens: 26, s3tray: 20, s3cush: 12, s3harp: 34, s3bag: 8, s3bench: 8 },
  floorsCol: { s3carpet: ['#84746a', '#7c6c60'], s3vinyl: ['#8e8a78', '#868270'], s3wood: ['#9a7a50', '#927248'], s3marble: ['#ece6da', '#e4ddce'], s3tent: ['#4e2a26', '#482622'] } as Record<string, [string, string]> };
export const LODGE_DEF: CiDef = { id: LODGE_KIND, kind: LODGE_KIND, ...base };
export const TENT_DEF: CiDef = { id: TENT_KIND, kind: TENT_KIND, ...base };
