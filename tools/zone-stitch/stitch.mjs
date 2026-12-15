// 198차: 구역 끝을 건널 때 '건너기 전에 보이던 거리'와 '건넌 뒤의 거리'가 같게 — 이웃 구역의 맞닿은 테두리(걸을 수 없는 바깥 줄)를 서로 맞춘다.
//   node tools/zone-stitch/stitch.mjs apps/web/public/zones            (지도 파일을 고쳐 쓴다 · 몇 번 돌려도 같은 결과)
//
// 구역마다 걷는 범위(edges) 바깥에 보이기만 하는 테두리가 있다. 같은 원본 지도에서 오린 구역(방콕 · 서울)은 테두리가 거의 같지만,
// 원본 지도를 오릴 때 경계에 걸친 건물이 빠지거나(한쪽에만 있다) 한쪽에만 덧붙인 것(서울 강남의 언덕)이 있어 건너는 순간 풍경이 바뀌었다.
// - A의 바깥 테두리(선 너머) ← B의 같은 자리 (땅 칸 · 건물 · 소품 · 차선)
// - B의 바깥 테두리(선 이쪽) ← A의 같은 자리
// 홍콩 부두(손으로 줄여 그린 지도)는 원본 좌표가 없어, 부두의 남쪽 끝 줄 = 코즈웨이베이 북쪽 걷는 줄로 겹쳐 놓고 같은 일을 한다.
// 뉴욕: 199차에 유니언스퀘어 ↔ 매디슨스퀘어 사이 네 블록(플랫아이언)을 새 지도로 이었다.
import { readFileSync, writeFileSync } from 'node:fs';

const DIR = process.argv[2] ?? 'apps/web/public/zones';
const PAIRS = [
  ['bkk-nana', 'bkk-soi8-17', 'i'], ['bkk-soi8-17', 'bkk-asok', 'i'], ['bkk-asok', 'bkk-soi20-33', 'i'], ['bkk-soi20-33', 'bkk-phromphong', 'i'],
  ['seoul-seocho', 'seoul-gangnam', 'i'], ['seoul-gangnam', 'seoul-yeoksam', 'i'], ['seoul-yeoksam', 'seoul-renaissance', 'i'],
  ['hk-harbour', 'hk-causeway', 'j', { i: 0, j: -54 }, { i: 0, j: 0 }], // 부두 줄 60 = 코즈웨이베이 줄 6
  ['nyc-union', 'nyc-flatiron', 'i'], ['nyc-flatiron', 'nyc-madison', 'i'], // 199차: 사이 구역(플랫아이언)이 생겨 셋이 한 줄로 이어진다 (변환한 지도가 달라 한 칸 안팎 어긋날 수 있다)
];
const NO_COPY = new Set(['ujusae', 'rebirth', 'palace', 'upgate', 'home', 'station']);
const zs = new Map();
const load = (id) => { if (!zs.has(id)) zs.set(id, JSON.parse(readFileSync(`${DIR}/${id}.json`, 'utf8'))); return zs.get(id); };
const tileAt = (z, i, j) => (i < 0 || j < 0 || i >= z.W || j >= z.H ? ' ' : z.tiles[j * z.W + i]);
const setTile = (z, i, j, c) => { const k = j * z.W + i; z.tiles = z.tiles.slice(0, k) + c + z.tiles.slice(k + 1); };
const ROADISH = new Set(['r', 'c', 'm']);

function apply(dst, oD, src, oS, R) {
  // R: 전체 좌표 네모 { i0, i1, j0, j1 } (끝 제외) — dst 안쪽으로 자른다
  const r = { i0: Math.max(R.i0, oD.i), i1: Math.min(R.i1, oD.i + dst.W), j0: Math.max(R.j0, oD.j), j1: Math.min(R.j1, oD.j + dst.H) };
  if (r.i0 >= r.i1 || r.j0 >= r.j1) return { tiles: 0 };
  const inR = (gi, gj) => gi >= r.i0 && gi < r.i1 && gj >= r.j0 && gj < r.j1;
  const tiles = dst.tiles.split('');
  let changed = 0;
  for (let gj = r.j0; gj < r.j1; gj++) for (let gi = r.i0; gi < r.i1; gi++) {
    const s = tileAt(src, gi - oS.i, gj - oS.j);
    if (s === ' ') continue;
    const k = (gj - oD.j) * dst.W + (gi - oD.i);
    if (tiles[k] !== s) { tiles[k] = s; changed++; }
  }
  // 건물: 네모 안에 통째로 든 dst 건물은 빼고, 네모 안에 통째로 든 src 건물을 옮겨 온다 (네모에 걸친 dst 건물은 그대로)
  const whollyIn = (b, o) => inR(b.i0 + o.i, b.j0 + o.j) && inR(b.i0 + b.w - 1 + o.i, b.j0 + b.d - 1 + o.j);
  const touches = (b, o) => b.i0 + o.i < r.i1 && b.i0 + b.w + o.i > r.i0 && b.j0 + o.j < r.j1 && b.j0 + b.d + o.j > r.j0;
  const before = dst.buildings.length;
  const keep = dst.buildings.filter((b) => !whollyIn(b, oD) || NO_COPY.has(b.cat));
  const removed = before - keep.length;
  const over = (a, b) => a.i0 < b.i0 + b.w && a.i0 + a.w > b.i0 && a.j0 < b.j0 + b.d && a.j0 + a.d > b.j0;
  let added = 0;
  const skipped = [];
  for (const b of src.buildings) {
    if (NO_COPY.has(b.cat)) continue;
    const nb = JSON.parse(JSON.stringify(b)); nb.i0 = b.i0 + oS.i - oD.i; nb.j0 = b.j0 + oS.j - oD.j; delete nb.home; delete nb.lodge;
    if (!whollyIn(b, oS)) {
      // R.clip(홍콩 부두의 좁은 남쪽 테두리): 네모에 걸친 건물은 네모 안쪽만 잘라 옮긴다 (부두에서 보면 코즈웨이베이 첫 줄 건물의 북쪽 면이 보인다)
      if (!R.clip || !touches(b, oS)) continue;
      const gi0 = Math.max(r.i0, b.i0 + oS.i), gi1 = Math.min(r.i1, b.i0 + oS.i + b.w), gj0 = Math.max(r.j0, b.j0 + oS.j), gj1 = Math.min(r.j1, b.j0 + oS.j + b.d);
      if (gi1 - gi0 < 2 || gj1 - gj0 < 2) continue;
      nb.i0 = gi0 - oD.i; nb.j0 = gj0 - oD.j; nb.w = gi1 - gi0; nb.d = gj1 - gj0; delete nb.pois;
    }
    if (keep.some((k) => over(k, nb))) { skipped.push(nb); continue; }
    keep.push(nb); added++;
  }
  dst.buildings = keep;
  // 칸과 건물을 맞춘다 (원본 지도의 칸은 건물 윤곽 그대로 두고): 네모에 걸쳐 남은 dst 건물 밑은 'b',
  // 겹쳐서 못 옮긴 src 건물 자리의 'b'는 빈 땅으로 (건물 없는 회색 블록이 남지 않게)
  const cover = new Set();
  for (const b of keep) if (touches(b, oD)) for (let j = b.j0; j < b.j0 + b.d; j++) for (let i = b.i0; i < b.i0 + b.w; i++) cover.add(j * dst.W + i);
  for (const b of keep) if (touches(b, oD) && !whollyIn(b, oD)) for (let j = b.j0; j < b.j0 + b.d; j++) for (let i = b.i0; i < b.i0 + b.w; i++) if (inR(i + oD.i, j + oD.j)) tiles[j * dst.W + i] = 'b';
  for (const b of skipped) for (let j = b.j0; j < b.j0 + b.d; j++) for (let i = b.i0; i < b.i0 + b.w; i++) { const k = j * dst.W + i; if (inR(i + oD.i, j + oD.j) && !cover.has(k) && tiles[k] === 'b') tiles[k] = '.'; }
  dst.tiles = tiles.join('');
  // 소품: 네모 안의 dst 소품을 빼고 src 소품을 옮겨 온다 (건물 밑은 빼고)
  const pin = (p, o) => inR(p.i + o.i, p.j + o.j);
  const props = (dst.props ?? []).filter((p) => !pin(p, oD));
  let padd = 0;
  for (const p of src.props ?? []) {
    if (!pin(p, oS)) continue;
    const np = { ...p, i: p.i + oS.i - oD.i, j: p.j + oS.j - oD.j };
    if (cover.has(np.j * dst.W + np.i)) continue;
    props.push(np); padd++;
  }
  dst.props = props;
  // 세로로 맞추는 곳(홍콩): src의 차선 중 네모 줄에 있는 것을 먼저 옮겨 오고 (아래에서 함께 자른다)
  const all = [...(dst.lanes ?? [])];
  if (R.addLanes) for (const l of src.lanes ?? []) {
    const gj = l.j + oS.j;
    if (gj < r.j0 || gj >= r.j1) continue;
    const nj = gj - oD.j, i0 = Math.max(0, l.i0 + oS.i - oD.i), i1 = Math.min(dst.W - 1, l.i1 + oS.i - oD.i);
    if (i1 - i0 < 3 || all.some((x) => x.j === nj && x.dir === l.dir && x.i0 <= i1 && x.i1 >= i0)) continue;
    all.push({ ...l, j: nj, i0, i1 });
  }
  // 차선: 네모 안에서 차도가 아닌 칸(건물 밑 등)에 닿으면 거기서 끊는다 (차는 i 방향으로만 달린다)
  const lanes = [];
  for (const l of all) {
    const gj = l.j + oD.j;
    if (gj < r.j0 || gj >= r.j1) { lanes.push(l); continue; }
    let seg = null;
    for (let i = l.i0; i <= l.i1; i++) {
      const ok = ROADISH.has(dst.tiles[l.j * dst.W + i]) || !inR(i + oD.i, gj);
      if (ok) { if (!seg) seg = { ...l, i0: i, i1: i }; else seg.i1 = i; }
      else if (seg) { if (seg.i1 - seg.i0 >= 3) lanes.push(seg); seg = null; }
    }
    if (seg && seg.i1 - seg.i0 >= 3) lanes.push(seg);
  }
  dst.lanes = lanes;
  return { tiles: changed, removed, added, props: padd };
}

for (const [a, b, axis, ova, ovb] of PAIRS) {
  const A = load(a), B = load(b);
  const oA = ova ?? A.origin ?? { i: 0, j: 0 }, oB = ovb ?? B.origin ?? { i: 0, j: 0 };
  if (axis === 'i') {
    const line = oA.i + A.edges.i1, lineB = oB.i + B.edges.i0;
    if (line !== lineB) console.warn(`  ! ${a}→${b}: 선이 어긋남 ${line} ≠ ${lineB}`);
    const j0 = Math.max(oA.j, oB.j), j1 = Math.min(oA.j + A.H, oB.j + B.H);
    const ra = apply(A, oA, B, oB, { i0: line, i1: oA.i + A.W, j0, j1 });
    const rb = apply(B, oB, A, oA, { i0: oB.i, i1: line, j0, j1 });
    console.log(`${a} → ${b}: A 바깥 ${JSON.stringify(ra)} · B 바깥 ${JSON.stringify(rb)}`);
  } else {
    const line = oA.j + A.edges.j1, lineB = oB.j + B.edges.j0;
    if (line !== lineB) console.warn(`  ! ${a}→${b}: 선이 어긋남 ${line} ≠ ${lineB}`);
    const i0 = Math.max(oA.i, oB.i), i1 = Math.min(oA.i + A.W, oB.i + B.W);
    const ra = apply(A, oA, B, oB, { i0, i1, j0: line, j1: oA.j + A.H, addLanes: true, clip: true });
    const rb = apply(B, oB, A, oA, { i0, i1, j0: oB.j, j1: line, addLanes: true });
    console.log(`${a} ↓ ${b}: A 바깥 ${JSON.stringify(ra)} · B 바깥 ${JSON.stringify(rb)}`);
  }
}
for (const [id, z] of zs) writeFileSync(`${DIR}/${id}.json`, JSON.stringify(z));
console.log('다음: npx tsx tools/zone-fix/doors205.mts — 205차 문 고치기를 다시 입힌다 (겹친 칸을 맞추면 경계 건물의 noDoor 가 지워질 수 있다)');
console.log('written', [...zs.keys()].join(' '));
