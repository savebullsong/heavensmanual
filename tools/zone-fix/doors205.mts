/**
 * 205차 지도 고치기: 204차 passDoors 로도 보이는 곳에 문을 낼 수 없던 이름 있는 건물을 지도 자료에서 고친다.
 *   npx tsx tools/zone-fix/doors205.mts            (apps/web/public/zones 의 JSON 을 고쳐 쓴다 · 다시 돌려도 된다)
 *   npx tsx tools/zone-fix/doors205.mts --dry      (고칠 것만 보인다)
 * zone-stitch 뒤에 돌린다 (stitch 가 겹친 칸을 다시 맞추므로).
 *
 * 건물마다 차례로:
 *  1) 앞길 내기 — 보이는 면 앞의 빈 땅(지도 자료가 비운 void · 건물 없는 block)을 보도로 바꿔 가까운 길과 잇는다 (6칸까지) → 문은 제 면에.
 *  2) 이웃 구역의 건물 — 보이는 면이 구역 끝(걸을 수 없는 둘레) 밖에 있고, 같은 이름 건물이 이웃 구역에서 보이는 문을 가졌다
 *     → 이 구역에선 문을 두지 않는다 (noDoor · 간판은 그대로 — 경계 너머로 보이는 이웃 동네 건물).
 *  3) 가게 옮기기 — 사방이 건물에 갇힌 안쪽 조각(큰 몰을 10×10으로 나눈 조각 등) · 지도 끝에 걸린 건물
 *     → 같은 덩어리(맞닿은 건물)의 길가 쪽 조각, 없으면 가까운 이름 없는 건물 가운데 보이는 면이 길에 닿은 곳으로 가게(pois)를 옮긴다.
 *     옮긴 건물엔 movedFrom(예전 자리)을 남긴다 — 그 가게에서 일하던 사람의 일터를 새 자리로 옮겨 준다 (main.ts isMyJob).
 */
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { decodeZone, buildingFront, doorBay, tileAt, sealPockets, passDoors, type Zone, type Building } from '../../apps/web/src/zone.ts';
import { interactive, buildingName } from '../../apps/web/src/names.ts';

const here = dirname(fileURLToPath(import.meta.url));
const DIR = resolve(here, '../../apps/web/public/zones');
const dry = process.argv.includes('--dry');

type Raw = { id: string; W: number; H: number; codes: string; types: string[]; tiles: string; buildings: Record<string, unknown>[]; edges?: { i0: number; j0: number; i1: number; j1: number }; city?: string };
const files = readdirSync(DIR).filter((f) => f.endsWith('.json'));
const raws = new Map<string, Raw>(), zs = new Map<string, Zone>();
for (const f of files) {
  const txt = readFileSync(`${DIR}/${f}`, 'utf8');
  const raw = JSON.parse(txt) as Raw;
  if (!raw.city && !raw.id?.startsWith('bkk')) continue;
  raws.set(raw.id, raw);
}
/** 지도 자료(raw)를 게임처럼 푼다: 갇힌 틈을 막은 뒤 문을 다시 고른다 */
function redecode() { for (const [id, raw] of raws) { const z = decodeZone(JSON.parse(JSON.stringify(raw))); sealPockets(z); passDoors(z); zs.set(id, z); } }
redecode();
const visibleDoor = (z: Zone, b: Building) => !!b.viaSpot || !!(b.fr ? b.frDoor : doorBay(z, b));
const named = (b: Building) => interactive(b) && !b.foot && b.cat !== 'ujusae';
/** 문을 보일 수 없는 이름 있는 건물 */
function stuck(z: Zone): number[] {
  const out: number[] = [];
  z.buildings.forEach((b, k) => { if (named(b) && !b.noDoor && !visibleDoor(z, b)) out.push(k); }); // 문 앞 칸이 아예 없는 건물도
  return out;
}
const kinds = (b: Building) => new Set(((b as { pois?: { t: string }[] }).pois ?? []).map((p) => p.t));
/** 같은 가게가 다른 곳에 보이는 문을 가졌나 — 이웃 구역(경계에 걸친 같은 건물) 또는 같은 구역(큰 몰을 나눈 다른 조각 · 그 조각이 이 조각의 업종을 다 가졌을 때) */
function twinElsewhere(id: string, b: Building): string | null {
  const nm = buildingName(b, 'en');
  if (!nm) return null;
  const mine = kinds(b);
  for (const [id2, z2] of zs) {
    for (const b2 of z2.buildings) {
      if (b2 === b || buildingName(b2, 'en') !== nm || !visibleDoor(z2, b2)) continue;
      if (id2 !== id && b2.w === b.w && b2.d === b.d) return `${id2}:${b2.i0},${b2.j0}`;
      if (id2 === id && [...mine].every((t) => kinds(b2).has(t))) return `${id2}:${b2.i0},${b2.j0} (같은 건물 다른 조각)`;
    }
  }
  return null;
}
const ownerOf = (z: Zone) => { const o = new Int32Array(z.W * z.H).fill(-1); z.buildings.forEach((b, k) => { if (b.foot) return; for (let j = Math.max(0, b.j0); j < Math.min(z.H, b.j0 + b.d); j++) for (let i = Math.max(0, b.i0); i < Math.min(z.W, b.i0 + b.w); i++) o[j * z.W + i] = k; }); return o; };
const inside = (z: Zone, i: number, j: number) => { const e = z.edges; return i >= 0 && j >= 0 && i < z.W && j < z.H && (!e || (i >= e.i0 && i < e.i1 && j >= e.j0 && j < e.j1)); };
/** 보이는 두 면의 바로 앞 칸 */
const faceTiles = (b: Building) => { const r: ['left' | 'right', number, number][] = []; for (let i = b.i0; i < b.i0 + b.w; i++) r.push(['left', i, b.j0 + b.d]); for (let j = b.j0; j < b.j0 + b.d; j++) r.push(['right', b.i0 + b.w, j]); return r; };

/** 1) 앞길 내기: 보이는 면 앞 칸에서 빈 땅만 지나 걸을 수 있는 칸까지 가장 짧은 길 */
function carvePath(z: Zone, owner: Int32Array, b: Building): { face: 'left' | 'right'; cells: number[] } | null {
  const carvable = (i: number, j: number) => inside(z, i, j) && owner[j * z.W + i] < 0 && ['void', 'block'].includes(tileAt(z, i, j)) && !z.props.some((p) => p.i === i && p.j === j);
  let best: { face: 'left' | 'right'; cells: number[] } | null = null;
  for (const [face, i, j] of faceTiles(b)) {
    if (!carvable(i, j)) continue;
    // 너비 우선: 빈 땅만 지나 · 걸을 수 있는 칸에 닿으면 끝
    const prev = new Map<number, number>([[j * z.W + i, -1]]);
    let q = [j * z.W + i], hit = -1;
    for (let step = 0; step < 6 && q.length && hit < 0; step++) {
      const nq: number[] = [];
      for (const c of q) {
        const ci = c % z.W, cj = Math.floor(c / z.W);
        for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const ni = ci + di, nj = cj + dj, n = nj * z.W + ni;
          if (prev.has(n) || !inside(z, ni, nj)) continue;
          if (!z.blocked[n]) { prev.set(n, c); hit = c; break; }
          if (carvable(ni, nj)) { prev.set(n, c); nq.push(n); }
        }
        if (hit >= 0) break;
      }
      q = nq;
    }
    if (hit < 0) continue;
    const cells: number[] = []; for (let c = hit; c >= 0; c = prev.get(c)!) cells.push(c);
    if (!best || cells.length < best.cells.length) best = { face, cells };
  }
  return best;
}

/** 3) 가게를 옮길 곳: 이름 없는 건물 가운데 보이는 면 바로 앞이 걸을 수 있는 곳 — 같은 덩어리 · 가까움 · 비슷한 크기 */
function moveTarget(z: Zone, owner: Int32Array, a: Building, ka: number, taken: Set<number>, raw: Raw): { k: number; face: 'left' | 'right'; s: number } | null {
  // 같은 덩어리: 맞닿은 건물 (4겹까지)
  const clump = new Map<number, number>([[ka, 0]]);
  let ring = [ka];
  for (let d = 1; d <= 4; d++) {
    const nx: number[] = [];
    for (const k of ring) { const b = z.buildings[k]; for (let j = b.j0 - 1; j <= b.j0 + b.d; j++) for (let i = b.i0 - 1; i <= b.i0 + b.w; i++) { if (i < 0 || j < 0 || i >= z.W || j >= z.H) continue; const o = owner[j * z.W + i]; if (o >= 0 && !clump.has(o)) { clump.set(o, d); nx.push(o); } } }
    ring = nx;
  }
  const fronts = new Map<number, number>(); z.buildings.forEach((b, k) => { const f = buildingFront(z, b); if (f && interactive(b)) fronts.set(f[1] * z.W + f[0], k); }); // 이름 있는 건물의 문 앞 칸 (겹치지 않게)
  const acx = a.i0 + a.w / 2, acy = a.j0 + a.d / 2, aA = a.w * a.d;
  let best: { k: number; face: 'left' | 'right'; s: number } | null = null;
  z.buildings.forEach((t, k) => {
    if (k >= raw.buildings.length) return;
    const rt = raw.buildings[k] as { pois?: unknown[]; sign?: string; lmk?: string; noDoor?: number };
    if (k === ka || taken.has(k) || rt.pois?.length || rt.sign || rt.lmk || rt.noDoor) return;
    if (interactive(t) || t.foot || t.hut || t.citytop || t.mafia || t.cat === 'ujusae' || ['home', 'estate', 'worship', 'billboard', 'loan', 'parking'].includes(t.cat ?? '')) return;
    if (t.w * t.d < 2) return;
    for (const face of ['left', 'right'] as const) {
      const s0 = t.sign; t.sign = face; const f = buildingFront(z, t); t.sign = s0;
      if (!f || (fronts.get(f[1] * z.W + f[0]) ?? k) !== k) continue;
      const on = face === 'left' ? f[1] === t.j0 + t.d && f[0] >= t.i0 && f[0] < t.i0 + t.w : f[0] === t.i0 + t.w && f[1] >= t.j0 && f[1] < t.j0 + t.d;
      if (!on || !inside(z, f[0], f[1])) continue;
      const dist = Math.abs(f[0] + 0.5 - acx) + Math.abs(f[1] + 0.5 - acy);
      const cl = clump.get(k);
      if (aA >= 40 && t.w * t.d < aA / 3) continue; // 큰 가게(몰 · 호텔)는 작은 건물로 옮기지 않는다
      const s = dist + 4 * Math.abs(Math.log2((t.w * t.d) / aA)) + (cl !== undefined ? -12 + cl * 2 : 0);
      if (dist <= 32 && (!best || s < best.s)) best = { k, face, s };
    }
  });
  return best;
}

/** 같은 이름(같은 몰 · 호텔)의 다른 조각 가운데 보이는 문이 있는 가장 가까운 것 */
function sibling(z: Zone, a: Building, ka: number): { k: number; b: Building } | null {
  const nm = buildingName(a, 'en'); if (!nm) return null;
  let best: { k: number; b: Building; d: number } | null = null;
  z.buildings.forEach((b, k) => { if (k === ka || buildingName(b, 'en') !== nm || !visibleDoor(z, b)) return; const d = Math.abs(b.i0 + b.w / 2 - a.i0 - a.w / 2) + Math.abs(b.j0 + b.d / 2 - a.j0 - a.d / 2); if (d <= 40 && (!best || d < best.d)) best = { k, b, d }; });
  return best;
}
/** 맞닿은(한 겹) 길가 조각 가운데 대표 가게가 이름 없는 같은 업종(몰 등)인 것 */
function genericNeighbor(z: Zone, owner: Int32Array, a: Building, ka: number, raw: Raw): { k: number; b: Building } | null {
  const mine = kinds(a); const seen = new Set<number>();
  for (let j = a.j0 - 1; j <= a.j0 + a.d; j++) for (let i = a.i0 - 1; i <= a.i0 + a.w; i++) { if (i < 0 || j < 0 || i >= z.W || j >= z.H) continue; const o = owner[j * z.W + i]; if (o >= 0 && o !== ka) seen.add(o); }
  for (const k of seen) {
    const b = z.buildings[k], p0 = ((raw.buildings[k] as { pois?: Poi[] }).pois ?? [])[0];
    if (p0 && !p0.n && mine.has(p0.t) && visibleDoor(z, b)) return { k, b };
  }
  return null;
}
/** 줄 맞추기: 보이는 면을 한 칸 안으로 — 그 줄이 옆 건물(맞닿은)의 보이는 면 줄과 같고, 비운 칸이 걸을 수 있는 칸에 닿을 때 */
function trimToRow(z: Zone, owner: Int32Array, a: Building, ka: number): { face: 'left' | 'right'; cells: number[] } | null {
  const ok = (i: number, j: number) => inside(z, i, j) && !z.blocked[j * z.W + i];
  if (a.d >= 2) { // 왼쪽 면(+j)을 j0+d-1 줄로
    const row = a.j0 + a.d - 1, line = row; // 새 면 앞 칸 줄 = row
    const nb = [owner[row * z.W + a.i0 - 1], owner[row * z.W + a.i0 + a.w]].filter((o) => o >= 0 && o !== ka).map((o) => z.buildings[o]);
    const aligned = nb.some((b) => b.j0 + b.d === line && visibleDoor(z, b)) || [a.i0 - 1, a.i0 + a.w].some((i) => ok(i, row));
    const cells: number[] = []; for (let i = a.i0; i < a.i0 + a.w; i++) cells.push(row * z.W + i);
    const touch = [a.i0 - 1, a.i0 + a.w].some((i) => ok(i, row));
    if (aligned && touch && cells.every((c) => owner[c] === ka)) return { face: 'left', cells };
  }
  if (a.w >= 2) { // 오른쪽 면(+i)을 i0+w-1 줄로
    const col = a.i0 + a.w - 1;
    const nb = [owner[(a.j0 - 1) * z.W + col], owner[(a.j0 + a.d) * z.W + col]].filter((o) => o >= 0 && o !== ka).map((o) => z.buildings[o]);
    const aligned = nb.some((b) => b.i0 + b.w === col && visibleDoor(z, b)) || [a.j0 - 1, a.j0 + a.d].some((j) => ok(col, j));
    const cells: number[] = []; for (let j = a.j0; j < a.j0 + a.d; j++) cells.push(j * z.W + col);
    const touch = [a.j0 - 1, a.j0 + a.d].some((j) => ok(col, j));
    if (aligned && touch && cells.every((c) => owner[c] === ka)) return { face: 'right', cells };
  }
  return null;
}

let nCarve = 0, nEdge = 0, nMove = 0, nLeft = 0, nMerge = 0, nTrim = 0;
type Poi = { t: string; n?: string };
const report: string[] = [];
/** open: 길을 여는 고침만 (앞길 · 줄 맞춤 · 합치기 · 구역 밖) — 다른 건물의 갇힌 틈이 열릴 수 있어 먼저 다 돌린다 · final: 옮기기 · 문 없애기 */
function pass(phase: 'open' | 'final'): number {
let changed = 0;
for (const [id, z] of zs) {
  const raw = raws.get(id)!;
  if (raw.buildings.length > z.buildings.length) throw new Error(`${id}: 건물 수가 다르다`);
  const NR = raw.buildings.length; // 뉴욕 푸드트럭처럼 풀 때 덧붙는 건물은 뒤에 — 지도 자료의 건물만
  const list = stuck(z).filter((k) => k < NR);
  if (!list.length) continue;
  const owner = ownerOf(z);
  let tiles = raw.tiles.split('');
  const codeOf = (t: string) => { let k = raw.types.indexOf(t); if (k < 0) { raw.types.push(t); raw.codes += String.fromCharCode(97 + raw.types.length); k = raw.types.length - 1; } return raw.codes[k]; };
  const taken = new Set<number>();
  for (const k of list) {
    const a = z.buildings[k], nm = buildingName(a, 'ko'), rb = raw.buildings[k] as Record<string, unknown>;
    const P = (rb as { pois?: Poi[] }).pois;
    if (!P?.length) { if (phase === 'final') { nLeft++; report.push(`${id} #${k} ${nm}: (지도 자료에 가게가 없다 — 실행 중에 붙는 이름) 그대로`); } continue; }
    // 1) 앞길 내기
    const cv = carvePath(z, owner, a);
    if (cv) {
      const w = codeOf('walk');
      for (const c of cv.cells) tiles[c] = w;
      if (!rb.sign) rb.sign = cv.face;
      nCarve++; changed++; report.push(`${id} #${k} ${nm}: 앞길 ${cv.cells.length}칸 (${cv.face})`);
      continue;
    }
    // 2) 구역 밖 건물 · 이웃 구역에 같은 건물 → 문 없음 (간판은 그대로)
    const e = z.edges, outside = !!e && (a.i0 >= e.i1 || a.j0 >= e.j1 || a.i0 + a.w <= e.i0 || a.j0 + a.d <= e.j0);
    const straddle = !!e && !outside && (a.i0 < e.i0 || a.j0 < e.j0 || a.i0 + a.w > e.i1 || a.j0 + a.d > e.j1); // 구역 끝에 걸친 건물 — 줄여 맞추지 않고 안쪽으로 옮긴다
    const twin = twinElsewhere(id, a);
    if (outside || (phase === 'final' && twin && !twin.endsWith('조각)'))) { rb.noDoor = 1; nEdge++; changed++; report.push(`${id} #${k} ${nm}: ${outside ? '구역 밖(걸을 수 없는 둘레 너머) 건물' : '이웃 구역 건물'} → 문 없음${twin ? ` (문은 ${twin})` : ''}`); continue; }
    // 3) 같은 이름의 다른 조각(큰 몰 · 호텔을 나눈 것)에 보이는 문이 있으면 그 조각에 합친다 (없는 업종만 덧붙인다)
    const sib = sibling(z, a, k);
    if (sib) {
      const rs = raw.buildings[sib.k] as { pois?: Poi[] };
      const has = new Set((rs.pois ?? []).map((p) => `${p.t}|${p.n ?? ''}`));
      const add = P.filter((p) => !has.has(`${p.t}|${p.n ?? ''}`));
      rs.pois = [...(rs.pois ?? []), ...add]; delete rb.pois; delete rb.sign;
      (rs as { movedFrom?: number[] }).movedFrom ??= [a.i0, a.j0];
      nMerge++; changed++; report.push(`${id} #${k} ${nm}: 같은 건물의 길가 조각 #${sib.k} (${sib.b.i0},${sib.b.j0})에 합침 (+${add.length})`);
      continue;
    }
    // 4) 맞닿은 길가 조각의 이름 없는 대표 가게(예: 몰)와 업종이 같으면 — 그 조각의 간판을 이 가게로 (앞에 놓는다)
    const lead = genericNeighbor(z, owner, a, k, raw);
    if (lead) {
      const rs = raw.buildings[lead.k] as { pois?: Poi[]; sign?: string };
      const own = rs.pois ?? [], keys = new Set(P.map((p) => `${p.t}|${p.n ?? ''}`));
      rs.pois = [...P, ...own.filter((p) => !keys.has(`${p.t}|${p.n ?? ''}`))]; delete rb.pois; delete rb.sign;
      (rs as { movedFrom?: number[] }).movedFrom = [a.i0, a.j0];
      nMerge++; changed++; report.push(`${id} #${k} ${nm}: 맞닿은 길가 조각 #${lead.k} (${lead.b.i0},${lead.b.j0})의 간판으로`);
      continue;
    }
    // 5) 줄 맞추기: 옆 건물들의 보이는 면과 한 줄이 되게 한 칸 줄이고 그 칸을 보도로 (상가 줄에서 혼자 한 칸 깊던 건물)
    const tr = straddle ? null : trimToRow(z, owner, a, k);
    if (tr) {
      const w = codeOf('walk');
      for (const c of tr.cells) tiles[c] = w;
      if (tr.face === 'left') rb.d = a.d - 1; else rb.w = a.w - 1;
      rb.sign = tr.face;
      nTrim++; changed++; report.push(`${id} #${k} ${nm}: 한 칸 줄여 옆 건물과 줄 맞춤 (${tr.face} · 보도 ${tr.cells.length}칸)`);
      continue;
    }
    if (phase === 'open') continue;
    // 6) 가게 옮기기
    const t = moveTarget(z, owner, a, k, taken, raw);
    if (!t && straddle) { rb.noDoor = 1; nEdge++; report.push(`${id} #${k} ${nm}: 구역 끝에 걸친 건물 · 안쪽에 옮길 곳 없음 → 문 없음`); continue; }
    if (!t) { nLeft++; report.push(`${id} #${k} ${nm}: 옮길 곳 없음`); continue; }
    taken.add(t.k);
    const rt = raw.buildings[t.k] as Record<string, unknown>, tb = z.buildings[t.k];
    rt.pois = rb.pois; delete rb.pois; delete rb.sign;
    rt.sign = t.face;
    if (typeof rb.cat === 'string' && !['generic', 'block'].includes(rb.cat)) rt.cat = rb.cat;
    rt.movedFrom = [a.i0, a.j0];
    nMove++; report.push(`${id} #${k} ${nm} (${a.i0},${a.j0} ${a.w}×${a.d}) → #${t.k} (${tb.i0},${tb.j0} ${tb.w}×${tb.d} ${t.face}) 점수 ${t.s.toFixed(1)}`);
  }
  raw.tiles = tiles.join('');
}
return changed;
}
for (let n = 0; n < 6 && pass('open') > 0; n++) redecode();
pass('final');
if (!dry) for (const [id, raw] of raws) writeFileSync(`${DIR}/${id}.json`, JSON.stringify(raw));
for (const r of report) console.log(r);
console.log(`앞길 ${nCarve} · 문 없음 ${nEdge} · 합침 ${nMerge} · 줄 맞춤 ${nTrim} · 옮김 ${nMove} · 남음 ${nLeft}${dry ? ' (--dry: 쓰지 않음)' : ''}`);
