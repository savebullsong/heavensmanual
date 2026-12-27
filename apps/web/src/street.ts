import { SIGN_TILE, shortName } from './signfit.ts'; // 318차
import { artUrl } from './art.ts';
import { dressEc, dressInb } from './baba311.ts'; // 311차 바바오요
import { paintSand } from './dubai230.ts'; // 230차 두바이 모래
import { coastOn, paintCoast, paintDubaiFloor } from './coast318.ts'; // 318차 물가의 높낮이
import { captureText, textLayer, TEXT_K } from './textlayer.ts';
// 미리 구운 거리 조각: 건물 면(1층·위층·난간), 지붕 타일, 바닥 타일, 차, 소품 (tools/sprite3d/street.py)
// 건물 조각은 '구역 번호 × 16 + 음영'이라 건물마다 벽색·차양색·밤 창문 불빛을 따로 입힌다.
import { Rectangle, Texture } from 'pixi.js';
import { type Building, type Zone, tileAt, groundAt } from './zone.ts';
import { TW, TH, iso, paintHill, paintBasin } from './gfx.ts';
import { kindOf, mainPoi, hasBank } from './names.ts';

export const GPX = 100, UPX = 52, PPX = 20; // 1층 · 위층 · 옥상 난간 높이 (px)

interface Atlas { img: HTMLCanvasElement; px: Uint8ClampedArray; meta: Record<string, number[]> }
let bld: Atlas, ground: Atlas, cars: Atlas, props: Atlas;
/** 323차 건물 조각 찍기를 빠르게: 조각 판의 점마다 '빛깔 번호'만 뽑아 두고(투명 = 0xffff), 빛깔표는 점 하나(네 바이트)를 한 번에 쓰는 표로 — 건물 한 채를 그리는 시간의 절반이 여기였다 */
const atlasIx = new WeakMap<Atlas, Uint16Array>();
function indexOf(A: Atlas): Uint16Array {
  let v = atlasIx.get(A); if (v) return v;
  const px = A.px; v = new Uint16Array(px.length >> 2);
  for (let k = 0, s = 0; k < v.length; k++, s += 4) v[k] = px[s + 3] < 128 ? 0xffff : px[s];
  atlasIx.set(A, v);
  return v;
}
/** 빛깔 열여섯 줄 → 256칸 표 (r = 3번 줄을 바꿔 끼운다: 유리창 불빛) */
function lutOf(pal: ArrayLike<number>[], glass?: ArrayLike<number>): Uint32Array {
  const t = new Uint32Array(256);
  for (let reg = 0; reg < 16; reg++) { const p = reg === 3 && glass ? glass : pal[reg]; if (p) for (let l = 0; l < 16; l++) t[(reg << 4) | l] = (255 << 24) | (p[l * 3 + 2] << 16) | (p[l * 3 + 1] << 8) | p[l * 3]; }
  return t;
}
/** 조각 하나를 찍는다 (점의 자리 · 빛깔은 예전과 같다) */
function stamp(A: Atlas, D32: Uint32Array, W: number, H: number, m: ArrayLike<number>, sx: number, sy: number, lut: Uint32Array) {
  const V = indexOf(A), AW = A.img.width, mw = m[2], X = sx + m[4], x0 = X < 0 ? -X : 0, x1 = X + mw > W ? W - X : mw;
  if (x0 >= x1) return;
  const Y = sy + m[5], y0 = Y < 0 ? -Y : 0, y1 = Y + m[3] > H ? H - Y : m[3];
  for (let yy = y0; yy < y1; yy++) {
    let s = (m[1] + yy) * AW + m[0] + x0, d = (Y + yy) * W + X + x0;
    for (let xx = x0; xx < x1; xx++, s++, d++) { const v = V[s]; if (v !== 0xffff) D32[d] = lut[v]; }
  }
}
const texCache = new Map<string, { tex: Texture; ax: number; ay: number }>();

async function loadAtlas(name: string): Promise<Atlas> {
  const [meta, img] = await Promise.all([
    artUrl(`sprites/${name}.json`).then((u) => fetch(u)).then((r) => r.json()),
    artUrl(`sprites/${name}.png`).then((u) => new Promise<HTMLImageElement>((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = u; })),
  ]);
  const c = document.createElement('canvas');
  c.width = img.width; c.height = img.height;
  const g = c.getContext('2d', { willReadFrequently: true })!;
  g.drawImage(img, 0, 0);
  return { img: c, px: g.getImageData(0, 0, c.width, c.height).data, meta };
}

export let kitOk = false;
// 160차 파리: 오스만 건물 조각(frbld · 구역 색) · 파리 소품(frprops · 색 그대로) · 개선문 · 그랑 팔레 그림(webp — png의 1/10) — 파리에 들어갈 때만 불러온다
let frb: Atlas | null = null, frp: Atlas | null = null, frg: Atlas | null = null, frw: Atlas | null = null; // 167차 frw: 시위 구역 전쟁터 소품 (경찰 울타리 · 진압 승합차 · 뒤집힌 차 · 불탄 컨테이너 · 잔해 · 모래주머니)
export interface BigArt { img: HTMLImageElement; ax: number; ay: number }
const frBig: Record<string, BigArt> = {};
let parisP: Promise<boolean> | null = null;
export function parisReady(): Promise<boolean> {
  return (parisP ??= (async () => {
    try {
      const img = (n: string) => artUrl(`sprites/${n}.webp`).then((u) => new Promise<HTMLImageElement>((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = u; }));
      const js = (n: string) => artUrl(`sprites/${n}.json`).then((u) => fetch(u)).then((r) => r.json());
      const [a, b, meta, day, night, gmeta, gday, gnight, gr, wr] = await Promise.all([loadAtlas('frbld'), loadAtlas('frprops'), js('arc'), img('arc-day'), img('arc-night'), js('gp'), img('gp-day'), img('gp-night'), loadAtlas('frground'), loadAtlas('frwar').catch(() => null)]);
      frb = a; frp = b; frg = gr; frw = wr;
      frBig['arc-day'] = { img: day, ax: meta.day.ax, ay: meta.day.ay };
      frBig['arc-night'] = { img: night, ax: meta.night.ax, ay: meta.night.ay };
      frBig['gp-day'] = { img: gday, ax: gmeta.day.ax, ay: gmeta.day.ay };
      frBig['gp-night'] = { img: gnight, ax: gmeta.night.ax, ay: gmeta.night.ay };
      return true;
    } catch { parisP = null; return false; }
  })());
}
/** 160차: 구운 큰 명소 그림 (개선문) — 불러오지 않았으면 null */
export function parisBig(key: string): BigArt | null { return frBig[key] ?? null; }
export const streetReady: Promise<boolean> = (async () => {
  try {
    [bld, ground, cars, props] = await Promise.all(['bld', 'ground', 'cars', 'props'].map(loadAtlas));
    kitOk = true;
    return true;
  } catch {
    return false;
  }
})();

function rng(seed: number) {
  let s = (seed >>> 0) % 2147483647 || 1;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
const hash = (a: number, b: number) => ((a * 73856093) ^ (b * 19349663)) >>> 0;

// ───────────────────────── 색 ─────────────────────────
function hex(h: string): number[] { return [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255); }
function ramp(h: string): Uint8ClampedArray {
  const c = hex(h);
  const out = new Uint8ClampedArray(48);
  const cool = [0.84, 0.88, 1.08];
  for (let lv = 0; lv < 16; lv++) {
    const f = lv / 11;
    for (let k = 0; k < 3; k++) {
      let v: number;
      if (f <= 1) { const g = Math.pow(f, 1.4); v = c[k] * g; v = v * (1 - (1 - g) * 0.45) + v * cool[k] * (1 - g) * 0.45; }
      else v = c[k] + (1 - c[k]) * (f - 1) * 1.2;
      out[lv * 3 + k] = Math.round(Math.max(0, Math.min(1, v)) * 255);
    }
  }
  return out;
}
const glow = (h: string) => { const r = new Uint8ClampedArray(48); const c = hex(h); for (let lv = 0; lv < 16; lv++) for (let k = 0; k < 3; k++) r[lv * 3 + k] = Math.round(Math.min(1, c[k] * (0.82 + lv * 0.02)) * 255); return r; };
function mix(a: string, b: string, t: number) {
  const x = hex(a), y = hex(b);
  return '#' + x.map((v, k) => Math.round((v + (y[k] - v) * t) * 255).toString(16).padStart(2, '0')).join('');
}

export const SIGN_COLORS: Record<string, string> = {
  convenience: '#2f8f5b', pharmacy: '#3a7fb8', clinic: '#3f8f8a', restaurant: '#b8462f', bar: '#7a3a8a', cafe: '#6b4a32', bank: '#2f5d8f',
  worship: '#b8862f', school: '#8f6a2f', hotel: '#5a4a7a', laundry: '#5a5fae', shop: '#a0582f', office: '#55606e', condo: '#55606e',
};
const AWNINGS = ['#2f7a4a', '#2c5a8c', '#a33a2c', '#c08a2a', '#6a3a7a'];
// 57차 강남 외벽: 밝은 화강석 · 흰 패널 · 회색 금속 · 짙은 석재 · 베이지 석재 (붉은 벽돌 대신)
/** 114차 달동네 곁 빌라: 붉은 벽돌 · 갈색 벽돌 · 베이지 타일 */
const OLD_WALLS = ['#9c5b45', '#8e4f3d', '#a86a52', '#b07a5e', '#7f4a3a', '#c4b199', '#b9a58c', '#a0624a'];
const KR_WALLS = ['#d9d5cc', '#c7c2b8', '#e6e3dc', '#aaa59c', '#8d939a', '#6f757c', '#cfc6b4', '#b9b4ab', '#dcd6ca', '#9aa0a6'];

// ───────────────────────── 건물 ─────────────────────────
type Face = 'L' | 'R';
const SHOP_GLASS = new Set(['convenience', 'supermarket', 'pharmacy', 'chemist', 'cafe', 'bank', 'bakery', 'optician', 'mobile_phone', 'computer', 'electronics', 'clothes', 'shoes', 'cosmetics', 'fitness_centre', 'bureau_de_change', 'coworking_space', 'dentist', 'clinic', 'jewelry', 'watches', 'travel_agency', 'ice_cream', 'books']);
const SHOP_SHUTTER = new Set(['restaurant', 'fast_food', 'food_court', 'bar', 'pub', 'nightclub', 'shop', 'laundry', 'massage', 'hairdresser', 'beauty', 'tailor', 'hardware', 'tattoo', 'cannabis', 'gift', 'variety_store', 'kiosk', 'motorcycle_repair', 'car_repair', 'alcohol', 'second_hand', 'marketplace']);
const LOBBY = new Set(['hotel', 'hostel', 'guest_house', 'apartment_hotel', 'mall', 'department_store', 'hospital', 'school', 'cinema']);
const TOWER = new Set(['office', 'mall', 'department_store', 'coworking_space', 'bank']);

/** 층수: 변환기 높이(px = 16 + 층 × 15) → 위층 개수 */
export function upperFloors(b: Building) {
  if (b.fr) return b.w * b.d <= 2 ? 0 : 5; // 160차 파리: 오스만 건물은 모두 같은 높이 (처마 높이를 맞춘 거리)
  if (b.cat === 'ujusae' && !b.inb) return 1; // 311차: 바바오요는 빌딩 1층에 든 가게
  if (b.w * b.d <= 2) return 0; // 118차: 한두 칸짜리 조각 건물은 단층 (지도 자료의 쪼가리가 굴뚝처럼 높이 솟던 것 — 소이 카우보이 입구 등)
  const lv = Math.max(1, Math.round((b.h - 16) / 15));
  // 57차: 강남 빌딩(사무·주거·호텔)은 테헤란로처럼 높게 (방콕은 여덟 층까지)
  const cap = b.dx ? (b.dx === 2 ? 2 : 48) : b.citytop ? 18 : b.ny ? (b.cat === 'office' || b.cat === 'condo' || b.cat === 'hotel' || TOWER.has(kindOf(b)) ? 14 : 9) : b.zh ? 14 : b.kr && !b.ghost && (b.cat === 'office' || b.cat === 'condo' || b.cat === 'hotel' || TOWER.has(kindOf(b))) ? 16 : 8; // 113차 홍콩은 가게 건물도 높다
  return Math.max(0, Math.min(b.old ?? cap, cap, lv - 1)); // 114차 달동네 곁은 낮은 빌라
}
export function buildingTop(b: Building, low = false) {
  return GPX + (low ? 0 : upperFloors(b)) * UPX + PPX + (b.fr && !b.glass && !low && upperFloors(b) ? FR_MANSARD : 0); // 164차 유리 건물은 평지붕
}
/** 160차: 망사르드 지붕 높이 (처마 위 아연 경사면 + 완만한 윗면) */
export const FR_MANSARD = 54;

/** 203차: 문 아이콘이 서는 칸(b.door)엔 들어가는 문이 보이게 — 벽 · 셔터 · 창만 있던 칸이면 현관(로비)으로 (가게 차양 · 유리 가게 앞은 그대로) */
function groundKind(b: Building, face: Face, k: number, n: number, onSign: boolean, r: () => number): string {
  const g = groundKind0(b, face, k, n, onSign, r);
  // 228차 뉴욕 벽돌 건물: 문 칸을 유리 로비(검푸른 판 · 베이지 차양)로 바꾸면 벽돌 벽에 상자가 붙은 듯 떠 보였다 — 벽돌 칸 그대로 두고 doorMark 가 문을 그린다
  if (b.ny && !b.glass && g !== 'glass' && g !== 'shop' && isDoorBay(b, face, k)) return g;
  if (b.doorsX?.some(([f, q]) => f === face && q === k)) return g === 'lobby' || g === 'wooddoor' ? g : 'lobby'; // 204차: 뒤 건물로 들어가는 통로 문
  if (!b.door || b.door[0] !== face || b.door[1] !== k) return g;
  if (g === 'lobby' || g === 'shop' || g === 'wooddoor' || (g === 'glass' && onSign && SHOP_GLASS.has(kindOf(b)))) return g;
  return 'lobby';
}
function groundKind0(b: Building, face: Face, k: number, n: number, onSign: boolean, r: () => number): string {
  // 222차 간판 없는 철문(범죄조직 사무실): 가게 차양 · 유리 가게 없이 콘크리트 벽 · 옆면엔 내린 셔터만 — 맞붙은 앞 건물이 흐려지면
  // 옆면에 그려져 있던 줄무늬 차양(그릴 때마다 주사위로 바뀌던 것)이 철문 오른쪽에 파라솔처럼 깨져 비쳤다
  if (b.mafia) return face === 'L' ? 'wall' : k % 3 === 1 ? 'closed' : 'wall';
  if (b.cat === 'ujusae' && b.inb) return onSign ? 'wall' : face === 'R' && k % 3 === 1 ? 'closed' : 'wall'; // 311차
  if (b.cat === 'ujusae') return onSign && k === Math.floor(n / 2) ? 'wooddoor' : 'wood';
  const kd = kindOf(b);
  if (b.old) {
    // 114차 달동네 곁 빌라: 간판 면 가운데는 현관 · 가게(편의점 등)는 유리, 나머지는 벽과 작은 창
    if (onSign && (SHOP_GLASS.has(kd) || SHOP_SHUTTER.has(kd))) return 'glass';
    if (onSign) return k === Math.floor((n - 1) / 2) ? 'lobby' : r() < 0.35 ? 'glass' : 'wall';
    return r() < 0.25 ? 'glass' : 'wall';
  }
  if (b.dx === 2) { // 230차 팜 빌라: 흰 벽 · 간판 면 가운데 나무 대문 · 군데군데 큰 유리창
    if (onSign) return k === Math.floor((n - 1) / 2) ? 'wooddoor' : r() < 0.4 ? 'glass' : 'wall';
    return r() < 0.3 ? 'glass' : 'wall';
  }
  if (b.dx) { // 230차 두바이 마천루 · 상가 받침층: 간판 면은 유리 가게 · 로비, 옆면도 통유리 (셔터 · 차양 없이)
    if (onSign && (LOBBY.has(kd) || b.cat === 'condo' || b.cat === 'hotel' || b.cat === 'office')) return k % 4 === 1 || k % 4 === 2 ? 'lobby' : 'glass';
    if (onSign) return 'glass';
    return r() < 0.85 ? 'glass' : 'wall';
  }
  if (b.ec) {
    // 311차 바바오요: 간판 면은 회랑 안쪽의 유리 가게 · 로비, 가끔 반쯤 내린 셔터. 옆면은 셔터와 벽 (줄무늬 차양은 없다 — 처마가 그늘을 만든다)
    if (onSign && LOBBY.has(kd)) return k % 4 === 1 || k % 4 === 2 ? 'lobby' : 'glass';
    if (onSign) return SHOP_GLASS.has(kd) || k === Math.floor((n - 1) / 2) ? 'glass' : r() < 0.62 ? 'glass' : 'closed';
    const x = r();
    return x < 0.5 ? 'closed' : x < 0.58 ? 'glass' : 'wall';
  }
  if (b.ny) {
    // 187차 뉴욕: 간판 면은 차양 단 가게(가운데 칸) · 통유리 · 로비, 옆면은 벽돌 벽에 가끔 셔터 내린 가게 (방콕처럼 셔터가 줄지어 있지 않게)
    if (onSign && LOBBY.has(kd)) return k % 4 === 1 || k % 4 === 2 ? 'lobby' : 'glass';
    if (onSign && (b.cat === 'condo' || b.cat === 'hotel') && !(b as { pois?: unknown[] }).pois?.length) return k === Math.floor((n - 1) / 2) ? 'lobby' : 'glass';
    if (onSign) return k === Math.floor((n - 1) / 2) && !SHOP_GLASS.has(kd) ? 'shop' : 'glass';
    if (b.cat === 'office' || TOWER.has(kd)) return 'glass';
    const x = r();
    return x < 0.1 ? 'shop' : x < 0.26 ? 'closed' : 'wall';
  }
  if (b.kr) {
    // 57차 강남: 줄무늬 차양(파라솔처럼 보이던 것)과 셔터 없이 — 간판 면은 통유리 가게 · 로비, 옆면은 유리와 석재 벽
    if (onSign) return LOBBY.has(kd) || b.cat === 'office' || b.cat === 'condo' || b.cat === 'hotel' ? (k % 4 === 1 || k % 4 === 2 ? 'lobby' : 'glass') : 'glass';
    if (b.cat === 'office' || TOWER.has(kd)) return 'glass';
    return r() < 0.4 ? 'glass' : 'wall';
  }
  if (onSign && LOBBY.has(kd)) return k % 4 === 1 || k % 4 === 2 ? 'lobby' : 'glass';
  // 줄무늬 차양은 간판 면 가운데 한 칸에만 (모든 칸에 차양을 달면 거리가 차양 숲이 된다)
  const awnBay = k === Math.floor((n - 1) / 2);
  if (onSign && SHOP_GLASS.has(kd)) return 'glass';
  if (onSign && SHOP_SHUTTER.has(kd)) return awnBay ? 'shop' : 'glass';
  if (b.cat === 'office') return onSign ? 'lobby' : 'glass';
  if (b.cat === 'condo' || b.cat === 'hotel') return onSign ? (k % 4 === 1 || k % 4 === 2 ? 'lobby' : 'glass') : 'wall';
  if (onSign && SHOP_GLASS.has(b.cat)) return 'glass';
  if (onSign) return awnBay ? 'shop' : 'glass';
  const x = r();
  return face === 'L' ? (x < 0.08 ? 'shop' : x < 0.55 ? 'closed' : 'wall') : x < 0.05 ? 'shop' : x < 0.5 ? 'closed' : 'wall';
}
function upperKind(b: Building, k: number, f: number, colRand: number): string {
  if (b.dx === 2) return colRand < 0.75 ? 'plain' : 'balcony'; // 230차 팜 빌라
  if (b.dx) { // 230차 두바이: 사무 탑은 통유리 · 주거 탑은 통유리 반 · 유리 난간 발코니 반 (탑마다 한 가지로)
    if (b.cat === 'office' || TOWER.has(kindOf(b))) return 'curtain';
    return hash(b.i0, b.j0) % 100 < 55 ? 'curtain' : colRand < 0.75 ? 'balcony' : 'curtain';
  }
  if (b.old) return colRand < 0.5 ? 'plain' : colRand < 0.78 ? 'balcony' : colRand < 0.9 ? 'ac' : 'wall'; // 114차 달동네 곁 빌라 (커튼월 · 쇠창살 없이)
  if (b.cat === 'office' || TOWER.has(kindOf(b))) return 'curtain';
  if (b.ny) return colRand < 0.08 ? 'wall' : colRand < 0.26 ? 'ac' : 'plain'; // 187차 뉴욕 벽돌 건물: 반듯한 창 · 창에 낀 에어컨 (쇠창살 · 발코니 없이)
  if (b.kr) {
    // 57차 강남: 쇠창살 창 없이 — 커튼월 유리 건물이 많고, 나머지는 반듯한 창 (실외기는 드물게)
    const bh = (hash(b.i0, b.j0) % 100) / 100;
    if (b.cat === 'condo' || b.cat === 'hotel') return colRand < 0.7 ? 'plain' : 'balcony';
    if (bh < 0.38) return 'curtain';
    return colRand < 0.1 ? 'wall' : colRand < 0.18 ? 'ac' : 'plain';
  }
  if (b.cat === 'condo') return colRand < 0.55 ? 'balcony' : colRand < 0.8 ? 'plain' : 'ac';
  if (b.cat === 'hotel') return colRand < 0.6 ? 'plain' : 'ac';
  if (b.ec || b.inb) { const q = (hash(k * 7 + 3, f * 13 + 1) % 100) / 100; return colRand < 0.1 ? 'wall' : colRand < 0.32 ? 'balcony' : q < 0.22 ? 'grille' : q < 0.4 ? 'ac' : 'plain'; } // 311차 바바오요: 줄마다 발코니 · 쇠창살 · 실외기
  if (b.cat === 'ujusae') return 'plain';
  const h = (hash(k * 7 + 3, f * 13 + 1) % 100) / 100;
  if (colRand < 0.12) return 'wall';
  return h < 0.45 ? 'grille' : h < 0.75 ? 'ac' : h < 0.92 ? 'plain' : 'balcony';
}

/** 건물 한 채를 조각으로 조립해 캔버스 한 장에 그린다 (gfx.drawBuilding 과 같은 꼴) */
/** low = '건물 낮추기': 1층(간판 있는 층)과 옥상 난간만 그려 거리가 보이게 */
/** 107차 현실 간판: 방콕은 태국 간판, 서울은 한국 간판 (sign2 = 위층 가게 — 한국은 모퉁이 세로 간판) */
export interface SignOpt {
  style?: 'th' | 'ko' | 'zh' | 'us' | 'ae'; sign2?: string; // 230차 'ae' 두바이: 위 아랍어 · 아래 영어
  /** 165차: 간판 면 가운데 실제로 보이는 구간 (면 시작에서 잰 칸 수) — 겹치거나 맞붙은 건물에 가린 부분에 간판이 걸려 반쯤 잘려 보이던 것 */
  seg?: [number, number];
  /** 165차: 1층만 남긴 그림(내 곁에서 걷어낸 건물) — 옥상 설비(물탱크 · 실외기 · 계단실)는 진짜 옥상에만 있으니 그리지 않는다 */
  cut?: boolean;
}
/** 113차 홍콩 간판 글꼴: 굵은 명조(전통 간판) · 굵은 고딕 (번체 — 홍콩 글꼴이 먼저) */
const ZH_SERIF = "'Noto Serif CJK HK', 'Noto Serif HK', 'Noto Serif CJK TC', 'Noto Serif TC', 'Songti TC', 'PMingLiU', 'MingLiU', 'Noto Serif KR', serif";
const ZH_SANS = "'Noto Sans CJK HK', 'Noto Sans HK', 'PingFang HK', 'PingFang TC', 'Microsoft JhengHei', 'Noto Sans CJK TC', 'Noto Sans TC', 'Noto Sans KR', sans-serif";
const NEON = ['#ff4fa0', '#3fe0ff', '#ff3a30', '#ffd23a', '#4cff8a', '#b46cff'];
const KO_FONT = "'Noto Sans KR', 'Apple SD Gothic Neo', 'Malgun Gothic', 'Noto Sans CJK KR', sans-serif";
/** 230차 두바이 간판 아랍어 글꼴 (기기에 있는 것부터) */
const AR_FONT = "'Noto Naskh Arabic', 'Noto Sans Arabic', 'Geeza Pro', 'Segoe UI', 'Tahoma', sans-serif";
const TH_FONT = "'Noto Sans Thai Looped', 'Noto Sans Thai', Thonburi, 'Leelawadee UI', Tahoma, sans-serif";
export function drawBuildingKit(b: Building, signText: string, night: boolean, low = false, opt: SignOpt = {}) {
  if (b.fr && frb) return b.glass ? drawParisGlass(b, signText, night, low) : drawParisKit(b, signText, night, low); // 164차 유리 건물
  const { i0, j0, w, d } = b;
  const i1 = i0 + w, j1 = j0 + d;
  const nU = low ? 0 : upperFloors(b);
  const roofZ = GPX + nU * UPX;
  const top = roofZ + PPX;
  const r = rng(hash(i0, j0) + 17);
  const kd = kindOf(b);
  const temple = kd === 'place_of_worship' || b.cat === 'worship';
  const faith = temple ? faithOf(b) : null;
  const MX = 36, MT = temple ? 190 : 76, MB = 28;
  const minX = (i0 - j1) * (TW / 2) - MX;
  const topY = (i0 + j0) * (TH / 2) - top - MT;
  const W = (w + d) * (TW / 2) + MX * 2, H = (w + d) * (TH / 2) + top + MT + MB;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  // 29차: 가림 판정(opaqueAt)이 이 그림의 픽셀을 한 번 읽는다 — 그래픽 카드 쪽 캔버스면 읽을 때 크게 멈칫하므로 처음부터 메모리 쪽에 둔다
  const g = c.getContext('2d', { willReadFrequently: true })!;
  const texts = captureText(g); // 175차: 간판 글씨는 3배 판으로 따로 (건물 그림은 1배)
  const img = g.createImageData(W, H);
  const D = img.data;
  const P = (x: number, y: number, z: number): [number, number] => [Math.round((x - y) * (TW / 2) - minX), Math.round((x + y) * (TH / 2) - topY - z)];
  // 건물 색
  const wall = b.cat === 'ujusae' && !b.inb ? '#4a3527' : kindOf(b) === 'place_of_worship' || b.cat === 'worship' ? '#efe9dc' : b.old ? OLD_WALLS[hash(i0 * 3 + 1, j0 * 5 + 2) % OLD_WALLS.length] : b.kr && !b.forest ? KR_WALLS[hash(i0 * 3 + 1, j0 * 5 + 2) % KR_WALLS.length] : b.color;
  const trim = b.cat === 'office' && !b.old ? '#9aa6b2' : b.cat === 'ujusae' && !b.inb ? '#2e2018' : mix(wall, '#f2efe6', 0.45);
  const signCol = signColor(kd);
  const awn = signCol ? mix(signCol, '#000000', 0.05) : AWNINGS[hash(i0, j0) % AWNINGS.length];
  const glass = b.cat === 'office' || TOWER.has(kd) ? (b.kr ? ['#4e7a86', '#3e5e74', '#5a7c8e', '#46566a'][hash(j0, i0) % 4] : '#4e7a86') : b.kr ? '#4e6a7e' : '#4a6070';
  const base = ['#000000', wall, trim, glass, '#c9ccce', '#3b3f44', '#231c17', night ? '#ffe0a0' : '#8a6a48', '#8d98a3', awn, '#ece6d6', '#e4e0d6', '#6b4429', '#8f8a80', '#4a7a3a', ['#c06050', '#c9a24a', '#7aa0c0'][hash(j0, i0) % 3]];
  const pal = base.map((h, k) => (k === 7 && night ? glow(h) : ramp(h)));
  const lit = glow('#f2d58a'), darkGlass = ramp('#1c2430');
  const D32 = new Uint32Array(D.buffer), luts = [lutOf(pal), lutOf(pal, lit), lutOf(pal, darkGlass)]; // 323차
  const put = (key: string, sx: number, sy: number, glassMode: 0 | 1 | 2 = 0) => { const m = bld.meta[key]; if (m) stamp(bld, D32, W, H, m as unknown as number[], sx, sy, luts[glassMode]); };
  const winMode = (): 0 | 1 | 2 => (night ? (r() < 0.45 ? 1 : 2) : 0);
  const topKind = b.cat === 'office' || TOWER.has(kd) ? 'curtain' : 'parapet';
  // 뒤쪽 난간 (안쪽 면) → 지붕 → 옥상 설비 → 앞 두 면
  for (let j = j0; j < j1; j++) { const [x, y] = P(i0, j + 1, roofZ); put(`p-${topKind}-R`, x, y); }
  for (let i = i0; i < i1; i++) { const [x, y] = P(i, j0, roofZ); put(`p-${topKind}-L`, x, y); }
  for (let j = j0; j < j1; j++)
    for (let i = i0; i < i1; i++) { const [x, y] = P(i, j, roofZ); put(`roof-${hash(i, j) % 3}`, x, y); }
  // 앞 두 면: 먼 칸부터 가까운 칸으로, 칸마다 아래층부터
  const leftSign = b.sign === 'left', rightSign = b.sign === 'right';
  const colRand = (k: number, f: Face) => (hash(k * 3 + (f === 'L' ? 1 : 2), i0 + j0) % 1000) / 1000;
  const doorBays: [Face, number, string][] = []; // 204차: 실제 드나드는 칸 (현관 표시를 덧그린다)
  // 오른쪽 면 (x = i1, j 증가 = 가까워짐)
  for (let j = j0; j < j1; j++) {
    const k = j - j0, cr = colRand(k, 'R');
    let [x, y] = P(i1, j + 1, 0);
    const gk = groundKind(b, 'R', k, d, rightSign, r);
    if (isDoorBay(b, 'R', k)) doorBays.push(['R', k, gk]); // 204차
    put(`g-${gk}-R`, x, y, winMode());
    for (let f = 0; f < nU; f++) { [x, y] = P(i1, j + 1, GPX + f * UPX); put(`u-${upperKind(b, k, f, cr)}-R`, x, y, winMode()); }
    [x, y] = P(i1, j + 1, roofZ); put(`p-${topKind}-R`, x, y);
  }
  // 왼쪽 면 (y = j1, i 증가 = 가까워짐)
  for (let i = i0; i < i1; i++) {
    const k = i - i0, cr = colRand(k, 'L');
    let [x, y] = P(i, j1, 0);
    const gk = groundKind(b, 'L', k, w, leftSign, r);
    if (isDoorBay(b, 'L', k)) doorBays.push(['L', k, gk]); // 204차
    put(`g-${gk}-L`, x, y, winMode());
    for (let f = 0; f < nU; f++) { [x, y] = P(i, j1, GPX + f * UPX); put(`u-${upperKind(b, k, f, cr)}-L`, x, y, winMode()); }
    [x, y] = P(i, j1, roofZ); put(`p-${topKind}-L`, x, y);
  }
  g.putImageData(img, 0, 0);
  for (const [f, k, gk] of doorBays) if (gk !== 'shop' && gk !== 'wooddoor') doorMark(g, P, b, f, k, night, !!b.doorsX?.some(([ff, q]) => ff === f && q === k)); // 204차 현관 · 통로 문
  if (b.ny && nU >= 3 && b.cat !== 'office' && !TOWER.has(kd) && !opt.cut) nyFireEscapes(g, P, b, nU); // 187차 뉴욕 비상계단
  if (kd === 'bank' || hasBank(b)) bankFacade(g, P, b, night); // 49차 은행 겉모습
  if ((b.ec || b.inb) && !temple && !opt.cut) { dressEc(g, P, b, nU, night, wall); if (b.inb) dressInb(g, P, b, night, signText || 'Pájaro Cósmico'); } // 311차 바바오요: 회랑 기둥 · 함석지붕 · 빨래
  // 옥상 설비 (색 그대로)
  if (b.cat !== 'ujusae' && !b.ec && !temple && w >= 2 && d >= 2 && !opt.cut) {
    const items: [string, number, number][] = [];
    if (b.cat === 'office' || nU >= 6) items.push(['stair-0', i0 + Math.max(1, w * 0.35), j0 + Math.max(1, d * 0.4)]);
    if (b.cat !== 'office' && !b.kr && !b.zh && !b.ny && !b.dx) items.push(['tank-0', i0 + 0.8 + r() * (w - 1.6), j0 + 0.8 + r() * Math.max(0.1, d * 0.4)]); // 57차: 강남 옥상엔 파란 물탱크가 없다
    for (let n = 0; n < Math.min(3, Math.floor((w * d) / 12)); n++) items.push(['acbox-0', i0 + 0.6 + r() * (w - 1.2), j0 + 0.6 + r() * (d - 1.2)]);
    items.sort((a, c2) => a[1] + a[2] - (c2[1] + c2[2]));
    for (const [key, x, y] of items) {
      const m = props.meta[key];
      if (!m) continue;
      const [px, py] = P(x, y, roofZ);
      g.drawImage(props.img, m[0], m[1], m[2], m[3], px + m[4], py + m[5], m[2], m[3]);
    }
    // 187차 뉴욕: 옥상의 나무 물탱크 (네 다리 위 둥근 통 · 쇠테 · 원뿔 지붕) — 사무 빌딩 · 낮은 집은 없다
    if (b.ny && b.cat !== 'office' && !TOWER.has(kd) && nU >= 4 && w >= 3 && d >= 3 && hash(i0 + 5, j0 + 9) % 3 !== 0) nyWaterTower(g, P, i0 + 0.9 + r() * (w - 1.8), j0 + 0.9 + r() * (d - 1.8), roofZ, night);
    // 앞 난간이 설비 아래를 가린다
    // 323차: 그림을 통째로 읽고 되돌려 놓지 않는다 — 난간이 지나는 가로 띠만
    const rail: [string, number, number][] = [];
    for (let j = j0; j < j1; j++) { const [x, y] = P(i1, j + 1, roofZ); rail.push([`p-${topKind}-R`, x, y]); }
    for (let i = i0; i < i1; i++) { const [x, y] = P(i, j1, roofZ); rail.push([`p-${topKind}-L`, x, y]); }
    let ya = H, yb = 0;
    for (const [k, , y] of rail) { const m = bld.meta[k]; if (m) { ya = Math.min(ya, y + m[5]); yb = Math.max(yb, y + m[5] + m[3]); } }
    ya = Math.max(0, ya); yb = Math.min(H, yb);
    if (yb > ya) {
      const img2 = g.getImageData(0, ya, W, yb - ya);
      for (const [k, x, y] of rail) putTo(img2.data, W, yb - ya, k, x, y - ya, pal);
      g.putImageData(img2, 0, ya);
    }
  }
  if (faith === 'church') churchRoof(g, P, i0, j0, w, d, roofZ);
  else if (faith === 'mosque' || faith === 'sikh') domeRoof(g, P, i0, j0, w, d, roofZ, faith);
  else if (temple) templeRoof(g, P, i0, j0, w, d, roofZ);
  // 간판 (가게 이름) — 1층 처마 띠에 기울여 붙인다 · 107차: 현실은 그 나라 글자와 그 나라 간판 모양으로
  if (b.sign && b.cat !== 'ujusae' && signText) {
    const left = b.sign === 'left';
    const full = left ? w : d;
    // 165차: 보이는 구간만 간판 면으로 (sa · sb) — 겹친 건물이 없으면 면 전체
    const [sa, sb] = opt.seg && opt.seg[1] - opt.seg[0] >= 1.5 ? opt.seg : [0, full];
    const span = sb - sa;
    const A = (s: number, z: number) => (left ? P(i0 + sa + s, j1, z) : P(i1, j1 - sa - s, z));
    const quad = (pts: [number, number][], fill: string) => { g.beginPath(); g.moveTo(...pts[0]); for (const p of pts.slice(1)) g.lineTo(...p); g.closePath(); g.fillStyle = fill; g.fill(); };
    const band = (s0: number, s1: number, z0: number, z1: number, fill: string) => quad([A(s0, z1), A(s1, z1), A(s1, z0), A(s0, z0)], fill);
    /** 면을 따라 기울여 글자를 쓴다 (s = 가운데, z = 글자 밑줄 높이) */
    const write = (s: number, z: number, text: string, font: string, fill: string, room: number, size: number, minSize: number, stroke?: string, glow?: string) => {
      const [sx, sy] = A(s, z);
      g.save();
      g.translate(sx, sy);
      g.transform(1, left ? 0.5 : -0.5, 0, 1, 0, 0);
      let fs = size; g.font = font.replace('{fs}', String(fs));
      while (fs > minSize && g.measureText(text).width > room) { fs -= 1; g.font = font.replace('{fs}', String(fs)); }
      text = shortName(g, text, room); if (!text) { g.restore(); return; }
      g.textAlign = 'center';
      if (glow) { g.shadowColor = glow; g.shadowBlur = 6; }
      if (stroke) { g.lineJoin = 'round'; g.lineWidth = 2.4; g.strokeStyle = stroke; g.strokeText(text, 0, 0); }
      else { g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillText(text, 1, 1); }
      g.fillStyle = fill; g.fillText(text, 0, 0);
      g.restore();
    };
    const col = signCol ?? '#a0582f';
    const hs = hash(i0 + 3, j0 + 11);
    if (opt.style === 'ko') {
      // 한국 간판: 가게 앞면을 꽉 채운 가로 상자 간판 — 진한 바탕 · 흰 안쪽 테 · 아주 굵은 고딕 · 왼쪽에 둥근 상표 자리 · 밤이면 LED처럼 빛난다
      const s0 = 0.06, s1 = span - 0.06, z0 = GPX - 24, z1 = GPX - 3;
      const base = night ? mix(col, '#ffffff', 0.12) : mix(col, '#000000', 0.08), text = hs % 3 === 0 && /restaurant|fast_food|food_court|bar|pub|cafe|bakery/.test(kd) ? '#ffe14a' : '#ffffff';
      if (night) { band(s0 - 0.12, s1 + 0.12, z0 - 5, z1 + 5, 'rgba(255,250,235,0.10)'); band(s0 - 0.06, s1 + 0.06, z0 - 2.5, z1 + 2.5, 'rgba(255,250,235,0.16)'); } // 밤: 속에 불 켠 상자 간판
      band(s0 - 0.03, s1 + 0.03, z0 - 1.5, z1 + 1.5, '#121214');
      band(s0, s1, z0, z1, base);
      band(s0, s1, z1 - 3, z1, mix(base, '#ffffff', 0.18));
      band(s0 + 0.08, s1 - 0.08, z1 - 4.5, z1 - 3.6, 'rgba(255,255,255,0.75)'); band(s0 + 0.08, s1 - 0.08, z0 + 2.6, z0 + 3.5, 'rgba(255,255,255,0.75)');
      // 상표 자리: 흰 동그라미 · 가운데 색 점
      const lx = s0 + 0.42, [cx, cy] = A(lx, (z0 + z1) / 2);
      g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(cx, cy, 5.2, 5.6, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = base; g.beginPath(); g.ellipse(cx, cy, 2.6, 2.9, 0, 0, Math.PI * 2); g.fill();
      const room = (s1 - s0 - 0.8) * SIGN_TILE - 6;
      write(s0 + 0.8 + (s1 - s0 - 0.8) / 2, z0 + 5.5, signText, `900 {fs}px ${KO_FONT}`, text, room, 14, 8, 'rgba(10,10,14,0.55)', night ? (text === '#ffffff' ? 'rgba(255,255,255,0.9)' : 'rgba(255,225,74,0.9)') : undefined);
      // 위층 가게: 모퉁이 세로 간판 (흰 바탕 · 색 글자 — 한 글자씩 위로)
      const v = (opt.sign2 ?? '').replace(/\s+/g, '');
      if (v && nU >= 1) {
        const chars = [...v].slice(0, Math.min(5, Math.floor((nU * UPX - 12) / 11)));
        if (chars.length >= 2) {
          const vs1 = span - 0.08, vs0 = vs1 - 0.34, vz0 = GPX + 6, vz1 = vz0 + chars.length * 11 + 6;
          const vcol = mix(signColor(kd) ?? '#2f5d8f', '#000000', 0.1);
          band(vs0 - 0.03, vs1 + 0.03, vz0 - 1.5, vz1 + 1.5, '#121214');
          band(vs0, vs1, vz0, vz1, night ? '#fffdf0' : '#f4f2ea');
          band(vs0, vs1, vz1 - 3, vz1, vcol);
          chars.forEach((ch, k) => write((vs0 + vs1) / 2, vz1 - 6 - (k + 1) * 11 + 2, ch, `900 {fs}px ${KO_FONT}`, vcol, 40, 10, 10));
        }
      }
    } else if (opt.style === 'zh') {
      // 113차 홍콩 간판: 가게 앞 가로 간판(한자 크게 · 영어 작게) + 절반쯤은 위층에서 길 쪽으로 튀어나온 세로 간판(네온 — 밤이면 관이 빛난다)
      const s0 = 0.08, s1 = span - 0.08, z0 = GPX - 27, z1 = GPX - 3;
      const PAL: [string, string, string][] = [['#b3261e', '#ffe9a8', '#ffd76a'], ['#1d4f36', '#f6edd2', '#e8c35a'], ['#1d2c5a', '#ffffff', '#f2c230'], ['#f2c230', '#b3261e', '#5a1010'], ['#f6f1e4', '#b3261e', '#1d2c5a'], ['#141414', '#e8c35a', '#f6edd2'], ['#7a1c2e', '#fff2d0', '#f6c66a']];
      const ha = Math.abs(hs), [bg, ink, ink2] = PAL[ha % PAL.length];
      if (night) { band(s0 - 0.1, s1 + 0.1, z0 - 4, z1 + 4, 'rgba(255,240,210,0.10)'); }
      band(s0 - 0.03, s1 + 0.03, z0 - 1.5, z1 + 1.5, '#16110e');
      band(s0, s1, z0, z1, night ? mix(bg, '#ffffff', 0.1) : bg);
      band(s0, s1, z1 - 2, z1, mix(bg, '#ffffff', 0.22));
      const font = ha % 3 === 1 ? ZH_SANS : ZH_SERIF;
      const en = (opt.sign2 ?? '').trim(), hasZh = /[\u3400-\u9FFF]/.test(signText);
      // 318차: 길 쪽으로 튀어나온 세로 간판이 가로 간판의 글씨를 덮던 것 — 넓은 가게는 글씨를 비켜 쓰고 · 좁은 가게는 세로 간판을 더 높이 (자리가 없으면 달지 않는다)
      const chars = [...signText.replace(/[^\u3400-\u9FFF]/g, '')].slice(0, Math.min(5, Math.max(0, Math.floor((nU * UPX - 16) / 15))));
      let vert = chars.length >= 2 && ha % 3 !== 0 && span >= 2, vUp = 0;
      if (vert && span < 3.6) { if (nU * UPX >= chars.length * 15 + 50) vUp = 28; else vert = false; }
      const cut = vert && !vUp ? 1.3 : 0, sm = (s0 + s1 - cut) / 2;
      const room = (s1 - s0 - cut) * SIGN_TILE - 8;
      if (en && hasZh) {
        write(sm, z0 + 10, signText, `900 {fs}px ${font}`, ink, room, 14, 8, undefined, night ? 'rgba(255,230,160,0.8)' : undefined);
        write(sm, z0 + 3.5, en.toUpperCase(), `700 {fs}px 'Helvetica Neue', Arial, sans-serif`, ink2, room, 6, 5);
      } else if (en) { // 영어 간판: 영어 크게 · 한자 업종 작게
        write(sm, z0 + 10, signText, `800 {fs}px 'Helvetica Neue', Arial, sans-serif`, ink, room, 12, 7, undefined, night ? 'rgba(255,230,160,0.8)' : undefined);
        write(sm, z0 + 3.5, en, `700 {fs}px ${ZH_SANS}`, ink2, room, 7, 5);
      } else write(sm, z0 + 6, signText, `900 {fs}px ${font}`, ink, room, 15, 8, undefined, night ? 'rgba(255,230,160,0.8)' : undefined);
      // 길 쪽으로 튀어나온 세로 간판 (한자만 · 위층이 있는 건물의 절반쯤)
      if (vert) {
        const out = 0.86, bz0 = GPX + 10 + vUp, bz1 = bz0 + chars.length * 15 + 10;
        const Bq = (t: number, z: number): [number, number] => (left ? P(i0 + sb - 0.45, j1 + t, z) : P(i1 + t, j1 - sa - 0.45, z)); // 앞 모서리 곁에서 길 쪽으로 (165차: 보이는 구간의 끝)
        const bquad = (t0: number, t1: number, za: number, zb: number, fill: string) => quad([Bq(t0, zb), Bq(t1, zb), Bq(t1, za), Bq(t0, za)], fill);
        const nc = NEON[(ha >>> 2) % NEON.length], plate = ['#f6f1e4', '#b3261e', '#141414', '#f2c230'][(ha >>> 3) % 4];
        const txt = plate === '#f6f1e4' ? '#b3261e' : plate === '#f2c230' ? '#7a1010' : plate === '#141414' ? nc : '#ffe9a8';
        // 받침 쇠막대 두 개 (벽에서 간판으로)
        for (const zz of [bz0 + 4, bz1 - 4]) { const a = Bq(0, zz), b2 = Bq(out, zz); g.strokeStyle = '#2a2622'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(...a); g.lineTo(...b2); g.stroke(); }
        bquad(0.12 - 0.02, out + 0.02, bz0 - 1.5, bz1 + 1.5, '#16110e');
        bquad(0.12, out, bz0, bz1, night && plate === '#141414' ? '#0c0a0a' : night ? mix(plate, '#ffffff', 0.08) : plate);
        if (night) { // 네온관: 테두리가 빛난다
          g.save(); g.shadowColor = nc; g.shadowBlur = 8; g.strokeStyle = nc; g.lineWidth = 1.6;
          const c4 = [Bq(0.17, bz1 - 3), Bq(out - 0.05, bz1 - 3), Bq(out - 0.05, bz0 + 3), Bq(0.17, bz0 + 3)];
          g.beginPath(); g.moveTo(...c4[0]); for (const q of c4.slice(1)) g.lineTo(...q); g.closePath(); g.stroke(); g.restore();
        } else { const c4 = [Bq(0.17, bz1 - 3), Bq(out - 0.05, bz1 - 3), Bq(out - 0.05, bz0 + 3), Bq(0.17, bz0 + 3)]; g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 1; g.beginPath(); g.moveTo(...c4[0]); for (const q of c4.slice(1)) g.lineTo(...q); g.closePath(); g.stroke(); }
        chars.forEach((ch, k) => {
          const [cx, cy] = Bq((0.12 + out) / 2, bz1 - 8 - k * 15 - 4);
          g.save(); g.translate(cx, cy); g.transform(1, left ? -0.5 : 0.5, 0, 1, 0, 0);
          g.font = `900 12px ${ZH_SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle';
          if (night) { g.shadowColor = nc; g.shadowBlur = 6; g.fillStyle = plate === '#141414' ? nc : txt; } else g.fillStyle = txt;
          g.fillText(ch, 0, 0); g.restore();
        });
      }
    } else if (opt.style === 'th') {
      // 태국 간판: 금테 두른 띠 · 양 끝에 불꽃 모양 장식(끄녹) · 둥근 태국 글씨. 절반은 밝은 바탕(크림 · 노랑)에 색 글자, 절반은 색 바탕에 흰 글자
      const s0 = 0.15, s1 = Math.min(span - 0.15, Math.max(2.4, Math.min(span, 4.8))), z0 = GPX - 23, z1 = GPX - 4;
      const light = hs % 2 === 0, bg = light ? (hs % 4 === 0 ? '#f6e27a' : '#f8f0d8') : mix(col, '#ffffff', 0.08), gold = '#e2b23c';
      // 끄녹: 양 끝의 뾰족한 금빛 장식
      for (const [sa, dir] of [[s0, -1], [s1, 1]] as const) {
        const tip = A(sa + dir * 0.3, (z0 + z1) / 2), up = A(sa, z1 + 1), dn = A(sa, z0 - 1), mid = A(sa + dir * 0.14, (z0 + z1) / 2 + 3);
        quad([up, mid, tip, A(sa + dir * 0.12, (z0 + z1) / 2 - 3), dn], '#1d1712');
        quad([A(sa, z1 - 1), A(sa + dir * 0.12, (z0 + z1) / 2 + 2), A(sa + dir * 0.25, (z0 + z1) / 2), A(sa + dir * 0.1, (z0 + z1) / 2 - 2), A(sa, z0 + 1)], gold);
      }
      band(s0, s1, z0 - 1, z1 + 1, '#1d1712');
      band(s0, s1, z0, z1, bg);
      band(s0 + 0.05, s1 - 0.05, z1 - 2.2, z1 - 1.2, gold); band(s0 + 0.05, s1 - 0.05, z0 + 1.2, z0 + 2.2, gold);
      if (!light) band(s0, s1, z1 - 1.2, z1, mix(bg, '#ffffff', 0.3));
      const ink = light ? mix(col, '#000000', 0.25) : '#ffffff';
      write((s0 + s1) / 2, z0 + 5, signText, `700 {fs}px ${TH_FONT}`, ink, (s1 - s0) * SIGN_TILE - 10, 12, 7, light ? undefined : 'rgba(20,10,4,0.5)');
      if (night) { // 밤: 간판 아래 알전구 줄 (작은 빛 무리)
        for (let s = s0 + 0.2; s < s1 - 0.1; s += 0.38) {
          const [bx, by] = A(s, z0 - 3);
          const rg = g.createRadialGradient(bx, by, 0, bx, by, 5); rg.addColorStop(0, 'rgba(255,214,120,0.55)'); rg.addColorStop(1, 'rgba(255,214,120,0)');
          g.fillStyle = rg; g.fillRect(bx - 5, by - 5, 10, 10);
          g.fillStyle = '#fff2c4'; g.fillRect(Math.round(bx) - 1, Math.round(by) - 1, 2, 2);
        }
      }
    } else if (opt.style === 'ae') {
      // 230차 두바이 간판: 금속 테를 두른 글자 상자 — 위는 아랍어(영어만큼 크게 · 법이 그렇다), 아래는 영어. 셋에 둘은 짙은 판에 금빛 · 흰 글자, 하나는 흰 판에 색 글자
      const s0 = 0.12, s1 = Math.min(span - 0.12, Math.max(2.4, Math.min(span, 5))), z0 = GPX - 27, z1 = GPX - 3;
      const dark = hs % 3 !== 0, bg = dark ? ['#1e2226', '#2a2420', '#14283a', '#33261a'][hs % 4] : '#f4f0e6', ink = dark ? ['#e8c872', '#f4f0e6', '#d8b060'][hs % 3] : mix(col, '#000000', 0.35);
      quad([A(s0, z1 + 1), A(s1, z1 + 1), A(s1, z0 - 1), A(s0, z0 - 1)], '#9a948c');
      quad([A(s0, z1), A(s1, z1), A(s1, z0), A(s0, z0)], night && dark ? mix(bg, '#000000', 0.2) : bg);
      quad([A(s0, z0 + 11.5), A(s1, z0 + 11.5), A(s1, z0 + 11), A(s0, z0 + 11)], dark ? 'rgba(232,200,114,0.35)' : mix(col, '#ffffff', 0.4));
      const glowC = night ? (dark ? 'rgba(255,222,150,0.8)' : undefined) : undefined;
      if (opt.sign2) write((s0 + s1) / 2, z0 + 13.5, opt.sign2, `700 {fs}px ${AR_FONT}`, ink, (s1 - s0) * SIGN_TILE - 10, 10, 7, undefined, glowC);
      write((s0 + s1) / 2, z0 + 3, signText, '600 {fs}px sans-serif', ink, (s1 - s0) * SIGN_TILE - 10, opt.sign2 ? 8 : 10, 6, undefined, glowC);
    } else if (opt.style === 'us') {
      // 187차 뉴욕 차양 간판: 가게 앞을 덮는 천 차양(앞으로 기울어 나온 윗면 · 늘어진 앞단) — 앞단에 흰 글씨, 헌책방은 붉은 차양
      const s0 = 0.08, s1 = Math.min(span - 0.08, Math.max(2.4, Math.min(span, 6))), zt = GPX - 6, zb = GPX - 22, out = 0.42;
      const awnCol = b.nybooks ? '#9c1e1e' : ['#1f3f2e', '#7a1d22', '#1e2c4e', '#2a2a2e', '#5a2a4a', '#8a5a1e'][hs % 6];
      const B2 = (s: number, z: number, o: number) => (left ? P(i0 + sa + s, j1 + o, z) : P(i1 + o, j1 - sa - s, z));
      // 윗면 (벽에서 앞으로 내려오는 천)
      quad([B2(s0, zt + 2, 0), B2(s1, zt + 2, 0), B2(s1, zb + 6, out), B2(s0, zb + 6, out)], mix(awnCol, '#000000', 0.12));
      quad([B2(s0, zt, 0), B2(s1, zt, 0), B2(s1, zb + 7, out - 0.02), B2(s0, zb + 7, out - 0.02)], awnCol);
      if (hs % 3 === 1) for (let s = s0 + 0.2; s < s1 - 0.1; s += 0.4) quad([B2(s, zt, 0), B2(s + 0.2, zt, 0), B2(s + 0.2, zb + 7, out - 0.02), B2(s, zb + 7, out - 0.02)], mix(awnCol, '#f2ede0', 0.75)); // 줄무늬 천 (셋에 하나)
      // 앞단 (늘어진 띠) · 글씨
      quad([B2(s0, zb + 7, out), B2(s1, zb + 7, out), B2(s1, zb - 1, out), B2(s0, zb - 1, out)], mix(awnCol, '#000000', 0.25));
      quad([B2(s0, zb + 6, out), B2(s1, zb + 6, out), B2(s1, zb, out), B2(s0, zb, out)], awnCol);
      const [tx0, ty0] = B2((s0 + s1) / 2, zb + 1, out);
      g.save(); g.translate(tx0, ty0); g.transform(1, left ? 0.5 : -0.5, 0, 1, 0, 0);
      let fs = 9; g.font = `700 ${fs}px Georgia, 'Times New Roman', serif`; const room = (s1 - s0) * SIGN_TILE - 8;
      let txt = signText.toUpperCase(); while (fs > 6 && g.measureText(txt).width > room) { fs -= 1; g.font = `700 ${fs}px Georgia, 'Times New Roman', serif`; }
      txt = shortName(g, txt, room);
      g.textAlign = 'center'; g.fillStyle = night ? '#fff6dc' : '#f8f4ea'; g.fillText(txt, 0, 0); g.restore();
      // 밤: 차양 밑 진열창 불빛
      if (night) { const [lx, ly] = B2((s0 + s1) / 2, GPX - 40, 0.1); const rg = g.createRadialGradient(lx, ly, 0, lx, ly, 26); rg.addColorStop(0, 'rgba(255,220,150,0.28)'); rg.addColorStop(1, 'rgba(255,220,150,0)'); g.fillStyle = rg; g.fillRect(lx - 26, ly - 26, 52, 52); }
    } else {
      const z0 = GPX - 22, z1 = GPX - 5;
      const s0 = 0.15, s1 = Math.min(span - 0.15, Math.max(2.2, Math.min(span, 4.5)));
      quad([A(s0, z1 + 1), A(s1, z1 + 1), A(s1, z0 - 1), A(s0, z0 - 1)], '#1d1712');
      quad([A(s0, z1), A(s1, z1), A(s1, z0), A(s0, z0)], col);
      quad([A(s0, z1), A(s1, z1), A(s1, z1 - 2), A(s0, z1 - 2)], mix(col, '#ffffff', 0.3));
      write((s0 + s1) / 2, z0 + 4, signText, '700 {fs}px sans-serif', night ? '#fff6d8' : '#fffaf0', (s1 - s0) * SIGN_TILE - 8, 11, 7);
    }
  }
  if (b.mafia) mafiaDoor(g, P, i0 + w / 2, j1, night); // 100차 간판 없는 사무실의 철문
  if ((b as { inst?: string }).inst) { // 277차 명월빌딩: 버려진 건물 — 위로 갈수록 짙은 그을음 · 세로 물 자국 · 불 꺼진 창 (찾기 전에도 그렇게 보인다)
    g.save(); g.globalCompositeOperation = 'source-atop';
    const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, 'rgba(12,10,8,0.62)'); gr.addColorStop(0.55, 'rgba(12,10,8,0.36)'); gr.addColorStop(1, 'rgba(12,10,8,0.16)');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    for (let q = 0; q < 16; q++) { const x = r() * W, wd = 1 + r() * 2.5, y0 = r() * H * 0.55; g.fillStyle = 'rgba(34,26,18,0.3)'; g.fillRect(Math.round(x), Math.round(y0), Math.round(wd), Math.round(22 + r() * 64)); }
    g.restore();
  }
  return { canvas: c, x: minX, y: topY, txt: textLayer(texts, TEXT_K, 32) };
}
// ───────────────────────── 187차 뉴욕: 비상계단 · 옥상 나무 물탱크 ─────────────────────────
type PFn = (x: number, y: number, z: number) => [number, number];
/** 비상계단: 앞면(+j)과 옆면(+i)의 몇 칸 — 층마다 쇠 발판 · 난간 · 다음 층으로 비스듬한 사다리 (2층부터 위까지) */
function nyFireEscapes(g: CanvasRenderingContext2D, P: PFn, b: Building, nU: number) {
  const { i0, j0, w, d } = b, i1 = i0 + w, j1 = j0 + d;
  const iron = '#18181b', ironL = '#3a3a40', ironS = 'rgba(0,0,0,0.22)';
  const line = (a: [number, number], c: [number, number], col: string, lw = 1) => { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.moveTo(a[0] + 0.5, a[1] + 0.5); g.lineTo(c[0] + 0.5, c[1] + 0.5); g.stroke(); };
  const poly = (pts: [number, number][], col: string) => { g.fillStyle = col; g.beginPath(); g.moveTo(...pts[0]); for (const p of pts.slice(1)) g.lineTo(...p); g.closePath(); g.fill(); };
  const h = (a: number, c: number) => { let x = (a * 374761393 + c * 668265263) | 0; x = Math.imul(x ^ (x >>> 13), 1274126177); return ((x ^ (x >>> 16)) >>> 0) % 1000; };
  const faces: ('L' | 'R')[] = [];
  if (w >= 3) faces.push('L');
  if (d >= 4 && h(i0, j0) % 2 === 0) faces.push('R');
  for (const face of faces) {
    const n = face === 'L' ? w : d;
    const a = Math.max(0.3, Math.min(n - 2.3, 0.5 + (h(i0 + 3, j0 + (face === 'L' ? 1 : 2)) % 100) / 100 * (n - 2.6))), len = Math.min(2, n - a - 0.2);
    const Q = (s: number, z: number, o: number): [number, number] => (face === 'L' ? P(i0 + s, j1 + o, z) : P(i1 + o, j1 - s, z));
    const o = 0.34;
    for (let f = 1; f < nU; f++) {
      const z = GPX + f * UPX + 1;
      poly([Q(a, z - 2, o), Q(a + len, z - 2, o), Q(a + len, z - 2, 0), Q(a, z - 2, 0)], ironS);
      poly([Q(a, z, 0), Q(a + len, z, 0), Q(a + len, z, o), Q(a, z, o)], iron);
      line(Q(a, z + 1, o), Q(a + len, z + 1, o), ironL);
      line(Q(a, z + 12, o), Q(a + len, z + 12, o), iron); // 난간
      for (let s = a; s <= a + len + 0.01; s += 0.25) line(Q(s, z, o), Q(s, z + 12, o), iron);
      line(Q(a, z + 12, o), Q(a, z + 12, 0), iron); line(Q(a + len, z + 12, o), Q(a + len, z + 12, 0), iron);
      // 다음 층으로 오르는 사다리 (번갈아 기울기)
      if (f < nU - 1) { const [sa, sb] = f % 2 ? [a + 0.15, a + len - 0.35] : [a + len - 0.15, a + 0.35]; line(Q(sa, z, o - 0.1), Q(sb, z + UPX, o - 0.1), iron, 2); for (let t = 0.15; t < 1; t += 0.17) { const s = sa + (sb - sa) * t, zz = z + UPX * t; line(Q(s - 0.05, zz, o - 0.16), Q(s + 0.05, zz, o - 0.04), ironL); } }
    }
    // 맨 아래 발판의 접힌 사다리
    const z1 = GPX + UPX + 1; line(Q(a + len - 0.2, z1, o - 0.05), Q(a + len - 0.2, z1 - 34, o - 0.05), iron, 2); line(Q(a + len - 0.05, z1, o - 0.05), Q(a + len - 0.05, z1 - 34, o - 0.05), iron, 2);
    for (let zz = z1 - 6; zz > z1 - 34; zz -= 6) line(Q(a + len - 0.2, zz, o - 0.05), Q(a + len - 0.05, zz, o - 0.05), iron);
  }
}
/** 옥상 나무 물탱크: 쇠 다리 넷 · 나무 통(세로 판자 · 쇠테 둘) · 원뿔 지붕 · 밤엔 어두운 실루엣 */
function nyWaterTower(g: CanvasRenderingContext2D, P: PFn, x: number, y: number, roofZ: number, night: boolean) {
  const [cx, cy] = P(x, y, roofZ);
  const rx = 13, ry = 6.5, legH = 16, bodyH = 30;
  const dim = (c: string) => (night ? mix(c, '#101420', 0.55) : c);
  const wood = dim('#7a5638'), woodD = dim('#5a3e26'), woodL = dim('#9a7450'), hoop = dim('#2a2624'), roof = dim('#3a3430'), roofL = dim('#5a524a');
  g.fillStyle = 'rgba(0,0,0,0.25)'; g.beginPath(); g.ellipse(cx, cy, rx + 3, ry + 1.5, 0, 0, Math.PI * 2); g.fill();
  g.strokeStyle = dim('#24221f'); g.lineWidth = 2;
  for (const [dx, dy] of [[-rx + 3, -1], [rx - 3, -1], [-4, ry - 1], [4, -ry + 1]]) { g.beginPath(); g.moveTo(cx + dx, cy + dy); g.lineTo(cx + dx * 0.9, cy + dy - legH); g.stroke(); }
  g.lineWidth = 1; g.beginPath(); g.moveTo(cx - rx + 3, cy - legH * 0.5); g.lineTo(cx + rx - 3, cy - legH * 0.5); g.stroke();
  const by = cy - legH; // 통 밑
  g.fillStyle = woodD; g.beginPath(); g.ellipse(cx, by, rx, ry, 0, 0, Math.PI); g.fill();
  g.fillStyle = wood; g.fillRect(cx - rx, by - bodyH, rx * 2, bodyH);
  for (let k = -rx + 2; k < rx; k += 3) { g.fillStyle = k < -rx / 3 ? woodL : k > rx / 2 ? woodD : wood; g.fillRect(cx + k, by - bodyH, 1, bodyH); }
  g.fillStyle = woodD; g.fillRect(cx + rx * 0.55, by - bodyH, rx * 0.45, bodyH);
  for (const t of [0.22, 0.72]) { g.strokeStyle = hoop; g.lineWidth = 1.5; g.beginPath(); g.ellipse(cx, by - bodyH * t, rx, ry, 0, 0, Math.PI); g.stroke(); }
  const ty = by - bodyH;
  g.fillStyle = woodL; g.beginPath(); g.ellipse(cx, ty, rx, ry, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = roof; g.beginPath(); g.moveTo(cx - rx - 1, ty); g.lineTo(cx, ty - 15); g.lineTo(cx + rx + 1, ty); g.ellipse(cx, ty, rx + 1, ry, 0, 0, Math.PI); g.fill();
  g.fillStyle = roofL; g.beginPath(); g.moveTo(cx - rx - 1, ty); g.lineTo(cx, ty - 15); g.lineTo(cx - 2, ty + 2); g.closePath(); g.fill();
  g.fillStyle = hoop; g.fillRect(cx - 1, ty - 18, 2, 4);
}
// ───────────────────────── 160차 파리: 오스만 양식 건물 ─────────────────────────
// 구운 조각(frbld): 1층+중이층 · 위층 다섯(1층 창 · 귀족층 발코니 · 창 · 창 · 5층 발코니) · 처마 돌림띠 · 지붕창. 망사르드 지붕은 면으로 그린다.
const FR_FASCIA = ['#1f3a2e', '#26272b', '#3b1d22', '#1d2b44', '#3e3326', '#2c3b3a'];
const FR_AWN = ['#a3202a', '#a3202a', '#8c1d24', '#1f4a35', '#a3202a', '#20304e']; // 161차: 샹젤리제 사진처럼 붉은 차양이 많게
const FR_DOOR = ['#24382c', '#3a1f1d', '#1e2738', '#2b2622', '#33302a'];
const FR_UPS = ['frwin', 'frnoble', 'frwin', 'frwin', 'frtop'];
const FR_SERIF = "'Cormorant Garamond', 'Playfair Display', Didot, 'Bodoni 72', 'Libre Baskerville', Georgia, 'Noto Serif', 'Times New Roman', serif";
/** 1층 칸 종류: 간판 면은 가게(가끔 큰 아치 · 카페), 대문 하나 · 옆면은 가게 · 벽 · 대문. 폭동 흔적(riot)은 판자 · 불탄 가게 */
function frGround(b: Building, face: Face, k: number, n: number, onSign: boolean, r: () => number): string {
  const riot = (b as { riot?: number }).riot ?? 0, kd = kindOf(b);
  // 174차: 문은 실제로 드나드는 칸 하나에만 (zone.ts parisDoors) — 예전엔 면마다 무작위 칸에 문을 그려 문 아이콘 · 간판과 어긋났다
  if (b.doorsX?.some(([f, q]) => f === face && q === k)) return 'frdoor'; // 204차: 뒤 건물로 들어가는 통로 문
  if (b.frDoor !== undefined) { if (b.frDoor && b.frDoor[0] === face && b.frDoor[1] === k) return 'frdoor'; }
  else { const doorAt = n >= 3 ? (hash(b.i0 + (face === 'L' ? 1 : 7), b.j0) % Math.max(1, n - 2)) + 1 : -1; if (k === doorAt) return 'frdoor'; }
  const x = r();
  if (riot === 2 && (onSign || face === 'L') && x < 0.45) return 'frburnt';
  if (riot && (onSign || face === 'L') && x < (riot === 2 ? 0.7 : 0.32)) return 'frboard';
  if (onSign && (kd === 'cafe' || kd === 'restaurant' || kd === 'bar' || kd === 'pub') && Math.abs(k - (n - 1) / 2) < 1.6) return 'frcafe';
  if (onSign || face === 'L') return n >= 4 && (k % 3 === 1) && hash(b.i0, b.j0 + 3) % 3 === 0 ? 'frlux' : 'frshop';
  return x < 0.45 ? 'frwall' : x < 0.85 ? 'frshop' : 'frlux';
}
function drawParisKit(b: Building, signText: string, night: boolean, low: boolean) {
  const { i0, j0, w, d } = b;
  const i1 = i0 + w, j1 = j0 + d;
  const nU = low ? 0 : upperFloors(b);
  const roofZ = GPX + nU * UPX;
  const MH = nU ? FR_MANSARD : 0;
  const top = roofZ + PPX + MH;
  const r = rng(hash(i0, j0) + 17);
  const MX = 36, MT = 76, MB = 28;
  const minX = (i0 - j1) * (TW / 2) - MX;
  const topY = (i0 + j0) * (TH / 2) - top - MT;
  const W = (w + d) * (TW / 2) + MX * 2, H = (w + d) * (TH / 2) + top + MT + MB;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d', { willReadFrequently: true })!;
  const texts = captureText(g); // 175차: 간판 글씨는 3배 판으로 따로 (건물 그림은 1배)
  const img = g.createImageData(W, H);
  const D = img.data;
  const P = (x: number, y: number, z: number): [number, number] => [Math.round((x - y) * (TW / 2) - minX), Math.round((x + y) * (TH / 2) - topY - z)];
  const hs = hash(i0 + 5, j0 + 9);
  const wall = b.color && /^#/.test(b.color) ? b.color : '#e2d5bb';
  const trim = mix(wall, '#f6f0e2', 0.38);
  const base = ['#000000', wall, trim, '#2f3a45', '#ece8de', '#1d2023', '#171311', night ? '#ffd79a' : '#6e5238', '#c4a273', FR_AWN[hs % FR_AWN.length], '#efe7d2', '#e4e0d6', FR_DOOR[(hs >>> 3) % FR_DOOR.length], '#8a96a2', '#4a6e3a', FR_FASCIA[(hs >>> 5) % FR_FASCIA.length]];
  const pal = base.map((h, k) => (k === 7 && night ? glow(h) : ramp(h)));
  const lit = glow('#f6d28e'), darkGlass = ramp('#161d26');
  const A = frb!;
  const D32 = new Uint32Array(D.buffer), luts = [lutOf(pal), lutOf(pal, lit), lutOf(pal, darkGlass)]; // 323차
  const put = (key: string, sx: number, sy: number, glassMode: 0 | 1 | 2 = 0) => { const m = A.meta[key]; if (m) stamp(A, D32, W, H, m as unknown as number[], sx, sy, luts[glassMode]); };
  // 밤 창: 파리의 저녁 — 위층 창은 절반쯤 따뜻하게 켜지고, 가게는 모두 켜진다 (불탄 가게는 꺼진 채)
  const winMode = (): 0 | 1 | 2 => (night ? (r() < 0.5 ? 1 : 2) : 0);
  const leftSign = b.sign === 'left', rightSign = b.sign === 'right';
  const kinds = { L: [] as string[], R: [] as string[] };
  for (let j = j0; j < j1; j++) {
    const k = j - j0;
    const gk = frGround(b, 'R', k, d, rightSign, r); kinds.R.push(gk);
    let [x, y] = P(i1, j + 1, 0);
    put(`g-${gk}-R`, x, y, night ? (gk === 'frburnt' || gk === 'frboard' ? 2 : 1) : 0);
    for (let f = 0; f < nU; f++) { [x, y] = P(i1, j + 1, GPX + f * UPX); put(`u-${FR_UPS[f]}-R`, x, y, winMode()); }
    [x, y] = P(i1, j + 1, roofZ); put('p-frcorn-R', x, y);
  }
  for (let i = i0; i < i1; i++) {
    const k = i - i0;
    const gk = frGround(b, 'L', k, w, leftSign, r); kinds.L.push(gk);
    let [x, y] = P(i, j1, 0);
    put(`g-${gk}-L`, x, y, night ? (gk === 'frburnt' || gk === 'frboard' ? 2 : 1) : 0);
    for (let f = 0; f < nU; f++) { [x, y] = P(i, j1, GPX + f * UPX); put(`u-${FR_UPS[f]}-L`, x, y, winMode()); }
    [x, y] = P(i, j1, roofZ); put('p-frcorn-L', x, y);
  }
  g.putImageData(img, 0, 0);
  if (nU) frMansard(g, P, b, roofZ, night, r, put, img, D, W, H);
  else frCutRoof(g, P, b, roofZ, night, r); // 172차: 1층으로 걷어낸 그림에도 지붕 (예전엔 윗면이 비어 바닥 칸의 회색이 '빈 터'처럼 보였다)
  // 간판: 가게 앞 띠(어두운 칠)에 금빛 세리프 글자 — 간판 면의 가게 칸 묶음마다 (긴 묶음 둘까지 · 둘째 묶음은 둘째 가게 이름)
  if (b.sign && signText) {
    const left = b.sign === 'left', span = left ? w : d, ks = left ? kinds.L : kinds.R;
    const AA = (s: number, z: number) => (left ? P(i0 + s, j1, z) : P(i1, j1 - s, z));
    const inRnd = (s: number) => !!b.rnd && nU >= 2 && (left ? s >= span - 1.2 : s < 1.2); // 318차: 둥근 모서리 기둥이 덮는 칸에는 글씨를 쓰지 않는다
    const shopAt = (s: number) => !inRnd(s) && ['frshop', 'frcafe', 'frlux'].includes(ks[left ? s : span - 1 - s]);
    const runs: [number, number][] = [];
    for (let a = 0; a < span; a++) { if (!shopAt(a)) continue; let e = a; while (e < span && shopAt(e)) e++; runs.push([a, e]); a = e; }
    runs.sort((p, q) => q[1] - q[0] - (p[1] - p[0]));
    const names = [signText, ((b as { pois?: { n?: string }[] }).pois?.[1]?.n) ?? signText];
    runs.slice(0, 2).forEach(([a0, e0], q) => {
      if (q && e0 - a0 < 2) return;
      const len = Math.min(e0 - a0, 4), mid = (a0 + e0) / 2;
      const s0 = mid - len / 2 + 0.13, s1 = mid + len / 2 - 0.13, zb = 64;
      const [sx, sy] = AA((s0 + s1) / 2, zb + 2.6);
      g.save(); g.translate(sx, sy); g.transform(1, left ? 0.5 : -0.5, 0, 1, 0, 0);
      const room = (s1 - s0) * SIGN_TILE - 8;
      let fs = 9, text = names[q].toUpperCase();
      g.font = `600 ${fs}px ${FR_SERIF}`;
      while (fs > 6 && g.measureText(text).width > room) { fs -= 0.5; g.font = `600 ${fs}px ${FR_SERIF}`; }
      text = shortName(g, text, room);
      // 318차: 칸마다 끊긴 띠 사이로 글씨가 돌기둥 · 아치 위에 떠 있던 것 — 가게 폭만큼 이어진 나무 간판을 먼저 댄다 (짙은 칠 · 위아래 금실)
      { const L2 = Math.round(((s1 - s0) * SIGN_TILE) / 2) + 2, bc = FR_FASCIA[(hs >>> 5) % FR_FASCIA.length], fc = night ? mix(bc, '#0c1018', 0.3) : bc;
        g.fillStyle = mix(fc, '#000000', 0.45); g.fillRect(-L2 - 1, -10, L2 * 2 + 2, 14.5); g.fillStyle = fc; g.fillRect(-L2, -9, L2 * 2, 12.5); g.fillStyle = mix(fc, '#ffffff', 0.16); g.fillRect(-L2, -9, L2 * 2, 1); g.fillStyle = night ? '#8a7440' : '#b8974e'; g.fillRect(-L2 + 2, -7.4, L2 * 2 - 4, 0.6); g.fillRect(-L2 + 2, 2, L2 * 2 - 4, 0.6); }
      if (!text) { g.restore(); return; }
      g.textAlign = 'center'; g.textBaseline = 'alphabetic';
      if (night) { g.shadowColor = 'rgba(255,214,140,0.9)'; g.shadowBlur = 5; }
      g.fillStyle = 'rgba(0,0,0,0.45)'; g.fillText(text, 0.6, 0.6);
      g.fillStyle = night ? '#ffe2a6' : '#d9b766'; g.fillText(text, 0, 0);
      g.restore();
    });
  }
  if (b.rnd && nU >= 2) frRotunda(g, P, b, roofZ, nU, night, wall, trim, hs);
  return { canvas: c, x: minX, y: topY, txt: textLayer(texts, TEXT_K, 32) };
}
/** 164차 둥근 모서리: 길모퉁이 앞 모서리(i1, j1)를 반지름 R칸 사분원 기둥으로 깎는다 — 1층 가게 유리와 돌기둥 · 층마다 창 셋 · 귀족층과 5층 쇠 발코니 · 처마 · 난간, 위에 아연 돔과 꼭대기 장식 */
function frRotunda(g: CanvasRenderingContext2D, P: (x: number, y: number, z: number) => [number, number], b: Building, roofZ: number, nU: number, night: boolean, wall: string, trim: string, hs: number) {
  const { i0, j0, w, d } = b, i1 = i0 + w, j1 = j0 + d;
  const R = Math.min(1.15, Math.min(w, d) * 0.32);
  const NK = night ? [0.56, 0.58, 0.74] : [1, 1, 1]; // 밤: 옆 오스만 벽처럼 푸르스름하게 가라앉힌다
  const rgb = (h: string, f = 1) => { const c = hex(h).map((v, n) => Math.max(0, Math.min(255, Math.round(v * 255 * NK[n] * f)))); return `rgb(${c[0]},${c[1]},${c[2]})`; };
  const C = P(i1, j1, 0), xL = P(i1 - R, j1, 0)[0], xR = P(i1, j1 - R, 0)[0];
  const top = roofZ + PPX, Q2 = Math.PI / 2;
  const fascia = FR_FASCIA[(hs >>> 2) % FR_FASCIA.length];
  const winA = [0.3, Q2 / 2, Q2 - 0.3], pil = [0.06, 0.55, 1.02, 1.51];
  const near = (a: number, xs: number[], r: number) => xs.some((v) => Math.abs(a - v) < r);
  for (let x = Math.ceil(xL); x <= Math.floor(xR); x++) {
    const s = (x - C[0]) / 32;
    const a = Math.acos(Math.max(-1, Math.min(1, s / (R * Math.SQRT2)))) - Math.PI / 4; // 0 = 오른쪽 면 쪽 · Q2 = 왼쪽 면 쪽
    const yFace = C[1] - Math.abs(s) * 16, yArc = C[1] + (-2 * R + R * (Math.cos(a) + Math.sin(a))) * 16;
    g.clearRect(x, Math.floor(yArc - top - 3), 1, Math.ceil(yFace + 2 - (yArc - top - 3)));
    // 면 밝기: 왼쪽 면(밝다) ↔ 오른쪽 면(그늘) — 가운데 조금 앞쪽에 빛이 맺힌다
    const t = a / Q2, f = 0.8 + 0.22 * t + 0.08 * Math.max(0, 1 - Math.abs(t - 0.62) * 3);
    const seg = (z0: number, z1: number, col: string) => { g.fillStyle = col; g.fillRect(x, Math.round(yArc - z1), 1, Math.max(1, Math.round(z1 - z0))); };
    seg(0, 6, rgb(mix(wall, '#3a3630', 0.45), f));
    // 1층: 가게 유리 (밤엔 따뜻한 불빛) · 돌기둥
    if (near(a, pil, 0.07)) seg(6, 84, rgb(trim, f));
    else { seg(6, 84, night ? `rgb(${Math.round(250 * f)},${Math.round(206 * f)},${Math.round(140 * f)})` : rgb('#26303a', f)); if (!night) seg(58, 70, rgb('#4a5868', f)); }
    seg(84, GPX, rgb(fascia, f)); seg(GPX - 3, GPX - 2, rgb('#c9a23e', f));
    for (let fl = 0; fl < nU; fl++) {
      const zf = GPX + fl * UPX;
      seg(zf, zf + UPX, rgb(wall, f));
      seg(zf, zf + 2, rgb(trim, f)); // 층 띠
      if (near(a, winA, 0.13)) {
        const edge = near(a, winA, 0.13) && !near(a, winA, 0.1);
        if (edge) seg(zf + 8, zf + 42, rgb(trim, f));
        else { const lit = night && ((hs >> (fl + 1)) & 1); seg(zf + 9, zf + 41, lit ? 'rgb(246,214,150)' : rgb('#2f3a45', f)); seg(zf + 36, zf + 38, rgb(trim, f)); }
      }
      if (fl === 1 || fl === 4) { seg(zf + 4, zf + 6, rgb(trim, f * 0.95)); if (Math.floor(x) % 3) seg(zf + 6, zf + 14, rgb('#1d2023', 1)); seg(zf + 14, zf + 15, rgb('#1d2023', 1)); } // 쇠 발코니
    }
    seg(roofZ - 4, roofZ, rgb(trim, f * 1.04)); // 처마 돌림띠
    seg(roofZ, top, rgb(trim, f * 0.98)); if (x % 4 === 1) seg(roofZ + 4, roofZ + 14, rgb(mix(trim, '#000000', 0.35), f)); // 난간 사이
  }
  // 돔: 사분원 가운데 위 — 둥근 북(작은 둥근 창 셋) · 아연 돔(세로 골) · 꼭대기 등롱과 바늘
  const mi = i1 - R + R * Math.SQRT1_2, mj = j1 - R + R * Math.SQRT1_2;
  const [mx, my] = P(mi, mj, top);
  const rx = Math.max(10, (xR - xL) * 0.36), ry = rx * 0.5, dh = Math.round(rx * 1.05), drum = 12;
  g.fillStyle = rgb(mix(wall, '#000000', 0.1)); g.beginPath(); g.ellipse(mx, my, rx, ry, 0, 0, Math.PI); g.lineTo(mx - rx, my - drum); g.ellipse(mx, my - drum, rx, ry, 0, Math.PI, 0, true); g.closePath(); g.fill();
  g.fillStyle = rgb(wall); g.fillRect(Math.round(mx - rx * 0.5), Math.round(my - drum), Math.round(rx * 0.7), drum);
  for (const dx of [-0.55, 0, 0.55]) { g.fillStyle = night && dx === 0 ? 'rgb(246,214,150)' : rgb('#2f3a45'); g.beginPath(); g.ellipse(mx + dx * rx, my - drum * 0.45 + Math.abs(dx) * 1.5, 2.2, 2.6, 0, 0, Math.PI * 2); g.fill(); }
  g.fillStyle = rgb(trim); g.beginPath(); g.ellipse(mx, my - drum, rx + 1.5, ry + 1, 0, 0, Math.PI * 2); g.fill();
  const gr = g.createLinearGradient(mx - rx, 0, mx + rx, 0); gr.addColorStop(0, rgb('#7c8896')); gr.addColorStop(0.45, rgb('#5e6a78')); gr.addColorStop(1, rgb('#434c58'));
  g.fillStyle = gr; g.beginPath(); g.ellipse(mx, my - drum, rx, dh, 0, Math.PI, Math.PI * 2); g.lineTo(mx + rx, my - drum); g.ellipse(mx, my - drum, rx, ry, 0, 0, Math.PI); g.closePath(); g.fill();
  g.strokeStyle = rgb('#3a424c'); g.lineWidth = 1;
  for (const u of [-0.62, -0.25, 0.12, 0.5]) { g.beginPath(); g.moveTo(mx + u * rx, my - drum + ry * Math.sqrt(1 - u * u) * 0.9); g.quadraticCurveTo(mx + u * rx * 0.9, my - drum - dh * 0.8, mx, my - drum - dh); g.stroke(); } // 세로 골
  g.fillStyle = rgb('#d4b25a'); g.fillRect(Math.round(mx) - 2, Math.round(my - drum - dh) - 6, 4, 6); g.beginPath(); g.arc(mx, my - drum - dh - 8, 2, 0, Math.PI * 2); g.fill(); g.fillRect(Math.round(mx), Math.round(my - drum - dh) - 15, 1, 6); // 등롱 · 공 · 바늘
}
/** 164차 유리 건물: 오스만 건물 사이의 현대 유리 외벽 — 층마다 띠 · 세로 멀리언 · 하늘이 비친 유리 · 밝은 1층 로비 · 가게 이름 띠 · 평지붕 */
function drawParisGlass(b: Building, signText: string, night: boolean, low: boolean) {
  const { i0, j0, w, d } = b, i1 = i0 + w, j1 = j0 + d;
  const nU = low ? 0 : upperFloors(b), roofZ = GPX + nU * UPX, top = roofZ + PPX;
  const MX = 36, MT = 40, MB = 28;
  const minX = (i0 - j1) * (TW / 2) - MX, topY = (i0 + j0) * (TH / 2) - top - MT;
  const W = (w + d) * (TW / 2) + MX * 2, H = (w + d) * (TH / 2) + top + MT + MB;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d', { willReadFrequently: true })!;
  const texts = captureText(g); // 175차: 간판 글씨는 3배 판으로 따로 (건물 그림은 1배)
  const P = (x: number, y: number, z: number): [number, number] => [Math.round((x - y) * (TW / 2) - minX), Math.round((x + y) * (TH / 2) - topY - z)];
  const poly = (pts: [number, number][], fill: string | CanvasGradient, a = 1) => { g.globalAlpha = a; g.beginPath(); g.moveTo(...pts[0]); for (const q of pts.slice(1)) g.lineTo(...q); g.closePath(); g.fillStyle = fill; g.fill(); g.globalAlpha = 1; };
  const r = rng(hash(i0 + 3, j0 + 11));
  const faceL = (x0: number, x2: number, z0: number, z1: number, col: string | CanvasGradient, a = 1) => poly([P(x0, j1, z0), P(x2, j1, z0), P(x2, j1, z1), P(x0, j1, z1)], col, a);
  const faceR = (y0: number, y2: number, z0: number, z1: number, col: string | CanvasGradient, a = 1) => poly([P(i1, y0, z0), P(i1, y2, z0), P(i1, y2, z1), P(i1, y0, z1)], col, a);
  // 위층 유리: 하늘이 비친다 (낮 = 위가 밝은 하늘빛 · 밤 = 짙은 남색에 켜진 칸)
  const gy0 = P(i1, j1, roofZ)[1], gy1 = P(i1, j1, GPX)[1];
  const sky = (lit: number) => { const gr = g.createLinearGradient(0, gy0 - 40, 0, gy1 + 30); if (night) { gr.addColorStop(0, '#1c2638'); gr.addColorStop(1, '#141a26'); } else { gr.addColorStop(0, `rgb(${170 + lit},${196 + lit},${214 + lit})`); gr.addColorStop(0.55, `rgb(${110 + lit},${136 + lit},${158 + lit})`); gr.addColorStop(1, `rgb(${70 + lit},${88 + lit},${104 + lit})`); } return gr; };
  faceL(i0, i1, GPX, roofZ, sky(10)); faceR(j0, j1, GPX, roofZ, sky(-22));
  // 밤: 켜진 칸 (사무실 불빛 · 칸마다 따로)
  if (night) for (let f = 0; f < nU; f++) { const z = GPX + f * UPX; for (let u = 0; u < w * 2; u++) if (r() < 0.4) faceL(i0 + u / 2, i0 + (u + 1) / 2, z + 6, z + UPX - 4, '#f2d49a', 0.75); for (let u = 0; u < d * 2; u++) if (r() < 0.35) faceR(j0 + u / 2, j0 + (u + 1) / 2, z + 6, z + UPX - 4, '#d8b882', 0.7); }
  // 비친 빛줄기 (비스듬한 흰 띠 둘)
  if (!night) for (const [u0, wd] of [[0.18, 0.22], [0.52, 0.1]] as const) { const x0 = i0 + w * u0; poly([P(x0, j1, GPX), P(x0 + wd * w, j1, GPX), P(x0 + wd * w + w * 0.18, j1, roofZ), P(x0 + w * 0.18, j1, roofZ)], '#ffffff', 0.13); }
  // 층 띠 (스팬드럴) · 세로 멀리언
  for (let f = 0; f <= nU; f++) { const z = GPX + f * UPX; faceL(i0, i1, z - 2, z + 3, night ? '#3a4250' : '#c4cbd2'); faceR(j0, j1, z - 2, z + 3, night ? '#2e3540' : '#a4abb2'); }
  for (let u = 0; u <= w * 2; u++) faceL(i0 + u / 2 - 0.02, i0 + u / 2 + 0.02, GPX, roofZ, night ? '#2a303a' : '#3a434e');
  for (let u = 0; u <= d * 2; u++) faceR(j0 + u / 2 - 0.02, j0 + u / 2 + 0.02, GPX, roofZ, night ? '#22282f' : '#2f3740');
  // 1층 로비: 높은 맑은 유리 · 안의 따뜻한 빛 · 가운데 회전문
  faceL(i0, i1, 0, GPX, night ? '#f4dcae' : '#cfdbe0'); faceR(j0, j1, 0, GPX, night ? '#dcc08e' : '#a9b6bd');
  if (!night) { faceL(i0, i1, 8, 46, '#e8dcc4', 0.55); faceR(j0, j1, 8, 46, '#c8bca4', 0.45); }
  for (let u = 0; u <= w; u++) faceL(i0 + u - 0.03, i0 + u + 0.03, 0, GPX, '#2a2e34');
  for (let u = 0; u <= d; u++) faceR(j0 + u - 0.03, j0 + u + 0.03, 0, GPX, '#22262b');
  // 174차: 회전문도 실제 문 칸에 (오른쪽 면이면 오른쪽 면에)
  if (b.frDoor && b.frDoor[0] === 'R') { const dm = j0 + b.frDoor[1] + 0.5; faceR(dm - 0.45, dm + 0.45, 0, 52, '#20242a'); faceR(dm - 0.38, dm + 0.38, 2, 48, night ? '#ffe6b0' : '#b8c8d0'); faceR(dm - 0.02, dm + 0.02, 2, 48, '#20242a'); }
  else if (b.frDoor !== null) { const dm = b.frDoor ? i0 + b.frDoor[1] + 0.5 : i0 + w / 2; faceL(dm - 0.45, dm + 0.45, 0, 52, '#20242a'); faceL(dm - 0.38, dm + 0.38, 2, 48, night ? '#ffe6b0' : '#b8c8d0'); faceL(dm - 0.02, dm + 0.02, 2, 48, '#20242a'); }
  // 205차: 뒤 건물로 들어가는 통로 문 (유리 건물에도) — 짙은 틀 · 안쪽 끝이 밝은 복도
  for (const [f, k] of b.doorsX ?? []) {
    const dm = (f === 'R' ? j0 : i0) + k + 0.5, face = f === 'R' ? faceR : faceL;
    face(dm - 0.42, dm + 0.42, 0, 54, '#20242a'); face(dm - 0.36, dm + 0.36, 0, 50, night ? '#3a3226' : '#1c2026'); face(dm - 0.14, dm + 0.14, 6, 36, night ? '#ffe2a8' : '#c9d2d8');
  }
  // 가게 이름 띠 (상표 없이 가게 이름만 — 흰 가는 글씨)
  faceL(i0 + 0.15, i1 - 0.15, GPX - 16, GPX - 4, '#1e2228');
  if (signText) { const [sx, sy] = P(i0 + w / 2, j1, GPX - 10); g.save(); g.translate(sx, sy); g.transform(1, 0.5, 0, 1, 0, 0); g.fillStyle = night ? '#fff4dc' : '#f4f2ee'; g.font = `500 8px 'Helvetica Neue', Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; const rm = (w - 0.3) * SIGN_TILE - 10, up = signText.toUpperCase(), wide = up.split('').join(' '); const one = g.measureText(wide).width <= rm; if (!one && g.measureText(up).width > rm) g.font = `500 7px 'Helvetica Neue', Arial, sans-serif`; g.fillText(one ? wide : shortName(g, up, rm), 0, 0); g.restore(); }
  // 평지붕 · 금속 갓돌 · 옥상 설비
  poly([P(i0, j0, top), P(i1, j0, top), P(i1, j1, top), P(i0, j1, top)], night ? '#3a3f46' : '#8c939a');
  faceL(i0, i1, roofZ, top, night ? '#4a5058' : '#d6dbe0'); faceR(j0, j1, roofZ, top, night ? '#3c4148' : '#b4babf');
  for (let q = 0; q < Math.max(1, Math.floor((w * d) / 40)); q++) { const ui = i0 + 1 + r() * (w - 3), uj = j0 + 1 + r() * (d - 3); poly([P(ui, uj + 1, top), P(ui + 1.4, uj + 1, top), P(ui + 1.4, uj + 1, top + 10), P(ui, uj + 1, top + 10)], '#9aa1a8'); poly([P(ui + 1.4, uj, top), P(ui + 1.4, uj + 1, top), P(ui + 1.4, uj + 1, top + 10), P(ui + 1.4, uj, top + 10)], '#7c838a'); poly([P(ui, uj, top + 10), P(ui + 1.4, uj, top + 10), P(ui + 1.4, uj + 1, top + 10), P(ui, uj + 1, top + 10)], '#b8bec4'); }
  return { canvas: c, x: minX, y: topY, txt: textLayer(texts, TEXT_K, 32) };
}
/**
 * 172차 1층으로 걷어낸 오스만 건물의 윗면: 납빛 아연 평지붕 — 판 이음매 · 안뜰 쪽 채광창 · 뒤쪽 굴뚝 몇 개.
 * 앞 두 면 · 처마는 이미 그려져 있으니 그 '뒤'로만 칠한다 (destination-over). 굴뚝은 뒤쪽 절반에만 (앞 처마를 가리지 않게)
 */
function frCutRoof(g: CanvasRenderingContext2D, P: (x: number, y: number, z: number) => [number, number], b: Building, roofZ: number, night: boolean, r: () => number) {
  const { i0, j0, w, d } = b; const i1 = i0 + w, j1 = j0 + d;
  const k = night ? 0.45 : 1;
  const sh = (hex: string) => { const c = hex.match(/\w\w/g)!.map((x) => Math.round(parseInt(x, 16) * k)); return `rgb(${c[0]},${c[1]},${c[2]})`; };
  const poly = (pts: [number, number][], fill: string) => { g.beginPath(); g.moveTo(...pts[0]); for (const p of pts.slice(1)) g.lineTo(...p); g.closePath(); g.fillStyle = fill; g.fill(); };
  g.save();
  g.globalCompositeOperation = 'destination-over';
  // 이음매 · 채광창은 윗면보다 '앞'에 칠해야 하므로 먼저(destination-over는 나중 것이 뒤로 간다)
  g.strokeStyle = night ? 'rgba(10,14,20,0.35)' : 'rgba(60,70,82,0.32)'; g.lineWidth = 1;
  for (let s2 = i0 + 0.5; s2 < i1 - 0.2; s2 += 0.5) { g.beginPath(); g.moveTo(...P(s2, j0 + 0.08, roofZ)); g.lineTo(...P(s2, j1 - 0.08, roofZ)); g.stroke(); }
  if (w >= 3 && d >= 3) { // 안뜰 쪽 유리 채광창 (가운데 뒤쪽)
    const cx = i0 + w * 0.5, cy = j0 + d * 0.38, a = Math.min(0.9, w * 0.14), c2 = Math.min(0.7, d * 0.12);
    poly([P(cx - a, cy - c2, roofZ + 1), P(cx + a, cy - c2, roofZ + 1), P(cx + a, cy + c2, roofZ + 1), P(cx - a, cy + c2, roofZ + 1)], night ? '#3a4a66' : '#9fb6c6');
    poly([P(cx - a - 0.08, cy - c2 - 0.08, roofZ + 0.5), P(cx + a + 0.08, cy - c2 - 0.08, roofZ + 0.5), P(cx + a + 0.08, cy + c2 + 0.08, roofZ + 0.5), P(cx - a - 0.08, cy + c2 + 0.08, roofZ + 0.5)], sh('#4a525a'));
  }
  poly([P(i0, j0, roofZ), P(i1, j0, roofZ), P(i1, j1, roofZ), P(i0, j1, roofZ)], sh('#7a8591')); // 납빛 아연 윗면
  g.restore();
  // 굴뚝: 뒤쪽 끝(옆집과 맞댄 벽 · 뒤 벽) 위 — 벽돌 몸 · 토기 머리 둘 셋
  if (w < 2 || d < 2) return;
  const spots: [number, number][] = [[i0 + 0.45, j0 + 0.45]];
  if (w >= 5) spots.push([i0 + w * 0.6, j0 + 0.45]);
  if (d >= 5 && r() < 0.7) spots.push([i0 + 0.45, j0 + d * 0.45]);
  spots.sort((a, c2) => a[0] + a[1] - (c2[0] + c2[1]));
  for (const [x, y] of spots) {
    // 망사르드 위 굴뚝(구운 조각)과 같은 꼴: 크림빛 돌 몸 · 윗단 테 · 토기 굴뚝 머리 셋
    const hx = 0.36, hy = 0.13, ht = 18;
    const box = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, top: string, left: string, right: string) => {
      poly([P(x0, y1, z0), P(x1, y1, z0), P(x1, y1, z1), P(x0, y1, z1)], left);
      poly([P(x1, y0, z0), P(x1, y1, z0), P(x1, y1, z1), P(x1, y0, z1)], right);
      poly([P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1)], top);
    };
    box(x - hx, x + hx, y - hy, y + hy, roofZ, roofZ + ht, sh('#e6dccb'), sh('#d6cab5'), sh('#ada08a'));
    box(x - hx - 0.04, x + hx + 0.04, y - hy - 0.04, y + hy + 0.04, roofZ + ht, roofZ + ht + 2, sh('#efe6d6'), sh('#c8bca6'), sh('#9e927e'));
    for (const o of [-0.22, 0, 0.22]) { const [px, py] = P(x + o, y, roofZ + ht + 2); g.fillStyle = sh('#b8603c'); g.fillRect(Math.round(px) - 1, Math.round(py) - 5, 3, 5); g.fillStyle = sh('#d98a5e'); g.fillRect(Math.round(px) - 1, Math.round(py) - 5, 1, 5); g.fillStyle = sh('#5a2e1e'); g.fillRect(Math.round(px) - 1, Math.round(py) - 6, 3, 1); }
  }
}
/** 망사르드: 처마 위로 가파른 아연 경사(아래) + 완만한 윗면 · 세로 이음매 · 모서리 선 · 지붕창(칸마다) · 굴뚝(옆집과 맞댄 벽 위) */
function frMansard(g: CanvasRenderingContext2D, P: (x: number, y: number, z: number) => [number, number], b: Building, roofZ: number, night: boolean, r: () => number,
  put: (key: string, sx: number, sy: number, gm?: 0 | 1 | 2) => void, img: ImageData, D: Uint8ClampedArray, W: number, H: number) {
  const { i0, j0, w, d } = b; const i1 = i0 + w, j1 = j0 + d;
  const z0 = roofZ + 15, z1 = z0 + 40, z2 = z1 + 10;
  const e1 = 0.26, e2 = Math.min(e1 + 0.6, Math.min(w, d) / 2 - 0.12);
  const k = night ? 0.42 : 1;
  const sh = (hex: string, f = 1) => { const c = hex.match(/\w\w/g)!.map((x) => Math.round(parseInt(x, 16) * k * f)); return `rgb(${c[0]},${c[1]},${c[2]})`; };
  const poly = (pts: [number, number][], fill: string) => { g.beginPath(); g.moveTo(...pts[0]); for (const p of pts.slice(1)) g.lineTo(...p); g.closePath(); g.fillStyle = fill; g.fill(); };
  // 뒤 두 경사 (거의 가려지지만 빈틈이 없게)
  poly([P(i0, j0, z0), P(i1, j0, z0), P(i1 - e1, j0 + e1, z1), P(i0 + e1, j0 + e1, z1)], sh('#626d78'));
  poly([P(i0, j0, z0), P(i0, j1, z0), P(i0 + e1, j1 - e1, z1), P(i0 + e1, j0 + e1, z1)], sh('#5d6873'));
  // 윗면 (완만한 경사 네 쪽 + 가운데 평지)
  const T = (e: number, z: number): [number, number][] => [P(i0 + e, j0 + e, z), P(i1 - e, j0 + e, z), P(i1 - e, j1 - e, z), P(i0 + e, j1 - e, z)];
  const a1 = T(e1, z1), a2 = T(e2, z2);
  poly([a1[0], a1[1], a2[1], a2[0]], sh('#7d8893'));
  poly([a1[0], a1[3], a2[3], a2[0]], sh('#7a858f'));
  poly([a1[3], a1[2], a2[2], a2[3]], sh('#a4aeb8'));                                    // +j 쪽 윗면 (밝게)
  poly([a1[1], a1[2], a2[2], a2[1]], sh('#939ea9'));
  poly(a2, sh('#9ba6b0'));
  // 앞 두 가파른 경사 (아연): +j 면이 해를 받는다
  const fL: [number, number][] = [P(i0, j1, z0), P(i1, j1, z0), P(i1 - e1, j1 - e1, z1), P(i0 + e1, j1 - e1, z1)];
  const fR: [number, number][] = [P(i1, j0, z0), P(i1, j1, z0), P(i1 - e1, j1 - e1, z1), P(i1 - e1, j0 + e1, z1)];
  poly(fR, sh('#77838f'));
  poly(fL, sh('#8c98a4'));
  // 세로 이음매 (아연 판 이음) — 가는 선
  g.lineWidth = 1;
  g.strokeStyle = night ? 'rgba(0,0,0,0.18)' : 'rgba(40,50,60,0.18)';
  for (let s = i0 + 0.18; s < i1 - 0.05; s += 0.18) {
    const u = (s - i0) / w, top = i0 + e1 + u * (w - 2 * e1);
    g.beginPath(); g.moveTo(...P(s, j1, z0)); g.lineTo(...P(top, j1 - e1, z1)); g.stroke();
  }
  for (let s = j0 + 0.18; s < j1 - 0.05; s += 0.18) {
    const u = (s - j0) / d, top = j0 + e1 + u * (d - 2 * e1);
    g.beginPath(); g.moveTo(...P(i1, s, z0)); g.lineTo(...P(i1 - e1, top, z1)); g.stroke();
  }
  // 모서리 선 (아연 덮개) · 윗면 끝 띠
  g.strokeStyle = sh('#c3ccd4'); g.lineWidth = 1.2;
  for (const [a, c2] of [[P(i1, j1, z0), P(i1 - e1, j1 - e1, z1)], [P(i0, j1, z0), P(i0 + e1, j1 - e1, z1)], [P(i1, j0, z0), P(i1 - e1, j0 + e1, z1)]] as [[number, number], [number, number]][]) { g.beginPath(); g.moveTo(...a); g.lineTo(...c2); g.stroke(); }
  g.beginPath(); g.moveTo(...a1[3]); g.lineTo(...a1[2]); g.lineTo(...a1[1]); g.stroke();
  // 지붕창: 칸마다 (끝 칸은 모서리 빗면과 겹치니 뺀다) — 구운 조각 (밤엔 몇 개만 불)
  const img2 = g.getImageData(0, 0, W, H);
  D.set(img2.data); // 그린 지붕 위에 조각을 얹도록 화소 버퍼를 맞춘다
  const dz = z0 + 3, de = 0.1;
  for (let j = j0 + (d >= 3 ? 1 : 0); j < j1 - (d >= 3 ? 1 : 0); j++) { const [x, y] = P(i1 - de, j + 1, dz); put('dm-fr-R', x, y, night ? (r() < 0.4 ? 1 : 2) : 0); }
  for (let i = i0 + (w >= 3 ? 1 : 0); i < i1 - (w >= 3 ? 1 : 0); i++) { const [x, y] = P(i, j1 - de, dz); put('dm-fr-L', x, y, night ? (r() < 0.4 ? 1 : 2) : 0); }
  g.putImageData(img, 0, 0);
  // 굴뚝: 옆집과 맞댄 벽(i0 · i1 쪽) 위에 줄지어 — 토기 굴뚝 머리
  if (!frp) return;
  const spots: [number, number][] = [];
  const along = Math.max(1, Math.floor((d - 2 * e2) / 3.2));
  for (let q = 0; q < along; q++) {
    const jj = j0 + e2 + ((q + 0.5) * (d - 2 * e2)) / along;
    spots.push([i0 + e2 + 0.35, jj]);
    if (r() < 0.6) spots.push([i1 - e2 - 0.35, jj]);
  }
  if (w >= 9) spots.push([i0 + w / 2, j0 + e2 + 0.4]);
  spots.sort((a, c2) => a[0] + a[1] - (c2[0] + c2[1]));
  for (const [x, y] of spots) {
    const m = frp.meta[`chim-${hash(Math.round(x * 3), Math.round(y * 3)) % 2}`];
    if (!m) continue;
    const [px, py] = P(x, y, z2);
    if (night) { g.save(); g.filter = 'brightness(0.45)'; }
    g.drawImage(frp.img, m[0], m[1], m[2], m[3], px + m[4], py + m[5], m[2], m[3]);
    if (night) g.restore();
  }
}
/**
 * 100차 간판 없는 사무실: +j 면 가운데 검은 철문 하나 — 간판 · 유리 없이 들여다보는 구멍 · 우편 틈 · 손잡이 · 문 위 알전구(밤이면 노란 빛) ·
 * 처마 귀퉁이 감시 카메라(밤이면 붉은 점). 1층 유리 · 차양 위에 덮어 그린다 (문 둘레는 콘크리트 띠로 막아 가게처럼 보이지 않게)
 */
function mafiaDoor(g: CanvasRenderingContext2D, P: (x: number, y: number, z: number) => [number, number], cx: number, j1: number, night: boolean) {
  const A = (s: number, z: number) => P(cx + s, j1, z);
  const quad = (pts: [number, number][], fill: string) => { g.beginPath(); g.moveTo(...pts[0]); for (const p of pts.slice(1)) g.lineTo(...p); g.closePath(); g.fillStyle = fill; g.fill(); };
  quad([A(-1.1, GPX - 4), A(1.1, GPX - 4), A(1.1, 0), A(-1.1, 0)], '#7a7670'); // 콘크리트 띠 (유리 · 차양을 가린다)
  quad([A(-1.1, GPX - 4), A(1.1, GPX - 4), A(1.1, GPX - 7), A(-1.1, GPX - 7)], '#8e8a84');
  for (let z = 8; z < GPX - 10; z += 9) quad([A(-1.1, z + 0.6), A(1.1, z + 0.6), A(1.1, z), A(-1.1, z)], '#6c6862');
  quad([A(-0.46, 62), A(0.46, 62), A(0.46, 0), A(-0.46, 0)], '#34343a'); // 문틀
  quad([A(-0.38, 58), A(0.38, 58), A(0.38, 0), A(-0.38, 0)], '#1a1b1f');
  for (const z of [12, 28, 44]) quad([A(-0.34, z + 1), A(0.34, z + 1), A(0.34, z), A(-0.34, z)], '#2a2b31'); // 철판 이음
  quad([A(-0.1, 46), A(0.1, 46), A(0.1, 43), A(-0.1, 43)], '#050506'); // 들여다보는 구멍
  quad([A(-0.18, 24), A(0.18, 24), A(0.18, 22.5), A(-0.18, 22.5)], '#5a5a62'); // 우편 틈
  { const [kx, ky] = A(0.27, 30); g.fillStyle = '#9a9aa2'; g.fillRect(kx, ky, 2, 3); }
  { const [bx, by] = A(0, 70);
    if (night) { const gr = g.createRadialGradient(bx, by + 8, 1, bx, by + 8, 26); gr.addColorStop(0, 'rgba(255,214,130,0.45)'); gr.addColorStop(1, 'rgba(255,214,130,0)'); g.fillStyle = gr; g.fillRect(bx - 26, by - 18, 52, 52); }
    g.fillStyle = '#2a2a2e'; g.fillRect(bx - 1, by - 6, 2, 4);
    g.fillStyle = night ? '#fff0b8' : '#d8d0b0'; g.beginPath(); g.arc(bx, by, 2.4, 0, Math.PI * 2); g.fill(); }
  { const [cx2, cy2] = A(0.95, GPX - 12); g.fillStyle = '#dcdce0'; g.fillRect(cx2 - 6, cy2 - 3, 8, 4); g.fillStyle = '#2a2a2e'; g.fillRect(cx2 - 7, cy2 - 2, 1, 2); g.fillRect(cx2 + 1, cy2 + 1, 2, 4); if (night) { g.fillStyle = '#ff3a2a'; g.fillRect(cx2 - 2, cy2 - 2, 1, 1); } }
}

/** 업종별 간판 색 */
function signColor(kd: string): string | null {
  const G: [string[], string][] = [
    [['convenience', 'supermarket', 'kiosk', 'variety_store'], '#2f8f5b'], [['pharmacy', 'chemist', 'clinic', 'dentist', 'hospital', 'veterinary'], '#3a7fb8'],
    [['restaurant', 'fast_food', 'food_court', 'marketplace'], '#b8462f'], [['bar', 'pub', 'nightclub'], '#7a3a8a'], [['cafe', 'bakery', 'coffee', 'tea', 'ice_cream'], '#6b4a32'],
    [['bank', 'bureau_de_change'], '#2f5d8f'], [['massage', 'beauty', 'hairdresser', 'cosmetics'], '#b0567a'], [['hotel', 'hostel', 'guest_house', 'apartment_hotel'], '#5a4a7a'],
    [['tailor', 'clothes', 'shoes', 'bag', 'jewelry', 'watches'], '#4a5a7a'], [['laundry'], '#5a5fae'], [['hardware', 'car_repair', 'motorcycle_repair', 'motorcycle'], '#c08a2a'],
    [['centraum'], '#1c2440'], [['rental'], '#6e737c'], // 200차 CENTRAUM 남색 · 임대 매물 회색
    [['place_of_worship'], '#b8862f'], [['lawyer', 'notary'], '#4a2228'], [['school', 'kindergarten', 'library'], '#8f6a2f'], [['cannabis'], '#3f7a3a'], [['fitness_centre'], '#c0392b'],
  ];
  for (const [ks, c] of G) if (ks.includes(kd)) return c;
  return SIGN_COLORS[kd] ?? null;
}

/**
 * 49차 은행 겉모습: 간판 면 1층을 화강암 기둥과 높은 유리문 · 남색 처마 띠와 금줄로, 한쪽 끝에 불 켜진 ATM 두 대.
 * (지붕 위는 그대로 — 거리의 다른 건물과 높이가 맞게)
 */
/** 204차: 이 칸이 실제 문인가 (문 아이콘이 서는 칸 · 뒤 건물로 들어가는 통로 문) */
function isDoorBay(b: Building, f: Face, k: number) { return (!!b.door && b.door[0] === f && b.door[1] === k) || !!b.doorsX?.some(([ff, q]) => ff === f && q === k); }
/** 204차: 문 칸에 덧그리는 현관 — 굵은 문틀 · 두 짝 문(낮엔 어두운 안 · 밤엔 따뜻한 빛) · 손잡이 · 짧은 차양 · 문 앞 디딤돌 (밤엔 바닥에 번지는 빛).
 *  통로 문(뒤 건물로 들어가는 문)은 문 안쪽 끝에 밝은 출구가 보이는 긴 복도로. 유리 외벽 · 벽 칸 어디에 나도 문으로 읽히게. */
function doorMark(g: CanvasRenderingContext2D, P: Proj, b: Building, f: Face, k: number, night: boolean, pass: boolean) {
  const i1 = b.i0 + b.w, j1 = b.j0 + b.d;
  const A = (t: number, z: number, out = 0): [number, number] => (f === 'L' ? P(b.i0 + k + t, j1 + out, z) : P(i1 + out, b.j0 + k + t, z));
  const quad = (t0: number, t1: number, z0: number, z1: number, fill: string) => poly(g, [A(t0, z0), A(t1, z0), A(t1, z1), A(t0, z1)], fill);
  const H = 52; // 문 높이 (1층 100px 의 절반 남짓)
  // 바닥: 디딤돌 · 밤엔 번지는 빛
  poly(g, [A(0.2, 0), A(0.8, 0), A(0.86, 0, 0.32), A(0.14, 0, 0.32)], night ? '#8a8072' : '#a39a8c');
  poly(g, [A(0.2, 0), A(0.8, 0), A(0.8, 0, 0.06), A(0.2, 0, 0.06)], night ? '#6a6258' : '#7f776b');
  if (night) poly(g, [A(0.22, 0, 0.32), A(0.78, 0, 0.32), A(0.95, 0, 0.9), A(0.05, 0, 0.9)], 'rgba(255,214,140,0.22)');
  // 문틀
  quad(0.16, 0.84, 0, H + 4, '#262a30');
  if (pass) { // 통로: 어두운 복도 · 끝의 밝은 출구 · 양옆 벽선
    quad(0.21, 0.79, 0, H, night ? '#3a3226' : '#1c2026');
    quad(0.36, 0.64, 6, H - 16, night ? '#ffe2a8' : '#c9d2d8');
    poly(g, [A(0.21, 0), A(0.36, 6), A(0.36, H - 16), A(0.21, H)], night ? '#4a3e2e' : '#2a3038');
    poly(g, [A(0.79, 0), A(0.64, 6), A(0.64, H - 16), A(0.79, H)], night ? '#2e271e' : '#15181c');
    quad(0.36, 0.64, 6, 8, night ? '#d8b47a' : '#8a949c');
  } else { // 두 짝 유리문
    quad(0.21, 0.79, 0, H, night ? '#ffdc98' : '#2c3640');
    quad(0.23, 0.49, 3, H - 3, night ? '#fff0c8' : '#3e5262');
    quad(0.51, 0.77, 3, H - 3, night ? '#f6dfa8' : '#36495a');
    quad(0.49, 0.51, 0, H, '#262a30');
    quad(0.42, 0.45, 20, 32, '#d8c070'); quad(0.55, 0.58, 20, 32, '#d8c070');
    if (!night) quad(0.25, 0.3, 8, H - 8, 'rgba(255,255,255,0.18)'); // 유리 반사 한 줄
  }
  // 차양: 벽에서 조금 나온 판 (위 · 앞 테)
  poly(g, [A(0.08, H + 6), A(0.92, H + 6), A(0.92, H + 4, 0.38), A(0.08, H + 4, 0.38)], '#3a4048');
  poly(g, [A(0.08, H + 4, 0.38), A(0.92, H + 4, 0.38), A(0.92, H + 1, 0.38), A(0.08, H + 1, 0.38)], '#23272c');
  if (night) poly(g, [A(0.4, H + 1, 0.36), A(0.6, H + 1, 0.36), A(0.6, H, 0.3), A(0.4, H, 0.3)], '#fff2c8');
}
function bankFacade(g: CanvasRenderingContext2D, P: Proj, b: Building, night: boolean) {
  const left = b.sign !== 'right';
  const span = left ? b.w : b.d;
  if (span < 2) return;
  const i1 = b.i0 + b.w, j1 = b.j0 + b.d;
  const A = (s: number, z: number) => (left ? P(b.i0 + s, j1, z) : P(i1, j1 - s, z));
  const quad = (s0: number, s1: number, z0: number, z1: number, fill: string) => poly(g, [A(s0, z0), A(s1, z0), A(s1, z1), A(s0, z1)], fill);
  const top = GPX - 24;
  // 바탕: 짙은 유리 (안이 비친다)
  quad(0.05, span - 0.05, 6, top, night ? '#2a3a4a' : '#3a5468');
  if (night) quad(0.2, span - 0.2, 10, top - 6, 'rgba(255,236,190,0.35)');
  // 화강암 기둥 (칸마다) · 받침돌
  for (let k = 0; k <= span; k++) {
    const s = Math.min(span - 0.09, Math.max(0.09, k));
    quad(s - 0.09, s + 0.09, 0, top, '#d8d2c6');
    quad(s + 0.05, s + 0.09, 0, top, '#b8b2a4');
  }
  quad(0, span, 0, 7, '#8a8478'); quad(0, span, 6, 7, '#a8a294');
  // 가운데 두 짝 유리문: 놋쇠 틀 · 손잡이
  const mid = span / 2;
  quad(mid - 0.55, mid + 0.55, 6, top - 10, night ? '#ffe6b0' : '#5a7890');
  quad(mid - 0.55, mid + 0.55, top - 12, top - 10, '#c9a23e');
  quad(mid - 0.02, mid + 0.02, 6, top - 10, '#c9a23e');
  quad(mid - 0.58, mid - 0.55, 6, top - 10, '#c9a23e'); quad(mid + 0.55, mid + 0.58, 6, top - 10, '#c9a23e');
  quad(mid - 0.12, mid - 0.08, 26, 44, '#e8c860'); quad(mid + 0.08, mid + 0.12, 26, 44, '#e8c860');
  // 처마 띠: 남색 · 위아래 금줄 (간판은 이 위에 붙는다)
  quad(0, span, top, GPX, '#1e3a5c'); quad(0, span, top, top + 2, '#c9a23e'); quad(0, span, GPX - 2, GPX, '#c9a23e');
  // ATM 두 대 (문에서 먼 쪽 끝 칸)
  const as = span >= 3 ? span - 0.9 : 0.2;
  for (const o of [0, 0.38]) {
    const s0 = as + o - 0.18, s1 = as + o + 0.14;
    if (s1 > span - 0.1 || s0 < 0.1) continue;
    quad(s0, s1, 6, 52, '#5a6470');
    quad(s0 + 0.04, s1 - 0.04, 30, 44, night ? '#8adcff' : '#6ab8d8');
    quad(s0 + 0.04, s1 - 0.04, 22, 26, '#2a2a2a');
    quad(s0, s1, 46, 52, '#c8302a');
  }
}

/** 이름으로 종교를 가린다 (지도에는 종교 표시가 빠진 곳이 많다). 모르면 태국 사원(가장 흔함) */
type Faith = 'buddhist' | 'church' | 'mosque' | 'sikh';
export function faithOf(b: Building): Faith {
  const p = mainPoi(b);
  const n = `${p?.n ?? ''} ${p?.nen ?? ''}`.toLowerCase();
  if (/church|chapel|cathedral|คริสต|โบสถ์คริสต์|อาสนวิหาร|christ|catholic/.test(n)) return 'church';
  if (/mosque|masjid|มัสยิด|surau|สุเหร่า/.test(n)) return 'mosque';
  if (/sikh|gurdwara|gurudwara|ซิกข์|namdhari|นามธารี|sangat/.test(n)) return 'sikh';
  return 'buddhist';
}

type Proj = (x: number, y: number, z: number) => [number, number];
const poly = (g: CanvasRenderingContext2D, pts: [number, number][], fill: string, stroke?: string, lw = 1.5) => {
  g.beginPath(); g.moveTo(...pts[0]); for (const p of pts.slice(1)) g.lineTo(...p); g.closePath();
  g.fillStyle = fill; g.fill(); if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); }
};

/** 교회: 가파른 회색 박공 + 앞쪽 종탑(뾰족 지붕·십자가) */
function churchRoof(g: CanvasRenderingContext2D, P: Proj, i0: number, j0: number, w: number, d: number, z0: number) {
  const along = w >= d, i1 = i0 + w, j1 = j0 + d;
  const H = Math.min(110, (along ? d : w) * 26 + 24);
  if (along) {
    const jm = (j0 + j1) / 2;
    poly(g, [P(i0 - 0.1, j1 + 0.15, z0), P(i1 + 0.1, j1 + 0.15, z0), P(i1 + 0.1, jm, z0 + H), P(i0 - 0.1, jm, z0 + H)], '#5d6168', '#3d4046');
    poly(g, [P(i1 + 0.1, j0 - 0.15, z0), P(i1 + 0.1, j1 + 0.15, z0), P(i1 + 0.1, jm, z0 + H)], '#d8d1c2', '#9a9286');
    const [cx, cy] = P(i1 + 0.1, jm, z0 + H * 0.45); g.fillStyle = '#6a4a8a'; g.beginPath(); g.arc(cx, cy, Math.max(3, H * 0.08), 0, Math.PI * 2); g.fill(); // 둥근 창
  } else {
    const im = (i0 + i1) / 2;
    poly(g, [P(i1 + 0.15, j0 - 0.1, z0), P(i1 + 0.15, j1 + 0.1, z0), P(im, j1 + 0.1, z0 + H), P(im, j0 - 0.1, z0 + H)], '#4f535a', '#3d4046');
    poly(g, [P(i0 - 0.15, j1 + 0.1, z0), P(i1 + 0.15, j1 + 0.1, z0), P(im, j1 + 0.1, z0 + H)], '#d8d1c2', '#9a9286');
  }
  // 종탑: 앞(+i,+j) 모서리 쪽 네모 기둥
  const s = 0.45, ti = along ? i1 - 0.6 : (i0 + i1) / 2, tj = along ? (j0 + j1) / 2 : j1 - 0.6;
  const zt = z0 + H * 1.15, zs = zt + H * 0.7;
  poly(g, [P(ti + s, tj - s, z0), P(ti + s, tj + s, z0), P(ti + s, tj + s, zt), P(ti + s, tj - s, zt)], '#cfc7b6');
  poly(g, [P(ti - s, tj + s, z0), P(ti + s, tj + s, z0), P(ti + s, tj + s, zt), P(ti - s, tj + s, zt)], '#e6dfd0');
  const [bx, by] = P(ti + s, tj, zt - H * 0.3); g.fillStyle = '#2b2a30'; g.fillRect(bx - 2, by - 6, 4, 8);
  poly(g, [P(ti + s, tj - s, zt), P(ti + s, tj + s, zt), P(ti, tj, zs)], '#474b52');
  poly(g, [P(ti - s, tj + s, zt), P(ti + s, tj + s, zt), P(ti, tj, zs)], '#5d6168');
  const [kx, ky] = P(ti, tj, zs); g.fillStyle = '#e0b437'; g.fillRect(kx - 1, ky - 14, 2, 14); g.fillRect(kx - 5, ky - 10, 10, 2);
}

/** 이슬람 사원·시크 사원: 평평한 지붕 위 큰 돔 (+ 이슬람은 첨탑, 시크는 작은 금빛 돔 넷) */
function domeRoof(g: CanvasRenderingContext2D, P: Proj, i0: number, j0: number, w: number, d: number, z0: number, faith: 'mosque' | 'sikh') {
  const i1 = i0 + w, j1 = j0 + d;
  const dome = (ic: number, jc: number, zb: number, R: number, light: string, dark: string, tip: string) => {
    const [cx, cy] = P(ic, jc, zb);
    const rx = R, rz = R * 1.15;
    g.fillStyle = dark; g.fillRect(cx - rx * 0.92, cy - rz * 0.18, rx * 1.84, rz * 0.22); // 받침
    const gr = g.createLinearGradient(cx - rx, 0, cx + rx, 0); gr.addColorStop(0, light); gr.addColorStop(0.55, light); gr.addColorStop(1, dark);
    g.fillStyle = gr; g.beginPath(); g.ellipse(cx, cy - rz * 0.18, rx, rz, 0, Math.PI, Math.PI * 2); g.closePath(); g.fill();
    g.fillStyle = tip; g.fillRect(cx - 1, cy - rz * 1.18 - 10, 2, 10); g.beginPath(); g.arc(cx, cy - rz * 1.18 - 11, 2.2, 0, Math.PI * 2); g.fill();
  };
  const R = Math.min(46, Math.min(w, d) * 7 + 8);
  const ic = (i0 + i1) / 2, jc = (j0 + j1) / 2;
  if (faith === 'mosque') {
    dome(ic, jc, z0, R, '#3f9a6c', '#22603f', '#e0b437');
    // 첨탑: 오른쪽 모서리 (돔과 겹치지 않게)
    const ti = i1 - 0.5, tj = j0 + 0.5, th = R * 3.4;
    const [mx, my] = P(ti, tj, z0);
    g.fillStyle = '#ece6d8'; g.fillRect(mx - 4, my - th, 8, th);
    g.fillStyle = '#cfc6b2'; g.fillRect(mx + 1, my - th, 3, th);
    g.fillStyle = '#d9d2c2'; g.fillRect(mx - 6, my - th * 0.72, 12, 3); g.fillRect(mx - 6, my - th * 0.4, 12, 3);
    g.fillStyle = '#2f7a55'; g.beginPath(); g.moveTo(mx - 5, my - th); g.lineTo(mx + 5, my - th); g.lineTo(mx, my - th - 14); g.closePath(); g.fill();
  } else {
    for (const [a, c] of [[i0 + 0.5, j0 + 0.5], [i1 - 0.5, j0 + 0.5], [i0 + 0.5, j1 - 0.5], [i1 - 0.5, j1 - 0.5]] as [number, number][]) {
      if (a + c < ic + jc) dome(a, c, z0, R * 0.32, '#f2d27a', '#b88a2e', '#e0b437');
    }
    dome(ic, jc, z0, R, '#f5f1e8', '#c9c0ae', '#e0b437');
    for (const [a, c] of [[i0 + 0.5, j0 + 0.5], [i1 - 0.5, j0 + 0.5], [i0 + 0.5, j1 - 0.5], [i1 - 0.5, j1 - 0.5]] as [number, number][]) {
      if (a + c >= ic + jc) dome(a, c, z0, R * 0.32, '#f2d27a', '#b88a2e', '#e0b437');
    }
  }
}

/** 사원 지붕: 붉은 기와 박공 두 겹, 초록 테두리, 금빛 용마루와 처마 끝 장식(초파) */
function templeRoof(g: CanvasRenderingContext2D, P: (x: number, y: number, z: number) => [number, number], i0: number, j0: number, w: number, d: number, z0: number) {
  const along = w >= d; // 용마루 방향
  const i1 = i0 + w, j1 = j0 + d;
  const H = Math.min(90, (along ? d : w) * 18 + 20);
  const quad = (pts: [number, number][], fill: string, stroke?: string) => { g.beginPath(); g.moveTo(...pts[0]); for (const p of pts.slice(1)) g.lineTo(...p); g.closePath(); g.fillStyle = fill; g.fill(); if (stroke) { g.strokeStyle = stroke; g.lineWidth = 1.5; g.stroke(); } };
  const tiers = [{ inset: -0.25, z: 0, h: H * 0.55 }, { inset: 0.35, z: H * 0.38, h: H * 0.62 }];
  for (const tr of tiers) {
    const a0 = i0 - tr.inset * (along ? 0 : -1) * 0, ii0 = i0 - (along ? 0.25 : -tr.inset), ii1 = i1 + (along ? 0.25 : -tr.inset), jj0 = j0 - (along ? -tr.inset : 0.25), jj1 = j1 + (along ? -tr.inset : 0.25);
    void a0;
    const zb = z0 + tr.z, zt = z0 + tr.z + tr.h;
    if (along) {
      const jm = (jj0 + jj1) / 2;
      quad([P(ii0, jj1, zb), P(ii1, jj1, zb), P(ii1, jm, zt), P(ii0, jm, zt)], '#b5452e', '#3f6a3a'); // 앞(+j) 경사
      quad([P(ii1, jj0, zb), P(ii1, jj1, zb), P(ii1, jm, zt)], '#8a3424', '#c9a23e'); // 박공 삼각형
      g.strokeStyle = '#e0b437'; g.lineWidth = 2; g.beginPath(); g.moveTo(...P(ii0, jm, zt)); g.lineTo(...P(ii1, jm, zt)); g.stroke();
      const [fx, fy] = P(ii1, jm, zt); g.fillStyle = '#e0b437'; g.beginPath(); g.moveTo(fx, fy); g.quadraticCurveTo(fx + 8, fy - 6, fx + 6, fy - 16); g.lineTo(fx + 3, fy - 2); g.fill();
    } else {
      const im = (ii0 + ii1) / 2;
      quad([P(ii1, jj0, zb), P(ii1, jj1, zb), P(im, jj1, zt), P(im, jj0, zt)], '#9a3a28', '#3f6a3a'); // 오른쪽(+i) 경사
      quad([P(ii0, jj1, zb), P(ii1, jj1, zb), P(im, jj1, zt)], '#b5452e', '#c9a23e');
      g.strokeStyle = '#e0b437'; g.lineWidth = 2; g.beginPath(); g.moveTo(...P(im, jj0, zt)); g.lineTo(...P(im, jj1, zt)); g.stroke();
      const [fx, fy] = P(im, jj1, zt); g.fillStyle = '#e0b437'; g.beginPath(); g.moveTo(fx, fy); g.quadraticCurveTo(fx - 8, fy - 6, fx - 6, fy - 16); g.lineTo(fx - 3, fy - 2); g.fill();
    }
  }
}

function putTo(D: Uint8ClampedArray, W: number, H: number, key: string, sx: number, sy: number, pal: Uint8ClampedArray[]) {
  const m = bld.meta[key];
  if (!m) return;
  let t = lutMemo.get(pal); if (!t) lutMemo.set(pal, (t = lutOf(pal)));
  stamp(bld, new Uint32Array(D.buffer), W, H, m as unknown as number[], sx, sy, t);
}
const lutMemo = new WeakMap<object, Uint32Array>(); // 323차

// ───────────────────────── 바닥 ─────────────────────────
export const CHUNK = 24;
const GROUND_KEY: Record<string, string> = { road: 'road', median: 'median', walk: 'walk', soi: 'soi', cross: 'cross', lot: 'lot', block: 'block', park: 'park', water: 'water', hill: 'park' };
// ───────────────────────── 21차: 땅의 프랙탈 결 ─────────────────────────
// 같은 타일 네 장이 되풀이되어도 넓게 보면 한 번도 같은 데가 없도록: 큰 결(동네의 볕·그늘) → 중간 결(닳은 자리·젖은 자리)
// → 작은 결(얼룩) 세 겹을 전체 지도 좌표로 겹치고(구역 경계에서 이어진다), 그 위에 흔적(기름 자국·금·껌·낙엽·꽃·맨홀)을 뿌린다.
// 흔적은 중간 결이 짙은 곳에 몰린다 — 닳은 데가 더 닳고, 낙엽은 낙엽 곁에 쌓인다 (자기 닮음)
const nh = (x: number, y: number, s: number) => { let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(s, 1442695041); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967295; };
function vnoise(x: number, y: number, s: number) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = nh(xi, yi, s), b = nh(xi + 1, yi, s), c = nh(xi, yi + 1, s), d = nh(xi + 1, yi + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
/** 세 겹의 결 (0~1) · 결을 살짝 비틀어 격자 냄새를 지운다 */
export function groundGrain(x: number, y: number): { big: number; mid: number; fine: number } {
  const wx = x + (vnoise(x / 29, y / 29, 7) - 0.5) * 9, wy = y + (vnoise(x / 29 + 40, y / 29, 8) - 0.5) * 9;
  return { big: vnoise(wx / 43, wy / 43, 1), mid: vnoise(wx / 11, wy / 11, 2), fine: vnoise(wx / 3.4, wy / 3.4, 3) };
}
type Rgb = [number, number, number];
/** 땅마다 결이 밝을 때 · 어두울 때 물드는 빛깔과 세기 */
const GRAIN: Record<string, { hi: Rgb; lo: Rgb; k: number }> = {
  road: { hi: [226, 214, 190], lo: [12, 14, 20], k: 0.34 },
  cross: { hi: [226, 214, 190], lo: [12, 14, 20], k: 0.16 },
  median: { hi: [230, 220, 190], lo: [30, 40, 30], k: 0.18 },
  walk: { hi: [244, 232, 206], lo: [44, 52, 46], k: 0.27 },
  soi: { hi: [236, 222, 194], lo: [36, 40, 40], k: 0.3 },
  park: { hi: [222, 204, 118], lo: [18, 58, 26], k: 0.34 },
  lot: { hi: [236, 224, 200], lo: [86, 70, 52], k: 0.3 },
  block: { hi: [236, 224, 200], lo: [86, 70, 52], k: 0.24 },
  water: { hi: [210, 236, 240], lo: [20, 40, 60], k: 0.14 },
};
function paintGrain(g: CanvasRenderingContext2D, z: Zone, minX: number, minY: number, W: number, H: number, heaven: boolean) {
  const R = 16, lw = Math.ceil(W / R), lh = Math.ceil(H / R); // 22차: 16px마다 한 점 (결은 넓어서 충분, 덩어리당 비용 1/4)
  const low = document.createElement('canvas');
  low.width = lw; low.height = lh;
  const lg = low.getContext('2d')!;
  const im = lg.createImageData(lw, lh);
  const o = z.origin ?? { i: 0, j: 0 };
  for (let py = 0; py < lh; py++)
    for (let px = 0; px < lw; px++) {
      const X = (px + 0.5) * R + minX, Y = (py + 0.5) * R + minY;
      const ti = (X / (TW / 2) + Y / (TH / 2)) / 2, tj = (Y / (TH / 2) - X / (TW / 2)) / 2;
      const t = groundAt(z, Math.floor(ti), Math.floor(tj));
      const spec = GRAIN[t];
      if (!spec) continue;
      const n = groundGrain(ti + o.i, tj + o.j);
      const v = n.big * 0.5 + n.mid * 0.32 + n.fine * 0.18 - 0.5; // -0.5 ~ 0.5
      const col = heaven ? (v > 0 ? [255, 246, 214] as Rgb : [196, 206, 230] as Rgb) : v > 0 ? spec.hi : spec.lo;
      const a = Math.min(1, Math.abs(v) * 2.3) * spec.k * (heaven ? 0.7 : 1);
      const q = (py * lw + px) * 4;
      im.data[q] = col[0]; im.data[q + 1] = col[1]; im.data[q + 2] = col[2]; im.data[q + 3] = Math.round(a * 255);
    }
  lg.putImageData(im, 0, 0);
  g.save();
  g.globalCompositeOperation = 'source-atop';
  g.imageSmoothingEnabled = true;
  g.drawImage(low, 0, 0, lw * R, lh * R);
  g.restore();
  g.imageSmoothingEnabled = false;
}
/** 칸 하나의 흔적. 중간 결이 짙을수록 잘 생긴다 */
function paintDecal(g: CanvasRenderingContext2D, t: string, gi: number, gj: number, S: (x: number, y: number) => [number, number], i: number, j: number, heaven: boolean) {
  const mid = groundGrain(gi + 0.5, gj + 0.5).mid;
  const dens = 0.35 + mid * 1.3;
  let seed = nh(gi, gj, 99) * 4294967295 >>> 0;
  const r = () => ((seed = Math.imul(seed ^ (seed >>> 15), 2246822519) + 0x9e3779b9 >>> 0) / 4294967295);
  const roll = r();
  const at = (a: number, b: number) => S(i + a, j + b);
  const dot = (a: number, b: number, w: number, h: number, col: string) => { const [x, y] = at(a, b); g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const blob = (a: number, b: number, rr: number, col: string) => { const [x, y] = at(a, b); g.fillStyle = col; g.beginPath(); g.ellipse(x, y, rr * TW / 2, rr * TH / 2, 0, 0, Math.PI * 2); g.fill(); };
  const crack = (col: string) => {
    let a = 0.15 + r() * 0.7, b = 0.15 + r() * 0.7;
    g.strokeStyle = col; g.lineWidth = 1; g.beginPath();
    let [x, y] = at(a, b); g.moveTo(Math.round(x) + 0.5, Math.round(y) + 0.5);
    for (let k = 0; k < 4 + Math.floor(r() * 3); k++) { a = Math.max(0.05, Math.min(0.95, a + (r() - 0.5) * 0.3)); b = Math.max(0.05, Math.min(0.95, b + (r() - 0.5) * 0.3)); [x, y] = at(a, b); g.lineTo(Math.round(x) + 0.5, Math.round(y) + 0.5); }
    g.stroke();
  };
  const flowers = (n: number, cols: string[]) => { for (let k = 0; k < n; k++) dot(0.15 + r() * 0.7, 0.15 + r() * 0.7, 2, 2, cols[Math.floor(r() * cols.length)]); };
  if (heaven) {
    // 천국: 때도 금도 없다. 꽃잎과 금빛 티끌만
    if (t === 'park' && roll < 0.22 * dens) flowers(4 + Math.floor(r() * 6), ['#ffffff', '#ffe27a', '#f6b8c8', '#c8b8f0']);
    else if (t !== 'water' && t !== 'park' && roll < 0.07 * dens) flowers(2 + Math.floor(r() * 4), ['#f8d8e0', '#ffffff', '#ffe9a8']);
    else if (t !== 'water' && roll > 1 - 0.05 * dens) dot(0.2 + r() * 0.6, 0.2 + r() * 0.6, 1, 1, '#ffd65a');
    return;
  }
  if (t === 'road') {
    if (roll < 0.07 * dens) { const a = 0.25 + r() * 0.5, b = 0.25 + r() * 0.5, rr = 0.1 + r() * 0.18; blob(a, b, rr, 'rgba(8,8,12,0.2)'); blob(a + 0.03, b, rr * 0.55, 'rgba(8,8,14,0.22)'); }
    else if (roll < 0.11 * dens) { const a = r() * 0.4, b = r() * 0.4, w = 0.35 + r() * 0.4, h = 0.3 + r() * 0.4; const p = [at(a, b), at(a + w, b), at(a + w, b + h), at(a, b + h)]; g.fillStyle = 'rgba(52,54,58,0.3)'; g.beginPath(); p.forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); g.strokeStyle = 'rgba(16,16,18,0.32)'; g.lineWidth = 1; g.stroke(); }
    else if (roll < 0.17 * dens) crack('rgba(14,14,18,0.42)');
    else if (roll > 0.993) { const [x, y] = at(0.5, 0.5); g.fillStyle = '#3c3b39'; g.beginPath(); g.ellipse(x, y, 10, 5, 0, 0, Math.PI * 2); g.fill(); g.strokeStyle = '#26252a'; g.lineWidth = 1; g.stroke(); g.strokeStyle = 'rgba(120,118,112,0.5)'; for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(x - 7, y + k * 1.6); g.lineTo(x + 7, y + k * 1.6); g.stroke(); } }
  } else if (t === 'walk' || t === 'soi') {
    if (roll < 0.06 * dens) crack(t === 'walk' ? 'rgba(70,64,56,0.4)' : 'rgba(30,30,32,0.4)');
    else if (roll < 0.16 * dens) for (let k = 0, n = 1 + Math.floor(r() * 3); k < n; k++) dot(0.15 + r() * 0.7, 0.15 + r() * 0.7, 2, 1, 'rgba(40,36,34,0.5)'); // 껌 자국
    else if (roll < 0.25 * dens) flowers(3 + Math.floor(r() * 5), ['#6f8a3a', '#a89a3a', '#8a5a2a', '#c8a048']); // 낙엽
    else if (t === 'soi' && roll < 0.27 * dens) { const a = 0.3 + r() * 0.4, b = 0.3 + r() * 0.4, rr = 0.14 + r() * 0.16; blob(a, b, rr, 'rgba(110,140,160,0.34)'); const [x, y] = at(a - rr * 0.3, b - rr * 0.3); g.fillStyle = 'rgba(230,240,248,0.5)'; g.fillRect(Math.round(x), Math.round(y), 5, 1); } // 물웅덩이
    else if (t === 'walk' && roll > 0.99) { const p = [at(0.35, 0.4), at(0.65, 0.4), at(0.65, 0.6), at(0.35, 0.6)]; g.fillStyle = '#2a2a2c'; g.beginPath(); p.forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); g.strokeStyle = '#6a6862'; g.lineWidth = 1; for (let k = 1; k < 4; k++) { const a = at(0.35 + k * 0.075, 0.4), b = at(0.35 + k * 0.075, 0.6); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); } } // 빗물받이
  } else if (t === 'park') {
    if (roll < 0.14 * dens) flowers(4 + Math.floor(r() * 6), ['#ffffff', '#f2d23a', '#e87aa0', '#a88ad8', '#f29a4a']);
    else if (roll < 0.36 * dens) { g.strokeStyle = 'rgba(20,60,24,0.55)'; g.lineWidth = 1; for (let k = 0; k < 3; k++) { const [x, y] = at(0.2 + r() * 0.6, 0.2 + r() * 0.6); g.beginPath(); g.moveTo(Math.round(x) + 0.5, Math.round(y)); g.lineTo(Math.round(x) + 0.5 + (r() - 0.5) * 2, Math.round(y) - 3); g.stroke(); } }
    else if (roll < 0.4 * dens) blob(0.3 + r() * 0.4, 0.3 + r() * 0.4, 0.12 + r() * 0.15, 'rgba(130,100,64,0.3)');
  } else if (t === 'lot' || t === 'block') {
    if (roll < 0.3 * dens) for (let k = 0; k < 5; k++) dot(0.1 + r() * 0.8, 0.1 + r() * 0.8, 1, 1, r() < 0.5 ? 'rgba(250,244,230,0.55)' : 'rgba(60,50,40,0.45)');
    else if (roll < 0.36 * dens) { g.strokeStyle = 'rgba(70,110,50,0.7)'; g.lineWidth = 1; const [x, y] = at(0.3 + r() * 0.4, 0.3 + r() * 0.4); for (let k = -1; k <= 1; k++) { g.beginPath(); g.moveTo(Math.round(x) + 0.5, Math.round(y)); g.lineTo(Math.round(x) + 0.5 + k * 2, Math.round(y) - 3); g.stroke(); } }
  }
}

// 19차: 계단처럼 꺾이는 경계(풀밭·물·공터·보도·골목)는 모서리 반쪽을 이웃 땅 그림으로 덮어 비스듬한 선으로 · 연못 위 보도는 나무 다리
const SOFT: Record<string, number> = { water: 0, lot: 1, block: 1, park: 2, walk: 3, soi: 3, road: 4, median: 5 }; // 38차: 비스듬한 대로의 가장자리도 (강남대로 · 아속 몬뜨리)
/** 311차 바바오요의 강물: 바닥 조각의 물 네 장을 누런 풀빛으로 물들인 것 (한 번만) */
let riverA: Atlas | null = null;
function riverAtlas(src: Atlas): Atlas {
  if (riverA) return riverA;
  const ms = [0, 1, 2, 3].map((k) => src.meta[`water-${k}`]).filter(Boolean), c = document.createElement('canvas');
  c.width = Math.max(1, ms.reduce((a, m) => a + m[2] + 2, 0)); c.height = Math.max(1, ...ms.map((m) => m[3]));
  const g = c.getContext('2d')!, meta: Atlas['meta'] = {} as Atlas['meta']; let x = 0;
  ms.forEach((m, k) => { g.drawImage(src.img, m[0], m[1], m[2], m[3], x, 0, m[2], m[3]); meta[`water-${k}`] = [x, 0, m[2], m[3], m[4], m[5]] as Atlas['meta'][string]; x += m[2] + 2; });
  g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(122,108,62,0.66)'; g.fillRect(0, 0, c.width, c.height);
  return (riverA = { ...src, img: c as unknown as Atlas['img'], meta });
}
export function isBridge(z: Zone, i: number, j: number) { return !coastOn(z) && groundAt(z, i, j) === 'walk' && [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, b]) => groundAt(z, i + a, j + b) === 'water').length >= 2; }
/** 87차: 이 칸에서 이웃 땅 그림이 덮는 모서리 반쪽들 (땅 그림과 눈 덮개가 같은 비스듬한 선을 쓰게 따로 뺐다) — tri는 칸 좌표 세 점 */
export function softCorners(z: Zone, i: number, j: number): { X: string; tri: [number, number][]; from: [number, number] }[] {
  const t = groundAt(z, i, j), pt = SOFT[t];
  if (pt === undefined || isBridge(z, i, j)) return [];
  const N = (a: number, b: number) => groundAt(z, i + a, j + b);
  const corners: [[number, number], [number, number], [number, number], [number, number], [number, number], [number, number][]][] = [
    [[-1, 0], [0, -1], [-1, -1], [1, 0], [0, 1], [[i, j], [i + 1, j], [i, j + 1]]],
    [[1, 0], [0, -1], [1, -1], [-1, 0], [0, 1], [[i + 1, j], [i + 1, j + 1], [i, j]]],
    [[1, 0], [0, 1], [1, 1], [-1, 0], [0, -1], [[i + 1, j + 1], [i, j + 1], [i + 1, j]]],
    [[-1, 0], [0, 1], [-1, 1], [1, 0], [0, -1], [[i, j + 1], [i, j], [i + 1, j + 1]]],
  ];
  const out: { X: string; tri: [number, number][]; from: [number, number] }[] = [];
  for (const [n1, n2, dg, o1, o2, tri] of corners) {
    const X = N(n1[0], n1[1]);
    if (X === t || X !== N(n2[0], n2[1]) || X !== N(dg[0], dg[1]) || N(o1[0], o1[1]) === X || N(o2[0], o2[1]) === X) continue;
    const px = SOFT[X];
    if (px === undefined || px <= pt || isBridge(z, i + n1[0], j + n1[1])) continue;
    out.push({ X, tri, from: [i + n1[0], j + n1[1]] });
  }
  return out;
}
export function drawGroundKit(z: Zone, i0: number, j0: number, clip?: { i0: number; i1: number; j0: number; j1: number } | null, heaven = false): { canvas: HTMLCanvasElement; x: number; y: number } | null {
  const i1 = z.beyond ? i0 + CHUNK : Math.min(z.W, i0 + CHUNK), j1 = z.beyond ? j0 + CHUNK : Math.min(z.H, j0 + CHUNK); // 32차: 지도 밖까지
  let any = false;
  for (let j = j0; j < j1 && !any; j++) for (let i = i0; i < i1; i++) if (groundAt(z, i, j) !== 'void') { any = true; break; }
  if (!any) return null;
  const minX = (i0 - j1) * (TW / 2), minY = (i0 + j0) * (TH / 2);
  const c = document.createElement('canvas');
  c.width = (i1 - i0 + j1 - j0) * (TW / 2) + 2;
  c.height = (i1 - i0 + j1 - j0) * (TH / 2) + 18; // 35차: 아래 끝 축대가 잘리지 않게
  const g = c.getContext('2d')!;
  g.imageSmoothingEnabled = false;
  const S = (x: number, y: number): [number, number] => { const [a, b] = iso(x, y); return [a - minX, b - minY]; };
  const bridge = (i: number, j: number) => isBridge(z, i, j);
  // 161차 파리: 보도는 밝은 화강석 판 · 찻길(건널목 · 골목)은 작은 돌을 깐 파베 · 가운데 띠는 돌 (구운 파리 바닥 조각)
  const paris = z.city === 'paris' && !!frg;
  const FR_G: Record<string, string> = { walk: 'frwalk', road: 'frroad', cross: 'frroad', soi: 'frroad', median: 'frmedian' };
  const brown = z.city === 'baba' ? riverAtlas(ground) : null; // 311차 바바오요: 흙을 실어 나르는 강 — 누런 풀빛
  const gTile = (t: string): [Atlas, string] => (brown && t === 'water' ? [brown, 'water'] : paris && FR_G[t] ? [frg!, FR_G[t]] : [ground, z.city === 'dubai' && t === 'soi' ? 'road' : GROUND_KEY[t] ?? 'lot']); // 318차 두바이: 안쪽 길도 아스팔트
  for (let j = j0; j < j1; j++)
    for (let i = i0; i < i1; i++) {
      const t = groundAt(z, i, j);
      if (t === 'void') continue;
      if (clip && (i < clip.i0 - 1 || i > clip.i1 || j < clip.j0 - 1 || j > clip.j1)) continue; // 20차 천국: 구름 아래는 하늘
      const [ga, gk] = gTile(t);
      const m = ga.meta[`${gk}-${hash(i, j) % 4}`];
      if (!m) continue;
      const [x, y] = S(i, j);
      g.drawImage(ga.img, m[0], m[1], m[2], m[3], x + m[4], y + m[5], m[2], m[3]);
      if (z.sand && (t === 'lot' || t === 'park') && z.sand.has(j * z.W + i)) { // 230차 두바이 해변 모래 (바닥은 빈터 — 그림만 모래 · 물가 두 칸은 젖은 모래)
        const wet = groundAt(z, i + 1, j) === 'water' || groundAt(z, i - 1, j) === 'water' || groundAt(z, i, j + 1) === 'water' || groundAt(z, i, j - 1) === 'water' || groundAt(z, i + 2, j) === 'water' || groundAt(z, i, j - 2) === 'water' || groundAt(z, i - 2, j) === 'water' || groundAt(z, i, j + 2) === 'water';
        paintSand(g, x, y, TW, TH, hash(i * 7 + 3, j * 13 + 1), wet);
        continue;
      }
      if (paris && t === 'walk' && i % 5 === 0) { // 161차 샹젤리제 보도: 밝은 화강석 판 사이 짙은 돌 띠 (길을 가로질러)
        g.beginPath(); const q = [S(i + 0.36, j), S(i + 0.64, j), S(i + 0.64, j + 1), S(i + 0.36, j + 1)]; g.moveTo(q[0][0], q[0][1]); for (const r of q.slice(1)) g.lineTo(r[0], r[1]); g.closePath();
        g.fillStyle = 'rgba(96,94,90,0.30)'; g.fill();
      }
      if (paris && t === 'water') { let sd = hash(i * 31 + 7, j * 17 + 3) || 1; paintBasin(g, z, i, j, x, y, S, () => (sd = (sd * 16807) % 2147483647) / 2147483647); continue; } // 238차 파리 분수 연못: 돌 테두리를 두른 곧은 못
      if (t === 'walk' && bridge(i, j)) {
        g.beginPath(); g.moveTo(x, y); g.lineTo(x + TW / 2, y + TH / 2); g.lineTo(x, y + TH); g.lineTo(x - TW / 2, y + TH / 2); g.closePath();
        g.fillStyle = '#8a6a48'; g.fill();
        g.strokeStyle = '#5e4630'; g.lineWidth = 1;
        for (let k = 1; k < 4; k++) { const a = S(i + k / 4, j), b = S(i + k / 4, j + 1); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }
        continue;
      }
      {
        for (const { X, tri, from } of softCorners(z, i, j)) {
          const [gx, gkx] = gTile(X);
          const mx = gx.meta[`${gkx}-${hash(from[0], from[1]) % 4}`];
          if (!mx) continue;
          g.save();
          g.beginPath();
          tri.forEach(([a, b], k) => { const [qx, qy] = S(a, b); if (k) g.lineTo(qx, qy); else g.moveTo(qx, qy); });
          g.closePath();
          g.clip();
          g.drawImage(gx.img, mx[0], mx[1], mx[2], mx[3], x + mx[4], y + mx[5], mx[2], mx[3]);
          g.restore();
        }
      }
      if (t === 'cross') {
        // 22차: 얼룩말 무늬 — 줄무늬는 차가 달리는 방향과 나란히, 건너는 방향으로 촘촘히. 군데군데 닳았다
        const runI = (groundAt(z, i - 1, j) === 'cross' ? 1 : 0) + (groundAt(z, i + 1, j) === 'cross' ? 1 : 0);
        const runJ = (groundAt(z, i, j - 1) === 'cross' ? 1 : 0) + (groundAt(z, i, j + 1) === 'cross' ? 1 : 0);
        const alongI = runJ >= runI; // 건널목 띠가 j로 길면 차는 i로 달린다 → 줄무늬는 i 방향
        const quad = (a0: number, a1: number, b0: number, b1: number) => {
          const p = alongI ? [S(i + a0, j + b0), S(i + a1, j + b0), S(i + a1, j + b1), S(i + a0, j + b1)] : [S(i + b0, j + a0), S(i + b0, j + a1), S(i + b1, j + a1), S(i + b1, j + a0)];
          g.beginPath(); g.moveTo(p[0][0], p[0][1]); for (const q of p.slice(1)) g.lineTo(q[0], q[1]); g.closePath(); g.fill();
        };
        const wear = hash(i * 3 + 1, j * 5 + 2) % 5;
        g.fillStyle = 'rgba(240,238,230,0.94)';
        quad(0.06, 0.94, 0.08, 0.34);
        quad(0.06, 0.94, 0.58, 0.84);
        // 닳은 자리 (타이어 지나는 곳이 벗겨진다)
        g.fillStyle = 'rgba(70,72,78,0.5)';
        if (wear < 2) quad(0.3 + wear * 0.2, 0.42 + wear * 0.2, 0.08, 0.34);
        if (wear === 3) quad(0.55, 0.7, 0.58, 0.84);
      }
    }
  if (z.city === 'dubai') paintDubaiFloor(g, z, i0, i1, j0, j1, S); // 318차 두바이의 바닥
  // 21차: 프랙탈 결 + 흔적
  paintGrain(g, z, minX, minY, c.width, c.height, heaven);
  const og = z.origin ?? { i: 0, j: 0 };
  for (let j = j0; j < j1; j++)
    for (let i = i0; i < i1; i++) {
      const t = groundAt(z, i, j);
      if (t === 'void' || t === 'cross' || t === 'median' || (t === 'walk' && bridge(i, j)) || z.sand?.has(j * z.W + i)) continue; // 230차: 모래 위엔 기름 자국 · 껌이 없다
      if (clip && (i < clip.i0 || i >= clip.i1 || j < clip.j0 || j >= clip.j1)) continue;
      paintDecal(g, t, i + og.i, j + og.j, S, i, j, heaven);
    }
  // 연석과 차선
  const line = (j: number, a0: number, a1: number, color: string, dashed: boolean, width = 2) => {
    if (j < j0 || j > j1) return;
    const s0 = Math.max(a0, i0), s1 = Math.min(a1 + 1, i1);
    if (s1 <= s0) return;
    const a = S(s0, j), b = S(s1, j);
    g.strokeStyle = color; g.lineWidth = width; g.setLineDash(dashed ? [12, 14] : []);
    g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke();
  };
  const medCol = z.city === 'paris' ? 'rgba(238,236,228,0.92)' : '#d8b63c'; // 160차 파리: 가운데 선도 흰색
  const curbCol = z.city === 'paris' ? '#d4ae3c' : '#c9c2b4'; // 161차 파리: 연석 곁 노란 선 (주차 금지)
  for (const l of z.beyond ? z.lanes.concat(z.beyond.lanes) : z.lanes) {
    if (l.j < j0 - 1 || l.j > j1 || l.i1 < i0 || l.i0 >= i1) continue;
    const mid = Math.floor((Math.max(l.i0, i0) + Math.min(l.i1, i1 - 1)) / 2);
    const up = groundAt(z, mid, l.j - 1), down = groundAt(z, mid, l.j + 1);
    if ((up === 'road' || up === 'cross') && (l.j & 1) === 0) { // 38차: 차선 점선은 두 줄에 하나 (한 칸마다 점선이 깔려 어지럽던 것 — 차는 모든 줄을 그대로 달린다)
      // 38차: 큰 네거리(세로로 찻길이 길게 이어지는 칸)에서는 차선 점선을 끊는다 — 네거리 한가운데에 점선이 어지럽게 깔리던 것
      const rd = (i: number, j: number) => { const g = groundAt(z, i, j); return g === 'road' || g === 'cross' || g === 'median'; };
      const inter = (i: number) => { let n = 0; for (let d = 1; d <= 18 && rd(i, l.j - d); d++) n++; for (let d = 1; d <= 18 && rd(i, l.j + d); d++) n++; return n >= 30; };
      let s = -1;
      for (let i = Math.max(l.i0, i0 - 1); i <= Math.min(l.i1, i1) + 1; i++) {
        const ok = i <= Math.min(l.i1, i1) && !inter(i);
        if (ok && s < 0) s = i;
        if (!ok && s >= 0) { line(l.j, s, i - 1, 'rgba(225,222,212,0.85)', true); s = -1; }
      }
    }
    else if (up === 'median') line(l.j, l.i0, l.i1, medCol, false);
    else if (up === 'walk') { line(l.j, l.i0, l.i1, '#8e877b', false, 3); line(l.j, l.i0, l.i1, curbCol, false, 1); }
    if (down === 'median') line(l.j + 1, l.i0, l.i1, medCol, false);
    else if (down === 'walk') { line(l.j + 1, l.i0, l.i1, '#8e877b', false, 3); line(l.j + 1, l.i0, l.i1, curbCol, false, 1); }
  }
  g.setLineDash([]);
  if (z.hk) paintTramRails(g, z.hk.tram, i0, i1, j0, j1, S); // 113차 홍콩 전차 선로
  paintHill(g, z, i0, i1, j0, j1, S); // 35차 달동네 산비탈 · 축대 · 골목 계단
  if (coastOn(z)) paintCoast(g, z, i0, i1, j0, j1, S, (t, fi, fj, tri) => { // 318차 물가: 잔교 · 호안 · 모래 · 다리 · 풀 둑
    const [ga, gk] = gTile(t), m = ga.meta[`${gk}-${hash(fi, fj) % 4}`]; if (!m) return;
    const ci = Math.min(...tri.map((q) => q[0])), cj = Math.min(...tri.map((q) => q[1])), [x, y] = S(ci, cj);
    g.save(); g.beginPath(); tri.forEach(([a, b], k) => { const [qx, qy] = S(a, b); if (k) g.lineTo(qx, qy); else g.moveTo(qx, qy); }); g.closePath(); g.clip();
    g.drawImage(ga.img, m[0], m[1], m[2], m[3], x + m[4], y + m[5], m[2], m[3]); g.restore();
  });
  if (z.city === 'hk') paintSeawall(g, z, i0, i1, j0, j1, S); // 203차 홍콩 물가: 땅과 바다가 만나는 곳의 돌 호안
  return { canvas: c, x: minX, y: minY };
}

/**
 * 203차 홍콩 물가의 호안(護岸): 땅이 물보다 한 길 높다 — 물 칸 쪽에서 본 땅 끝에 돌벽 면을 세운다.
 *  · 보이는 면(물이 땅의 앞쪽 +i · +j 에 있을 때): 화강석 덮개돌 · 벽면(왼쪽 면 밝게 · 오른쪽 면 어둡게) · 이끼 낀 물때 줄 · 물에 닿는 흰 물결
 *  · 안 보이는 면(물이 땅의 뒤쪽): 땅 끝 덮개돌 한 줄과 물에 진 그늘만
 *  벽은 물 칸이 속한 덩어리에서 그린다 (땅 칸을 다 깐 뒤 — 이웃 칸에 덮이지 않게)
 */
function paintSeawall(g: CanvasRenderingContext2D, z: Zone, i0: number, i1: number, j0: number, j1: number, S: (x: number, y: number) => [number, number]) {
  const wet = (i: number, j: number) => groundAt(z, i, j) === 'water';
  const land = (i: number, j: number) => { const t = groundAt(z, i, j); return t !== 'water' && t !== 'void'; };
  const H = 11;
  const face = (a: [number, number], b: [number, number], lit: boolean, seed: number) => {
    const [ax, ay] = S(a[0], a[1]), [bx, by] = S(b[0], b[1]);
    const quad = (z0: number, z1: number, col: string) => { g.beginPath(); g.moveTo(ax, ay + z0); g.lineTo(bx, by + z0); g.lineTo(bx, by + z1); g.lineTo(ax, ay + z1); g.closePath(); g.fillStyle = col; g.fill(); };
    quad(0, H, lit ? '#8d8a82' : '#6c6a64');
    quad(0, 2, lit ? '#c4c0b4' : '#a6a298'); // 덮개돌
    quad(H - 4, H - 1, lit ? '#4e5a4a' : '#3e483c'); // 물때 · 이끼
    quad(H - 1, H + 1, 'rgba(18,32,44,0.55)'); // 물에 진 벽 그늘
    g.strokeStyle = lit ? 'rgba(60,58,54,0.5)' : 'rgba(40,38,36,0.5)'; g.lineWidth = 1; // 돌 이음매
    for (let k = 1; k < 4; k++) { const t = (k + (seed % 2) * 0.5) / 4, x = ax + (bx - ax) * t, y = ay + (by - ay) * t; g.beginPath(); g.moveTo(Math.round(x) + 0.5, y + 2); g.lineTo(Math.round(x) + 0.5, y + (k % 2 ? 6 : H - 4)); g.stroke(); }
    g.fillStyle = 'rgba(255,255,255,0.55)'; // 벽에 부딪는 물결
    for (let k = 0; k < 3; k++) { const t = ((seed * 7 + k * 5) % 10) / 10, x = ax + (bx - ax) * t, y = ay + (by - ay) * t + H + 1; g.fillRect(Math.round(x), Math.round(y), 3, 1); }
  };
  // 물가 턱돌: 땅 끝을 따라 낮은 화강석 턱 (윗면 · 이쪽을 보는 앞면) — 물이 뒤에 있는 물가도 땅이 높아 보이게
  const KH = 8, KD = 0.18;
  const kerb = (pts: [number, number][], front: [number, number][], top: string, side: string) => {
    const P2 = (q: [number, number], z: number): [number, number] => { const [x, y] = S(q[0], q[1]); return [x, y - z]; };
    const fill = (qs: [number, number][], col: string) => { g.beginPath(); qs.forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fillStyle = col; g.fill(); };
    fill([...front.map((q) => P2(q, 0)), ...front.slice().reverse().map((q) => P2(q, KH))], side);
    fill(pts.map((q) => P2(q, KH)), top);
    g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 1; const [x0, y0] = P2(pts[0], KH), [x1, y1] = P2(pts[1], KH); g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
  };
  const shadowBand = (a: [number, number], b: [number, number]) => { const [ax, ay] = S(a[0], a[1]), [bx, by] = S(b[0], b[1]); g.strokeStyle = 'rgba(10,24,36,0.32)'; g.lineWidth = 4; g.beginPath(); g.moveTo(ax, ay - KH - 2); g.lineTo(bx, by - KH - 2); g.stroke(); g.fillStyle = 'rgba(255,255,255,0.5)'; for (let k = 0; k < 2; k++) { const t = 0.2 + k * 0.45; g.fillRect(Math.round(ax + (bx - ax) * t), Math.round(ay + (by - ay) * t - KH - 7), 4, 1); } }; // 물 쪽: 턱 그늘 · 잔물결
  const lip = (a: [number, number], b: [number, number]) => {
    shadowBand(a, b);
    if (a[1] === b[1]) kerb([a, b, [b[0], b[1] + KD], [a[0], a[1] + KD]], [[a[0], a[1] + KD], [b[0], b[1] + KD]], '#cfcbbf', '#9c988e'); // 땅이 앞(+j): 턱의 앞면은 +j
    else kerb([a, b, [b[0] + KD, b[1]], [a[0] + KD, a[1]]], [[a[0] + KD, a[1]], [b[0] + KD, b[1]]], '#c4c0b4', '#86827a'); // 땅이 앞(+i): 앞면은 +i
  };
  for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) {
    if (!wet(i, j)) continue;
    if (land(i, j - 1)) face([i, j], [i + 1, j], true, i * 3 + j); // 땅이 이 물 칸의 뒤(-j): 땅의 앞 왼쪽 면이 보인다
    if (land(i - 1, j)) face([i, j + 1], [i, j], false, i + j * 5); // 땅이 뒤(-i): 땅의 앞 오른쪽 면
    if (land(i, j + 1)) lip([i, j + 1], [i + 1, j + 1]); // 땅이 앞(+j): 벽은 땅에 가려 안 보이고 덮개돌 줄만
    if (land(i + 1, j)) lip([i + 1, j], [i + 1, j + 1]);
  }
}

/** 113차 홍콩 전차 선로: 선 하나가 선로 하나 (궤간 1,067 mm ≈ 0.36칸) — 바닥에 박힌 홈 레일 둘과 그 사이의 짙은 길바닥 */
function paintTramRails(g: CanvasRenderingContext2D, lines: [number, number][][], i0: number, i1: number, j0: number, j1: number, S: (x: number, y: number) => [number, number]) {
  const off = (l: [number, number][], d: number): [number, number][] => l.map(([x, y], k) => {
    const a = l[Math.max(0, k - 1)], b = l[Math.min(l.length - 1, k + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
    return [x - (dy / L) * d, y + (dx / L) * d];
  });
  const path = (pts: [number, number][]) => { g.beginPath(); pts.forEach(([x, y], k) => { const [sx, sy] = S(x, y); if (k) g.lineTo(sx, sy); else g.moveTo(sx, sy); }); };
  g.save(); path([[i0, j0], [i1, j0], [i1, j1], [i0, j1]]); g.closePath(); g.clip(); // 이 덩어리 마름모 안만 (이웃 덩어리와 겹쳐 두 번 칠해지지 않게)
  for (const l of lines) {
    if (!l.some(([x, y]) => x >= i0 - 3 && x <= i1 + 3 && y >= j0 - 3 && y <= j1 + 3)) continue;
    const a = off(l, 0.3), b = off(l, -0.3).reverse();
    path([...a, ...b]); g.closePath(); g.fillStyle = 'rgba(18,18,22,0.16)'; g.fill();
    for (const d of [0.18, -0.18]) {
      const r = off(l, d);
      path(r); g.strokeStyle = 'rgba(20,20,24,0.55)'; g.lineWidth = 2.2; g.stroke();
      path(r); g.strokeStyle = '#a8adb2'; g.lineWidth = 1; g.stroke();
    }
  }
  g.restore();
}
// ───────────────────────── 차 · 소품 ─────────────────────────
function sub(a: Atlas, key: string) {
  const id = `${a === cars ? 'c' : a === frp ? 'f' : a === frw ? 'w' : 'p'}:${key}`;
  let hit = texCache.get(id);
  if (!hit) {
    const m = a.meta[key];
    if (!m) return null;
    let src = (a as Atlas & { src?: Texture['source'] }).src;
    if (!src) { src = Texture.from(a.img).source; src.scaleMode = 'nearest'; (a as Atlas & { src?: Texture['source'] }).src = src; }
    const tex = new Texture({ source: src, frame: new Rectangle(m[0], m[1], m[2], m[3]) });
    hit = { tex, ax: -m[4] / m[2], ay: -m[5] / m[3] };
    texCache.set(id, hit);
  }
  return hit;
}
// 88차: 차를 다시 만들었다 (둥근 몸통 · 지붕 · 기둥 · 범퍼 · 등 · 번호판 · 바퀴집) + 해치백 · SUV · 승합차
export const CAR_MODELS = ['taxi-pink', 'taxi-pink', 'taxi-green', 'sedan-white', 'sedan-black', 'sedan-silver', 'sedan-red', 'sedan-blue', 'hatch-white', 'hatch-mint', 'suv-white', 'pickup', 'pickup', 'tuktuk', 'moto', 'moto', 'bus'];
/** 차 그림: dir = +1 (i 증가, 화면 오른쪽 아래) → se, -1 → nw. 기준점 = 차 바닥 가운데 */
export function carSprite(model: string, dir: 1 | -1) {
  return sub(cars, `${model}-${dir > 0 ? 'se' : 'nw'}`);
}
export function propSprite(kind: string, variant = 0) {
  return sub(props, `${kind}-${variant}`) ?? sub(props, `${kind}-0`) ?? (frp ? sub(frp, `${kind}-${variant % 2}`) ?? sub(frp, `${kind}-0`) : null) ?? (frw ? sub(frw, `${kind}-${variant % 2}`) ?? sub(frw, `${kind}-0`) : null);
}
