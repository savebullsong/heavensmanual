// 69차 파티 · 거래 — 같은 구역 사람끼리 (같은 실시간 방으로 말을 주고받는다)
// 파티: 사람을 눌러 '파티 신청' → 받아들이면 함께. 229차 네 명까지 (권속 포함). 누가 돈을 주우면 곁에 있는 파티원과 똑같이 나누고,
//       괴물이 떨군 물건을 주우면 주사위(1~100)로 임자를 정한다. 구역을 옮겨도 파티는 남지만, 나눔은 같은 구역에 있을 때만.
// 거래: '거래 신청' → 받아들이면 둘 다 거래 창. 줄 물건 · 돈을 올리고 둘 다 '확인'하면 바뀐다
//       (아이디가 앞선 쪽이 먼저 확인 → 상대가 받고 → 처음 쪽이 마저 — 한쪽만 바뀌는 일이 없게)
import * as net from './net.ts';
import { X170t } from './i170.ts';
import { X177 } from './i177.ts';
import type { Lang } from './i18n.ts';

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
  /** 181차: 내 화면(1배 기준) 안이나 가장자리 조금 밖에 있는가 — 돈 · 물건 나눔은 이 사람들만 */
  near?(id: string): boolean;
  nameOf(id: string): string;
  /** 228차: 같은 해방결사원이면 까닭 한 줄 (결사원끼리는 일반 결속을 맺지 못한다 — 해방 결속으로) · 아니면 '' */
  comradeBlock?(id: string): string;
  /** 지금 세계의 돈 (지옥 = 노전 · 그 밖 = 지갑) */
  /** 170차: unit = 보이는 돈 하나가 바트로 얼마인가의 거꾸로 (원 40 · 유로 0.026 · 지옥 노전 1) — 입력칸은 보이는 단위로 받는다 · int = 노전처럼 정수만 */
  cur(): { label: string; get(): number; add(n: number): void; fmt(n: number): string; unit: number; int: boolean };
  /** 거래에 낼 수 있는 가방 물건 (차고 있는 것 빼고) */
  bag(): { key: string; n: number; name: string }[];
  give(key: string, n: number): void;
  take(key: string, n: number): boolean;
  has(key: string, n: number): boolean;
  itemName(key: string): string;
  /** 170차 거래 창: 물건 그림 · 지금 말 */
  icon(key: string): HTMLCanvasElement | null;
  lang(): Lang;
  toast(s: string, tone?: 'good' | 'evil' | ''): void;
  /** 91차: 자주 뜨는 파티 소식(나눔 · 주사위 · 들고 남)은 화면 아래 작은 줄로 — 알림으로 화면을 덮지 않게 */
  feed(s: string, tone?: 'good' | 'evil' | ''): void;
  L(): SocialText;
  save(): void;
  /** 78차 서버 검증: 내놓는 것이 서버 저장본에 있는가 (로그인한 사람만) */
  verify(peer: string, sig: string, give: Offer): Promise<string>;
  /** 177차 깃털 상품(키가 'fg:'로 시작): 서버 장부를 두 사람 몫 한 번에 옮긴다 — 먼저 부르면 'wait' · 뒤에 부르면 'done' (실패면 그 까닭) */
  fgSettle?(peer: string, sig: string, give: Record<string, number>, get: Record<string, number>): Promise<string>;
  fgDone?(peer: string, sig: string): Promise<boolean>;
  /** 거래 창 가방 칸 아래 한 줄 (깃털은 거래할 수 없다) */
  bagNote?(): string;
  /** 177차 거래할 수 있는 물건인가 (상대가 보낸 칸도 걸러 낸다) */
  /** 332차: 받을 사람이 이미 가진 것이면 거래되지 않는 물건 (모라의 딤섬) — 그 까닭 한 줄 · 아니면 '' */ dupNote?: (key: string) => string;
  tradable?(key: string): boolean;
  /** 213차 같은 방의 파티원이 14층 배급 창에 반쪽빵을 돌려주었다 (until = 사다리가 다시 올라가는 때) */
  rationOpen?(until: number, name: string): void;
}
/** 229차: 결속은 넷까지 (권속도 한 자리 — 사람이 넷에 못 미치면 남는 자리에 권속이 선다) */
export const BOND_MAX = 4;
export interface Party { id: string; leader: string; members: { id: string; name: string }[] }
/** 228차 후속 해방 결속: 결사원 가운데 결속한 이들 (main 이 명단을 준다) — 일반 결속이 없을 때 전리품 나눔 · 곁의 동료 셈에 쓴다 */
let libParty: (() => Party | null) | null = null;
export function setLibParty(f: () => Party | null) { libParty = f; }
/** 전리품을 나누는 무리: 일반 결속 → 해방 결속 (둘은 함께 맺을 수 없다) */
const lootParty = (): Party | null => party ?? libParty?.() ?? null;
export type Offer = { items: { key: string; n: number }[]; money: number };

let ctx: SocialCtx | null = null;
let party: Party | null = null;
/** 181차: 파티를 이 기기에 적어 둔다 — 다시 접속해도(새로 고침 · 끊김) 같은 파티로 돌아온다. 남은 사람의 파티도 그대로 (나간 사람 자리를 비워 두고 기다린다) */
const PARTY_KEEP_MS = 12 * 3600e3, partyKey = () => `hm.party.v1.${ctx?.me() ?? ''}`; // 사람마다 (한 기기에 여러 계정 · 시험용 탭)
function partySave() { try { if (party) localStorage.setItem(partyKey(), JSON.stringify({ party, at: Date.now(), me: ctx?.me() ?? '' })); else localStorage.removeItem(partyKey()); } catch { /* 저장 못 해도 그대로 */ } }
function partyLoad(): Party | null {
  try {
    const v = JSON.parse(localStorage.getItem(partyKey()) ?? 'null') as { party?: Party; at?: number; me?: string } | null;
    if (!v?.party || !Array.isArray(v.party.members) || Date.now() - (v.at ?? 0) > PARTY_KEEP_MS) return null;
    const me = ctx?.me() ?? '';
    if (!me || v.me !== me || !v.party.members.some((m) => m.id === me)) return null; // 다른 계정 · 손님 번호가 바뀌었으면 버린다
    return { id: String(v.party.id), leader: String(v.party.leader), members: v.party.members.slice(0, BOND_MAX).map((m) => ({ id: String(m.id), name: String(m.name ?? '').slice(0, 24) })) };
  } catch { return null; }
}
function setParty(p: Party | null) {
  if ((party?.id ?? '') !== (p?.id ?? '')) { bondLog.length = 0; bondUnread = 0; bondPos.clear(); } // 225차: 다른 결속이 되면 예전 결속의 말 · 자리는 지운다
  party = p; partySave();
}
/** 225차: 내가 묻고 · 내가 받아들인 사람만 (남이 꾸민 '받아들였다' · 명단으로 결속에 끌려 들어가지 않게 — 결속끼리는 쳐도 범죄가 아니다) */
const askedTo = new Map<string, number>(), saidYes = new Map<string, number>();
const recent = (m: Map<string, number>, id: string, ms: number) => Date.now() - (m.get(id) ?? 0) < ms;
/** 181차: 내가 떠난 파티 번호 (스스로 떠났거나 다른 파티로 옮겼다) — 그 파티 사람을 다시 만나면 '떠났다'고 알려 준다 (아직 파티를 되찾지 못한 채 다시 접속한 때와 헷갈리지 않게) */
const leftKey = () => `hm.partyLeft.v1.${ctx?.me() ?? ''}`;
function leftHas(pid: string): boolean { try { return (JSON.parse(localStorage.getItem(leftKey()) ?? '[]') as string[]).includes(pid); } catch { return false; } }
function leftAdd(pid: string) { try { const a = (JSON.parse(localStorage.getItem(leftKey()) ?? '[]') as string[]).filter((x) => x !== pid); a.push(pid); localStorage.setItem(leftKey(), JSON.stringify(a.slice(-10))); } catch { /* 그대로 */ } }
const fill = (s: string, m: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k) => String(m[k] ?? ''));

export function initSocial(c: SocialCtx) {
  ctx = c;
  net.setSocial({ party: onParty, trade: onTrade, lootReq: () => undefined });
  setTimeout(() => { if (!party) { const p0 = partyLoad(); if (p0) { party = p0; renderChip(); } } }, 1500); // 181차: 다시 접속하면 이 기기에 적어 둔 파티로 바로
  // 181차: 파티 숨소리 — 8초마다 내가 든 파티를 같은 구역에 알린다 (다시 접속한 사람은 돌아오고 · 떠난 사람은 들킨다)
  setInterval(() => { if (!ctx) return; if (!party) { const p0 = partyLoad(); if (p0) { party = p0; renderChip(); } } net.sendParty({ k: 'here', pid: party?.id ?? '', ...(party ? { party } : {}) }); }, 8000);
}
export function setLootReq(f: (from: string, id: number) => void) {
  if (!ctx) return;
  net.setSocial({ party: onParty, trade: onTrade, lootReq: f });
}
export function partyNow() { return party; }
/** 217차 파티 경험치: 곁(같은 구역 · 화면 가까이)에 있는 파티원 수 — 나를 넣어서 (파티가 없으면 1) */
export function partyHere(): number { const pt = lootParty(); if (!ctx || !pt) return 1; const me = ctx.me(); return Math.min(BOND_MAX, Math.max(1, pt.members.filter((m) => m.id === me || (ctx!.near ? ctx!.near(m.id) : ctx!.present(m.id))).length)); } // 228차 후속: 해방 결속도 · 셋까지 (무리 사냥 · 경험치 덤은 일반 결속의 최대와 같게)
/** 213차: 14층 배급 창에 반쪽빵을 돌려주었다 — 같은 방의 파티원에게도 사다리를 (언제까지) */
export function partyRation(until: number) { if (party && party.members.length > 1 && ctx) net.sendParty({ k: 'ration', pid: party.id, until, name: ctx.myName() }); }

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
  if (party && party.members.length >= BOND_MAX) { ctx.toast(L.partyFull); return; }
  if (party?.members.some((m) => m.id === id)) return;
  { const why = ctx.comradeBlock?.(id); if (why) { ctx.toast(why, 'evil'); return; } } // 228차
  net.sendParty({ k: 'ask', to: id, name: ctx.myName(), pid: party?.id ?? '' });
  askedTo.set(id, Date.now());
  ctx.toast(fill(L.partySent, { name }));
}
export function partyLeave() {
  if (!ctx || !party) return;
  net.sendParty({ k: 'leave', pid: party.id });
  bondDm({ k: 'leave' }); // 225차: 다른 곳의 결속에게도
  leftAdd(party.id);
  setParty(null);
  renderChip();
  ctx.toast(ctx.L().partyGone);
}
function broadcastRoster() { if (party) { partySave(); net.sendParty({ k: 'roster', party }); bondDm({ k: 'roster', party }); } } // 225차: 다른 곳의 결속에게도
/** 181차: 파티원이 떠났다 (떠난다고 말했거나 · 다시 만났을 때 다른 파티 · 파티 없음) — 알림과 아래 줄 둘 다 */
function memberGone(id: string, name: string) {
  if (!ctx || !party) return;
  party.members = party.members.filter((m) => m.id !== id);
  if (party.leader === id) party.leader = party.members[0]?.id ?? '';
  const L = ctx.L();
  ctx.toast(fill(L.partyLeft, { name: ctx.nameOf(id) || name }));
  bondPos.delete(id);
  if (party.members.length <= 1) { setParty(null); ctx.feed(L.partyGone); } else partySave();
  renderChip();
}
function onParty(p: Record<string, unknown>) {
  if (!ctx) return;
  const L = ctx.L(), me = ctx.me(), from = String(p.from ?? ''), name = String(p.name ?? '').slice(0, 24) || ctx.nameOf(from);
  switch (p.k) {
    case 'ask':
      if (p.to !== me) return;
      if (party) { net.sendParty({ k: 'busy', to: from }); return; }
      if (ctx.comradeBlock?.(from)) { net.sendParty({ k: 'no', to: from }); return; } // 228차: 결사원끼리는 일반 결속 불가 (옛 판이 보낸 요청도)
      ask(fill(L.partyAsk, { name }), () => { saidYes.set(from, Date.now()); net.sendParty({ k: 'yes', to: from, name: ctx!.myName() }); }, () => net.sendParty({ k: 'no', to: from }));
      return;
    case 'hall': if (party && p.pid === party.id && from !== me) ctx.feed(fill(L.partyHall, { name }), 'good'); return; // 145차: 파티원이 찬송의 대회당으로 들어갔다
    case 'say': if (party && p.pid === party.id && from !== me && party.members.some((m) => m.id === from) && typeof p.t === 'string') bondHeard(from, name, p.t); return; // 225차: 서버 길이 없을 때 같은 방의 결속 대화
    case 'ration': if (party && p.pid === party.id && from !== me && party.members.some((m) => m.id === from)) ctx.rationOpen?.(Number(p.until) || 0, name); return; // 213차
    case 'here': { // 181차 숨소리
      const pid = String(p.pid ?? '');
      if (party && pid && party.members.some((m) => m.id === from) && pid !== party.id) { memberGone(from, name); return; } // 내 파티원이 다른 파티에 들었다 — 떠났다 (파티 없음은 다시 접속해 아직 되찾지 못한 때일 수 있어 기다린다)
      if (party && pid === party.id) { // 같은 결속인데 내 명단에 없는 사람이 있다 (내가 다시 접속하기 전에 들어온 사람) — 225차: 내 명단에 이미 있는 사람이 알려 준 명단으로만 맞춘다 (새로 온 이가 스스로 들어왔다고 하는 것은 믿지 않는다)
        const r = p.party as Party | undefined;
        if (party.members.some((m) => m.id === from) && r && Array.isArray(r.members) && r.members.some((m) => m?.id === me)) {
          const add = r.members.filter((m) => m && typeof m.id === 'string' && !party!.members.some((x) => x.id === m.id));
          if (add.length && party.members.length + add.length <= BOND_MAX) { for (const m of add) party.members.push({ id: String(m.id), name: String(m.name ?? '').slice(0, 24) }); partySave(); renderChip(); }
        }
        return;
      }
      if (pid && (party ? party.id !== pid : leftHas(pid))) { const r = p.party as Party | undefined; if (r && Array.isArray(r.members) && r.members.some((m) => m?.id === me)) net.sendParty({ k: 'notin', pid, to: from }); } // 나는 그 파티를 떠났다(또는 다른 파티에 들었다) — 그쪽 명단에서 빼게
      return;
    }
    case 'notin': if (p.to === me && party && p.pid === party.id && party.members.some((m) => m.id === from)) memberGone(from, name); return;
    case 'no': if (p.to === me) ctx.toast(fill(L.partyNo, { name: ctx.nameOf(from) })); return;
    case 'busy': if (p.to === me) ctx.toast(fill(L.partyBusy, { name: ctx.nameOf(from) })); return;
    case 'yes':
      if (p.to !== me || !recent(askedTo, from, 40_000)) return; // 225차: 내가 묻지 않은 '받아들였다'는 버린다
      askedTo.delete(from);
      if (!party) setParty({ id: `${me}-${Date.now().toString(36)}`, leader: me, members: [{ id: me, name: ctx.myName() }] });
      if (!party) return;
      if (party.members.length >= BOND_MAX) { ctx.toast(L.partyFull); return; }
      if (!party.members.some((m) => m.id === from)) party.members.push({ id: from, name });
      broadcastRoster(); renderChip();
      ctx.feed(fill(L.partyJoined, { name }), 'good');
      return;
    case 'roster': {
      const r = p.party as Party | undefined;
      if (!r || typeof r.id !== 'string' || !Array.isArray(r.members)) return;
      const mine = r.members.some((m) => m?.id === me);
      const known = !!party?.members.some((m) => m.id === from) || recent(saidYes, from, 60_000); // 225차: 내 결속의 사람 · 방금 내가 받아들인 사람의 명단만
      if (!known) return;
      if (mine) {
        const fresh = party?.id !== r.id;
        if (fresh && party) leftAdd(party.id); // 다른 파티로 옮겼다
        setParty({ id: r.id, leader: String(r.leader), members: r.members.slice(0, BOND_MAX).map((m) => ({ id: String(m.id), name: String(m.name ?? '').slice(0, 24) })) });
        renderChip();
        if (fresh) ctx.feed(L.partyYouJoined, 'good');
      } else if (party?.id === r.id) { setParty(null); renderChip(); }
      return;
    }
    case 'leave':
      if (!party || p.pid !== party.id) return;
      memberGone(from, name); // 181차: 떠난 사람은 알림으로도 (아래 줄만으로는 놓치기 쉬웠다)
      return;
    case 'cash': {
      const pt = lootParty();
      if (p.to !== me || !pt || p.pid !== pt.id || !pt.members.some((m) => m.id === from)) return;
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
      const pt = lootParty();
      if (!pt || p.pid !== pt.id) return;
      const rolls = Array.isArray(p.rolls) ? (p.rolls as { id: string; name: string; v: number }[]).slice(0, 12) : []; // 228차 후속: 해방 결속은 열둘까지
      const key = String(p.item ?? ''), n = Math.max(1, Math.min(99, Number(p.n) || 1)), win = String(p.win ?? '');
      if (!ctx.itemName(key)) return;
      const top = [...rolls].sort((a, b) => (Number(b.v) || 0) - (Number(a.v) || 0)); // 228차 후속: 높은 눈부터 넷 · 나머지는 '+N' (열둘이 굴리면 줄이 너무 길다)
      const list = top.slice(0, 4).map((r) => `${String(r.name).slice(0, 24)} ${Math.max(1, Math.min(100, Number(r.v) || 1))}`).join(' · ') + (top.length > 4 ? ` · +${top.length - 4}` : '');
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
/** 주운 돈 — 181차: 곁(화면 안 · 가장자리 조금 밖)의 파티원과 기여도대로. 괴물이 떨군 돈은 이미 기여한 사람마다 제 몫의 더미라서,
 *  내 더미는 그대로 내 것 — 다만 그 괴물에 피해를 주지 않은 곁의 파티원이 있으면 1할을 그들에게 똑같이 (기여한 나는 9할).
 *  cb = 그 판의 기여자들 (모르면 비어 있다 — 그럼 곁의 파티원은 모두 기여 없음). 나눴으면 true (내 몫은 이미 넣었다) */
export function splitCash(amount: number, src?: string, cb?: string[]): boolean {
  const party = lootParty(); // 228차 후속: 해방 결속도 나눈다
  if (!ctx || !party) return false;
  const me = ctx.me(), near = (id: string) => (ctx!.near ? ctx!.near(id) : ctx!.present(id));
  const contrib = new Set(cb ?? []);
  const others = party.members.filter((m) => m.id !== me && near(m.id) && !contrib.has(m.id));
  if (!others.length) return false;
  const pool = Math.floor(amount * 0.1), each = Math.floor(pool / others.length);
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
  const party = lootParty(); // 228차 후속: 해방 결속도 주사위
  if (!ctx || !party) return false;
  const me = ctx.me();
  const here = party.members.filter((m) => m.id === me || (ctx!.near ? ctx!.near(m.id) : ctx!.present(m.id))); // 181차: 곁(화면 안 · 가장자리 조금 밖)의 파티원만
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
/** 225차: 결속은 위쪽 '결속' 단추 · 창으로 (예전 파티 칩은 지웠다) — 바뀌면 알린다 */
function renderChip() { document.querySelector('.party-chip')?.remove(); bondHook?.('roster'); }
/** 구역을 옮겼을 때 · 사람이 오가면 칩의 '곁에 있음' 표시를 다시 */
export function refreshParty() { if (party) renderChip(); }

// ───────── 거래 ─────────
/** 212차: 거래 창에서 마지막으로 누른 입력 (mouse · touch · pen) · 손가락으로 한 번 누른 칸 (두 번 누르기를 알아보려고 — 창을 다시 그려도 남게) */
let tradePT = '';
let tradeTap: { key: string; zone: 'bag' | 'mine' | 'theirs'; t: number } | null = null;
let tradeTipT = 0;
/** 이 기기가 손가락이 먼저인가 (머리글 안내 글 고르기) */
const fingerFirst = () => tradePT === 'touch' || tradePT === 'pen' || (typeof matchMedia !== 'undefined' && matchMedia('(hover: none)').matches);
let trade: { with: string; name: string; mine: Offer; theirs: Offer; myLock: boolean; theirLock: string | null; el: HTMLElement; verifying?: boolean; changed?: Set<string>; changedAt?: number; pick?: string | null; /** 177차 거래 창마다 다른 번호 (깃털 상품 장부 서명) · 장부를 적어 두고 상대를 기다리는 중 */ tid: string; fgSig?: string; fgTimer?: number } | null = null;
/** 177차 깃털 상품: 'fg:lift' → lift */
const isFg = (k: string) => k.startsWith('fg:');
const fgPart = (o: Offer) => { const r: Record<string, number> = {}; for (const x of o.items) if (isFg(x.key)) r[x.key.slice(3)] = (r[x.key.slice(3)] ?? 0) + x.n; return r; };
const hasFg = (a: Offer, b: Offer) => a.items.some((x) => isFg(x.key)) || b.items.some((x) => isFg(x.key));
const noFg = (o: Offer): Offer => ({ items: o.items.filter((x) => !isFg(x.key)), money: o.money });
const newTid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
const askTid = new Map<string, string>();
const sigOf = (a: Offer, b: Offer) => JSON.stringify([a, b]);
/** 170차: 거래하는 돈은 바트로 센트(0.01)까지 — 양쪽이 같은 수를 갖게 한 번 더 맞춘다 */
const cents = (n: number) => Math.round(n * 100) / 100;
/** 받은 제안을 걸러 낸다 — 262차: 상대가 올린 물건은 '이름을 아는 물건이면' 그대로 둔다.
 *  예전엔 내 쪽의 거래 가능 여부(내가 잠근 물건 · 234차)로 상대 물건까지 걸러, 내가 같은 물건을 잠가 두면 상대가 올린 것이 내 화면에 보이지 않았다 —
 *  두 사람이 본 거래가 달라 '거래 완료'가 끝내 넘어가지 않던 것. 깃털 상품 · 권속 계약('fg:')은 이름을 서버에서 읽어 오는 중이어도 둔다 */
const cleanOffer = (o: unknown): Offer | null => {
  const r = o as Offer | undefined;
  if (!r || !Array.isArray(r.items)) return null;
  const items = r.items.slice(0, 12).map((x) => ({ key: String(x?.key ?? '').slice(0, 80), n: Math.max(1, Math.min(1_000_000, Math.floor(Number(x?.n) || 1))) })).filter((x) => x.key && (x.key.startsWith('fg:') || !!ctx!.itemName(x.key))); // 262차: 999개 상한을 넘는 묶음(탄 · 재료)도 같은 수로
  return { items, money: Math.max(0, Math.min(1e9, cents(Number(r.money) || 0))) }; // 170차: 바트를 센트까지 (유로 · 홍콩 달러로 낸 돈이 바트 정수로 깎이지 않게)
};
export function tradeInvite(id: string, name: string) {
  if (!ctx) return;
  if (trade) { ctx.toast(fill(ctx.L().tradeBusy, { name: trade.name })); return; }
  const tid = newTid(); askTid.set(id, tid); // 177차
  net.sendTrade({ k: 'ask', to: id, name: ctx.myName(), tid });
  ctx.toast(fill(ctx.L().tradeSent, { name }));
}
function onTrade(p: Record<string, unknown>) {
  if (!ctx) return;
  const L = ctx.L(), from = String(p.from ?? ''), name = String(p.name ?? '').slice(0, 24) || ctx.nameOf(from);
  if (p.k === 'ask') {
    if (trade) { net.sendTrade({ k: 'busy', to: from }); return; }
    const tid = String(p.tid ?? '').slice(0, 40) || newTid();
    ask(fill(L.tradeAsk, { name }), () => { net.sendTrade({ k: 'yes', to: from, name: ctx!.myName(), tid }); openTrade(from, name, tid); }, () => net.sendTrade({ k: 'no', to: from }));
    return;
  }
  if (p.k === 'yes') { if (!trade) openTrade(from, name, String(p.tid ?? '').slice(0, 40) || askTid.get(from) || newTid()); askTid.delete(from); return; }
  if (p.k === 'no') { ctx.toast(fill(L.tradeNo, { name: ctx.nameOf(from) || name })); return; }
  if (p.k === 'busy') { ctx.toast(fill(L.tradeBusy, { name: ctx.nameOf(from) || name })); return; }
  if (!trade || trade.with !== from) return;
  if (p.k === 'offer') { // 170차: 바뀐 칸을 깜빡이게 — 확인 직전에 슬쩍 바꾸는 속임수를 알아보게
    const o = cleanOffer(p.offer); if (!o) return;
    const was = new Map(trade.theirs.items.map((x) => [x.key, x.n])), ch = new Set<string>();
    for (const x of o.items) if (was.get(x.key) !== x.n) ch.add(x.key);
    for (const k of was.keys()) if (!o.items.some((x) => x.key === k)) ch.add('-' + k);
    if (o.money !== trade.theirs.money) ch.add('$');
    if (!ch.size && JSON.stringify(o) === JSON.stringify(trade.theirs)) { if (p.re) drawTrade(); return; } // 262차: 같은 제안을 다시 받으면(맞춰 보기) 확인은 그대로
    const anyLock = trade.myLock || !!trade.theirLock;
    trade.theirs = o; trade.myLock = false; trade.theirLock = null;
    if (ch.size) { trade.changed = ch; trade.changedAt = performance.now(); if (anyLock) ctx.toast(fill(X170t[ctx.lang()].changed, { name: trade.name })); }
    { const d = o.items.map((x) => ctx!.dupNote?.(x.key) ?? '').find(Boolean); if (d && ch.size) ctx.toast(d, 'evil'); } // 332차
    drawTrade(); return;
  }
  if (p.k === 'lock') {
    trade.theirLock = String(p.sig ?? '');
    // 262차: 상대가 확인한 거래가 내 화면과 다르면(소식 하나가 늦거나 빠졌다) 서로의 제안을 다시 보내 맞춘다 — 예전엔 아무 말 없이 영영 기다렸다
    if (trade.theirLock !== sigOf(trade.theirs, trade.mine)) resync(trade);
    drawTrade(); maybeCommit(); return;
  }
  if (p.k === 'sync') { net.sendTrade({ k: 'offer', to: from, offer: trade.mine, re: 1 }); return; } // 262차: 상대가 내 제안을 다시 달라고 했다
  if (p.k === 'commit') { // 상대가 먼저 확인했다: 내 쪽을 맞춰 보고 바꾼 뒤 알린다
    if (!trade.myLock || p.sig !== sigOf(trade.theirs, trade.mine)) { net.sendTrade({ k: 'fail', to: from }); return; }
    if (!canPay(trade.mine)) { net.sendTrade({ k: 'fail', to: from }); endTrade(L.tradeLack); return; }
    const t0 = trade, sig = String(p.sig);
    void ctx.verify(from, sig, noFg(t0.mine)).then(async (v) => { // 78차: 서버 저장본과 맞춰 본 뒤에 (177차: 깃털 상품은 장부에서 따로)
      if (trade !== t0) return;
      if (v !== 'ok') { net.sendTrade({ k: 'fail', to: from }); endTrade(L.tradeLack); return; }
      if (hasFg(t0.mine, t0.theirs)) { // 177차: 상대가 적어 둔 깃털 상품 장부와 맞으면 두 사람 몫을 한 번에 옮긴다
        const r = ctx!.fgSettle ? await ctx!.fgSettle(from, `${t0.tid}|${sig}`, fgPart(t0.mine), fgPart(t0.theirs)) : 'off';
        if (trade !== t0) return;
        if (r !== 'done') { net.sendTrade({ k: 'fail', to: from }); endTrade(fgFailText()); return; } // 204차: 깃털 상품을 올렸는데 장부가 '없음'이면 (장부가 그 상품을 모른다) 돈 · 물건만 넘어가지 않게 멈춘다
      }
      swap(t0.mine, t0.theirs);
      net.sendTrade({ k: 'ack', to: from, sig });
      endTrade(L.tradeDone, 'good');
    });
    return;
  }
  if (p.k === 'ack') { if (trade.myLock) { swap(trade.mine, trade.theirs); endTrade(L.tradeDone, 'good'); } return; }
  if (p.k === 'fail' || p.k === 'cancel') { if (trade.fgSig) { void fgRescue(trade); return; } endTrade(L.tradeCanceled); return; }
}
/** 262차: 상대가 확인한 서명에서 상대 눈에 비친 두 제안을 읽어 — 내 제안이 다르게 보였으면 다시 보내고, 상대 제안이 내 화면과 다르면 다시 달라고 한다 */
function resync(tr: NonNullable<typeof trade>) {
  try {
    const [theirMine, theirView] = JSON.parse(tr.theirLock ?? '') as [Offer, Offer];
    if (JSON.stringify(theirView) !== JSON.stringify(tr.mine)) net.sendTrade({ k: 'offer', to: tr.with, offer: tr.mine, re: 1 });
    if (JSON.stringify(theirMine) !== JSON.stringify(tr.theirs)) net.sendTrade({ k: 'sync', to: tr.with });
  } catch { net.sendTrade({ k: 'sync', to: tr.with }); }
}
function canPay(o: Offer) {
  const c = ctx!.cur();
  if (o.money > c.get()) return false;
  return o.items.every((x) => ctx!.has(x.key, x.n));
}
function swap(mine: Offer, theirs: Offer) {
  const c = ctx!.cur(); // 177차: 깃털 상품('fg:')은 서버 장부가 이미 옮겼다 — take · give는 장부를 다시 읽기만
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
  void ctx!.verify(t0.with, sig, noFg(t0.mine)).then(async (v) => { // 78차: 서버 저장본과 맞춰 본 뒤에 넘긴다 (177차: 깃털 상품은 장부에서 따로)
    if (trade !== t0) { t0.verifying = false; return; }
    if (v !== 'ok') { t0.verifying = false; net.sendTrade({ k: 'cancel', to: t0.with }); endTrade(ctx!.L().tradeLack); return; }
    if (hasFg(t0.mine, t0.theirs)) { // 177차: 깃털 상품 — 내 몫을 장부에 적어 두고(기다림) 상대가 맞춰 부르면 서버가 한 번에 옮긴다
      const fs = `${t0.tid}|${sig}`;
      const r = ctx!.fgSettle ? await ctx!.fgSettle(t0.with, fs, fgPart(t0.mine), fgPart(t0.theirs)) : 'off';
      t0.verifying = false;
      if (trade !== t0) return;
      if (r !== 'wait' && r !== 'done') { net.sendTrade({ k: 'cancel', to: t0.with }); endTrade(fgFailText()); return; } // 204차 'none'도 멈춘다
      if (r === 'wait') { t0.fgSig = fs; t0.fgTimer = window.setTimeout(() => { if (trade === t0) void fgRescue(t0); }, 20000); }
    } else t0.verifying = false;
    net.sendTrade({ k: 'commit', to: t0.with, sig });
  });
}
/** 177차: 깃털 상품을 적어 둔 채 상대의 '끝' 소식이 없거나 실패가 왔다 — 장부가 옮겨졌으면 마저 바꾸고, 아니면 멈춘다 */
async function fgRescue(t0: NonNullable<typeof trade>) {
  const done = !!t0.fgSig && !!ctx!.fgDone && await ctx!.fgDone(t0.with, t0.fgSig);
  if (trade !== t0) return;
  if (done) { swap(t0.mine, t0.theirs); endTrade(ctx!.L().tradeDone, 'good'); return; }
  net.sendTrade({ k: 'cancel', to: t0.with });
  endTrade(ctx!.L().tradeCanceled);
}
const fgFailText = () => X177[ctx!.lang()].tradeFgFail;
function endTrade(msg: string, tone: 'good' | '' = '') {
  if (trade?.fgTimer) clearTimeout(trade.fgTimer);
  trade?.el.remove();
  document.querySelector('.t2-qty')?.remove();
  trade = null;
  ctx?.toast(msg, tone);
}
function sendOffer() {
  if (!trade) return;
  trade.myLock = false; trade.theirLock = null;
  net.sendTrade({ k: 'offer', to: trade.with, offer: trade.mine });
  drawTrade();
}
function openTrade(id: string, name: string, tid: string) {
  document.querySelector('.trade-panel')?.remove();
  const el = document.createElement('div');
  el.className = 'trade-panel';
  document.body.appendChild(el);
  trade = { with: id, name, mine: { items: [], money: 0 }, theirs: { items: [], money: 0 }, myLock: false, theirLock: null, el, tid };
  drawTrade();
}
function drawTrade() {
  if (!trade || !ctx) return;
  const L = ctx.L(), X = X170t[ctx.lang()], c = ctx.cur(), tr = trade;
  const el = tr.el;
  el.className = 'trade-panel t2';
  el.innerHTML = '';
  const mk = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text?: string) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
  const recent = tr.changed && performance.now() - (tr.changedAt ?? 0) < 4500;
  // 머리
  const head = mk('div', 'tp-head');
  const x = mk('button', 'menu-close', '✕'); x.onclick = () => { net.sendTrade({ k: 'cancel', to: tr.with }); endTrade(L.tradeCanceled); };
  head.append(mk('b', '', fill(L.tradeTitle, { name: tr.name })), x); el.appendChild(head);
  // 두 사람의 칸 (상대 · 나) — 12칸 · 돈
  // 212차 휴대폰: 마우스를 올려 이름을 보는 것(PC)이 없다 — 손가락으로 한 번 누르면 그 칸 위에 이름이 뜨고, 두 번 누르면 올리기 · 내리기.
  //   PC(마우스)는 예전대로 한 번 누르면 바로 (이름은 마우스를 올리면). 손가락인지는 누른 그때의 입력으로 (터치 화면 노트북도)
  if (!el.dataset.pt) { el.dataset.pt = '1'; el.addEventListener('pointerdown', (e) => { tradePT = e.pointerType; }, true); }
  const tipFor = (sl: HTMLElement, key: string, n: number, zone: 'bag' | 'mine' | 'theirs') => {
    el.querySelector('.t2-tip')?.remove(); el.querySelectorAll('.t2-slot.sel').forEach((x) => x.classList.remove('sel'));
    sl.classList.add('sel');
    const tip = mk('div', 't2-tip'); tip.append(mk('b', '', ctx!.itemName(key) + (n > 1 ? ` ×${n}` : '')));
    if (zone === 'mine' && !tr.myLock) tip.append(mk('span', '', X.slotTwice)); // 가방 쪽은 머리글에 이미 적혀 있다 (중복 표기 없음)
    el.appendChild(tip);
    const r = sl.getBoundingClientRect(), pr = el.getBoundingClientRect();
    const tw = tip.offsetWidth, th = tip.offsetHeight;
    const ox = pr.left + el.clientLeft - el.scrollLeft, oy = pr.top + el.clientTop - el.scrollTop; // 창 안(테두리 안 · 스크롤 포함)의 자리
    let left = r.left - ox + r.width / 2 - tw / 2;
    left = Math.max(el.scrollLeft + 4, Math.min(el.scrollLeft + el.clientWidth - tw - 4, left));
    let top = r.top - oy - th - 7;
    if (top < el.scrollTop + 2) { top = r.bottom - oy + 7; tip.classList.add('below'); } // 위에 자리가 없으면 아래로
    tip.style.left = `${Math.round(left)}px`; tip.style.top = `${Math.round(top)}px`;
    const arrow = r.left - ox + r.width / 2 - left; tip.style.setProperty('--ax', `${Math.round(Math.max(10, Math.min(tw - 10, arrow)))}px`);
    clearTimeout(tradeTipT); tradeTipT = window.setTimeout(() => { if (tip.isConnected) { tip.remove(); sl.classList.remove('sel'); } }, 2600);
  };
  /** 손가락이면: 같은 칸을 0.45초 안에 두 번 → act · 한 번이면 이름만. 마우스면 곧장 act */
  const tapAct = (sl: HTMLElement, key: string, n: number, zone: 'bag' | 'mine' | 'theirs', act: (() => void) | null) => {
    sl.onclick = () => {
      const touch = tradePT === 'touch' || tradePT === 'pen';
      if (!touch) { if (act) act(); else ctx!.toast(ctx!.itemName(key) + (n > 1 ? ` ×${n}` : '')); return; }
      const now = performance.now(), lt = tradeTap;
      if (act && lt && lt.key === key && lt.zone === zone && now - lt.t < 450) { tradeTap = null; el.querySelector('.t2-tip')?.remove(); act(); return; }
      tradeTap = { key, zone, t: now };
      tipFor(sl, key, n, zone);
    };
  };
  const slot = (key: string | null, n: number, opts: { mine?: boolean; changed?: boolean } = {}) => {
    const sl = mk('button', 't2-slot' + (key ? '' : ' empty') + (opts.changed ? ' changed' : ''));
    if (!key) { sl.disabled = true; return sl; }
    const ic = ctx!.icon(key); if (ic) { const cv = ic.cloneNode(true) as HTMLCanvasElement; cv.getContext('2d')?.drawImage(ic, 0, 0); sl.appendChild(cv); }
    if (n > 1) sl.appendChild(mk('span', 'n', String(n)));
    const enh = /\+(\d+)$/.exec(key); if (enh) sl.appendChild(mk('span', 'e', '+' + enh[1])); // 262차: 강화 단계를 칸 위에 (이름에만 있어 거래 창에선 보이지 않았다)
    sl.title = ctx!.itemName(key) + (n > 1 ? ` ×${n}` : '') + (opts.mine ? ` — ${X.slotTap}` : '');
    sl.setAttribute('aria-label', sl.title);
    if (opts.mine) tapAct(sl, key, n, 'mine', () => { if (tr.myLock) return; const k = tr.mine.items.findIndex((m) => m.key === key); if (k >= 0) { tr.mine.items.splice(k, 1); sendOffer(); } });
    else tapAct(sl, key, n, 'theirs', null);
    return sl;
  };
  const side = (who: 'theirs' | 'mine') => {
    const o = who === 'mine' ? tr.mine : tr.theirs, locked = who === 'mine' ? tr.myLock : !!tr.theirLock;
    const col = mk('div', `t2-side ${who}${locked ? ' locked' : ''}`);
    const t = mk('h5'); t.append(mk('span', '', who === 'mine' ? L.tradeMine : L.tradeTheirs)); if (locked) t.append(mk('em', 'ok', '✓ ' + L.tradeLocked)); col.appendChild(t); // 상대 이름은 창 제목에 한 번만
    const grid = mk('div', 't2-grid');
    for (let k = 0; k < 12; k++) { const it = o.items[k]; grid.appendChild(slot(it?.key ?? null, it?.n ?? 0, { mine: who === 'mine', changed: who === 'theirs' && !!recent && !!it && tr.changed!.has(it.key) })); }
    col.appendChild(grid);
    const m = mk('div', 't2-money' + (who === 'theirs' && recent && tr.changed!.has('$') ? ' changed' : ''));
    m.append(mk('span', 'lb', c.label));
    if (who === 'mine') {
      // 170차: 입력칸은 보이는 돈의 단위로 (파리 €8 → 바트 307.69) — 예전엔 적은 수를 바트로 받아 €8이 €0.21로 넘어갔다
      const dec = c.int || c.unit >= 1 ? 0 : 2, step = dec ? '0.01' : '1';
      const have = () => (c.int ? Math.floor(c.get()) : Math.floor(c.get() * 100 + 1e-6) / 100); // 가진 것보다 넘치지 않게 내림
      const shown = (baht: number) => String(+(baht * c.unit).toFixed(dec));
      const mi = mk('input', 't2-mi') as HTMLInputElement; mi.type = 'number'; mi.inputMode = dec ? 'decimal' : 'numeric'; mi.min = '0'; mi.step = step; mi.max = shown(have()); mi.value = tr.mine.money ? shown(tr.mine.money) : ''; mi.placeholder = c.fmt(0);
      const setM = (baht: number) => { const v = Math.max(0, Math.min(have(), Number.isFinite(baht) ? baht : 0)); tr.mine.money = c.int ? Math.floor(v) : cents(Math.floor(v * 100 + 1e-6) / 100); sendOffer(); };
      mi.onchange = () => setM((Number(mi.value) || 0) / c.unit);
      const allB = mk('button', 't2-mall', X.all); allB.onclick = () => setM(have());
      m.append(mi, allB);
    } else m.append(mk('b', '', c.fmt(o.money)));
    col.appendChild(m);
    return col;
  };
  const offers = mk('div', 't2-offers');
  offers.append(side('theirs'), side('mine'));
  el.appendChild(offers);
  // 내 가방: 누르면 수량을 묻고 올린다 (이미 올린 만큼은 빼고 보인다)
  const bagBox = mk('div', 't2-bag');
  const bh = mk('div', 't2-bh'); bh.append(mk('b', '', X.bag), mk('span', '', fingerFirst() ? X.bagHintTouch : X.bagHint)); bagBox.appendChild(bh); // 212차: 휴대폰은 한 번 · 두 번 // 지갑 잔액은 화면 위 정보 줄에 이미 있다 (중복 표기 없음)
  const bag = ctx.bag().map((b) => ({ ...b, n: b.n - (tr.mine.items.find((m) => m.key === b.key)?.n ?? 0) })).filter((b) => b.n > 0);
  const bg = mk('div', 't2-grid bag');
  if (!bag.length) bg.appendChild(mk('i', 't2-none', X.nothing));
  for (const b of bag) { const sl = slot(b.key, b.n); tapAct(sl, b.key, b.n, 'bag', () => { if (tr.myLock) return; if (!tr.mine.items.some((m) => m.key === b.key) && tr.mine.items.length >= 12) { ctx!.toast(X.full); return; } if (b.n === 1) { addItem(b.key, 1); return; } askQty(b.key, b.n); }); bg.appendChild(sl); }
  bagBox.appendChild(bg);
  const note = ctx.bagNote?.(); if (note) bagBox.appendChild(mk('p', 't2-note', note)); // 177차: 우주새 깃털은 거래할 수 없다 · 깃털 상품은 된다
  el.appendChild(bagBox);
  // 아래: 상태 · 확인 · 취소
  const row = mk('div', 'tp-row');
  const st = mk('p', 'tp-state', tr.myLock && !tr.theirLock ? L.tradeWait : !tr.myLock && tr.theirLock ? L.tradeTheyLocked : '');
  const lock = mk('button', 'primary', tr.myLock ? '✓ ' + L.tradeLocked : L.tradeLock) as HTMLButtonElement; lock.disabled = tr.theirs.items.some((x) => !!ctx!.dupNote?.(x.key)) || tr.myLock || (!tr.mine.items.length && !tr.mine.money && !tr.theirs.items.length && !tr.theirs.money);
  lock.onclick = () => { tr.myLock = true; net.sendTrade({ k: 'lock', to: tr.with, sig: sigOf(tr.mine, tr.theirs) }); drawTrade(); maybeCommit(); };
  const cancel = mk('button', '', L.tradeCancel); cancel.onclick = () => { net.sendTrade({ k: 'cancel', to: tr.with }); endTrade(L.tradeCanceled); };
  row.append(st, lock, cancel);
  el.appendChild(row);
  if (recent) setTimeout(() => { if (trade === tr && tr.changedAt && performance.now() - tr.changedAt >= 4500) { tr.changed = undefined; drawTrade(); } }, 4600);
  function addItem(key: string, n: number) {
    if (trade !== tr || tr.myLock) return;
    const have = ctx!.bag().find((b) => b.key === key)?.n ?? 0, put = tr.mine.items.find((m) => m.key === key)?.n ?? 0;
    n = Math.min(n, have - put); if (n <= 0) return; // 창을 연 사이 가방이 줄었을 수 있다
    const ex = tr.mine.items.find((m) => m.key === key);
    if (ex) ex.n += n; else if (tr.mine.items.length < 12) tr.mine.items.push({ key, n }); else { ctx!.toast(X.full); return; }
    sendOffer();
  }
  // 수량: − [n] + · 1 · 10 · 전부 · 올리기
  function askQty(key: string, max: number) {
    document.querySelector('.t2-qty')?.remove(); // 창이 스크롤돼도 가운데에 뜨게 body에 붙인다
    const q = mk('div', 't2-qty');
    const card = mk('div', 'card');
    const top = mk('div', 'top'); const ic = ctx!.icon(key); if (ic) { const cv = ic.cloneNode(true) as HTMLCanvasElement; cv.getContext('2d')?.drawImage(ic, 0, 0); top.appendChild(cv); }
    top.append(mk('b', '', ctx!.itemName(key)), mk('span', '', `${X.qty} (≤ ${max})`)); card.appendChild(top);
    let n = 1;
    const inp = mk('input') as HTMLInputElement; inp.type = 'number'; inp.inputMode = 'numeric'; inp.min = '1'; inp.max = String(max); inp.value = '1';
    const set = (v: number) => { n = Math.max(1, Math.min(max, Math.floor(v) || 1)); inp.value = String(n); };
    inp.oninput = () => set(Number(inp.value));
    const minus = mk('button', 'st', '−'); minus.onclick = () => set(n <= 1 ? max : n - 1); // 308차: 끝에서 한 번 더 누르면 반대쪽 끝
    const plus = mk('button', 'st', '+'); plus.onclick = () => set(n >= max ? 1 : n + 1);
    const step = mk('div', 'step'); step.append(minus, inp, plus); card.appendChild(step);
    const quick = mk('div', 'quick');
    for (const [lb, v] of [['1', 1], ['10', 10], [X.all, max]] as [string, number][]) { const b = mk('button', '', lb); b.onclick = () => set(v); quick.appendChild(b); }
    card.appendChild(quick);
    const act = mk('div', 'act');
    const ok = mk('button', 'primary', X.put); ok.onclick = () => { q.remove(); addItem(key, n); };
    const no = mk('button', '', X.close); no.onclick = () => q.remove();
    act.append(ok, no); card.appendChild(act);
    q.appendChild(card);
    q.onclick = (e) => { if (e.target === q) q.remove(); };
    document.body.appendChild(q);
    if (tradePT !== 'touch' && tradePT !== 'pen') setTimeout(() => { inp.focus(); inp.select(); }, 30); // 212차: 휴대폰은 자판이 카드를 가리지 않게 (− + · 1 · 10 · 전부로 고른다)
  }
}
/** 거래 상대가 구역을 떠났다 */
/** 181차: 지금 거래하는 상대 (상대가 올린 권속 계약을 서버에서 읽어 올 때) · 그 뒤 창을 다시 그린다 */
/** 212차 시험(개발 서버만): 상대 없이 거래 창을 연다 · 상대 쪽 칸에 물건을 올려 본다 */
export function tradeDev(name: string, theirs: { key: string; n: number }[] = []) { openTrade('g-dev', name, 'dev'); if (trade) { trade.theirs.items = theirs; drawTrade(); } }
export function tradeWith(): string | null { return trade?.with ?? null; }
export function tradeRedraw() { if (trade) drawTrade(); }
export function tradePeerGone(id: string) { if (trade && trade.with === id) endTrade(ctx!.L().tradeGone); }

// ───────── 225차 결속: 방을 넘는 대화 · 서로의 자리 · 부활 장소 (Colyseus 서버가 결속에게만 건넨다) ─────────
export interface BondMsg { from: string; name: string; t: string; at: number; mine?: boolean }
/** 229차 결속의 부활 장소: 사제에게 말을 걸어 한 사람이 정한다 (by = 정한 사람 · a = 속죄의 회당 k번 건물 · c = 부활 캡슐 i,j · at = 정한 때) — 마지막에 정한 것을 따른다 */
export interface BondRs { by: string; name: string; z: string; f: number; kind: 'a' | 'c'; k: number; i: number; j: number; at: number }
/** 229차: 자리 · fm = 곁에 부른 권속(주인의 영격 — 결속의 자리를 셀 때 낮은 쪽부터 물러난다) · dsg = 그 사람이 아는 가장 새 부활 장소 */
export interface BondPos { z: string; f: number; nm?: string; at: number; fm?: number; dsg?: BondRs }
/** 받은 부활 장소를 걸러 낸다 (모양이 맞지 않으면 null) */
export function cleanRs(x: unknown): BondRs | null {
  const r = x as Partial<Record<keyof BondRs, unknown>> | null;
  if (!r || typeof r !== 'object' || typeof r.by !== 'string' || typeof r.z !== 'string' || (r.kind !== 'a' && r.kind !== 'c')) return null;
  const num = (v: unknown, lo: number, hi: number) => Math.max(lo, Math.min(hi, Math.floor(Number(v) || 0)));
  return { by: r.by.slice(0, 60), name: typeof r.name === 'string' ? r.name.replace(/[\u0000-\u001f]/g, '').slice(0, 24) : '', z: r.z.slice(0, 40), f: num(r.f, 0, 200), kind: r.kind, k: num(r.k, 0, 999), i: num(r.i, 0, 999), j: num(r.j, 0, 999), at: Math.max(0, Number(r.at) || 0) };
}
const bondLog: BondMsg[] = [];
let bondUnread = 0;
const bondPos = new Map<string, BondPos>();
let bondHook: ((what: 'say' | 'pos' | 'roster') => void) | null = null;
export function onBondChange(f: (what: 'say' | 'pos' | 'roster') => void) { bondHook = f; }
/** 결속 중인가 (둘 이상) */
export function bondNow(): Party | null { return party && party.members.length > 1 ? party : null; }
export function bondChat(): readonly BondMsg[] { return bondLog; }
export function bondUnreadN() { return bondUnread; }
export function bondSeen() { bondUnread = 0; }
export function bondPosOf(id: string): BondPos | null { return bondPos.get(id) ?? null; }
function bondMates(): string[] { const me = ctx?.me() ?? ''; return party ? party.members.map((m) => m.id).filter((id) => id !== me) : []; }
function bondDm(p: Record<string, unknown>): boolean {
  if (!ctx || !party) return false;
  const to = bondMates();
  return to.length ? net.sendDm(to, 'bd', { ...p, pid: party.id, name: ctx.myName() }) : false;
}
function logPush(m: BondMsg) { bondLog.push(m); if (bondLog.length > 60) bondLog.splice(0, bondLog.length - 60); }
function bondHeard(from: string, name: string, t: string) {
  logPush({ from, name, t: t.slice(0, 120), at: Date.now() });
  bondUnread++;
  bondHook?.('say');
}
/** 결속에게 말한다: 'ok' 어디에 있든 · 'room' 서버 길이 없어 같은 방에만 · 'none' 결속이 아니다 */
export function bondSay(text: string): 'ok' | 'room' | 'none' {
  if (!ctx || !party || !bondNow()) return 'none';
  const t = text.slice(0, 120);
  logPush({ from: ctx.me(), name: ctx.myName(), t, at: Date.now(), mine: true });
  if (bondDm({ k: 'say', t })) return 'ok';
  net.sendParty({ k: 'say', pid: party.id, t, name: ctx.myName() });
  return 'room';
}
/** 내 자리를 결속에게 (구역 · 지옥 층 · 속죄의 회당 안이면 그 회당 = 부활 장소) */
export function bondPosSend(pos: Omit<BondPos, 'at'>) { return bondNow() ? bondDm({ k: 'pos', z: pos.z, f: pos.f, nm: pos.nm ?? '', ...(pos.fm ? { fm: pos.fm } : {}), ...(pos.dsg ? { dsg: pos.dsg } : {}) }) : false; }
/** net 의 'bd' (방을 넘어 온 결속 말) */
export function bondIn(from: string, p: Record<string, unknown>) {
  if (!ctx) return;
  if (p.k === 'roster') { onParty({ ...p, from }); return; } // 다른 곳에서 명단이 바뀌었다 (나를 넣은 새 명단이면 그 결속으로)
  if (!party || p.pid !== party.id || !party.members.some((m) => m.id === from)) return;
  const name = String(p.name ?? '').slice(0, 24) || party.members.find((m) => m.id === from)?.name || ctx.nameOf(from);
  if (p.k === 'say' && typeof p.t === 'string') { bondHeard(from, name, p.t); return; }
  if (p.k === 'leave') { onParty({ ...p, k: 'leave', pid: party.id, from }); return; }
  if (p.k === 'pos' && typeof p.z === 'string') {
    const dsg = cleanRs(p.dsg), fm = Math.max(0, Math.min(9999, Math.floor(Number(p.fm) || 0)));
    bondPos.set(from, { z: p.z.slice(0, 40), f: Math.max(0, Math.min(200, Math.floor(Number(p.f) || 0))), nm: typeof p.nm === 'string' ? p.nm.replace(/[\u0000-\u001f]/g, '').slice(0, 48) : '', at: Date.now(), ...(fm ? { fm } : {}), ...(dsg ? { dsg } : {}) });
    bondHook?.('pos');
  }
}
