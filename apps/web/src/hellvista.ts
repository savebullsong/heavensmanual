// 94차 층 끝 지형 — 위층으로 오르는 산 · 아래층으로 꺼지는 낭떠러지 (시야 끝까지 이어 보이지만 걸어 들어갈 수 없다)
// · 칸마다 높이를 매긴 땅(높이 장)을 뒤에서 앞으로 쌓아 그린다: 윗면 · 앞면(남) · 오른면(동), 같은 높이에서 이어지는 지층 띠
// · 위층 길: 땅에서 솟아 뒤로 갈수록 높아지는 산, 가운데 세 줄은 산을 타고 오르는 계단 (꼭대기에서 위층 빛이 내려온다)
// · 아래층 계단: 땅 끝이 낭떠러지로 꺼지고, 가운데 세 줄 계단이 바위 등성이를 타고 아래층 불빛 속으로 내려간다
// · 1층 위층 길은 산 대신 이면세계의 도심 — 뒤로 갈수록 높아지는 검은 빌딩 숲, 드문드문 켜진 창
// 층마다 바위 색 · 지층 · 장식(용암 금 · 이끼와 죽은 나무 · 가면 · 거울 조각 · 감옥 창 · 숲 · 톱니 · 곰팡이 · 종이 지층 · 기둥 잔해 · 별)이 다르다
import { TW, TH } from './gfx.ts';
import type { VistaPlan } from './zone.ts';
import type { Theme } from './hell.ts';

type RGB = [number, number, number];
const HW = TW / 2, HH = TH / 2;
/** 위층 계단이 한 줄에 오르는 높이 (사람도 이만큼 떠오른다) */
export const VISTA_UP_SS = 30;
/** 아래층 계단: 지도 안은 한 줄에 10 (world.stairDrop과 같다) · 지도 밖은 더 가파르게 */
const DOWN_IN = 10, DOWN_OUT = 20;
/** 앞쪽 몇 줄은 원래 크기로, 그 뒤는 반 크기로 그린다 (멀고 흐린 곳 — 그림 메모리를 아낀다) */
const NEAR_UP = 9, NEAR_DOWN = 6;

const hash = (a: number, b: number, c = 0) => { let h = (a * 374761393 + b * 668265263 + c * 1274126177) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function vnoise(x: number, y: number, seed: number) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
  const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
  const h = (a: number, b: number) => hash(a, b, seed);
  return (h(xi, yi) * (1 - sx) + h(xi + 1, yi) * sx) * (1 - sy) + (h(xi, yi + 1) * (1 - sx) + h(xi + 1, yi + 1) * sx) * sy;
}
const fbm = (x: number, y: number, s: number) => vnoise(x, y, s) * 0.6 + vnoise(x * 2.1, y * 2.1, s + 7) * 0.28 + vnoise(x * 4.3, y * 4.3, s + 13) * 0.12;
const smooth = (t: number) => { const u = Math.max(0, Math.min(1, t)); return u * u * (3 - 2 * u); };
const mix = (a: RGB, b: RGB, k: number): RGB => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const mul = (a: RGB, k: number): RGB => [a[0] * k, a[1] * k, a[2] * k];
const css = (c: RGB, a = 1) => `rgba(${Math.max(0, Math.min(255, Math.round(c[0])))},${Math.max(0, Math.min(255, Math.round(c[1])))},${Math.max(0, Math.min(255, Math.round(c[2])))},${a})`;

type Deco = 'embers' | 'swamp' | 'blood' | 'lava' | 'masks' | 'shards' | 'cells' | 'trees' | 'gears' | 'mold' | 'paper' | 'ruins' | 'stars' | 'dry';
interface Pal { rock: RGB; top: RGB; haze: RGB; deep: RGB; step: RGB; riser: RGB; crack?: RGB; light: RGB; low: RGB; deco: Deco }
const PAL: Record<Theme, Pal> = {
  alley: { rock: [86, 80, 76], top: [110, 102, 94], haze: [44, 36, 40], deep: [10, 8, 12], step: [120, 112, 102], riser: [70, 64, 60], light: [255, 226, 170], low: [200, 130, 80], deco: 'dry' }, // 331차 16층
  ash: { rock: [78, 70, 66], top: [104, 96, 88], haze: [40, 26, 22], deep: [12, 6, 6], step: [104, 98, 90], riser: [54, 50, 48], crack: [255, 112, 36], light: [255, 222, 176], low: [255, 96, 36], deco: 'embers' },
  swamp: { rock: [60, 64, 46], top: [64, 82, 42], haze: [30, 38, 28], deep: [8, 12, 8], step: [96, 76, 52], riser: [52, 40, 28], light: [214, 232, 176], low: [130, 176, 86], deco: 'swamp' },
  market: { rock: [92, 42, 36], top: [112, 56, 44], haze: [46, 14, 12], deep: [14, 2, 2], step: [118, 86, 74], riser: [62, 36, 30], crack: [196, 22, 16], light: [255, 206, 176], low: [210, 34, 22], deco: 'blood' },
  forge: { rock: [112, 40, 26], top: [140, 60, 36], haze: [56, 16, 8], deep: [18, 4, 2], step: [76, 62, 58], riser: [40, 32, 30], crack: [255, 146, 44], light: [255, 216, 150], low: [255, 116, 34], deco: 'lava' },
  mask: { rock: [142, 134, 130], top: [172, 166, 158], haze: [46, 38, 44], deep: [12, 10, 12], step: [196, 190, 182], riser: [124, 116, 112], light: [255, 242, 228], low: [206, 122, 144], deco: 'masks' },
  mirror: { rock: [108, 116, 132], top: [158, 168, 182], haze: [32, 36, 46], deep: [8, 10, 14], step: [190, 198, 212], riser: [112, 122, 138], light: [232, 242, 255], low: [162, 192, 236], deco: 'shards' },
  prison: { rock: [50, 54, 58], top: [66, 72, 76], haze: [14, 16, 22], deep: [4, 4, 8], step: [92, 94, 98], riser: [46, 48, 52], light: [214, 224, 238], low: [84, 106, 146], deco: 'cells' },
  forest: { rock: [50, 44, 36], top: [32, 46, 26], haze: [16, 22, 14], deep: [4, 6, 4], step: [76, 62, 42], riser: [42, 34, 24], light: [222, 238, 202], low: [96, 146, 74], deco: 'trees' },
  clock: { rock: [94, 84, 66], top: [116, 104, 84], haze: [30, 24, 18], deep: [8, 6, 4], step: [126, 112, 88], riser: [72, 62, 48], crack: [214, 172, 86], light: [246, 232, 192], low: [214, 174, 92], deco: 'gears' },
  rot: { rock: [78, 66, 50], top: [60, 78, 42], haze: [22, 20, 10], deep: [6, 6, 2], step: [100, 90, 68], riser: [54, 48, 36], light: [242, 232, 192], low: [134, 166, 64], deco: 'mold' },
  archive: { rock: [100, 84, 62], top: [124, 108, 82], haze: [30, 24, 18], deep: [8, 6, 4], step: [146, 124, 92], riser: [82, 62, 42], light: [255, 242, 208], low: [224, 194, 134], deco: 'paper' },
  palace: { rock: [62, 54, 58], top: [80, 72, 76], haze: [24, 14, 18], deep: [6, 4, 6], step: [184, 174, 164], riser: [112, 102, 98], crack: [206, 166, 64], light: [255, 232, 204], low: [206, 64, 44], deco: 'ruins' },
  abyss: { rock: [30, 26, 44], top: [44, 38, 68], haze: [10, 8, 18], deep: [2, 2, 6], step: [92, 62, 176], riser: [52, 32, 104], crack: [146, 116, 255], light: [232, 222, 255], low: [124, 94, 236], deco: 'stars' },
  well: { rock: [124, 98, 72], top: [156, 128, 96], haze: [70, 52, 34], deep: [16, 10, 6], step: [150, 124, 96], riser: [92, 72, 54], crack: [44, 30, 18], light: [255, 236, 200], low: [222, 172, 112], deco: 'dry' }, // 206차 15층: 바싹 마른 흙벽 · 옛 물자국
  bakery: { rock: [58, 40, 32], top: [76, 58, 48], haze: [34, 20, 12], deep: [8, 4, 2], step: [96, 74, 58], riser: [52, 36, 28], crack: [255, 128, 40], light: [255, 222, 168], low: [255, 132, 52], deco: 'embers' }, // 147차 14층: 그을린 벽돌 · 화덕 불티
};
/** 95차 나루터 층 바다 빛 (지도 안 바다와 이어지게) */
const SEA_PAL: Partial<Record<Theme, { base: RGB; hi: RGB; spark?: RGB; patch?: RGB; rim?: RGB }>> = {
  market: { base: [66, 6, 8], hi: [150, 40, 30], spark: [255, 140, 90], patch: [161, 35, 28], rim: [161, 79, 67] },
  prison: { base: [14, 14, 18], hi: [44, 46, 54], spark: [255, 90, 60] },
};
const PAPER: RGB[] = [[214, 202, 174], [186, 170, 140], [236, 226, 204], [142, 120, 92], [200, 186, 156], [112, 90, 66]];

export interface VistaPart { canvas: HTMLCanvasElement; x: number; y: number; scale: number; z: number | null; keys?: number[] }
interface Glow { x: number; y: number; r: number; c: RGB; a: number }

/**
 * 층 끝 지형의 그림 조각들 (월드 좌표 x, y · 그림 배율 scale · 앞뒤 순서 z — null이면 32점 띠마다 keys)
 * up: 먼 뒤(반 크기, 가장 뒤) · 가까운 왼쪽과 계단(사람보다 뒤) · 가까운 오른쪽(띠마다 순서 — 계단을 오르는 사람을 가린다)
 * down: 가까운 앞 · 먼 아래(반 크기)
 */
export function vistaParts(plan: VistaPlan, floor: number, theme: Theme, mapH: number, aboveTheme: Theme, belowTheme: Theme): VistaPart[] {
  const pal = PAL[theme] ?? PAL.ash;
  const up = plan.kind === 'up', city = !!plan.city;
  const seed = floor * 97 + (up ? 11 : 37);
  const { ci, rx, rows, at } = plan;
  const off = (i: number) => plan.wob[i - ci + rx] ?? 0;
  const edgeJ = (i: number) => (up ? at - off(i) : at + off(i));
  const depthOf = (i: number, j: number) => (up ? edgeJ(i) - j : j - edgeJ(i));
  // 95차 나루터 층(3 · 7층): 지도 끝에서 먼 기슭까지 바다가 먼저 펼쳐진다 (양옆은 점점 다가오는 피오르 기슭) — 계단은 먼 기슭에서 산을 오른다
  const SEA = plan.sea ?? 0;
  const shoreD = (i: number) => { if (!SEA) return 0; const ac2 = Math.abs(i - ci); return ac2 <= 6 ? SEA : Math.max(3, Math.round(SEA - (ac2 - 6) * 0.75 + (vnoise(i * 0.3, 1, seed + 2) - 0.5) * 2)); };
  const isSea = (i: number, j: number) => SEA > 0 && Math.abs(i - ci) <= rx && depthOf(i, j) >= 0 && depthOf(i, j) < shoreD(i);
  const inChan = (i: number, j?: number) => plan.stair && Math.abs(i - ci) <= 1 && (j === undefined || !isSea(i, j));
  // 계단 면 높이 (연속 좌표 y)
  const stairZ = (y: number) => up ? (at - SEA + 1 - y) * VISTA_UP_SS : (y <= mapH ? -(y - at) * DOWN_IN : -(mapH - at) * DOWN_IN - (y - mapH) * DOWN_OUT);
  const taperOf = (i: number) => { const e = Math.abs(i - ci) / rx; return e < 0.6 ? 1 : 1 - smooth((e - 0.6) / 0.4); };
  // ── 높이 ──
  const cityH = (i: number, d: number) => {
    const u = i - (ci - rx) + 1;
    if (u % 4 === 3 || d % 4 === 3) return 2; // 골목
    const bu = Math.floor(u / 4), bd = Math.floor(d / 4);
    let h = 96 + bd * 84 + hash(bu, bd, seed) * 150;
    if (hash(bu, bd, seed + 3) < 0.18) h *= 1.8; // 우뚝 선 탑
    if (Math.abs(i - ci) <= 4 && d <= 3) h = Math.min(h, 70); // 환생 로비 바로 뒤는 낮게 (로비가 눈에 들게)
    h *= 0.35 + 0.65 * taperOf(i);
    return Math.round(h / 6) * 6;
  };
  /** 높이 = 매끈한 몫(이웃과 꼭짓점을 나눠 비탈이 된다) + 층층 단(단이 바뀌는 곳이 벼랑) */
  const hParts = (i: number, j: number): [number, number] | null => {
    if (Math.abs(i - ci) > rx) return null;
    const d0 = depthOf(i, j);
    if (d0 < 0 || d0 >= rows) return null;
    const d = SEA ? Math.max(0, d0 - shoreD(i)) : d0; // 바다 뒤 기슭부터 잰 깊이
    if (isSea(i, j)) return [-2, 0];
    if (inChan(i, j)) return [stairZ(j), 0];
    if (up && city) return [cityH(i, d), 0];
    const n1 = fbm(i * 0.12, j * 0.12, seed), n2 = vnoise(i * 0.37, j * 0.37, seed + 5);
    const tp = taperOf(i);
    const ac = Math.abs(i - ci);
    // 산등성이와 골짜기: 옆으로는 자주, 앞뒤로는 길게 이어진다 (산을 타고 내려오는 골이 생긴다)
    const ridge = 1 - Math.abs(2 * vnoise(i * 0.17, j * 0.045, seed + 3) - 1);
    const tq = Math.floor(fbm(i * 0.05, j * 0.11, seed + 19) * 1.6 + d * 0.17); // 몇째 단인가 (뒤로 갈수록 단이 오른다)
    const fade = plan.stair ? smooth((ac - 3) / 4) : 1; // 계단 곁은 단 없이 매끈하게
    if (up) {
      let sm = (SEA ? 96 : 150) + n2 * 40 + d * (34 + n1 * 18) + ridge * d * 16 + Math.max(0, fbm(i * 0.05 + 3, j * 0.05, seed + 11) - 0.42) * d * 60;
      let tr = tq * 36 * fade;
      sm *= 0.1 + 0.9 * tp; tr *= 0.1 + 0.9 * tp;
      if (plan.stair && ac <= 12) { // 계단은 얕게 판 골짜기 — 뒤로 가도 깊이 묻히지 않아 끝까지 보인다 (멀어질수록 산이 다시 솟는다)
        const cap = stairZ(j) + 40 + Math.pow(Math.max(0, ac - 2), 1.6) * 30;
        sm = Math.min(sm, cap - tr);
        if (ac === 2) sm = Math.max(sm, stairZ(j) + 34 + n2 * 18 - tr);
      }
      return [sm, tr];
    }
    if (d === 0) return [0, 0]; // 낭떠러지 가장자리 (땅 높이의 바위턱)
    let sm = -(96 + n2 * 40 + (d - 1) * (48 + n1 * 18) + ridge * d * 14 + Math.max(0, fbm(i * 0.08, j * 0.08, seed + 9) - 0.5) * 140);
    let tr = -tq * 32 * fade;
    sm *= tp; tr *= tp;
    if (plan.stair && ac === 2) sm = Math.min(sm, stairZ(j + 1) - 30 - tr); // 계단 등성이 곁은 바로 꺼진다
    return [sm, tr];
  };
  const i0 = ci - rx, i1 = ci + rx;
  const jMin = up ? at - Math.max(...plan.wob) - rows + 1 : at;
  const jMax = up ? at - Math.min(...plan.wob) : at + Math.max(...plan.wob) + rows - 1;
  const GW = i1 - i0 + 3, GH = jMax - jMin + 3;
  const HF = new Float32Array(GW * GH).fill(NaN), SM = new Float32Array(GW * GH).fill(NaN), TR = new Float32Array(GW * GH);
  const idx = (i: number, j: number) => (i < i0 - 1 || i > i1 + 1 || j < jMin - 1 || j > jMax + 1 ? -1 : (j - jMin + 1) * GW + (i - i0 + 1));
  for (let j = jMin; j <= jMax; j++) for (let i = i0; i <= i1; i++) { const r = hParts(i, j), k = idx(i, j); if (r) { SM[k] = r[0]; TR[k] = r[1]; HF[k] = r[0] + r[1]; } }
  const Hc = (i: number, j: number) => { const k = idx(i, j); return k < 0 ? NaN : HF[k]; };
  // 앞 · 오른쪽 이웃이 없으면: 위 산은 땅(0) · 아래 낭떠러지의 맨 앞 줄은 끝없이 (막 아래로 드리운다)
  // 산 뒤쪽 끝(깊이 밖)은 이웃이 없어도 벽을 세우지 않는다
  const ground = (a: number, b: number) => Math.abs(a - ci) > rx || depthOf(a, b) < 0; // 지형 밖 땅 (높이 0)
  const below = (i: number, j: number, ni: number, nj: number) => {
    const v = Hc(ni, nj);
    if (!Number.isNaN(v)) return v;
    if (ground(ni, nj)) return 0;
    if (up) return Hc(i, j);
    return Hc(i, j) - 420;
  };
  // 꼭짓점 높이: 이웃과 높이 차이가 작으면 함께 고른다 (매끈한 비탈) · 크면 그대로 (깎아지른 벼랑)
  const CZ = new Map<number, number[]>();
  const corners = (i: number, j: number): number[] => {
    const key = (j - jMin + 4) * 8192 + (i - i0 + 4);
    const hit = CZ.get(key);
    if (hit) return hit;
    const h = Hc(i, j);
    let r: number[];
    if (Number.isNaN(h)) r = [NaN, NaN, NaN, NaN];
    else if (inChan(i, j) || city || isSea(i, j)) r = [h, h, h, h];
    else {
      const lip = !up && depthOf(i, j) === 0;
      const own = TR[idx(i, j)];
      const vtx = (vi: number, vj: number) => {
        let sum = 0, n = 0;
        for (const [a, b] of [[vi - 1, vj - 1], [vi, vj - 1], [vi - 1, vj], [vi, vj]]) {
          const k = idx(a, b);
          if (k < 0 || Number.isNaN(SM[k]) || inChan(a, b)) continue;
          if (!up && (depthOf(a, b) === 0) !== lip) continue; // 낭떠러지 가장자리는 벼랑으로 남긴다
          sum += SM[k]; n++;
        }
        return (n ? sum / n : SM[idx(i, j)]) + own;
      };
      r = [vtx(i, j), vtx(i + 1, j), vtx(i + 1, j + 1), vtx(i, j + 1)]; // 북 · 동 · 남 · 서
    }
    CZ.set(key, r);
    return r;
  };
  /** 앞(남)면 아래 끝: u=0 서쪽 꼭짓점 · u=1 동쪽 꼭짓점 */
  const southBottom = (i: number, j: number, cz: number[]): [number, number] => {
    if (!Number.isNaN(Hc(i, j + 1))) { const nc = corners(i, j + 1); return [nc[0], nc[1]]; }
    if (ground(i, j + 1)) return [0, 0];
    if (up) return [cz[3], cz[2]];
    return [cz[3] - 420, cz[2] - 420];
  };
  /** 오른(동)면 아래 끝: u=0 남쪽 꼭짓점 · u=1 북쪽 꼭짓점 */
  const eastBottom = (i: number, j: number, cz: number[]): [number, number] => {
    if (up && plan.stair && !inChan(i, j) && inChan(i + 1, j)) { const z = stairZ(j + 1); return [z, z]; } // 계단 왼쪽 난간 바위: 그 칸 가장 낮은 단까지 (위 단들이 덮는다)
    if (!Number.isNaN(Hc(i + 1, j))) { const nc = corners(i + 1, j); return [nc[3], nc[0]]; }
    if (ground(i + 1, j)) return [0, 0];
    if (up) return [cz[2], cz[1]];
    return [cz[2] - 420, cz[1] - 420];
  };
  const near = (i: number, j: number) => depthOf(i, j) < (up ? NEAR_UP : NEAR_DOWN);
  const parts: VistaPart[] = [];
  const stairTop = up ? (aboveTheme ? PAL[aboveTheme] ?? pal : pal).light : (PAL[belowTheme] ?? pal).low;
  type Face = { tA: number; tB: number; bA: number; bB: number };
  const make = (include: (i: number, j: number) => boolean, scale: number, z: number | null, glowTop: boolean) => {
    const cells: [number, number, number][] = [];
    for (let j = jMin; j <= jMax; j++) for (let i = i0; i <= i1; i++) { const h = Hc(i, j); if (!Number.isNaN(h) && include(i, j)) cells.push([i, j, h]); }
    if (!cells.length) return;
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (const [i, j, h] of cells) {
      x0 = Math.min(x0, (i - j - 1) * HW); x1 = Math.max(x1, (i - j + 1) * HW);
      const cz = corners(i, j), sb = southBottom(i, j, cz), eb = eastBottom(i, j, cz);
      const lo = Math.min(h, ...cz, ...sb, ...eb, below(i, j, i, j + 1), 0), hi = Math.max(h, ...cz);
      const extra = up && !plan.city ? (pal.deco === 'trees' ? 64 : 48) : up ? 40 : 34; // 나무 · 탑 꼭대기 · 기둥이 위로 솟는 몫 (95차: 8층 숲은 더 높다)
      y0 = Math.min(y0, (i + j) * HH - hi - extra); y1 = Math.max(y1, (i + j + 2) * HH - lo + 2);
    }
    if (glowTop) y0 -= 220;
    x0 = Math.floor(x0 / 32) * 32 - 32; x1 = Math.ceil(x1 / 32) * 32 + 32; y0 = Math.floor(y0) - 8; y1 = Math.ceil(y1) + 8;
    const cw = Math.ceil((x1 - x0) * scale), ch = Math.ceil((y1 - y0) * scale);
    const c = document.createElement('canvas'); c.width = cw; c.height = ch;
    const g = c.getContext('2d')!;
    const P = (x: number, y: number, zz: number): [number, number] => [((x - y) * HW - x0) * scale, ((x + y) * HH - zz - y0) * scale];
    const quad = (a: [number, number], b: [number, number], cc: [number, number], d: [number, number], col: string) => { g.fillStyle = col; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(cc[0], cc[1]); g.lineTo(d[0], d[1]); g.closePath(); g.fill(); };
    const glows: Glow[] = [];
    cells.sort((a, b) => a[0] + a[1] - (b[0] + b[1]) || a[0] - b[0]);
    const BAND = 10;
    const bandTone = (b: number) => (0.86 + hash(b, floor, 77) * 0.2) * (b % 5 === 0 ? 0.8 : 1);
    const bandCol = (b: number, base: RGB): RGB => (pal.deco === 'paper' && !city ? PAPER[Math.floor(hash(b, 3, seed) * PAPER.length)] : base);
    // ① 벽면: 앞(남)은 밝게 · 오른(동)은 어둡게, 같은 높이마다 이어지는 지층 띠 (윗선이 비스듬해도 띠는 수평)
    const drawFace = (S: boolean, i: number, j: number, f: Face, base: RGB, k0: number, tint: (col: RGB, k: number) => string, cn: number) => {
      const fh = Math.max(f.tA - f.bA, f.tB - f.bB);
      if (fh < 0.5) return;
      const pt = (u: number, zz: number) => (S ? P(i + u, j + 1, zz) : P(i + 1, j + 1 - u, zz));
      const poly = [pt(0, f.bA), pt(1, f.bB), pt(1, f.tB), pt(0, f.tA)];
      if (fh < 14) { const b = Math.floor((f.tA + f.bB) / 2 / BAND); quad(poly[0], poly[1], poly[2], poly[3], tint(bandCol(b, base), k0 * bandTone(b) * cn)); return; }
      g.save(); g.beginPath(); g.moveTo(poly[0][0], poly[0][1]); for (let q = 1; q < 4; q++) g.lineTo(poly[q][0], poly[q][1]); g.closePath(); g.clip();
      const zLo = Math.min(f.bA, f.bB), zHi = Math.max(f.tA, f.tB);
      for (let b = Math.floor(zLo / BAND); b * BAND < zHi; b++) { const za = b * BAND, zb = za + BAND + 0.6; quad(pt(0, za), pt(1, za), pt(1, zb), pt(0, zb), tint(bandCol(b, base), k0 * bandTone(b) * cn)); }
      g.restore();
    };
    for (const [i, j, h] of cells) {
      const d = depthOf(i, j), dk = d / rows;
      const hz = up ? Math.min(0.8, Math.pow(dk, 1.15) * 0.82 + Math.max(0, h - 320) * 0.00028) : Math.min(0.93, Math.pow(dk, 0.85) * 0.96);
      const fog: RGB = up ? pal.haze : pal.deep;
      const tint = (col: RGB, k: number) => css(mix(mul(col, k), fog, hz));
      const chan = inChan(i, j);
      if (isSea(i, j)) { drawSeaCell(i, j, d, hz); continue; }
      if (city && !chan) { drawCityCell(i, j, h, below(i, j, i, j + 1), below(i, j, i + 1, j), d); continue; }
      if (chan) { drawStairCell(i, j, below(i, j, i, j + 1), below(i, j, i + 1, j), d, tint); continue; }
      const cz = corners(i, j), [zN, zE, zS, zW] = cz;
      const cn = 0.94 + hash(i, j, seed + 1) * 0.12;
      const sb = southBottom(i, j, cz), eb = eastBottom(i, j, cz);
      const sf: Face = { tA: zW, tB: zS, bA: Math.min(zW, sb[0]), bB: Math.min(zS, sb[1]) };
      const ef: Face = { tA: zS, tB: zE, bA: Math.min(zS, eb[0]), bB: Math.min(zE, eb[1]) };
      drawFace(true, i, j, sf, pal.rock, 1, tint, cn);
      drawFace(false, i, j, ef, pal.rock, 0.62, tint, cn);
      // ② 윗면: 앞(남)을 볼수록 밝고 · 오른쪽으로 기울면 어둡다
      const dzdi = (zE + zS - zN - zW) / 2, dzdj = (zW + zS - zN - zE) / 2;
      const lt = Math.max(0.6, Math.min(1.5, 1.04 - dzdj * 0.0048 + dzdi * 0.0062));
      const avg = (zN + zE + zS + zW) / 4, tb = 0.9 + 0.1 * bandTone(Math.floor(avg / (BAND * 2))); // 비탈에도 지층 결이 어렴풋이
      quad(P(i, j, zN), P(i + 1, j, zE), P(i + 1, j + 1, zS), P(i, j + 1, zW), tint(Math.abs(dzdj) + Math.abs(dzdi) > 34 ? mix(pal.top, pal.rock, 0.55) : pal.top, lt * cn * tb));
      // 벼랑 끝 밝은 선 (도트의 또렷한 턱)
      if (Math.max(sf.tA - sf.bA, sf.tB - sf.bB) > 6) { g.strokeStyle = tint(pal.top, 1.2 * lt); g.lineWidth = Math.max(1, scale); g.beginPath(); const a = P(i, j + 1, zW), b2 = P(i + 1, j + 1, zS); g.moveTo(a[0], a[1] + 0.5); g.lineTo(b2[0], b2[1] + 0.5); g.stroke(); }
      // 바위 결: 윗면에 짧은 금(어두운 줄 + 밝은 턱) — 매끈한 비탈이 플라스틱처럼 보이지 않게
      if (!city && hash(i, j, seed + 31) < 0.45) {
        const u = 0.15 + hash(i, j, seed + 32) * 0.5, v = 0.2 + hash(i, j, seed + 33) * 0.5, u2 = u + 0.25 + hash(i, j, seed + 34) * 0.2, v2 = v + (hash(i, j, seed + 35) - 0.5) * 0.3;
        const zA = (uu: number, vv: number) => zN * (1 - uu) * (1 - vv) + zE * uu * (1 - vv) + zS * uu * vv + zW * (1 - uu) * vv;
        const a1 = P(i + u, j + v, zA(u, v)), a2 = P(i + u2, j + v2, zA(u2, v2));
        g.lineWidth = Math.max(1, scale); g.strokeStyle = tint(pal.rock, 0.55 * lt); g.beginPath(); g.moveTo(a1[0], a1[1]); g.lineTo(a2[0], a2[1]); g.stroke();
        g.strokeStyle = tint(pal.top, 1.25 * lt); g.beginPath(); g.moveTo(a1[0], a1[1] - Math.max(1, scale)); g.lineTo(a2[0], a2[1] - Math.max(1, scale)); g.stroke();
      }
      decoCell(i, j, cz, sf, d, hz, tint);
    }
    // ③ 결(알갱이) · 도트 가장자리 (반투명 테두리를 없앤다)
    const im = g.getImageData(0, 0, cw, ch), D = im.data;
    for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
      const k = (y * cw + x) * 4;
      if (D[k + 3] < 110) { D[k + 3] = 0; continue; }
      D[k + 3] = 255;
      const n = hash(x >> 1, y >> 1, seed + 21), f = n < 0.05 ? 0.72 : 0.9 + n * 0.18;
      D[k] = D[k] * f; D[k + 1] = D[k + 1] * f; D[k + 2] = D[k + 2] * f;
    }
    g.putImageData(im, 0, 0);
    // ④ 빛 (더하기): 용암 금 · 위층의 빛 · 아래층 불빛
    if (glowTop && plan.stair) {
      const tj = up ? edgeJ(ci) - rows + 1 : edgeJ(ci) + rows - 1;
      const [lx, ly] = P(ci + 0.5, tj + 0.5, stairZ(tj + 0.5) + (up ? 30 : -40));
      glows.push({ x: lx / scale + x0, y: ly / scale + y0, r: up ? 230 : 260, c: stairTop, a: up ? 0.85 : 0.6 });
    }
    g.globalCompositeOperation = 'lighter';
    for (const q of glows) {
      const x = (q.x - x0) * scale, y = (q.y - y0) * scale, r = q.r * scale;
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, css(q.c, q.a)); gr.addColorStop(0.35, css(q.c, q.a * 0.38)); gr.addColorStop(1, css(q.c, 0));
      g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    g.globalCompositeOperation = 'source-over';
    let keys: number[] | undefined;
    if (z === null) {
      keys = new Array(Math.ceil((x1 - x0) / 32)).fill(-1e9);
      for (const [i, j] of cells) {
        const a = Math.floor(((i - j - 1) * HW - x0) / 32), b = Math.floor(((i - j + 1) * HW - x0 - 0.01) / 32);
        for (let k = Math.max(0, a); k <= Math.min(keys.length - 1, b); k++) keys[k] = Math.max(keys[k], i + j + 0.5);
      }
    }
    parts.push({ canvas: c, x: x0, y: y0, scale, z, keys });

    // ── 칸 그리기 도우미 (이 그림의 P · g · glows를 쓴다) ──
    function drawSeaCell(i: number, j: number, d: number, hz: number) {
      // 바다 칸: 층마다의 바다 빛(3층 핏빛 · 7층 검은 물) · 물결 금 · 가끔 반짝임 — 멀수록 안개에 묻힌다. 계단 발치엔 나무 선착장
      const sp = SEA_PAL[theme] ?? SEA_PAL.prison!;
      const fogS: RGB = pal.haze, k2 = Math.min(0.9, hz * 1.05);
      const T2 = (c: RGB, k = 1) => css(mix(mul(c, k), fogS, k2));
      quad(P(i, j, -2), P(i + 1, j, -2), P(i + 1, j + 1, -2), P(i, j + 1, -2), T2(sp.base, 0.92 + hash(i, j, seed + 90) * 0.14));
      if (sp.patch) { const N = scale < 1 ? 4 : 8; for (let sv = 0; sv < N; sv++) for (let su = 0; su < N; su++) { // 3층 핏빛 바다: 지도 안 바다처럼 밝은 핏덩이 무늬 · 가는 밝은 테두리
        const n = fbm((i + (su + 0.5) / N) * 0.95, (j + (sv + 0.5) / N) * 0.95, seed + 97);
        if (n < 0.535) continue;
        const col = n > 0.56 ? sp.patch : sp.rim!;
        quad(P(i + su / N, j + sv / N, -2), P(i + (su + 1) / N, j + sv / N, -2), P(i + (su + 1) / N, j + (sv + 1) / N, -2), P(i + su / N, j + (sv + 1) / N, -2), T2(col, 1));
      } }
      for (let q = 0; q < 3; q++) if (hash(i, j * 3 + q, seed + 91) < 0.55) { const u = hash(i, q, seed + 92 + j), v = hash(j, q, seed + 93 + i), [x, y] = P(i + u, j + v, -2), l = (5 + hash(q, i, j) * 9) * scale; g.strokeStyle = T2(sp.hi, 1); g.lineWidth = Math.max(1, scale); g.beginPath(); g.moveTo(x - l, y); g.quadraticCurveTo(x, y - 1.5 * scale, x + l, y); g.stroke(); }
      if (sp.spark && hash(i, j, seed + 95) < 0.12) { const [x, y] = P(i + hash(j, 1, seed), j + hash(i, 2, seed), -2); g.fillStyle = css(sp.spark, 0.9 * (1 - hz)); g.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(scale)), Math.max(1, Math.round(scale))); glows.push({ x: x / scale + x0, y: y / scale + y0, r: 8, c: sp.spark, a: 0.25 * (1 - hz) }); }
      const sd = shoreD(i), dd = depthOf(i, j);
      if (plan.stair && Math.abs(i - ci) <= 1 && dd >= sd - 2) { // 선착장: 널빤지 · 기둥
        const z = 3; quad(P(i, j, z), P(i + 1, j, z), P(i + 1, j + 1, z), P(i, j + 1, z), T2([92, 64, 40], 1));
        for (let q = 1; q < 4; q++) { const a2 = P(i, j + q / 4, z), b2 = P(i + 1, j + q / 4, z); g.strokeStyle = T2([40, 26, 16], 1); g.lineWidth = Math.max(1, scale); g.beginPath(); g.moveTo(a2[0], a2[1]); g.lineTo(b2[0], b2[1]); g.stroke(); }
        if (Math.abs(i - ci) === 1 && dd === sd - 2) { const [x, y] = P(i + (i > ci ? 1 : 0), j + 1, z); g.fillStyle = T2([52, 34, 20], 1); g.fillRect(Math.round(x - scale), Math.round(y - 16 * scale), Math.max(2, Math.round(2 * scale)), Math.round(18 * scale)); }
      }
      void d;
    }
    function drawStairCell(i: number, j: number, hs: number, he: number, d: number, tint: (col: RGB, k: number) => string) {
      const n = up ? 3 : (j < mapH ? 2 : 3);
      const yFront = j + 1, yBack = j;
      // 계단 칸의 오른쪽(동) 면: 등성이(내려가는 계단)는 옆이 깊이 꺼져 보인다
      for (let k = 0; k < n; k++) {
        const ya = yBack + (k / n), yb = yBack + ((k + 1) / n); // ya 뒤 · yb 앞
        const zt = up ? stairZ(ya) : stairZ(ya);
        if (he < zt && i === ci + 1) quad(P(i + 1, yb, he), P(i + 1, ya, he), P(i + 1, ya, zt), P(i + 1, yb, zt), tint(pal.rock, 0.58));
      }
      // 디딤판과 챌판: 뒤에서 앞으로 (오르는 계단은 앞이 낮고, 내려가는 계단은 앞이 낮다 — 둘 다 앞 단의 챌판이 보인다)
      for (let k = 0; k < n; k++) {
        const ya = yBack + k / n, yb = yBack + (k + 1) / n;
        const zt = up ? stairZ(ya) : stairZ(ya); // 이 단의 디딤판 높이 (뒤 끝 기준)
        const zNext = k === n - 1 ? (up ? stairZ(yFront) : (Number.isNaN(Hc(i, j + 1)) ? hs : stairZ(yFront))) : stairZ(yb);
        quad(P(i, ya, zt), P(i + 1, ya, zt), P(i + 1, yb, zt), P(i, yb, zt), tint(stairTread(i, k), 1));
        if (zNext < zt) {
          const rc = stairRiser(i, j, k);
          quad(P(i, yb, zNext), P(i + 1, yb, zNext), P(i + 1, yb, zt), P(i, yb, zt), tint(rc, 1));
          // 디딤판 앞 끝 밝은 선
          g.strokeStyle = tint(stairTread(i, k), 1.25); g.lineWidth = Math.max(1, scale); g.beginPath(); const a = P(i, yb, zt), b2 = P(i + 1, yb, zt); g.moveTo(a[0], a[1] + 0.5); g.lineTo(b2[0], b2[1] + 0.5); g.stroke();
          stairDetail(i, yb, zNext, zt, d);
        }
      }
      // 계단을 따라 흐르는 빛 (위층 빛이 내려오고 · 아래층 불빛이 올라온다)
      if (i === ci && (d % 2 === 0)) { const [x, y] = P(i + 0.5, j + 0.5, stairZ(j + 0.5) + 10); glows.push({ x: x / scale + x0, y: y / scale + y0, r: 46, c: stairTop, a: 0.04 + 0.2 * Math.pow(d / rows, 1.6) }); }
    }
    function stairTread(i: number, k: number): RGB {
      if (theme === 'abyss') return mix([90, 60, 180], [60, 130, 190], ((i - ci + 1) / 2 + k * 0.1) % 1);
      return mul(pal.step, 0.94 + hash(i, k, seed + 4) * 0.1);
    }
    function stairRiser(i: number, j: number, k: number): RGB {
      if (theme === 'archive') return PAPER[Math.floor(hash(i * 7 + k, j, seed) * 4) + 1] ?? pal.riser;
      return mul(pal.riser, 0.92 + hash(i, j * 3 + k, seed + 6) * 0.14);
    }
    function stairDetail(i: number, y: number, zl: number, zh: number, d: number) {
      const h2 = zh - zl;
      if (h2 < 3 * (1 / scale)) return;
      if (theme === 'archive') { // 챌판이 책등 — 색이 다른 세로 줄
        for (let u = 0.04; u < 0.96; u += 0.09 + hash(i, Math.round(y * 9), seed) * 0.06) { const a = P(i + u, y, zl), b = P(i + u, y, zh); g.strokeStyle = css(PAPER[Math.floor(hash(u * 99, y * 9, seed) * PAPER.length)], 0.9); g.lineWidth = Math.max(1, scale); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }
      } else if (theme === 'forge') { // 단 사이로 비치는 쇳물
        const a = P(i, y, zl + 1), b = P(i + 1, y, zl + 1); g.strokeStyle = css(pal.crack!, 0.9); g.lineWidth = Math.max(1, scale); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke();
        if (hash(i, Math.round(y * 3), seed) < 0.3) { const [x2, y2] = P(i + 0.5, y, zl + 1); glows.push({ x: x2 / scale + x0, y: y2 / scale + y0, r: 14, c: pal.crack!, a: 0.35 }); }
      } else if (theme === 'swamp') { // 널빤지 결
        const a = P(i, y, zl + h2 * 0.5), b = P(i + 1, y, zl + h2 * 0.5); g.strokeStyle = 'rgba(20,14,8,0.6)'; g.lineWidth = 1; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke();
      } else if (theme === 'abyss') {
        for (let s = 0; s < 3; s++) { const [x2, y2] = P(i + hash(i, s, Math.round(y * 7)), y, zl + hash(s, i, Math.round(y * 5)) * h2); g.fillStyle = 'rgba(236,232,255,0.9)'; g.fillRect(Math.round(x2), Math.round(y2), Math.max(1, Math.round(scale)), Math.max(1, Math.round(scale))); }
      }
      void d;
    }
    function drawCityCell(i: number, j: number, h: number, hs: number, he: number, d: number) {
      const u = i - (ci - rx) + 1, bu = Math.floor(u / 4), bd = Math.floor(d / 4);
      const hz = Math.min(0.82, Math.pow(d / rows, 1.1) * 0.85);
      const fogC: RGB = [46, 22, 20];
      const tone = 0.8 + hash(bu, bd, seed + 8) * 0.4;
      const wall: RGB = mix([44, 40, 44], [58, 48, 44], hash(bu, bd, seed + 9));
      const T = (col: RGB, k: number) => css(mix(mul(col, k), fogC, hz));
      const win = (S: boolean, zl: number, zh: number) => {
        for (let z = zl + 7; z < zh - 4; z += 9) for (let q = 0; q < 4; q++) {
          const uu = 0.14 + q * 0.24, r0 = hash(i * 13 + q, Math.round(z), seed + (S ? 1 : 2));
          const col: RGB = r0 < 0.17 ? [255, 150, 74] : r0 < 0.22 ? [236, 218, 168] : r0 < 0.24 ? [196, 40, 34] : [16, 12, 14];
          const [x, y] = S ? P(i + uu, j + 1, z) : P(i + 1, j + 1 - uu, z);
          g.fillStyle = col[0] > 100 ? css(mix(col, fogC, hz * 0.5)) : T(col, 1);
          g.fillRect(Math.round(x - 1.5 * scale), Math.round(y - 4 * scale), Math.max(1, Math.round(3 * scale)), Math.max(1, Math.round(4 * scale)));
          if (col[0] > 180 && hash(i, Math.round(z), seed + 40) < 0.3) glows.push({ x: x / scale + x0, y: (y - 2 * scale) / scale + y0, r: 10, c: col, a: 0.22 });
        }
      };
      if (hs < h) { quad(P(i, j + 1, hs), P(i + 1, j + 1, hs), P(i + 1, j + 1, h), P(i, j + 1, h), T(wall, tone)); if (h - hs > 14) win(true, hs, h); }
      if (he < h) { quad(P(i + 1, j + 1, he), P(i + 1, j, he), P(i + 1, j, h), P(i + 1, j + 1, h), T(wall, tone * 0.62)); if (h - he > 14) win(false, he, h); }
      quad(P(i, j, h), P(i + 1, j, h), P(i + 1, j + 1, h), P(i, j + 1, h), h > 4 ? T([30, 28, 32], tone) : T([38, 32, 30], 1));
      if (h > 4 && hs < h - 2) { g.strokeStyle = T([86, 78, 80], tone); g.lineWidth = Math.max(1, scale); g.beginPath(); const a = P(i, j + 1, h), b2 = P(i + 1, j + 1, h); g.moveTo(a[0], a[1] + 0.5); g.lineTo(b2[0], b2[1] + 0.5); g.stroke(); }
      // 옥상: 물탱크 · 안테나 · 붉은 경고등
      const r1 = hash(i, j, seed + 12);
      if (h > 60 && r1 < 0.08) { const [x, y] = P(i + 0.5, j + 0.5, h); g.fillStyle = T([52, 46, 46], 1); g.fillRect(Math.round(x - 4 * scale), Math.round(y - 10 * scale), Math.round(8 * scale), Math.round(10 * scale)); g.fillStyle = T([70, 62, 60], 1); g.fillRect(Math.round(x - 4 * scale), Math.round(y - 10 * scale), Math.round(3 * scale), Math.round(10 * scale)); }
      else if (h > 140 && r1 < 0.16) { const [x, y] = P(i + 0.5, j + 0.5, h); g.fillStyle = T([24, 20, 22], 1); g.fillRect(Math.round(x), Math.round(y - 28 * scale), Math.max(1, Math.round(scale)), Math.round(28 * scale)); g.fillStyle = '#ff3a2a'; g.fillRect(Math.round(x - scale), Math.round(y - 30 * scale), Math.max(1, Math.round(2 * scale)), Math.max(1, Math.round(2 * scale))); glows.push({ x: x / scale + x0, y: (y - 29 * scale) / scale + y0, r: 12, c: [255, 60, 40], a: 0.5 }); }
      if (d >= rows - 3 && hash(i, 1, seed) < 0.5) { const [x, y] = P(i + 0.5, j + 0.5, h); glows.push({ x: x / scale + x0, y: y / scale + y0 - 30, r: 120, c: [255, 70, 36], a: 0.08 }); } // 빌딩 숲 뒤 붉은 하늘
    }
    function decoCell(i: number, j: number, cz: number[], sf: Face, d: number, hz: number, tint: (col: RGB, k: number) => string) {
      const [zN, zE, zS, zW] = cz;
      const r = (k: number) => hash(i, j, seed + 50 + k);
      const zAt = (u: number, v: number) => zN * (1 - u) * (1 - v) + zE * u * (1 - v) + zS * u * v + zW * (1 - u) * v;
      const topP = (u: number, v: number) => P(i + u, j + v, zAt(u, v));
      const fT = (u: number) => sf.tA + (sf.tB - sf.tA) * u, fB = (u: number) => sf.bA + (sf.bB - sf.bA) * u;
      const fH = Math.max(sf.tA - sf.bA, sf.tB - sf.bB); // 앞면 높이
      const atF = (u: number, zz: number) => P(i + u, j + 1, zz);
      const onF = (u: number, k: number) => atF(u, fB(u) + (fT(u) - fB(u)) * k); // 앞면 위 (k 0 아래 ~ 1 위)
      const dot = (x: number, y: number, w: number, hh: number, col: string) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w * scale)), Math.max(1, Math.round(hh * scale))); };
      const deco = pal.deco;
      const G = (x: number, y: number, rr: number, col: RGB, a: number) => glows.push({ x: x / scale + x0, y: y / scale + y0, r: rr, c: col, a });
      if ((deco === 'lava' || deco === 'embers' || deco === 'blood' || deco === 'stars') && pal.crack && fH > 14 && r(1) < (deco === 'lava' ? 0.22 : deco === 'stars' ? 0.12 : 0.1)) {
        // 앞면을 타고 내려가는 금 (용암 · 불씨 · 핏줄 · 별빛)
        let u = 0.2 + r(2) * 0.6, k = 0.96;
        const kEnd = 0.5 - r(3) * 0.5;
        g.strokeStyle = css(pal.crack, deco === 'blood' ? 0.85 : 0.95); g.lineWidth = Math.max(1, scale * (deco === 'lava' ? 1.4 : 1));
        g.beginPath(); let [x, y] = onF(u, k); g.moveTo(x, y);
        let step = 0;
        while (k > kEnd && step++ < 30) { k -= (4 + hash(i, step, seed) * 5) / Math.max(14, fH); u = Math.max(0.05, Math.min(0.95, u + (hash(j, step, seed) - 0.5) * 0.16)); [x, y] = onF(u, Math.max(kEnd, k)); g.lineTo(x, y); }
        g.stroke();
        if (deco !== 'blood') { const [gx, gy] = onF(0.5, (0.96 + kEnd) / 2); G(gx, gy, deco === 'lava' ? 26 : 16, pal.crack, (deco === 'lava' ? 0.42 : 0.26) * (1 - hz * 0.6)); }
      }
      if (deco === 'lava' && fH > 20 && hash(i, 0, seed + 61) < 0.08 && d < rows * 0.75) {
        // 용암 폭포: 산 앞면을 타고 흘러내리는 쇳물 줄기
        const u = 0.35 + hash(i, 1, seed) * 0.3;
        quad(atF(u - 0.08, fB(u - 0.08)), atF(u + 0.08, fB(u + 0.08)), atF(u + 0.05, fT(u + 0.05)), atF(u - 0.05, fT(u - 0.05)), css([255, 120, 30]));
        quad(atF(u - 0.03, fB(u - 0.03)), atF(u + 0.03, fB(u + 0.03)), atF(u + 0.02, fT(u + 0.02)), atF(u - 0.02, fT(u - 0.02)), css([255, 222, 124]));
        const [gx, gy] = onF(u, 0.5); G(gx, gy, 42, [255, 120, 30], 0.5);
      }
      if (deco === 'lava' && r(4) < 0.05) { const [x, y] = topP(0.5, 0.5); g.fillStyle = css([255, 128, 40]); g.beginPath(); g.ellipse(x, y, 9 * scale, 4 * scale, 0, 0, Math.PI * 2); g.fill(); G(x, y, 22, [255, 120, 40], 0.4); }
      if (deco === 'embers' && r(5) < 0.07) { const [x, y] = topP(r(6), r(7)); dot(x, y, 2, 1, '#ff8a3a'); G(x, y, 8, [255, 120, 40], 0.4); }
      if (deco === 'embers' && r(26) < 0.3) for (let q = 0; q < 3; q++) { const [x, y] = topP(r(27 + q), r(30 + q)); dot(x, y, 1, 1, tint([170, 160, 150], 1)); } // 쌓인 재
      if (deco === 'blood' && fH > 10 && r(8) < 0.22) { for (let q = 0; q < 3; q++) { const u = r(9 + q); const [x, y] = atF(u, fT(u) - 1); g.fillStyle = css([110, 8, 6], 0.9); g.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(scale)), Math.round(Math.min(fT(u) - fB(u), 6 + r(12 + q) * 16) * scale)); } }
      if (deco === 'dry') {
        // 206차 15층: 물이 빠진 흙벽 — 옛 수면이 남긴 흰 물자국 띠 · 벽을 타고 내려가는 마른 금 · 꼭대기의 갈라진 틈과 하얀 소금 가루 · 드러난 마른 뿌리
        if (fH > 12 && r(70) < 0.55) { const k = 0.35 + r(71) * 0.4; g.strokeStyle = tint([226, 214, 190], 1); g.lineWidth = Math.max(1, scale); g.beginPath(); const [ax, ay] = onF(0.02, k), [bx, by] = onF(0.98, k); g.moveTo(ax, ay); g.lineTo(bx, by); g.stroke(); }
        if (fH > 14 && r(72) < 0.16) { let u = 0.2 + r(73) * 0.6, k = 0.96; g.strokeStyle = css([34, 22, 12], 0.85); g.lineWidth = Math.max(1, scale); g.beginPath(); let [x, y] = onF(u, k); g.moveTo(x, y); for (let q = 0; q < 8 && k > 0.2; q++) { k -= 0.1; u = Math.max(0.05, Math.min(0.95, u + (hash(i + q, j, seed + 74) - 0.5) * 0.22)); [x, y] = onF(u, k); g.lineTo(x, y); } g.stroke(); }
        if (r(75) < 0.3) { const [x, y] = topP(r(76), r(77)); g.strokeStyle = css([40, 28, 18], 0.8); g.lineWidth = Math.max(1, scale); g.beginPath(); g.moveTo(x - 4 * scale, y); g.lineTo(x, y + 1.5 * scale); g.lineTo(x + 3 * scale, y - 1 * scale); g.lineTo(x + 6 * scale, y + 1 * scale); g.stroke(); }
        if (r(78) < 0.35) for (let q = 0; q < 4; q++) { const [x, y] = topP(r(79 + q), r(84 + q)); dot(x, y, 1, 1, tint([232, 226, 214], 1)); }
        if (fH > 18 && r(89) < 0.07) { const [x, y] = onF(0.3 + r(90) * 0.4, 0.92); g.strokeStyle = tint([70, 50, 32], 1); g.lineWidth = Math.max(1, scale); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 4 * scale, y + 6 * scale, x + 1 * scale, y + 12 * scale); g.moveTo(x, y); g.quadraticCurveTo(x - 3 * scale, y + 5 * scale, x - 5 * scale, y + 9 * scale); g.stroke(); }
      }
      if (deco === 'swamp') {
        if (r(13) < 0.4) for (let q = 0; q < 3; q++) { const [x, y] = topP(r(14 + q), r(17 + q)); dot(x, y - 2 * scale, 1, 3, tint([86, 112, 52], 1)); }
        if (r(20) < 0.08) { // 죽은 나무
          const [x, y] = topP(0.5, 0.5), th2 = (20 + r(21) * 16) * scale;
          g.strokeStyle = tint([30, 26, 20], 1); g.lineWidth = Math.max(1, 2 * scale); g.beginPath(); g.moveTo(x, y); g.lineTo(x + 1, y - th2); g.stroke();
          g.lineWidth = Math.max(1, scale); for (let q = 0; q < 3; q++) { const by = y - th2 * (0.45 + q * 0.18), s2 = q % 2 ? 1 : -1; g.beginPath(); g.moveTo(x, by); g.lineTo(x + s2 * (6 + q * 2) * scale, by - 5 * scale); g.stroke(); }
        }
        if (fH > 12 && r(22) < 0.3) for (let q = 0; q < 2; q++) { const u = r(23 + q); const [x, y] = atF(u, fT(u)); g.fillStyle = tint([34, 44, 24], 1); g.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(scale)), Math.round((4 + r(25 + q) * 10) * scale)); }
      }
      if (deco === 'masks' && fH > 22 && r(30) < 0.08) { const [x, y] = onF(0.5, 0.55); g.fillStyle = tint([236, 228, 218], 1); g.beginPath(); g.ellipse(x, y, 5 * scale, 7 * scale, 0, 0, Math.PI * 2); g.fill(); dot(x - 3 * scale, y - 2 * scale, 2, 2, '#1a1416'); dot(x + 1 * scale, y - 2 * scale, 2, 2, '#1a1416'); g.strokeStyle = tint([201, 162, 62], 1); g.lineWidth = Math.max(1, scale); g.beginPath(); g.ellipse(x, y, 5 * scale, 7 * scale, 0, 0, Math.PI * 2); g.stroke(); }
      if (deco === 'shards' && r(31) < 0.16) { const [x, y] = fH > 8 && r(32) < 0.6 ? onF(r(33), r(34)) : topP(r(35), r(36)); g.fillStyle = 'rgba(236,246,255,0.95)'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 2 * scale, y - 6 * scale); g.lineTo(x + 4 * scale, y - 5 * scale); g.lineTo(x + 2 * scale, y + 1 * scale); g.closePath(); g.fill(); G(x, y, 10, [220, 236, 255], 0.3 * (1 - hz)); }
      if (deco === 'cells' && fH > 30 && r(37) < 0.12) { // 절벽에 판 감방 — 쇠창살 창
        const [x, y] = onF(0.5, 0.5); g.fillStyle = '#08090c'; g.fillRect(Math.round(x - 4 * scale), Math.round(y - 6 * scale), Math.round(8 * scale), Math.round(10 * scale));
        g.fillStyle = tint([120, 124, 130], 1); for (let q = 0; q < 3; q++) g.fillRect(Math.round(x + (-3 + q * 3) * scale), Math.round(y - 6 * scale), Math.max(1, Math.round(scale)), Math.round(10 * scale));
        if (r(38) < 0.3) G(x, y, 10, [255, 200, 120], 0.25);
      }
      if (deco === 'cells' && fH > 24 && r(39) < 0.06) { const u = 0.3 + r(40) * 0.4, [x, y] = atF(u, fT(u)); g.strokeStyle = tint([86, 88, 92], 1); g.lineWidth = Math.max(1, scale); for (let q = 0; q < Math.min(8, fH / 5); q++) { g.beginPath(); g.ellipse(x, y + q * 5 * scale, 1.5 * scale, 2.4 * scale, 0, 0, Math.PI * 2); g.stroke(); } }
      if (deco === 'trees') { // 95차: 8층 — 산이 숲으로 빽빽하다 (칸마다 두세 그루 · 계단 곁은 크고 더 많이 · 바늘잎과 넓은잎 · 발치의 덤불)
        const ac = Math.abs(i - ci), nearS = plan.stair && ac <= 5, n = nearS ? 3 + (r(42) < 0.6 ? 1 : 0) : 2 + (r(42) < 0.45 ? 1 : 0);
        for (let q = 0; q < 4; q++) { const [x, y] = topP(r(80 + q), r(84 + q)); g.fillStyle = tint(q % 2 ? [22, 34, 18] : [30, 44, 24], 1); g.beginPath(); g.ellipse(x, y - 1.5 * scale, (4 + r(88 + q) * 4) * scale, (2 + r(92 + q) * 1.5) * scale, 0, 0, Math.PI * 2); g.fill(); } // 덤불
        const trees: [number, number, number, boolean][] = [];
        for (let q = 0; q < n; q++) { const u = 0.12 + r(43 + q) * 0.76, vv = 0.12 + r(47 + q) * 0.76; const [x, y] = topP(u, vv); trees.push([x, y, (16 + r(51 + q) * 20) * (nearS ? 1.3 : 1) * scale, r(55 + q) < (nearS ? 0.4 : 0.25)]); }
        trees.sort((a2, b2) => a2[1] - b2[1]); // 뒤 → 앞
        for (const [x, y, th2, broad] of trees) {
          if (broad) { // 넓은잎 검은 나무: 굽은 줄기 · 겹친 둥근 잎 덩이 · 위쪽만 희미한 빛
            g.strokeStyle = tint([34, 26, 18], 1); g.lineWidth = Math.max(1, 2 * scale); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x - 2 * scale, y - th2 * 0.4, x + 1 * scale, y - th2 * 0.62); g.stroke();
            for (const [dx, dy, rr, k2] of [[-5, 0.62, 7, 0.9], [5, 0.66, 6.5, 0.85], [0, 0.82, 8, 1], [-2, 0.95, 5.5, 1.15]] as const) { g.fillStyle = tint([20, 30, 16], k2); g.beginPath(); g.ellipse(x + dx * scale, y - th2 * dy, rr * scale * (th2 / (24 * scale)), rr * 0.8 * scale * (th2 / (24 * scale)), 0, 0, Math.PI * 2); g.fill(); }
            g.fillStyle = tint([46, 64, 36], 1); g.beginPath(); g.ellipse(x - 2 * scale, y - th2 * 0.98, 4 * scale, 2 * scale, 0, 0, Math.PI * 2); g.fill();
          } else for (let s2 = 0; s2 < 4; s2++) { // 바늘잎: 네 겹 · 왼쪽에 빛
            const yy = y - th2 * (s2 / 4) * 0.9, w2 = (8 - s2 * 1.6) * scale * (th2 / (24 * scale));
            g.fillStyle = tint([18, 30, 18], 1 + s2 * 0.07); g.beginPath(); g.moveTo(x - w2, yy); g.lineTo(x + w2, yy); g.lineTo(x, yy - th2 * 0.46); g.closePath(); g.fill();
            g.fillStyle = tint([36, 54, 32], 1); g.beginPath(); g.moveTo(x - w2, yy); g.lineTo(x - w2 * 0.15, yy); g.lineTo(x, yy - th2 * 0.46); g.closePath(); g.fill();
          }
        }
      }
      if (deco === 'gears' && fH > 22 && r(50) < 0.09) { const [x, y] = onF(0.5, 0.5), rr = (5 + r(51) * 5) * scale; g.strokeStyle = tint([200, 160, 80], 1); g.lineWidth = Math.max(1, 1.5 * scale); g.beginPath(); for (let q = 0; q <= 24; q++) { const a = (q / 24) * Math.PI * 2, rad = q % 2 ? rr : rr * 1.25; const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad * 0.8; if (q) g.lineTo(px, py); else g.moveTo(px, py); } g.stroke(); g.fillStyle = tint([120, 96, 50], 1); g.beginPath(); g.ellipse(x, y, rr * 0.3, rr * 0.25, 0, 0, Math.PI * 2); g.fill(); }
      if (deco === 'mold' && r(52) < 0.24) { const [x, y] = fH > 8 && r(53) < 0.5 ? onF(r(54), r(55)) : topP(r(56), r(57)); g.fillStyle = css(mix([86, 122, 52], pal.haze, hz), 0.75); g.beginPath(); g.ellipse(x, y, (3 + r(58) * 5) * scale, (2 + r(59) * 3) * scale, 0, 0, Math.PI * 2); g.fill(); }
      if (deco === 'ruins' && r(60) < 0.07) { // 부러진 기둥
        const [x, y] = topP(0.5, 0.5), th2 = (12 + r(61) * 22) * scale;
        g.fillStyle = tint([196, 186, 172], 1); g.fillRect(Math.round(x - 3 * scale), Math.round(y - th2), Math.round(6 * scale), Math.round(th2));
        g.fillStyle = tint([140, 132, 122], 1); g.fillRect(Math.round(x + 1 * scale), Math.round(y - th2), Math.round(2 * scale), Math.round(th2));
        g.fillStyle = tint([220, 212, 198], 1); g.fillRect(Math.round(x - 4 * scale), Math.round(y - th2), Math.round(8 * scale), Math.max(1, Math.round(2 * scale)));
      }
      if (deco === 'ruins' && fH > 16 && r(62) < 0.08) { const u0 = r(63); let [x, y] = atF(u0, fT(u0)); g.strokeStyle = tint([206, 166, 64], 1); g.lineWidth = Math.max(1, scale); g.beginPath(); g.moveTo(x, y); for (let q = 0; q < 4; q++) { x += (hash(i, q, seed) - 0.5) * 8 * scale; y += 4 * scale; g.lineTo(x, y); } g.stroke(); }
      if (deco === 'stars' && r(64) < 0.55) for (let q = 0; q < 2; q++) { const [x, y] = fH > 8 && r(65 + q) < 0.5 ? onF(r(67 + q), r(69 + q)) : topP(r(71 + q), r(73 + q)); dot(x, y, 1, 1, r(75 + q) < 0.3 ? '#b8a8ff' : '#ece8ff'); }
    }
  };
  if (up) {
    make((i, j) => !near(i, j), 0.5, -0.7, true);                                    // 먼 뒤 (반 크기)
    make((i, j) => near(i, j) && i <= ci + (plan.stair ? 1 : rx), 1, -0.6, false);   // 가까운 왼쪽 + 계단 (사람보다 뒤)
    if (plan.stair) make((i, j) => near(i, j) && i >= ci + 2, 1, null, false);       // 가까운 오른쪽: 띠마다 순서 (계단 오르는 사람을 가린다)
  } else {
    make((i, j) => near(i, j), 1, -0.6, false);
    make((i, j) => !near(i, j), 0.5, -0.55, true);                                   // 먼 아래 (앞에 있어 나중에)
  }
  return parts;
}
