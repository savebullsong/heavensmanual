// 57차: 서울을 수쿰빗처럼 대로를 따라 여러 구역으로 — 서초대로 → 강남역 사거리 → 테헤란로 → 역삼역 → 르네상스 사거리 (약 2.5 km)
//   node tools/seoul-gen/teheran.mjs tools/osm-convert/source/seoul-gangnam-full.json apps/web/public/zones/
// - 원본(25차 사용자 .osm 변환본)은 테헤란로가 세로로 누워 있다 → 90° 돌려 테헤란로를 가로(i 방향, 서→동)로 놓는다
//   (돌림은 거울이 아니라 회전이라 오른쪽 통행이 그대로 맞는다)
// - 구역 = 대로 가운데 줄 ±HALF 칸의 띠. 띠 바깥은 빌딩 숲 (split.mjs와 같은 방식)
// - 강남 구역(seoul-gangnam)에만 우주새 · 달동네 골목 끝 '내 집' (fromosm.mjs의 달동네를 띠 안 모서리로 옮김)
// - 방콕과 달리 상가 높이를 3~4층으로 누르지 않는다 (테헤란로는 유리 빌딩 숲). 고가 기둥(pillar)은 버린다 (2호선은 땅 밑)
import { readFileSync, writeFileSync } from 'node:fs';

const [inFile, outDir] = process.argv.slice(2);
const src = JSON.parse(readFileSync(inFile, 'utf8'));
const types = [...src.types, 'hill'], codes = src.codes + 'h'; // 35차 달동네 산비탈
const T = Object.fromEntries(types.map((t, k) => [t, k]));
// ── 돌리기: (i, j) → (H₀ − 1 − j, i)
const W = src.H, H = src.W;
const tiles = new Uint8Array(W * H);
for (let j = 0; j < src.H; j++) for (let i = 0; i < src.W; i++) tiles[i * W + (src.H - 1 - j)] = codes.indexOf(src.tiles[j * src.W + i]);
const at = (i, j) => (i < 0 || j < 0 || i >= W || j >= H ? T.void : tiles[j * W + i]);
const rotB = (b) => ({ ...b, i0: src.H - b.j0 - b.d, j0: b.i0, w: b.d, d: b.w });
const OPEN = new Set([T.walk, T.soi, T.road, T.cross, T.park, T.median]);
const open = (i, j) => OPEN.has(at(i, j));
// 간판 면 다시 고르기: 돌리고 나면 예전 앞면이 뒤로 갈 수 있다 → 보이는 두 면(+j 'left' · +i 'right') 중 길에 닿은 쪽
const faceOf = (b) => {
  const L = open(b.i0 + Math.floor(b.w / 2), b.j0 + b.d), R = open(b.i0 + b.w, b.j0 + Math.floor(b.d / 2));
  return L ? 'left' : R ? 'right' : null;
};
const buildings = src.buildings.map(rotB);
const shopB = buildings.find((b) => b.cat === 'ujusae');
const full = { W, H, tileMeters: src.tileMeters, attribution: src.attribution, buildings, props: [] };
const hash = (n) => { let h = 2166136261; for (const ch of String(n)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return (h >>> 0) / 4294967295; };

// ── 대로 가운데 줄: 중앙분리대가 열에 몇 칸만 있을 때 그 가운데 (세로로 누운 강남대로 분리대는 건너뛴다)
const cRaw = new Array(W).fill(NaN);
for (let i = 0; i < W; i++) {
  const js = [];
  for (let j = 0; j < H; j++) if (tiles[j * W + i] === T.median) js.push(j);
  if (js.length >= 1 && js.length <= 6 && js[js.length - 1] - js[0] <= 8) cRaw[i] = (js[0] + js[js.length - 1]) / 2;
}
// 분리대가 없는 서초대로 쪽: 이웃 열의 가운데에서 가장 가까운 큰 차도 덩어리(6칸 넘게)의 가운데를 따라간다
const known = cRaw.map((v, i) => (Number.isNaN(v) ? -1 : i)).filter((i) => i >= 0);
const first = known[0], last = known[known.length - 1];
const roadRun = (i, near) => {
  let best = NaN, bd = 1e9;
  for (let j = 0; j < H;) {
    const t = at(i, j);
    if (t !== T.road && t !== T.median && t !== T.cross) { j++; continue; }
    let e = j;
    while (e + 1 < H && [T.road, T.median, T.cross].includes(at(i, e + 1))) e++;
    if (e - j + 1 >= 6 && e - j + 1 <= 30) { const m = (j + e) / 2, d = Math.abs(m - near); if (d < bd && d < 14) { bd = d; best = m; } }
    j = e + 1;
  }
  return best;
};
for (let i = first - 1; i >= 0; i--) { const v = roadRun(i, cRaw[i + 1]); cRaw[i] = Number.isNaN(v) ? cRaw[i + 1] : v; }
for (let i = last + 1; i < W; i++) { const v = roadRun(i, cRaw[i - 1]); cRaw[i] = Number.isNaN(v) ? cRaw[i - 1] : v; }
for (let i = 0; i < W; i++) if (Number.isNaN(cRaw[i])) {
  let a = i, b = i;
  while (a > 0 && Number.isNaN(cRaw[a])) a--;
  while (b < W - 1 && Number.isNaN(cRaw[b])) b++;
  cRaw[i] = cRaw[a] + ((cRaw[b] - cRaw[a]) * (i - a)) / Math.max(1, b - a);
}
const center = cRaw.map((_, i) => { let s = 0, n = 0; for (let k = i - 20; k <= i + 20; k++) if (k >= 0 && k < W) { s += cRaw[k]; n++; } return s / n; });
// ── 기울기 펴기: 테헤란로는 강남대로와 82°쯤으로 만나 돌린 뒤에도 7° 기운다 → 열마다 위아래로 밀어 대로를 곧은 가로줄로
//   (차선이 한 줄로 이어지고, 대로가 계단처럼 보이지 않게). 건물은 가운데 열의 밀림만큼 통째로 옮기고 겹치면 깎는다
{
  const C0 = Math.round(center[379]);
  const sh = center.map((c) => Math.round(c - C0));
  const t2 = new Uint8Array(W * H).fill(T.void);
  for (let i = 0; i < W; i++) for (let j = 0; j < H; j++) { const sj = j + sh[i]; if (sj >= 0 && sj < H) t2[j * W + i] = tiles[sj * W + i]; }
  tiles.set(t2);
  const occ = new Uint8Array(W * H);
  const hit = (i0, j0, w, d) => { for (let j = j0; j < j0 + d; j++) for (let i = i0; i < i0 + w; i++) if (i >= 0 && j >= 0 && i < W && j < H && occ[j * W + i]) return true; return false; };
  const order = buildings.map((b, k) => k).sort((x, y) => (buildings[y].cat === 'ujusae') - (buildings[x].cat === 'ujusae') || buildings[y].w * buildings[y].d - buildings[x].w * buildings[x].d);
  const keep = new Set();
  for (const k of order) {
    const b = buildings[k];
    b.j0 -= sh[Math.max(0, Math.min(W - 1, b.i0 + (b.w >> 1)))];
    while (b.d > 0 && hit(b.i0, b.j0, b.w, 1)) { b.j0++; b.d--; }
    while (b.d > 0 && hit(b.i0, b.j0 + b.d - 1, b.w, 1)) b.d--;
    while (b.w > 0 && hit(b.i0, b.j0, 1, b.d)) { b.i0++; b.w--; }
    while (b.w > 0 && hit(b.i0 + b.w - 1, b.j0, 1, b.d)) b.w--;
    if (b.w < 1 || b.d < 1 || hit(b.i0, b.j0, b.w, b.d)) continue;
    for (let j = b.j0; j < b.j0 + b.d; j++) for (let i = b.i0; i < b.i0 + b.w; i++) if (i >= 0 && j >= 0 && i < W && j < H) occ[j * W + i] = 1;
    keep.add(b);
  }
  for (let n = buildings.length - 1; n >= 0; n--) if (!keep.has(buildings[n])) buildings.splice(n, 1);
  // 땅의 건물 칸은 옮긴 건물 자리로 다시 찍는다
  for (let k = 0; k < W * H; k++) if (tiles[k] === T.block) tiles[k] = T.lot;
  for (const b of buildings) for (let j = b.j0; j < b.j0 + b.d; j++) for (let i = b.i0; i < b.i0 + b.w; i++) if (i >= 0 && j >= 0 && i < W && j < H) tiles[j * W + i] = T.block;
  for (let i = 0; i < W; i++) center[i] = C0;
}
// ── 대로 다듬기: 펴는 과정에서 계단이 된 중앙선 · 차로 안에 남은 보도 조각 · 비스듬한 건널목 조각을 깨끗하게
//   대로 띠(가운데 줄에서 위아래로 이어진 차도)를 열마다 찾아, 띠 안은 차도로 · 가운데 두 줄은 중앙분리대 · 건널목은 세 칸 곧은 줄로
{
  const C0 = Math.round(center[0]);
  const RD = new Set([T.road, T.median, T.cross]);
  const band = new Array(W).fill(null);
  for (let i = 0; i < W; i++) {
    if (!RD.has(tiles[C0 * W + i]) && !RD.has(tiles[(C0 - 1) * W + i])) continue;
    let a = C0, b = C0;
    const inRoad = (j) => RD.has(tiles[j * W + i]) || (tiles[j * W + i] === T.walk && RD.has(tiles[(j - 1) * W + i]) && RD.has(tiles[(j + 1) * W + i]));
    while (a > 0 && inRoad(a - 1)) a--;
    while (b < H - 1 && inRoad(b + 1)) b++;
    if (b - a + 1 >= 8 && b - a + 1 <= 24) band[i] = [a, b];
  }
  // 건널목 열: 띠 안에 건널목 칸이 둘 넘게 있는 열 → 가까운 것끼리 묶어 가운데 세 칸
  const xc = [];
  for (let i = 0; i < W; i++) { if (!band[i]) continue; let n = 0; for (let j = band[i][0]; j <= band[i][1]; j++) if (tiles[j * W + i] === T.cross) n++; if (n >= 2) xc.push(i); }
  const crossAt = new Set();
  for (let k = 0; k < xc.length;) { let e = k; while (e + 1 < xc.length && xc[e + 1] - xc[e] <= 3) e++; const mid = Math.round((xc[k] + xc[e]) / 2); for (const d of [-1, 0, 1]) crossAt.add(mid + d); k = e + 1; }
  // 띠 너비: 이웃 ±15열의 가운데값으로 고르게 (연석이 들쭉날쭉하지 않게 · 서초대로 쪽은 좁고 테헤란로는 넓다)
  const med = (xs) => { const q = [...xs].sort((x, y) => x - y); return q[q.length >> 1]; };
  const aS = new Array(W).fill(0), bS = new Array(W).fill(0);
  for (let i = 0; i < W; i++) {
    const as = [], bs = [];
    for (let k = i - 15; k <= i + 15; k++) if (k >= 0 && k < W && band[k]) { as.push(band[k][0]); bs.push(band[k][1]); }
    aS[i] = as.length ? med(as) : C0 - 6; bS[i] = bs.length ? med(bs) : C0 + 6;
  }
  for (let i = 0; i < W; i++) {
    const main = RD.has(tiles[C0 * W + i]) || RD.has(tiles[(C0 - 1) * W + i]) || tiles[C0 * W + i] === T.walk && RD.has(tiles[(C0 + 2) * W + i]);
    if (!main) continue;
    const A = aS[i], B = bS[i];
    if (band[i]) {
      for (let j = A; j <= B; j++) tiles[j * W + i] = crossAt.has(i) && j !== C0 - 1 && j !== C0 ? T.cross : j === C0 - 1 || j === C0 ? T.median : T.road;
      // 띠 바깥으로 삐져나온 차도 한두 줄: 옆길 입구(그 너머도 차도)가 아니면 보도
      for (let j = band[i][0]; j < A; j++) if (!RD.has(tiles[(band[i][0] - 1) * W + i]) || j > band[i][0]) tiles[j * W + i] = T.walk;
      for (let j = B + 1; j <= band[i][1]; j++) if (!RD.has(tiles[(band[i][1] + 1) * W + i]) || j < band[i][1]) tiles[j * W + i] = T.walk;
    } else {
      // 사거리 (옆 대로가 가로지르는 열): 띠 안의 보도 조각 · 분리대는 차도로, 건널목은 그대로
      for (let j = A; j <= B; j++) { const t = tiles[j * W + i]; if (t === T.walk || t === T.median) tiles[j * W + i] = T.road; }
    }
  }
}
// ── 큰길가 공개공지: 차도와 건물 사이 빈 터(lot)는 화강석 보도로 (테헤란로·강남대로의 넓은 보도와 빌딩 앞 광장)
{
  const dist = new Int16Array(W * H).fill(-1);
  const q = [];
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const t = tiles[j * W + i]; if (t === T.road || t === T.cross) { dist[j * W + i] = 0; q.push(j * W + i); } }
  for (let n = 0; n < q.length; n++) {
    const k = q[n], i = k % W, j = (k - i) / W;
    if (dist[k] >= 7) continue;
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const ii = i + a, jj = j + b; if (ii < 0 || jj < 0 || ii >= W || jj >= H) continue;
      const kk = jj * W + ii; if (dist[kk] >= 0) continue;
      const t = tiles[kk];
      if (t !== T.lot && t !== T.walk) continue;
      dist[kk] = dist[k] + 1; q.push(kk);
      if (t === T.lot) tiles[kk] = T.walk;
    }
  }
}
for (const b of buildings) if (b.sign || b.pois) { const f = faceOf(b); if (f) b.sign = f; else delete b.sign; }
if (process.argv.includes('--centers')) { for (let i = 0; i < W; i += 25) console.log(i, Math.round(center[i]), Number.isNaN(cRaw[i]) ? '-' : Math.round(cRaw[i])); process.exit(0); }

// ── 구역 (돌린 좌표 i: 강남역 사거리 ≈ 379 · 우주새 ≈ 434 · 역삼역 ≈ 695 · 르네상스 ≈ 789)
const PLAN = [
  { id: 'seoul-seocho', a: 40 },
  { id: 'seoul-gangnam', a: 262 },
  { id: 'seoul-yeoksam', a: 500 },
  { id: 'seoul-renaissance', a: 724 },
];
const END = 852;
const AP = 20, APJ = 12, HALF = 74, FOREST = 7, LANE = 50;
const soiCount = (i, c) => { let n = 0; for (let j = Math.round(c) - HALF; j <= Math.round(c) + HALF; j++) if (Math.abs(j - c) > 12 && at(i, j) === T.soi) n++; return n; };
for (const z of PLAN) {
  let best = z.a, bn = 1e9;
  for (let d = -6; d <= 6; d++) { const n = soiCount(z.a + d, center[z.a + d]) + soiCount(z.a + d + 1, center[z.a + d]); if (n < bn) { bn = n; best = z.a + d; } }
  z.a = best;
}
PLAN.forEach((z, k) => { z.b = k + 1 < PLAN.length ? PLAN[k + 1].a : END; });

const ROAD = new Set([T.road, T.median, T.cross]);
const summary = [];
for (const [zk, Z] of PLAN.entries()) {
  let cs = 0;
  for (let i = Z.a; i < Z.b; i++) cs += center[i];
  const cz = Math.round(cs / (Z.b - Z.a));
  const a = Z.a - AP, b = Z.b + AP, Wz = b - a;
  const top = cz - HALF - APJ, Hz = HALF * 2 + 1 + APJ * 2;
  const C = HALF + APJ;
  const lim = { i0: AP, i1: AP + (Z.b - Z.a), j0: APJ, j1: APJ + HALF * 2 + 1 };
  const tz = new Uint8Array(Wz * Hz);
  for (let j = 0; j < Hz; j++) for (let i = 0; i < Wz; i++) tz[j * Wz + i] = at(a + i, top + j);
  const get = (i, j) => (i < 0 || j < 0 || i >= Wz || j >= Hz ? T.void : tz[j * Wz + i]);
  const put = (i, j, t) => { if (i >= 0 && j >= 0 && i < Wz && j < Hz) tz[j * Wz + i] = t; };
  for (let j = 0; j < Hz; j++) for (let i = 0; i < Wz; i++) {
    if (get(i, j) !== T.cross) continue;
    let nearRoad = false;
    for (let dj = -2; dj <= 2 && !nearRoad; dj++) for (let di = -2; di <= 2; di++) if (get(i + di, j + dj) === T.road || get(i + di, j + dj) === T.median) { nearRoad = true; break; }
    if (!nearRoad) put(i, j, T.walk);
  }
  // 띠 안의 빈 땅(void: 원본 지도가 돌아가 생긴 모서리)은 빌딩 숲으로 메운다
  const inForest = (j) => j < APJ + FOREST || j >= Hz - APJ - FOREST;
  const laneRows = new Set([C - LANE - 1, C - LANE, C + LANE, C + LANE + 1]);
  const out = [];
  const pushPiece = (p, i0, j0, w, d) => { if (w < 1 || d < 1) return null; const q = { ...p, i0, j0, w, d }; out.push(q); return q; };
  for (const p of full.buildings) {
    if (p.cat === 'ujusae') continue;
    let i0 = p.i0 - a, j0 = p.j0 - top, i1 = i0 + p.w, j1 = j0 + p.d;
    i0 = Math.max(0, i0); i1 = Math.min(Wz, i1); j0 = Math.max(APJ + FOREST, j0); j1 = Math.min(Hz - APJ - FOREST, j1);
    if (i1 <= i0 || j1 <= j0) continue;
    // 높이: 빌딩(사무·주거·호텔)은 그대로, 뒷골목 상가는 4~7층까지
    const tall = ['condo', 'hotel', 'office'].includes(p.cat);
    const h = tall ? Math.min(p.h, 380) : Math.min(p.h, 76 + Math.round(hash(p.i0 * 7 + p.j0) * 45));
    const cuts = [...laneRows].filter((r) => r >= j0 && r < j1).sort((x, y) => x - y);
    let s = j0;
    const parts = [];
    for (const r of cuts) { if (r > s) parts.push([s, r]); s = r + 1; }
    if (s < j1) parts.push([s, j1]);
    let big = null, bigA = 0;
    for (const [pj0, pj1] of parts) {
      const q = pushPiece({ ...p, h, pois: undefined, sign: undefined }, i0, pj0, i1 - i0, pj1 - pj0);
      if (q && q.w * q.d > bigA) { bigA = q.w * q.d; big = q; }
    }
    if (big) { if (p.pois) big.pois = p.pois; if (p.sign) big.sign = p.sign; }
  }
  for (let k = 0; k < tz.length; k++) if (tz[k] === T.block) tz[k] = T.lot;
  for (const q of out) for (let j = q.j0; j < q.j0 + q.d; j++) for (let i = q.i0; i < q.i0 + q.w; i++) tz[j * Wz + i] = T.block;
  for (const r of [C - LANE - 1, C - LANE, C + LANE, C + LANE + 1]) for (let i = 1; i < Wz - 1; i++) { const t = get(i, r); if (t === T.lot || t === T.park || t === T.block || t === T.walk) put(i, r, T.soi); }
  // 가장자리 빌딩 숲: 테헤란로 뒤로 이어지는 유리·석재 빌딩들 (높은 탑이 자주)
  const forest = [];
  const cols = ['#8c97a6', '#a9b4c0', '#c8c6c0', '#7f8a96', '#b8bcc0', '#9aa3ad', '#d6d2ca', '#6e7884'];
  const fillForest = (j0, j1) => {
    for (let i = 0; i < Wz;) {
      const w = 3 + Math.floor(hash(`k${zk}w${i}${j0}`) * 4);
      const tall = hash(`k${zk}t${i}${j0}`) < 0.32;
      const h = tall ? 170 + Math.round(hash(`k${zk}h${i}`) * 150) : 76 + Math.round(hash(`k${zk}h${i}${j0}`) * 70);
      const ww = Math.min(w, Wz - i);
      forest.push({ i0: i, j0, w: ww, d: j1 - j0, h, cat: tall ? 'office' : 'generic', color: cols[Math.floor(hash(`k${zk}c${i}${j0}`) * cols.length)], forest: 1 });
      for (let j = j0; j < j1; j++) for (let ii = i; ii < i + ww; ii++) put(ii, j, T.block);
      i += ww;
    }
  };
  fillForest(0, APJ + FOREST);
  fillForest(Hz - APJ - FOREST, Hz);
  // 띠 안의 빈 땅(void) → 빈 터
  for (let j = APJ + FOREST; j < Hz - APJ - FOREST; j++) for (let i = 0; i < Wz; i++) if (get(i, j) === T.void) put(i, j, T.lot);
  const pass = (t) => t === T.lot || t === T.park || t === T.walk || t === T.soi || t === T.road || t === T.median || t === T.cross;
  const reach = new Uint8Array(Wz * Hz);
  const flood = () => {
    reach.fill(0);
    const q = [];
    for (let i = lim.i0; i < lim.i1; i++) { const k = C * Wz + i; if (pass(tz[k])) { reach[k] = 1; q.push(k); } }
    while (q.length) { const k = q.pop(), i = k % Wz, j = (k - i) / Wz; for (const [da, db] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const ii = i + da, jj = j + db; if (ii < lim.i0 || jj < lim.j0 || ii >= lim.i1 || jj >= lim.j1) continue; const kk = jj * Wz + ii; if (!reach[kk] && pass(tz[kk])) { reach[kk] = 1; q.push(kk); } } }
  };
  let carved = 0;
  for (let round = 0; round < 40; round++) {
    flood();
    let pick = -1;
    const seen = new Uint8Array(Wz * Hz);
    for (let k = 0; k < Wz * Hz && pick < 0; k++) {
      { const ii = k % Wz, jj = (k - ii) / Wz; if (ii < lim.i0 || jj < lim.j0 || ii >= lim.i1 || jj >= lim.j1) continue; }
      if (reach[k] || seen[k] || !(tz[k] === T.soi || tz[k] === T.walk)) continue;
      const comp = [k]; seen[k] = 1;
      for (let n = 0; n < comp.length; n++) { const c = comp[n], i = c % Wz, j = (c - i) / Wz; for (const [da, db] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const ii = i + da, jj = j + db; if (ii < lim.i0 || jj < lim.j0 || ii >= lim.i1 || jj >= lim.j1) continue; const kk = jj * Wz + ii; if (!seen[kk] && !reach[kk] && pass(tz[kk])) { seen[kk] = 1; comp.push(kk); } } }
      if (comp.length >= 12) pick = comp[Math.floor(comp.length / 2)];
    }
    if (pick < 0) break;
    let i = pick % Wz, j = (pick - i) / Wz;
    let ti = -1, tj = -1, bd = 1e9;
    for (let k = 0; k < Wz * Hz; k++) if (reach[k] && (tz[k] === T.soi || tz[k] === T.walk || tz[k] === T.lot)) { const ii = k % Wz, jj = (k - ii) / Wz, d = Math.abs(ii - i) + Math.abs(jj - j); if (d < bd) { bd = d; ti = ii; tj = jj; } }
    if (ti < 0) break;
    while (i !== ti || j !== tj) {
      if (i !== ti) i += Math.sign(ti - i); else j += Math.sign(tj - j);
      if (inForest(j)) break;
      const k = j * Wz + i;
      if (tz[k] === T.block) {
        for (let n = out.length - 1; n >= 0; n--) { const q = out[n]; if (i >= q.i0 && i < q.i0 + q.w && j >= q.j0 && j < q.j0 + q.d) { for (let jj = q.j0; jj < q.j0 + q.d; jj++) for (let ii = q.i0; ii < q.i0 + q.w; ii++) tz[jj * Wz + ii] = T.lot; out.splice(n, 1); } }
      }
      if (tz[k] === T.lot || tz[k] === T.park) tz[k] = T.soi;
      if (tz[k] === T.water) tz[k] = T.walk;
    }
    carved++;
  }
  flood();
  // 우주새: 강남 구역에만. 돌린 뒤 문이 보이는 면(+j 또는 +i)의 길 쪽을 보게
  let door = null, hasShop = false;
  if (shopB && shopB.i0 - a >= lim.i0 && shopB.i0 + shopB.w - a <= lim.i1 && shopB.j0 - top >= APJ + FOREST && shopB.j0 + shopB.d - top < Hz - APJ - FOREST) {
    const q = { ...shopB, i0: shopB.i0 - a, j0: shopB.j0 - top };
    for (let n = out.length - 1; n >= 0; n--) { const o = out[n]; if (o.i0 < q.i0 + q.w && o.i0 + o.w > q.i0 && o.j0 < q.j0 + q.d && o.j0 + o.d > q.j0) out.splice(n, 1); }
    const cand = [[q.i0 + 1, q.j0 + q.d, 'left'], [q.i0, q.j0 + q.d, 'left'], [q.i0 + q.w, q.j0 + 1, 'right'], [q.i0 + q.w, q.j0, 'right']];
    const ok = cand.find(([i, j]) => reach[j * Wz + i]) ?? cand[0];
    q.sign = ok[2];
    out.push(q);
    for (let j = q.j0; j < q.j0 + q.d; j++) for (let i = q.i0; i < q.i0 + q.w; i++) put(i, j, T.block);
    door = { i: ok[0], j: ok[1] };
    if (!pass(get(door.i, door.j))) put(door.i, door.j, T.walk);
    hasShop = true;
  }
  if (!door) {
    let bd = 1e9;
    for (let j = C + 2; j < C + 16; j++) for (let i = lim.i0 + 4; i < lim.i1 - 4; i++) if (get(i, j) === T.walk && reach[j * Wz + i]) { const d = Math.abs(i - Wz / 2) + Math.abs(j - C) * 2; if (d < bd) { bd = d; door = { i, j }; } }
  }
  // 차선: 오른쪽 통행 (convert.mjs --keep-right 와 같은 규칙)
  const lanes = [];
  const medianRow = new Map();
  for (let j = 0; j < Hz; j++) for (let i = 0; i < Wz; i++) if (get(i, j) === T.median && !medianRow.has(i)) medianRow.set(i, j);
  for (let j = 0; j < Hz; j++) {
    let i = 0;
    while (i < Wz) {
      if (get(i, j) !== T.road && get(i, j) !== T.cross) { i++; continue; }
      let e = i;
      while (e + 1 < Wz && (get(e + 1, j) === T.road || get(e + 1, j) === T.cross)) e++;
      if (e - i + 1 >= 24) {
        const mid = Math.floor((i + e) / 2);
        const mj = medianRow.get(mid);
        const above = mj !== undefined ? j < mj : j % 2 === 0;
        lanes.push({ j, i0: i, i1: e, dir: above ? -1 : 1 });
      }
      i = e + 1;
    }
  }
  let buildingsOut = [...out, ...forest];
  const props = [];
  const zone = {
    v: 2, id: Z.id, W: Wz, H: Hz, tileMeters: full.tileMeters, codes, types, tiles: '',
    buildings: buildingsOut, props, lanes, door, spawn: door, shop: hasShop, city: 'seoul',
    edges: { w: zk > 0 ? PLAN[zk - 1].id : null, e: zk + 1 < PLAN.length ? PLAN[zk + 1].id : null, c: C, ...lim }, origin: { i: a, j: top },
    attribution: full.attribution,
  };
  if (Z.id === 'seoul-gangnam') daldong(zone, tz, get, put, lim, reach, Wz, Hz);
  let tileStr = '';
  for (let k = 0; k < tz.length; k++) tileStr += codes[tz[k]];
  zone.tiles = tileStr;
  writeFileSync(`${outDir}/${Z.id}.json`, JSON.stringify(zone));
  summary.push(`${Z.id}: i ${Z.a}–${Z.b} (${Wz}×${Hz}), center ${cz}, pieces ${out.length}, forest ${forest.length}, lanes ${lanes.length}, carved ${carved}, shop ${hasShop}, door ${JSON.stringify(door)}${zone.home ? `, home ${JSON.stringify(zone.home)}` : ''}, ${Math.round(JSON.stringify(zone).length / 1024)}KB`);
}
console.log(summary.join('\n'));

// ── 달동네: 우주새에서 가장 먼 띠 안 모서리의 산비탈, 구불구불한 골목 끝에 '내 집' (fromosm.mjs 35차 방식)
function daldong(zone, tz, get, put, lim, reach, Wz, Hz) {
  let seed = 25112600;
  const r = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  const ri = (a, b) => a + Math.floor(r() * (b - a + 1));
  const pick = (a) => a[Math.floor(r() * a.length)];
  const door = zone.door;
  const J0 = APJ + FOREST, J1 = Hz - APJ - FOREST; // 걷는 띠
  const corners = [[lim.i0, J0], [lim.i1, J0], [lim.i0, J1], [lim.i1, J1]];
  const [ci, cj] = corners.reduce((best, c) => (Math.hypot(c[0] - door.i, c[1] - door.j) > Math.hypot(best[0] - door.i, best[1] - door.j) ? c : best));
  const sx = ci === lim.i0 ? 1 : -1, sy = cj === J0 ? 1 : -1;
  const DW = 46, DH = 36;
  const DI0 = ci === lim.i0 ? lim.i0 : lim.i1 - DW, DJ0 = cj === J0 ? J0 : J1 - DH;
  const inDal = (i, j) => i >= DI0 && i < DI0 + DW && j >= DJ0 && j < DJ0 + DH;
  zone.buildings = zone.buildings.filter((b) => b.forest || !(inDal(b.i0, b.j0) || inDal(b.i0 + b.w - 1, b.j0 + b.d - 1)));
  const T_h = codes.indexOf('h');
  const types2 = [...types];
  if (T_h < 0) throw new Error('hill code missing');
  for (let j = DJ0; j < DJ0 + DH; j++) for (let i = DI0; i < DI0 + DW; i++) tz[j * Wz + i] = T_h;
  for (const b of zone.buildings) if (!b.forest) for (let j = b.j0; j < b.j0 + b.d; j++) for (let i = b.i0; i < b.i0 + b.w; i++) if (inDal(i, j)) tz[j * Wz + i] = T_h; // 반쯤 걸린 조각
  zone.buildings = zone.buildings.filter((b) => b.forest || !(b.i0 < DI0 + DW && b.i0 + b.w > DI0 && b.j0 < DJ0 + DH && b.j0 + b.d > DJ0));
  const inner = [ci === lim.i0 ? DI0 + DW : DI0 - 1, cj === J0 ? DJ0 + DH : DJ0 - 1];
  let start = null;
  for (let rad = 0; rad < 40 && !start; rad++) for (let a = -rad; a <= rad && !start; a++) for (const b of [-rad, rad]) {
    for (const [i, j] of [[inner[0] + a, inner[1] + b], [inner[0] + b, inner[1] + a]]) {
      const t = get(i, j);
      if ((t === T.soi || t === T.walk) && !inDal(i, j) && reach[j * Wz + i]) { start = [i, j]; break; }
    }
  }
  const end = [ci === lim.i0 ? DI0 + 6 : DI0 + DW - 8, cj === J0 ? DJ0 + 6 : DJ0 + DH - 8];
  const path = [start];
  for (let k = 1; k <= 9; k++) {
    const t = k / 9;
    const bx = start[0] + (end[0] - start[0]) * t, by = start[1] + (end[1] - start[1]) * t;
    const wob = Math.sin(k * 1.7) * 4 * (1 - Math.abs(t - 0.5));
    path.push([Math.round(bx + wob * sy), Math.round(by - wob * sx)]);
  }
  const pathTiles = new Set();
  for (let k = 0; k < path.length - 1; k++) {
    const [a0, b0] = path[k], [a1, b1] = path[k + 1];
    const n = Math.max(Math.abs(a1 - a0), Math.abs(b1 - b0)) * 2 || 1;
    for (let s = 0; s <= n; s++) {
      const i = Math.round(a0 + ((a1 - a0) * s) / n), j = Math.round(b0 + ((b1 - b0) * s) / n);
      for (const [di, dj] of [[0, 0], [1, 0], [0, 1]]) { put(i + di, j + dj, T.soi); pathTiles.add((j + dj) * Wz + i + di); }
    }
  }
  const occ = new Uint8Array(Wz * Hz);
  for (const b of zone.buildings) for (let j = b.j0; j < b.j0 + b.d; j++) for (let i = b.i0; i < b.i0 + b.w; i++) if (i >= 0 && j >= 0 && i < Wz && j < Hz) occ[j * Wz + i] = 1;
  const free = (i0, j0, w, d, gap = 0) => {
    for (let j = j0; j < j0 + d; j++) for (let i = i0; i < i0 + w; i++) { if (!inDal(i, j) || tz[j * Wz + i] !== T_h || occ[j * Wz + i]) return false; }
    for (let j = j0 - gap; j < j0 + d + gap; j++) for (let i = i0 - gap; i < i0 + w + gap; i++) if (i >= 0 && j >= 0 && i < Wz && j < Hz && occ[j * Wz + i]) return false;
    return true;
  };
  const addB = (i0, j0, w, d, h, cat, color, extra = {}, gap = 0) => {
    if (!free(i0, j0, w, d, gap)) return null;
    for (let j = j0; j < j0 + d; j++) for (let i = i0; i < i0 + w; i++) { occ[j * Wz + i] = 1; tz[j * Wz + i] = T.block; }
    const b = { i0, j0, w, d, h, cat, color, ...extra };
    zone.buildings.push(b);
    return b;
  };
  const HOME = { i0: end[0] - 1, j0: end[1] - 4, w: 3, d: 3 };
  for (let j = HOME.j0; j < HOME.j0 + HOME.d; j++) for (let i = HOME.i0; i < HOME.i0 + HOME.w; i++) { tz[j * Wz + i] = T_h; occ[j * Wz + i] = 0; }
  addB(HOME.i0, HOME.j0, 3, 3, 46, 'home', '#9a8a74', { pois: [{ t: 'home', n: '내 집', nko: '내 집', nen: 'My home', nth: 'บ้านของฉัน' }], sign: 'left' });
  const home = { i: HOME.i0 + 1, j: HOME.j0 + 3 };
  put(home.i, home.j, T.soi);
  const DALC = ['#7a5a4a', '#8a6a52', '#9a8a74', '#6e5e50', '#a8947a'];
  const nearPath = (i, j, rad) => { for (let b = -rad; b <= rad; b++) for (let a = -rad; a <= rad; a++) if (pathTiles.has((j + b) * Wz + i + a)) return true; return false; };
  for (const [rch, skip] of [[2, 0.15], [4, 0.35]]) {
    for (let j = DJ0 + 1; j < DJ0 + DH - 2; j++) for (let i = DI0 + 1; i < DI0 + DW - 2; i++) {
      if (r() < skip) continue;
      const w = r() < 0.6 ? 2 : 3, d = r() < 0.6 ? 2 : 3;
      if (!nearPath(i + (w >> 1), j + (d >> 1), rch)) continue;
      addB(i, j, w, d, ri(28, 40), 'generic', pick(DALC), { hut: true }, 1);
    }
  }
  for (let j = DJ0 + 2; j < DJ0 + DH - 2; j++) for (let i = DI0 + 2; i < DI0 + DW - 2; i++) if (tz[j * Wz + i] === T_h && !occ[j * Wz + i] && !nearPath(i, j, 3) && r() < 0.07) zone.props.push({ i, j, kind: 'tree' });
  for (const k of pathTiles) {
    const i = k % Wz, j = Math.floor(k / Wz);
    if (r() >= 0.09) continue;
    const side = [[2, 0], [0, 2], [-1, 0], [0, -1]].map(([a, b]) => [i + a, j + b]).find(([a, b]) => tz[b * Wz + a] === T_h && !occ[b * Wz + a] && !pathTiles.has(b * Wz + a));
    if (side) zone.props.push({ i: side[0], j: side[1], kind: r() < 0.5 ? 'pole' : 'plant' });
  }
  zone.homeAlley = { i0: start[0] - 3, j0: start[1] - 3, i1: start[0] + 3, j1: start[1] + 3 };
  zone.home = home;
  void types2;
}
