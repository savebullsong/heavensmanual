// 223차 장터: 판매가판(프로필 · 머리 위 말풍선) · 권속에게 판매 맡기기(주인이 나가도 그 자리에서) · 상가 판매 의뢰
// 서버 장부(tools/sql/r223_market.sql)가 수량을 센다 — 판 값 · 돌려받는 물건은 우편함(hm_rental_mail)으로
import * as net from './net.ts';
import type { MercKind } from './feather173.ts';

export interface Stall {
  id: number; kind: 'board' | 'merc'; key: string; cage: 'real' | 'hell'; qty: number; pb: number; cur: 'cash' | 'note';
  name: string; seller: string; user: string;
  zone?: string | null; x?: number | null; y?: number | null; merc?: MercKind | null; mname?: string | null; safe: number; until?: number | null;
}
export interface ConsAsk { id: number; rental: string; from: string; key: string; cage: 'real' | 'hell'; qty: number; pb: number; cur: 'cash' | 'note'; name: string; fee: number; at: number }
export interface ConsMine { id: number; rental: string; shop: string; key: string; qty: number; pb: number; cur: 'cash' | 'note'; name: string; fee: number; state: 'ask' | 'on'; at: number }
export type MRes = { ok: boolean; error?: string; [k: string]: unknown };

const num = (v: unknown, d = 0) => { const x = Number(v); return Number.isFinite(x) ? x : d; };
const str = (v: unknown, n: number) => (typeof v === 'string' ? v.replace(/[\u0000-\u001f<>]/g, '').slice(0, n) : '');
const MERCS = new Set(['gate', 'ration', 'acubus']);
export function normStall(o: unknown): Stall | null {
  if (!o || typeof o !== 'object') return null;
  const s = o as Record<string, unknown>;
  const id = num(s.id), qty = Math.floor(num(s.qty)), key = str(s.key, 40);
  if (id <= 0 || !key || qty < 0) return null;
  return {
    id, kind: s.kind === 'merc' ? 'merc' : 'board', key, cage: s.cage === 'hell' ? 'hell' : 'real', qty, pb: num(s.pb), cur: s.cur === 'note' ? 'note' : 'cash',
    name: str(s.name, 40), seller: str(s.seller, 24), user: str(s.user, 32),
    zone: typeof s.zone === 'string' ? s.zone : null, x: s.x == null ? null : num(s.x), y: s.y == null ? null : num(s.y),
    merc: typeof s.merc === 'string' && MERCS.has(s.merc) ? (s.merc as MercKind) : null, mname: str(s.mname, 24) || null, safe: Math.floor(num(s.safe)), until: s.until == null ? null : num(s.until),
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

export async function stallPut(a: { kind: 'board' | 'merc'; key: string; cage: 'real' | 'hell'; qty: number; pb: number; cur: 'cash' | 'note'; name: string; seller: string; zone?: string; x?: number; y?: number; merc?: MercKind; mname?: string; safe?: number; hours?: number }): Promise<MRes & { stall?: Stall | null }> {
  const r = offCheck(await net.marketRpc('hm_stall_put', { p_kind: a.kind, p_key: a.key, p_cage: a.cage, p_qty: a.qty, p_pb: a.pb, p_cur: a.cur, p_name: a.name, p_seller: a.seller,
    p_zone: a.zone ?? null, p_x: a.x ?? null, p_y: a.y ?? null, p_merc: a.merc ?? null, p_mname: a.mname ?? null, p_safe: a.safe ?? 0, p_hours: a.hours ?? 72 }));
  return { ...r, stall: normStall(r.stall) };
}
export const stallTake = async (kind: 'board' | 'merc') => offCheck(await net.marketRpc('hm_stall_take', { p_kind: kind }));
export async function stallMine(): Promise<Stall[] | null> {
  const r = offCheck(await net.marketRpc('hm_stall_mine'));
  return r.ok && Array.isArray(r.list) ? (r.list as unknown[]).map(normStall).filter((x): x is Stall => !!x) : null;
}
export async function stallOf(username: string): Promise<Stall | null | undefined> {
  const r = offCheck(await net.marketRpc('hm_stall_of', { p_username: username }, false));
  return r.ok ? normStall(r.stall) : undefined; // undefined = 묻지 못했다
}
export async function stallZone(zone: string): Promise<Stall[] | null> {
  const r = offCheck(await net.marketRpc('hm_stall_zone', { p_zone: zone }, false));
  return r.ok && Array.isArray(r.list) ? (r.list as unknown[]).map(normStall).filter((x): x is Stall => !!x) : null;
}
export const stallBuy = async (id: number, qty: number, myName: string) => offCheck(await net.marketRpc('hm_stall_buy', { p_id: id, p_qty: qty, p_name: myName, p_nonce: nonce() }));

export const consAsk = async (a: { rental: string; key: string; cage: 'real' | 'hell'; qty: number; pb: number; cur: 'cash' | 'note'; name: string; fee: number; myName: string }) =>
  offCheck(await net.marketRpc('hm_consign_ask', { p_rental: a.rental, p_key: a.key, p_cage: a.cage, p_qty: a.qty, p_pb: a.pb, p_cur: a.cur, p_name: a.name, p_fee: a.fee, p_myname: a.myName }));
export async function consList(): Promise<{ inbox: ConsAsk[]; mine: ConsMine[] } | null> {
  const r = offCheck(await net.marketRpc('hm_consign_list'));
  if (!r.ok) return null;
  const inbox = (Array.isArray(r.inbox) ? r.inbox : []) as Record<string, unknown>[], mine = (Array.isArray(r.mine) ? r.mine : []) as Record<string, unknown>[];
  return {
    inbox: inbox.map((c) => ({ id: num(c.id), rental: str(c.rental, 60), from: str(c.from, 24), key: str(c.key, 40), cage: c.cage === 'hell' ? 'hell' : 'real', qty: Math.floor(num(c.qty)), pb: num(c.pb), cur: c.cur === 'note' ? 'note' : 'cash', name: str(c.name, 40), fee: Math.floor(num(c.fee)), at: num(c.at) } as ConsAsk)).filter((c) => c.id > 0),
    mine: mine.map((c) => ({ id: num(c.id), rental: str(c.rental, 60), shop: str(c.shop, 24), key: str(c.key, 40), qty: Math.floor(num(c.qty)), pb: num(c.pb), cur: c.cur === 'note' ? 'note' : 'cash', name: str(c.name, 40), fee: Math.floor(num(c.fee)), state: c.state === 'on' ? 'on' : 'ask', at: num(c.at) } as ConsMine)).filter((c) => c.id > 0),
  };
}
export const consAnswer = async (cid: number, yes: boolean) => offCheck(await net.marketRpc('hm_consign_answer', { p_cid: cid, p_yes: yes }));
export const consCancel = async (cid: number) => offCheck(await net.marketRpc('hm_consign_cancel', { p_cid: cid }));
