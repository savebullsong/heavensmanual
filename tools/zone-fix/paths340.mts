/**
 * 340차 지도 고치기: 큰길이 코앞인데 벽 하나 때문에 온 동네를 돌아야 닿던 문 — 가장 얇은 벽에 두 칸(6m) 너비의 샛길을 낸다.
 *   (샹젤리제의 구둣가게 'Bottier Colombe'는 큰길에서 14칸인데 걸어서 152칸이었다. 진짜 샹젤리제의 블록에도 큰길과 뒷길을 잇는 아케이드가 여럿 뚫려 있다)
 *   npx tsx tools/zone-fix/paths340.mts [--dry] [구역…]      apps/web/public/zones 의 JSON 을 고쳐 쓴다 · 다시 돌려도 된다 (남은 것만)
 *
 * 나쁜 문 = 가까운 큰길(찻길)까지 걸어서 − 직선 > LIM. 벽마다 '뚫으면 줄어드는 걸음의 합'이 가장 큰 곳부터 하나씩.
 * 뚫린 건물은 둘로 나뉜다: 문이 있는 쪽이 원래 건물(번호 · 가게 그대로 — 자리가 바뀌면 movedFrom), 남은 쪽은 문 없는 이름 없는 건물(noDoor)로 맨 뒤에.
 */
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { decodeZone, buildingFront, tileAt, sealPockets, passDoors, walkable, type Zone, type Building } from '../../apps/web/src/zone.ts';
import { interactive, buildingName } from '../../apps/web/src/names.ts';
import { designateHomes } from '../../apps/web/src/home.ts';
const DIR = resolve(dirname(fileURLToPath(import.meta.url)), '../../apps/web/public/zones');
const dry = process.argv.includes('--dry'), only = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const LIM = 38, MAXLEN = 13, WD = 2, MAXCUT = 9;
type RawB = Building & { pois?: { t: string; n?: string }[]; movedFrom?: number[]; noDoor?: number; lmk?: string; foot?: unknown; fr?: number };
type Raw = { id: string; W: number; H: number; codes: string; types: string[]; tiles: string; buildings: RawB[]; city?: string; passages?: number[][] };
const D8: [number, number, number][] = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.42], [1, -1, 1.42], [-1, 1, 1.42], [-1, -1, 1.42]];
const open = (raw: Raw): Zone => { const z = decodeZone(JSON.parse(JSON.stringify(raw))); designateHomes(z); sealPockets(z); passDoors(z); return z; }; // 분양하는 집(estate)은 가르지 않게 먼저 정해 둔다
/** 여러 곳에서 한꺼번에 재는 걸음 (모서리를 깎아 지나가지 않는다) */
function field(z: Zone, src: number[]): Float32Array {
  const dist = new Float32Array(z.W * z.H).fill(1e9), B: number[][] = [src.slice()]; for (const s of src) dist[s] = 0;
  for (let q = 0; q < B.length; q++) for (const n of B[q] ?? []) {
    if (Math.floor(dist[n]) < q) continue; const i = n % z.W, j = (n / z.W) | 0;
    for (const [di, dj, c] of D8) { const a = i + di, b = j + dj; if (!walkable(z, a, b) || (di && dj && (!walkable(z, a, j) || !walkable(z, i, b)))) continue; const m = b * z.W + a, d = dist[n] + c; if (d < dist[m] - 0.01) { dist[m] = d; const h = Math.floor(d); while (B.length <= h) B.push([]); B[h].push(m); } }
  }
  return dist;
}
interface Bad { k: number; n: string; at: [number, number]; e: number; p: number }
function survey(z: Zone): { bad: Bad[]; F: Float32Array; doors: number } {
  const main: number[] = []; for (let n = 0; n < z.W * z.H; n++) { const t = tileAt(z, n % z.W, (n / z.W) | 0); if ((t === 'road' || t === 'cross') && !z.blocked[n]) main.push(n); }
  const F = field(z, main), bad: Bad[] = []; let doors = 0;
  z.buildings.forEach((b0, k) => { const b = b0 as RawB;
    if (!interactive(b) || b.noDoor || b.foot) return; const f = buildingFront(z, b); if (!f) return; doors++;
    let e = 1e9; for (const m of main) { const d = Math.hypot((m % z.W) - f[0], ((m / z.W) | 0) - f[1]); if (d < e) e = d; }
    const quick = F[f[1] * z.W + f[0]]; if (quick - e <= 4) return;
    const dist = field(z, [f[1] * z.W + f[0]]); let p = 1e9; for (const m of main) if (dist[m] < p && Math.hypot((m % z.W) - f[0], ((m / z.W) | 0) - f[1]) < e + 8) p = dist[m];
    if (p - e > LIM) bad.push({ k, n: buildingName(b, 'en') || b.cat, at: f, e, p });
  });
  return { bad: bad.sort((a, b) => b.p - b.e - a.p + a.e), F, doors };
}
interface Cut { hz: boolean; a: number; c0: number; c1: number; gain: number; bs: number[]; keep: Map<number, 0 | 1> } // hz: i를 따라 뚫는다 · a = 줄(폭 WD) · c0..c1 = 벽의 칸
function cuts(raw: Raw, z: Zone, bad: Bad[], F: Float32Array): Cut | null {
  const { W, H } = z, own = new Int32Array(W * H).fill(-1);
  z.buildings.forEach((b, k) => { for (let j = Math.max(0, b.j0); j < Math.min(H, b.j0 + b.d); j++) for (let i = Math.max(0, b.i0); i < Math.min(W, b.i0 + b.w); i++) own[j * W + i] = k; });
  const prop = new Set(z.props.map((p) => p.j * W + p.i)), nB = raw.buildings.length;
  const cells = (hz: boolean, a: number, c: number) => Array.from({ length: WD }, (_, q) => (hz ? [c, a + q] : [a + q, c]) as [number, number]);
  const okB = (k: number) => { const b = z.buildings[k] as RawB; return k < nB && !b.lmk && !b.foot && !['ujusae', 'home', 'landmark', 'estate', 'foodtruck'].includes(b.cat) && !(b as { hut?: unknown }).hut; };
  let best: Cut | null = null; const D = new Map<number, Float32Array>(); // 문마다 (나쁜 문 → 온 구역)
  for (const b of bad) D.set(b.k, field(z, [b.at[1] * W + b.at[0]]));
  for (const hz of [true, false]) for (let a = 1; a < (hz ? H : W) - WD - 1; a++) for (let c = 1; c < (hz ? W : H) - 3; c++) {
    if (!cells(hz, a, c).every(([i, j]) => walkable(z, i, j)) || !cells(hz, a, c + 1).some(([i, j]) => !walkable(z, i, j))) continue;
    let e = c + 1, fine = true; const bs = new Set<number>();
    for (; e <= c + MAXLEN + 1 && e < (hz ? W : H) - 1; e++) {
      const cs = cells(hz, a, e); if (cs.every(([i, j]) => walkable(z, i, j))) break;
      for (const [i, j] of cs) { const n = j * W + i, k = own[n]; if (k >= 0) { if (!okB(k)) fine = false; else bs.add(k); } else if (!walkable(z, i, j) && (prop.has(n) || !['void', 'lot', 'block', 'walk', 'soi'].includes(tileAt(z, i, j)))) fine = false; }
      if (!fine) break;
    }
    if (!fine || e > c + MAXLEN + 1 || e >= (hz ? W : H) - 1 || !bs.size) continue;
    const A = cells(hz, a, c), E = cells(hz, a, e), id = ([i, j]: [number, number]) => j * W + i, fa = Math.min(...A.map((x) => F[id(x)])), fe = Math.min(...E.map((x) => F[id(x)])), L = e - c;
    if (Math.abs(fa - fe) < L + 14) continue;
    const far = fa > fe ? A : E, near = Math.min(fa, fe); let gain = 0;
    for (const b of bad) { const d = D.get(b.k)!, np = Math.min(...far.map((x) => d[id(x)])) + L + near; if (np < b.p - 6) gain += Math.min(200, b.p) - np; }
    if (gain <= 0) continue;
    // 나뉘는 건물: 문이 있는 쪽이 제법 남아야 한다
    const keep = new Map<number, 0 | 1>(); let cost = L * 1.5, bad2 = false;
    let helped = 0; for (const b of bad) { const d = D.get(b.k)!, np = Math.min(...far.map((x) => d[id(x)])) + L + near; if (np < b.p - 25) helped++; }
    for (const k of bs) { const b = z.buildings[k] as RawB; if (interactive(b) && !b.noDoor && (helped < 2 || b.pois?.some((q) => ['mall', 'department_store', 'police', 'hospital', 'school', 'place_of_worship'].includes(q.t) || (q.t === 'hotel' && helped < 5)))) { bad2 = true; break; } // 이름 있는 건물은 둘 넘는 문을 살릴 때만 · 큰 몰은 가르지 않는다 · 호텔 조각은 다섯 넘게 살릴 때만
      const lo = a - (hz ? b.j0 : b.i0), hi = (hz ? b.j0 + b.d : b.i0 + b.w) - (a + WD), len = hz ? b.w : b.d, nm = interactive(b) && !b.noDoor;
      if (nm) { const f = buildingFront(z, b); let s: 0 | 1 = lo >= hi ? 0 : 1; if (f) { const v = hz ? f[1] : f[0]; if (v >= a && v < a + WD) { bad2 = true; break; } s = v < a ? 0 : 1; } const r = s ? hi : lo; if (r < 3 || r * len < 12) { bad2 = true; break; } keep.set(k, s); cost += 9; }
      else { if (lo <= 0 && hi <= 0) cost += 6; keep.set(k, lo >= hi ? 0 : 1); }
      if ((lo > 0 && lo < 2) || (hi > 0 && hi < 2)) cost += 3;
    }
    if (bad2) continue;
    const g = gain - cost * (1 + bad.length * 0.15); if (g > 0 && (!best || g > best.gain)) best = { hz, a, c0: c + 1, c1: e - 1, gain: g, bs: [...bs], keep };
  }
  return best;
}
function carve(raw: Raw, c: Cut) {
  const t = raw.tiles.split(''), w = raw.codes[raw.types.indexOf('walk')], put = (i: number, j: number) => { if (i >= 0 && j >= 0 && i < raw.W && j < raw.H) t[j * raw.W + i] = w; };
  for (let x = c.c0; x <= c.c1; x++) for (let q = 0; q < WD; q++) c.hz ? put(x, c.a + q) : put(c.a + q, x);
  for (const k of c.bs) {
    const b = raw.buildings[k], o = { i0: b.i0, j0: b.j0, w: b.w, d: b.d }, s = c.keep.get(k)!;
    const part = (hi: 0 | 1) => c.hz ? (hi ? { i0: o.i0, w: o.w, j0: c.a + WD, d: o.j0 + o.d - c.a - WD } : { i0: o.i0, w: o.w, j0: o.j0, d: c.a - o.j0 }) : (hi ? { j0: o.j0, d: o.d, i0: c.a + WD, w: o.i0 + o.w - c.a - WD } : { j0: o.j0, d: o.d, i0: o.i0, w: c.a - o.i0 });
    const A = part(s), R = part(s ? 0 : 1);
    if (A.w >= 1 && A.d >= 1) { Object.assign(b, A); if ((A.i0 !== o.i0 || A.j0 !== o.j0) && b.pois?.length && !b.movedFrom) b.movedFrom = [o.i0, o.j0]; }
    if (R.w >= 2 && R.d >= 2) { const { pois: _p, movedFrom: _m, sign: _s, ...rest } = b as RawB & { sign?: string }; raw.buildings.push({ ...rest, ...R, cat: b.cat === 'shop' || b.cat === 'restaurant' ? ('generic' as never) : b.cat, noDoor: 1 } as RawB); }
    else for (let j = R.j0; j < R.j0 + R.d; j++) for (let i = R.i0; i < R.i0 + R.w; i++) put(i, j);
  }
  raw.tiles = t.join(''); (raw.passages ??= []).push(c.hz ? [c.c0, c.a, c.c1, c.a + WD - 1] : [c.a, c.c0, c.a + WD - 1, c.c1]);
}
for (const f of readdirSync(DIR).filter((x) => x.endsWith('.json') && (!only.length || only.some((o) => x.includes(o))))) {
  const txt = readFileSync(`${DIR}/${f}`, 'utf8'), raw = JSON.parse(txt) as Raw; let z = open(raw), s = survey(z), n = 0; const first = s;
  if (!s.bad.length) continue;
  console.log(`\n${raw.id}: 문 ${s.doors} · 돌아가야 하는 문 ${s.bad.length}`);
  while (s.bad.length && n < MAXCUT) {
    const c = cuts(raw, z, s.bad, s.F); if (!c) break; const save = JSON.stringify(raw); carve(raw, c); const z2 = open(raw), s2 = survey(z2);
    if (s2.doors < s.doors || s2.bad.length > s.bad.length) { console.log('   (문이 줄거나 나빠져 그만둔다)', c.hz, c.a, c.c0, c.c1); Object.assign(raw, JSON.parse(save)); break; }
    n++; console.log(`   샛길 ${n}: ${c.hz ? 'i' : 'j'} ${c.c0}~${c.c1} · 줄 ${c.a} (벽 ${c.c1 - c.c0 + 1}칸 · 건물 ${c.bs.map((k) => `${k}${buildingName(z.buildings[k], 'en') ? ' ' + buildingName(z.buildings[k], 'en') : ''}`).join(', ')}) → 남은 문 ${s2.bad.length}`); z = z2; s = s2;
  }
  for (const b of first.bad) { const fr = buildingFront(z, z.buildings[b.k]); const F1 = survey1(z, b.k); console.log(`     ${b.n}: 직선 ${Math.round(b.e)} · 걸어서 ${b.p > 1e8 ? '못 감' : Math.round(b.p)} → ${F1 > 1e8 ? '못 감' : Math.round(F1)}${fr && (fr[0] !== b.at[0] || fr[1] !== b.at[1]) ? ` (문 ${b.at} → ${fr})` : ''}`); }
  if (!dry && n) writeFileSync(`${DIR}/${f}`, JSON.stringify(raw) + (txt.endsWith('\n') ? '\n' : ''));
}
function survey1(z: Zone, k: number): number { const f = buildingFront(z, z.buildings[k]); if (!f) return 1e9; const d = field(z, [f[1] * z.W + f[0]]); let e = 1e9, p = 1e9; const M: number[] = []; for (let n = 0; n < z.W * z.H; n++) { const t = tileAt(z, n % z.W, (n / z.W) | 0); if ((t === 'road' || t === 'cross') && !z.blocked[n]) { M.push(n); e = Math.min(e, Math.hypot((n % z.W) - f[0], ((n / z.W) | 0) - f[1])); } } for (const n of M) if (d[n] < p && Math.hypot((n % z.W) - f[0], ((n / z.W) | 0) - f[1]) < e + 8) p = d[n]; return p; }
