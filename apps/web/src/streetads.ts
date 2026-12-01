// 89차 거리 전광판 — 광고 신청은 우주새 곁 광고판 빌딩 한 곳, 화면은 두 도시 모든 구역의 대로변 상가 건물 2층 높이에.
// 대로(차도)를 마주 보는 면에만, 서로 너무 붙지 않게 고른다. 고르는 법이 늘 같아 누구에게나 같은 자리에 보인다.
import { TYPES, type Building, type Zone } from './zone.ts';

export interface MonSpec {
  /** L = +j 면 · R = +i 면 */
  face: 'L' | 'R';
  /** 화면이 시작하는 자리 (면을 따라 잰 타일 좌표) · 화면 폭 (타일) */
  a: number;
  len: number;
  /** 90차: 화면 아래 높이(px) — 없으면 1층 처마 위 */
  z0?: number;
}

/** 상가로 치는 건물 (주거 · 특수 건물 · 이름난 건물은 뺀다) */
const SHOP_CATS = new Set(['shop', 'restaurant', 'office', 'generic', 'hotel', 'bank', 'cafe', 'bar', 'convenience', 'pharmacy', 'clinic', 'laundry']);
const ROAD = new Set([TYPES.indexOf('road'), TYPES.indexOf('median'), TYPES.indexOf('cross')]);
const OPEN = new Set([TYPES.indexOf('walk'), TYPES.indexOf('soi'), TYPES.indexOf('lot'), TYPES.indexOf('park'), ...ROAD]);
/** 화면 폭 (타일) · 화면 사이 최소 거리 (타일) */
export const MON_LEN = 3;
const SPACING = 15;

/** 이 구역에 전광판을 걸 건물과 자리 */
export function planMonitors(z: Zone): Map<Building, MonSpec> {
  const out = new Map<Building, MonSpec>();
  const { W, H, tiles } = z;
  const occ = new Int32Array(W * H).fill(-1);
  z.buildings.forEach((b, k) => {
    for (let j = b.j0; j < b.j0 + b.d; j++) for (let i = b.i0; i < b.i0 + b.w; i++) if (i >= 0 && j >= 0 && i < W && j < H) occ[j * W + i] = k;
  });
  const at = (i: number, j: number) => (i >= 0 && j >= 0 && i < W && j < H ? tiles[j * W + i] : -1);
  const free = (i: number, j: number) => i >= 0 && j >= 0 && i < W && j < H && occ[j * W + i] < 0 && OPEN.has(tiles[j * W + i]);
  /** 면 앞 세 줄 안에 차도가 있는 칸의 비율 · 바로 앞 줄이 비어 있는 비율 */
  const faceRoad = (cells: (r: number) => [number, number][]) => {
    const front = cells(0);
    let road = 0, open = 0;
    front.forEach((_, n) => {
      let hit = false;
      for (let r = 0; r < 4 && !hit; r++) { const [i, j] = cells(r)[n]; hit = ROAD.has(at(i, j)); }
      if (hit) road++;
      if (free(front[n][0], front[n][1])) open++;
    });
    return { road: road / front.length, open: open / front.length };
  };
  type Cand = { b: Building; spec: MonSpec; cx: number; cy: number; h: number };
  const cands: Cand[] = [];
  for (const b of z.buildings) {
    if (!SHOP_CATS.has(b.cat) || b.hut || b.vend || (b as { lmk?: unknown }).lmk || (b as { yunae?: unknown }).yunae) continue;
    const i1 = b.i0 + b.w, j1 = b.j0 + b.d;
    const faces: { face: 'L' | 'R'; n: number; s: { road: number; open: number } }[] = [];
    if (b.w >= MON_LEN + 1) faces.push({ face: 'L', n: b.w, s: faceRoad((r) => Array.from({ length: b.w }, (_, n) => [b.i0 + n, j1 + r] as [number, number])) });
    if (b.d >= MON_LEN + 1) faces.push({ face: 'R', n: b.d, s: faceRoad((r) => Array.from({ length: b.d }, (_, n) => [i1 + r, b.j0 + n] as [number, number])) });
    const ok = faces.filter((f) => f.s.road >= 0.6 && f.s.open >= 0.6);
    if (!ok.length) continue;
    const want = b.sign === 'right' ? 'R' : b.sign === 'left' ? 'L' : null;
    const f = ok.find((x) => x.face === want) ?? ok.sort((x, y) => y.s.road - x.s.road || y.n - x.n)[0];
    const start = f.face === 'L' ? b.i0 : b.j0;
    const spec: MonSpec = { face: f.face, a: start + (f.n - MON_LEN) / 2, len: MON_LEN };
    const cx = f.face === 'L' ? spec.a + MON_LEN / 2 : i1, cy = f.face === 'L' ? j1 : spec.a + MON_LEN / 2;
    // 고르는 순서는 자리로 정한 흩뿌림 (구역 왼쪽 위부터 몰리지 않게)
    const h = (Math.imul(b.i0 * 73856093 ^ b.j0 * 19349663, 2654435761) >>> 0) / 4294967296;
    cands.push({ b, spec, cx, cy, h });
  }
  cands.sort((x, y) => x.h - y.h);
  const cap = Math.min(28, Math.max(6, Math.round((W * H) / 3200)));
  const took: Cand[] = [];
  for (const c of cands) {
    if (took.length >= cap) break;
    if (took.some((o) => Math.hypot(o.cx - c.cx, o.cy - c.cy) < SPACING)) continue;
    took.push(c);
    out.set(c.b, c.spec);
  }
  return out;
}
