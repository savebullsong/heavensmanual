// 69차 파티 · 거래 — 같은 구역 사람끼리 (같은 실시간 방으로 말을 주고받는다)
// 파티: 사람을 눌러 '파티 신청' → 받아들이면 함께. 세 명까지. 누가 돈을 주우면 곁에 있는 파티원과 똑같이 나누고,
//       괴물이 떨군 물건을 주우면 주사위(1~100)로 임자를 정한다. 구역을 옮겨도 파티는 남지만, 나눔은 같은 구역에 있을 때만.
// 거래: '거래 신청' → 받아들이면 둘 다 거래 창. 줄 물건 · 돈을 올리고 둘 다 '확인'하면 바뀐다
//       (아이디가 앞선 쪽이 먼저 확인 → 상대가 받고 → 처음 쪽이 마저 — 한쪽만 바뀌는 일이 없게)
import * as net from './net.ts';

export interface SocialText {
  actParty: string; actTrade: string; socialYes: string; socialNo: string;
  partyAsk: string; partyHall: string; partySent: string; partyNo: string; partyBusy: string; partyFull: string; partyJoined: string; partyYouJoined: string; partyLeft: string; partyGone: string; partyLeave: string; partyTitle: string; partyCashOut: string; partyCashIn: string; partyRoll: string; partyRollWin: string;
  tradeAsk: string; tradeSent: string; tradeNo: string; tradeBusy: string; tradeTitle: string; tradeMine: string; tradeTheirs: string; tradeAdd: string; tradeMoney: string; tradeLock: string; tradeLocked: string; tradeWait: string; tradeTheyLocked: string; tradeCancel: string; tradeDone: string; tradeCanceled: string; tradeLack: string; tradeEmpty: string; tradeGone: string; tradePut: string;
}
export interface SocialCtx {
  me(): string;
  myName(): string;
  /** 지금 같은 구역(화면 안 실시간 방)에 있는가 */
  present(id: string): boolean;
  nameOf(id: string): string;
  /** 지금 세계의 돈 (지옥 = 노전 · 그 밖 = 지갑) */
  cur(): { label: string; get(): number; add(n: number): void; fmt(n: number): string };
  /** 거래에 낼 수 있는 가방 물건 (차고 있는 것 빼고) */
  bag(): { key: string; n: number; name: string }[];
  give(key: string, n: number): void;
  take(key: string, n: number): boolean;
  has(key: string, n: number): boolean;
  itemName(key: string): string;
  toast(s: string, tone?: 'good' | 'evil' | ''): void;
  /** 91차: 자주 뜨는 파티 소식(나눔 · 주사위 · 들고 남)은 화면 아래 작은 줄로 — 알림으로 화면을 덮지 않게 */
  feed(s: string, tone?: 'good' | 'evil' | ''): void;
  L(): SocialText;
  save(): void;
  /** 78차 서버 검증: 내놓는 것이 서버 저장본에 있는가 (로그인한 사람만) */
  verify(peer: string, sig: string, give: Offer): Promise<string>;
}
interface Party { id: string; leader: string; members: { id: string; name: string }[] }
export type Offer = { items: { key: string; n: number }[]; money: number };

let ctx: SocialCtx | null = null;
let party: Party | null = null;
const fill = (s: string, m: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k) => String(m[k] ?? ''));

export function initSocial(c: SocialCtx) {
  ctx = c;
  net.setSocial({ party: onParty, trade: onTrade, lootReq: () => undefined });
}
export function setLootReq(f: (from: string, id: number) => void) {
  if (!ctx) return;
  net.setSocial({ party: onParty, trade: onTrade, lootReq: f });
}
export function partyNow() { return party; }

// ───────── 묻는 작은 창 (20초 안에 답이 없으면 거절) ─────────
function ask(text: string, yes: () => void, no: () => void) {
  const L = ctx!.L();
  const el = document.createElement('div');
  el.className = 'soc-ask';
  const p = document.createElement('p'); p.textContent = text;
  const row = document.createElement('div'); row.className = 'row';
  const by = document.createElement('button'); by.className = 'primary'; by.textContent = L.socialYes;
  const bn = document.createElement('button'); bn.textContent = L.socialNo;
  let done = false;
  const close = (ok: boolean) => { if (done) return; done = true; el.remove(); (ok ? yes : no)(); };
  by.onclick = () => close(true); bn.onclick = () => close(false);
  row.append(by, bn); el.append(p, row);
  document.body.appendChild(el);
  setTimeout(() => close(false), 20000);
}

// ───────── 파티 ─────────
export function partyInvite(id: string, name: string) {
  if (!ctx) return;
  const L = ctx.L();
  if (party && party.members.length >= 3) { ctx.toast(L.partyFull); return; }
  if (party?.members.some((m) => m.id === id)) return;
  net.sendParty({ k: 'ask', to: id, name: ctx.myName(), pid: party?.id ?? '' });
  ctx.toast(fill(L.partySent, { name }));
}
export function partyLeave() {
  if (!ctx || !party) return;
  net.sendParty({ k: 'leave', pid: party.id });
  party = null;
  renderChip();
  ctx.toast(ctx.L().partyGone);
}
function broadcastRoster() { if (party) net.sendParty({ k: 'roster', party }); }
function onParty(p: Record<string, unknown>) {
  if (!ctx) return;
  const L = ctx.L(), me = ctx.me(), from = String(p.from ?? ''), name = String(p.name ?? '').slice(0, 24) || ctx.nameOf(from);
  switch (p.k) {
    case 'ask':
      if (p.to !== me) return;
      if (party) { net.sendParty({ k: 'busy', to: from }); return; }
      ask(fill(L.partyAsk, { name }), () => net.sendParty({ k: 'yes', to: from, name: ctx!.myName() }), () => net.sendParty({ k: 'no', to: from }));
      return;
    case 'hall': if (party && p.pid === party.id && from !== me) ctx.feed(fill(L.partyHall, { name }), 'good'); return; // 145차: 파티원이 찬송의 대회당으로 들어갔다
    case 'no': if (p.to === me) ctx.toast(fill(L.partyNo, { name: ctx.nameOf(from) })); return;
    case 'busy': if (p.to === me) ctx.toast(fill(L.partyBusy, { name: ctx.nameOf(from) })); return;
    case 'yes':
      if (p.to !== me) return;
      if (!party) party = { id: `${me}-${Date.now().toString(36)}`, leader: me, members: [{ id: me, name: ctx.myName() }] };
      if (party.members.length >= 3) { ctx.toast(L.partyFull); return; }
      if (!party.members.some((m) => m.id === from)) party.members.push({ id: from, name });
      broadcastRoster(); renderChip();
      ctx.feed(fill(L.partyJoined, { name }), 'good');
      return;
    case 'roster': {
      const r = p.party as Party | undefined;
      if (!r || typeof r.id !== 'string' || !Array.isArray(r.members)) return;
      const mine = r.members.some((m) => m?.id === me);
      if (mine) {
        const fresh = party?.id !== r.id;
        party = { id: r.id, leader: String(r.leader), members: r.members.slice(0, 3).map((m) => ({ id: String(m.id), name: String(m.name ?? '').slice(0, 24) })) };
        renderChip();
        if (fresh) ctx.feed(L.partyYouJoined, 'good');
      } else if (party?.id === r.id) { party = null; renderChip(); }
      return;
    }
    case 'leave':
      if (!party || p.pid !== party.id) return;
      party.members = party.members.filter((m) => m.id !== from);
      if (party.leader === from) party.leader = party.members[0]?.id ?? '';
      ctx.feed(fill(L.partyLeft, { name: ctx.nameOf(from) || name }));
      if (party.members.length <= 1) { party = null; ctx.toast(L.partyGone); }
      renderChip();
      return;
    case 'cash': {
      if (p.to !== me || !party || p.pid !== party.id) return;
      const n0 = Math.max(0, Math.min(1e7, Math.floor(Number(p.amt) || 0)));
      if (!n0) return;
      const who = ctx.nameOf(from) || name;
      const credit = (n: number) => { if (!ctx || n <= 0) return; const c = ctx.cur(); c.add(n); ctx.save(); ctx.feed(fill(L.partyCashIn, { name: who, n: c.fmt(n) }), 'good'); };
      // 79차: 서버에 적힌 몫이면 서버가 적은 만큼만 (한 번) · 서버가 없거나 닿지 않으면 보낸 대로
      if (p.srv && typeof p.sid === 'string') void net.shareTake(p.sid).then((g) => credit(g.r === 'ok' ? Math.floor(g.cash) : g.r === 'off' || g.r === 'net' ? n0 : 0));
      else credit(n0);
      return;
    }
    case 'roll': {
      if (!party || p.pid !== party.id) return;
      const rolls = Array.isArray(p.rolls) ? (p.rolls as { id: string; name: string; v: number }[]).slice(0, 3) : [];
      const key = String(p.item ?? ''), n = Math.max(1, Math.min(99, Number(p.n) || 1)), win = String(p.win ?? '');
      if (!ctx.itemName(key)) return;
      const list = rolls.map((r) => `${String(r.name).slice(0, 24)} ${Math.max(1, Math.min(100, Number(r.v) || 1))}`).join(' · ');
      const wname = rolls.find((r) => r.id === win)?.name ?? '';
      ctx.feed(fill(win === me ? L.partyRollWin : L.partyRoll, { list, name: wname, item: ctx.itemName(key) + (n > 1 ? ` ×${n}` : '') }), win === me ? 'good' : '');
      if (win === me && from !== me) {
        // 79차: 서버에 적힌 몫이면 서버가 적은 물건으로 (한 번)
        if (p.srv && typeof p.sid === 'string') void net.shareTake(p.sid).then((g) => { if (!ctx) return; if (g.r === 'ok' && g.item) { ctx.give(g.item, g.n); ctx.save(); } else if (g.r === 'off' || g.r === 'net') { ctx.give(key, n); ctx.save(); } });
        else { ctx.give(key, n); ctx.save(); }
      } else if (win === me) { ctx.give(key, n); ctx.save(); }
      return;
    }
  }
}
/** 주운 돈: 곁(같은 구역)에 있는 파티원과 똑같이 나눈다 — 나눴으면 true (내 몫은 이미 넣었다) */
export function splitCash(amount: number, src?: string): boolean {
  if (!ctx || !party) return false;
  const me = ctx.me();
  const others = party.members.filter((m) => m.id !== me && ctx!.present(m.id));
  if (!others.length) return false;
  const each = Math.floor(amount / (others.length + 1));
  if (each <= 0) return false;
  // 79차: 서버가 확인한 더미에서 나온 돈이면 나눠 줄 몫도 서버에 적고 보낸다 (받는 쪽은 적힌 만큼만)
  const pid = party.id, myName = ctx.myName();
  const sids = others.map(() => `q${Date.now().toString(36)}${Math.floor(Math.random() * 1e9).toString(36)}`);
  void (src && net.shareOn() ? net.sharePut('party', others.map((m, k) => ({ sid: sids[k], src, cash: each }))) : Promise.resolve('off' as const)).then((r) => {
    others.forEach((m, k) => net.sendParty({ k: 'cash', to: m.id, pid, amt: each, name: myName, ...(r === 'ok' ? { sid: sids[k], srv: 1 } : {}) }));
  });
  const mine = amount - each * others.length;
  const c = ctx.cur();
  c.add(mine); ctx.save();
  ctx.feed(fill(ctx.L().partyCashOut, { n: c.fmt(amount), k: others.length, m: c.fmt(mine) }), 'good');
  return true;
}
/** 주운 물건: 곁에 파티원이 있으면 주사위 — 정했으면 true (내가 이겼으면 이미 넣었다) */
export function rollLoot(key: string, n: number, src?: string): boolean {
  if (!ctx || !party) return false;
  const me = ctx.me();
  const here = party.members.filter((m) => m.id === me || ctx!.present(m.id));
  if (here.length < 2) return false;
  const rolls = here.map((m) => ({ id: m.id, name: m.id === me ? ctx!.myName() : m.name, v: 1 + Math.floor(Math.random() * 100) }));
  let win = rolls[0];
  for (const r of rolls) if (r.v > win.v) win = r;
  // 79차: 서버가 확인한 더미의 물건을 남이 이겼으면 그 몫을 서버에 적고 알린다
  const pid = party.id, sid = `r${Date.now().toString(36)}${Math.floor(Math.random() * 1e9).toString(36)}`;
  void (win.id !== me && src && net.shareOn() ? net.sharePut('party', [{ sid, src, item: key, n }]) : Promise.resolve('off' as const)).then((r) => net.sendParty({ k: 'roll', pid, item: key, n, rolls, win: win.id, ...(r === 'ok' ? { sid, srv: 1 } : {}) }));
  onParty({ k: 'roll', pid: party.id, item: key, n, rolls, win: win.id, from: me });
  return true;
}
function renderChip() {
  document.querySelector('.party-chip')?.remove();
  if (!ctx || !party) return;
  const L = ctx.L(), me = ctx.me();
  const el = document.createElement('div');
  el.className = 'party-chip';
  const h = document.createElement('b'); h.textContent = `${L.partyTitle} ${party.members.length}/3`;
  el.appendChild(h);
  for (const m of party.members) { const s = document.createElement('span'); s.textContent = m.id === me ? ctx.myName() : m.name; if (m.id === party.leader) s.className = 'lead'; if (m.id !== me && !ctx.present(m.id)) s.classList.add('away'); el.appendChild(s); }
  const x = document.createElement('button'); x.textContent = L.partyLeave; x.onclick = () => partyLeave();
  el.appendChild(x);
  document.body.appendChild(el);
}
/** 구역을 옮겼을 때 · 사람이 오가면 칩의 '곁에 있음' 표시를 다시 */
export function refreshParty() { if (party) renderChip(); }

// ───────── 거래 ─────────
let trade: { with: string; name: string; mine: Offer; theirs: Offer; myLock: boolean; theirLock: string | null; el: HTMLElement; verifying?: boolean } | null = null;
const sigOf = (a: Offer, b: Offer) => JSON.stringify([a, b]);
const cleanOffer = (o: unknown): Offer | null => {
  const r = o as Offer | undefined;
  if (!r || !Array.isArray(r.items)) return null;
  const items = r.items.slice(0, 12).map((x) => ({ key: String(x?.key ?? ''), n: Math.max(1, Math.min(999, Math.floor(Number(x?.n) || 1))) })).filter((x) => ctx!.itemName(x.key));
  return { items, money: Math.max(0, Math.min(1e9, Math.floor(Number(r.money) || 0))) };
};
export function tradeInvite(id: string, name: string) {
  if (!ctx) return;
  if (trade) { ctx.toast(fill(ctx.L().tradeBusy, { name: trade.name })); return; }
  net.sendTrade({ k: 'ask', to: id, name: ctx.myName() });
  ctx.toast(fill(ctx.L().tradeSent, { name }));
}
function onTrade(p: Record<string, unknown>) {
  if (!ctx) return;
  const L = ctx.L(), from = String(p.from ?? ''), name = String(p.name ?? '').slice(0, 24) || ctx.nameOf(from);
  if (p.k === 'ask') {
    if (trade) { net.sendTrade({ k: 'busy', to: from }); return; }
    ask(fill(L.tradeAsk, { name }), () => { net.sendTrade({ k: 'yes', to: from, name: ctx!.myName() }); openTrade(from, name); }, () => net.sendTrade({ k: 'no', to: from }));
    return;
  }
  if (p.k === 'yes') { if (!trade) openTrade(from, name); return; }
  if (p.k === 'no') { ctx.toast(fill(L.tradeNo, { name: ctx.nameOf(from) || name })); return; }
  if (p.k === 'busy') { ctx.toast(fill(L.tradeBusy, { name: ctx.nameOf(from) || name })); return; }
  if (!trade || trade.with !== from) return;
  if (p.k === 'offer') { const o = cleanOffer(p.offer); if (!o) return; trade.theirs = o; trade.myLock = false; trade.theirLock = null; drawTrade(); return; }
  if (p.k === 'lock') { trade.theirLock = String(p.sig ?? ''); drawTrade(); maybeCommit(); return; }
  if (p.k === 'commit') { // 상대가 먼저 확인했다: 내 쪽을 맞춰 보고 바꾼 뒤 알린다
    if (!trade.myLock || p.sig !== sigOf(trade.theirs, trade.mine)) { net.sendTrade({ k: 'fail', to: from }); return; }
    if (!canPay(trade.mine)) { net.sendTrade({ k: 'fail', to: from }); endTrade(L.tradeLack); return; }
    const t0 = trade, sig = String(p.sig);
    void ctx.verify(from, sig, t0.mine).then((v) => { // 78차: 서버 저장본과 맞춰 본 뒤에
      if (trade !== t0) return;
      if (v !== 'ok') { net.sendTrade({ k: 'fail', to: from }); endTrade(L.tradeLack); return; }
      swap(t0.mine, t0.theirs);
      net.sendTrade({ k: 'ack', to: from, sig });
      endTrade(L.tradeDone, 'good');
    });
    return;
  }
  if (p.k === 'ack') { if (trade.myLock) { swap(trade.mine, trade.theirs); endTrade(L.tradeDone, 'good'); } return; }
  if (p.k === 'fail' || p.k === 'cancel') { endTrade(L.tradeCanceled); return; }
}
function canPay(o: Offer) {
  const c = ctx!.cur();
  if (o.money > c.get()) return false;
  return o.items.every((x) => ctx!.has(x.key, x.n));
}
function swap(mine: Offer, theirs: Offer) {
  const c = ctx!.cur();
  for (const x of mine.items) ctx!.take(x.key, x.n);
  if (mine.money) c.add(-mine.money);
  for (const x of theirs.items) ctx!.give(x.key, x.n);
  if (theirs.money) c.add(theirs.money);
  ctx!.save();
}
/** 둘 다 확인했으면 아이디가 앞선 쪽이 먼저 맞춰 보고 상대에게 넘긴다 */
function maybeCommit() {
  if (!trade || !trade.myLock || !trade.theirLock) return;
  if (trade.theirLock !== sigOf(trade.theirs, trade.mine)) return;
  if (ctx!.me() > trade.with) return; // 상대가 먼저 한다
  if (!canPay(trade.mine)) { net.sendTrade({ k: 'cancel', to: trade.with }); endTrade(ctx!.L().tradeLack); return; }
  const t0 = trade, sig = sigOf(trade.mine, trade.theirs);
  if (t0.verifying) return;
  t0.verifying = true;
  void ctx!.verify(t0.with, sig, t0.mine).then((v) => { // 78차: 서버 저장본과 맞춰 본 뒤에 넘긴다
    t0.verifying = false;
    if (trade !== t0) return;
    if (v !== 'ok') { net.sendTrade({ k: 'cancel', to: t0.with }); endTrade(ctx!.L().tradeLack); return; }
    net.sendTrade({ k: 'commit', to: t0.with, sig });
  });
}
function endTrade(msg: string, tone: 'good' | '' = '') {
  trade?.el.remove();
  trade = null;
  ctx?.toast(msg, tone);
}
function sendOffer() {
  if (!trade) return;
  trade.myLock = false; trade.theirLock = null;
  net.sendTrade({ k: 'offer', to: trade.with, offer: trade.mine });
  drawTrade();
}
function openTrade(id: string, name: string) {
  document.querySelector('.trade-panel')?.remove();
  const el = document.createElement('div');
  el.className = 'trade-panel';
  document.body.appendChild(el);
  trade = { with: id, name, mine: { items: [], money: 0 }, theirs: { items: [], money: 0 }, myLock: false, theirLock: null, el };
  drawTrade();
}
function drawTrade() {
  if (!trade || !ctx) return;
  const L = ctx.L(), c = ctx.cur(), tr = trade;
  const el = tr.el;
  el.innerHTML = '';
  const head = document.createElement('div'); head.className = 'tp-head';
  const h = document.createElement('b'); h.textContent = fill(L.tradeTitle, { name: tr.name });
  const x = document.createElement('button'); x.className = 'menu-close'; x.textContent = '✕'; x.onclick = () => { net.sendTrade({ k: 'cancel', to: tr.with }); endTrade(L.tradeCanceled); };
  head.append(h, x); el.appendChild(head);
  const cols = document.createElement('div'); cols.className = 'tp-cols';
  const side = (title: string, o: Offer, mine: boolean, locked: boolean) => {
    const col = document.createElement('div'); col.className = `tp-col${locked ? ' locked' : ''}`;
    const t = document.createElement('h5'); t.textContent = title + (locked ? ` · ${L.tradeLocked}` : ''); col.appendChild(t);
    const list = document.createElement('div'); list.className = 'tp-list';
    if (!o.items.length && !o.money) { const e = document.createElement('i'); e.textContent = L.tradeEmpty; list.appendChild(e); }
    o.items.forEach((it, k) => {
      const r = document.createElement('div'); r.className = 'tp-item';
      const s = document.createElement('span'); s.textContent = `${ctx!.itemName(it.key)}${it.n > 1 ? ` ×${it.n}` : ''}`; r.appendChild(s);
      if (mine) { const del = document.createElement('button'); del.textContent = '−'; del.onclick = () => { tr.mine.items.splice(k, 1); sendOffer(); }; r.appendChild(del); }
      list.appendChild(r);
    });
    if (o.money) { const r = document.createElement('div'); r.className = 'tp-item money'; r.textContent = `${c.label} ${c.fmt(o.money)}`; list.appendChild(r); }
    col.appendChild(list);
    return col;
  };
  cols.append(side(L.tradeMine, tr.mine, true, tr.myLock), side(L.tradeTheirs, tr.theirs, false, !!tr.theirLock));
  el.appendChild(cols);
  // 내 쪽에 넣기: 가방 물건 · 개수 · 돈
  const add = document.createElement('div'); add.className = 'tp-add';
  const sel = document.createElement('select');
  const bag = ctx.bag().map((b) => ({ ...b, n: b.n - (tr.mine.items.find((m) => m.key === b.key)?.n ?? 0) })).filter((b) => b.n > 0);
  for (const b of bag) { const o = document.createElement('option'); o.value = b.key; o.textContent = `${b.name} (${b.n})`; sel.appendChild(o); }
  const qty = document.createElement('input'); qty.type = 'number'; qty.min = '1'; qty.value = '1'; qty.className = 'tp-qty';
  const put = document.createElement('button'); put.textContent = L.tradePut; put.disabled = !bag.length;
  put.onclick = () => {
    const b = bag.find((x) => x.key === sel.value); if (!b) return;
    const n = Math.max(1, Math.min(b.n, Math.floor(Number(qty.value) || 1)));
    const ex = tr.mine.items.find((m) => m.key === b.key);
    if (ex) ex.n += n; else if (tr.mine.items.length < 12) tr.mine.items.push({ key: b.key, n });
    sendOffer();
  };
  const lb = document.createElement('label'); lb.textContent = L.tradeAdd;
  add.append(lb, sel, qty, put);
  el.appendChild(add);
  const money = document.createElement('div'); money.className = 'tp-add';
  const ml = document.createElement('label'); ml.textContent = `${L.tradeMoney} (${c.label} · ${c.fmt(c.get())})`;
  const mi = document.createElement('input'); mi.type = 'number'; mi.min = '0'; mi.value = String(tr.mine.money); mi.className = 'tp-money';
  mi.onchange = () => { tr.mine.money = Math.max(0, Math.min(c.get(), Math.floor(Number(mi.value) || 0))); sendOffer(); };
  money.append(ml, mi);
  el.appendChild(money);
  const row = document.createElement('div'); row.className = 'tp-row';
  const st = document.createElement('p'); st.className = 'tp-state';
  st.textContent = tr.myLock && !tr.theirLock ? L.tradeWait : !tr.myLock && tr.theirLock ? L.tradeTheyLocked : '';
  const lock = document.createElement('button'); lock.className = 'primary'; lock.textContent = tr.myLock ? L.tradeLocked : L.tradeLock; lock.disabled = tr.myLock;
  lock.onclick = () => { tr.myLock = true; net.sendTrade({ k: 'lock', to: tr.with, sig: sigOf(tr.mine, tr.theirs) }); drawTrade(); maybeCommit(); };
  const cancel = document.createElement('button'); cancel.textContent = L.tradeCancel; cancel.onclick = () => { net.sendTrade({ k: 'cancel', to: tr.with }); endTrade(L.tradeCanceled); };
  row.append(st, lock, cancel);
  el.appendChild(row);
}
/** 거래 상대가 구역을 떠났다 */
export function tradePeerGone(id: string) { if (trade && trade.with === id) endTrade(ctx!.L().tradeGone); }
