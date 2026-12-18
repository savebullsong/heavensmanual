// 230차: 사용자가 올린 두바이 마리나 · 팜 주메이라 지도(.osm 열 장)로 두바이 세 구역을 만든다.
//   python3 tools/nyc-gen/merge-osm.py dubai.osm <열 장>              (합치기)
//   python3 tools/dubai-gen/crop.py dubai.osm marina.osm 25.0700 25.0920 55.1240 55.1500
//   python3 tools/dubai-gen/crop.py dubai.osm palm.osm 25.1000 25.1260 55.1240 55.1560
//   node tools/osm-convert/convert.mjs marina.osm marina-full.json --id dubai-marina --align "Al Mamsha Street" --keep-right --coast
//   node tools/osm-convert/convert.mjs palm.osm palm-full.json --id dubai-palm --align "Palm Jumeirah Road" --keep-right --coast
//   node tools/dubai-gen/fromosm.mjs marina-full.json palm-full.json apps/web/public/zones
// - JBR 해변길(알 맘샤 — 더 워크)이 가로축: 위(작은 j)가 바다 · 모래밭 · JBR 탑들 · 굽은 킹 살만 길 · 마리나 물길 · 마리나 몰 · 셰이크 자이드 길(아래)
//   · dubai-jbr(해변 · 위) ↔ dubai-marina(물길 · 아래)는 걸어서 남북으로 잇는다 (같은 지도에서 잘라 칸이 맞는다)
// - 팜 주메이라는 줄기(팜 주메이라 길)가 가로축: 잎(프론드) 여섯 갈래가 위아래로 · 오른쪽 끝은 줄기 마리나 — 걸어서 못 가고 보트택시 · 택시로만
// - 가게 이름은 지도 이름을 모두 버리고 지어 붙인다 (aenames.mjs) · 관공서는 이름 없는 건물 · 종교시설은 모스크
// - 건물: 유리 탑(청록 · 은회 · 샴페인 금) · 모래빛 돌 · 흰 회벽 — 층 정보가 없는 탑은 25~60층
// - 소품: 대추야자 · 해변 파라솔 · 썬베드 · 인명구조 망루 · 묶인 요트 · 수상택시 승강장 · 슈퍼카 주차요원 자리
import { readFileSync, writeFileSync } from 'node:fs';
import { makeNamer } from './aenames.mjs';

const [mFile, pFile, outDir] = process.argv.slice(2);
const MFULL = JSON.parse(readFileSync(mFile, 'utf8')), PFULL = JSON.parse(readFileSync(pFile, 'utf8'));
const hsh = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const KEEP_T = new Set(['restaurant', 'fast_food', 'cafe', 'bar', 'pub', 'nightclub', 'bakery', 'bank', 'pharmacy', 'chemist', 'convenience', 'supermarket', 'clothes', 'shoes', 'hardware', 'optician', 'fitness_centre', 'hotel', 'hostel', 'apartment_hotel', 'clinic', 'hospital', 'dentist', 'mobile_phone', 'electronics', 'jewelry', 'perfumery', 'cosmetics', 'beauty', 'hairdresser', 'laundry', 'gift', 'variety_store', 'tobacco', 'pet', 'toys', 'art', 'shop', 'mall', 'department_store', 'cinema', 'ice_cream', 'massage', 'tailor', 'coffee']);
const ALIAS = { pub: 'bar', nightclub: 'bar', chemist: 'pharmacy', apartment_hotel: 'hotel', ice_cream: 'cafe', coffee: 'cafe', massage: 'beauty', tailor: 'clothes', department_store: 'mall' };
const KEEP_NAME = new Set(['mall', 'cinema', 'hospital']); // 이름 짓기 틀이 없는 것은 종류만 (몰 · 영화관 · 병원 — 이름은 names.ts가 붙인다)
const GLASS = ['#6f8fa0', '#5d7f94', '#87a3ae', '#4f6a7c', '#9fb5b8', '#7a9aa6', '#c9b48a', '#b9a37a', '#dcd6c8', '#8ea2a8'];
const STONE = ['#d8c7a4', '#cdb894', '#e3d6b8', '#bfa77e', '#e8e0cc', '#d2bf98', '#c4a982', '#efe8d8'];
const used = [];

function cut(full, I0, J0, W, H) {
  const FW = full.W, src = (i, j) => full.tiles[j * FW + i];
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
  const props = full.props.filter((p) => p.kind === 'tree' && p.i >= I0 && p.j >= J0 && p.i < I0 + W && p.j < J0 + H).map((p) => ({ ...p, i: p.i - I0, j: p.j - J0 }));
  const lanes = [];
  for (const l0 of full.lanes) {
    const j = l0.j - J0; if (j < 0 || j >= H) continue;
    const a = Math.max(I0, l0.i0) - I0, b = Math.min(I0 + W - 1, l0.i1) - I0;
    if (b - a < 12) continue;
    lanes.push({ j, i0: a, i1: b, dir: l0.dir });
  }
  const sand = new Set();
  for (const [j, a, b] of full.sand ?? []) { const jj = j - J0; if (jj < 0 || jj >= H) continue; for (let i = Math.max(a, I0); i <= Math.min(b, I0 + W - 1); i++) sand.add(jj * W + (i - I0)); }
  return { W, H, T, tileAt, setT, list, props, lanes, sand };
}

const VILLA = ['#f2ede2', '#e9e1cf', '#ddd0b4', '#f6f3ec', '#e4d6bc', '#d9c9a8'];
function dress(Z, salt, villas = false) {
  const { list } = Z;
  const nameFor = makeNamer(used, salt);
  for (const b of list) {
    if (b.cat === 'school') { b.cat = 'generic'; delete b.pois; delete b.sign; continue; }
    if (b.cat === 'worship') { b.pois = [{ t: 'place_of_worship' }]; continue; } // 두바이의 예배 시설은 모스크 (names.ts WORSHIP)
    const ps = (b.pois ?? []).filter((p) => KEEP_T.has(p.t));
    if (!ps.length) { delete b.pois; if (b.cat !== 'office' && b.cat !== 'condo' && b.cat !== 'hotel') b.cat = 'generic'; continue; }
    b.pois = ps.slice(0, 2).map((p) => { const t = ALIAS[p.t] ?? p.t; const q = KEEP_NAME.has(t) ? { t } : { t, n: nameFor(t) }; if (p.c) q.c = p.c; used.push(q.n); return q; });
  }
  list.forEach((b, k) => {
    const r = hsh(b.i0 * 7 + k, b.j0 * 13 + 3);
    const r2 = hsh(b.h * 31 + (b.cat?.length ?? 0), (b.pois?.[0]?.n?.length ?? 0) + 7); // 10×10으로 쪼갠 큰 건물(몰)도 조각마다 같은 빛깔 — 높이 · 종류 · 이름이 같다
    const tower = b.h >= 150 || ['condo', 'hotel', 'office'].includes(b.cat) && b.w * b.d >= (villas ? 60 : 30);
    if (villas && !tower) { b.h = 16 + 15 * (2 + Math.floor(hsh(b.i0, b.j0) * 2)); b.color = VILLA[Math.floor(r * 53) % VILLA.length]; b.dx = 2; return; } // 팜 잎의 2~3층 빌라 (흰 회벽 · 모래빛)
    if (tower && b.h < 150) b.h = 16 + 15 * (25 + Math.floor(hsh(b.i0, b.j0 + 5) * 20)); // 층 정보가 빠진 탑 → 상한(360)에 닿는 높이
    b.color = tower ? GLASS[Math.floor(r2 * 97) % GLASS.length] : STONE[Math.floor(r2 * 71) % STONE.length];
    b.dx = 1;
  });
}

// 걸을 수 있는 칸 (집 · 문 · 소품 자리 고르기)
const walkC = new Set(['w', 's', 'c', '.', 'p']);
function freeAt(Z, i, j, props) { return walkC.has(Z.tileAt(i, j)) && !Z.list.some((b) => i >= b.i0 && i < b.i0 + b.w && j >= b.j0 && j < b.j0 + b.d) && !props.some((p) => p.i === i && p.j === j); }
function nearest(Z, ci, cj, ok, rmax = 40) { for (let r = 0; r <= rmax; r++) for (let a = -r; a <= r; a++) for (const [i, j] of [[ci + a, cj - r], [ci + a, cj + r], [ci - r, cj + a], [ci + r, cj + a]]) if (ok(i, j)) return { i, j }; return null; }
const water = (Z, i, j) => Z.tileAt(i, j) === '~';
const wet4 = (Z, i, j) => [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, b]) => water(Z, i + a, j + b)).length;
/** 물가의 보도 칸 (승강장 · 요트 자리) — 물과 맞닿고 걸을 수 있다 */
const quay = (Z, i, j, props) => freeAt(Z, i, j, props) && Z.tileAt(i, j) === 'w' && wet4(Z, i, j) > 0;

/** 대추야자 줄: 해변 산책로(모래와 맞닿은 보도) · 물가 산책로 — 7칸에 한 그루 */
function palms(Z, props, every = 7) {
  const { W, H } = Z;
  let n = 0;
  for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) {
    if (Z.tileAt(i, j) !== 'w' || (i * 3 + j * 5) % every) continue;
    const bySand = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => Z.sand.has((j + b) * W + i + a));
    const wn = [[1, 0], [-1, 0], [0, 1], [0, -1]].find(([a, b]) => water(Z, i + a, j + b));
    const byWater = !!wn && wet4(Z, i, j) === 1 && !water(Z, i - wn[0] * 2, j - wn[1] * 2) && !water(Z, i - wn[0], j - wn[1]); // 물가 산책로만 (물 위 손가락 부두에는 심지 않는다)
    if (!bySand && !byWater && hsh(i, j) > 0.06) continue;
    if (!freeAt(Z, i, j, props) || props.some((p) => Math.abs(p.i - i) + Math.abs(p.j - j) < 4)) continue;
    props.push({ i, j, kind: 'tree' }); n++;
  }
  return n;
}
/** 해변: 모래 위 파라솔 · 썬베드 줄 (물에서 3~6칸) · 인명구조 망루 */
function beach(Z, props) {
  const { W, H } = Z, out = { lifeguard: [], shade: 0 };
  const sandAt = (i, j) => Z.sand.has(j * W + i) && Z.tileAt(i, j) !== '~';
  const distWater = (i, j) => { for (let r = 1; r <= 9; r++) if (water(Z, i, j - r) || water(Z, i, j + r)) return r; return 99; };
  for (let j = 1; j < H - 1; j++) for (let i = 2; i < W - 2; i++) {
    if (!sandAt(i, j) || !sandAt(i + 1, j)) continue;
    const d = distWater(i, j);
    if (d === 4 && i % 9 === 0 && hsh(i, j) < 0.8) { props.push({ i, j, kind: 'dxumb', o: (i >> 3) % 2 }); out.shade++; if (sandAt(i + 1, j) && !props.some((p) => p.i === i + 1 && p.j === j)) props.push({ i: i + 1, j, kind: 'sunbed', o: 0 }); }
    if (d === 6 && i % 60 === 17) { props.push({ i, j, kind: 'dxlife', o: 0 }); out.lifeguard.push([i, j]); }
  }
  return out;
}
/** 묶인 요트 · 쾌속정: 부두(물 위 보도) 곁의 물 칸 */
function yachts(Z, props, n0 = 0.5) {
  const { W, H } = Z;
  let n = 0;
  for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) {
    if (!water(Z, i, j) || wet4(Z, i, j) < 3) continue;
    const pier = [[1, 0], [-1, 0], [0, 1], [0, -1]].find(([a, b]) => Z.tileAt(i + a, j + b) === 'w');
    if (!pier || hsh(i * 5, j * 3) > n0 || props.some((p) => p.kind === 'pboat' && Math.abs(p.i - i) + Math.abs(p.j - j) < 6)) continue;
    const v = hsh(i, j * 7) < 0.7 ? 2 + (i + j) % 2 : 5; // 요트(2 · 3) · 쾌속정(5)
    props.push({ i, j, kind: 'pboat', o: (pier[0] !== 0 ? 1 : 0) + 2 * v }); n++;
  }
  return n;
}
/** 승강장 하나: 과녁 가까이 물가 보도 — 승강장 표지 · 물 쪽 방향 */
function dock(Z, props, ci, cj, id) {
  const at = nearest(Z, ci, cj, (i, j) => quay(Z, i, j, props), 60);
  if (!at) throw new Error(`승강장 자리가 없다: ${id}`);
  const [a, b] = [[1, 0], [-1, 0], [0, 1], [0, -1]].find(([x, y]) => water(Z, at.i + x, at.j + y));
  props.push({ i: at.i, j: at.j, kind: 'dxdock', o: a !== 0 ? 1 : 0 });
  const st = nearest(Z, at.i - a, at.j - b, (i, j) => freeAt(Z, i, j, props) && !water(Z, i, j), 6) ?? at; // 사람이 서서 기다리는 칸 (물 반대쪽)
  return { id, i: at.i, j: at.j, wi: at.i + a, wj: at.j + b, si: st.i, sj: st.j };
}
/** 바다 한가운데 떠 있는 보도 덩어리(물놀이 부표 테두리 같은 것)는 물로 — 땅에 닿지 않는 걸을 칸 무리 */
function openSea(Z) {
  const { W, H } = Z, seen = new Uint8Array(W * H);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    if (seen[j * W + i] || Z.tileAt(i, j) !== 'w') continue;
    const comp = [[i, j]], q = [[i, j]]; seen[j * W + i] = 1; let land = false;
    while (q.length) { const [a, b] = q.pop(); for (const [x, y] of [[a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]]) { const c = Z.tileAt(x, y); if (c === ' ' || c === '~') continue; if (c !== 'w') { land = true; continue; } if (seen[y * W + x]) continue; seen[y * W + x] = 1; comp.push([x, y]); q.push([x, y]); } }
    if (!land && comp.length < 3000) for (const [x, y] of comp) Z.setT(x, y, '~');
  }
}
/** 해변 승강장: 물가에서 바다로 4칸 나무 잔교를 내고 그 끝에 표지 */
function jetty(Z, props, d) {
  const di = d.wi - d.i, dj = d.wj - d.j;
  let i = d.i, j = d.j;
  for (let k = 0; k < 4; k++) { i += di; j += dj; Z.setT(i, j, 'w'); Z.setT(i + dj, j + di, 'w'); }
  const pr = props.find((p) => p.kind === 'dxdock' && p.i === d.i && p.j === d.j);
  if (pr) { pr.i = i; pr.j = j; }
  return { ...d, i, j, wi: i + di, wj: j + dj, si: i - di, sj: j - dj };
}
/** 팜 잎: 모래밭 안쪽 끝(빌라 뜰과 맞닿은 모래)에 대추야자 — 알 탄탈이 그림자를 늘리는 숲 */
function frondPalms(Z, props) {
  const { W, H } = Z; let n = 0;
  for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) {
    if (!Z.sand.has(j * W + i) || (i * 5 + j * 3) % 5) continue;
    if (![[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => Z.tileAt(i + a, j + b) === '.' && !Z.sand.has((j + b) * W + i + a))) continue;
    if (!freeAt(Z, i, j, props) || props.some((p) => Math.abs(p.i - i) + Math.abs(p.j - j) < 3)) continue;
    props.push({ i, j, kind: 'tree' }); n++;
  }
  return n;
}
/** 우주새 (2×2 · 문은 아래 칸) */
function ujusae(Z, ti, tj) {
  let best = null, bd = 1e9;
  for (let j = 3; j < Z.H - 4; j++) for (let i = 3; i < Z.W - 4; i++) {
    let ok = true;
    for (let dj = 0; dj < 2 && ok; dj++) for (let di = -1; di < 3 && ok; di++) if (Z.tileAt(i + di, j + dj) !== '.' || !freeAt(Z, i + di, j + dj, [])) ok = false; // 3×2로 넓힐 칸까지 비어 있게
    if (!ok || !['w', 's'].includes(Z.tileAt(i + 1, j + 2))) continue;
    const d = Math.hypot(i - ti, j - tj);
    if (d < bd) { bd = d; best = { i0: i, j0: j }; }
  }
  if (!best) throw new Error('우주새 자리가 없다');
  Z.list.push({ i0: best.i0, j0: best.j0, w: 2, d: 2, h: 58, cat: 'ujusae', color: '#4a3527', sign: 'left' });
  for (let j = best.j0; j < best.j0 + 2; j++) for (let i = best.i0; i < best.i0 + 2; i++) Z.setT(i, j, 'b');
  return { i: best.i0 + 1, j: best.j0 + 2 };
}
/** 슈퍼카 주차요원 자리: 큰 호텔 · 몰 앞 보도 (차 둘 · 받침대) */
function valet(Z, props) {
  const cands = Z.list.filter((b) => b.pois?.some((p) => p.t === 'hotel' || p.t === 'mall') && b.w * b.d >= 40);
  for (const b of cands.sort((x, y) => y.w * y.d - x.w * x.d)) {
    const j = b.j0 + b.d, i = b.i0 + Math.floor(b.w / 2);
    const ok = (a, c) => freeAt(Z, a, c, props) && Z.tileAt(a, c) !== '~';
    if (!ok(i, j) || !ok(i + 2, j + 1) || !ok(i - 2, j + 1)) continue;
    props.push({ i, j, kind: 'dxvalet', o: 0 }, { i: i + 2, j: j + 1, kind: 'dxcar', o: Math.floor(hsh(i, j) * 4) }, { i: i - 2, j: j + 1, kind: 'dxcar', o: 1 + Math.floor(hsh(j, i) * 3) });
    return { i, j: j + 1, b: [b.i0, b.j0] };
  }
  return null;
}

const out = {};
// ── dubai-jbr (해변) · dubai-marina (물길) : 같은 지도에서 위아래로
for (const spec of [
  { id: 'dubai-marina', full: MFULL, I0: 300, J0: 650, W: 320, H: 195, salt: 0 },
  { id: 'dubai-jbr', full: MFULL, I0: 300, J0: 450, W: 320, H: 200, salt: 11 },
  { id: 'dubai-palm', full: PFULL, I0: 300, J0: 560, W: 330, H: 280, salt: 23 },
]) {
  const Z = cut(spec.full, spec.I0, spec.J0, spec.W, spec.H);
  if (spec.id === 'dubai-jbr') openSea(Z);
  dress(Z, spec.salt, spec.id === 'dubai-palm');
  const props = Z.props;
  const info = { docks: [] };
  let door;
  if (spec.id === 'dubai-marina') {
    door = ujusae(Z, 175, 120); // 마리나 몰 서쪽 산책로 뒤
    info.docks.push(dock(Z, props, 245, 102, 'mall')); // 마리나 몰 선착장 (물길 남쪽 기슭)
    info.docks.push(dock(Z, props, 70, 92, 'walk')); // 요트 부두 끝 (마리나 산책로)
    yachts(Z, props, 0.3);
  } else if (spec.id === 'dubai-jbr') {
    info.docks.push(jetty(Z, props, dock(Z, props, 150, 70, 'beach'))); // 해변 잔교 (바다 쪽으로 4칸)
    info.beach = beach(Z, props);
  } else {
    info.docks.push(dock(Z, props, 250, 95, 'palm')); // 줄기 마리나 (반달 부두)
    yachts(Z, props, 0.22);
    info.beach = beach(Z, props);
    info.frond = frondPalms(Z, props);
  }
  info.trees = palms(Z, props, spec.id === 'dubai-palm' ? 6 : 8);
  info.valet = valet(Z, props);
  if (!door) { const d0 = info.docks[0]; door = { i: d0.si, j: d0.sj }; }
  // 해변 모래 줄 (변환기의 sand를 잘라 다시 줄로)
  const sand = [];
  for (let j = 0; j < Z.H; j++) for (let i = 0; i < Z.W; i++) { if (!Z.sand.has(j * Z.W + i)) continue; let e = i; while (e + 1 < Z.W && Z.sand.has(j * Z.W + e + 1)) e++; sand.push([j, i, e]); i = e; }
  const M = 6;
  const edges = spec.id === 'dubai-marina' ? { w: null, e: null, n: 'dubai-jbr', s: null, c: door.j, i0: M, i1: Z.W - M, j0: 0, j1: Z.H - M }
    : spec.id === 'dubai-jbr' ? { w: null, e: null, n: null, s: 'dubai-marina', c: 100, i0: M, i1: Z.W - M, j0: M, j1: Z.H }
    : { w: null, e: null, n: null, s: null, c: door.j, i0: M, i1: Z.W - M, j0: M, j1: Z.H - M };
  const origin = spec.id === 'dubai-palm' ? { i: 540, j: -1380 } : { i: spec.I0 - 300, j: spec.J0 - 650 }; // 팜은 다른 지도 — 마리나에서 4km 남짓 (택시 요금 셈)
  const json = {
    v: 2, id: spec.id, W: Z.W, H: Z.H, tileMeters: spec.full.tileMeters, codes: spec.full.codes, types: spec.full.types, tiles: Z.T.map((r) => r.join('')).join(''),
    buildings: Z.list, props, lanes: Z.lanes, door, spawn: door, shop: spec.id === 'dubai-marina', city: 'dubai',
    edges, origin, sand, dubai: info, attribution: spec.full.attribution,
  };
  out[spec.id] = json;
  writeFileSync(`${outDir}/${spec.id}.json`, JSON.stringify(json));
  console.log(`${spec.id} ${Z.W}×${Z.H}; buildings ${Z.list.length} (named ${Z.list.filter((b) => b.pois?.length).length}); props ${props.length} (palms ${info.trees}, boats ${props.filter((p) => p.kind === 'pboat').length}); docks ${JSON.stringify(info.docks)}; door ${JSON.stringify(door)}; valet ${JSON.stringify(info.valet)}; sand rows ${sand.length}`);
}
