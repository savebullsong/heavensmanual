// 183차 오한: 추운 지옥 층(기온이 0°C 아래로 내려가는 층)은 어디에 서 있든 오한의 제한 시간(15초) 안에 불 곁으로 갈 수 있어야 한다.
// 지도의 불(모닥불 · 화로 · 장작더미 · 불타는 나무 · 대장간 · 마을 울타리 안)에서 걸어서 22칸(약 10초)이 넘는 곳마다
// 바닥 모닥불을 하나씩 더 놓는다 — 지도가 정해지면 늘 같은 자리 (모든 기기에서 같다). 길은 막지 않는다 (서버 길 찾기와 어긋나지 않게)
import { walkable, type Zone } from './zone.ts';

/** 불 곁으로 치는 소품과 그 둘레 (world.ts heatSpots와 같다) */
export const HOT_PROPS: Record<string, number> = { bonfire: 3.4, pyre: 3.4, campfire: 2.6, forge: 2.6, anvil: 2.6, burntree: 2.6, burncorpse: 2.6 };
/** 걸어서 이 칸 수 안에 불이 있어야 한다 */
export const WARM_REACH = 22;
const ADDED_R = HOT_PROPS.campfire;
const cache = new Map<string, [number, number][]>();
/** 미리 셈해 둔 자리 (층 → 지도 서명 · 자리) — 들어설 때 0.3~0.6초 멈추지 않게. 지도가 바뀌어 서명이 다르면 그때 셈한다 (tools: warmFires를 다시 돌려 고친다) */
const TABLE: Record<number, { sig: string; f: [number, number][] }> = { 6: { sig: '177x177:2387:19196', f: [[94,39],[47,31],[42,72],[86,19],[137,167],[39,86],[142,114],[38,118],[50,133],[150,80],[60,71],[118,125],[36,48]] }, 7: { sig: '177x177:793:21104', f: [[130,18],[64,29],[121,37],[55,46],[36,77],[109,77],[152,87],[47,102],[116,102],[153,100],[90,104],[130,126],[31,129],[90,127],[125,149],[59,148],[78,150],[77,24],[104,129],[76,57],[107,45],[138,106],[77,45],[50,126],[91,84],[97,27],[99,109],[71,136],[134,87],[101,140],[108,148]] }, 8: { sig: '177x177:3737:21143', f: [[48,67],[61,62],[55,103],[55,153],[62,52],[87,57],[141,129],[119,51],[151,103],[37,84],[130,167],[110,45],[151,76],[79,23]] }, 9: { sig: '177x177:2359:18917', f: [[37,43],[79,43],[122,18],[136,118],[55,162],[106,142],[144,35],[99,38],[110,108],[146,89],[73,163]] }, 12: { sig: '177x177:3029:20073', f: [[130,42],[148,56],[47,163],[46,43],[37,54],[45,120],[104,41],[125,56],[110,69],[109,104],[138,77]] }, 13: { sig: '177x177:1465:19763', f: [[105,151],[86,52],[109,107],[64,38],[109,126],[114,47],[87,44],[66,151],[130,45],[22,100],[121,167],[120,88]] } };
export function zoneSig(z: Zone): string { let b = 0; for (const v of z.blocked) b += v; return `${z.W}x${z.H}:${z.props.length}:${b}`; }

/** 더 놓을 모닥불 자리 [i, j] (지도마다 한 번 셈한다) */
export function warmFires(z: Zone): [number, number][] {
  const hit = cache.get(z.id);
  if (hit) return hit;
  const tb = z.hell && !z.interior ? TABLE[z.hell.floor] : undefined;
  if (tb && tb.sig === zoneSig(z) && tb.f.every(([i, j]) => walkable(z, i, j))) { cache.set(z.id, tb.f); return tb.f; }
  const W = z.W, H = z.H, key = (i: number, j: number) => j * W + i;
  const ok = (i: number, j: number) => i >= 0 && j >= 0 && i < W && j < H && walkable(z, i, j);
  const NB = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]] as const;
  const step = (k: number, fn: (a: number) => void) => {
    const i = k % W, j = (k / W) | 0;
    for (const [di, dj] of NB) {
      const a = i + di, b = j + dj;
      if (!ok(a, b) || (di && dj && (!ok(i + di, j) || !ok(i, j + dj)))) continue;
      fn(key(a, b));
    }
  };
  const walk: number[] = [];
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (ok(i, j)) walk.push(key(i, j));
  // 서른 칸이 안 되는 갇힌 덩어리(벽 사이 틈)는 뺀다
  const comp = new Int32Array(W * H).fill(-1), size: number[] = [];
  for (const k of walk) {
    if (comp[k] >= 0) continue;
    const c = size.length, q = [k]; comp[k] = c;
    for (let h = 0; h < q.length; h++) step(q[h], (a) => { if (comp[a] < 0) { comp[a] = c; q.push(a); } });
    size.push(q.length);
  }
  const hot: [number, number, number][] = [];
  for (const p of z.props) { const r = HOT_PROPS[p.kind]; if (r) hot.push([p.i + 0.5, p.j + 0.5, r]); }
  const rs = z.hell?.rest;
  const added: [number, number][] = [];
  for (let it = 0; it < 48; it++) {
    const dist = new Int32Array(W * H).fill(-1), q: number[] = [];
    const all = [...hot, ...added.map(([i, j]) => [i + 0.5, j + 0.5, ADDED_R] as [number, number, number])];
    for (const k of walk) {
      const i = k % W, j = (k / W) | 0, x = i + 0.5, y = j + 0.5;
      let warm = !!rs && Math.max(Math.abs(i - rs.i), Math.abs(j - rs.j)) <= rs.r;
      if (!warm) for (const [a, b, r] of all) if (Math.hypot(x - a, y - b) <= r) { warm = true; break; }
      if (warm) { dist[k] = 0; q.push(k); }
    }
    for (let h = 0; h < q.length; h++) { const k = q[h]; step(k, (a) => { if (dist[a] < 0) { dist[a] = dist[k] + 1; q.push(a); } }); }
    let worst = -1, wd = WARM_REACH;
    for (const k of walk) { if (size[comp[k]] < 30) continue; const d = dist[k] < 0 ? 1e6 : dist[k]; if (d > wd) { wd = d; worst = k; } }
    if (worst < 0) break;
    // 가장 먼 칸에서 따뜻한 쪽으로 몇 걸음 (한 불이 더 많은 칸을 덮게) — 불이 닿지 않는 덩어리면 그 안쪽으로
    let at = worst;
    if (dist[worst] > 0) {
      for (let s = 0; s < Math.min(9, dist[worst] - WARM_REACH + 6); s++) { let nx = -1; step(at, (a) => { if (nx < 0 && dist[a] >= 0 && dist[a] < dist[at]) nx = a; }); if (nx < 0) break; at = nx; }
    } else {
      const d2 = new Int32Array(W * H).fill(-1), q2 = [worst]; d2[worst] = 0; let far = worst;
      for (let h = 0; h < q2.length; h++) { const k = q2[h]; if (d2[k] >= 8) continue; step(k, (a) => { if (d2[a] < 0) { d2[a] = d2[k] + 1; q2.push(a); far = a; } }); }
      at = far;
    }
    added.push([at % W, (at / W) | 0]);
  }
  cache.set(z.id, added);
  return added;
}
