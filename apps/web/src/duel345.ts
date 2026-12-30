/**
 * 345차: 하르덴과 오르멧의 맞대결 — 한 합(beat)씩 짜는 각본. 서버(HellSim)와 게임(world.ts)이 같은 파일을 쓴다 (tools/sync-vendor.mts가 옮긴다).
 *
 *  · 한 합 = 두 몸의 길(열쇠 자리 h · o)과 신호(c). 서버가 짜서 방 모두에게 보내면, 저마다의 화면이 같은 길을 같은 때에 따라 그린다.
 *  · 하르덴이 반드시 진다. 다만 쉽게 지지는 않는다: 처음엔 오르멧이 밀리고, 하르덴이 성을 내고, 오르멧이 한 번 무릎을 꿇은 뒤에 뒤집힌다.
 *  · 곁에서 사람이 하르덴을 치면 그만큼 합을 건너뛰어 빨리 끝난다. 마지막 한 칼은 늘 오르멧의 것이다.
 *
 * 신호 [초, 이름, …] — who는 0 하르덴 · 1 오르멧
 *   a who            휘두른다            H who 자세('' 풀기 · raise · lock · fling · kneel)   g who 0|1  잔상
 *   x x y 세기       칼과 지팡이가 부딪친다   h who 몫      맞았다 (최대 체력의 몫)           w x y r who 충격파
 *   s who 글 0..1    한마디              c 초  사슬 · b 끊어진다                              l x0 y0 x1 y1 베고 지나간 자국
 *   u who 흙먼지 · r 하르덴이 성냄 · v 0|1 서로 보지 않는다 · q 0|1 둘레가 어두워진다 · f 번쩍 · p 하르덴이 곁의 사람도 친다 (서버만) · d 하르덴이 쓰러진다 (서버만)
 */
export type Pt = [number, number];
/** [초, x, y, 높이(px), 빠르기 0 고르게 · 1 처음이 빠르게 · 2 끝이 빠르게] */
export type DuelKey = [number, number, number, number, number];
export type DuelCue = [number, string, ...(number | string)[]];
export interface DuelBeat { n: number; k: string; T: number; h: DuelKey[]; o: DuelKey[]; c: DuelCue[] }
export interface DuelEnv { ok(x: number, y: number): boolean; rnd(): number; /** 하르덴의 체력 (0..1) */ hp(): number }

/** 합마다 하르덴이 잃는 몫 (온전한 체력으로 시작했을 때) */
const HURT: Record<string, number> = { face: 0, leap: 0, clash: 0.02, flurry: 0.08, slam: 0.02, dash: 0.09, stare: 0, chain: 0.03, dive: 0.12, rage: 0, swat: 0.02, kneel: 0.03, dash3: 0.16, end: 0 };
const TOTAL = 0.9; // 아래 각본의 합 (끝의 한 칼 앞까지)
export const DUEL_NEAR = 26;

/** 그 시각의 자리 [x, y, 높이] */
export function duelAt(ks: DuelKey[], t: number): [number, number, number] {
  if (t <= ks[0][0]) return [ks[0][1], ks[0][2], ks[0][3]];
  for (let n = 1; n < ks.length; n++) {
    const a = ks[n - 1], b = ks[n];
    if (t > b[0]) continue;
    let q = (t - a[0]) / Math.max(1e-3, b[0] - a[0]);
    q = b[4] === 1 ? 1 - (1 - q) * (1 - q) : b[4] === 2 ? q * q : q;
    return [a[1] + (b[1] - a[1]) * q, a[2] + (b[2] - a[2]) * q, a[3] + (b[3] - a[3]) * q];
  }
  const z = ks[ks.length - 1]; return [z[1], z[2], z[3]];
}

export class Duel {
  /** 오르멧의 체력 (0..1) */ om = 1;
  /** 지금 합 · 흐른 초 */ cur: DuelBeat | null = null; t = 0;
  over = false;
  private i = 0; private n = 0; private next: DuelBeat | null = null; private ci = 0; private script: string[]; private c0: Pt; private sc: number; private sp = 1;
  constructor(private h: Pt, private o: Pt, private E: DuelEnv, again = false, c?: Pt) {
    const mix = (l: string[]) => { const a = [...l]; for (let k = a.length - 1; k > 0; k--) { const j = Math.floor(E.rnd() * (k + 1)); [a[k], a[j]] = [a[j], a[k]]; } return a; };
    this.script = [again ? 'leap' : 'face', 'clash', ...mix(['flurry', 'slam', 'dash']), 'stare', 'clash', ...mix(['chain', 'dive', 'flurry']), 'rage', 'flurry', 'swat', 'kneel', 'dash3', 'dive', 'clash', 'end'];
    this.c0 = c && E.ok(...c) ? c : [(h[0] + o[0]) / 2, (h[1] + o[1]) / 2];
    this.sc = Math.max(0.05, E.hp() - 0.04) / TOTAL;
  }
  /** 싸움터 가운데 */ get center(): Pt { return this.c0; }
  /** 사람의 칼이 더 깎지 못하는 몫 — 마지막 한 칼은 오르멧의 것 */
  floor() { return this.n <= 5 ? 0.22 : 0.05; }
  /** 하르덴이 이만큼(0..1) 잃는다 */
  hurt(f: number) { return f * this.sc; }

  /** dt초를 흘린다. send: 새 합을 알린다 (left초 뒤에 시작) · cue: 때가 된 신호 */
  tick(dt: number, send: (b: DuelBeat, left: number) => void, cue: (c: DuelCue) => void) {
    if (this.over) return;
    if (!this.cur) { this.cur = this.plan(); this.t = 0; this.ci = 0; send(this.cur, 0); }
    this.t += dt;
    for (;;) {
      const b = this.cur;
      while (this.ci < b.c.length && b.c[this.ci][0] <= this.t) { const c = b.c[this.ci++]; if (c[1] === 'h' && c[2] === 1) this.om = Math.max(0.2, this.om - Number(c[3])); cue(c); if (this.over) return; }
      if (b.k !== 'end' && !this.next && b.T - this.t < 0.45) { this.next = this.plan(); send(this.next, Math.max(0, b.T - this.t)); }
      if (this.t < b.T) return;
      if (b.k === 'end' || !this.next) { this.over = true; return; }
      this.t -= b.T; this.cur = this.next; this.next = null; this.ci = 0;
    }
  }
  /** 지금 자리 */
  at(): { h: [number, number, number]; o: [number, number, number] } { const b = this.cur; return b ? { h: duelAt(b.h, this.t), o: duelAt(b.o, this.t) } : { h: [...this.h, 0], o: [...this.o, 0] }; }

  // ───────── 자리 찾기 ─────────
  private slide(p: Pt, a: number, d: number): Pt { let x = p[0], y = p[1]; for (let s = 0.25; s <= d + 1e-6; s += 0.25) { const nx = p[0] + Math.cos(a) * s, ny = p[1] + Math.sin(a) * s; if (!this.E.ok(nx, ny) || !this.E.ok(nx + Math.cos(a) * 0.06, ny + Math.sin(a) * 0.06)) break; x = nx; y = ny; } return [x, y]; }
  /** a쪽으로 d칸 — 막혔으면 조금 비껴서 · 싸움터 가운데에서 너무 멀어지지 않게 */
  private away(p: Pt, a: number, d: number): Pt {
    let best: Pt = p, bs = -1e9;
    for (const off of [0, 0.35, -0.35, 0.7, -0.7, 1.1, -1.1, 1.6, -1.6]) {
      const q = this.slide(p, a + off, d), s = Math.hypot(q[0] - p[0], q[1] - p[1]) - Math.abs(off) * 0.55 - Math.max(0, Math.hypot(q[0] - this.c0[0], q[1] - this.c0[1]) - 3.4) * 1.7;
      if (s > bs) { bs = s; best = q; }
    }
    return best;
  }
  /** 칼이 닿는 두 자리 (하르덴 · 오르멧 — 한 칸 반 사이). pull: 가운데 쪽으로 얼마나 */
  private meet(pull = 0.35): { h: Pt; o: Pt; m: Pt; a: number } {
    const { h, o, c0 } = this, mid: Pt = [(h[0] + o[0]) / 2, (h[1] + o[1]) / 2], b0 = Math.atan2(o[1] - h[1], o[0] - h[0]), lv = Math.cos(b0 + Math.PI / 4) >= 0 ? -Math.PI / 4 : (Math.PI * 3) / 4;
    const a0 = b0 + Math.max(-1, Math.min(1, Math.atan2(Math.sin(lv - b0), Math.cos(lv - b0)))); // 화면에서 옆으로 나란히 서는 쪽으로 조금씩 돈다 (위아래로 겹치면 뒤의 몸이 가려 보이지 않는다)
    for (const m of [[mid[0] + (c0[0] - mid[0]) * pull, mid[1] + (c0[1] - mid[1]) * pull] as Pt, mid, c0, h, o]) for (const off of [0, 0.4, -0.4, 0.8, -0.8, 1.3, -1.3, 1.57]) {
      const a = a0 + off, H: Pt = [m[0] - Math.cos(a) * 0.75, m[1] - Math.sin(a) * 0.75], O: Pt = [m[0] + Math.cos(a) * 0.75, m[1] + Math.sin(a) * 0.75];
      if (this.E.ok(...H) && this.E.ok(...O)) return { h: H, o: O, m, a };
    }
    return { h, o: this.away(h, a0, 1.5), m: h, a: a0 };
  }
  private rest(from: number) { let s = 0; for (let k = from; k < this.script.length; k++) s += HURT[this.script[k]]; return s * this.sc; }

  // ───────── 한 합을 짠다 ─────────
  private plan(): DuelBeat {
    const S = this.script; let k = this.i;
    // 사람이 도와 앞서 깎인 만큼 건너뛴다 (무릎을 꿇는 장면까지는 하나에 둘씩 · 그 뒤로는 남은 것을 모두 건너뛸 수 있다)
    const kn = S.indexOf('kneel'); let hop = 0;
    while (k > 3 && k < S.length - 1 && S[k] !== 'kneel' && S[k] !== 'rage' && S[k] !== 'dash3' && this.rest(k) > this.E.hp() - 0.03 && (k > kn || hop < 2)) { k++; hop++; }
    this.i = k + 1;
    const kind = S[k], b = this.make(kind), sp = this.sp, r2 = (v: number) => Math.round(v * 1000) / 1000;
    const ks = (l: DuelKey[]) => l.map((q) => [r2(q[0] * sp), r2(q[1]), r2(q[2]), Math.round(q[3]), q[4]] as DuelKey);
    const out: DuelBeat = { n: this.n++, k: kind, T: r2(b.T * sp), h: ks(b.h), o: ks(b.o), c: b.c.map((c) => [r2(c[0] * sp), ...c.slice(1).map((v) => (typeof v === 'number' ? Math.round(v * 1000) / 1000 : v))] as DuelCue).sort((p, q) => p[0] - q[0]) };
    const e = out.h[out.h.length - 1], f = out.o[out.o.length - 1]; this.h = [e[1], e[2]]; this.o = [f[1], f[2]];
    if (kind === 'rage') this.sp = 0.86;
    return out;
  }
  private make(kind: string): { T: number; h: DuelKey[]; o: DuelKey[]; c: DuelCue[] } {
    const { h: H, o: O, E } = this, R = () => E.rnd(), a = Math.atan2(O[1] - H[1], O[0] - H[0]), d = Math.hypot(O[0] - H[0], O[1] - H[1]), F = HURT;
    const K = (t: number, p: Pt, z = 0, e = 0): DuelKey => [t, p[0], p[1], z, e], say = (t: number, who: 0 | 1, key: string): DuelCue => [t, 's', who, key, R()];
    switch (kind) {
      case 'face': case 'leap': { // 마주 선다: 알아보고 · 한마디씩 · 함께 뛰어 트인 자리로 옮겨 선다 (leap: 말없이)
        const c0 = this.c0, side = Math.cos(a + Math.PI / 4) >= 0 ? 1 : -1, u: Pt = [Math.SQRT1_2 * side, -Math.SQRT1_2 * side], at = (s: number): Pt => { for (const r of [2.1, 1.7, 1.3, 0.9]) { const q: Pt = [c0[0] + u[0] * r * s, c0[1] + u[1] * r * s]; if (E.ok(...q)) return q; } return s < 0 ? H : O; };
        const h1 = at(-1), o1 = at(1), g = kind === 'face' ? 6.5 : 0.35, z = (p: Pt, q: Pt) => Math.min(74, 14 + Math.hypot(p[0] - q[0], p[1] - q[1]) * 11), mid = (p: Pt, q: Pt): Pt => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
        return { T: g + 1.25, h: [K(0, H), K(g, H), K(g + 0.3, mid(H, h1), z(H, h1), 1), K(g + 0.58, h1, 0, 2)], o: [K(0, O), K(g + 0.06, O), K(g + 0.36, mid(O, o1), z(O, o1) + 14, 1), K(g + 0.64, o1, 0, 2)],
          c: [...(kind === 'face' ? [say(0.2, 1, 'dIn'), say(2.5, 0, 'dSee'), say(4.7, 1, 'dAns')] : []), [g, 'u', 0], [g + 0.06, 'u', 1], [g, 'g', 0, 1], [g + 0.06, 'g', 1, 1], [g + 0.58, 'w', ...h1, 1.5, 2], [g + 0.64, 'w', ...o1, 1.5, 2], [g + 0.7, 'g', 0, 0], [g + 0.7, 'g', 1, 0], [g + 0.72, 'H', 0, 'raise'], [g + 0.72, 'H', 1, 'raise'], [g + 1.2, 'H', 0, ''], [g + 1.2, 'H', 1, '']] };
      }
      case 'clash': { // 맞부딪친다: 달려들어 날을 맞물고 버티다 서로 튕겨 난다
        const m = this.meet(), h2 = this.away(m.h, m.a + Math.PI, 1.9), o2 = this.away(m.o, m.a, 1.9), q = 0.42;
        return { T: 1.75, h: [K(0, H), K(0.12, H), K(q, m.h, 0, 2), K(1, m.h), K(1.3, h2, 0, 1)], o: [K(0, O), K(0.12, O), K(q, m.o, 0, 2), K(1, m.o), K(1.3, o2, 0, 1)],
          c: [[0.12, 'g', 0, 1], [0.12, 'g', 1, 1], [0.26, 'a', 0], [0.26, 'a', 1], [q, 'x', ...m.m, 1.6], [q + 0.02, 'H', 0, 'lock'], [q + 0.02, 'H', 1, 'lock'], [0.6, 'x', ...m.m, 0.5], [0.74, 'x', ...m.m, 0.5], [0.88, 'x', ...m.m, 0.6], [1, 'w', ...m.m, 2.2, 2], [1, 'x', ...m.m, 1.2], [1, 'H', 0, ''], [1, 'H', 1, ''], [1.02, 'h', 0, F.clash], [1.02, 'h', 1, 0.01], [1.3, 'u', 0], [1.3, 'u', 1], [1.35, 'g', 0, 0], [1.35, 'g', 1, 0]] };
      }
      case 'flurry': { // 여섯 합을 숨 쉴 틈 없이 주고받는다 — 밀고 밀리다 하르덴이 밀려난다
        const m = this.meet(), h: DuelKey[] = [K(0, H), K(0.3, m.h, 0, 2)], o: DuelKey[] = [K(0, O), K(0.3, m.o, 0, 2)], c: DuelCue[] = [[0.02, 'g', 0, 1], [0.02, 'g', 1, 1]];
        let ph = m.h, po = m.o; const hit = [0, 0, 1, 0, 1, 1], big = F.flurry / 3;
        for (let n = 0; n < 6; n++) {
          const t = 0.42 + n * 0.29, who = n % 2 ? 0 : 1, push = who ? m.a + Math.PI : m.a, st = who ? 0.5 : 0.38; // 치는 쪽이 한 걸음 들어서고 맞는 쪽이 밀린다
          const nh = this.slide(ph, push, st), no = this.slide(po, push, st), mm: Pt = [(nh[0] + no[0]) / 2, (nh[1] + no[1]) / 2];
          c.push([t - 0.13, 'a', who]);
          if (n === 1) c.push([t, 'h', 1, 0.025], [t, 'p']); else if (n === 5 || hit[n] && who) c.push([t, 'h', who ? 0 : 1, who ? big : 0.025]); else c.push([t, 'x', ...mm, 0.8]);
          if (n === 3) c.push([t, 'p']);
          h.push(K(t + 0.1, nh, 0, 1)); o.push(K(t + 0.1, no, 0, 1)); ph = nh; po = no;
        }
        const h2 = this.away(ph, m.a + Math.PI, 1.6); c.push([2.0, 'a', 1], [2.14, 'h', 0, big], [2.14, 'w', ...ph, 1.4, 1], [2.14, 'H', 0, 'fling'], [2.46, 'H', 0, ''], [2.4, 'u', 0], [2.45, 'g', 0, 0], [2.45, 'g', 1, 0]);
        h.push(K(2.14, ph), K(2.42, h2, 0, 1)); o.push(K(2.14, po));
        return { T: 2.75, h, o, c };
      }
      case 'slam': { // 하르덴이 뛰어올라 지팡이로 땅을 찍는다 — 오르멧이 밀려난다
        const m = this.meet(0.2), back = this.away(H, a + Math.PI, 0.8), o2 = this.away(m.o, m.a, 3.4);
        return { T: 2.5, h: [K(0, H), K(0.45, back, 0, 1), K(0.72, [(back[0] + m.h[0]) / 2, (back[1] + m.h[1]) / 2], 46, 1), K(0.92, m.h, 0, 2)], o: [K(0, O), K(0.7, m.o), K(0.92, m.o), K(1.12, [(m.o[0] + o2[0]) / 2, (m.o[1] + o2[1]) / 2], 26, 1), K(1.36, o2, 0, 0)],
          c: [say(0.1, 0, 'dSlam'), [0.1, 'H', 0, 'raise'], [0.5, 'g', 0, 1], [0.8, 'H', 0, ''], [0.8, 'a', 0], [0.92, 'w', ...m.m, 3.4, 0], [0.92, 'h', 1, 0.11], [0.93, 'H', 1, 'fling'], [0.93, 'g', 1, 1], [1.36, 'u', 1], [1.42, 'H', 1, ''], [1.45, 'g', 1, 0], [1.1, 'g', 0, 0], [2.1, 'h', 0, F.slam], [1.98, 'a', 1], [2.1, 'l', ...o2, ...m.h]] };
      }
      case 'dash': { // 오르멧이 하르덴을 꿰뚫듯 지나가며 벤다
        const o2 = this.away(H, a + Math.PI, 2.6), h2 = this.away(H, a, 0.9);
        return { T: 1.8, h: [K(0, H), K(0.62, H), K(0.9, h2, 0, 1)], o: [K(0, O), K(0.38, this.away(O, a, 0.4), 0, 1), K(0.6, o2, 0, 2)],
          c: [[0.02, 'H', 1, 'raise'], [0.36, 'u', 1], [0.38, 'g', 1, 1], [0.38, 'H', 1, ''], [0.4, 'a', 1], [0.52, 'l', ...O, ...o2], [0.56, 'h', 0, F.dash], [0.56, 'x', ...H, 1.1], [0.57, 'H', 0, 'fling'], [0.62, 'u', 1], [0.75, 'g', 1, 0], [0.95, 'H', 0, ''], [0.95, 'u', 0]] };
      }
      case 'stare': { // 숨을 고르며 맴돈다
        const turn = (R() < 0.5 ? 1 : -1) * 0.95, c0 = this.c0, h: DuelKey[] = [K(0, H)], o: DuelKey[] = [K(0, O)];
        const rh = Math.min(2.6, Math.max(1.8, Math.hypot(H[0] - c0[0], H[1] - c0[1]))), ro = Math.min(2.6, Math.max(1.8, Math.hypot(O[0] - c0[0], O[1] - c0[1])));
        let ph = H, po = O; const ah = Math.atan2(H[1] - c0[1], H[0] - c0[0]), ao = ah + Math.PI + Math.atan2(Math.sin(Math.atan2(O[1] - c0[1], O[0] - c0[0]) - ah - Math.PI), Math.cos(Math.atan2(O[1] - c0[1], O[0] - c0[0]) - ah - Math.PI)) * 0.3;
        for (let n = 1; n <= 4; n++) { const q = (turn * n) / 4, nh: Pt = [c0[0] + Math.cos(ah + q) * rh, c0[1] + Math.sin(ah + q) * rh], no: Pt = [c0[0] + Math.cos(ao + q) * ro, c0[1] + Math.sin(ao + q) * ro]; if (E.ok(...nh)) ph = nh; if (E.ok(...no)) po = no; h.push(K(n * 0.95, ph)); o.push(K(n * 0.95, po)); }
        return { T: 4.3, h, o, c: [say(0.2, 1, 'dMid'), say(2.3, 0, 'dMid2')] };
      }
      case 'chain': { // 사슬로 묶고 세 번 내려친다 — 오르멧이 끊고 나온다
        const o1 = O, h1 = this.away(o1, a + Math.PI, 1.5), h2 = this.away(h1, a + Math.PI, 2.2);
        const near = Math.hypot(h1[0] - o1[0], h1[1] - o1[1]) > 1 ? h1 : H;
        return { T: 4.2, h: [K(0, H), K(0.95, H), K(1.45, near, 0, 2), K(2.95, near), K(3.25, near === H ? H : h2, 0, 1)], o: [K(0, O), K(2.95, o1), K(3.1, o1, 14, 1), K(3.3, o1, 0, 2)],
          c: [say(0.05, 0, 'dChain'), [0.1, 'H', 0, 'raise'], [0.62, 'H', 0, ''], [0.62, 'a', 0], [0.78, 'c', 2.15], [0.8, 'H', 1, 'lock'], [1.05, 'g', 0, 1], [1.5, 'a', 0], [1.64, 'h', 1, 0.05], [1.95, 'a', 0], [2.09, 'h', 1, 0.05], [2.4, 'a', 0], [2.54, 'h', 1, 0.06], [2.55, 'p'], [2.94, 'H', 1, ''], [2.95, 'b'], [2.95, 'a', 1], [2.96, 'w', ...o1, 2.6, 1], [2.97, 'h', 0, F.chain], [2.98, 'H', 0, 'fling'], [3.28, 'H', 0, ''], [3.3, 'u', 0], [3.35, 'g', 0, 0], say(3.35, 1, 'dBreak')] };
      }
      case 'dive': { // 날아올랐다가 하르덴의 머리 위로 내리꽂힌다
        const up = this.away(O, a, 0.8), over: Pt = [H[0] + Math.cos(a) * 0.9, H[1] + Math.sin(a) * 0.9], land = E.ok(...over) ? over : O, h2 = this.away(H, a + Math.PI, 2.8);
        return { T: 2.8, h: [K(0, H), K(1.28, H), K(1.48, [(H[0] + h2[0]) / 2, (H[1] + h2[1]) / 2], 30, 1), K(1.72, h2, 0, 0)], o: [K(0, O), K(0.22, O), K(0.62, up, 150, 1), K(1.08, land, 172, 0), K(1.26, land, 0, 2)],
          c: [[0.04, 'H', 1, 'raise'], [0.22, 'u', 1], [0.22, 'w', ...O, 1.6, 2], [0.24, 'g', 1, 1], [0.5, 'H', 0, 'raise'], [1.1, 'H', 1, ''], [1.12, 'a', 1], [1.24, 'H', 0, ''], [1.26, 'w', ...H, 3, 1], [1.26, 'x', ...H, 1.8], [1.27, 'h', 0, F.dive], [1.28, 'H', 0, 'fling'], [1.28, 'g', 0, 1], [1.45, 'g', 1, 0], [1.74, 'u', 0], [1.8, 'g', 0, 0], [2.0, 'H', 0, '']] };
      }
      case 'rage': { // 하르덴이 성을 낸다 (체력이 반 아래로)
        const o2 = this.away(O, a, 2.4);
        return { T: 2.8, h: [K(0, H), K(0.7, H), K(0.95, H, 20, 1), K(1.12, H, 0, 2)], o: [K(0, O), K(1.12, O), K(1.45, o2, 0, 1)],
          c: [say(0.05, 0, 'dRage'), [0.1, 'r'], [0.1, 'H', 0, 'raise'], [1.0, 'H', 0, ''], [1.0, 'a', 0], [1.12, 'w', ...H, 4.6, 0], [1.14, 'h', 1, 0.05], [1.14, 'g', 1, 1], [1.16, 'H', 1, 'lock'], [1.5, 'u', 1], [1.55, 'g', 1, 0], [1.9, 'H', 1, '']] };
      }
      case 'swat': { // 달려드는 오르멧을 되받아 날려 버린다
        const m = this.meet(0.1), o2 = this.away(m.o, m.a, 4.2);
        return { T: 2.1, h: [K(0, H), K(0.42, m.h, 0, 1)], o: [K(0, O), K(0.4, m.o, 0, 2), K(0.66, [(m.o[0] + o2[0]) / 2, (m.o[1] + o2[1]) / 2], 42, 1), K(0.94, o2, 0, 0)],
          c: [[0.05, 'g', 1, 1], [0.16, 'a', 1], [0.28, 'x', ...m.m, 1], [0.27, 'a', 0], [0.41, 'h', 1, 0.14], [0.41, 'p'], [0.41, 'w', ...m.m, 1.8, 0], [0.42, 'H', 1, 'fling'], [0.96, 'u', 1], [0.97, 'w', ...o2, 1.5, 2], [1.05, 'g', 1, 0], [1.5, 'H', 1, 'kneel'], [1.7, 'h', 0, F.swat]] };
      }
      case 'kneel': { // 오르멧이 무릎을 꿇었다. 하르덴이 다가와 마지막 한 대를 — 날이 받아 낸다
        const h1 = this.away(O, a + Math.PI, 1.45), near = Math.hypot(h1[0] - O[0], h1[1] - O[1]) > 0.9 ? h1 : H, m: Pt = [(near[0] + O[0]) / 2, (near[1] + O[1]) / 2], h2 = this.away(near, a + Math.PI, 2.4);
        return { T: 5.6, h: [K(0, H), K(0.4, H), K(2.4, near), K(4.15, near), K(4.5, h2, 0, 1)], o: [K(0, O)],
          c: [[0, 'H', 1, 'kneel'], say(0.5, 0, 'dKneel'), [2.5, 'H', 0, 'raise'], say(2.6, 1, 'dKneel2'), [3.3, 'H', 0, ''], [3.3, 'a', 0], [3.44, 'x', ...m, 1.8], [3.46, 'H', 0, 'lock'], [3.46, 'H', 1, 'lock'], [3.62, 'x', ...m, 0.5], [3.76, 'x', ...m, 0.6], [3.9, 'x', ...m, 0.7], [4.04, 'H', 1, ''], [4.04, 'a', 1], [4.15, 'w', ...m, 2.6, 1], [4.15, 'h', 0, F.kneel], [4.16, 'H', 0, 'fling'], [4.16, 'g', 0, 1], [4.5, 'u', 0], [4.6, 'g', 0, 0], [4.75, 'H', 0, '']] };
      }
      case 'dash3': { // 세 번 꿰뚫는다
        const h: DuelKey[] = [K(0, H), K(0.4, H)], o: DuelKey[] = [K(0, O), K(0.3, O)], c: DuelCue[] = [[0.02, 'H', 1, 'raise'], [0.3, 'u', 1], [0.3, 'g', 1, 1]]; let p = O, ph = H, ang = a;
        for (let n = 0; n < 3; n++) {
          const t = 0.32 + n * 0.5, q = this.away(ph, ang + Math.PI + (n % 2 ? 0.5 : -0.5), 2.7);
          c.push([t - 0.02, 'H', 1, ''], [t, 'a', 1], [t + 0.1, 'l', ...p, ...q], [t + 0.12, 'h', 0, F.dash3 / 3], [t + 0.12, 'x', ...ph, 1], [t + 0.13, 'H', 0, 'fling'], [t + 0.2, 'u', 1], [t + 0.24, 'H', 1, 'raise']);
          o.push(K(t, p), K(t + 0.17, q, 0, 2)); const nh = this.away(ph, Math.atan2(q[1] - p[1], q[0] - p[0]), 0.5); h.push(K(t + 0.12, ph), K(t + 0.34, nh, 0, 1)); ph = nh; p = q; ang = Math.atan2(p[1] - ph[1], p[0] - ph[0]);
        }
        c.push([1.75, 'H', 1, ''], [1.8, 'g', 1, 0], [1.9, 'H', 0, '']);
        return { T: 2.3, h, o, c };
      }
      default: { // end — 멀찍이 물러서서 · 둘레가 어두워지고 · 한마디씩 · 서로를 지나친다 · 하르덴이 쓰러진다
        const h1 = this.away(H, a + Math.PI, Math.max(0.6, (5 - d) * 0.6)), o1 = this.away(O, a, Math.max(0.6, (5 - d) * 0.6)), b = Math.atan2(o1[1] - h1[1], o1[0] - h1[0]);
        const h2 = this.away(o1, b + Math.PI, 0.9), o2 = this.away(h1, b + Math.PI, 1.2), m: Pt = [(h1[0] + o1[0]) / 2, (h1[1] + o1[1]) / 2], go = 5.1;
        return { T: go + 3.1, h: [K(0, H), K(0.45, h1, 0, 1), K(go, h1), K(go + 0.26, h2, 0, 2)], o: [K(0, O), K(0.45, o1, 0, 1), K(go, o1), K(go + 0.26, o2, 0, 2)],
          c: [[0.45, 'u', 0], [0.45, 'u', 1], [0.7, 'q', 1], say(0.9, 0, 'dEnd'), say(2.9, 1, 'dEnd2'), [4.4, 'H', 0, 'raise'], [4.4, 'H', 1, 'raise'], [go - 0.02, 'g', 0, 1], [go - 0.02, 'g', 1, 1], [go, 'v', 1], [go + 0.02, 'H', 0, ''], [go + 0.02, 'H', 1, ''], [go + 0.03, 'a', 0], [go + 0.03, 'a', 1], [go + 0.13, 'f'], [go + 0.13, 'x', ...m, 2], [go + 0.15, 'l', ...o1, ...o2], [go + 0.3, 'H', 0, 'lock'], [go + 0.3, 'H', 1, 'lock'], [go + 0.4, 'g', 0, 0], [go + 0.4, 'g', 1, 0], say(go + 0.8, 0, 'dFall'), [go + 2.75, 'H', 1, ''], [go + 2.8, 'q', 0], [go + 2.8, 'd']] };
      }
    }
  }
}
