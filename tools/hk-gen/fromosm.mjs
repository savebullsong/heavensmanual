// 113차: 사용자가 올린 홍콩 코즈웨이베이 지도(.osm)로 홍콩 구역을 하나 만든다 (작은 도시 — 한 구역만).
//   node tools/osm-convert/convert.mjs hongkong.osm /tmp/hk-full.json --id hk-causeway --align "Hennessy Road" --lines --named "Jardine's Crescent" --named "Canal Road East"
//   node tools/hk-gen/fromosm.mjs /tmp/hk-full.json apps/web/public/zones/hk-causeway.json
// - 돌린 지도의 빈 모서리(void)를 빼고 네모 하나만 오려 낸다 (캐널 로드 바로 동쪽 ~ 빅토리아 공원 앞, 록하트 로드 ~ 자딘스 크레센트)
// - 압축 맵: 실제 캐널 로드 고가(鵝頸橋)는 오린 네모 바로 서쪽 — 서쪽 끝에 고가 밑 길(차도 · 고가 밑 보행 광장 · 차도 · 보도)을 새로 낸다
// - 홍콩에는 우주새가 없다: 변환기가 놓은 우주새 자리는 보통 가게로, 처음 서는 자리(door)는 헤네시 로드 백화점 사거리 보도
// - 걷는 범위(edges)는 둘레 6칸 안쪽 — 바깥은 보이기만 한다. 이웃 구역 없음 (양 끝 택시 승강장 → 공항)
// - 체인 · 상표 이름은 업종으로 (변환기의 상표 목록에 없는 홍콩 체인), 은행은 이 세상에 없는 은행 이름
// - hk: 전차 선로(그릴 선 전부) · 전차가 달리는 두 길(동행 · 서행) · 고가 기둥 줄 · 고가 밑 타소인(打小人) 자리 · 자딘스 크레센트 노점 칸
import { readFileSync, writeFileSync } from 'node:fs';

const [inFile, outFile] = process.argv.slice(2);
const full = JSON.parse(readFileSync(inFile, 'utf8'));
const { W: FW } = full;
const isVoid = (i, j) => full.tiles[j * FW + i] === ' ';
const I0 = 20, J0 = 42, W = 180, H = 84;
for (let j = J0; j < J0 + H; j++) for (let i = I0; i < I0 + W; i++) if (isVoid(i, j)) throw new Error(`void at ${i},${j}`);
const tileArr = [];
for (let j = 0; j < H; j++) tileArr.push(...full.tiles.slice((j + J0) * FW + I0, (j + J0) * FW + I0 + W));
const tileAt = (i, j) => (i < 0 || j < 0 || i >= W || j >= H ? ' ' : tileArr[j * W + i]);
const setT = (i, j, c) => { if (i >= 0 && j >= 0 && i < W && j < H) tileArr[j * W + i] = c; };
const inside = (b) => b.i0 >= I0 && b.j0 >= J0 && b.i0 + b.w <= I0 + W && b.j0 + b.d <= J0 + H;
for (const b of full.buildings) {
  if (inside(b)) continue;
  for (let j = b.j0; j < b.j0 + b.d; j++) for (let i = b.i0; i < b.i0 + b.w; i++) if (tileAt(i - I0, j - J0) === 'b') setT(i - I0, j - J0, '.');
}
let buildings = full.buildings.filter(inside).map((b) => ({ ...b, i0: b.i0 - I0, j0: b.j0 - J0, pois: b.pois?.map((p) => ({ ...p })) }));
let props = full.props.filter((p) => p.i >= I0 && p.j >= J0 && p.i < I0 + W && p.j < J0 + H).map((p) => ({ ...p, i: p.i - I0, j: p.j - J0 }));

// ── 이름 다듬기: 지도 글의 &amp; · 홍콩 체인 · 은행
const ent = (s) => s?.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&apos;|&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s{2,}/g, ' ').trim();
const CHAIN = /kitsun|carhartt|polo club|matin kim|mardi mercredi|franc ?franc|fitness first|cinema city|watami|^yoho$|lojel|mabelle|lukfook|六福|周大福|chow tai fook|翠華|tsui wah|誠品|eslite|喜茶|heytea|bake cheese|uncle tetsu|同仁堂|tung ren tang|jockey club|賽馬會|laforet|milksha|vita green|hana-musubi|華御結|boon tong kee|文東記|張亮|zhangliang|鬼金棒|mr steak|eight quarters|brand off|okashi land|natures village|century optical|tony wong|8five2|subdued|twiggy|w\.management/i;
const BANKS = [
  { n: '維港銀行 Harbourview Bank', nen: 'Harbourview Bank', nko: '하버뷰 은행', nth: 'ธนาคารฮาร์เบอร์วิว' },
  { n: '紫荊銀行 Bauhinia Bank', nen: 'Bauhinia Bank', nko: '바우히니아 은행', nth: 'ธนาคารโบฮิเนีย' },
  { n: '雲峰銀行 Cloudpeak Bank', nen: 'Cloudpeak Bank', nko: '클라우드피크 은행', nth: 'ธนาคารคลาวด์พีก' },
  { n: '金鯉銀行 Golden Carp Bank', nen: 'Golden Carp Bank', nko: '골든 카프 은행', nth: 'ธนาคารปลาคาร์ปทอง' },
];
let bankN = 0;
for (const b of buildings) for (const p of b.pois ?? []) {
  if (p.n) p.n = ent(p.n);
  if (p.nen) p.nen = ent(p.nen);
  if (p.n && (CHAIN.test(p.n) || CHAIN.test(p.nen ?? ''))) { delete p.n; delete p.nen; delete p.nth; delete p.nko; p.b = 1; }
  if (p.t === 'bank' && (p.b || !p.n)) { delete p.b; Object.assign(p, BANKS[bankN++ % BANKS.length]); }
  // 업종이 '그냥 가게'(shop)로만 적힌 곳은 이름으로 — 찻집 간판 아래에서 공구를 팔지 않게
  if (p.n && /cigar/i.test(p.n)) p.t = 'tobacco'; // 지도에 '컴퓨터 가게'로 잘못 적힌 시가 가게
  if (p.t === 'shop' && p.n) {
    const n = `${p.n} ${p.nen ?? ''}`;
    p.t = /茶|tea|檸|lemon/i.test(n) ? 'tea' : /toy/i.test(n) ? 'toys' : /phone/i.test(n) ? 'mobile_phone' : /花膠|海味|藥|med/i.test(n) ? 'chemist' : /開倉|plaza|supreme/i.test(n) ? 'variety_store' : /cigar|煙/i.test(n) ? 'tobacco' : p.t;
  }
}
// 우주새는 홍콩에 없다 — 그 자리는 보통 가게로
for (const b of buildings) if (b.cat === 'ujusae') { b.cat = 'shop'; b.pois = [{ t: 'clothes' }]; delete b.sign; }
// 홍콩 거리 벽: 모자이크 타일 · 바랜 파스텔 · 시멘트 (유리 사무 빌딩은 그대로)
const HK_WALLS = ['#d9d3c3', '#c8d1c9', '#e2d3c6', '#ccd5d9', '#e6dcc4', '#bcc6bd', '#d8c6b4', '#c9c2b8', '#e8e2d6', '#b9c3c9', '#d4b8a8', '#c4cdb4', '#dccfb0', '#c7bfc9'];
buildings.forEach((b, k) => { if (['generic', 'condo', 'shop', 'restaurant', 'pharmacy', 'convenience', 'cafe', 'bar'].includes(b.cat)) b.color = HK_WALLS[(b.i0 * 7 + b.j0 * 13 + k) % HK_WALLS.length]; });
// 홍콩 거리 건물은 층 정보가 빠진 게 많다 (지도엔 3~5층) — 낮은 건물은 6~12층짜리 '唐樓 · 상가 주택'으로
buildings.forEach((b) => { if (b.h < 140 && b.cat !== 'ujusae') { const lv = 6 + ((b.i0 * 31 + b.j0 * 17) % 7); b.h = 16 + 15 * lv; } });

// ── 캐널 로드 고가 밑 (서쪽 끝 압축): i 2~5 캐널 로드 서행 · 6~10 고가 밑 보행 광장(기둥 i=8) · 11~14 캐널 로드 동행 · 15 보도 · 16부터 건물
const FLY = { rw0: 2, p0: 6, p1: 10, re0: 11, re1: 14, sw: 15, b0: 16 };
const flyI = 8;
const ROADROW = Array.from({ length: H }, (_, j) => { let n = 0; for (let i = 0; i <= 22; i++) if ('rcm'.includes(tileAt(i, j))) n++; return n >= 15; });
const roadRow = (j) => !!ROADROW[j];
for (let j = 0; j < H; j++) {
  const rr = roadRow(j);
  for (let i = FLY.rw0; i <= FLY.sw; i++) {
    if (rr) setT(i, j, i >= FLY.p0 && i <= FLY.p1 ? 'c' : 'r');
    else setT(i, j, (i >= FLY.p0 && i <= FLY.p1) || i === FLY.sw ? 'w' : 'r');
  }
}
buildings = buildings.flatMap((b) => {
  if (b.i0 >= FLY.b0) return [b];
  const w = b.i0 + b.w - FLY.b0;
  if (w < 3) return [];
  return [{ ...b, i0: FLY.b0, w }];
});
props = props.filter((p) => p.i > FLY.sw + 1);
const hasB = (i, j) => buildings.some((b) => i >= b.i0 && i < b.i0 + b.w && j >= b.j0 && j < b.j0 + b.d);

// ── 선 오리기 (네모 밖으로 나가는 마디는 경계에서 끊는다)
const T = ([x, y]) => [x - I0, y - J0];
const R1 = (v) => Math.round(v * 10) / 10;
function clipSeg(a, b, x0, y0, x1, y1) {
  let t0 = 0, t1 = 1; const dx = b[0] - a[0], dy = b[1] - a[1];
  for (const [p, q] of [[-dx, a[0] - x0], [dx, x1 - a[0]], [-dy, a[1] - y0], [dy, y1 - a[1]]]) {
    if (p === 0) { if (q < 0) return null; continue; }
    const r = q / p;
    if (p < 0) { if (r > t1) return null; if (r > t0) t0 = r; } else { if (r < t0) return null; if (r < t1) t1 = r; }
  }
  return [[a[0] + dx * t0, a[1] + dy * t0], [a[0] + dx * t1, a[1] + dy * t1]];
}
function clipLine(pts, pad = 3) {
  const out = []; let cur = null;
  for (let k = 1; k < pts.length; k++) {
    const c = clipSeg(pts[k - 1], pts[k], -pad, -pad, W + pad, H + pad);
    if (!c) { if (cur) { out.push(cur); cur = null; } continue; }
    const [p, q] = c;
    if (cur && Math.hypot(cur[cur.length - 1][0] - p[0], cur[cur.length - 1][1] - p[1]) < 1e-6) cur.push(q);
    else { if (cur) out.push(cur); cur = [p, q]; }
  }
  if (cur) out.push(cur);
  return out.map((l) => l.map(([x, y]) => [R1(x), R1(y)])).filter((l) => l.length > 1);
}
const lenOf = (l) => l.reduce((s, p, k) => (k ? s + Math.hypot(p[0] - l[k - 1][0], p[1] - l[k - 1][1]) : 0), 0);

// ── 전차: 그릴 선로(갈래 포함) · 달리는 두 길 (동쪽으로 · 서쪽으로 — 지도의 선 방향이 달리는 방향)
const segs = full.lines.tram.map((l) => l.map(T));
const tram = segs.flatMap((l) => clipLine(l));
function route(first) {
  const used = new Set([first]); let pts = segs[first].slice();
  for (;;) {
    const end = pts[pts.length - 1], prev = pts[pts.length - 2];
    const hx = end[0] - prev[0], hy = end[1] - prev[1], hl = Math.hypot(hx, hy) || 1;
    let best = -1, bc = -2;
    segs.forEach((s, k) => {
      if (used.has(k) || Math.hypot(s[0][0] - end[0], s[0][1] - end[1]) > 0.3) return;
      const dx = s[1][0] - s[0][0], dy = s[1][1] - s[0][1], c = (dx * hx + dy * hy) / ((Math.hypot(dx, dy) || 1) * hl);
      if (c > bc) { bc = c; best = k; }
    });
    if (best < 0) break;
    used.add(best); pts = pts.concat(segs[best].slice(1));
  }
  const pieces = clipLine(pts, 6);
  return pieces.sort((a, b) => lenOf(b) - lenOf(a))[0] ?? [];
}
const startW = segs.reduce((b, s, k) => (s[0][0] < segs[b][0][0] ? k : b), 0);
const startE = segs.reduce((b, s, k) => (s[0][0] > segs[b][0][0] ? k : b), 0);
const routes = [route(startW), route(startE)].filter((r) => r.length > 1);

// ── 차로: 전차 선로 위를 달리던 줄은 그 자리에서 끊는다 (차가 전차를 뚫고 지나가지 않게)
const segDist = (px, py, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1; const t = Math.max(0, Math.min(1, ((px - a[0]) * dx + (py - a[1]) * dy) / L)); return Math.hypot(px - a[0] - t * dx, py - a[1] - t * dy); };
const nearTram = (i, j) => tram.some((l) => l.some((p, k) => k > 0 && segDist(i + 0.5, j + 0.5, l[k - 1], p) < 1.1));
const lanes = [];
for (const l0 of full.lanes) {
  const j = l0.j - J0;
  if (j < 0 || j >= H) continue;
  const a = Math.max(0, l0.i0 - I0), b = Math.min(W - 1, l0.i1 - I0);
  let s = -1;
  for (let i = a; i <= b + 1; i++) {
    const ok = i <= b && !nearTram(i, j) && 'rcm'.includes(tileAt(i, j));
    if (ok && s < 0) s = i;
    if (!ok && s >= 0) { if (i - 1 - s >= 12) lanes.push({ j, i0: s, i1: i - 1, dir: l0.dir }); s = -1; }
  }
}

// ── 자리 찾기
const walkish = (i, j) => 'ws.'.includes(tileAt(i, j)) && !hasB(i, j);
const nearest = (ci, cj, ok, rmax = 14) => {
  for (let r = 0; r <= rmax; r++) for (let a = -r; a <= r; a++) for (const [i, j] of [[ci + a, cj - r], [ci + a, cj + r], [ci - r, cj + a], [ci + r, cj + a]]) if (ok(i, j)) return { i, j };
  return null;
};
const M = 6; // 걷는 범위 둘레
const inWalk = (i, j) => i >= M + 1 && j >= M + 2 && i < W - M - 2 && j < H - M - 2;
// 처음 서는 자리: 헤네시 로드 백화점 사거리 보도
const door = nearest(122 - I0, 92 - J0, (i, j) => tileAt(i, j) === 'w' && walkish(i, j) && inWalk(i, j)) ?? { i: W >> 1, j: H >> 1 };
// 헤네시 로드 건널목 띠 (고가 밑을 가로지르는 찻길 줄) → 그 남쪽 광장 첫 줄 곁에 타소인 자리
const bands = [];
for (let j = 0, s = -1; j <= H; j++) { const r = j < H && roadRow(j); if (r && s < 0) s = j; if (!r && s >= 0) { bands.push([s, j - 1]); s = -1; } }
const hen = bands.slice().sort((a, b) => b[1] - b[0] - (a[1] - a[0]))[0];
const henJ = hen ? Math.round((hen[0] + hen[1]) / 2) : H >> 1;
const ritual = hen ? { i: flyI + 1, j: hen[1] + 3 } : null;
const pillars = [];
for (let j = 1; j < H - 1; j += 6) if (!roadRow(j) && !roadRow(j - 1) && !roadRow(j + 1) && !(ritual && Math.abs(j - ritual.j) < 2)) pillars.push([flyI, j]);
// 자딘스 크레센트 노점: 그 길 꺾은선을 따라 4칸마다, 길 곁(골목 · 보도)에
const market = (full.lines.named["Jardine's Crescent"] ?? []).flatMap((l) => clipLine(l.map(T)));
const stalls = [];
for (const l of market) {
  let acc = 0;
  for (let k = 1; k < l.length; k++) {
    const [ax, ay] = l[k - 1], [bx, by] = l[k], L = Math.hypot(bx - ax, by - ay);
    for (let s = 0; s < L; s += 0.5) {
      acc += 0.5; if (acc < 4) continue; acc = 0;
      const x = Math.round(ax + ((bx - ax) * s) / L), y = Math.round(ay + ((by - ay) * s) / L);
      const c = nearest(x, y, (i, j) => 'ws'.includes(tileAt(i, j)) && walkish(i, j) && inWalk(i, j) && Math.abs(i - door.i) + Math.abs(j - door.j) > 4 && !stalls.some((q) => Math.abs(q.i - i) + Math.abs(q.j - j) < 3), 3);
      if (c) stalls.push(c);
    }
  }
}
const json = {
  v: 2, id: 'hk-causeway', W, H, tileMeters: full.tileMeters, codes: full.codes, types: full.types, tiles: tileArr.join(''),
  buildings, props, lanes, door, spawn: door, shop: false, city: 'hk',
  edges: { w: null, e: null, n: 'hk-harbour', c: door.j, i0: M, i1: W - M, j0: M, j1: H - M }, // 128차: 북쪽 끝 줄로 코즈웨이베이 부두(피풍당)와 이어진다
  hk: { tram, routes, flyI, fly: FLY, pillars, ritual, stalls, henJ, bands },
  attribution: full.attribution,
};
writeFileSync(outFile, JSON.stringify(json));
console.log(`hk-causeway ${W}×${H}; buildings ${buildings.length}; lanes ${lanes.length}; door ${JSON.stringify(door)}; tram ${tram.length} lines, routes ${routes.map((r) => `${r.length}pts/${Math.round(lenOf(r))}`).join(' ')}; pillars ${pillars.length}; ritual ${JSON.stringify(ritual)}; stalls ${stalls.length}; banks ${bankN}; bands ${JSON.stringify(bands)}`);
