/**
 * 319차 — 마지막 진주의 섬: 두바이에서 65km, 물방울이 옆으로 누운 모양의 진짜 섬 (지어낸 곳 · 이름 없음).
 *   옛 진주 배들이 물을 받으러 들르던 무인도였는데, 지금은 별장이 서 있다. 나무 잔교에 배가 묶이고, 별장 앞 모래 밑이 희미하게 빛난다.
 *   틀은 도시 인스턴스(cityinst.ts)의 것을 빌린다 — 찾는 문 · 층은 없고, 배로만 드나든다 (main.ts isle…, world.ts setupIsle…).
 */
import type { CiDef, CiFoeDef } from './cityinst.ts';
import { finalize, TYPES, type InteriorInfo, type Zone, type Prop } from './zone.ts';
import { TW, TH, iso } from './gfx.ts';
import type { Look } from './character.ts';
import { X319Q } from './i319q.ts';

export const ISLE_ID = 'dxIsle', ISLE_KIND = 'isle319';
const N = 50, C = 25;
/** 배가 닿는 자리 · 선장 · 빛나는 곳 · 경호원이 나오는 문 */
export const ISLE = { land: { i: 40, j: 24 }, cap: { i: 45, j: 24 }, boat: { x: 45.4, y: 25.95, dir: 2 }, glow: { i: 21, j: 28 }, door: { i: 19, j: 24 } } as const;
/** 경호원이 걸어 나와 서는 자리 (빛나는 곳을 둘러싼다) */
export const ISLE_GUARDS: [key: string, i: number, j: number][] = [['islec', 21, 25], ['isleg', 19, 25], ['isleb', 23, 26], ['islep', 25, 25], ['isleg', 18, 27], ['isleb', 24, 29], ['islep', 17, 25], ['isleg', 26, 27], ['isleb', 20, 24]];
/** 배를 통째로 쓰는 값 (달러) — 두바이 근해 여덟 시간 전세선 AED 3,200 안팎에 먼 바다 기름값 */
export const ISLE_FARE_USD = 1000;

export const ISLE_FOES: Record<string, CiFoeDef> = {
  isleg: { hp: 520, wp: 'pipe', look: 'guard', speed: 1.05, dmg: [13, 20], rate: 0.8, gang: 'guard' },
  isleb: { hp: 560, wp: 'knife', look: 'guard', speed: 1.14, dmg: [14, 21], rate: 0.75, gang: 'guard' },
  islep: { hp: 500, wp: 'pistol', look: 'guard', speed: 1, dmg: [13, 20], rate: 1.5, gang: 'guard' },
  islec: { hp: 1500, wp: 'machete', look: 'chief', speed: 1.06, dmg: [20, 30], rate: 0.95, size: 1.12, gang: 'enforcer' },
};
/** 물방울: 뾰족한 끝이 왼쪽(해가 지는 쪽), 둥근 끝이 오른쪽. a = 화면 가로(칸 차) · 돌려주는 값 = 위아래 반폭 */
const A0 = -31, A1 = 25, HM = 21;
const half = (a: number) => { const t = (a - A0) / (A1 - A0); return t <= 0 || t >= 1 ? 0 : HM * 1.74 * Math.pow(t, 0.98) * Math.sqrt(1 - Math.pow(t, 2.6)) * (1 + 0.035 * Math.sin(a * 0.9) + 0.02 * Math.sin(a * 2.3 + 1)); };
const ab = (x: number, y: number): [number, number] => [x - y, x + y - 2 * C];
const onLand = (x: number, y: number, m = 0) => { const [a, b] = ab(x, y); return a > A0 + 1 + m && a < A1 - m * 0.5 && Math.abs(b) < half(a) - m; };
const VILLA = { i0: 15, j0: 16, i1: 24, j1: 23 }, POOL = { i0: 26, j0: 17, i1: 31, j1: 21 }, JETTY = { i0: 38, i1: 48, j0: 24, j1: 25 };
const inR = (r: { i0: number; j0: number; i1: number; j1: number }, i: number, j: number) => i >= r.i0 && i < r.i1 && j >= r.j0 && j < r.j1;

/** again: 329차 다시 찾은 섬 — 빛나는 곳은 없고 별장 문으로 들어갈 수 있다 */
export function farIsleZone(name: string, from: { b: number; out: { i: number; j: number } }, again = false): Zone {
  const V = { block: TYPES.indexOf('block'), water: TYPES.indexOf('water'), lot: TYPES.indexOf('lot') }, tiles = new Uint8Array(N * N).fill(V.water);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = i + 0.5, y = j + 0.5, k = j * N + i;
    if (onLand(x, y, 1.1)) tiles[k] = V.lot;
    if (i >= JETTY.i0 && i < JETTY.i1 && j >= JETTY.j0 && j < JETTY.j1) tiles[k] = V.lot;
    if (tiles[k] === V.lot && ((i < VILLA.i1 && j < VILLA.j1 && (i >= VILLA.i0 - 3 || j >= VILLA.j0 - 3)) || (i < VILLA.i1 + 1 && j < VILLA.j0))) tiles[k] = V.block; // 별장과 그 뒤 · 옆의 생울타리
    if (inR(POOL, i, j)) tiles[k] = V.block;
  }
  const props: Prop[] = [];
  const P = (i: number, j: number, kind: string, o = 0) => props.push({ i, j, kind, o } as unknown as Prop);
  P(26, 22, 'sunbed'); P(28, 22, 'sunbed'); P(27, 22, 'parasol'); P(30, 22, 'sunbed');
  const info: InteriorInfo = { kind: ISLE_KIND, rest: false, name, floor: 'sand', wall: '#e8d8b0', trim: '#c9a23e', exit: { i: -9, j: -9 }, furn: [], from, seats: [],
    inst: { id: ISLE_ID, floor: 0, up: undefined, marks: again ? [{ id: 'door', i: ISLE.door.i + 0.9, j: ISLE.door.j + 0.2, r: 1 }] : [{ id: 'glow', i: ISLE.glow.i + 0.5, j: ISLE.glow.j + 0.5, r: 1.2 }], on: [], mobs: [] } } as unknown as InteriorInfo;
  return finalize({ id: 'in-isle319', W: N, H: N, tiles, buildings: [], props, lanes: [], door: { ...ISLE.land }, spawn: { ...ISLE.land }, interior: info });
}
/** 야자가 선 자리 (칸 가운데 · 그루 번호) — 길은 막지 않게 물가와 울타리 쪽에 */
export const ISLE_PALMS: [number, number, number][] = [[13.4, 24.6, 0], [25.4, 15.4, 3], [32.6, 19.4, 1], [33.4, 27.6, 4], [35.4, 30.6, 2], [15.6, 31.8, 5], [14.2, 25.8, 2], [27.6, 15.2, 1], [31.2, 14.8, 0]];

const LK = (cols: Look['cols'], o: Partial<Look> = {}): Look => ({ sex: 'm', build: o.build ?? 2, skin: o.skin ?? 1, hair: o.hair ?? 5, hairColor: 0, top: 0, bottom: 0, cols } as Look);
export const ISLE_DEF: CiDef = {
  id: ISLE_ID, kind: ISLE_KIND, zone: '-', city: 'dubai', floors: 1, boss: 'islec', poi: 'hotel',
  plan: () => ({ W: N, H: N, floor: 'sand', wall: '#e8d8b0', trim: '#c9a23e', furn: [], mobs: [], exit: { i: -9, j: -9 }, fromBelow: { ...ISLE.land } }),
  X: { ko: X319Q.ko.isle, th: X319Q.th.isle, en: X319Q.en.isle },
  foes: ISLE_FOES,
  look: (_d, key, seed) => (key === 'islec' ? LK({ 3: '#ece6d8', 4: '#d8ceb8', 5: '#6a4a2a', 10: '#1a1a1e' }, { build: 2, skin: 2, hair: 0 }) : LK({ 3: '#23262e', 4: '#1c1e24', 5: '#101012' }, { skin: [0, 1, 2][seed % 3], hair: [0, 5, 2][seed % 3], build: 1 + (seed % 2) })),
  night: () => false, drawFurn: () => false, extra: {}, drawWalls: () => undefined, floorsCol: { sand: ['#e8d3a2', '#e2cb98'] },
};

// ───────── 그림 ─────────
type G = CanvasRenderingContext2D;
const rng = (s: number) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
/** 바다와 모래: 물빛은 물가로 올수록 옥색 · 젖은 모래 띠 · 흰 거품 · 바람 무늬 · 별장 둘레의 깎은 잔디 · 디딤돌 */
export const SEA_DEEP = 0x0c4a66;
export function drawIsleGround(night: boolean): { canvas: HTMLCanvasElement; x: number; y: number; k: number } {
  const K = 1.5, X0 = (A0 - 9) * 32, X1 = (A1 + 13) * 32, Y0 = (2 * C - HM - 13) * 16, Y1 = (2 * C + HM + 11) * 16;
  const c = document.createElement('canvas'); c.width = Math.round((X1 - X0) * K); c.height = Math.round((Y1 - Y0) * K);
  const g = c.getContext('2d')!; g.setTransform(K, 0, 0, K, -X0 * K, -Y0 * K);
  const r = rng(319);
  // 물가 둘레 (k: 넓힌 칸)
  const shape = (k: number, wob = 0) => {
    const pts: [number, number][] = [], n = 90;
    for (let q = 0; q <= n; q++) { const u = q / n, a = A0 - k * 1.5 + (A1 - A0 + k * 2.4) * (0.5 - 0.5 * Math.cos(Math.PI * u)), t = Math.min(1, Math.max(0, (a - A0 + k * 1.5) / (A1 - A0 + k * 2.4))); pts.push([a, (half(A0 + t * (A1 - A0)) + k * Math.sqrt(Math.max(0, Math.sin(Math.PI * Math.min(0.98, t + 0.02))))) * (1 + wob * Math.sin(q * 0.7 + k))]); }
    g.beginPath(); pts.forEach(([a, h], q) => { const p: [number, number] = [a * 32, (2 * C - h) * 16]; if (q) g.lineTo(...p); else g.moveTo(...p); }); [...pts].reverse().forEach(([a, h]) => g.lineTo(a * 32, (2 * C + h) * 16)); g.closePath();
  };
  // 물: 멀리서는 밑바탕의 깊은 빛으로 스민다
  for (let q = 0; q < 26; q++) { const k = 8.6 - q * 0.33, u = q / 25; shape(k); g.fillStyle = `rgba(${Math.round(20 + 70 * u)},${Math.round(98 + 104 * u)},${Math.round(122 + 82 * u)},${0.05 + 0.16 * u * u + 0.05})`; g.fill(); }
  for (let q = 0; q < 240; q++) { const a = A0 + r() * (A1 - A0), s = r() < 0.5 ? -1 : 1, k = 0.8 + r() * 5, b = s * (half(a) + k); g.fillStyle = `rgba(18,84,96,${0.05 + r() * 0.06})`; g.beginPath(); g.ellipse(a * 32, (2 * C + b) * 16, 14 + r() * 34, 4 + r() * 7, 0, 0, 7); g.fill(); } // 물속 바위 그늘 · 산호
  for (const [k, al, w] of [[1.7, 0.34, 1.4], [0.95, 0.6, 2.2], [0.4, 0.95, 3.4]] as const) { shape(k, 0.012); g.strokeStyle = `rgba(255,255,255,${al})`; g.lineWidth = w; g.setLineDash(k > 1 ? [34, 22, 12, 30] : k > 0.6 ? [70, 14] : []); g.stroke(); } g.setLineDash([]);
  // 모래: 젖은 띠 → 마른 모래
  shape(0.25); g.fillStyle = '#b99d68'; g.fill(); shape(-0.35); g.fillStyle = '#cfb47e'; g.fill(); shape(-0.9); g.fillStyle = '#dfc893'; g.fill();
  g.save(); shape(-1.3); g.clip();
  { const gr = g.createLinearGradient(0, (2 * C - HM) * 16, 0, (2 * C + HM) * 16); gr.addColorStop(0, '#f1dfb4'); gr.addColorStop(0.55, '#e9d4a2'); gr.addColorStop(1, '#e0c890'); g.fillStyle = gr; g.fillRect(X0, Y0, X1 - X0, Y1 - Y0); }
  for (let q = 0; q < 520; q++) { // 바람이 지나간 무늬
    const a = A0 + r() * (A1 - A0), b = (r() * 2 - 1) * HM, x = a * 32, y = (2 * C + b) * 16, w = 14 + r() * 40; g.strokeStyle = r() < 0.5 ? 'rgba(176,142,86,0.20)' : 'rgba(255,246,216,0.34)'; g.lineWidth = 1 + r(); g.beginPath(); g.moveTo(x - w, y); g.quadraticCurveTo(x - w * 0.3, y - 2.6 - r() * 2, x + w * 0.2, y - 0.4); g.quadraticCurveTo(x + w * 0.6, y + 1.6, x + w, y - 1.2); g.stroke();
  }
  for (let q = 0; q < 3800; q++) { const a = A0 + r() * (A1 - A0), b = (r() * 2 - 1) * HM; g.fillStyle = ['rgba(150,116,66,0.4)', 'rgba(255,250,230,0.55)', 'rgba(196,160,104,0.5)'][q % 3]; g.fillRect(a * 32, (2 * C + b) * 16, 1 + r() * 0.8, 1); }
  g.restore();
  const S = (x: number, y: number) => iso(x, y);
  const quad = (x0: number, y0: number, x1: number, y1: number, col: string) => { const p = [S(x0, y0), S(x1, y0), S(x1, y1), S(x0, y1)]; g.fillStyle = col; g.beginPath(); p.forEach((q, k) => (k ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); g.fill(); };
  // 별장 둘레의 깎은 잔디 (둥글린 네모 · 스프링클러에 젖은 줄무늬)
  g.save(); shape(-1.5); g.clip(); g.beginPath();
  { const [x0, y0, x1, y1, rr] = [12.2, 13.2, 33, 24.9, 2.4], at = (x: number, y: number) => S(x, y), seg: [number, number][] = [];
    for (const [cx, cy, a0] of [[x1 - rr, y0 + rr, -90], [x1 - rr, y1 - rr, 0], [x0 + rr, y1 - rr, 90], [x0 + rr, y0 + rr, 180]] as const) for (let q = 0; q <= 8; q++) { const an = ((a0 + q * 11.25) * Math.PI) / 180; seg.push(at(cx + Math.cos(an) * rr, cy + Math.sin(an) * rr)); }
    seg.forEach((p, k) => (k ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.lineWidth = 5; g.strokeStyle = 'rgba(148,122,74,0.55)'; g.stroke(); g.clip(); }
  for (let q = 0; q < 24; q++) quad(11 + q, 12, 12 + q, 26, q % 2 ? '#6f9a4a' : '#79a652');
  for (let q = 0; q < 2600; q++) { const x = 11.6 + r() * 21.6, y = 12.6 + r() * 12.4, [sx, sy] = S(x, y); g.fillStyle = ['rgba(46,84,34,0.42)', 'rgba(172,206,112,0.5)', 'rgba(90,132,54,0.5)'][q % 3]; g.fillRect(sx, sy - 1.6, 1, 2.2); }
  g.restore();
  // 디딤돌: 잔교 → 별장 문
  for (let q = 0; q < 20; q++) { const u = q / 19, x = 37.4 - 16.8 * u, y = 24.5 + 1.2 * Math.sin(u * Math.PI), [sx, sy] = S(x, y), w = 15 + (q % 3) * 1.5; g.fillStyle = 'rgba(80,64,36,0.35)'; g.beginPath(); g.ellipse(sx + 1, sy + 2, w, w * 0.46, 0, 0, 7); g.fill(); g.fillStyle = q % 2 ? '#d9d2c2' : '#cfc7b4'; g.beginPath(); g.ellipse(sx, sy, w, w * 0.46, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,255,255,0.6)'; g.lineWidth = 1; g.beginPath(); g.ellipse(sx, sy - 0.6, w - 1.5, w * 0.42, 0, Math.PI * 1.05, Math.PI * 1.9); g.stroke(); }
  // 떠내려온 것들: 조개 · 불가사리 · 나뭇가지 · 해초 줄
  for (let q = 0; q < 46; q++) { const a = A0 + 5 + r() * (A1 - A0 - 8), s = r() < 0.32 ? -1 : 1, b = s * (half(a) - 1.4 - r() * 1.5), x = a * 32, y = (2 * C + b) * 16, k = q % 5; if (k < 2) { g.fillStyle = 'rgba(120,90,56,0.35)'; g.beginPath(); g.ellipse(x + 1, y + 1.4, 3.4, 1.5, 0, 0, 7); g.fill(); g.fillStyle = k ? '#f6ead8' : '#e9b9a2'; g.beginPath(); g.ellipse(x, y, 3, 2, 0.4, 0, 7); g.fill(); g.strokeStyle = 'rgba(140,96,70,0.6)'; g.lineWidth = 0.6; g.beginPath(); g.moveTo(x - 2, y + 0.6); g.lineTo(x + 2, y - 0.4); g.stroke(); } else if (k === 2) { g.fillStyle = '#d8683e'; g.beginPath(); for (let z = 0; z < 10; z++) { const an = (z / 10) * 6.283, R = z % 2 ? 1.6 : 4.4; g.lineTo(x + Math.cos(an) * R, y + Math.sin(an) * R * 0.6); } g.closePath(); g.fill(); } else if (k === 3) { g.strokeStyle = '#8a6a44'; g.lineWidth = 2; g.beginPath(); g.moveTo(x - 9, y + 1); g.quadraticCurveTo(x, y - 3, x + 10, y); g.moveTo(x + 2, y - 1.6); g.lineTo(x + 5, y - 5); g.stroke(); } else { g.strokeStyle = 'rgba(74,92,48,0.7)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x - 14, y); for (let z = 0; z < 5; z++) g.quadraticCurveTo(x - 11 + z * 6, y + (z % 2 ? 2.6 : -2.6), x - 8 + z * 6, y); g.stroke(); } }
  // 나무 잔교: 그림자 · 말뚝 · 널
  { const z = 7, y0 = JETTY.j0 - 0.06, y1 = JETTY.j1 + 0.06, x0 = JETTY.i0 - 0.3, x1 = JETTY.i1; g.save(); g.translate(0, 9); quad(x0 + 0.4, y0, x1, y1, 'rgba(6,40,56,0.35)'); g.restore();
    for (let x = x0 + 1.6; x <= x1; x += 1.45) for (const y of [y0 + 0.08, y1 - 0.08]) { const [sx, sy] = S(x, y); g.fillStyle = '#4e3a24'; g.fillRect(sx - 2.4, sy - z, 4.8, z + 11); g.fillStyle = '#7a5c3a'; g.fillRect(sx - 2.4, sy - z, 1.6, z + 11); g.fillStyle = 'rgba(255,255,255,0.55)'; g.fillRect(sx - 4, sy + 9, 8, 1); }
    g.save(); g.translate(0, -z + 5); { const p = [S(x0, y1), S(x1, y1)]; g.fillStyle = '#5e452a'; g.beginPath(); g.moveTo(p[0][0], p[0][1]); g.lineTo(p[1][0], p[1][1]); g.lineTo(p[1][0], p[1][1] + 4.6); g.lineTo(p[0][0], p[0][1] + 4.6); g.fill(); const e = [S(x1, y0), S(x1, y1)]; g.fillStyle = '#4c3720'; g.beginPath(); g.moveTo(e[0][0], e[0][1]); g.lineTo(e[1][0], e[1][1]); g.lineTo(e[1][0], e[1][1] + 4.6); g.lineTo(e[0][0], e[0][1] + 4.6); g.fill(); }
    for (let x = x0, q = 0; x < x1 - 0.02; x += 0.28, q++) { quad(x, y0, Math.min(x1, x + 0.28), y1, ['#b08a5a', '#a67f50', '#ba9566', '#9c774a'][q % 4]); const a = S(x, y0), b = S(x, y1); g.strokeStyle = 'rgba(60,40,20,0.5)'; g.lineWidth = 0.7; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); } g.restore();
    for (const x of [x1 - 0.25, x1 - 3.4]) { const [sx, sy] = S(x, y1 - 0.1); g.fillStyle = '#3c2c1a'; g.fillRect(sx - 3, sy - 13, 6, 12); g.fillStyle = '#6a5030'; g.fillRect(sx - 3, sy - 13, 2, 12); g.fillStyle = '#e8dcc0'; g.fillRect(sx - 3.6, sy - 8, 7.2, 1.6); g.fillRect(sx - 3.6, sy - 5.4, 7.2, 1.4); } }
  // 수영장: 돌 테 · 물 · 물속 계단
  { const { i0, j0, i1, j1 } = POOL; quad(i0 - 0.5, j0 - 0.5, i1 + 0.5, j1 + 0.5, '#cfc6b2'); quad(i0 - 0.42, j0 - 0.42, i1 + 0.42, j1 + 0.42, '#efe9da');
    const cut = (v: number) => { const p = [S(i0, j0), S(i1, j0), S(i1, j1), S(i0, j1)]; g.beginPath(); p.forEach((q, k) => (k ? g.lineTo(q[0], q[1] + v) : g.moveTo(q[0], q[1] + v))); g.closePath(); };
    g.save(); cut(0); g.clip(); const a = S(i0, j0), b = S(i1, j1), gr = g.createLinearGradient(0, a[1], 0, b[1]); gr.addColorStop(0, night ? '#2fb4cc' : '#3ab6cc'); gr.addColorStop(1, night ? '#7ff0f4' : '#8fe6e6'); g.fillStyle = gr; g.fillRect(a[0] - 400, a[1] - 10, 900, 300);
    { const p = S(i0, j0), q = S(i1, j0), s = S(i0, j1); g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); g.moveTo(...p); g.lineTo(...q); g.lineTo(q[0], q[1] + 6); g.lineTo(p[0], p[1] + 6); g.lineTo(s[0], s[1] + 6); g.lineTo(...s); g.closePath(); g.fill(); }
    g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 1; for (let q = 0; q < 26; q++) { const [sx, sy] = S(i0 + 0.3 + r() * (i1 - i0 - 0.6), j0 + 0.3 + r() * (j1 - j0 - 0.6)), w = 8 + r() * 12; g.beginPath(); g.moveTo(sx - w, sy); g.quadraticCurveTo(sx - w / 2, sy - 3, sx, sy); g.quadraticCurveTo(sx + w / 2, sy + 3, sx + w, sy); g.stroke(); } g.restore();
    quad(i0 - 0.4, j1 + 0.42, i1 + 0.4, j1 + 1.9, '#a98458'); for (let x = i0 - 0.4; x < i1 + 0.4; x += 0.34) { const p = S(x, j1 + 0.42), q = S(x, j1 + 1.9); g.strokeStyle = 'rgba(70,46,22,0.45)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(...p); g.lineTo(...q); g.stroke(); } }
  if (night) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(12,22,58,0.30)'; g.fillRect(0, 0, c.width, c.height); }
  return { canvas: c, x: X0, y: Y0, k: K };
}
/** 별장: 흰 벽 두 층 · 물빛 유리 · 나무 살 · 옥상 난간 · 문 앞 계단 · 뒤와 옆의 생울타리 · 돌아가는 에어컨 — 세 배로 그려 휴대폰에서도 또렷하게 */
export function drawIsleVilla(night: boolean): { canvas: HTMLCanvasElement; x: number; y: number; k: number } {
  const K = 3, X0 = (11 - 24) * 32 - 20, X1 = (25 - 12) * 32 + 40, Y0 = (12 + 13) * 16 - 150, Y1 = (25 + 24) * 16 + 20;
  const c = document.createElement('canvas'); c.width = (X1 - X0) * K; c.height = (Y1 - Y0) * K; const g: G = c.getContext('2d')!; g.setTransform(K, 0, 0, K, -X0 * K, -Y0 * K); g.lineJoin = 'round';
  const P = (x: number, y: number, z: number): [number, number] => { const [a, b] = iso(x, y); return [a, b - z]; };
  const poly = (p: [number, number][], col: string | CanvasGradient) => { g.fillStyle = col; g.beginPath(); p.forEach((q, k) => (k ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); g.fill(); };
  const line = (a: [number, number], b: [number, number], col: string, w = 0.8) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); };
  /** 앞왼쪽 면(y = 끝) · 앞오른쪽 면(x = 끝) · 윗면 */
  const L = (x0: number, x1: number, y: number, z0: number, z1: number, col: string | CanvasGradient) => poly([P(x0, y, z0), P(x1, y, z0), P(x1, y, z1), P(x0, y, z1)], col);
  const R = (x: number, y0: number, y1: number, z0: number, z1: number, col: string | CanvasGradient) => poly([P(x, y0, z0), P(x, y1, z0), P(x, y1, z1), P(x, y0, z1)], col);
  const T = (x0: number, y0: number, x1: number, y1: number, z: number, col: string) => poly([P(x0, y0, z), P(x1, y0, z), P(x1, y1, z), P(x0, y1, z)], col);
  const box = (x0: number, y0: number, x1: number, y1: number, z0: number, z1: number, l: string, rr: string, t: string) => { L(x0, x1, y1, z0, z1, l); R(x1, y0, y1, z0, z1, rr); T(x0, y0, x1, y1, z1, t); };
  const r = rng(77);
  const glassL = (x0: number, x1: number, y: number, z0: number, z1: number, n: number) => { const a = P(x0, y, z1), b = P(x1, y, z0), gr = g.createLinearGradient(a[0], a[1], b[0], b[1]); if (night) { gr.addColorStop(0, '#ffe2a0'); gr.addColorStop(1, '#f4b860'); } else { gr.addColorStop(0, '#a8d8e6'); gr.addColorStop(0.45, '#5d9fb6'); gr.addColorStop(1, '#356f88'); } L(x0, x1, y, z0, z1, gr); if (!night) { L(x0 + (x1 - x0) * 0.12, x0 + (x1 - x0) * 0.24, y, z0, z1, 'rgba(255,255,255,0.22)'); L(x0 + (x1 - x0) * 0.6, x0 + (x1 - x0) * 0.66, y, z0, z1, 'rgba(255,255,255,0.16)'); } else L(x0, x1, y, z0, z0 + (z1 - z0) * 0.32, 'rgba(120,64,24,0.28)'); for (let q = 0; q <= n; q++) { const x = x0 + ((x1 - x0) * q) / n; line(P(x, y, z0), P(x, y, z1), '#2c3238', 1.1); } line(P(x0, y, z1), P(x1, y, z1), '#2c3238', 1.2); line(P(x0, y, z0), P(x1, y, z0), '#2c3238', 1.2); };
  const glassR = (x: number, y0: number, y1: number, z0: number, z1: number, n: number) => { const a = P(x, y0, z1), b = P(x, y1, z0), gr = g.createLinearGradient(a[0], a[1], b[0], b[1]); if (night) { gr.addColorStop(0, '#f2c070'); gr.addColorStop(1, '#d8943e'); } else { gr.addColorStop(0, '#7fb8cc'); gr.addColorStop(1, '#2c5f78'); } R(x, y0, y1, z0, z1, gr); if (!night) R(x, y0 + (y1 - y0) * 0.5, y0 + (y1 - y0) * 0.62, z0, z1, 'rgba(255,255,255,0.14)'); for (let q = 0; q <= n; q++) { const y = y0 + ((y1 - y0) * q) / n; line(P(x, y, z0), P(x, y, z1), '#262b31', 1.1); } line(P(x, y0, z1), P(x, y1, z1), '#262b31', 1.2); line(P(x, y0, z0), P(x, y1, z0), '#262b31', 1.2); };
  const W1 = '#f4efe4', W2 = '#cfc7b8', W3 = '#fbf8f0', hedge = (x0: number, y0: number, x1: number, y1: number, h: number) => { box(x0, y0, x1, y1, 0, h, '#4d7a38', '#3a6129', '#639548'); for (let q = 0; q < (x1 - x0 + y1 - y0) * 34; q++) { const la = (x1 - x0) * h, ra = (y1 - y0) * h, ta = (x1 - x0) * (y1 - y0) * 26, s = r() * (la + ra + ta); let p: [number, number]; if (s < la) p = P(x0 + r() * (x1 - x0), y1, r() * h); else if (s < la + ra) p = P(x1, y0 + r() * (y1 - y0), r() * h); else p = P(x0 + r() * (x1 - x0), y0 + r() * (y1 - y0), h); g.fillStyle = ['rgba(30,58,20,0.6)', 'rgba(142,184,90,0.6)', 'rgba(86,132,58,0.7)'][q % 3]; g.beginPath(); g.ellipse(p[0], p[1], 1.6, 1.1, r() * 3, 0, 7); g.fill(); } };
  // 뒤 울타리
  hedge(13.6, 14, 24.4, 14.7, 20); hedge(13.6, 14.7, 14.3, 22.6, 20);
  // 땅에 드리운 그늘 · 돌 바닥
  poly([P(15, 23, 0), P(24, 23, 0), P(25.6, 23.9, 0), P(16.2, 23.9, 0)], 'rgba(40,50,30,0.32)'); poly([P(24, 16, 0), P(24, 23, 0), P(25.6, 23.9, 0), P(25.4, 16.8, 0)], 'rgba(40,50,30,0.26)'); T(14.7, 15.8, 24.4, 23.4, 0, '#d9d1c0');
  // 1층
  const H1 = 46, H2 = 88; L(15, 24, 23, 0, H1, W1); R(24, 16, 23, 0, H1, W2); L(15, 24, 23, 0, 5, '#b9b1a0'); R(24, 16, 23, 0, 5, '#a09886');
  glassL(15.5, 18.1, 23, 6, 40, 3); // 거실
  for (let q = 0; q < 9; q++) L(18.35 + q * 0.09, 18.4 + q * 0.09, 23, 5, 42, q % 2 ? '#8a6238' : '#a97c4a'); // 나무 살
  L(19.35, 20.75, 23, 0, 40, '#5a3f26'); L(19.45, 20.65, 23, 0, 38.6, '#8a6238'); line(P(20.05, 23, 0), P(20.05, 23, 38.6), '#4a321c', 1); for (const x of [19.93, 20.17]) line(P(x, 23, 14), P(x, 23, 26), '#e2c67a', 1.6); // 두 짝 문
  glassL(21.1, 23.6, 23, 6, 40, 3); glassR(24, 16.5, 19.6, 6, 40, 3); glassR(24, 20.1, 22.6, 6, 40, 2);
  // 문 앞 차양 · 계단
  box(19, 23, 21.1, 23.9, 41, 44.5, '#ded6c6', '#b8b0a0', '#fbf8f0'); for (const x of [19.12, 20.98]) line(P(x, 23.82, 0), P(x, 23.82, 41), '#e8e2d4', 2.2);
  box(19.1, 23, 21, 23.75, 0, 4, '#d6cebd', '#b4ac9b', '#eee8da'); box(19.1, 23.75, 21, 24.1, 0, 2, '#cfc7b6', '#aaa291', '#e6dfd0');
  // 1층 지붕(테라스) → 2층
  T(15, 16, 24, 23, H1, '#d8cfbc'); T(15.25, 16.25, 23.75, 22.75, H1, '#c9a678'); for (let y = 16.4; y < 22.7; y += 0.3) line(P(20.5, y, H1), P(23.7, y, H1), 'rgba(90,60,30,0.4)', 0.6);
  L(15, 20.4, 21.6, H1, H2, W1); R(20.4, 16, 21.6, H1, H2, W2); glassL(15.4, 17.5, 21.6, H1 + 5, H2 - 7, 2); glassL(17.8, 20, 21.6, H1 + 1, H2 - 7, 2); glassR(20.4, 16.6, 18.6, H1 + 5, H2 - 7, 2); glassR(20.4, 19, 21.2, H1 + 1, H2 - 7, 2);
  L(14.8, 20.7, 21.95, H2 - 3, H2 + 4, '#efe9dc'); R(20.7, 15.8, 21.95, H2 - 3, H2 + 4, '#c4bcac'); T(14.8, 15.8, 20.7, 21.95, H2 + 4, W3); T(15.1, 16.1, 20.4, 21.65, H2 + 4, '#dcd5c6'); // 넓은 처마
  // 옥상: 에어컨 둘 · 접시
  for (const [x, y] of [[16, 17], [17.4, 17]] as const) { box(x, y, x + 1, y + 0.7, H2 + 4, H2 + 14, '#c9ccd0', '#a2a6ac', '#e2e5e8'); const p = P(x + 0.5, y + 0.7, H2 + 9); g.fillStyle = '#5a6068'; g.beginPath(); g.ellipse(p[0], p[1], 5, 3.6, 0.46, 0, 7); g.fill(); g.strokeStyle = '#8a9098'; g.lineWidth = 0.7; g.stroke(); }
  { const p = P(19.4, 17.4, H2 + 4); line([p[0], p[1]], [p[0], p[1] - 10], '#7a8088', 1.4); g.fillStyle = '#eceff2'; g.beginPath(); g.ellipse(p[0] - 1, p[1] - 14, 7, 6, -0.5, 0, 7); g.fill(); g.strokeStyle = '#aab0b8'; g.lineWidth = 0.8; g.stroke(); line([p[0] - 1, p[1] - 14], [p[0] - 7, p[1] - 17], '#7a8088', 1); }
  // 테라스 유리 난간 · 긴 의자
  for (const [x, y] of [[21.4, 17.4], [21.4, 19]] as const) { box(x, y, x + 1.7, y + 0.7, H1, H1 + 5, '#e8e2d4', '#c2baa8', '#fffaf0'); box(x, y, x + 0.4, y + 0.7, H1 + 5, H1 + 11, '#d8d0c0', '#b8b0a0', '#f4eee0'); }
  L(20.4, 23.85, 22.85, H1, H1 + 13, 'rgba(196,232,240,0.42)'); R(23.85, 16.15, 22.85, H1, H1 + 13, 'rgba(160,206,220,0.42)'); line(P(20.4, 22.85, H1 + 13), P(23.85, 22.85, H1 + 13), '#f4f8fa', 1.3); line(P(23.85, 16.15, H1 + 13), P(23.85, 22.85, H1 + 13), '#dfe6ea', 1.3); for (const q of [20.4, 21.5, 22.7, 23.85]) line(P(q, 22.85, H1), P(q, 22.85, H1 + 13), '#dfe6ea', 1);
  L(15, 24, 23, H1 - 4, H1, '#e4ddce'); R(24, 16, 23, H1 - 4, H1, '#bdb5a4');
  // 문 곁 감시 카메라 · 화분 · 등
  { const p = P(21.35, 23, 43); g.fillStyle = '#2a2e34'; g.fillRect(p[0] - 3, p[1], 6, 3); g.fillStyle = '#e23a2e'; g.fillRect(p[0] - 2.6, p[1] + 1, 1.2, 1.2); }
  for (const x of [18.6, 21.5]) { const p = P(x, 23.55, 0); g.fillStyle = 'rgba(40,40,30,0.3)'; g.beginPath(); g.ellipse(p[0], p[1] + 1, 8, 3.4, 0, 0, 7); g.fill(); poly([[p[0] - 6, p[1] - 10], [p[0] + 6, p[1] - 10], [p[0] + 4.4, p[1] + 1], [p[0] - 4.4, p[1] + 1]], '#8e8a82'); for (let q = 0; q < 11; q++) { const an = -Math.PI * (0.08 + (q / 10) * 0.84), l = 12 + (q % 3) * 3; g.strokeStyle = ['#3f6f34', '#5a8e44', '#79ac58'][q % 3]; g.lineWidth = 2; g.beginPath(); g.moveTo(p[0], p[1] - 10); g.quadraticCurveTo(p[0] + Math.cos(an) * l * 0.6, p[1] - 14 + Math.sin(an) * l, p[0] + Math.cos(an) * l, p[1] - 9 + Math.sin(an) * l * 0.8); g.stroke(); } }
  // 앞 울타리 (문 앞은 비운다)
  hedge(13.6, 22.6, 14.9, 23.3, 12);
  if (night) { g.save(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(14,22,56,0.40)'; g.beginPath(); g.rect(X0, Y0, X1 - X0, Y1 - Y0); g.fill(); g.restore(); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.55; glassL(15.5, 18.1, 23, 6, 40, 3); glassL(21.1, 23.6, 23, 6, 40, 3); glassR(24, 16.5, 19.6, 6, 40, 3); glassL(17.8, 20, 21.6, H1 + 1, H2 - 7, 2); g.restore(); }
  return { canvas: c, x: X0, y: Y0, k: K };
}
void TW; void TH;
