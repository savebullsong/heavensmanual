/**
 * 308차 12층 — 지옥 군주의 신전 안(열두 사도 괴물상 · 똬리 튼 군주상 · 갈라진 바닥의 불빛 · 일렁이는 화로)과
 * 신전 밖 하르덴의 형장(재판석 · 저마다 다른 형틀 여덟).
 * 돌 조각 그림은 public/temple308/*.png (2배 밀도 · tools/bake308 에서 구웠다), 움직이는 것은 여기서.
 */
import { Assets, Container, Graphics, Rectangle, Sprite, Texture } from 'pixi.js';
import { ART308 } from './temple308art.ts';
import { iso, TH, TW } from './gfx.ts';
import { frameOf, type Anim, type CharSet, type Dir } from './sprites.ts';

const cache = new Map<string, Promise<Texture | null>>();
/** 조각 하나 (받지 못하면 null — 그 자리는 비워 둔다) */
export function art308(name: string): Promise<Texture | null> {
  let p = cache.get(name);
  if (!p) { p = Assets.load<Texture>(`./temple308/${name}.png`).then((t) => { t.source.scaleMode = 'linear'; return t; }).catch(() => { cache.delete(name); return null; }); cache.set(name, p); }
  return p;
}
/** 발 자리에 닻을 둔 조각 (2배 밀도라 반으로) */
export function piece308(name: string, x = 0, y = 0): Sprite {
  const [w, h, ax, ay] = ART308[name], s = new Sprite(); s.eventMode = 'none'; s.anchor.set(ax / w, ay / h); s.scale.set(0.5); s.position.set(x, y);
  void art308(name).then((t) => { if (t && !s.destroyed) s.texture = t; });
  return s;
}

// ── 점 불꽃: 옛 게임의 불길 셈(아래 칸의 열이 식으며 번져 오른다)을 미리 돌려 스물네 장으로 ──
const FW = 20, FH = 30, FN = 24;
let flames: Texture[] | null = null;
export function flameFrames(): Texture[] {
  if (flames) return flames;
  const heat = new Float32Array(FW * FH), pal = ['#1c0604', '#4a0e06', '#8a1c08', '#c8360c', '#ee6414', '#ff9426', '#ffc44a', '#ffe88e', '#fffbe0'];
  let sd = 20308; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const c = document.createElement('canvas'); c.width = FW * FN; c.height = FH; const g = c.getContext('2d')!;
  const step = () => {
    for (let x = 0; x < FW; x++) { const d = Math.abs(x - (FW - 1) / 2) / (FW / 2); heat[(FH - 1) * FW + x] = Math.max(0, 1.12 - d * d * 1.25) * (0.72 + rnd() * 0.5); }
    for (let y = 0; y < FH - 1; y++) for (let x = 0; x < FW; x++) { const sx = Math.max(0, Math.min(FW - 1, x + Math.floor(rnd() * 3) - 1 + (rnd() < 0.18 ? (x < FW / 2 ? -1 : 1) : 0))); heat[y * FW + x] = Math.max(0, heat[(y + 1) * FW + sx] - 0.004 - rnd() * 0.05 - Math.abs(x - (FW - 1) / 2) * 0.0042); }
  };
  for (let k = 0; k < 60; k++) step();
  for (let n = 0; n < FN; n++) {
    step(); step();
    for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) { const h = heat[y * FW + x]; if (h < 0.13) continue; g.fillStyle = pal[Math.min(pal.length - 1, Math.floor(h * pal.length))]; g.globalAlpha = h < 0.24 ? 0.55 : 1; g.fillRect(n * FW + x, y, 1, 1); }
  }
  const base = Texture.from(c); base.source.scaleMode = 'nearest';
  flames = Array.from({ length: FN }, (_, n) => new Texture({ source: base.source, frame: new Rectangle(n * FW, 0, FW, FH) }));
  return flames;
}
export interface Fire308 { s: Sprite; glow: Sprite; pool: Sprite | null; k: number; x: number; y: number; ember: Graphics; sp: { x: number; y: number; vx: number; vy: number; t: number }[] }
/** 불 하나: 불꽃 · 빛무리 · 바닥에 번진 빛 · 튀는 불티 */
export function makeFire(parent: Container, glowTex: Texture, x: number, y: number, z: number, scale = 1, floorY: number | null = null): Fire308 {
  const s = new Sprite(flameFrames()[0]); s.anchor.set(0.5, 1); s.scale.set(scale * 1.15, scale); s.position.set(x, y); s.zIndex = z + 0.02; s.eventMode = 'none';
  const glow = new Sprite(glowTex); glow.anchor.set(0.5); glow.tint = 0xff6a2a; glow.blendMode = 'add'; glow.position.set(x, y - 12 * scale); glow.zIndex = z + 0.01; glow.eventMode = 'none';
  let pool: Sprite | null = null;
  if (floorY !== null) { pool = new Sprite(glowTex); pool.anchor.set(0.5); pool.tint = 0xff4a1a; pool.blendMode = 'add'; pool.position.set(x, floorY); pool.zIndex = -50; pool.eventMode = 'none'; parent.addChild(pool); }
  const ember = new Graphics(); ember.zIndex = z + 0.03; ember.eventMode = 'none';
  parent.addChild(glow, s, ember);
  return { s, glow, pool, k: Math.random() * FN, x, y, ember, sp: [] };
}
export function tickFire(f: Fire308, dt: number, time: number, power = 1) {
  if (f.s.destroyed) return;
  f.k = (f.k + dt * 13) % FN; f.s.texture = flameFrames()[Math.floor(f.k)];
  const fl = 0.8 + 0.2 * Math.sin(time * 9.1 + f.x) * Math.sin(time * 5.3 + f.y), sc = Math.abs(f.s.scale.y);
  f.glow.alpha = (0.34 + 0.24 * fl) * power; f.glow.scale.set((0.8 + 0.16 * fl) * (0.6 + sc * 0.4), (0.74 + 0.16 * fl) * (0.6 + sc * 0.4));
  if (f.pool) { f.pool.alpha = (0.15 + 0.11 * fl) * power; f.pool.scale.set(2.4 + 0.35 * fl, 1.1 + 0.16 * fl); }
  if (Math.random() < dt * 3.2 && f.sp.length < 9) f.sp.push({ x: f.x + (Math.random() - 0.5) * 11 * sc, y: f.y - 12 * sc, vx: (Math.random() - 0.4) * 16, vy: -34 - Math.random() * 34, t: 0.8 + Math.random() * 0.9 });
  f.ember.clear(); f.sp = f.sp.filter((p) => (p.t -= dt) > 0);
  for (const p of f.sp) { p.x += (p.vx + Math.sin(time * 5 + p.y * 0.1) * 9) * dt; p.y += p.vy * dt; f.ember.rect(Math.round(p.x), Math.round(p.y), 1.5, 1.5).fill({ color: p.t > 0.6 ? 0xffd26a : 0xff5a1a, alpha: Math.min(1, p.t * 1.6) }); }
}

// ── 바닥의 갈라진 틈 (검은 금 한 장 · 속에서 새는 불빛 한 장) ──
export function lavaFloor(W: number, H: number, seed: number): { crack: HTMLCanvasElement; glow: HTMLCanvasElement; x: number; y: number; vents: [number, number][] } {
  const S = 2, x0 = (1 - H) * (TW / 2), y0 = (TH / 2) * 2, w = (W + H) * (TW / 2) * S, h = (W + H) * (TH / 2) * S;
  const mk = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const crack = mk(), glow = mk(), g = crack.getContext('2d')!, q = glow.getContext('2d')!; let sd = seed; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const P = (i: number, j: number): [number, number] => [(((i - j) * TW) / 2 - x0) * S, (((i + j) * TH) / 2 - y0) * S];
  // 방 안에만 (바깥으로 새지 않게)
  for (const c of [g, q]) { c.beginPath(); for (const [i, j] of [[1, 1], [W - 1, 1], [W - 1, H - 1], [1, H - 1]] as const) c.lineTo(...P(i, j)); c.closePath(); c.clip(); }
  const vents: [number, number][] = [];
  const run = (i: number, j: number, a: number, n: number, wd: number, depth: number) => {
    for (let k = 0; k < n; k++) {
      const l = 0.22 + rnd() * 0.34, ni = i + Math.cos(a) * l, nj = j + Math.sin(a) * l, wk = wd * (1 - (k / n) * 0.7), p0 = P(i, j), p1 = P(ni, nj);
      g.strokeStyle = '#050304'; g.lineWidth = wk * 2.1 + 1.6; g.beginPath(); g.moveTo(...p0); g.lineTo(...p1); g.stroke();
      for (const [lw, col] of [[wk * 6 + 5, 'rgba(255,60,10,0.10)'], [wk * 3 + 2, 'rgba(255,80,16,0.26)'], [Math.max(1, wk * 1.1), '#ff7a22'], [Math.max(0.6, wk * 0.4), '#ffd27a']] as const) { q.strokeStyle = col; q.lineWidth = lw; q.beginPath(); q.moveTo(...p0); q.lineTo(...p1); q.stroke(); }
      if (depth > 0 && rnd() < 0.24) run(ni, nj, a + (rnd() < 0.5 ? 1 : -1) * (0.6 + rnd() * 0.8), Math.floor(n * (0.25 + rnd() * 0.35)), wk * 0.7, depth - 1);
      if (rnd() < 0.06) vents.push([ni, nj]);
      a += (rnd() - 0.5) * 1.3; i = ni; j = nj;
      if (i < 0.6 || j < 0.6 || i > W - 0.6 || j > H - 0.6) return;
    }
  };
  const N = Math.round((W * H) / 34);
  for (let k = 0; k < N; k++) run(1 + rnd() * (W - 2), 1 + rnd() * (H - 2), rnd() * 6.283, 10 + Math.floor(rnd() * 16), 1.1 + rnd() * 1.5, 2);
  return { crack, glow, x: x0, y: y0, vents };
}

// ── 형틀 ──
export type Dev308 = 'wheel' | 'rack' | 'scale' | 'blade' | 'press' | 'brand' | 'hangcage' | 'spikechair';
export const DEV308: Dev308[] = ['wheel', 'rack', 'scale', 'blade', 'press', 'brand', 'hangcage', 'spikechair'];
/** 매질하는 이가 비켜 서는 자리 (넓은 형틀) */
export const DEV_AT: Record<Dev308, [number, number]> = { wheel: [1.75, 0.05], rack: [1.85, 0.35], scale: [1.95, 0.2], blade: [1.6, 0.25], press: [1.8, 0.2], brand: [1.7, 0.05], hangcage: [1.6, 0.35], spikechair: [1.55, 0.45] };
export interface DevIn { dt: number; time: number; since: number; vcs: CharSet | null; near: boolean; idle: boolean }
export interface Device308 { update(q: DevIn): void; destroy(): void; clang: 'blade' | 'blunt' }
type Put = (s: Sprite, f: ReturnType<typeof frameOf>, k?: number) => void;
export function makeDevice(kind: Dev308, parent: Container, vic: Sprite, vx: number, vy: number, put: Put, glowTex: Texture): Device308 {
  const [sx, sy] = iso(vx, vy), z = vx + vy, own: (Sprite | Graphics | Container)[] = [], fires: Fire308[] = [];
  const add = <T extends Sprite | Graphics | Container>(s: T, dz: number): T => { s.zIndex = z + dz; parent.addChild(s); own.push(s); return s; };
  const P = (n: string, dx: number, dy: number, dz: number) => add(piece308(n, sx + dx, sy + dy), dz);
  const sh = new Graphics(); sh.ellipse(sx, sy + 3, kind === 'brand' || kind === 'spikechair' || kind === 'blade' ? 24 : 42, 12).fill({ color: 0x0a0506, alpha: 0.5 }); add(sh, -0.3);
  const fx = add(new Graphics(), 0.2); let parts: { x: number; y: number; vx: number; vy: number; t: number; c: number; r: number }[] = [];
  const smoke = (dt: number) => { fx.clear(); parts = parts.filter((p) => (p.t -= dt) > 0); for (const p of parts) { p.x += p.vx * dt; p.y += p.vy * dt; fx.circle(p.x, p.y, p.r * (p.c === 0x8a8078 ? 1.6 - p.t * 0.6 : 1)).fill({ color: p.c, alpha: Math.min(p.c === 0x8a8078 ? 0.4 : 1, p.t) }); } };
  const spark = (x: number, y: number, n: number, c: number, up = 46) => { for (let k = 0; k < n; k++) parts.push({ x, y, vx: (Math.random() - 0.5) * 90, vy: -up * (0.4 + Math.random()), t: 0.3 + Math.random() * 0.35, c: k % 3 ? c : 0xffe0a0, r: 1.1 }); };
  const fr = (cs: CharSet, a: Anim, d: Dir, i = 0) => frameOf(cs, cs.counts[a] ? a : 'idle', d, i);
  const hitF = (cs: CharSet, d: Dir, since: number, len = 0.5) => { const n = cs.counts.hit ?? 0; return n && since >= 0 && since < len ? frameOf(cs, 'hit', d, Math.min(n - 1, Math.floor((since / len) * n))) : fr(cs, 'idle', d); };
  let last = 1e9; const struck = (since: number) => { const r = since < last && since < 0.2; last = since; return r; };
  const done = () => { for (const o of own) if (!o.destroyed) o.destroy({ children: true }); for (const f of fires) for (const o of [f.s, f.glow, f.pool, f.ember]) if (o && !o.destroyed) o.destroy(); vic.rotation = 0; };
  const reset = () => { vic.rotation = 0; vic.skew.set(0, 0); vic.tint = 0xffffff; };

  if (kind === 'wheel') { // 형차: 커다란 가시 바퀴에 묶여 돈다 — 칠 때마다 빨라졌다가 삐걱이며 느려진다
    P('whs', 0, 0, -0.06); const box = add(new Container(), -0.03); box.position.set(sx, sy - 45); box.scale.set(1, 0.866); const wh = piece308('whl'); wh.scale.set(0.5, 0.5 / 0.866); const ang = new Container(); ang.addChild(wh); box.addChild(ang);
    let a = Math.random() * 6, v = 0.5;
    return { clang: 'blunt', destroy: done, update(q) {
      if (struck(q.since)) { v = 4.6; spark(sx + 20, sy - 30, 6, 0xffa050); }
      v += ((q.idle ? 0 : 0.45) - v) * Math.min(1, q.dt * 1.1); a += v * q.dt; ang.rotation = a; smoke(q.dt);
      if (!q.vcs) return; put(vic, fr(q.vcs, 'idle', 's')); vic.rotation = a; const r = 21; vic.position.set(sx - Math.sin(a) * r, sy - 45 + Math.cos(a) * r * 0.866); vic.zIndex = z;
    } };
  }
  if (kind === 'rack') { // 늘이는 형틀: 두 굴대가 손목과 발목의 줄을 감는다
    P('rack', 0, 0, -0.05); const rope = add(new Graphics(), 0.05); let st = 0;
    return { clang: 'blunt', destroy: done, update(q) {
      if (struck(q.since)) st = 1; st = Math.max(0, st - q.dt * 0.55); const pull = Math.sin(Math.min(1, st * 1.4) * Math.PI * 0.5), jit = st > 0.55 ? Math.sin(q.time * 46) * 0.8 : 0; smoke(q.dt);
      if (!q.vcs) return; put(vic, fr(q.vcs, 'idle', 's')); const k = Math.abs(vic.scale.x); vic.scale.set(k, k * (1 + pull * 0.17)); vic.rotation = Math.PI / 2; const half = 23 * (1 + pull * 0.17); vic.position.set(sx - half + 2, sy - 20 + jit); vic.zIndex = z;
      rope.clear(); for (const [a, b] of [[-36, -half + 2], [half - 3, 36]] as const) for (const dy of [-3, 3]) rope.moveTo(sx + a, sy - 20 + dy * 1.2).lineTo(sx + b, sy - 20 + dy + jit).stroke({ color: 0xb8a078, width: 1.2 });
    } };
  }
  if (kind === 'scale') { // 죄의 저울: 한쪽엔 죄인, 한쪽엔 장부 — 한 권씩 얹을 때마다 들려 올라갔다가, 다섯 권이 차면 쏟아지며 곤두박질친다
    P('scp', 0, 0, -0.02); const beam = P('beam', 0, -83, 0.03), pl = P('pan', -42, -83, -0.01), pr = P('pan', 42, -83, 0.02); const books = Array.from({ length: 5 }, (_, k) => { const b = P('book', 42, -40 - k * 4, 0.04 + k * 0.001); b.visible = false; return b; });
    let n = 0, th = -0.14, tv = 0, fall = 0, spill = 0;
    return { clang: 'blunt', destroy: done, update(q) {
      if (struck(q.since) && spill <= 0) { if (n >= 5) { spill = 1; } else { n++; fall = 1; } }
      if (spill > 0) { spill -= q.dt * 1.5; if (spill <= 0) { n = 0; } } fall = Math.max(0, fall - q.dt * 3.4);
      const to = spill > 0 ? -0.34 : -0.16 + (n - fall) * 0.085; tv += (to - th) * 26 * q.dt; tv *= Math.exp(-q.dt * 2.6); th += tv * q.dt; beam.rotation = th;
      const lx = sx - Math.cos(th) * 42, ly = sy - 83 - Math.sin(th) * 42, rx = sx + Math.cos(th) * 42, ry = sy - 83 + Math.sin(th) * 42, sw = Math.sin(q.time * 1.6) * 0.03 + tv * 0.05; pl.position.set(lx, ly); pr.position.set(rx, ry); pl.rotation = sw; pr.rotation = -sw;
      books.forEach((b, k) => { b.visible = k < n; const drop = k === n - 1 ? fall * fall * 46 : 0, out = spill > 0 ? (1 - spill) * (18 + k * 7) : 0; b.position.set(rx + (k % 2 ? 1.5 : -1) + out, ry + 37 - k * 3.6 - drop + out * 1.4); b.rotation = spill > 0 ? out * 0.05 : 0; b.alpha = spill > 0 ? Math.max(0, spill) : 1; }); smoke(q.dt);
      if (!q.vcs) return; put(vic, fr(q.vcs, q.vcs.counts.sit ? 'sit' : 'idle', 'se')); vic.position.set(lx - Math.sin(sw) * 42, ly + 42); vic.rotation = sw; vic.zIndex = z;
    } };
  }
  if (kind === 'blade') { // 판결의 칼날: 늘 목덜미 한 뼘 위에서 멈춘다 — 그리고 다시 올라간다
    P('guf', 0, 4, 0.02); const bl = P('gub', 0, -82, 0.01); let y = -82, hold = 0;
    return { clang: 'blade', destroy: done, update(q) {
      if (struck(q.since)) { y = -50; hold = 0.9; spark(sx, sy - 48, 9, 0xffc070, 30); } else if (hold > 0) hold -= q.dt; else y = Math.max(-82, y - q.dt * 22);
      const sk = hold > 0.72 ? Math.sin(q.time * 80) * 1.4 : 0; bl.position.set(sx + sk, sy + y); smoke(q.dt);
      if (!q.vcs) return; put(vic, hold > 0.3 ? hitF(q.vcs, 's', 0.9 - hold, 0.6) : fr(q.vcs, q.vcs.counts.sit ? 'sit' : 'idle', 's')); vic.position.set(sx + (hold > 0 ? sk : Math.sin(q.time * 21) * 0.4), sy - 3); vic.zIndex = z - 0.03;
    } };
  }
  if (kind === 'press') { // 판결문 누르기: 판결을 새긴 돌판을 한 장씩 얹는다 — 네 장이 차면 걷고 처음부터
    P('prb', 0, 6, -0.05); const ps = Array.from({ length: 4 }, (_, k) => { const s = P('prs', 0, -30, 0.04 + k * 0.002); s.visible = false; return s; }); let n = 0, fall = 0, off = 0;
    return { clang: 'blunt', destroy: done, update(q) {
      if (struck(q.since) && off <= 0) { if (n >= 4) off = 1; else { n++; fall = 1; } } const f0 = fall; fall = Math.max(0, fall - q.dt * 3.2); if (f0 > 0 && fall === 0) for (const d of [-1, 1]) for (let k = 0; k < 4; k++) parts.push({ x: sx + d * 26, y: sy - 14, vx: d * (10 + Math.random() * 24), vy: -8 - Math.random() * 12, t: 0.7, c: 0x8a8078, r: 2.2 });
      if (off > 0) { off -= q.dt * 0.9; if (off <= 0) n = 0; }
      ps.forEach((s, k) => { s.visible = k < n; s.position.set(sx, sy - 18 - k * 7.6 - (k === n - 1 ? fall * fall * 54 : 0) - (off > 0 ? (1 - off) * 40 : 0)); s.alpha = off > 0 ? Math.max(0, off) : 1; }); smoke(q.dt);
      if (!q.vcs) return; put(vic, fr(q.vcs, 'idle', 's')); const sq = n > 0 ? 1 - Math.min(n, 4) * 0.05 : 1, k = Math.abs(vic.scale.x); vic.scale.set(k * sq, k); vic.rotation = Math.PI / 2; vic.position.set(sx - 23, sy - 9 + (q.since < 0.15 ? 1 : 0)); vic.zIndex = z;
    } };
  }
  if (kind === 'brand') { // 낙인: 화로에서 달군 쇠로 가슴에 판결을 찍는다 — 붉게 달아올랐다가 식으면 다시
    P('brp', 0, 2, -0.05); fires.push(makeFire(parent, glowTex, sx + 29, sy - 18, z + 0.04, 0.5)); const mark = add(new Graphics(), 0.03); let hot = 0;
    return { clang: 'blade', destroy: done, update(q) {
      if (struck(q.since)) { hot = 1; spark(sx, sy - 28, 6, 0xff7a2a); for (let k = 0; k < 6; k++) parts.push({ x: sx + (Math.random() - 0.5) * 6, y: sy - 30, vx: (Math.random() - 0.3) * 12, vy: -16 - Math.random() * 18, t: 1.1, c: 0x8a8078, r: 2.4 }); }
      hot = Math.max(0, hot - q.dt * 0.32); mark.clear(); if (hot > 0.02) { const c = hot > 0.6 ? 0xffd27a : hot > 0.3 ? 0xff7a22 : 0x9a2410; for (const [a, b] of [[-3, -3], [3, 3]] as const) mark.moveTo(sx + a, sy - 29 + b).lineTo(sx - a, sy - 29 - b).stroke({ color: c, width: 1.6, alpha: Math.min(1, hot * 1.6) }); mark.moveTo(sx - 3, sy - 29 + 3).lineTo(sx + 3, sy - 29 - 3).stroke({ color: c, width: 1.6, alpha: Math.min(1, hot * 1.6) }); }
      for (const f of fires) tickFire(f, q.dt, q.time); smoke(q.dt); if (!q.vcs) return; put(vic, hitF(q.vcs, 'se', q.since, 0.6)); vic.position.set(sx, sy); vic.zIndex = z;
    } };
  }
  if (kind === 'hangcage') { // 매단 쇠우리: 불 위에서 흔들린다 — 밀 때마다 크게
    P('gal', 0, 2, -0.08); const hx = sx + 9, hy = sy - 105, cb = P('cgb', 9, -105, -0.02), cf = P('cgf', 9, -105, 0.05); fires.push(makeFire(parent, glowTex, sx + 6, sy + 2, z - 0.05, 0.62, sy + 4)); let a = 0.1, v = 0;
    return { clang: 'blunt', destroy: done, update(q) {
      if (struck(q.since)) v += 1.1; v -= a * 7.5 * q.dt; v *= Math.exp(-q.dt * 0.42); a += v * q.dt; a = Math.max(-0.42, Math.min(0.42, a)); cb.rotation = cf.rotation = a; for (const f of fires) tickFire(f, q.dt, q.time); smoke(q.dt);
      if (!q.vcs) return; put(vic, hitF(q.vcs, 'sw', q.since, 0.6)); vic.position.set(hx - Math.sin(a) * 69, hy + Math.cos(a) * 69); vic.rotation = a; vic.zIndex = z; const k = vic.scale.x; vic.scale.set(k * 0.94, Math.abs(k) * 0.94);
    } };
  }
  // 못 의자: 앉은 자리도 등받이도 못 — 조일 때마다 움찔한다
  P('chair', 0, 4, -0.05); let sq = 0;
  return { clang: 'blade', destroy: done, update(q) {
    if (struck(q.since)) { sq = 1; spark(sx, sy - 20, 4, 0xff5a3a, 20); } sq = Math.max(0, sq - q.dt * 1.6); smoke(q.dt); reset();
    if (!q.vcs) return; put(vic, fr(q.vcs, q.vcs.counts.sit ? 'sit' : 'idle', 's')); vic.position.set(sx + (sq > 0 ? Math.sin(q.time * 60) * 1.6 * sq : 0), sy - 8 - (sq > 0.8 ? 2 : 0)); vic.zIndex = z; vic.tint = sq > 0.5 ? 0xffb0a0 : 0xffffff;
  } };
}

// ── 하르덴의 재판석 (건물 자리 3 × 2): 1배 그림은 건물 셈에, 2배 그림은 화면에 ──
let seat1: HTMLCanvasElement | null = null, seat2: HTMLCanvasElement | null = null, seatWait: (() => void)[] | null = null;
const SEAT = { w: Math.ceil(ART308.bench[0] / 2) + 2, h: Math.ceil(ART308.bench[1] / 2) + 2 };
export function seatArt308(ready: () => void): HTMLCanvasElement | null {
  if (seat2) return seat2;
  if (seatWait) { seatWait.push(ready); return null; }
  seatWait = [ready]; const im = new Image();
  im.onload = () => { const mk = (k: number) => { const c = document.createElement('canvas'); c.width = SEAT.w * k; c.height = SEAT.h * k; const g = c.getContext('2d')!; g.drawImage(im, 0, 0, (ART308.bench[0] / 2) * k, (ART308.bench[1] / 2) * k); return c; }; seat1 = mk(1); seat2 = mk(2); const q = seatWait ?? []; seatWait = null; for (const f of q) f(); };
  im.onerror = () => { seatWait = null; };
  im.src = './temple308/bench.png'; return null;
}
export function seatDraw308(i0: number, j0: number, w: number, d: number): { canvas: HTMLCanvasElement; x: number; y: number } {
  const [x, y] = iso(i0 + w / 2, j0 + d / 2); let c = seat1; if (!c) { c = document.createElement('canvas'); c.width = SEAT.w; c.height = SEAT.h; } else { const e = document.createElement('canvas'); e.width = c.width; e.height = c.height; e.getContext('2d')!.drawImage(c, 0, 0); c = e; }
  return { canvas: c, x: Math.round(x - ART308.bench[2] / 2), y: Math.round(y - ART308.bench[3] / 2) };
}
