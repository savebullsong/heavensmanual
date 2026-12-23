// 223차 장터: 판매가판(프로필 · 머리 위 말풍선) · 권속에게 판매 맡기기(주인이 나가도 그 자리에서) · 상가 판매 의뢰
// 서버 장부(tools/sql/r223_market.sql)가 수량을 센다 — 판 값 · 돌려받는 물건은 우편함(hm_rental_mail)으로
import * as net from './net.ts';
import type { MercKind } from './feather173.ts';

/** 280차 판매가판 세 칸 (서버가 세 칸을 받으면 — tools/sql/r280_profile_stall3.sql) */
export type BoardKind = 'board' | 'board2' | 'board3';
export const BOARD_KINDS: BoardKind[] = ['board', 'board2', 'board3'];
export const isBoard = (k: string): k is BoardKind => k === 'board' || k === 'board2' || k === 'board3';
export interface Stall {
  id: number; kind: BoardKind | 'merc'; key: string; cage: 'real' | 'hell'; qty: number; pb: number; cur: 'cash' | 'note';
  name: string; seller: string; user: string;
  zone?: string | null; x?: number | null; y?: number | null; merc?: MercKind | null; mname?: string | null; mk?: string | null; safe: number; until?: number | null;
  /** 225차 판매를 맡은 권속의 남은 체력 몫 (0~1 · 마을 밖이면 다른 영혼이 칠 수 있다) */
  hp: number;
}
export interface ConsAsk { id: number; rental: string; from: string; key: string; cage: 'real' | 'hell'; qty: number; pb: number; cur: 'cash' | 'note'; name: string; fee: number; at: number }
export interface ConsMine { id: number; rental: string; shop: string; key: string; cage: 'real' | 'hell'; qty: number; left: number; pb: number; cur: 'cash' | 'note'; name: string; fee: number; state: 'ask' | 'on'; at: number }
/** 224차: 내 상가에 진열 중인 맡은 상품 (주인) */
export interface ConsHeld { id: number; rental: string; gid: string; from: string; key: string; cage: 'real' | 'hell'; qty: number; pb: number; cur: 'cash' | 'note'; name: string; fee: number }
export type MRes = { ok: boolean; error?: string; [k: string]: unknown };

const num = (v: unknown, d = 0) => { const x = Number(v); return Number.isFinite(x) ? x : d; };
const str = (v: unknown, n: number) => (typeof v === 'string' ? v.replace(/[\u0000-\u001f<>]/g, '').slice(0, n) : '');
const MERCS = new Set(['gate', 'ration', 'acubus', 'magwi']);
export function normStall(o: unknown): Stall | null {
  if (!o || typeof o !== 'object') return null;
  const s = o as Record<string, unknown>;
  const id = num(s.id), qty = Math.floor(num(s.qty)), key = str(s.key, 40);
  if (id <= 0 || !key || qty < 0) return null;
  return {
    id, kind: s.kind === 'merc' ? 'merc' : typeof s.kind === 'string' && isBoard(s.kind) ? s.kind : 'board', key, cage: s.cage === 'hell' ? 'hell' : 'real', qty, pb: num(s.pb), cur: s.cur === 'note' ? 'note' : 'cash',
    name: str(s.name, 40), seller: str(s.seller, 24), user: str(s.user, 32),
    zone: typeof s.zone === 'string' ? s.zone : null, x: s.x == null ? null : num(s.x), y: s.y == null ? null : num(s.y),
    merc: typeof s.merc === 'string' && MERCS.has(s.merc) ? (s.merc as MercKind) : null, mname: str(s.mname, 24) || null, mk: str(s.mk, 40) || null, safe: Math.floor(num(s.safe)), hp: s.hp == null ? 1 : Math.max(0, Math.min(1, num(s.hp))), until: s.until == null ? null : num(s.until),
  };
}
let nseq = 0;
const nonce = () => `${Date.now().toString(36)}${(nseq++).toString(36)}${Math.random().toString(36).slice(2, 6)}`;

/** 장터가 열렸나 (DB 적용 전이면 false) — 한 번 물어 기억한다 */
let onState: boolean | null = null;
export const marketKnown = () => onState;
export async function marketOn(): Promise<boolean> {
  if (onState !== null) return onState;
  const r = await net.marketRpc('hm_stall_zone', { p_zone: '-' }, false);
  if (r.ok) onState = true; else if (r.error === 'off') onState = false;
  return onState ?? false;
}
const offCheck = (r0: Record<string, unknown>): MRes => { const r = r0 as MRes; if (r.error === 'off') onState = false; else if (r.ok) onState = true; return r; };

export async function stallPut(a: { kind: BoardKind | 'merc'; key: string; cage: 'real' | 'hell'; qty: number; pb: number; cur: 'cash' | 'note'; name: string; seller: string; zone?: string; x?: number; y?: number; merc?: MercKind; mname?: string; mk?: string; safe?: number; hours?: number }): Promise<MRes & { stall?: Stall | null }> {
  const r = offCheck(await net.marketRpc('hm_stall_put', { p_kind: a.kind, p_key: a.key, p_cage: a.cage, p_qty: a.qty, p_pb: a.pb, p_cur: a.cur, p_name: a.name, p_seller: a.seller,
    p_zone: a.zone ?? null, p_x: a.x ?? null, p_y: a.y ?? null, p_merc: a.merc ?? null, p_mname: a.mname ?? null, p_safe: a.safe ?? 0, p_hours: a.hours ?? 72, p_mk: a.mk ?? null }));
  return { ...r, stall: normStall(r.stall) };
}
export const stallTake = async (kind: BoardKind | 'merc') => offCheck(await net.marketRpc('hm_stall_take', { p_kind: kind }));
export async function stallMine(): Promise<Stall[] | null> {
  const r = offCheck(await net.marketRpc('hm_stall_mine'));
  return r.ok && Array.isArray(r.list) ? (r.list as unknown[]).map(normStall).filter((x): x is Stall => !!x) : null;
}
export async function stallOf(username: string): Promise<Stall | null | undefined> {
  const r = offCheck(await net.marketRpc('hm_stall_of', { p_username: username }, false));
  return r.ok ? normStall(r.stall) : undefined; // undefined = 묻지 못했다
}
/** 280차: 그 사람의 판매가판 모두 (세 칸) · 서버가 받는 칸 수 (DB 적용 전이면 1) — undefined = 묻지 못했다 */
let slotsKnown = 1;
export const boardSlots = () => slotsKnown;
export async function stallsOf(username: string): Promise<Stall[] | undefined> {
  const r = offCheck(await net.marketRpc('hm_stall_of', { p_username: username }, false));
  if (!r.ok) return undefined;
  if (typeof r.slots === 'number' && r.slots >= 1) slotsKnown = Math.min(3, Math.floor(r.slots));
  const arr = Array.isArray(r.stalls) ? (r.stalls as unknown[]) : r.stall ? [r.stall] : [];
  return arr.map(normStall).filter((x): x is Stall => !!x && x.kind !== 'merc');
}
export async function stallZone(zone: string): Promise<Stall[] | null> {
  const r = offCheck(await net.marketRpc('hm_stall_zone', { p_zone: zone }, false));
  return r.ok && Array.isArray(r.list) ? (r.list as unknown[]).map(normStall).filter((x): x is Stall => !!x) : null;
}
/** 225차 마을 밖에서 장사하는 남의 권속을 친다 — 체력은 서버가 센다. 226차: 실시간 서버가 아는 내 자리로 '정말 곁에 있나'를 본다 (Vercel 함수 api/stallhit)
 *  'nohit' = 아직 열리지 않았다 (DB 적용 전 · 함수가 없다) — 장터 전체를 끄지 않는다 */
let hitOff = 0;
export async function stallHit(id: number, dmg: number, reach: number): Promise<{ ok: boolean; hp?: number; dead?: boolean; by?: string; owner?: string; mname?: string; error?: string }> {
  if (Date.now() < hitOff) return { ok: false, error: 'nohit' };
  const a = net.account();
  if (!a) return { ok: false, error: 'login' };
  try {
    const r = await fetch('/api/stallhit', { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${a.token}` }, body: JSON.stringify({ id, dmg: Math.max(1, Math.round(dmg)), reach: Math.round(reach * 10) / 10 }), signal: AbortSignal.timeout(9000) });
    if (r.status === 404 || r.status === 503) { hitOff = Date.now() + 60_000; return { ok: false, error: 'nohit' }; }
    const d = (await r.json().catch(() => null)) as Record<string, unknown> | null;
    if (!d) return { ok: false, error: 'net' };
    if (d.error === 'off' || d.error === 'config') { hitOff = Date.now() + 60_000; return { ok: false, error: 'nohit' }; }
    const str = (v: unknown) => (typeof v === 'string' ? v.slice(0, 24) : undefined);
    return { ok: !!d.ok, hp: typeof d.hp === 'number' ? d.hp : undefined, dead: !!d.dead, by: str(d.by), owner: str(d.owner), mname: str(d.mname), error: typeof d.error === 'string' ? d.error : undefined };
  } catch { return { ok: false, error: 'net' }; }
}
export const stallBuy = async (id: number, qty: number, myName: string) => offCheck(await net.marketRpc('hm_stall_buy', { p_id: id, p_qty: qty, p_name: myName, p_nonce: nonce() }));

export const consAsk = async (a: { rental: string; key: string; cage: 'real' | 'hell'; qty: number; pb: number; cur: 'cash' | 'note'; name: string; fee: number; myName: string }) =>
  offCheck(await net.marketRpc('hm_consign_ask', { p_rental: a.rental, p_key: a.key, p_cage: a.cage, p_qty: a.qty, p_pb: a.pb, p_cur: a.cur, p_name: a.name, p_fee: a.fee, p_myname: a.myName }));
export async function consList(): Promise<{ inbox: ConsAsk[]; mine: ConsMine[]; held: ConsHeld[] } | null> {
  const r = offCheck(await net.marketRpc('hm_consign_list'));
  if (!r.ok) return null;
  const inbox = (Array.isArray(r.inbox) ? r.inbox : []) as Record<string, unknown>[], mine = (Array.isArray(r.mine) ? r.mine : []) as Record<string, unknown>[], held = (Array.isArray(r.held) ? r.held : []) as Record<string, unknown>[];
  return {
    inbox: inbox.map((c) => ({ id: num(c.id), rental: str(c.rental, 60), from: str(c.from, 24), key: str(c.key, 40), cage: c.cage === 'hell' ? 'hell' : 'real', qty: Math.floor(num(c.qty)), pb: num(c.pb), cur: c.cur === 'note' ? 'note' : 'cash', name: str(c.name, 40), fee: Math.floor(num(c.fee)), at: num(c.at) } as ConsAsk)).filter((c) => c.id > 0),
    mine: mine.map((c) => ({ id: num(c.id), rental: str(c.rental, 60), shop: str(c.shop, 24), key: str(c.key, 40), cage: c.cage === 'hell' ? 'hell' as const : 'real' as const, qty: Math.floor(num(c.qty)), left: Math.floor(num(c.left, num(c.qty))), pb: num(c.pb), cur: c.cur === 'note' ? 'note' : 'cash', name: str(c.name, 40), fee: Math.floor(num(c.fee)), state: c.state === 'on' ? 'on' : 'ask', at: num(c.at) } as ConsMine)).filter((c) => c.id > 0),
    held: held.map((c) => ({ id: num(c.id), rental: str(c.rental, 60), gid: str(c.gid, 16), from: str(c.from, 24), key: str(c.key, 40), cage: c.cage === 'hell' ? 'hell' as const : 'real' as const, qty: Math.floor(num(c.qty)), pb: num(c.pb), cur: c.cur === 'note' ? 'note' as const : 'cash' as const, name: str(c.name, 40), fee: Math.floor(num(c.fee)) })).filter((c) => c.id > 0 && !!c.gid),
  };
}
export const consAnswer = async (cid: number, yes: boolean) => offCheck(await net.marketRpc('hm_consign_answer', { p_cid: cid, p_yes: yes }));
export const consCancel = async (cid: number) => offCheck(await net.marketRpc('hm_consign_cancel', { p_cid: cid }));
/** 224차: 맡긴 사람이 거둔다 (답을 기다리는 것 · 진열 중인 것 모두) — 남은 수량이 기기로 돌아온다 */
export const consPull = async (cid: number) => offCheck(await net.marketRpc('hm_consign_pull', { p_cid: cid }));
