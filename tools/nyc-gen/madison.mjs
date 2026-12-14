// 194차: 사용자가 올린 뉴욕 매디슨스퀘어 지도(.osm)로 뉴욕 두 번째 구역을 만든다 (유니언스퀘어의 북쪽 — 동쪽 끝으로 걸어 나가면 이어진다).
//   node tools/osm-convert/convert.mjs madison_square.osm /tmp/nyc2/madison-full.json --id nyc-madison --align "Park Avenue South" --keep-right --lines
//   node tools/nyc-gen/madison.mjs /tmp/nyc2/madison-full.json apps/web/public/zones/nyc-union.json apps/web/public/zones/nyc-madison.json
// - 유니언스퀘어와 같은 방향: 애비뉴(5번가 · 매디슨 애비뉴 · 파크 애비뉴 사우스)가 가로축, 왼쪽(작은 i)이 남쪽(22번가), 오른쪽이 북쪽(27번가)
// - 네모 하나 (원본 칸 i 148~295 · j 234~366): 5번가 북쪽 보도 → 매디슨스퀘어 공원 → 매디슨 애비뉴 → 파크 애비뉴 사우스 남쪽 보도까지
// - 브로드웨이와 5번가가 엇갈리는 쐐기 땅의 높은 석조 건물 · 둘레 보행 광장의 초록 철제 탁자 · 공원 가운데 타원 연못(분수) · 벤치 · 공원 가로등
// - 우주새 · 집 · 시위는 유니언스퀘어에만 (이 구역은 조용한 공원 — ny.quiet)
// - 가게 이름은 지도 이름을 모두 버리고 지어 붙인다 (유니언스퀘어에서 쓴 이름은 피한다) · 정부시설 · 학교는 이름 없는 건물
import { readFileSync, writeFileSync } from 'node:fs';
import { makeNamer } from './usnames.mjs';

const [inFile, unionFile, outFile] = process.argv.slice(2);
const full = JSON.parse(readFileSync(inFile, 'utf8'));
const union = JSON.parse(readFileSync(unionFile, 'utf8'));
const FW = full.W;
const I0 = 148, J0 = 234, W = 148, H = 133;
const src = (i, j) => full.tiles[j * FW + i];
for (let j = J0; j < J0 + H; j++) for (let i = I0; i < I0 + W; i++) if (src(i, j) === ' ') throw new Error(`void at ${i},${j}`);
const T = Array.from({ length: H }, (_, j) => Array.from({ length: W }, (_, i) => src(i + I0, j + J0)));
const tileAt = (i, j) => (i < 0 || j < 0 || i >= W || j >= H ? ' ' : T[j][i]);
const setT = (i, j, c) => { if (i >= 0 && j >= 0 && i < W && j < H) T[j][i] = c; };
const inside = (b) => b.i0 >= I0 && b.j0 >= J0 && b.i0 + b.w <= I0 + W && b.j0 + b.d <= J0 + H;
for (const b of full.buildings) {
  if (inside(b)) continue;
  for (let j = b.j0; j < b.j0 + b.d; j++) for (let i = b.i0; i < b.i0 + b.w; i++) if (tileAt(i - I0, j - J0) === 'b') setT(i - I0, j - J0, '.');
}
let list = full.buildings.filter(inside).filter((b) => b.cat !== 'ujusae').map((b) => ({ ...b, i0: b.i0 - I0, j0: b.j0 - J0, pois: b.pois?.map((p) => ({ ...p })) }));
const props = full.props.filter((p) => p.i >= I0 && p.j >= J0 && p.i < I0 + W && p.j < J0 + H).filter((p) => p.kind !== 'pillar').map((p) => ({ ...p, i: p.i - I0, j: p.j - J0 })); // 뉴욕엔 고가 열차 기둥이 없다

// ── 공원 (매디슨스퀘어): 5번가와 매디슨 애비뉴 사이 풀밭 칸 테두리
// 가장 큰 풀밭 덩어리 (공원 안 길 'w'도 이어 붙여 센다 — 쐐기 땅 둘레의 작은 화단은 빼고)
let park = null;
{
  const seen = new Set();
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    if (tileAt(i, j) !== 'p' || seen.has(`${i},${j}`)) continue;
    let n = 0, a = { i0: i, j0: j, i1: i, j1: j }; const q = [[i, j]]; seen.add(`${i},${j}`);
    while (q.length) {
      const [ci, cj] = q.pop(); if (tileAt(ci, cj) === 'p') n++;
      a = { i0: Math.min(a.i0, ci), j0: Math.min(a.j0, cj), i1: Math.max(a.i1, ci), j1: Math.max(a.j1, cj) };
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const ni = ci + di, nj = cj + dj, k = `${ni},${nj}`; if (seen.has(k)) continue; const c = tileAt(ni, nj); if (c === 'p' || c === '~' || (c === 'w' && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([ei, ej]) => tileAt(ni + ei, nj + ej) === 'p'))) { seen.add(k); q.push([ni, nj]); } }
    }
    if (!park || n > park.n) park = { ...a, n };
  }
  delete park.n;
}
const inPark = (i, j) => i >= park.i0 && i <= park.i1 && j >= park.j0 && j <= park.j1;

// ── 이름: 지도의 가게 이름은 모두 버리고 지어 붙인다 (유니언스퀘어에서 쓴 이름은 피한다)
const unionNames = union.buildings.flatMap((b) => (b.pois ?? []).map((p) => p.n)).filter(Boolean);
const nameFor = makeNamer(unionNames, 11);
const KEEP_T = new Set(['restaurant', 'fast_food', 'cafe', 'bar', 'pub', 'bakery', 'bank', 'pharmacy', 'chemist', 'convenience', 'supermarket', 'clothes', 'shoes', 'books', 'hardware', 'alcohol', 'optician', 'fitness_centre', 'hotel', 'clinic', 'doctors', 'dentist', 'mobile_phone', 'electronics', 'jewelry', 'cosmetics', 'beauty', 'hairdresser', 'laundry', 'dry_cleaning', 'gift', 'variety_store', 'tobacco', 'pet', 'toys', 'music', 'art', 'deli', 'ice_cream', 'bag', 'boutique', 'tailor']);
const ALIAS = { pub: 'bar', nightclub: 'bar', chemist: 'pharmacy', doctors: 'clinic', dry_cleaning: 'laundry', deli: 'fast_food', ice_cream: 'cafe', bag: 'clothes', boutique: 'clothes', tailor: 'clothes' };
for (const b of list) {
  if (b.cat === 'worship' || b.cat === 'school') { b.cat = 'generic'; delete b.pois; delete b.sign; continue; } // 학교 · 종교시설은 이름 없는 건물 (이 구역 지도엔 종교시설이 없다)
  const ps = (b.pois ?? []).filter((p) => KEEP_T.has(p.t));
  if (!ps.length) { delete b.pois; if (b.cat !== 'office' && b.cat !== 'condo' && b.cat !== 'hotel') b.cat = 'generic'; continue; }
  b.pois = ps.slice(0, 2).map((p) => { const t = ALIAS[p.t] ?? p.t; const q = { t, n: nameFor(t) }; if (p.c) q.c = p.c; return q; });
}
// ── 뉴욕 벽 (유니언스퀘어와 같은 재료) · 쐐기 땅의 석조 마천루
const BRICK = ['#8c4a3c', '#9a5442', '#a35f48', '#7e4236', '#93503d', '#b06a50', '#86493a'];
const BROWN = ['#6e4a3a', '#5e4032', '#74503e'];
const STONE = ['#d9cfbb', '#cdc2aa', '#e2d8c4', '#c8bba0', '#b9b2a4', '#a8a49a'];
const hsh = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
list.forEach((b, k) => {
  b.ny = 1;
  const r = hsh(b.i0 * 11 + k, b.j0 * 7 + 5);
  b.color = r < 0.46 ? BRICK[Math.floor(r * 97) % BRICK.length] : r < 0.6 ? BROWN[Math.floor(r * 53) % BROWN.length] : STONE[Math.floor(r * 71) % STONE.length];
  if (b.w * b.d > 4 && b.h < 91) { const lv = 6 + Math.floor(hsh(b.i0, b.j0 + 9) * 5); b.h = 16 + 15 * lv; } // 23번가 둘레는 유니언스퀘어보다 한두 층 높다
});
// 쐐기 땅: 5번가(가로 큰길)와 브로드웨이(비스듬한 길)가 엇갈리는 남서쪽 — 공원 서남쪽 모서리 바로 남쪽의 가장 높은 건물
const wedge = list.filter((b) => b.i0 + b.w <= park.i0 && b.j0 >= park.j0 - 4 && b.j0 <= park.j0 + 10 && b.w * b.d >= 30).sort((a, c) => c.h - a.h)[0] ?? null;
if (wedge) { wedge.color = '#d8ccb2'; wedge.cat = 'generic'; delete wedge.pois; delete wedge.sign; wedge.nyWedge = 1; } // 사무 빌딩(유리)이 아니라 석조로

// ── 차로: 원래 차로를 네모 안으로 옮긴다
const lanes = [];
for (const l0 of full.lanes) {
  const j = l0.j - J0; if (j < 0 || j >= H) continue;
  const a = Math.max(I0, l0.i0) - I0, b = Math.min(I0 + W - 1, l0.i1) - I0;
  if (b - a < 12) continue;
  lanes.push({ j, i0: a, i1: b, dir: l0.dir });
}

const occupied = (i, j) => props.some((p) => p.i === i && p.j === j);
const nearP = (i, j, r, kinds) => props.some((p) => (!kinds || kinds.includes(p.kind)) && Math.abs(p.i - i) + Math.abs(p.j - j) < r);
const isBld = (i, j) => list.some((b) => i >= b.i0 && i < b.i0 + b.w && j >= b.j0 && j < b.j0 + b.d);
// ── 공원 가운데 타원 연못 · 작은 분수: 물 칸 무리마다 둥근 돌 분수 하나 (바닥은 보도, 지나갈 수 없다)
{
  const wet = new Set();
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (T[j][i] === '~') wet.add(`${i},${j}`);
  const seen = new Set();
  for (const k of wet) {
    if (seen.has(k)) continue;
    const grp = [], q = [k]; seen.add(k);
    while (q.length) { const c = q.pop(); grp.push(c.split(',').map(Number)); const [ci, cj] = grp[grp.length - 1]; for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = `${ci + di},${cj + dj}`; if (wet.has(n) && !seen.has(n)) { seen.add(n); q.push(n); } } }
    for (const [i, j] of grp) T[j][i] = 'w';
    const ci = Math.round(grp.reduce((a, p) => a + p[0], 0) / grp.length), cj = Math.round(grp.reduce((a, p) => a + p[1], 0) / grp.length);
    const [fi, fj] = grp.reduce((b, p) => (Math.hypot(p[0] - ci, p[1] - cj) < Math.hypot(b[0] - ci, b[1] - cj) ? p : b), grp[0]);
    props.push({ i: fi, j: fj, kind: 'nyfount' });
    for (const [i, j] of grp) if (i !== fi || j !== fj) props.push({ i, j, kind: 'nyblock' });
  }
}
// ── 공원 길가 벤치 · 뉴욕 공원 가로등 (풀밭과 맞닿은 공원 안 보도)
for (let j = park.j0; j <= park.j1; j++) for (let i = park.i0; i <= park.i1; i++) {
  if (tileAt(i, j) !== 'w' || occupied(i, j)) continue;
  const byGrass = tileAt(i + 1, j) === 'p' || tileAt(i - 1, j) === 'p' || tileAt(i, j + 1) === 'p' || tileAt(i, j - 1) === 'p';
  if (!byGrass || nearP(i, j, 4, ['nyfount', 'nyblock'])) continue;
  const h = hsh(i * 3 + 2, j * 5 + 11);
  if (h < 0.065 && !nearP(i, j, 5, ['nybench'])) props.push({ i, j, kind: 'nybench' });
  else if (h > 0.952 && !nearP(i, j, 7, ['nylamp'])) props.push({ i, j, kind: 'nylamp' });
}
// ── 쐐기 땅 둘레 보행 광장: 초록 철제 탁자 (찻길에서 한 칸 떨어진 넓은 보도 · 공원 밖 · 서로 세 칸 넘게)
{
  const wide = (i, j) => { let n = 0; for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) if (tileAt(i + di, j + dj) === 'w' && !isBld(i + di, j + dj)) n++; return n; };
  const nearRoad = (i, j) => { for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) if ('rm'.includes(tileAt(i + di, j + dj))) return true; return false; };
  const cands = [];
  for (let j = 1; j <= park.j0 + 12; j++) for (let i = 1; i <= park.i0 + 2; i++) {
    if (tileAt(i, j) !== 'w' || inPark(i, j) || isBld(i, j) || occupied(i, j) || nearRoad(i, j) || wide(i, j) < 6) continue;
    cands.push([i, j, hsh(i + 77, j + 31)]);
  }
  cands.sort((a, b) => a[2] - b[2]);
  let n = 0;
  for (const [i, j] of cands) { if (n >= 10) break; if (nearP(i, j, 4, ['nytable'])) continue; props.push({ i, j, kind: 'nytable', o: n % 3 }); n++; }
}
// ── 처음 서는 자리(관리자 이동 · 방 밖으로 나왔을 때): 공원 서남쪽 모서리 앞 보도
let door = null;
for (let r = 0; r < 16 && !door; r++) for (let dj = -r; dj <= r && !door; dj++) for (let di = -r; di <= r && !door; di++) {
  const i = park.i0 - 3 + di, j = park.j0 + 3 + dj;
  if (tileAt(i, j) === 'w' && !isBld(i, j) && !occupied(i, j)) door = { i, j };
}
if (!door) throw new Error('처음 자리가 없다');
const tiles = T.map((r) => r.join('')).join('');
const M = 6;
// 유니언스퀘어와 칸 맞추기: 유니언 네모(원본 i 92 · j 138)의 칸 = 이 네모의 칸 − 31 (두 지도의 위경도로 잰 값). 유니언 동쪽 끝(i 153) ↔ 이 구역 서쪽 끝(i 7)
const origin = { i: 146, j: -31 };
// 이웃 표지 줄: 파크 애비뉴 사우스 (유니언스퀘어 동쪽 큰길과 이어진다)
let cRow = Math.round(H / 2);
{ let best = 0; for (let j = 0; j < H; j++) { let n = 0; for (let i = 0; i < W; i++) if (tileAt(i, j) === 'm') n++; if (n > best && j > H / 2) { best = n; cRow = j; } } }
const json = {
  v: 2, id: 'nyc-madison', W, H, tileMeters: full.tileMeters, codes: full.codes, types: full.types, tiles,
  buildings: list, props, lanes, door, spawn: door, shop: false, city: 'nyc',
  edges: { w: 'nyc-union', e: null, c: cRow, i0: M, i1: W - M, j0: M, j1: H - M },
  origin,
  ny: { park, south: { i: park.i0 + 2, j: Math.round((park.j0 + park.j1) / 2) }, north: { i: park.i1 - 2, j: Math.round((park.j0 + park.j1) / 2) }, statue: null, books: null, quiet: 1, wedge: wedge ? [wedge.i0, wedge.j0, wedge.w, wedge.d] : null },
  attribution: full.attribution,
};
writeFileSync(outFile, JSON.stringify(json));
console.log(`nyc-madison ${W}×${H}; buildings ${list.length} (named ${list.filter((b) => b.pois?.length).length}); lanes ${lanes.length}; props ${props.length} (fount ${props.filter((p) => p.kind === 'nyfount').length}, bench ${props.filter((p) => p.kind === 'nybench').length}, lamp ${props.filter((p) => p.kind === 'nylamp').length}, table ${props.filter((p) => p.kind === 'nytable').length}); door ${JSON.stringify(door)}; park ${JSON.stringify(park)}; wedge ${JSON.stringify(json.ny.wedge)}; c ${cRow}`);
