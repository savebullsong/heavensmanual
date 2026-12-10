// 160차: 사용자가 올린 파리 샹젤리제 지도(.osm)로 파리 구역 하나를 만든다 (시험 구역 — 관리자만).
//   node tools/osm-convert/convert.mjs paris.osm /tmp/paris/full.json --id paris-champs --align "Avenue des Champs-Élysées" --keep-right --lines
//   node tools/paris-gen/fromosm.mjs /tmp/paris/full.json apps/web/public/zones/paris-champs.json
// - 돌린 지도(25.7°)의 빈 모서리를 피해 네모 하나를 오린다: 원본 칸 i 45~215 · j 120~235 (롱푸앙 서쪽 상가 ~ 그랑 팔레 서쪽 절반)
// - 압축 맵: 실제 개선문은 지도 서쪽 1.2 km 밖 — 서쪽 끝에 52칸을 새로 붙여 에투알 광장(둥근 찻길 · 보행 광장 · 개선문)을 낸다
// - 모든 건물은 오스만 양식(fr) · 가게 이름은 지도 이름을 버리고 업종에 맞는, 이 세상에 없는 프랑스어 이름으로 (상표 · 실제 가게 없음)
// - 그랑 팔레 · 엘리제궁 같은 실제 기관 건물은 이름 없는 건물 (그랑 팔레는 다음 단계의 명소 그림 자리만 비워 둔다)
// - 소품: 파리 가로등 · 네모로 다듬은 가로수 두 줄 · 모리스 기둥 · 신문 가판대 · 카페 테이블 · 폭동 흔적(불탄 차 · 불탄 스쿠터 더미 · 바리케이드)
import { readFileSync, writeFileSync } from 'node:fs';

const [inFile, outFile] = process.argv.slice(2);
const full = JSON.parse(readFileSync(inFile, 'utf8'));
const FW = full.W;
const I0 = 45, J0 = 120, W0 = 170, H = 115, EX = 52, W = EX + W0;
const src = (i, j) => full.tiles[j * FW + i];
for (let j = J0; j < J0 + H; j++) for (let i = I0; i < I0 + W0; i++) if (src(i, j) === ' ') throw new Error(`void at ${i},${j}`);
const T = Array.from({ length: H }, (_, j) => Array.from({ length: W }, (_, i) => (i >= EX ? src(i - EX + I0, j + J0) : '.')));
const tileAt = (i, j) => (i < 0 || j < 0 || i >= W || j >= H ? ' ' : T[j][i]);
const setT = (i, j, c) => { if (i >= 0 && j >= 0 && i < W && j < H) T[j][i] = c; };

// ── 샹젤리제 띠 (원본 j 145~168 → 여기 25~48): 넓은 보도의 빈 땅(lot)은 보도로
const CJ0 = 25, CJ1 = 48, CMID = 36;
for (let j = CJ0; j <= CJ1; j++) for (let i = EX; i < W; i++) if (tileAt(i, j) === '.') setT(i, j, 'w');
// 서쪽 덧붙인 40칸: 샹젤리제 단면을 그대로 이어 붙인다 (찻길 · 가운데 띠 · 보도)
for (let j = CJ0; j <= CJ1; j++) {
  let c = tileAt(EX + 1, j);
  if (c === 'c' || c === 's') c = c === 'c' ? 'r' : 'w';
  if (c === 'b' || c === '.' || c === 'p' || c === '~') c = 'w';
  for (let i = 0; i < EX; i++) setT(i, j, c);
}
// ── 에투알 광장: 가운데(13, 36) · 반지름 12.5 안은 보행 광장, 12.5~19 는 둥근 찻길
const SC = { i: 25, j: CMID }, RP = 12.5, RR = 19.5;
for (let j = 0; j < H; j++) for (let i = 0; i < EX + 6; i++) {
  const d = Math.hypot(i + 0.5 - SC.i, j + 0.5 - SC.j);
  if (d < RP) setT(i, j, 'w');
  else if (d < RR) setT(i, j, 'r');
  else if (d < RR + 1.6 && i < EX) setT(i, j, 'w');
}
// ── 덧붙인 칸의 나머지: 오스만 건물 블록 + 골목 (광장 둘레 밖)
const buildings = [];
const synth = [];
const blocksN = [[0, 11], [13, 23]], blocksS = [[50, 63], [65, 80], [82, 97], [99, 114]], cols = [[0, 12], [14, 26], [28, 40], [42, EX]];
for (const [a, b] of [...blocksN, ...blocksS]) for (const [c, d] of cols) synth.push({ i0: c, j0: a, w: d - c, d: b - a });
for (let j = 0; j < H; j++) for (let i = 0; i < EX; i++) {
  if (j >= CJ0 && j <= CJ1) continue;
  const d = Math.hypot(i + 0.5 - SC.i, j + 0.5 - SC.j);
  if (d < RR + 1.6) continue;
  setT(i, j, 's');
}
for (const r of synth) {
  // 광장 둘레(반지름 RR+2)와 겹치는 줄을 깎는다
  let { i0, j0, w, d } = r;
  const clear = (ii, jj) => Math.hypot(ii + 0.5 - SC.i, jj + 0.5 - SC.j) >= RR + 2;
  const ok = () => { for (let j = j0; j < j0 + d; j++) for (let i = i0; i < i0 + w; i++) if (!clear(i, j)) return false; return true; };
  let guard = 60;
  while (!ok() && guard-- > 0 && w >= 4 && d >= 4) {
    // 광장에서 가장 가까운 변을 한 줄씩 깎는다
    const cx = i0 + w / 2, cy = j0 + d / 2;
    if (Math.abs(cx - SC.i) / w > Math.abs(cy - SC.j) / d) { if (cx > SC.i) { i0++; w--; } else w--; } else { if (cy > SC.j) { j0++; d--; } else d--; }
  }
  if (!ok() || w < 4 || d < 4) continue;
  for (let j = j0; j < j0 + d; j++) for (let i = i0; i < i0 + w; i++) setT(i, j, 'b');
  // 블록 안을 오스만 건물 너덧 채로 (거리 쪽 면이 한 건물로 너무 길지 않게)
  const step = 7;
  for (let a = i0; a < i0 + w; a += step) {
    const ww = Math.min(step, i0 + w - a);
    if (ww < 3) { buildings[buildings.length - 1].w += ww; continue; }
    buildings.push({ i0: a, j0, w: ww, d, h: 106, cat: 'generic', synth: 1 });
  }
}

// ── 원래 지도 건물: 네모 안으로 잘라 옮긴다 (너무 작게 남은 조각은 버린다)
for (const b0 of full.buildings) {
  const a0 = Math.max(b0.i0, I0), a1 = Math.min(b0.i0 + b0.w, I0 + W0), c0 = Math.max(b0.j0, J0), c1 = Math.min(b0.j0 + b0.d, J0 + H);
  if (a1 - a0 < 2 || c1 - c0 < 2) {
    for (let j = c0; j < c1; j++) for (let i = a0; i < a1; i++) if (tileAt(i - I0 + EX, j - J0) === 'b') setT(i - I0 + EX, j - J0, '.');
    continue;
  }
  buildings.push({ ...b0, i0: a0 - I0 + EX, j0: c0 - J0, w: a1 - a0, d: c1 - c0, pois: b0.pois?.map((p) => ({ ...p })) });
}

// ── 그랑 팔레 (원본 지도에선 25.7° 비스듬히 잘려 있다): 남동쪽을 새로 깐다 — 반듯한 발자리 + 동쪽 윈스턴 처칠 길 + 북쪽 앞뜰 + 남쪽 쿠르 라 렌
const GPR = { i0: EX + 96, j0: 56 };
const GP = { i0: EX + 128, j0: 66, i1: EX + 154, j1: 106 };                                          // 구운 그림의 발자리 26 × 40칸
for (let j = GPR.j0; j < H; j++) for (let i = GPR.i0; i < W; i++) {
  let c = 'p';
  if ((i - GPR.i0) % 9 === 4 && j > GPR.j0 + 2) c = 'w';                                    // 서쪽 정원 길
  if (j >= GP.j0 - 6 && j < GP.j0 && i >= GP.i0 - 4) c = 'w';                               // 북쪽 앞뜰 (돌 포장)
  if (i >= GP.i0 - 4 && i < GP.i0 && j >= GP.j0 - 6) c = 'w';                               // 서쪽 (발견의 전당 쪽) 보도
  if (i >= GP.i1 && i <= GP.i1 + 1 && j >= GP.j0 - 6) c = 'w';                              // 처칠 길 서쪽 보도 (큰 문 앞)
  if (i >= GP.i1 + 2 && i <= GP.i1 + 5) c = 'r';                                            // 윈스턴 처칠 길
  if (i >= GP.i1 + 6 && i <= GP.i1 + 7) c = 'w';
  if (j >= GP.j1 && j <= GP.j1 + 1 && i < GP.i1 + 2) c = 'w';                               // 남쪽 보도
  if (j >= GP.j1 + 2 && i < GP.i1 + 2) c = 'r';                                             // 쿠르 라 렌
  if (i >= GP.i0 && i < GP.i1 && j >= GP.j0 && j < GP.j1) c = 'b';
  setT(i, j, c);
}
const inGPR = (b) => b.i0 + b.w > GPR.i0 && b.j0 + b.d > GPR.j0;
let list = buildings.filter((b) => !inGPR(b));
const gpBox = GP;
list.push({ i0: GP.i0, j0: GP.j0, w: GP.i1 - GP.i0, d: GP.j1 - GP.j0, h: 900, cat: 'landmark', lmk: 'grandpalais' });
// 처칠 길 차로 (남북 — j 방향 차로는 지금 체계에 없으니 두지 않는다)

// ── 개선문: 광장 가운데 (발자리 10 × 20칸)
const ARC = { i0: SC.i - 5, j0: SC.j - 10, w: 10, d: 20 };
for (let j = ARC.j0; j < ARC.j0 + ARC.d; j++) for (let i = ARC.i0; i < ARC.i0 + ARC.w; i++) setT(i, j, 'b');
list.push({ ...ARC, h: 860, cat: 'landmark', lmk: 'arc' });

// ── 이름: 지도 이름은 모두 버리고 업종에 맞는 프랑스어 이름 (이 세상에 없는 가게)
const NAMES = {
  restaurant: ['Brasserie Lucienne', 'Le Bistrot d’Armand', 'Chez Margaux', 'La Table de Théo', 'Le Petit Saint-Clair', 'Brasserie du Matin', 'Maison Vauclair'],
  cafe: ['Café des Tilleuls', 'Café Hortense', 'Le Café du Rond-Point', 'Café Mirabelle', 'Café de l’Aube'],
  fast_food: ['Croque & Co', 'Le Comptoir Rapide'], bar: ['Bar Odile', 'Le Zinc Bleu'], pub: ['Le Zinc Bleu'],
  clothes: ['Maison Aubrac', 'Atelier Céleste', 'Maison Delaunay', 'Valère Paris', 'Ondine'], shoes: ['Bottier Gérard', 'Souliers Mathis'], jewelry: ['Joaillerie Fauré'], perfumery: ['Parfums Solène'],
  bakery: ['Boulangerie Marcel', 'Au Pain de Léon'], pastry: ['Pâtisserie Clémence'], confectionery: ['Chocolats Bastien'],
  pharmacy: ['Pharmacie des Champs'], chemist: ['Pharmacie des Champs'], hotel: ['Hôtel Valmont', 'Hôtel Saint-Aubin', 'Hôtel de Brienne'],
  bank: ['Banque Lumière', 'Crédit Orée'], cinema: ['Cinéma Le Lumière'], theatre: ['Théâtre des Saisons'], books: ['Librairie Colette'], newsagent: ['Tabac-Presse'], tobacco: ['Tabac-Presse'],
  gift: ['Souvenirs de Paris'], car: ['Garage Mistral'], cosmetics: ['Beauté Anaïs'], optician: ['Optique Lenoir'], supermarket: ['Épicerie du Coin'], convenience: ['Épicerie du Coin'],
};
const used = {};
const nameFor = (t) => { const L = NAMES[t] ?? NAMES.clothes; const k = (used[t] = (used[t] ?? -1) + 1); return L[k % L.length]; };
for (const b of list) {
  delete b.name;
  if (b.cat === 'ujusae') { b.cat = 'shop'; b.pois = [{ t: 'clothes' }]; delete b.sign; }
  for (const p of b.pois ?? []) {
    for (const k of ['n', 'nen', 'nth', 'nko', 'b']) delete p[k];
    if (p.t === 'shop' || !p.t) p.t = 'clothes';
    if (p.t === 'theatre' || p.t === 'arts_centre') { p.t = 'theatre'; }
    p.n = nameFor(p.t);
  }
  if (b.cat === 'worship' || b.cat === 'school' || b.cat === 'office') { b.cat = 'generic'; delete b.pois; delete b.sign; }
}
// 가게가 없는 건물도 1층은 가게 (샹젤리제 거리는 1층이 모두 상가) — 업종을 골라 이름을 붙이고 간판은 +j 면
const FILL = ['clothes', 'perfumery', 'cafe', 'shoes', 'jewelry', 'restaurant', 'bakery', 'books', 'optician', 'clothes', 'pharmacy', 'cosmetics'];
list.forEach((b, k) => {
  if (b.lmk) return;
  if (!b.pois || !b.pois.length) { const t = FILL[(b.i0 * 7 + b.j0 * 3 + k) % FILL.length]; b.pois = [{ t, n: nameFor(t) }]; if (b.w >= 9) { const t2 = FILL[(b.i0 * 5 + k * 3 + 4) % FILL.length]; b.pois.push({ t: t2, n: nameFor(t2) }); } }
  if (!b.sign) b.sign = b.w >= b.d || b.w >= 4 ? 'left' : 'right';
  if (b.cat === 'generic') b.cat = 'shop';
});
// 오스만 돌 색 (따뜻한 크림 ~ 회베이지)
const STONE = ['#e4d7bd', '#ddd0b5', '#e8dcc4', '#d8ccb3', '#e1d3b6', '#d9d0c0', '#e6dbc8', '#d4c8b0'];
list.forEach((b, k) => { if (!b.lmk) { b.color = STONE[(b.i0 * 7 + b.j0 * 13 + k) % STONE.length]; b.h = Math.max(b.h ?? 0, 106); delete b.synth; } });

// ── 차로: 원래 차로를 옮기고, 샹젤리제 차로는 광장 둘레까지 서쪽으로 늘린다
const lanes = [];
for (const l0 of full.lanes) {
  const j = l0.j - J0; if (j < 0 || j >= H) continue;
  let a = Math.max(I0, l0.i0) - I0 + EX, b = Math.min(I0 + W0 - 1, l0.i1) - I0 + EX;
  if (b - a < 8) continue;
  if (j >= CJ0 && j <= CJ1 && a <= EX + 2) a = Math.ceil(SC.i + Math.sqrt(Math.max(0, RR * RR - (j + 0.5 - SC.j) ** 2)));
  if (j >= GPR.j0) b = Math.min(b, GPR.i0 - 1);
  if (b - a < 8) continue;
  lanes.push({ j, i0: a, i1: b, dir: l0.dir });
}
// ── 쿠르 라 렌 차로 (그랑 팔레 남쪽)
for (const [j, dir] of [[GP.j1 + 3, 1], [GP.j1 + 6, -1]]) if (j < H) lanes.push({ j, i0: GPR.i0, i1: GP.i1 + 1, dir });
// ── 폭동 흔적이 남은 건물: 샹젤리제를 마주 본 북쪽 줄 (상가) — 판자 · 불탄 가게
for (const b of list) {
  if (b.lmk) continue;
  const face = b.j0 + b.d;
  if (face >= CJ0 - 3 && face <= CJ0 + 1) { const h = (b.i0 * 92821 + b.j0 * 689) % 7; b.riot = h === 0 || h === 3 ? 2 : 1; }
}
// ── 소품
const props = [];
const free = (i, j) => tileAt(i, j) === 'w' && !(i >= GPR.i0 && j >= GP.j0 - 6) && !list.some((b) => i >= b.i0 - 0 && i < b.i0 + b.w && j >= b.j0 && j < b.j0 + b.d);
const near = (i, j, r) => props.some((p) => Math.abs(p.i - i) + Math.abs(p.j - j) < r);
// 샹젤리제 가로수 두 줄씩 (찻길 가까운 쪽) · 가로등 · 모리스 기둥 · 가판대
const roadRows = []; for (let j = CJ0; j <= CJ1; j++) if (['r', 'm'].includes(tileAt(EX + 10, j))) roadRows.push(j);
const rTop = Math.min(...roadRows), rBot = Math.max(...roadRows);
// 161차: 사진처럼 — 찻길 곁 한 줄은 2칸마다 촘촘히 (상자 꼴로 다듬은 잎이 이어진 초록 벽), 12칸마다 샹젤리제 가로등(셋에 하나는 삼색 깃발)
//   롱푸앙 동쪽 정원 구간은 안쪽에 한 줄 더 (3칸마다) · 서쪽 상가 구간은 안쪽 줄 대신 벤치
const RP_I = EX + 66; // 롱푸앙 (원본 i ≈ 111)
for (let i = 3; i < W - 3; i += 2) {
  for (const j of [rTop - 2, rBot + 2]) {
    if (!free(i, j) || Math.hypot(i + 0.5 - SC.i, j + 0.5 - SC.j) < RR + 2) continue;
    const lamp = i % 12 === 5 && i < GP.i0 - 16;
    props.push({ i, j, kind: lamp ? 'lampce' : 'treefr' });
  }
  if (i > RP_I + 6 && i % 3 === 0) for (const j of [rTop - 5, rBot + 5]) if (free(i, j) && !near(i, j, 2)) props.push({ i, j, kind: 'treefr' });
}
for (let i = 8; i < RP_I - 4; i += 9) for (const j of [rTop - 4, rBot + 4]) if (free(i, j) && !near(i, j, 2) && Math.hypot(i + 0.5 - SC.i, j + 0.5 - SC.j) >= RR + 2) props.push({ i, j, kind: 'benchfr' });
for (let i = 12; i < W - 6; i += 22) for (const j of [rTop - 6, rBot + 6]) if (free(i, j) && !near(i, j, 3)) props.push({ i, j, kind: (i / 22) % 2 < 1 ? 'morris' : 'kiosk' });
// 광장 둘레 가로등 (원을 따라)
for (let a = 0; a < 24; a++) {
  const t = (a / 24) * Math.PI * 2, i = Math.round(SC.i + Math.cos(t) * (RP - 1)), j = Math.round(SC.j + Math.sin(t) * (RP - 1));
  // 개선문 뒤(화면 위쪽)의 등은 빼고 앞쪽 반원에만 — 밤 불빛 무리가 개선문 그림 위에 떠 보였다
  if (free(i, j) && !near(i, j, 3) && i >= 6 && i + j > SC.i + SC.j + 3) props.push({ i, j, kind: 'lampfr' });
}
// 카페 앞 테이블 (카페 · 식당 간판 면 앞 보도)
for (const b of list) {
  const p = b.pois?.[0]; if (!p || !['cafe', 'restaurant'].includes(p.t)) continue;
  const j = b.j0 + b.d + 1;
  for (let i = b.i0 + 1; i < b.i0 + b.w - 1; i += 2) if (free(i, j) && !near(i, j, 2)) props.push({ i, j, kind: 'cafetable' });
}
// 폭동 흔적: 불탄 차 · 스쿠터 더미 · 바리케이드 (샹젤리제 보도와 찻길 가장자리, 서쪽일수록 많이)
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const riot = [];
const nearKind = (i, j, r, kinds) => props.some((p) => (!kinds || kinds.includes(p.kind)) && Math.abs(p.i - i) + Math.abs(p.j - j) < r);
for (let k = 0; k < 400 && riot.length < 18; k++) {
  // 열에 일곱은 롱푸앙 서쪽 상가 쪽 (가게가 털린 곳) · 나머지는 동쪽 정원 쪽
  const west = rnd() < 0.7;
  const i = west ? 8 + Math.floor(rnd() * (EX + 58)) : EX + 66 + Math.floor(rnd() * (W - EX - 80));
  const side = rnd() < 0.5;
  const j = side ? rTop - 1 - Math.floor(rnd() * 2) * 4 : rBot + 1 + Math.floor(rnd() * 2) * 4;
  if (!free(i, j) || nearKind(i, j, 2) || nearKind(i, j, 6, ['carburnt', 'scootpile', 'barricade']) || Math.hypot(i + 0.5 - SC.i, j + 0.5 - SC.j) < RR + 2) continue;
  const kind = ['carburnt', 'scootpile', 'carburnt', 'barricade'][riot.length % 4];
  const p = { i, j, kind }; props.push(p); riot.push(p);
}
// 처음 서는 자리: 롱푸앙 서쪽 샹젤리제 북쪽 보도
const door = (() => { for (let r = 0; r < 20; r++) for (let di = -r; di <= r; di++) { const i = 95 + EX - 40 + di, j = rTop - 3; if (free(i, j)) return { i, j }; } return { i: W >> 1, j: CJ0 }; })();
const tiles = T.map((r) => r.join('')).join('');
const M = 6;
const json = {
  v: 2, id: 'paris-champs', W, H, tileMeters: full.tileMeters, codes: full.codes, types: full.types, tiles,
  buildings: list, props, lanes, door, spawn: door, shop: false, city: 'paris',
  edges: { w: null, e: null, c: door.j, i0: M, i1: W - M, j0: M, j1: H - M },
  paris: { etoile: SC, rp: RP, rr: RR, arc: ARC, gp: gpBox, riot: riot.map((p) => [p.i, p.j, p.kind]), champs: [rTop, rBot] },
  attribution: full.attribution,
};
writeFileSync(outFile, JSON.stringify(json));
console.log(`paris-champs ${W}×${H}; buildings ${list.length}; lanes ${lanes.length}; props ${props.length} (riot ${riot.length}); door ${JSON.stringify(door)}; gp ${JSON.stringify(gpBox)}; champs rows ${rTop}-${rBot}`);
