// 128차: 홍콩 코즈웨이베이 북쪽 한 구역 — 銅鑼灣避風塘 (코즈웨이베이 부두 · 방파제)
//   node tools/hk-gen/harbour.mjs apps/web/public/zones/hk-harbour.json
// 사용자가 올린 지도(Hong_Kong_Pier.osm)의 땅 모양을 줄여 손으로 옮겼다 (그대로 바꾸면 고가 · 터널 입구가 땅을 다 덮는다):
// - 남쪽 끝: 코즈웨이베이에서 올라오는 보도 → 글로스터 로드(告士打道, 왕복 6차로 · 가운데 분리대) → 물가 산책로
// - 서쪽: 바다로 튀어나온 켈렛 섬(奇力島 · 요트 클럽) — 북쪽 끝에서 서쪽 방파제가 북으로
// - 203차 더 서쪽: 완차이 물가 끝 부두 — 컨테이너 바(시프런트 덱 · 이름은 지어냈다) · 파라솔 탁자 · 원뿔 나무 화분 · 바위 둔 둑 ·
//   들머리의 계단식 돌 좌석과 파란 칠 길 · 자판기 (사진: 완차이 임시 해변 산책로 · 홍힝 로드 · 부두 끝 컨테이너 바)
// - 서쪽 방파제 끝에서 동쪽으로 휘어 가는 긴 방파제(테트라포드 · 끝에 등대) — 그 안이 피풍당(避風塘, 배들이 빽빽이 묶인 물)
// - 가운데 물가: 공중 부두 둘(삼판 배가 붙는다) · 정오의 대포(午炮) 뜰
// - 동쪽: 활력 피풍당 주제구역 — 넓은 광장 · 검은 퍼걸러 · 파란 고리 조형물 · 굽은 그늘막 · 안내 키오스크
// - 방파제 동쪽 끝과 동쪽 물가 사이는 배가 드나드는 물길 (걸어서는 못 건넌다)
// 걷는 범위(edges): 남쪽 끝 줄로 코즈웨이베이(hk-causeway)와 이어진다
import { writeFileSync } from 'node:fs';

const [outFile] = process.argv.slice(2);
const W = 180, H = 64;
const T = Array.from({ length: H }, () => Array(W).fill('~'));
const set = (i, j, c) => { if (i >= 0 && j >= 0 && i < W && j < H) T[j][i] = c; };
const at = (i, j) => (i < 0 || j < 0 || i >= W || j >= H ? ' ' : T[j][i]);
const rnd = (() => { let x = 128128; return () => ((x = (Math.imul(x, 1664525) + 1013904223) >>> 0) / 4294967296); })();
const props = [], buildings = [], lanes = [];

// ── 남쪽 땅: 보도 · 글로스터 로드 · 물가 산책로
for (let j = 47; j < H; j++) for (let i = 0; i < W; i++) set(i, j, 'w');
const ROAD = [51, 52, 53, 55, 56, 57], MED = 54;
for (const j of ROAD) for (let i = 0; i < W; i++) set(i, j, 'r');
for (let i = 0; i < W; i++) set(i, MED, 'm');
const CROSS = [[36, 38], [95, 97], [150, 152]];
for (const [a, b] of CROSS) for (let j = 51; j <= 57; j++) for (let i = a; i <= b; i++) set(i, j, 'c');
lanes.push(...[51, 52, 53].map((j) => ({ j, i0: 0, i1: W - 1, dir: 1 })), ...[55, 56, 57].map((j) => ({ j, i0: 0, i1: W - 1, dir: -1 })));

// ── 켈렛 섬 (요트 클럽): 물가에서 북쪽으로 튀어나온 둥근 땅
const isl = (i, j) => i >= 17 && i <= 47 && j >= 18 && j <= 46 && !((i < 20 || i > 44) && j < 22) && !(i < 18 && j < 26);
for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (isl(i, j)) set(i, j, '.');
for (let j = 40; j <= 46; j++) for (let i = 18; i <= 46; i++) set(i, j, 'w'); // 섬 남쪽 들머리 (산책로와 이어진다)
for (const [ci, cj, r] of [[21, 23, 2.5], [43, 23, 2.5], [44, 34, 2]]) for (let j = cj - 3; j <= cj + 3; j++) for (let i = ci - 3; i <= ci + 3; i++) if (Math.hypot(i - ci, j - cj) <= r && at(i, j) === '.') set(i, j, 'p');
buildings.push({ i0: 23, j0: 25, w: 18, d: 11, h: 46, cat: 'generic', color: '#dfe3e2' }); // 요트 클럽 (흰 2층 · 유리)
for (let j = 25; j < 36; j++) for (let i = 23; i < 41; i++) set(i, j, 'b');
// 203차 완차이 물가 끝 부두 (섬 서쪽 · 예전 요트 정박장 자리): 산책로에서 북으로 뻗은 너른 둑 · 끝에 컨테이너 바
const PIER = { i0: 4, i1: 14, j0: 15, j1: 46 };
for (let j = PIER.j0; j <= PIER.j1; j++) for (let i = PIER.i0; i <= PIER.i1; i++) set(i, j, 'w');
for (const [i, j] of [[4, 15], [14, 15], [4, 16]]) set(i, j, '~'); // 둑 끝 모서리를 둥글게
const DECK = { i0: 6, j0: 23, w: 7, d: 5 };
buildings.push({ i0: DECK.i0, j0: DECK.j0, w: DECK.w, d: DECK.d, h: 150, cat: 'bar', color: '#f2f2ec', lmk: 'hkstation', pois: [{ t: 'bar', n: 'Seafront Deck' }] });
for (let j = DECK.j0; j < DECK.j0 + DECK.d; j++) for (let i = DECK.i0; i < DECK.i0 + DECK.w; i++) set(i, j, 'b');
// 서쪽 방파제: 섬 북쪽 끝에서 북으로
for (let j = 8; j <= 18; j++) for (let i = 30; i <= 32; i++) set(i, j, 's');

// ── 긴 방파제: 서쪽 방파제 끝에서 동쪽으로, 가운데가 북으로 살짝 휜다 · 동쪽 끝은 둥근 등대 머리
const bwJ = (i) => 9 - Math.round(2.4 * Math.sin((Math.PI * (i - 30)) / 116));
for (let i = 30; i <= 144; i++) { const c = bwJ(i); for (let d = -1; d <= 1; d++) set(i, c + d, 's'); }
const LH = { i: 146, j: bwJ(144) };
for (let j = LH.j - 3; j <= LH.j + 3; j++) for (let i = LH.i - 3; i <= LH.i + 3; i++) if (Math.hypot(i - LH.i, j - LH.j) <= 2.6) set(i, j, 's');

// ── 동쪽 물가 (활력 피풍당 주제구역): 물가가 북동으로 휘어 오른다
const east = (i, j) => (i >= 152 && j >= 17) || (i >= 132 && j >= 39) || (i >= 142 && j >= 30) || Math.hypot(i - 152, j - 30) <= 13;
for (let j = 0; j < 47; j++) for (let i = 0; i < W; i++) if (east(i, j)) set(i, j, 'w');
for (const [ci, cj, r] of [[166, 24, 4], [171, 38, 3.5], [158, 42, 3]]) for (let j = cj - 5; j <= cj + 5; j++) for (let i = ci - 5; i <= ci + 5; i++) if (Math.hypot(i - ci, j - cj) <= r && at(i, j) === 'w') set(i, j, 'p');

// ── 공중 부두 둘 (가운데 물가에서 북으로) · 정오의 대포 뜰
const PIERS = [{ i: 68, j0: 33 }, { i: 112, j0: 36 }];
for (const p of PIERS) {
  for (let j = p.j0; j <= 46; j++) for (let i = p.i - 1; i <= p.i + 1; i++) set(i, j, 'w');
  for (let j = p.j0 - 2; j < p.j0; j++) for (let i = p.i - 3; i <= p.i + 3; i++) set(i, j, 'w');
}
for (let j = 44; j <= 46; j++) for (let i = 84; i <= 92; i++) set(i, j, 'p');

// ── 소품
const used = new Set();
const key = (i, j) => j * W + i;
// o: 방향과 변형을 함께 싣는다 (배 = 방향 0 · 1 + 2 × 변형 · 테트라포드 = 변형)
const put = (i, j, kind, o = 0) => { if (used.has(key(i, j))) return false; used.add(key(i, j)); props.push({ i, j, kind, o }); return true; };
const water = (i, j) => at(i, j) === '~';
// 산책로 난간: 물에 닿은 땅 끝 (부두 머리 · 방파제 · 정박장은 열어 둔다)
for (let i = 0; i < W; i++) {
  if (at(i, 46) !== 'w' || !water(i, 45)) continue;
  if (PIERS.some((p) => Math.abs(i - p.i) <= 1)) continue;
  put(i, 46, 'prail', 0);
}
for (let j = 17; j < 47; j++) for (let i = 132; i < W; i++) {
  if (at(i, j) !== 'w' && at(i, j) !== 'p') continue;
  const wW = water(i - 1, j), wN = water(i, j - 1);
  if (wW && !wN) put(i, j, 'prail', 1); else if (wN) put(i, j, 'prail', 0);
}
// 테트라포드: 긴 방파제 북쪽(바다 쪽) 물가에 두 줄 · 남쪽은 드문드문
for (let i = 31; i <= 143; i++) {
  const c = bwJ(i);
  if (water(i, c - 2)) put(i, c - 2, 'ptetra', i % 4);
  if (i % 3 === 0 && water(i, c - 3)) put(i, c - 3, 'ptetra', (i * 7) % 4);
  if (i % 5 === 2 && water(i, c + 2)) put(i, c + 2, 'ptetra', (i * 3) % 4);
}
for (let j = 9; j <= 18; j++) { if (water(29, j)) put(29, j, 'ptetra', j % 4); if (j % 2 && water(33, j)) put(33, j, 'ptetra', (j + 1) % 4); }
put(LH.i, LH.j, 'plight', 0);
// 피풍당의 배: 물 위에 빽빽이 (가운데 물길은 비우고) — 삼판 · 요트 · 어선 · 쾌속정
const boats = [];
for (let t = 0; boats.length < 54 && t < 6000; t++) {
  const i = 49 + Math.floor(rnd() * 100), j = 13 + Math.floor(rnd() * 31);
  if (!water(i, j) || j >= 21 && j <= 24) continue;
  if (boats.some(([a, b]) => Math.abs(a - i) < 4 && Math.abs(b - j) < 3)) continue;
  let near = false; for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) if (!water(i + di, j + dj)) near = true;
  if (near) continue;
  boats.push([i, j]); put(i, j, 'pboat', (rnd() < 0.55 ? 0 : 1) + 2 * Math.floor(rnd() * 12));
}
// 부두 곁 삼판 배 · 정박장 요트
for (const p of PIERS) for (const [di, dj] of [[-3, 4], [3, 7], [-3, 9]]) { const i = p.i + di, j = p.j0 + dj; if (water(i, j)) put(i, j, 'pboat', 1 + 2 * ((i + j) % 2)); }
// 203차 부두: 둑 서쪽 · 북쪽 끝 물가엔 바위 · 동쪽(섬 사이 물길)엔 드문드문 / 끝의 파라솔 탁자 · 둑길의 원뿔 나무 화분과 나무 · 들머리의 계단 좌석 · 자판기
for (let j = PIER.j0; j <= PIER.j1 - 1; j++) { if (water(PIER.i0 - 1, j)) put(PIER.i0 - 1, j, 'prock', j % 5); if (j % 3 === 0 && water(PIER.i1 + 1, j)) put(PIER.i1 + 1, j, 'prock', (j + 2) % 5); }
for (let i = PIER.i0; i <= PIER.i1; i++) if (water(i, PIER.j0 - 1)) put(i, PIER.j0 - 1, 'prock', i % 5);
for (const [i, j] of [[5, 21], [5, 26], [5, 29]]) if (water(i - 1, j)) put(i - 1, j, 'prock', (i + j) % 5);
for (const [i, j, v] of [[6, 17, 0], [9, 17, 1], [12, 17, 2], [7, 20, 1], [11, 20, 0]]) put(i, j, 'pumb', v);
for (const [i, j, o] of [[5, 31, 1], [13, 31, 1], [5, 36, 1], [13, 36, 1], [5, 41, 1], [13, 41, 1]]) put(i, j, 'pplanter', o + 2 * ((i + j) % 3));
for (const [i, j] of [[5, 33], [13, 38], [5, 44], [13, 44]]) put(i, j, 'tree');
put(9, 48, 'pstep', 0);
put(17, 48, 'pvend', 0);
// 바깥 바다의 부표
for (const [i, j] of [[60, 2], [100, 3], [130, 1], [160, 6], [12, 6]]) if (water(i, j)) put(i, j, 'pbuoy', 0);
// 정오의 대포
put(88, 45, 'pgun', 0);
// 동쪽 광장: 퍼걸러 · 고리 조형물 · 굽은 그늘막 · 키오스크
for (const [i, j] of [[147, 43], [155, 36], [161, 30], [167, 33]]) put(i, j, 'pperg', 0);
put(160, 40, 'pring', 0);
for (const [i, j, o] of [[171, 27, 1], [148, 40, 0], [138, 43, 0]]) put(i, j, 'pshelt', o);
put(165, 44, 'pkiosk', 0);
// 산책로 · 보도의 가로수 · 가로등 · 벤치
for (let i = 4; i < W - 4; i += 9) { put(i, 59, i % 18 ? 'tree' : 'lamp'); }
for (let i = 8; i < 130; i += 12) if (at(i, 49) === 'w' && !CROSS.some(([a, b]) => i >= a - 1 && i <= b + 1)) put(i, 49, 'lamp');
for (let i = 14; i < 130; i += 24) if (at(i, 48) === 'w') put(i, 48, 'kbench', 0);
for (const [i, j] of [[20, 23], [43, 22], [44, 34], [26, 43], [36, 43], [164, 22], [170, 37], [157, 43]]) if (at(i, j) === 'p' || at(i, j) === '.' || at(i, j) === 'w') put(i, j, 'tree');

// ── 처음 서는 자리 · 걷는 범위
const door = { i: 96, j: 59 };
const M = 4;
const json = {
  v: 2, id: 'hk-harbour', W, H, tileMeters: 3, codes: ' .p~wsrmcb', types: ['void', 'lot', 'park', 'water', 'walk', 'soi', 'road', 'median', 'cross', 'block'],
  tiles: T.map((r) => r.join('')).join(''), buildings, props, lanes, door, spawn: door, shop: false, city: 'hk',
  edges: { w: null, e: null, n: null, s: 'hk-causeway', c: 48, i0: M, i1: W - M, j0: M, j1: 60 },
  harbour: { piers: PIERS.map((p) => ({ i: p.i, j: p.j0 - 1 })), light: LH, breakwater: { i0: 30, i1: 144 }, gun: { i: 88, j: 45 }, island: { i: 32, j: 30 }, plaza: { i: 158, j: 36 } },
  attribution: '© OpenStreetMap contributors (ODbL)',
};
writeFileSync(outFile, JSON.stringify(json));
console.log(`hk-harbour ${W}×${H}; props ${props.length} (boats ${props.filter((p) => p.kind === 'pboat').length}, tetra ${props.filter((p) => p.kind === 'ptetra').length}, rails ${props.filter((p) => p.kind === 'prail').length}); lighthouse ${JSON.stringify(LH)}`);
