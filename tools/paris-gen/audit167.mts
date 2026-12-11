// 167차: 파리 구역 '길은 뚫려 보이는데 갈 수 없는 곳' 점검 — 게임과 같은 방식으로 막힌 칸을 셈한다 (decodeZone · sealPockets)
//   npx tsx tools/paris-gen/audit167.mts apps/web/public/zones/paris-champs.json [그림.png]
// 보이는 것(찻길 · 보도 · 공원 · 공터)인데 건물 · 소품이 없는데도 막힌 칸 가운데, 걸을 수 있는 곳에 바로 붙은 칸 = '보이지 않는 벽'
import { readFileSync, writeFileSync } from 'node:fs';
import { decodeZone, sealPockets, tileAt, type Zone } from '../../apps/web/src/zone.ts';

export function audit(json: any) {
  const z: Zone = sealPockets(decodeZone(json));
  const { W, H } = z, B = z.blocked;
  const OPEN = new Set(['walk', 'soi', 'road', 'median', 'cross', 'park', 'lot']);
  const bld = new Uint8Array(W * H), prop = new Uint8Array(W * H);
  for (const b of z.buildings) for (let j = b.j0; j < b.j0 + b.d; j++) for (let i = b.i0; i < b.i0 + b.w; i++) if (i >= 0 && j >= 0 && i < W && j < H) bld[j * W + i] = 1;
  for (const p of z.props) if (p.i >= 0 && p.j >= 0 && p.i < W && p.j < H) prop[p.j * W + p.i] = 1;
  // 처음 서는 자리에서 닿는 칸
  const reach = new Uint8Array(W * H), q: number[] = [];
  const s0 = z.door.j * W + z.door.i; reach[s0] = 1; q.push(s0);
  while (q.length) {
    const k = q.pop()!, i = k % W, j = (k - i) / W;
    for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const ii = i + a, jj = j + c; if (ii < 0 || jj < 0 || ii >= W || jj >= H) continue;
      const kk = jj * W + ii; if (B[kk] || reach[kk]) continue;
      if (a && c && (B[j * W + ii] || B[jj * W + i])) continue;
      reach[kk] = 1; q.push(kk);
    }
  }
  const e = z.edges!;
  const outside = (i: number, j: number) => i < e.i0 || i >= e.i1 || j < e.j0 || j >= e.j1;
  const looksOpen = (i: number, j: number) => OPEN.has(tileAt(z, i, j)) && !bld[j * W + i] && !prop[j * W + i];
  const wall = new Uint8Array(W * H);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const k = j * W + i; if (!reach[k]) continue;
    for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const ii = i + a, jj = j + c; if (ii < 0 || jj < 0 || ii >= W || jj >= H) continue;
      const kk = jj * W + ii;
      if (!reach[kk] && looksOpen(ii, jj)) wall[kk] = 1;
    }
  }
  // 이어진 벽 칸끼리 묶는다
  const seen = new Uint8Array(W * H), segs: { cells: [number, number][]; why: string; side: string; kinds: Record<string, number> }[] = [];
  for (let k0 = 0; k0 < W * H; k0++) {
    if (!wall[k0] || seen[k0]) continue;
    const cells: [number, number][] = [], st = [k0]; seen[k0] = 1;
    while (st.length) { const k = st.pop()!, i = k % W, j = (k - i) / W; cells.push([i, j]); for (let a = -1; a <= 1; a++) for (let c = -1; c <= 1; c++) { const ii = i + a, jj = j + c; if (ii < 0 || jj < 0 || ii >= W || jj >= H) continue; const kk = jj * W + ii; if (wall[kk] && !seen[kk]) { seen[kk] = 1; st.push(kk); } } }
    const kinds: Record<string, number> = {}; for (const [i, j] of cells) { const t = tileAt(z, i, j); kinds[t] = (kinds[t] ?? 0) + 1; }
    const edgeN = cells.filter(([i, j]) => outside(i, j)).length;
    const [ci, cj] = cells[0];
    const side = !outside(ci, cj) ? 'inner' : cj < e.j0 ? 'N' : cj >= e.j1 ? 'S' : ci < e.i0 ? 'W' : 'E';
    segs.push({ cells, why: edgeN === cells.length ? 'edge' : edgeN ? 'edge+pocket' : 'pocket', side, kinds });
  }
  return { z, reach, wall, segs, bld, prop };
}
if (process.argv[1]?.endsWith('audit167.mts')) main();
function main() {
const [inFile, png] = process.argv.slice(2);
const json = JSON.parse(readFileSync(inFile, 'utf8'));
const { z, reach, wall, segs, bld, prop } = audit(json);
const bb = (c: [number, number][]) => { const is = c.map((x) => x[0]), js = c.map((x) => x[1]); return `i ${Math.min(...is)}~${Math.max(...is)} · j ${Math.min(...js)}~${Math.max(...js)}`; };
console.log(`${json.id} ${z.W}×${z.H} · 걸을 수 있는 곳 ${reach.reduce((a, b) => a + b, 0)}칸 · 보이지 않는 벽 ${segs.length}곳 (${segs.reduce((a, s) => a + s.cells.length, 0)}칸)`);
for (const s of segs.sort((a, b) => b.cells.length - a.cells.length)) console.log(` - ${s.side.padEnd(5)} ${s.why.padEnd(11)} ${String(s.cells.length).padStart(3)}칸 ${bb(s.cells)} · ${Object.entries(s.kinds).map(([k, n]) => `${k} ${n}`).join(' · ')}`);
if (png) { // 한눈에: 걸을 수 있는 곳(밝게) · 막힌 열린 땅(어둡게) · 건물 · 소품 · 보이지 않는 벽(빨강)
  const { W, H } = z, S = 4, buf = Buffer.alloc(W * S * H * S * 3);
  const col: Record<string, number[]> = { road: [90, 90, 96], median: [120, 140, 110], cross: [200, 200, 200], walk: [170, 160, 140], soi: [150, 140, 120], park: [110, 150, 90], lot: [160, 150, 130], water: [60, 90, 140], block: [60, 50, 50], void: [20, 20, 20], hill: [90, 70, 50] };
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const k = j * W + i; let c = col[tileAt(z, i, j)] ?? [0, 0, 0];
    if (!reach[k]) c = c.map((v) => v * 0.45);
    if (bld[k]) c = [70, 60, 70];
    if (prop[k]) c = [40, 120, 60];
    if (wall[k]) c = [235, 40, 40];
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const o = ((j * S + y) * W * S + i * S + x) * 3; buf[o] = c[0]; buf[o + 1] = c[1]; buf[o + 2] = c[2]; }
  }
  writeFileSync(png + '.raw', buf); writeFileSync(png + '.json', JSON.stringify({ w: W * S, h: H * S }));
}
}
