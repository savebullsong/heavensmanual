/**
 * 348차 4층 채굴장의 움직이는 것 — 땅과 기계의 몸은 가만히 있고(mine342.ts), 도는 데 · 떠는 데 · 구르는 것만 여기서 움직인다.
 *   천공기의 대(돌며 내리찍는다) → 첫 벨트의 바위 → 파쇄기(바퀴 · 배출구의 자갈) → 둘째 벨트의 원석 → 선별기(판만 떤다) → 윗벨트 → 광차 → 야적장
 *   그림은 bits.webp 한 장 (tools/mine342/bake348.py · pack348.py) · 자리는 hell.ts의 minepart
 */
import { Container, Matrix, Rectangle, Sprite, Texture } from 'pixi.js';
import { iso } from './gfx.ts';
import type { Zone } from './zone.ts';
import { BENCH_H, mineBits } from './mine342.ts';
import { MINE348 as M } from './mine348data.ts';

interface Stone { s: Sprite; /** 어느 길의 어디쯤 (0 첫 벨트 · 1 배출구 · 2 둘째 벨트 · 3 선별판 · 4 윗벨트 · 5 떨어지는 중) */ r: number; u: number; k: number; jx: number; x0: number; y0: number; x1: number; y1: number; t: number }
interface Belt { strips: Sprite[]; tex: Texture[][]; f: number; x: number; y: number; L: number; z0: number; z1: number; j1: number }
export type MineEv = { kind: 'dust' | 'spark'; x: number; y: number; z: number; tint?: number };
const PX = 1 / 32;

export class MineWorks {
  private all: Container[] = [];
  private on = false; private t = 0;
  private rods: { s: Sprite; f: Texture[]; ph: number; tipX: number; tipY: number; glow: Sprite; z: number; k: number }[] = [];
  private wheel: { s: Sprite; a: number } | null = null;
  private deck: { s: Sprite; y: number }[] = []; private deckXY: [number, number] = [0, 0];
  private belts: Belt[] = []; private stones: Stone[] = []; private glow: Sprite | null = null;
  private cart: { b: Sprite; o: Sprite; fill: number } | null = null; private ore: Texture[] = []; private rock: Texture[] = []; private crush: [number, number] = [0, 0];
  private loads = new Map<object, Sprite>(); private bag: [number, number] = [0, 0]; private tip = 0; private tipN = 0;
  /** 광차가 선별기 밑에 서 있는가 (있을 때만 윗벨트가 돈다) */
  docked = true; readonly cx: number; readonly cy: number; readonly railX: number;
  private at(n: string, fx = 0, fy = 0, w?: number, h?: number) { const a = M[n].at!; return new Texture({ source: this.src, frame: new Rectangle(a[0] + fx, a[1] + fy, w ?? a[2], h ?? a[3]) }); }
  private src: Texture['source'];
  private mk(tx: Texture, x: number, y: number, z: number, sc = 0.5) { const s = new Sprite(tx); s.scale.set(sc); s.position.set(x, y); s.zIndex = z; s.eventMode = 'none'; this.all.push(s); return s; }

  constructor(private root: Container, zone: Zone, private glowTex: Texture) {
    const q = zone.hell!.mine!; this.src = Texture.from(mineBits()!).source;
    const part = (k: number) => zone.buildings.filter((b) => b.hk === 'minepart' && (b.n ?? 0) % 10 === k);
    [this.cx, this.cy] = [q.bench[0] + 14, q.bench[1] + 7]; this.railX = q.rail[0] + 0.5;
    this.ore = [0, 1, 2, 3, 4, 5].map((n) => this.at(`ore${n}`)); this.rock = [0, 1, 2].map((n) => this.at(`rock${n}`));
    // 단: 아직 식지 않은 켜가 숨 쉬듯 밝아졌다 어두워진다
    { const [x, y] = iso(q.bench[0], q.bench[1]), g = M.benchglow, s = this.mk(this.at('benchglow'), x - g.ax * 2, y - g.ay * 2, q.bench[0] + q.bench[1] - 0.45, 2); s.blendMode = 'add'; this.glow = s; }
    // 천공기: 도는 대
    part(2).forEach((b, k) => {
      const [x, y0] = iso(b.i0 + 2, b.j0 + 2), y = y0 - BENCH_H, r = M.drillrod, f: Texture[] = []; for (let n = 0; n < r.n!; n++) f.push(this.at('drillrod', n * r.w, 0, r.w, r.h));
      const [tx, ty] = r.tip as [number, number], tipX = x + tx / 2, tipY = y + ty / 2, z = this.key(b, tipX) - 0.14;
      const s = this.mk(f[0], x - r.ax / 2, y - r.ay / 2, z), g = this.mk(this.glowTex, tipX, tipY, z + 1.4, 0.8); g.anchor.set(0.5); g.tint = 0xff6a1a; g.blendMode = 'add'; g.alpha = 0;
      this.rods.push({ s, f, ph: k * 4.1, tipX, tipY, glow: g, z, k: 0 });
    });
    // 파쇄기: 바퀴 (누운 타원으로 기울인 판 위에서 돈다)
    for (const b of part(3).slice(0, 1)) {
      const [x, y] = iso(b.i0 + 2, b.j0 + 2), w = M.wheel as unknown as { r: number; c: [number, number]; e1: [number, number]; e2: [number, number] }, c = new Container(), s = new Sprite(this.at('wheel'));
      this.crush = [x, y]; s.anchor.set(0.5); c.addChild(s); c.setFromMatrix(new Matrix(w.e1[0] / w.r / 2, w.e1[1] / w.r / 2, -w.e2[0] / w.r / 2, -w.e2[1] / w.r / 2, x + w.c[0] / 2, y + w.c[1] / 2)); c.zIndex = this.key(b, x + 10) - 0.15; c.eventMode = 'none'; this.all.push(c); this.wheel = { s, a: 0 };
      for (let n = 0; n < 6; n++) this.stone(1, n / 6);
    }
    // 선별기: 용수철 위의 판만
    for (const b of part(4).slice(0, 1)) { const [x, y] = iso(b.i0 + 2, b.j0 + 2); this.deckXY = [x, y]; this.deck = this.slice('deck', x, y, b.i0 + b.w, b.j0 + b.d, -0.19, 0, 1)[0].map((s) => ({ s, y: s.y })); for (let n = 0; n < 4; n++) this.stone(3, n / 4); for (let n = 0; n < 3; n++) this.stone(4, n / 3); }
    // 벨트 둘: 가로 홈이 흘러가고 그 위로 돌이 간다
    for (const [k, n, di, dj, dd] of [[6, 'belt1', -2.6, 0.5, 2], [7, 'belt2', 0.7, 0.45, 1]] as const) for (const b of part(k).slice(0, 1)) {
      const [x, y] = iso(b.i0 + di, b.j0 + dj), g = M[n] as unknown as { L: number; z0: number; z1: number }, all = this.slice(`${n}c`, x, y, 1e4, b.j0 + dd, 0.01, M[`${n}c`].h, M[`${n}c`].n!, 32);
      this.belts.push({ strips: all[0], tex: all.map((r) => r.map((s) => s.texture)), f: 0, x, y, L: g.L, z0: g.z0, z1: g.z1, j1: b.j0 + dd });
      for (let m = 1; m < all.length; m++) for (const s of all[m]) { this.all.splice(this.all.indexOf(s), 1); s.destroy(); }
      const N = k === 6 ? 5 : 9; for (let m = 0; m < N; m++) this.stone(k === 6 ? 0 : 2, m / N);
    }
    // 레일 · 멈춤턱 · 광차
    { const [ri, j0, j1] = q.rail, r = M.rail, st = M.stop;
      for (let j = j0; j < j1; j++) { const [x, y] = iso(ri + 0.5, j + 0.3); this.mk(this.at('rail'), x - r.ax / 2, y - r.ay / 2, -9e5 + j * 0.01); }
      for (const j of [j0 + 0.25, j1 + 0.3]) { const [x, y] = iso(ri + 0.5, j); this.mk(this.at('stop'), x - st.ax / 2, y - st.ay / 2, ri + 0.5 + j); }
      const b = this.mk(this.at('cart'), 0, 0, 0), o = this.mk(this.at('cartore'), 0, 0, 0); o.visible = false; this.cart = { b, o, fill: 0 }; this.moveCart(j0 + 1.9); }
    for (const b of part(8).slice(0, 1)) this.bag = iso(b.i0 + 1.5, b.j0 + 1.5) as [number, number];
  }
  /** world.ts strips 와 같은 앞뒤 순서 */
  private key(b: { i0: number; j0: number; w: number; d: number }, sx: number) { const i1 = b.i0 + b.w, j1 = b.j0 + b.d; return sx < (i1 - j1) * 32 ? 2 * j1 + sx * PX : 2 * i1 - sx * PX; }
  /** 띠로 자른다 — 몸 그림의 띠(가장 낮은 값)보다 늘 앞에 오도록 두 끝 가운데 높은 값을 쓴다 (낮은 값을 쓰면 몸의 띠가 드문드문 앞으로 나와 검은 줄이 섰다) */
  private slice(n: string, x: number, y: number, i1: number, j1: number, bias: number, fh: number, frames: number, sw = 64): Sprite[][] {
    const m = M[n], W = m.w, out: Sprite[][] = [];
    for (let f = 0; f < frames; f++) { const row: Sprite[] = []; for (let cx = 0; cx < W; cx += sw) { const w = Math.min(sw, W - cx), sx = x - m.ax / 2 + cx / 2, k = (q: number) => (q < (i1 - j1) * 32 ? 2 * j1 + q * PX : 2 * i1 - q * PX); row.push(this.mk(this.at(n, cx, f * fh, w, fh || undefined), sx, y - m.ay / 2, Math.max(k(sx), k(sx + w / 2)) + bias)); } out.push(row); }
    return out;
  }
  private stone(r: number, u: number) {
    const s = new Sprite(this.ore[0]); s.anchor.set(0.5, 0.92); s.eventMode = 'none'; this.all.push(s);
    const q: Stone = { s, r, u, k: 0, jx: 0, x0: 0, y0: 0, x1: 0, y1: 0, t: 0 }; this.stones.push(q); this.skin(q); return q;
  }
  /** 길이 바뀔 때마다 돌의 모양을 고른다: 첫 벨트는 큰 바위 · 배출구는 잔자갈 · 둘째 벨트부터는 금빛 원석이 섞인다 */
  private skin(q: Stone) {
    const R = Math.random(), r = q.r; let t: Texture, k: number;
    if (r === 0) { t = R < 0.3 ? this.ore[4 + (R < 0.15 ? 0 : 1)] : this.rock[Math.floor(Math.random() * 3)]; k = R < 0.3 ? 0.42 : 0.5 + Math.random() * 0.12; }
    else if (r === 1) { t = this.rock[Math.floor(Math.random() * 3)]; k = 0.16 + Math.random() * 0.1; }
    else if (r === 2) { t = R < 0.5 ? this.ore[Math.floor(Math.random() * 4)] : this.rock[Math.floor(Math.random() * 3)]; k = R < 0.5 ? 0.42 : 0.26; }
    else { t = this.ore[r === 4 && R < 0.5 ? 5 : Math.floor(Math.random() * 4)]; k = r === 4 && R < 0.5 ? 0.42 : 0.44; }
    q.s.texture = t; q.k = k; q.jx = (Math.random() - 0.5) * 9; q.s.scale.set(Math.random() < 0.5 ? -k : k, k); q.s.rotation = 0;
  }
  show(on: boolean) { if (on === this.on) return; this.on = on; for (const s of this.all) if (on) this.root.addChild(s); else s.parent?.removeChild(s); for (const s of this.loads.values()) s.visible = on; }
  moveCart(j: number) { const c = this.cart; if (!c) return; const [x, y] = iso(this.railX, j), a = M.cart, o = M.cartore; c.b.position.set(x - a.ax / 2, y - a.ay / 2); c.b.zIndex = this.railX + j + 0.35; const k = 0.5 * (0.5 + 0.5 * c.fill); c.o.scale.set(k); c.o.position.set(x - 1 - (o.w / 2) * k, y - o.ay / 2 + o.h / 2 - o.h * k + (1 - c.fill) * 3 - (1 - k * 2) * 6); c.o.zIndex = c.b.zIndex + 0.01; c.o.visible = c.fill > 0.04; this.cartJ = j; }
  cartJ = 0;
  get full() { return (this.cart?.fill ?? 0) >= 1; }
  /** 야적장에 쏟는다 (2초 남짓) */
  dump() { this.tip = 2; this.tipN = 0; }
  get dumping() { return this.tip > 0; }
  /** 원석을 진 인부 (어깨 위의 돌) */
  carry(w: object, x: number, y: number, on: boolean) {
    let s = this.loads.get(w); if (!on) { if (s) s.visible = false; return; }
    if (!s) { s = new Sprite(this.ore[4]); s.anchor.set(0.5, 1); s.scale.set(0.34); s.eventMode = 'none'; this.root.addChild(s); this.loads.set(w, s); }
    const [a, b] = iso(x, y); s.visible = this.on; s.position.set(a + 5, b - 31); s.zIndex = x + y + 0.02;
  }
  update(dt: number, low: boolean, ev: (e: MineEv) => void) {
    if (!this.on) return; this.t += dt; const t = this.t;
    if (this.glow) this.glow.alpha = 0.42 + 0.2 * Math.sin(t * 1.3) + 0.06 * Math.sin(t * 5.1);
    for (const r of this.rods) {
      const c = (t + r.ph) % 11, go = c < 8 ? 1 : 0, k = Math.floor((t + r.ph) * 15) % r.f.length; // 가끔 쉰다 — 멈춰 있는 동안은 정말 가만히
      if (go && k !== r.k) { r.k = k; r.s.texture = r.f[k]; if (k === 2 && Math.random() < (low ? 0.2 : 0.5)) { ev({ kind: 'dust', x: r.tipX + (Math.random() - 0.5) * 18, y: r.tipY - 2, z: r.z + 0.02 }); if (!low && Math.random() < 0.6) ev({ kind: 'spark', x: r.tipX + (Math.random() - 0.5) * 8, y: r.tipY - 3, z: 0 }); } }
      r.glow.alpha += ((go ? 0.34 + (r.k === 2 ? 0.3 : 0) : 0.1) - r.glow.alpha) * Math.min(1, dt * 10);
    }
    if (this.wheel) { this.wheel.a += dt * 2.7; this.wheel.s.rotation = this.wheel.a; }
    const dy = (Math.floor(t * 26) % 2 ? 0.5 : -0.5) + Math.sin(t * 9) * 0.25; for (const d of this.deck) d.s.y = d.y + dy;
    const V = 24; for (const b of this.belts) { const f = Math.floor((t * V) / 2.5) % b.tex.length; if (f !== b.f) { b.f = f; for (let n = 0; n < b.strips.length; n++) b.strips[n].texture = b.tex[f][n]; } }
    const [dx, dyy] = this.deckXY, c = this.cart;
    for (const q of this.stones) {
      const s = q.s;
      if (q.t > 0) { // 떨어지는 중: 벨트 끝에서 포물선으로
        q.t -= dt; const u = 1 - Math.max(0, q.t) / 0.42; s.position.set(q.x0 + (q.x1 - q.x0) * u, q.y0 + (q.y1 - q.y0) * u * u - Math.sin(u * Math.PI) * 4); s.rotation += dt * 5;
        if (q.t <= 0) { q.u = 0; if (q.r === 4 && c && this.docked) { c.fill = Math.min(1, c.fill + 0.075); this.moveCart(this.cartJ); } s.rotation = 0; this.skin(q); if (q.r === 0) ev({ kind: 'dust', x: q.x1, y: q.y1, z: s.zIndex + 0.1 }); }
        continue;
      }
      if (q.r === 0 || q.r === 2) {
        const b = this.belts[q.r === 0 ? 0 : 1]; if (!b) { s.visible = false; continue; } const len = b.L * 32; q.u += (dt * V) / len;
        const at = (u: number): [number, number] => [b.x + u * len + q.jx * 0.5, b.y + u * b.L * 16 - b.z0 - (b.z1 - b.z0) * u - q.jx * 0.22 + 1];
        const [x, y] = at(Math.min(1, q.u)); s.position.set(x, y); s.zIndex = 2 * b.j1 + x * PX + 0.56; s.alpha = Math.min(1, q.u * 14);
        if (q.u >= 1) { q.t = 0.42; q.x0 = x; q.y0 = y; if (q.r === 0) { const h = M.crushb.hop as [number, number]; q.x1 = this.crush[0] + h[0] / 2 + 6 + (Math.random() - 0.5) * 18; q.y1 = this.crush[1] + h[1] / 2 + 6; } else { const l = M.screenb.lip as [number, number]; q.x1 = dx + l[0] / 2 + 12 + Math.random() * 10; q.y1 = dyy + l[1] / 2 + 8; } }
      } else if (q.r === 1) {
        const a = M.crushb.out as [number, number], e = M.crushb.out2 as [number, number]; q.u += dt * (0.75 + Math.abs(q.jx) * 0.05); const u = q.u % 1; if (q.u >= 1) { q.u = u; this.skin(q); }
        s.position.set(this.crush[0] + (a[0] + (e[0] - a[0]) * u) / 2 + q.jx * (0.8 + u * 1.2), this.crush[1] + (a[1] + (e[1] - a[1]) * u * (0.6 + 0.4 * u)) / 2); s.zIndex = 2 * (this.belts[1]?.j1 ?? 107) - 2 + s.x * PX - 0.1; s.alpha = Math.min(1, u * 6, (1 - u) * 6);
      } else if (q.r === 3) { // 떠는 판 위를 조금씩 튀며 위로
        q.u += dt * 0.085 * (0.7 + 0.6 * Math.random()); const u = Math.min(1, q.u); s.position.set(dx + (-58 + 62 * u) + q.jx * 0.9, dyy + (-52 - 74 * u) + q.jx * 0.35 + dy * 1.6 - Math.abs(Math.sin(t * 13 + q.jx)) * 1.2); s.zIndex = (this.deck[0]?.s.zIndex ?? 0) + 8; s.alpha = Math.min(1, u * 8, (1 - u) * 8);
        if (q.u >= 1) { q.u = 0; this.skin(q); }
      } else if (q.r === 4) { // 윗벨트 → 광차 (광차가 없으면 선다)
        if (this.docked && !this.full) q.u += dt * 0.27; const u = Math.min(1, q.u), x = dx + 4 + 78 * u, y = dyy - 134 - 6 * u + q.jx * 0.25; s.position.set(x, y); s.zIndex = (this.deck[0]?.s.zIndex ?? 0) + 7.9; s.alpha = Math.min(1, u * 8);
        if (q.u >= 1) { q.t = 0.42; q.x0 = x; q.y0 = y; const [cx, cy] = iso(this.railX, this.cartJ); q.x1 = cx + (Math.random() - 0.5) * 22; q.y1 = cy - 44; }
      }
    }
    if (this.tip > 0 && c) { // 쏟는 중: 수레가 비어 가고 돌이 야적장으로 날아간다
      this.tip -= dt; c.fill = Math.max(0, this.tip / 2); this.moveCart(this.cartJ);
      if ((this.tipN -= dt) <= 0) { this.tipN = 0.13; const [x, y] = iso(this.railX, this.cartJ), s = new Sprite(this.ore[Math.floor(Math.random() * 6)]); s.anchor.set(0.5); s.scale.set(0.42); s.zIndex = this.railX + this.cartJ + 2.5; s.eventMode = 'none'; this.root.addChild(s); this.fly.push({ s, t: 0, x, y: y - 46, x1: this.bag[0] + (Math.random() - 0.5) * 60, y1: this.bag[1] - 20 - Math.random() * 34 }); }
      if (this.tip <= 0) { c.fill = 0; this.moveCart(this.cartJ); }
    }
    for (let n = this.fly.length - 1; n >= 0; n--) { const f = this.fly[n]; f.t += dt / 0.55; if (f.t >= 1) { ev({ kind: 'dust', x: f.x1, y: f.y1, z: f.s.zIndex }); f.s.destroy(); this.fly.splice(n, 1); continue; } f.s.position.set(f.x + (f.x1 - f.x) * f.t, f.y + (f.y1 - f.y) * f.t - Math.sin(f.t * Math.PI) * 20); f.s.rotation += dt * 7; }
  }
  private fly: { s: Sprite; t: number; x: number; y: number; x1: number; y1: number }[] = [];
}
