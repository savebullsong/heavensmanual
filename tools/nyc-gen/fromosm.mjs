// 187차: 사용자가 올린 뉴욕 유니언스퀘어 지도(.osm)로 뉴욕 구역 하나를 만든다 (가벼운 도시 — 한 구역).
//   node tools/osm-convert/convert.mjs Union_Square.osm /tmp/nyc-full.json --id nyc-union --align "Park Avenue South" --keep-right --lines
//   node tools/nyc-gen/fromosm.mjs /tmp/nyc-full.json apps/web/public/zones/nyc-union.json
// - 애비뉴(파크 애비뉴 사우스 · 유니언스퀘어 이스트)가 가로축 — 공원의 긴 쪽이 가로로 눕는다. 왼쪽(작은 i)이 남쪽(14번가 · 남쪽 광장), 오른쪽이 북쪽(17번가)
// - 돌린 지도의 빈 모서리를 피해 네모 하나 (원본 칸 i 92~251 · j 138~261)
// - 가게 이름은 지도 이름을 모두 버리고 업종에 맞는, 이 세상에 없는 영어 이름으로 (usnames.mjs) · 은행도 지어낸 이름 · 학교 · 관공서는 이름 없는 건물
// - 건물: 붉은 벽돌 · 브라운스톤 · 크림빛 석재와 주철 (ny 표시 — street.ts가 비상계단 · 옥상 나무 물탱크를 그린다)
// - 우주새는 공원 동쪽 블록 안 골목 끝에 작게 · 처음 서는 자리는 그 문 앞
// - ny: 공원 테두리 · 남쪽 광장(시위가 모이는 곳) · 북쪽 광장 · 기마상 자리 · 헌책방
import { readFileSync, writeFileSync } from 'node:fs';
import { makeNamer } from './usnames.mjs';

const [inFile, outFile] = process.argv.slice(2);
const full = JSON.parse(readFileSync(inFile, 'utf8'));
const FW = full.W;
const I0 = 92, J0 = 138, W = 160, H = 124;
const src = (i, j) => full.tiles[j * FW + i];
for (let j = J0; j < J0 + H; j++) for (let i = I0; i < I0 + W; i++) if (src(i, j) === ' ') throw new Error(`void at ${i},${j}`);
const T = Array.from({ length: H }, (_, j) => Array.from({ length: W }, (_, i) => src(i + I0, j + J0)));
const tileAt = (i, j) => (i < 0 || j < 0 || i >= W || j >= H ? ' ' : T[j][i]);
const setT = (i, j, c) => { if (i >= 0 && j >= 0 && i < W && j < H) T[j][i] = c; };
const inside = (b) => b.i0 >= I0 && b.j0 >= J0 && b.i0 + b.w <= I0 + W && b.j0 + b.d <= J0 + H;
// 네모에 걸친 건물은 빼고 그 바닥은 빈터로
for (const b of full.buildings) {
  if (inside(b)) continue;
  for (let j = b.j0; j < b.j0 + b.d; j++) for (let i = b.i0; i < b.i0 + b.w; i++) if (tileAt(i - I0, j - J0) === 'b') setT(i - I0, j - J0, '.');
}
let list = full.buildings.filter(inside).filter((b) => b.cat !== 'ujusae').map((b) => ({ ...b, i0: b.i0 - I0, j0: b.j0 - J0, pois: b.pois?.map((p) => ({ ...p })) }));
const props = full.props.filter((p) => p.i >= I0 && p.j >= J0 && p.i < I0 + W && p.j < J0 + H).filter((p) => p.kind !== 'pillar').map((p) => ({ ...p, i: p.i - I0, j: p.j - J0 })); // 변환기가 가운데 띠에 세우는 고가 열차 기둥(방콕 BTS)은 뺀다 — 유니언스퀘어의 열차는 땅 밑

// ── 공원 (유니언스퀘어): 가운데 둘레의 풀밭 칸 테두리
let pi0 = 1e9, pi1 = -1, pj0 = 1e9, pj1 = -1;
for (let j = 30; j < 83; j++) for (let i = 30; i < 140; i++) if (tileAt(i, j) === 'p') { pi0 = Math.min(pi0, i); pi1 = Math.max(pi1, i); pj0 = Math.min(pj0, j); pj1 = Math.max(pj1, j); }
const park = { i0: pi0, j0: pj0, i1: pi1, j1: pj1 };
const inPark = (i, j) => i >= park.i0 && i <= park.i1 && j >= park.j0 && j <= park.j1;

// ── 이름: 지도의 가게 이름은 모두 버리고 지어 붙인다 (상표 · 실존 가게 없음)
const nameFor = makeNamer();
const KEEP_T = new Set(['restaurant', 'fast_food', 'cafe', 'bar', 'pub', 'bakery', 'bank', 'pharmacy', 'chemist', 'convenience', 'supermarket', 'clothes', 'shoes', 'books', 'hardware', 'alcohol', 'optician', 'fitness_centre', 'hotel', 'hostel', 'clinic', 'dentist', 'doctors', 'mobile_phone', 'electronics', 'jewelry', 'cosmetics', 'beauty', 'hairdresser', 'laundry', 'dry_cleaning', 'gift', 'variety_store', 'cannabis', 'tobacco', 'pet', 'toys', 'music', 'art', 'shop', 'deli', 'nightclub', 'ice_cream', 'bag', 'boutique', 'department_store', 'mall', 'books']);
const ALIAS = { pub: 'bar', nightclub: 'bar', chemist: 'pharmacy', doctors: 'clinic', dry_cleaning: 'laundry', deli: 'fast_food', ice_cream: 'cafe', bag: 'clothes', boutique: 'clothes', department_store: 'clothes', mall: 'clothes' };
for (const b of list) {
  if (b.cat === 'worship' || b.cat === 'school') { b.cat = 'generic'; delete b.pois; delete b.sign; continue; } // 학교 · (구역 안엔 없는) 종교시설은 이름 없는 건물 — 종교시설은 names.ts WORSHIP이 지도에 있는 종류(교회)로 정한다
  const ps = (b.pois ?? []).filter((p) => KEEP_T.has(p.t));
  if (!ps.length) { delete b.pois; if (b.cat !== 'office' && b.cat !== 'condo' && b.cat !== 'hotel') b.cat = 'generic'; continue; }
  b.pois = ps.slice(0, 2).map((p) => { const t = ALIAS[p.t] ?? p.t; const q = { t, n: nameFor(t) }; if (p.c) q.c = p.c; return q; });
}
// ── 뉴욕 벽: 붉은 벽돌 · 브라운스톤 · 크림빛 석재 · 주철 (사무 빌딩은 유리 그대로)
const BRICK = ['#8c4a3c', '#9a5442', '#a35f48', '#7e4236', '#93503d', '#b06a50', '#86493a'];
const BROWN = ['#6e4a3a', '#5e4032', '#74503e'];
const STONE = ['#d9cfbb', '#cdc2aa', '#e2d8c4', '#c8bba0', '#b9b2a4', '#a8a49a'];
const hsh = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
list.forEach((b, k) => {
  b.ny = 1;
  const r = hsh(b.i0 * 7 + k, b.j0 * 13 + 3);
  b.color = r < 0.52 ? BRICK[Math.floor(r * 97) % BRICK.length] : r < 0.68 ? BROWN[Math.floor(r * 53) % BROWN.length] : STONE[Math.floor(r * 71) % STONE.length];
  // 맨해튼 거리는 낮아도 대여섯 층 — 지도에 층이 빠진 건물은 5~8층으로
  if (b.w * b.d > 4 && b.h < 91) { const lv = 5 + Math.floor(hsh(b.i0, b.j0 + 9) * 4); b.h = 16 + 15 * lv; }
});
// ── 헌책방 (사진의 큰 헌책방처럼 — 붉은 차양 · 보도에 1달러 책 수레): 공원 남쪽 끝 서쪽 블록, 보도를 마주 본 가게 하나
const walkish = (i, j) => 'ws.'.includes(tileAt(i, j)) && !list.some((b) => i >= b.i0 && i < b.i0 + b.w && j >= b.j0 && j < b.j0 + b.d);
const frontL = (b) => { for (let i = b.i0; i < b.i0 + b.w; i++) if (tileAt(i, b.j0 + b.d) === 'w') return true; return false; };
const shopCand = list.filter((b) => b.w >= 6 && b.w <= 14 && b.d >= 5 && !b.estate && frontL(b) && b.i0 + b.w < park.i0 + 6 && b.j0 + b.d < park.j1 + 30 && b.j0 > park.j0 - 30)
  .sort((a, c) => Math.hypot(a.i0 + a.w / 2 - park.i0, a.j0 + a.d - park.j1) - Math.hypot(c.i0 + c.w / 2 - park.i0, c.j0 + c.d - park.j1));
const books = shopCand[0] ?? null;
if (books) { books.cat = 'shop'; books.sign = 'left'; books.pois = [{ t: 'books', n: 'Margins Used & Rare Books' }]; books.nybooks = 1; books.color = '#7a3328'; }

// ── 우주새: 공원 동쪽 블록 안 빈터 끝 (2×2) — 앞(+j)이 걸을 수 있는 칸
let shop = null, best = 1e9;
const target = { i: park.i1 - 10, j: park.j1 + 22 };
for (let j = 2; j < H - 4; j++) for (let i = 2; i < W - 4; i++) {
  let ok = true;
  for (let dj = 0; dj < 2 && ok; dj++) for (let di = 0; di < 2 && ok; di++) if (tileAt(i + di, j + dj) !== '.' || !walkish(i + di, j + dj)) ok = false;
  if (!ok || inPark(i, j)) continue;
  if (!['w', 's'].includes(tileAt(i + 1, j + 2))) continue;
  const d = Math.hypot(i - target.i, j - target.j);
  if (d < best) { best = d; shop = { i0: i, j0: j }; }
}
if (!shop) throw new Error('우주새 자리가 없다');
list.push({ i0: shop.i0, j0: shop.j0, w: 2, d: 2, h: 58, cat: 'ujusae', color: '#4a3527', sign: 'left' });
for (let j = shop.j0; j < shop.j0 + 2; j++) for (let i = shop.i0; i < shop.i0 + 2; i++) setT(i, j, 'b');
const door = { i: shop.i0 + 1, j: shop.j0 + 2 };

// ── 차로: 원래 차로를 네모 안으로 옮긴다
const lanes = [];
for (const l0 of full.lanes) {
  const j = l0.j - J0; if (j < 0 || j >= H) continue;
  const a = Math.max(I0, l0.i0) - I0, b = Math.min(I0 + W - 1, l0.i1) - I0;
  if (b - a < 12) continue;
  lanes.push({ j, i0: a, i1: b, dir: l0.dir });
}

// ── 공원 안: 남쪽 광장(시위) · 북쪽 광장 · 기마상 · 벤치 · 가로등
const plazaOk = (i, j) => tileAt(i, j) === 'w' && inPark(i, j);
const nearestT = (ci, cj, ok, rmax = 14) => { for (let r = 0; r <= rmax; r++) for (let a = -r; a <= r; a++) for (const [i, j] of [[ci + a, cj - r], [ci + a, cj + r], [ci - r, cj + a], [ci + r, cj + a]]) if (ok(i, j)) return { i, j }; return null; };
const midJ = Math.round((park.j0 + park.j1) / 2);
const south = nearestT(park.i0 + 5, midJ, plazaOk, 10) ?? { i: park.i0 + 3, j: midJ };
const north = nearestT(park.i1 - 5, midJ, plazaOk, 10) ?? { i: park.i1 - 3, j: midJ };
// 기마상: 남쪽 광장 가운데에서 공원 안쪽으로 몇 칸 — 받침 2×2는 지나갈 수 없다 (그림은 nystatue 하나, 나머지 셋은 보이지 않는 막이)
const statue = nearestT(south.i + 6, south.j, (i, j) => plazaOk(i, j) && plazaOk(i + 1, j) && plazaOk(i, j + 1) && plazaOk(i + 1, j + 1), 8);
const occupied = (i, j) => props.some((p) => p.i === i && p.j === j);
if (statue) {
  props.push({ i: statue.i + 1, j: statue.j + 1, kind: 'nystatue' });
  for (const [di, dj] of [[0, 0], [1, 0], [0, 1]]) props.push({ i: statue.i + di, j: statue.j + dj, kind: 'nyblock' });
}
const nearP = (i, j, r, kinds) => props.some((p) => (!kinds || kinds.includes(p.kind)) && Math.abs(p.i - i) + Math.abs(p.j - j) < r);
// 공원 길가 벤치 · 뉴욕 공원 가로등 (풀밭과 맞닿은 공원 안 보도)
for (let j = park.j0; j <= park.j1; j++) for (let i = park.i0; i <= park.i1; i++) {
  if (tileAt(i, j) !== 'w' || occupied(i, j)) continue;
  const byGrass = ['p'].includes(tileAt(i + 1, j)) || ['p'].includes(tileAt(i - 1, j)) || ['p'].includes(tileAt(i, j + 1)) || ['p'].includes(tileAt(i, j - 1));
  if (!byGrass) continue;
  if (statue && Math.abs(i - statue.i) < 4 && Math.abs(j - statue.j) < 4) continue;
  if (Math.abs(i - south.i) < 4 && Math.abs(j - south.j) < 4) continue;
  const h = hsh(i * 3 + 1, j * 5 + 7);
  if (h < 0.06 && !nearP(i, j, 5, ['nybench'])) props.push({ i, j, kind: 'nybench' });
  else if (h > 0.955 && !nearP(i, j, 7, ['nylamp'])) props.push({ i, j, kind: 'nylamp' });
}
// 헌책방 앞 1달러 책 수레 (보도 · 간판 면 앞)
if (books) {
  const j = books.j0 + books.d;
  let n = 0;
  for (let i = books.i0 + 1; i < books.i0 + books.w - 1 && n < 4; i += 2) if (tileAt(i, j) === 'w' && !occupied(i, j)) { props.push({ i, j, kind: 'nybooks', o: n }); n++; }
}
// 지도 자료의 분수(물 칸 둘)는 둥근 돌 분수 하나로 — 눈밭 위 파란 네모로 보이던 것. 바닥은 보도, 지나갈 수는 없다
{
  const wet = [];
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (T[j][i] === '~') wet.push([i, j]);
  if (wet.length) {
    for (const [i, j] of wet) T[j][i] = 'w';
    const [fi, fj] = wet[wet.length - 1];
    props.push({ i: fi, j: fj, kind: 'nyfount' });
    for (const [i, j] of wet.slice(0, -1)) props.push({ i, j, kind: 'nyblock' });
  }
}
const tiles = T.map((r) => r.join('')).join('');
const M = 6;
const json = {
  v: 2, id: 'nyc-union', W, H, tileMeters: full.tileMeters, codes: full.codes, types: full.types, tiles,
  buildings: list, props, lanes, door, spawn: door, shop: true, city: 'nyc',
  edges: { w: null, e: 'nyc-flatiron', c: door.j, i0: M, i1: W - M, j0: M, j1: H - M }, // 194차: 동쪽(북쪽) 끝으로 걸어 나가면 매디슨스퀘어 → 199차: 그 사이 플랫아이언(17~22번가)을 지나서
  origin: { i: 0, j: 0 }, // 194차: 매디슨스퀘어(origin i 146 · j −31)와 칸을 맞춘다
  ny: { park, south, north, statue: statue ? [statue.i, statue.j] : null, books: books ? [books.i0, books.j0, books.w, books.d] : null },
  attribution: full.attribution,
};
writeFileSync(outFile, JSON.stringify(json));
console.log(`nyc-union ${W}×${H}; buildings ${list.length} (named ${list.filter((b) => b.pois?.length).length}); lanes ${lanes.length}; props ${props.length}; door ${JSON.stringify(door)}; park ${JSON.stringify(park)}; south ${JSON.stringify(south)} north ${JSON.stringify(north)} statue ${JSON.stringify(statue)} books ${books ? [books.i0, books.j0, books.w, books.d] : null}`);
