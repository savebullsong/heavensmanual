// 311차: 사용자가 올린 바바오요(에콰도르 로스리오스) 지도 한 장으로 한 구역을 만든다.
//   node tools/osm-convert/convert.mjs Babahoyo.osm full.json --id baba-centro --align "Avenida General Barona" --keep-right
//   node tools/baba-gen/fromosm.mjs full.json apps/web/public/zones
// - 구도심: 강변 산책로(말레콘) · 5월 24일 공원과 대성당 · 헤네랄 바로나 거리(상가) · 큰길(6월 5일 길)
// - 쿼터뷰에서는 남서 · 남동 면만 보인다 — 대성당 정면과 강이 앞에 오도록 지도를 통째로 180° 돌린다 (거울상이 아니라 회전이라 길 모양 · 통행 방향은 그대로)
// - 가게 이름은 모두 지어낸 것 (esnames.mjs) · 관공서 · 학교는 이름 없는 건물 · 종교시설은 지도에 있는 성당뿐
import { readFileSync, writeFileSync } from 'node:fs';
import { makeNamer } from './esnames.mjs';
const [inFile, outDir] = process.argv.slice(2);
const F = JSON.parse(readFileSync(inFile, 'utf8')), FW = F.W;
const I0 = 150, J0 = 195, W = 250, H = 163;
const hsh = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const T = Array.from({ length: H }, (_, j) => Array.from({ length: W }, (_, i) => F.tiles[(J0 + H - 1 - j) * FW + (I0 + W - 1 - i)]));
const at = (i, j) => (i < 0 || j < 0 || i >= W || j >= H ? ' ' : T[j][i]);
const set = (i, j, c) => { if (i >= 0 && j >= 0 && i < W && j < H) T[j][i] = c; };
let list = [];
for (const b0 of F.buildings) {
  if (b0.cat === 'ujusae') continue;
  const b = { i0: I0 + W - b0.i0 - b0.w, j0: J0 + H - b0.j0 - b0.d, w: b0.w, d: b0.d, h: b0.h, cat: b0.cat, pois: b0.pois };
  const inside = b.i0 >= 0 && b.j0 >= 0 && b.i0 + b.w <= W && b.j0 + b.d <= H;
  if (!inside) { for (let j = b.j0; j < b.j0 + b.d; j++) for (let i = b.i0; i < b.i0 + b.w; i++) if (at(i, j) === 'b') set(i, j, '.'); continue; }
  list.push(b);
}
// 대성당: 지도의 네 조각(10×10으로 쪼갠 것)을 한 채로 — 정면이 공원 쪽(j 끝)을 본다
const cath = list.filter((b) => b.cat === 'worship' && b.i0 >= 120 && b.i0 <= 160 && b.j0 >= 40 && b.j0 <= 75);
const bx = { i0: Math.min(...cath.map((b) => b.i0)), j0: Math.min(...cath.map((b) => b.j0)), i1: Math.max(...cath.map((b) => b.i0 + b.w)), j1: Math.max(...cath.map((b) => b.j0 + b.d)) };
list = list.filter((b) => !cath.includes(b));
const CATH = { i0: bx.i0, j0: bx.j0, w: bx.i1 - bx.i0, d: bx.j1 - bx.j0, h: 150, cat: 'worship', color: '#c9d2bc', sign: 'left', lmk: 'bbcathedral', pois: [{ t: 'place_of_worship', n: 'Catedral de la Ribera', nko: '강변 대성당', nth: 'มหาวิหารริมแม่น้ำ', nen: 'Riverside Cathedral' }] };
list.push(CATH);
const occ = new Map(); const mark = (b, k) => { for (let j = b.j0; j < b.j0 + b.d; j++) for (let i = b.i0; i < b.i0 + b.w; i++) occ.set(j * W + i, k); };
list.forEach((b, k) => mark(b, k));
const walk = (i, j) => ['w', 's', 'c', '.', 'p'].includes(at(i, j)) && !occ.has(j * W + i);
const streetNear = (b, face) => { // 그 면 앞 네 칸 안에 길이 있나 (가까울수록 작다)
  const L = face === 'left', c = L ? b.i0 + Math.floor(b.w / 2) : b.j0 + Math.floor(b.d / 2);
  for (let k = 0; k < 5; k++) { const i = L ? c : b.i0 + b.w + k, j = L ? b.j0 + b.d + k : c; if (occ.has(j * W + i)) return 9; if (['w', 's', 'c', 'r'].includes(at(i, j))) return k; if (!walk(i, j)) return 9; }
  return 9;
};
const nameOf = makeNamer(2);
const PAINT = ['#f2dcb4', '#f0cfa8', '#e9e4d4', '#c4dbe0', '#cfdfc2', '#f0e2a4', '#dcc0a4', '#e8cac4', '#cdd8e6', '#f4ecd8', '#e2b99a', '#b9d3c6'];
const plaza = [138, 76];
const TYPES_IN = [ // [업종, 몫] — 상가 거리
  ['clothes', 13], ['shoes', 7], ['books', 5], ['toys', 4], ['mobile_phone', 7], ['electronics', 6], ['pharmacy', 6], ['bakery', 5], ['optician', 3], ['jewelry', 2], ['beauty', 4], ['hairdresser', 5], ['convenience', 7], ['restaurant', 9], ['fast_food', 6], ['cafe', 5], ['shop', 8], ['hardware', 4], ['pet', 3], ['laundry', 3], ['dentist', 2], ['bank', 1], ['bar', 2]];
const RIVER_IN = [['restaurant', 14], ['cafe', 9], ['bar', 6], ['fast_food', 5], ['convenience', 4], ['bakery', 2]];
const pickT = (tab, r) => { const s = tab.reduce((a, [, n]) => a + n, 0); let x = r * s; for (const [t, n] of tab) if ((x -= n) <= 0) return t; return tab[0][0]; };
const spot = { uju: null, maf: null, grd: null, fun: null };
const cand = list.filter((b) => b.cat !== 'worship').map((b) => ({ b, l: streetNear(b, 'left'), r: streetNear(b, 'right'), c: [b.i0 + b.w / 2, b.j0 + b.d / 2] }));
const near = (x, y, ok) => cand.filter((q) => !q.b.use && ok(q)).sort((a, b) => Math.hypot(a.c[0] - x, a.c[1] - y) - Math.hypot(b.c[0] - x, b.c[1] - y))[0]?.b;
// 우주새: 강변 길 안쪽 4층 건물의 1층 (독립 건물이 아니다) · 경호 사무실 · 검은 장부회: 뒷골목의 작은 건물 · 장례식장: 큰길 건너 모퉁이의 큰 건물
spot.uju = near(118, 104, (q) => q.l <= 2 && q.b.w >= 4 && q.b.w <= 7 && q.b.d >= 4 && q.b.d <= 7); spot.uju.use = 'uju';
spot.fun = near(60, 24, (q) => q.l <= 2 && q.b.w >= 8 && q.b.d >= 8); spot.fun.use = 'fun';
spot.maf = near(196, 62, (q) => q.l <= 3 && q.b.w >= 3 && q.b.w <= 6 && q.b.d >= 3 && q.b.d <= 6); spot.maf.use = 'maf';
spot.grd = near(172, 98, (q) => q.l <= 3 && q.b.w >= 4 && q.b.w <= 7 && q.b.d >= 3 && q.b.d <= 7); spot.grd.use = 'grd';
for (const { b, l, r } of cand) {
  const k = hsh(b.i0 * 7 + 3, b.j0 * 13 + 5), k2 = hsh(b.j0 * 5 + 1, b.i0 * 11 + 7), k3 = hsh(b.i0 + b.w * 31, b.j0 + b.d * 17);
  b.color = PAINT[Math.floor(k * 97) % PAINT.length];
  const big = b.w * b.d >= 80, fl = b.cat === 'hotel' ? 5 + Math.floor(k2 * 3) : big ? 2 + Math.floor(k2 * 3) : 1 + Math.floor(Math.sqrt(k2) * 3.4);
  b.h = 16 + 15 * Math.max(1, fl);
  const face = l < 9 && l <= r + 1 ? 'left' : r < 9 ? 'right' : l < 9 ? 'left' : null;
  delete b.sign; const old = b.cat; b.cat = 'generic'; b.pois = undefined;
  if (b.use) continue;
  if (!face) continue;
  const d0 = Math.hypot(b.i0 + b.w / 2 - plaza[0], (b.j0 + b.d / 2 - plaza[1]) * 1.2), river = b.j0 + b.d >= 104 && b.j0 < 126;
  const p = b.w * b.d < 9 || b.j0 > 122 || (b.i0 < 72 && b.j0 > 112) ? 0 : river ? 0.72 : d0 < 60 ? 0.78 : d0 < 95 ? 0.56 : 0.32; // 강 건너(걸어 닿지 않는 곳)엔 가게를 두지 않는다
  if (old === 'hotel' && b.w * b.d >= 12) { b.cat = 'hotel'; b.sign = face; b.pois = [{ t: k3 < 0.35 && !big ? 'hostel' : 'hotel' }]; b.pois[0].n = nameOf(b.pois[0].t); continue; }
  if (k3 > p) continue;
  let t = pickT(river ? RIVER_IN : TYPES_IN, hsh(b.i0 * 3 + 11, b.j0 * 19 + 2));
  if (big && ['clothes', 'shop', 'convenience', 'electronics'].includes(t) && k < 0.3) t = 'supermarket';
  b.cat = ['restaurant', 'fast_food', 'cafe', 'bar', 'bakery'].includes(t) ? 'restaurant' : t === 'bank' ? 'bank' : t === 'convenience' || t === 'supermarket' ? 'convenience' : 'shop';
  b.sign = face; b.pois = [{ t, n: nameOf(t) }];
}
// 병원 하나 · 의원 하나 · 숙소 등급 (강가 큰 호텔 고급 · 나머지 중급 · 오스탈은 저렴)
{ const big = (x, y, w, t, nm, col) => { const b = near(x, y, (q) => q.l <= 3 && q.b.w >= w && q.b.d >= 5 && !q.b.pois); if (!b) return; b.use = t; b.cat = 'hospital'; b.sign = 'left'; b.color = col; b.pois = [{ t, n: nm }]; };
  big(34, 54, 8, 'hospital', nameOf('clinic'), '#eef2f0'); big(196, 55, 5, 'clinic', nameOf('clinic'), '#e6eef2'); }
{ const hs = list.filter((b) => b.pois?.[0]?.t === 'hotel').sort((a, b) => b.j0 - a.j0 || b.w * b.d - a.w * a.d); hs.forEach((b, k) => { b.lodge = k === 0 ? 0 : 1; if (k === 0) b.h = 16 + 15 * 8; }); list.filter((b) => b.pois?.[0]?.t === 'hostel').forEach((b) => { b.lodge = 2; }); }
const uj = spot.uju; Object.assign(uj, { cat: 'ujusae', sign: 'left', color: '#e9e4d4', h: 16 + 15 * 4, inb: 1 });
const door = { i: uj.i0 + Math.floor(uj.w / 2), j: uj.j0 + uj.d };
Object.assign(spot.maf, { h: 16 + 15 * 3, cat: 'generic', color: '#b9b2a4' });
Object.assign(spot.grd, { h: 16 + 15 * 3, cat: 'office', sign: 'left', color: '#cdd8e6', pois: [{ t: 'pguard', n: 'TEMENARK', nko: '테메나크', nth: 'เทเมนาร์ก', nen: 'Temenark' }] });
Object.assign(spot.fun, { h: 16 + 15 * 3, cat: 'generic', color: '#efeade', inst: 'ecFuneral', sign: 'left' });
// ── 소품
const props = [], used = new Set();
const put = (i, j, kind, o = 0, gap = 0) => { for (let b = -gap; b <= gap; b++) for (let a = -gap; a <= gap; a++) if (used.has((j + b) * W + i + a)) return false; props.push({ i, j, kind, o }); used.add(j * W + i); return true; };
const wet = (i, j) => at(i, j) === '~';
for (let b = -2; b <= 3; b++) for (let a = -2; a <= 2; a++) used.add((door.j + b) * W + door.i + a);
// 말레콘: 물가 난간 · 청록 가로등(돌 받침) · 벤치 · 붉은 기와 정자 · 야자
const quay = [];
for (let i = 2; i < W - 2; i++) for (let j = 100; j < H - 2; j++) if (walk(i, j) && wet(i, j + 1) && wet(i, j + 2) && !wet(i, j)) { quay.push([i, j]); break; }
const mal = quay.filter(([i]) => i >= 74 && i <= 246);
mal.forEach(([i, j], k) => { if (i % 9 === 4) put(i, j, 'eclamp', 0); else put(i, j, 'prail', 0); });
const pav = []; for (const ti of [96, 122, 152, 182, 214]) { const q = mal.find(([i]) => i === ti); if (!q) continue; for (let dj = 3; dj <= 9; dj++) { const j = q[1] - dj; let ok = true; for (let b = -1; b <= 1; b++) for (let a = -2; a <= 2; a++) if (!walk(ti + a, j + b) || used.has((j + b) * W + ti + a)) ok = false; if (ok) { put(ti, j, 'ecpav', pav.length % 2); for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) used.add((j + b) * W + ti + a); pav.push([ti, j]); break; } } }
for (let k = 0; k < mal.length; k += 13) { const [i, j] = mal[k]; if (walk(i, j - 2)) put(i, j - 2, 'ecbench', 0, 1); }
for (let j = 100; j < H - 2; j++) for (let i = 2; i < W - 2; i++) if (at(i, j) === 'p' && walk(i, j) && hsh(i * 3, j * 7) < 0.05) put(i, j, hsh(i, j) < 0.6 ? 'ecpalm' : 'tree', 0, 3);
const dist0 = (i, j, r) => { for (let q = 1; q <= r; q++) for (let a = -q; a <= q; a++) for (const [x, y] of [[i + a, j - q], [i + a, j + q], [i - q, j + a], [i + q, j + a]]) if (at(x, y) !== '~' && at(x, y) !== ' ') return q; return 99; };
// 강: 산책로에 묶인 배(카누 · 통통배) · 물 위의 집 · 떠다니는 부레옥잠 무더기
const boats = [];
mal.forEach(([i, j], k) => { if (k % 9 === 5 && wet(i, j + 1) && wet(i, j + 2) && !boats.some(([a]) => Math.abs(a - i) < 5) && put(i, j + 2, 'ecboat', boats.length % 5)) boats.push([i, j]); });
for (const [i, j] of [...mal].filter((_, k) => k % 31 === 17)) for (const dj of [9, 10, 8, 11]) if (dist0(i, j + dj, 2) > 2) { put(i, j + dj, 'ecboat', 5 + (i % 3)); break; } // 강 가운데를 떠가는 배
const dist = (i, j, r) => { for (let q = 1; q <= r; q++) for (let a = -q; a <= q; a++) for (const [x, y] of [[i + a, j - q], [i + a, j + q], [i - q, j + a], [i + q, j + a]]) if (at(x, y) !== '~' && at(x, y) !== ' ') return q; return 99; };
const homes = [];
const home = (i, j) => { if (!wet(i, j) || dist(i, j, 2) <= 2 || homes.some(([a, b]) => Math.hypot(a - i, b - j) < 9) || props.some((p) => p.kind === 'ecboat' && Math.hypot(p.i - i, p.j - j) < 5)) return; if (put(i, j, 'echouse', homes.length % 3)) homes.push([i, j]); };
for (let i = 8; i < 72; i += 1) for (let j = 96; j < 150; j++) if (dist(i, j, 4) === 3 && i % 11 < 2) home(i, j); // 강 양쪽 기슭
for (const [i, j] of mal.filter(([i]) => i % 23 === 8 || i % 23 === 17)) home(i, j + 6 + (i % 3)); // 산책로 앞 물 위의 집들
for (let j = 100; j < H - 1; j++) for (let i = 1; i < W - 1; i++) if (wet(i, j) && dist(i, j, 3) >= 2 && hsh(i * 5 + 1, j * 9 + 4) < 0.006) put(i, j, 'eclily', Math.floor(hsh(j, i) * 3), 2);
// 5월 24일 공원: 대성당 앞 분수 못 둘 · 야자 두 줄 · 벤치 · 붉은 지붕 회랑 · 검은 돌 명판
const PZ = { i0: 130, i1: 148, j0: 67, j1: 87 };
const pond = []; for (let j = PZ.j0; j <= PZ.j1 + 2; j++) for (let i = PZ.i0; i <= PZ.i1; i++) if (wet(i, j)) pond.push([i, j]);
for (const half of [pond.filter(([i]) => i < 139), pond.filter(([i]) => i >= 139)]) if (half.length) { const ci = Math.round(half.reduce((s, p) => s + p[0], 0) / half.length), cj = Math.round(half.reduce((s, p) => s + p[1], 0) / half.length); const q = half.sort((a, b) => Math.hypot(a[0] - ci, a[1] - cj) - Math.hypot(b[0] - ci, b[1] - cj))[0]; put(q[0], q[1], 'ecjet', 0); }
for (let j = PZ.j0 + 1; j <= PZ.j1; j += 4) for (const i of [134, 143]) { for (const d of [0, 1, -1, 2]) if (walk(i + d, j) && put(i + d, j, 'ecpalm', 0, 1)) break; }
for (const [i, j] of [[136, 72], [141, 72], [136, 80], [141, 80], [132, 76], [146, 76]]) if (walk(i, j)) put(i, j, 'ecbench', 1, 0);
for (const i of [132, 146]) for (const j of [71, 81]) if (walk(i, j)) put(i, j, 'ecperg', 0, 1);
{ const q = [139, PZ.j1 + 1]; for (let d = 0; d < 6; d++) if (walk(q[0] + d, q[1]) && put(q[0] + d, q[1], 'ecplaque', 0, 0)) break; }
// 상가 거리(헤네랄 바로나 — 공원 앞 길)의 파라솔 노점 · 자전거 수레 · 삼륜 택시
const stalls = [];
const barona = []; for (let j = 86; j <= 94; j++) for (let i = 4; i < W - 4; i++) if (at(i, j) === 's') barona.push([i, j]);
for (let i = 6; i < W - 6; i += 1) { const col = barona.filter(([a]) => a === i).map(([, b]) => b); if (col.length < 3) continue; const jn = Math.min(...col), js = Math.max(...col); for (const [j, side] of [[jn, 0], [js, 1]]) { if (hsh(i * 7, j * 3 + side) > 0.17) continue; if (cand.some(({ b }) => b.sign === 'left' && i >= b.i0 && i < b.i0 + b.w && Math.abs(b.j0 + b.d - j) <= 1 && Math.abs(i - (b.i0 + Math.floor(b.w / 2))) <= 1)) continue; const kind = hsh(i, j) < 0.72 ? 'ecumb' : 'ectrici'; if (put(i, j, kind, Math.floor(hsh(j, i) * 4), 2)) { if (kind === 'ecumb') stalls.push([i, j, side]); } } }
// ── 사람 자리
const firstWalk = (i, j, r = 12) => { for (let q = 0; q <= r; q++) for (let a = -q; a <= q; a++) for (const [x, y] of [[i + a, j - q], [i + a, j + q], [i - q, j + a], [i + q, j + a]]) if (walk(x, y) && !used.has(y * W + x) && at(x, y) !== '.') return [x, y]; return null; };
const fishers = []; for (const ti of [100, 113, 131, 147, 171, 193]) { const q = mal.reduce((a, b) => (Math.abs(b[0] - ti) < Math.abs(a[0] - ti) ? b : a)); const p = firstWalk(q[0], q[1] - 1, 4); if (p) fishers.push(p); }
const bus = []; for (const ti of [62, 118, 176]) { for (let j = 34; j < 50; j++) if (at(ti, j) === 'w' && walk(ti, j) && at(ti, j - 1) === 'r') { bus.push([ti, j]); break; } }
const soup = stalls.filter((_, k) => k % 3 === 0).slice(0, 4), fish = stalls.filter((_, k) => k % 3 === 1).slice(0, 4);
const ferry = [[78, 124], [142, 121], [238, 126]].map(([i, j]) => firstWalk(i, j, 3)).filter(Boolean); // 낡은 계단 · 우주새 앞 · 야자수
bus.push(firstWalk(204, 88, 3)); // 시장 끝
const carp = boats.filter((_, k) => k % 5 === 3).slice(0, 2).map(([i, j]) => firstWalk(i, j - 2, 3)).filter(Boolean);
const info = { fishers, bus, soup, fish, ferry, carp, plaza: PZ, funeral: [spot.fun.i0, spot.fun.j0, spot.fun.w, spot.fun.d], mafia: [spot.maf.i0, spot.maf.j0, spot.maf.w, spot.maf.d], boats, homes };
// ── 차선 (180° 돌리면 진행 방향도 뒤집힌다)
const lanes = [];
for (const l0 of F.lanes) { const j = J0 + H - 1 - l0.j; if (j < 0 || j >= H) continue; const a = Math.max(0, I0 + W - 1 - l0.i1), b = Math.min(W - 1, I0 + W - 1 - l0.i0); if (b - a < 12) continue; lanes.push({ j, i0: a, i1: b, dir: -l0.dir }); }
for (const b of list) { delete b.use; if (!b.pois) delete b.pois; for (let j = b.j0; j < b.j0 + b.d; j++) for (let i = b.i0; i < b.i0 + b.w; i++) set(i, j, 'b'); }
const M = 5;
const json = { v: 2, id: 'baba-centro', W, H, tileMeters: F.tileMeters, codes: F.codes, types: F.types, tiles: T.map((r) => r.join('')).join(''), buildings: list, props, lanes, door, spawn: door, shop: true, city: 'baba', edges: { w: null, e: null, n: null, s: null, c: door.j, i0: M, i1: W - M, j0: M, j1: H - 1 }, origin: { i: 0, j: 0 }, baba: info, attribution: F.attribution };
for (const b of json.buildings) if (b.pois?.[0]?.t === 'bank') b.pois = [{ t: 'bank', n: 'Banco La Correntada', nko: '반코 라 코렌타다', nth: 'บังโก ลา กอร์เรนตาดา', nen: 'Banco La Correntada' }]; // 은행 안의 이름과 같게
writeFileSync(`${outDir}/baba-centro.json`, JSON.stringify(json));
const cnt = {}; for (const p of props) cnt[p.kind] = (cnt[p.kind] ?? 0) + 1; const tc = {}; for (const b of list) for (const p of b.pois ?? []) tc[p.t] = (tc[p.t] ?? 0) + 1;
console.log(`${W}×${H} buildings ${list.length} named ${list.filter((b) => b.pois).length}`, JSON.stringify(tc), JSON.stringify(cnt), '\nlanes', JSON.stringify(lanes), '\ndoor', door, 'cath', CATH.i0, CATH.j0, CATH.w, CATH.d, '\nspots', JSON.stringify(Object.fromEntries(Object.entries(spot).map(([k, b]) => [k, [b.i0, b.j0, b.w, b.d]]))), '\n', JSON.stringify(info));
