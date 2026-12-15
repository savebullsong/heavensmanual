// 199차 · 200차 이름: 레이디스 마일 (Ladies' Mile — 15~24번가 옛 백화점 거리 · 플랫아이언 빌딩은 매디슨스퀘어 구역에 있어 헷갈리지 않게) — 유니언스퀘어(17번가쯤) ↔ 매디슨스퀘어(21~22번가) 사이 빈 네 블록을 잇는 구역 (브로드웨이 · 파크 애비뉴 사우스 · 17~22번가)
//   사용자가 올린 지도 둘(40.7415,-73.9845 · 40.7360,-73.9935 둘레)과 예전 두 지도를 합쳐 한 번에 변환했다:
//   python3 merge.py mid.osm Union_Square.osm 40.7415_-73.9845.osm madison_square.osm
//   node tools/osm-convert/convert.mjs mid.osm /tmp/nyc3/mid-full.json --id nyc-flatiron --align "Park Avenue South" --keep-right --lines
//   node tools/nyc-gen/flatiron.mjs /tmp/nyc3/mid-full.json apps/web/public/zones/nyc-union.json apps/web/public/zones/nyc-madison.json apps/web/public/zones/nyc-flatiron.json
// - 칸 맞추기 (세 지도의 위경도로 잰 값): 유니언스퀘어 동쪽 끝 줄(i 154) = 이 지도 i 254 · 매디슨스퀘어 서쪽 끝 줄(i 6) = 이 지도 i 356
//   → 오려 내는 네모: 이 지도 i 248~361 · j 234~388 (걷는 범위는 둘레 6칸 안쪽) · origin { i 148, j −31 } · 매디슨스퀘어 origin i 146 → 250
// - 유니언스퀘어 · 매디슨스퀘어와 같은 뉴욕 벽(붉은 벽돌 · 브라운스톤 · 석재), 가게 이름은 지어낸 것(두 구역에서 쓴 이름은 피한다)
// - 공원 · 시위 · 우주새 없음 (조용한 거리) — 푸드트럭은 걷는 범위 안 길가에 (zone.ts placeFoodTrucks)
import { readFileSync, writeFileSync } from 'node:fs';
import { makeNamer } from './usnames.mjs';

const [inFile, unionFile, madisonFile, outFile] = process.argv.slice(2);
const full = JSON.parse(readFileSync(inFile, 'utf8'));
const union = JSON.parse(readFileSync(unionFile, 'utf8'));
const madison = JSON.parse(readFileSync(madisonFile, 'utf8'));
const FW = full.W;
const I0 = 248, J0 = 234, W = 114, H = 155, M = 6;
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
const list = full.buildings.filter(inside).filter((b) => b.cat !== 'ujusae').map((b) => ({ ...b, i0: b.i0 - I0, j0: b.j0 - J0, pois: b.pois?.map((p) => ({ ...p })) }));
const props = full.props.filter((p) => p.i >= I0 && p.j >= J0 && p.i < I0 + W && p.j < J0 + H).filter((p) => p.kind !== 'pillar').map((p) => ({ ...p, i: p.i - I0, j: p.j - J0 }));

// ── 이름: 지도의 가게 이름은 모두 버리고 지어 붙인다 (유니언스퀘어 · 매디슨스퀘어에서 쓴 이름은 피한다)
const used = [union, madison].flatMap((z) => z.buildings.flatMap((b) => (b.pois ?? []).map((p) => p.n))).filter(Boolean);
const nameFor = makeNamer(used, 23);
const KEEP_T = new Set(['restaurant', 'fast_food', 'cafe', 'bar', 'pub', 'bakery', 'bank', 'pharmacy', 'chemist', 'convenience', 'supermarket', 'clothes', 'shoes', 'books', 'hardware', 'alcohol', 'optician', 'fitness_centre', 'hotel', 'clinic', 'doctors', 'dentist', 'mobile_phone', 'electronics', 'jewelry', 'cosmetics', 'beauty', 'hairdresser', 'laundry', 'dry_cleaning', 'gift', 'variety_store', 'tobacco', 'pet', 'toys', 'music', 'art', 'deli', 'ice_cream', 'bag', 'boutique', 'tailor', 'furniture']);
const ALIAS = { pub: 'bar', nightclub: 'bar', chemist: 'pharmacy', doctors: 'clinic', dry_cleaning: 'laundry', deli: 'fast_food', ice_cream: 'cafe', bag: 'clothes', boutique: 'clothes', tailor: 'clothes', department_store: 'clothes', mall: 'clothes' };
for (const b of list) {
  if (b.cat === 'worship' || b.cat === 'school') { b.cat = 'generic'; delete b.pois; delete b.sign; continue; } // 학교 · 종교시설은 이름 없는 건물 (실명 금지)
  const ps = (b.pois ?? []).filter((p) => KEEP_T.has(p.t));
  if (!ps.length) { delete b.pois; if (b.cat !== 'office' && b.cat !== 'condo' && b.cat !== 'hotel') b.cat = 'generic'; continue; }
  b.pois = ps.slice(0, 2).map((p) => { const t = ALIAS[p.t] ?? p.t; const q = { t, n: nameFor(t) }; if (p.c) q.c = p.c; return q; });
}
// ── 뉴욕 벽 (두 이웃 구역과 같은 재료) · 17~22번가 둘레는 예닐곱 층 로프트 건물이 많다
const BRICK = ['#8c4a3c', '#9a5442', '#a35f48', '#7e4236', '#93503d', '#b06a50', '#86493a'];
const BROWN = ['#6e4a3a', '#5e4032', '#74503e'];
const STONE = ['#d9cfbb', '#cdc2aa', '#e2d8c4', '#c8bba0', '#b9b2a4', '#a8a49a'];
const hsh = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
list.forEach((b, k) => {
  b.ny = 1;
  const r = hsh(b.i0 * 13 + k, b.j0 * 5 + 7);
  b.color = r < 0.44 ? BRICK[Math.floor(r * 97) % BRICK.length] : r < 0.58 ? BROWN[Math.floor(r * 53) % BROWN.length] : STONE[Math.floor(r * 71) % STONE.length];
  if (b.w * b.d > 4 && b.h < 91) { const lv = 6 + Math.floor(hsh(b.i0, b.j0 + 9) * 4); b.h = 16 + 15 * lv; }
});
// ── 차로: 원래 차로를 네모 안으로 옮긴다
const lanes = [];
for (const l0 of full.lanes) {
  const j = l0.j - J0; if (j < 0 || j >= H) continue;
  const a = Math.max(I0, l0.i0) - I0, b = Math.min(I0 + W - 1, l0.i1) - I0;
  if (b - a < 12) continue;
  lanes.push({ j, i0: a, i1: b, dir: l0.dir });
}
const isBld = (i, j) => list.some((b) => i >= b.i0 && i < b.i0 + b.w && j >= b.j0 && j < b.j0 + b.d);
const occupied = (i, j) => props.some((p) => p.i === i && p.j === j);
// ── 이웃 표지 줄 · 처음 서는 자리: 파크 애비뉴 사우스(가운데 분리대가 가장 긴 줄) 곁 보도, 구역 가운데쯤
let cRow = Math.round(H / 2);
{ let best = 0; for (let j = M; j < H - M; j++) { let n = 0; for (let i = 0; i < W; i++) if (tileAt(i, j) === 'm') n++; if (n > best) { best = n; cRow = j; } } }
let door = null;
for (let r = 0; r < 20 && !door; r++) for (let dj = -r; dj <= r && !door; dj++) for (let di = -r; di <= r && !door; di++) {
  const i = (W >> 1) + di, j = cRow + 6 + dj;
  if (tileAt(i, j) === 'w' && !isBld(i, j) && !occupied(i, j)) door = { i, j };
}
if (!door) throw new Error('처음 자리가 없다');
const json = {
  v: 2, id: 'nyc-flatiron', W, H, tileMeters: full.tileMeters, codes: full.codes, types: full.types, tiles: T.map((r) => r.join('')).join(''),
  buildings: list, props, lanes, door, spawn: door, shop: false, city: 'nyc',
  edges: { w: 'nyc-union', e: 'nyc-madison', c: cRow, i0: M, i1: W - M, j0: M, j1: H - M },
  origin: { i: 148, j: -31 },
  attribution: full.attribution,
};
writeFileSync(outFile, JSON.stringify(json));
console.log(`nyc-flatiron ${W}×${H}; buildings ${list.length} (named ${list.filter((b) => b.pois?.length).length}); lanes ${lanes.length}; props ${props.length}; door ${JSON.stringify(door)}; cRow ${cRow}`);
