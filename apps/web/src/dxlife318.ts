/**
 * 318차 두바이의 움직이는 것 둘 — 바다(부두에 묶인 배 · 물길을 도는 배와 물살)와 안쪽 길의 차.
 *  차: 큰길의 차로(lanes)는 지도의 가로줄에만 있어 마리나 다리 · 물가 길 · 팜 줄기 길에는 차가 한 대도 없었다.
 *      두 칸 폭의 안쪽 길(soi)을 지도에서 찾아 가운데 줄을 잇고, 오른쪽 통행으로 천천히(사람 앞에서는 늘 선다 — 치지 않는다) 달리게 한다.
 */
import { Container, Rectangle, Sprite, Texture } from 'pixi.js';
import { iso } from './gfx.ts';
import { TYPES, type Zone } from './zone.ts';
import { BOAT_SIZE, boatPic, wakePic, type BoatKind } from './boats318.ts';
import type { PropPic } from './propgfx.ts';

interface Range { i0: number; i1: number; j0: number; j1: number }
type Frames = { src: Texture; f: Texture[]; w: number; h: number; ax: number; ay: number };
const SW = 32;
const frames = new Map<PropPic, Frames>();
function framesOf(p: PropPic): Frames {
  let hit = frames.get(p); if (hit) return hit;
  const src = Texture.from(p.canvas); src.source.scaleMode = 'linear';
  const f: Texture[] = []; for (let x = 0; x < p.canvas.width; x += SW) f.push(new Texture({ source: src.source, frame: new Rectangle(x, 0, Math.min(SW, p.canvas.width - x), p.canvas.height) }));
  hit = { src, f, w: p.canvas.width, h: p.canvas.height, ax: p.ax * p.canvas.width, ay: p.ay * p.canvas.height }; frames.set(p, hit); return hit;
}
/** 배 한 척의 그림: 세로 띠로 잘라 띠마다 앞뒤를 매긴다 (부두에 선 사람과 겹칠 때) */
class Hull {
  parts: Sprite[] = [];
  constructor(private box: Container, readonly pic: PropPic) { const fr = framesOf(pic); this.parts = fr.f.map((t) => { const s = new Sprite(t); s.eventMode = 'none'; box.addChild(s); return s; }); }
  put(x: number, y: number, along: 0 | 1, L: number, B: number, dy: number, alpha = 1) {
    const fr = framesOf(this.pic), [sx, sy] = iso(x, y), hw = along === 0 ? L / 2 : B / 2, hd = along === 0 ? B / 2 : L / 2, i1 = x + hw, j1 = y + hd, corner = (i1 - j1) * 32;
    const key = (q: number) => (q < corner ? 2 * j1 + q / 32 : 2 * i1 - q / 32);
    this.parts.forEach((s, k) => { const a = sx - fr.ax + k * SW, z = a + Math.min(SW, fr.w - k * SW); s.position.set(a, sy - fr.ay + dy); s.alpha = alpha; s.zIndex = Math.min(key(a), key(z), a < corner && z > corner ? key(corner) : 1e9) - 0.2; });
  }
  destroy() { for (const s of this.parts) if (!s.destroyed) s.destroy(); this.parts = []; }
}

export class DxSea {
  private moored: { x: number; y: number; dir: number; k: BoatKind; v: number; h: Hull | null; ph: number }[];
  private cruise: { r: number[]; k: BoatKind; v: number; spd: number; len: number; a: Hull | null; b: Hull | null; da: number; db: number; wake: Sprite | null; wd: number }[];
  private t = 0; private night = false;
  constructor(private box: Container, z: Zone) {
    const D = z.dubai as unknown as { boats?: [number, number, number, BoatKind, number][]; cruise?: [number, number, number, number, BoatKind, number][] };
    this.moored = (D.boats ?? []).map(([x, y, dir, k, v]) => ({ x, y, dir, k, v, h: null, ph: (x * 1.7 + y * 0.9) % 6.28 }));
    this.cruise = (D.cruise ?? []).map(([x0, y0, x1, y1, k, v]) => ({ r: [x0, y0, x1, y1], k, v, spd: k === 'sp' ? 4.6 : k === 'abra' ? 1.7 : k === 'dhow' ? 1.3 : 2.2, len: 2 * (x1 - x0 + y1 - y0), a: null, b: null, da: -1, db: -1, wake: null, wd: -1 }));
  }
  /** 물길 위의 자리: [x, y, 뱃머리, 다음 뱃머리로 도는 몫(0~1)] — 시계 방향으로 네모를 돈다 */
  private at(c: DxSea['cruise'][number], s: number): [number, number, number, number] {
    const [x0, y0, x1, y1] = c.r, w = x1 - x0, h = y1 - y0; s = ((s % c.len) + c.len) % c.len;
    const legs: [number, number][] = [[w, 0], [h, 1], [w, 2], [h, 3]]; let q = s;
    for (const [l, d] of legs) { if (q < l) { const p: [number, number] = d === 0 ? [x0 + q, y0] : d === 1 ? [x1, y0 + q] : d === 2 ? [x1 - q, y1] : [x0, y1 - q]; return [p[0], p[1], d, Math.max(0, 1 - (l - q) / 1.6)]; } q -= l; }
    return [x0, y0, 0, 0];
  }
  tick(dt: number, r: Range, night: boolean) {
    const now = Date.now() / 1000, tt = performance.now() / 1000;
    if (night !== this.night) { this.night = night; for (const m of this.moored) { m.h?.destroy(); m.h = null; } for (const c of this.cruise) { c.a?.destroy(); c.b?.destroy(); c.a = c.b = null; c.da = c.db = -1; } }
    if ((this.t -= dt) <= 0) { this.t = 0.35; for (const m of this.moored) { const on = m.x > r.i0 - 6 && m.x < r.i1 + 6 && m.y > r.j0 - 6 && m.y < r.j1 + 6; if (on && !m.h) m.h = new Hull(this.box, boatPic(m.k, m.dir, m.v, night)); else if (!on && m.h) { m.h.destroy(); m.h = null; } } }
    for (const m of this.moored) if (m.h) { const [L, B] = BOAT_SIZE[m.k]; m.h.put(m.x, m.y, (m.dir & 1) as 0 | 1, L, B, Math.sin(tt * 1.25 + m.ph) * (L > 4 ? 0.8 : 1.3)); }
    this.cruise.forEach((c, n) => {
      const [x, y, d, turn] = this.at(c, now * c.spd + n * 37), on = x > r.i0 - 9 && x < r.i1 + 9 && y > r.j0 - 9 && y < r.j1 + 9, [L, B] = BOAT_SIZE[c.k];
      if (!on) { c.a?.destroy(); c.b?.destroy(); c.a = c.b = null; c.da = c.db = -1; if (c.wake) { c.wake.destroy(); c.wake = null; c.wd = -1; } return; }
      if (c.da !== d) { c.a?.destroy(); c.a = new Hull(this.box, boatPic(c.k, d, c.v, night)); c.da = d; }
      const nd = (d + 1) & 3, dy = Math.sin(tt * 1.6 + n) * 1.2;
      if (turn > 0.02) { if (c.db !== nd) { c.b?.destroy(); c.b = new Hull(this.box, boatPic(c.k, nd, c.v, night)); c.db = nd; } c.b!.put(x, y, (nd & 1) as 0 | 1, L, B, dy, turn); } else if (c.b) { c.b.destroy(); c.b = null; c.db = -1; }
      c.a!.put(x, y, (d & 1) as 0 | 1, L, B, dy, turn > 0.6 ? 1 - (turn - 0.6) / 0.4 : 1);
      if (c.wd !== d) { c.wake?.destroy(); const p = wakePic(c.k, d), s = new Sprite(framesOf(p).src); s.anchor.set(p.ax, p.ay); s.eventMode = 'none'; s.zIndex = -9e5; this.box.addChild(s); c.wake = s; c.wd = d; }
      const [sx, sy] = iso(x, y); c.wake!.position.set(sx, sy); c.wake!.alpha = Math.max(0, 1 - turn) * (c.spd > 3 ? 1 : 0.72);
    });
  }
  count() { return this.moored.filter((m) => m.h).length; }
  destroy() { for (const m of this.moored) m.h?.destroy(); for (const c of this.cruise) { c.a?.destroy(); c.b?.destroy(); c.wake?.destroy(); } this.moored = []; this.cruise = []; }
}

// ───────────────────────── 안쪽 길의 차 ─────────────────────────
export interface InnerRoad { /** 0 = 가로(+i) · 1 = 세로(+j) */ axis: 0 | 1; a0: number; c: number[]; oneway: 0 | 1 | -1 }
/** 두 · 세 칸 폭의 안쪽 길을 이어 가운데 줄로 (서른 칸 넘게 이어지는 것만). 나란한 두 줄(왕복이 나뉜 다리)은 한쪽 통행으로 */
export function innerRoads(z: Zone): InnerRoad[] {
  const { W, H } = z, roads: InnerRoad[] = [];
  for (const axis of [0, 1] as const) {
    const N = axis ? H : W, K = axis ? W : H, at = (a: number, k: number) => TYPES[axis ? z.tiles[a * W + k] : z.tiles[k * W + a]];
    type Ch = { a0: number; c: number[]; miss: number }; let live: Ch[] = []; const done: Ch[] = [];
    for (let a = 0; a < N; a++) {
      const runs: [number, number][] = []; for (let k = 0; k < K; k++) if (at(a, k) === 'soi') { let e = k; while (e + 1 < K && at(a, e + 1) === 'soi') e++; runs.push([k, e]); k = e; }
      const used = new Set<number>(), next: Ch[] = [];
      for (const ch of live) {
        const cx = ch.c[ch.c.length - 1]; let best = -1, bd = 1.3;
        runs.forEach(([s, e], q) => { const w = e - s + 1, d = Math.abs((s + e + 1) / 2 - cx); if (w >= 2 && w <= 3 && !used.has(q) && d < bd) { bd = d; best = q; } });
        if (best >= 0) { used.add(best); ch.c.push((runs[best][0] + runs[best][1] + 1) / 2); ch.miss = 0; next.push(ch); continue; }
        const t = at(a, Math.max(0, Math.min(K - 1, Math.floor(cx)))); if (ch.miss < 9 && (t === 'soi' || t === 'road' || t === 'cross' || t === 'median')) { ch.c.push(cx); ch.miss++; runs.forEach(([s, e], q) => { if (cx >= s && cx <= e + 1) used.add(q); }); next.push(ch); } else done.push(ch);
      }
      runs.forEach(([s, e], q) => { const w = e - s + 1; if (!used.has(q) && w >= 2 && w <= 3) next.push({ a0: a, c: [(s + e + 1) / 2], miss: 0 }); });
      live = next;
    }
    done.push(...live);
    const ok = done.map((c) => { if (c.miss) c.c.length -= c.miss; return c; }).filter((c) => c.c.length >= 30), lo = z.edges ? (axis ? z.edges.j0 : z.edges.i0) : 0, hi = z.edges ? (axis ? z.edges.j1 : z.edges.i1) : N;
    const set = ok.map((c) => ({ axis, a0: c.a0, c: c.c.map((_, q) => { let s = 0, n = 0; for (let d = -3; d <= 3; d++) { const v = c.c[q + d]; if (v !== undefined) { s += v; n++; } } return s / n; }), oneway: 0 as 0 | 1 | -1 }));
    for (const r of set) for (const o of set) { if (o === r) continue; let n = 0, m = 0, s = 0; for (let q = 0; q < r.c.length; q++) { const v = o.c[r.a0 + q - o.a0]; m++; if (v !== undefined && Math.abs(v - r.c[q]) > 1.8 && Math.abs(v - r.c[q]) < 6.5) { n++; s += v - r.c[q]; } } if (n > m * 0.6) r.oneway = axis ? (s > 0 ? 1 : -1) : s > 0 ? -1 : 1; } // 세로: 서쪽 줄이 남(+j)으로 · 가로: 남쪽 줄이 동(+i)으로 (오른쪽 통행)
    void lo; void hi; roads.push(...set);
  }
  return roads;
}
interface DCar { r: InnerRoad; off: number; dir: 1 | -1; s: number; v: number; max: number; hold: number; model: string; sp: Sprite; near: boolean }
const MODELS = ['suv-white', 'suv-white', 'suv-white', 'suv-black', 'suv-black', 'sedan-white', 'sedan-white', 'sedan-black', 'sedan-silver', 'super-orange', 'super-lime', 'super-gold', 'van-white', 'pickup']; // 택시는 뺀다 (불러 세울 수 있는 것은 큰길의 택시뿐이라 헷갈리지 않게)
export class DxTraffic {
  readonly roads: InnerRoad[]; cars: DCar[] = [];
  constructor(private box: Container, z: Zone, private pic: (model: string, dir: 1 | -1) => { tex: Texture; ax: number; ay: number } | null, private horn: (x: number, y: number) => void, cap = 26) {
    this.roads = innerRoads(z);
    const lanes: { r: InnerRoad; off: number; dir: 1 | -1 }[] = [];
    for (const r of this.roads) for (const off of [-0.5, 0.5]) lanes.push({ r, off, dir: r.oneway || (r.axis ? (off < 0 ? 1 : -1) : off > 0 ? 1 : -1) });
    lanes.sort(() => Math.random() - 0.5);
    for (const l of lanes) { const len = l.r.c.length, n = Math.floor(len / 42) + (Math.random() < (len % 42) / 42 ? 1 : 0); for (let k = 0; k < n && this.cars.length < cap; k++) this.add(l, ((k + 0.2 + Math.random() * 0.6) / n) * len); }
  }
  private add(l: { r: InnerRoad; off: number; dir: 1 | -1 }, s: number) {
    const model = MODELS[Math.floor(Math.random() * MODELS.length)], ct = this.pic(model, l.dir); if (!ct) return;
    const sp = new Sprite(ct.tex); sp.anchor.set(ct.ax, ct.ay); sp.scale.x = l.r.axis ? -1 : 1; sp.visible = false; sp.eventMode = 'none'; this.box.addChild(sp);
    const max = 2.7 + Math.random() * 1.3; this.cars.push({ ...l, s, v: max, max, hold: 0, model, sp, near: false });
  }
  pos(c: DCar): [number, number] { const k = Math.max(0, Math.min(c.r.c.length - 1, c.s)), a = Math.floor(k), b = Math.min(c.r.c.length - 1, a + 1), m = c.r.c[a] + (c.r.c[b] - c.r.c[a]) * (k - a) + c.off; return c.r.axis ? [m, c.r.a0 + c.s] : [c.r.a0 + c.s, m]; }
  tick(dt: number, me: { x: number; y: number }, people: { x: number; y: number; down: number; isPlayer?: boolean }[]) {
    for (const c of this.cars) {
      const [x, y] = this.pos(c), len = c.r.c.length, near = Math.abs(x - me.x) + Math.abs(y - me.y) < 46;
      let stop = false, mine = false;
      if (near) {
        const fx = c.r.axis ? 0 : c.dir, fy = c.r.axis ? c.dir : 0;
        for (const w of people) { if (w.down > 0) continue; const dx = w.x - x, dy = w.y - y, a = dx * fx + dy * fy, b = Math.abs(dx * fy + dy * fx); if (a > 0.2 && a < 2.9 && b < 0.72 && (w.isPlayer || c.hold < 4)) { stop = true; if (w.isPlayer) mine = true; break; } }
        for (const o of this.cars) if (o !== c && o.r === c.r && o.off === c.off && (o.s - c.s) * c.dir > 0 && (o.s - c.s) * c.dir < 3.3) { stop = true; break; }
      }
      if (stop) { const h0 = c.hold; c.hold += dt; c.v = Math.max(0, c.v - 13 * dt); if (mine && h0 < 1.8 && c.hold >= 1.8) this.horn(x, y); } else { c.hold = c.v > c.max * 0.6 ? 0 : c.hold; c.v = Math.min(c.max, c.v + 2.6 * dt); }
      c.s += c.dir * c.v * dt; if (c.s > len + 0.5) c.s = 0; else if (c.s < -0.5) c.s = len;
      c.near = near; c.sp.visible = near; if (!near) continue;
      const [px, py] = this.pos(c), [sx, sy] = iso(px, py); c.sp.position.set(sx, sy); c.sp.zIndex = px + py; c.sp.alpha = Math.max(0, Math.min(1, Math.min(c.s, len - c.s) / 1.6 + 0.02));
    }
  }
  destroy() { for (const c of this.cars) if (!c.sp.destroyed) c.sp.destroy(); this.cars = []; }
}
