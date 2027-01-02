/**
 * 352차 가상 유저 — 관리자가 제 브라우저에서 손님 접속을 여럿 열어 채널을 시험한다 (관리자 순간이동 창의 '채널 시험' · 봇).
 *   here: 지금 이 구역에만 · all: 모든 구역을 돌아다닌다. hop초마다 채널을 바꾼다 — 꽉 찼으면 줄을 서고, 자리가 나면 옮긴다.
 *   진짜 사람과 똑같은 문(접속 · 자리 소식 · 채널 바꾸기)을 쓴다. 저장 · 전투 · 돈은 건드리지 않는다. 다섯 분이 지나면 저절로 떠난다.
 */
export type Scope = 'here' | 'all';
export interface CrowdStat { want: number; on: number; joins: number; moves: number; waits: number; called: number; fails: number; left: number; chans: [string, number, number][]; why: string }
interface Env { url: string; here: string; zones: string[]; info: (k: number) => unknown; spot: () => { x: number; y: number } }
const LIFE_MS = 5 * 60_000, wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms)), rnd = <T>(l: T[]) => l[Math.floor(Math.random() * l.length)];
type Room = { send(e: string, p?: unknown): void; leave(): Promise<unknown>; onMessage(e: string, f: (m: any) => void): void; onLeave(f: (c: number) => void): void; reconnection?: { enabled: boolean } };
type Info = { roomId: string; ch: number; n: number; cap: number };

class One {
  r: Room | null = null; key = ''; ch = 0; dead = false; q = Date.now(); at = { x: 0, y: 0 }; to = { x: 0, y: 0 }; call: ((m: any) => void) | null = null; hopAt = Date.now();
  constructor(readonly k: number, readonly id: string, private c: any, private env: Env, private st: CrowdStat) {}
  private wire(r: Room, key: string) {
    this.r = r; this.key = key; if (r.reconnection) r.reconnection.enabled = false;
    r.onMessage('*', () => undefined); r.onMessage('me', (m) => { this.ch = Number(m?.ch) || 1; }); r.onMessage('cv', (m) => { this.st.called++; this.call?.(m); }); r.onMessage('cz', () => this.call?.(null));
    r.onLeave(() => { if (this.r === r) { this.r = null; if (!this.dead) this.st.left++; } });
    this.at = this.env.spot(); this.to = this.env.spot(); r.send('hello', { a: 1 }); this.say(true);
  }
  say(info = false) {
    const dx = this.to.x - this.at.x, dy = this.to.y - this.at.y, d = Math.hypot(dx, dy); if (d < 0.6) this.to = this.env.spot(); else { const s = Math.min(1.1, d); this.at = { x: this.at.x + dx / d * s, y: this.at.y + dy / d * s }; }
    const dir = Math.abs(dx - dy) > Math.abs(dx + dy) ? (dx - dy > 0 ? 'e' : 'w') : dx + dy > 0 ? 's' : 'n';
    try { this.r?.send('t', { ...(info ? { info: this.env.info(this.k) } : {}), pos: { x: +this.at.x.toFixed(2), y: +this.at.y.toFixed(2), d: dir, m: 1, h: 1, q: ++this.q } }); } catch { /* 끊겼다 */ }
  }
  async leave() { const r = this.r; this.r = null; try { await r?.leave(); } catch { /* 이미 */ } }
  async go(key: string) { await this.leave(); try { this.wire(await this.c.joinOrCreate('zone', { key, id: this.id }), key); this.st.joins++; } catch (e) { this.st.fails++; this.st.why = String((e as Error)?.message ?? e).slice(0, 80); } }
  async hop() {
    const key = this.key, l = (await chansOf(this.env.url, key)).filter((x) => x.ch !== this.ch); if (!l.length) return; const t = rnd(l);
    if (t.n >= t.cap) {
      this.st.waits++; const m = await new Promise<any>((res) => { const T = setTimeout(() => { this.call = null; res(null); }, 20_000); this.call = (v) => { clearTimeout(T); this.call = null; res(v); }; this.r?.send('cw', { ch: t.ch }); });
      if (!m?.seat || this.dead) { this.r?.send('cw', { ch: 0 }); return; }
      await this.leave(); try { this.wire(await this.c.consumeSeatReservation(m.seat), key); this.st.moves++; } catch { await this.go(key); } return;
    }
    await this.leave(); try { this.wire(await this.c.joinById(t.roomId, { key, id: this.id }), key); this.st.moves++; } catch { await this.go(key); }
  }
}
async function chansOf(url: string, key: string): Promise<Info[]> { try { const r = await fetch(`${url}/channels?key=${encodeURIComponent(key)}`, { signal: AbortSignal.timeout(6000) }); return r.ok ? await r.json() as Info[] : []; } catch { return []; } }

export class Crowd {
  readonly st: CrowdStat = { want: 0, on: 0, joins: 0, moves: 0, waits: 0, called: 0, fails: 0, left: 0, chans: [], why: '' };
  private l: One[] = []; private tag = Math.random().toString(36).slice(2, 6); private t = 0; private t0 = Date.now(); running = true;
  constructor(private env: Env, private scope: Scope, private hop: number) {}
  /** n명이 되도록 들인다 (모자라면 더 · 넘치면 내보낸다) */
  async set(n: number) {
    this.st.want = n; const { Client } = await import('@colyseus/sdk');
    while (this.l.length > n) { const o = this.l.pop()!; o.dead = true; void o.leave(); }
    if (!this.t) this.t = window.setInterval(() => this.tick(), 1000);
    while (this.l.length < n && this.running) { const k = this.l.length, o = new One(k, `g-virt${this.tag}${k}`, new Client(this.env.url), this.env, this.st); this.l.push(o); await o.go(this.scope === 'here' ? this.env.here : rnd(this.env.zones)); o.hopAt = Date.now() + Math.random() * Math.max(1, this.hop) * 1000; await wait(60); }
  }
  drop(n: number) { for (const o of this.l.filter((x) => x.r).slice(0, n)) { o.dead = true; void o.leave(); this.l.splice(this.l.indexOf(o), 1); } this.st.want = this.l.length; }
  private tick() {
    const now = Date.now(); if (now - this.t0 > LIFE_MS) { this.stop(); return; }
    this.st.on = this.l.filter((o) => o.r).length;
    for (const o of this.l) {
      if (!o.r || o.call) continue; o.say();
      if (!this.hop || now < o.hopAt) continue; o.hopAt = now + this.hop * (600 + Math.random() * 800);
      void (this.scope === 'all' && Math.random() < 0.5 ? o.go(rnd(this.env.zones)) : o.hop());
    }
    if (Math.floor(now / 1000) % 2) { const by = new Map<string, number>(); for (const o of this.l) if (o.r) by.set(`${o.key}|${o.ch}`, (by.get(`${o.key}|${o.ch}`) ?? 0) + 1); this.st.chans = [...by].map(([k, v]) => [k.split('|')[0], Number(k.split('|')[1]), v] as [string, number, number]).sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : a[1] - b[1])); }
  }
  stop() { this.running = false; clearInterval(this.t); this.t = 0; for (const o of this.l) { o.dead = true; void o.leave(); } this.l = []; this.st.on = 0; this.st.want = 0; this.st.chans = []; }
}
