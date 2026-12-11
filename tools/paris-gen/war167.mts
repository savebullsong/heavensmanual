// 167차: 파리 샹젤리제 구역을 '폭력 시위로 봉쇄된 전쟁터'로 — 구역 JSON에 소품을 더한다 (여러 번 돌려도 같은 결과 · 전에 더한 것은 먼저 지운다)
//   npx tsx tools/paris-gen/war167.mts apps/web/public/zones/paris-champs.json
// ① 보이지 않는 벽(길은 뚫려 보이는데 못 가는 곳 — audit167)마다 바로 바깥 줄에 봉쇄선:
//    · 찻길이 넷 칸 넘게 이어진 곳(큰길 입구) = 경찰 쇠 울타리 + 그 너머 진압 승합차 + 안쪽에 진압 경찰 줄(방패) — 최루탄을 쏘는 자리
//    · 보도 · 공원 · 공터 = 경찰 쇠 울타리
//    · 두 칸 골목 = 시위대가 쌓은 모래주머니 바리케이드 (둘에 하나는 불붙은 잡동사니 바리케이드)
// ② 시위 구역 안: 불탄 차 · 뒤집힌 차 · 불탄 컨테이너 · 바리케이드를 더 (걸을 길이 끊기지 않는 자리만) · 깨진 보도블록 잔해(밟고 지나간다)
import { readFileSync, writeFileSync } from 'node:fs';
import { audit } from './audit167.mts';

const file = process.argv[2];
const json = JSON.parse(readFileSync(file, 'utf8'));
const W: number = json.W, H: number = json.H, E = json.edges, P = json.paris;
// 0) 전에 더한 것 지우기
json.props = json.props.filter((p: { w?: number }) => p.w !== 167);
P.riot = (P.riot as [number, number, string][]).filter((r) => !(r as unknown as { length: number }).length || r.length < 4);
delete P.police; delete P.lines;
const t0 = audit(json);
const typeAt = (i: number, j: number) => json.types[json.codes.indexOf(json.tiles[j * W + i])] as string | undefined;
let seed = 167; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const add = (i: number, j: number, kind: string, extra: Record<string, unknown> = {}) => { json.props.push({ i, j, kind, w: 167, ...extra }); };
const occupied = new Set<string>(json.props.map((p: { i: number; j: number }) => `${p.i},${p.j}`));
const take = (i: number, j: number) => { const k = `${i},${j}`; if (occupied.has(k)) return false; occupied.add(k); return true; };

// ① 봉쇄선
const ROADY = new Set(['road', 'median', 'cross']);
const police: [number, number, string][] = [], lines: [number, number, string][] = [];
const inward: Record<string, [number, number, string]> = { N: [0, 1, 'sw'], S: [0, -1, 'ne'], W: [1, 0, 'se'], E: [-1, 0, 'nw'] };
const sideOf = (i: number, j: number) => (j < E.j0 ? 'N' : j >= E.j1 ? 'S' : i < E.i0 ? 'W' : i >= E.i1 ? 'E' : 'X');
let nBar = 0, nVan = 0, nBag = 0;
const runs: { side: string; cells: [number, number][] }[] = [];
for (const s of t0.segs) {
  // 칸마다: 모서리(두 변이 만나는 곳)는 가까운 변을 따른다
  const bySide: Record<string, [number, number][]> = {};
  for (const [i, j] of s.cells) { const sd = sideOf(i, j); if (sd === 'X') continue; (bySide[sd] ??= []).push([i, j]); }
  for (const [sd, cells] of Object.entries(bySide)) {
    const along = sd === 'N' || sd === 'S';
    cells.sort((a, b) => (along ? a[0] - b[0] : a[1] - b[1]));
    const narrow = cells.length <= 3 && cells.every(([i, j]) => ['soi', 'walk'].includes(typeAt(i, j) ?? ''));
    if (narrow) { // 골목: 모래주머니 · 불붙은 잡동사니 바리케이드
      const burn = (cells[0][0] * 7 + cells[0][1] * 3) % 2 === 0;
      for (const [i, j] of cells) if (take(i, j)) { add(i, j, burn ? 'barricade' : 'sandbag', { o: along ? 0 : 1, ...(burn ? { fire: 1 } : {}) }); nBag++; }
      continue;
    }
    for (const [i, j] of cells) if (take(i, j)) { add(i, j, 'vauban', { o: along ? 0 : 1 }); nBar++; }
    // 찻길 줄기 (이어진 찻길 칸 넷 이상)
    let run: [number, number][] = [];
    const flush = () => { if (run.length >= 4) runs.push({ side: sd, cells: run }); run = []; };
    for (let k = 0; k < cells.length; k++) {
      const [i, j] = cells[k];
      const prev = run[run.length - 1];
      if (!ROADY.has(typeAt(i, j) ?? '')) { flush(); continue; }
      if (prev && Math.abs(prev[0] - i) + Math.abs(prev[1] - j) > 1) flush();
      run.push([i, j]);
    }
    flush();
    // 찻길이 아닌 긴 봉쇄선(보도 · 공원 가장자리 열둘 칸 넘게): 가운데에 승합차 하나 · 경찰 셋
    let lr: [number, number][] = [];
    const flushL = () => { if (lr.length >= 12 && !lr.some(([i, j]) => ROADY.has(typeAt(i, j) ?? ''))) runs.push({ side: sd, cells: lr, quiet: 1 } as never); lr = []; };
    for (const [i, j] of cells) { const prev = lr[lr.length - 1]; if (prev && Math.abs(prev[0] - i) + Math.abs(prev[1] - j) > 1) flushL(); lr.push([i, j]); }
    flushL();
  }
}
// 큰길 입구: 승합차(울타리 두 칸 너머 · 변을 따라 눕힌다) · 진압 경찰 줄 · 최루탄 자리
runs.sort((a, b) => Number(!!(a as { quiet?: number }).quiet) - Number(!!(b as { quiet?: number }).quiet) || b.cells.length - a.cells.length); // 큰길 입구 먼저
let cops = 0;
for (const r of runs) {
  const [di, dj, face] = inward[r.side];
  const along = r.side === 'N' || r.side === 'S';
  const quiet = !!(r as { quiet?: number }).quiet, n = r.cells.length, vans = !quiet && n >= 12 ? 2 : 1;
  for (let v = 0; v < vans; v++) {
    const [ci, cj] = r.cells[Math.floor(((v + 0.5) / vans) * n)];
    const vi = ci - di * 2, vj = cj - dj * 2;
    if (vi >= 0 && vj >= 0 && vi < W && vj < H && take(vi, vj)) { add(vi, vj, 'policevan', { o: along ? 0 : 1 }); nVan++; }
  }
  const mid = r.cells[Math.floor(n / 2)];
  lines.push([mid[0] + di, mid[1] + dj, face]);
  const step = n >= 10 ? 2 : 1, want = quiet ? 3 : Math.min(n >= 10 ? 7 : 4, Math.ceil(n / step));
  const c0 = Math.floor((n - (want - 1) * step) / 2);
  for (let k = 0; k < want && cops < 34; k++) {
    const [ci, cj] = r.cells[c0 + k * step] ?? r.cells[n - 1];
    police.push([ci + di, cj + dj, face]); cops++;
  }
}
P.police = police; P.lines = lines;

// ② 시위 구역 안을 더 처절하게 — 걸을 수 있는 곳(처음 서는 곳에서 닿는 곳)이 끊기지 않는 자리만
const { reach } = audit(json);
const reachN = reach.reduce((a: number, b: number) => a + b, 0);
const cj0: number = P.champs[0], cj1: number = P.champs[1];
const riotNear = (i: number, j: number, r: number) => (P.riot as [number, number, string][]).some((q) => Math.abs(q[0] - i) + Math.abs(q[1] - j) < r);
const KINDS = ['carflip', 'dumpfire', 'carburnt', 'barricade', 'carburnt', 'dumpfire', 'carflip', 'scootpile'];
let added = 0, tries = 0;
while (added < 24 && tries++ < 4000) {
  // 샹젤리제 보도 · 찻길 가장자리 · 대각선 큰길(서쪽 상가 쪽이 더 많이)
  const west = rnd() < 0.65;
  const i = west ? 10 + Math.floor(rnd() * 110) : 120 + Math.floor(rnd() * 80);
  const band = rnd();
  const j = band < 0.42 ? cj0 - 1 - Math.floor(rnd() * 6) : band < 0.84 ? cj1 + 1 + Math.floor(rnd() * 6) : 50 + Math.floor(rnd() * 50);
  if (i < E.i0 + 2 || i >= E.i1 - 2 || j < E.j0 + 2 || j >= E.j1 - 2) continue;
  if (!reach[j * W + i] || occupied.has(`${i},${j}`)) continue;
  if (!['walk', 'road', 'cross'].includes(typeAt(i, j) ?? '')) continue;
  if (riotNear(i, j, 5) || Math.hypot(i - json.door.i, j - json.door.j) < 9) continue;
  if (Math.hypot(i + 0.5 - P.etoile.i, j + 0.5 - P.etoile.j) < P.rr + 2) continue; // 에투알 광장 둘레(차가 도는 길)는 비운다
  if (json.props.some((p: { i: number; j: number }) => Math.abs(p.i - i) + Math.abs(p.j - j) < 2)) continue;
  const kind = KINDS[added % KINDS.length];
  json.props.push({ i, j, kind, w: 167 }); occupied.add(`${i},${j}`);
  const r2 = audit(json).reach.reduce((a: number, b: number) => a + b, 0);
  if (r2 < reachN - 1 - added) { json.props.pop(); occupied.delete(`${i},${j}`); continue; } // 걸을 길이 끊겼다 (그 칸 하나만 빠져야 한다)
  (P.riot as unknown[]).push([i, j, kind, 167]);
  added++;
}
// 깨진 보도블록 · 잔해 (밟고 지나간다 — zone.ts finalize 의 막지 않는 소품)
let rub = 0;
for (let k = 0; k < 900 && rub < 70; k++) {
  const i = 8 + Math.floor(rnd() * (W - 16)), j = cj0 - 8 + Math.floor(rnd() * (cj1 - cj0 + 16));
  if (i < E.i0 || i >= E.i1 || j < E.j0 || j >= E.j1 || !reach[j * W + i] || occupied.has(`${i},${j}`)) continue;
  if (!['walk', 'road', 'cross', 'median'].includes(typeAt(i, j) ?? '')) continue;
  if (Math.hypot(i - json.door.i, j - json.door.j) < 4) continue;
  const nearRiot = riotNear(i, j, 7);
  if (!nearRiot && rnd() < 0.55) continue;
  add(i, j, 'rubble', { v: rub % 2 }); occupied.add(`${i},${j}`); rub++;
}
writeFileSync(file, JSON.stringify(json));
const t1 = audit(json);
console.log(`war167: 울타리 ${nBar} · 승합차 ${nVan} · 골목 바리케이드 ${nBag} · 큰길 입구 ${runs.length}곳 · 진압 경찰 ${police.length} · 안쪽 불탄 것 ${added} · 잔해 ${rub}`);
console.log(`보이지 않는 벽: 전 ${t0.segs.length}곳 → 후 ${t1.segs.length}곳 (남은 칸 ${t1.segs.reduce((a, s) => a + s.cells.length, 0)}) · 걸을 수 있는 칸 ${reachN} → ${t1.reach.reduce((a: number, b: number) => a + b, 0)}`);
