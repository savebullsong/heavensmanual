/**
 * 200차 임대 상가 (CENTRAUM) — 장부는 서버(tools/sql/r200_rentals.sql). 계약 · 입찰 · 연장 · 끝내기 · 꾸민 것 · 게임 상품 · 우편함.
 * 상가 열쇠 = '구역:i0,j0' (도시마다 정해 둔 1층 건물 — zone.ts designateRentals)
 * 시험(개발 화면 ?fmock): 이 기기의 localStorage 장부 — 관리자처럼 계약할 수 있다 (다른 손님 · 입찰은 없다)
 */
import * as net from './net.ts';
import type { Look } from './character.ts';
import { SKIN_COLORS, HAIR_COLORS } from './character.ts';

export const RENT_DAYS = 30, RENT_CAP = 10, SALE_CUT = 0.03, IMG_PX = 96, MAX_EXT = 3, MAX_G = 10; // 201차: 외부 상품 3줄 · 게임 상품 7줄 → 224차: 게임 상품 10줄
/** 손님에게 보이는 게임 상품 한 줄 (값은 바트 셈 — 서버가 수량을 센다) */
/** cur: 201차 값의 돈 — cash = 현실 돈(바트 셈, 보일 때 그 도시 돈) · note = 노전 (팔린 값은 지옥 은행으로) */
export interface GItem { id: string; key: string; cage: 'real' | 'hell'; qty: number; pb: number; tab: number; name: string; cur: 'cash' | 'note'; /** 223차 맡은 상품 (판매 의뢰): 맡긴 사람 이름 · 수수료 % */ byName?: string; fee?: number }
/** 외부 상품 홍보 한 줄 (그림 · 이름 · 가격 표시 · 링크) */
export interface XItem { id: string; tab: number; name: string; price: string; link: string; img: string }
export interface Staff { sex: 'f' | 'm'; style: 0 | 1 | 2; skin: number; hair: number; hairColor: number }
export interface Shop { staff?: Staff | null; intro?: string; greet?: string[]; tabs?: string[]; items?: XItem[]; gitems?: GItem[]; place?: Record<string, [number, number]> }
export interface Rental {
  id: string; owned: boolean; mine: boolean; ownerNet: string | null; ownerName: string | null; name: string;
  until: number | null; price: number; shop: Shop; top: number | null; topMine: boolean; myBid: number | null;
}
export interface RList { open: boolean; min: number; now: number; list: Rental[] }
export interface Mail { id: number; kind: 'sale' | 'return' | 'bid' | 'outbid' | 'won' | 'lost' | 'ended' | 'stall' | 'stallend' | 'consign' | 'consok' | 'consno' | 'conssale' | 'conspull'; data: Record<string, unknown>; at: number } // 223차 장터 소식
export type RRes = { ok: boolean; error?: string; rental?: Rental; n?: number; need?: number; have?: number; left?: number; [k: string]: unknown };

const str = (v: unknown, n: number) => (typeof v === 'string' ? v.replace(/[\u0000-\u001f<>]/g, '').slice(0, n) : '');
const int = (v: unknown, lo: number, hi: number, d = 0) => { const x = Math.floor(Number(v)); return Number.isFinite(x) ? Math.max(lo, Math.min(hi, x)) : d; };
/** https 주소만 (javascript: · data: 같은 것은 버린다) */
export function safeLink(s: unknown): string { const v = str(s, 300).trim(); try { const u = new URL(v); return u.protocol === 'https:' ? u.href : ''; } catch { return ''; } }
const safeImg = (s: unknown) => (typeof s === 'string' && /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(s) && s.length <= 20000 ? s : '');
export function normShop(o: unknown): Shop {
  const s = (o && typeof o === 'object' ? o : {}) as Record<string, unknown>;
  const st = s.staff && typeof s.staff === 'object' ? (s.staff as Record<string, unknown>) : null;
  const staff: Staff | null = st ? { sex: st.sex === 'm' ? 'm' : 'f', style: int(st.style, 0, 2) as 0 | 1 | 2, skin: int(st.skin, 0, 2), hair: int(st.hair, 0, 5), hairColor: int(st.hairColor, 0, 3) } : null;
  const tabs = Array.isArray(s.tabs) ? s.tabs.map((x) => str(x, 12).trim()).filter(Boolean).slice(0, 4) : [];
  const items: XItem[] = Array.isArray(s.items) ? (s.items as Record<string, unknown>[]).slice(0, MAX_EXT).map((x, k) => ({ id: str(x?.id, 16) || `x${k}`, tab: int(x?.tab, 0, 3), name: str(x?.name, 40), price: str(x?.price, 24), link: safeLink(x?.link), img: safeImg(x?.img) })).filter((x) => x.name) : [];
  const gitems: GItem[] = Array.isArray(s.gitems) ? (s.gitems as Record<string, unknown>[]).slice(0, MAX_G).map((x) => ({ id: str(x?.id, 16), key: str(x?.key, 40), cage: x?.cage === 'hell' ? 'hell' as const : 'real' as const, qty: int(x?.qty, 0, 999), pb: Math.max(0, Number(x?.pb) || 0), tab: int(x?.tab, 0, 3), name: str(x?.name, 40), cur: x?.cur === 'note' ? 'note' as const : 'cash' as const , ...(typeof x?.byName === 'string' || x?.by ? { byName: str(x?.byName, 24) || '?', fee: int(x?.fee, 1, 90, 10) } : {})})).filter((x) => x.id && x.key && x.qty > 0) : [];
  const place: Record<string, [number, number]> = {};
  if (s.place && typeof s.place === 'object') for (const [k, v] of Object.entries(s.place as Record<string, unknown>).slice(0, 60)) if (/^[a-zA-Z0-9]{1,24}(~\d{1,2})?$/.test(k) && Array.isArray(v) && v.length === 2) place[k] = [int(v[0], 0, 40), int(v[1], 0, 40)];
  return { staff, intro: str(s.intro, 200), greet: Array.isArray(s.greet) ? s.greet.map((x) => str(x, 40).trim()).filter(Boolean).slice(0, 6) : [], tabs, items, gitems, place };
}
function normRental(o: unknown): Rental | null {
  const r = (o && typeof o === 'object' ? o : null) as Record<string, unknown> | null;
  if (!r || typeof r.id !== 'string') return null;
  return {
    id: r.id.slice(0, 48), owned: !!r.owned, mine: !!r.mine, ownerNet: typeof r.ownerNet === 'string' ? r.ownerNet : null, ownerName: typeof r.ownerName === 'string' ? str(r.ownerName, 24) : null,
    name: str(r.name, 24), until: Number(r.until) > 0 ? Number(r.until) : null, price: int(r.price, 1, 1e6, 100), shop: normShop(r.shop),
    top: Number(r.top) > 0 ? Number(r.top) : null, topMine: !!r.topMine, myBid: Number(r.myBid) > 0 ? Number(r.myBid) : null,
  };
}

// ───────── 시험용 장부 (?fmock) ─────────
const MOCK = (() => { try { return import.meta.env.DEV && new URLSearchParams(location.search).has('fmock'); } catch { return false; } })();
const MKEY = 'hm.rmock.v1';
type MockRow = { name: string; until: number; price: number; shop: Shop };
function mLoad(): { rows: Record<string, MockRow>; mail: Mail[] } { try { const v = JSON.parse(localStorage.getItem(MKEY) ?? 'null'); if (v?.rows) return { mail: [], ...v }; } catch { /* 새로 */ } return { rows: {}, mail: [] }; }
function mSave(b: ReturnType<typeof mLoad>) { try { localStorage.setItem(MKEY, JSON.stringify(b)); } catch { /* 무시 */ } }
const mRow = (id: string, m: MockRow): Rental => ({ id, owned: true, mine: true, ownerNet: net.myId(), ownerName: 'me', name: m.name, until: m.until, price: m.price, shop: normShop(m.shop), top: null, topMine: false, myBid: null });
function mockCall(fn: string, a: Record<string, unknown>): Record<string, unknown> {
  const b = mLoad(), id = String(a.p_id ?? ''), now = Date.now();
  for (const [k, r] of Object.entries(b.rows)) if (r.until <= now) { delete b.rows[k]; b.mail.push({ id: now, kind: 'ended', data: { rental: k, name: r.name }, at: now }); }
  const done = (x: Record<string, unknown>) => { mSave(b); return x; };
  switch (fn) {
    case 'hm_rental_list': return done({ ok: true, open: false, min: 100, now, list: Object.entries(b.rows).map(([k, r]) => mRow(k, r)) });
    case 'hm_rental_take': if (Object.keys(b.rows).length) return { ok: false, error: 'one' }; b.rows[id] = { name: '', until: now + RENT_DAYS * 864e5, price: 100, shop: {} }; return done({ ok: true, rental: mRow(id, b.rows[id]) });
    case 'hm_rental_save': { const r = b.rows[id]; if (!r) return { ok: false, error: 'owner' }; if (((a.p_shop as Shop)?.items?.length ?? 0) > MAX_EXT) return { ok: false, error: 'manyx' }; r.name = str(a.p_name, 24); r.shop = { ...normShop(a.p_shop), gitems: r.shop.gitems ?? [] }; return done({ ok: true, rental: mRow(id, r) }); }
    case 'hm_rental_extend': { const r = b.rows[id]; if (!r) return { ok: false, error: 'owner' }; if (r.until > now + 30 * 864e5) return { ok: false, error: 'early' }; r.until += RENT_DAYS * 864e5; return done({ ok: true, rental: mRow(id, r) }); }
    case 'hm_rental_end': { const r = b.rows[id]; if (!r) return { ok: false, error: 'owner' }; for (const g of r.shop.gitems ?? []) b.mail.push({ id: now + Math.random(), kind: 'return', data: { key: g.key, cage: g.cage, qty: g.qty, name: g.name }, at: now }); const days = Math.min(60, Math.floor((r.until - now) / 864e5)), back = Math.max(0, Math.floor(r.price * days / 30)); delete b.rows[id]; return done({ ok: true, back, days }); }
    case 'hm_rental_gitem_add': { const r = b.rows[id]; if (!r) return { ok: false, error: 'owner' }; const gi = r.shop.gitems ?? (r.shop.gitems = []); if (gi.length >= MAX_G) return { ok: false, error: 'many' }; const gid = 'g' + Math.random().toString(36).slice(2, 10); gi.push({ id: gid, key: String(a.p_key), cage: a.p_cage === 'hell' ? 'hell' : 'real', qty: int(a.p_qty, 1, 999), pb: Number(a.p_pb) || 1, tab: int(a.p_tab, 0, 3), name: str(a.p_name, 40), cur: a.p_cur === 'note' ? 'note' : 'cash' }); return done({ ok: true, gid, rental: mRow(id, r) }); }
    case 'hm_rental_gitem_del': { const r = b.rows[id]; if (!r) return { ok: false, error: 'owner' }; const gi = r.shop.gitems ?? [], k = gi.findIndex((g) => g.id === a.p_gid); if (k < 0) return { ok: false, error: 'none' }; const [g] = gi.splice(k, 1); return done({ ok: true, key: g.key, cage: g.cage, qty: g.qty, rental: mRow(id, r) }); }
    case 'hm_rental_mail_take': { const m = b.mail; b.mail = []; return done({ ok: true, mail: m }); }
    case 'hm_rental_report': return { ok: true };
    case 'hm_rental_bid': return { ok: false, error: 'vacant' };
    case 'hm_rental_buy': return { ok: false, error: 'self' };
  }
  return { ok: false, error: 'bad' };
}
export const rMock = () => MOCK;

// ───────── 장부 읽기 · 쓰기 ─────────
let list: RList | null = null, listAt = 0;
const subs = new Set<() => void>();
/** 장부가 바뀌면 (간판 · 건물 관리 · 상가 안을 다시 그린다) */
export function onRental(f: () => void): () => void { subs.add(f); return () => subs.delete(f); }
const ping = () => { for (const f of subs) try { f(); } catch { /* 무시 */ } };
async function call(fn: string, args: Record<string, unknown> = {}, tok = true): Promise<Record<string, unknown>> {
  return MOCK ? mockCall(fn, args) : net.rentRpc(fn, args, tok);
}
function put(r: Rental | null | undefined, gone?: string) {
  if (!list) list = { open: false, min: 100, now: Date.now(), list: [] };
  if (gone) list.list = list.list.filter((x) => x.id !== gone);
  if (r) { const k = list.list.findIndex((x) => x.id === r.id); if (k >= 0) list.list[k] = r; else list.list.push(r); }
  ping();
}
/** 계약된 상가 목록 (빈 매물은 목록에 없다) — maxAge 안에 읽었으면 그대로 */
export async function rList(maxAge = 30000): Promise<RList | null> {
  if (list && Date.now() - listAt < maxAge) return list;
  const d = await call('hm_rental_list', {}, false);
  if (!d || d.ok === false) return list;
  list = { open: !!d.open, min: int(d.min, 1, 1e6, 100), now: Number(d.now) || Date.now(), list: (Array.isArray(d.list) ? d.list : []).map(normRental).filter((x): x is Rental => !!x) };
  listAt = Date.now();
  ping();
  return list;
}
export const rCache = () => list;
export const rentalOf = (id: string | undefined): Rental | null => (id && list?.list.find((x) => x.id === id)) || null;
/** 내 상가 (하나) · 내 입찰 */
export const myRental = (): Rental | null => list?.list.find((x) => x.mine) ?? null;
export const myBidRental = (): Rental | null => list?.list.find((x) => !x.mine && x.myBid) ?? null;
let nseq = 0;
const nonce = () => `${Date.now().toString(36)}${(nseq++).toString(36)}${Math.random().toString(36).slice(2, 6)}`;
async function act(fn: string, args: Record<string, unknown>): Promise<RRes> {
  const d = await call(fn, args);
  const r = normRental(d.rental);
  if (d.ok !== false) { if (r) put(r); listAt = 0; }
  return { ...(d as RRes), ok: d.ok !== false, rental: r ?? undefined };
}
export const rTake = (id: string, myNet: string, myName: string) => act('hm_rental_take', { p_id: id, p_net: myNet, p_name: myName, p_nonce: nonce() });
export const rSave = (id: string, name: string, shop: Shop, myNet: string) => act('hm_rental_save', { p_id: id, p_name: name, p_shop: shop, p_net: myNet });
export const rBid = (id: string, amount: number, myNet: string, myName: string) => act('hm_rental_bid', { p_id: id, p_amount: amount, p_net: myNet, p_name: myName, p_nonce: nonce() });
export const rExtend = (id: string) => act('hm_rental_extend', { p_id: id, p_nonce: nonce() });
export async function rEnd(id: string): Promise<RRes> { const d = await act('hm_rental_end', { p_id: id }); if (d.ok) put(null, id); return d; }
export const rReport = (id: string, reason: string) => act('hm_rental_report', { p_id: id, p_reason: reason.slice(0, 300) });
export const rGAdd = async (id: string, key: string, cage: 'real' | 'hell', qty: number, pb: number, tab: number, name: string, cur: 'cash' | 'note' = 'cash') => {
  const base = { p_id: id, p_key: key, p_cage: cage, p_qty: qty, p_pb: pb, p_tab: tab, p_name: name };
  const res = await act('hm_rental_gitem_add', { ...base, p_cur: cur });
  // 201차: 서버 DB가 아직 200차 함수(p_cur 없음)이면 현실 돈 상품은 예전 식으로 올린다 — 노전 값은 DB 적용 뒤부터
  if (!res.ok && res.error === 'off' && cur === 'cash' && !MOCK) return act('hm_rental_gitem_add', base);
  return res;
};
export const rGDel = (id: string, gid: string) => act('hm_rental_gitem_del', { p_id: id, p_gid: gid });
export async function rBuy(id: string, gid: string, qty: number, myName: string): Promise<RRes> { const d = await call('hm_rental_buy', { p_id: id, p_gid: gid, p_qty: qty, p_name: myName, p_nonce: nonce() }); listAt = 0; return { ...(d as RRes), ok: d.ok !== false }; }
export async function rMail(): Promise<Mail[]> {
  const d = await call('hm_rental_mail_take');
  if (!d || d.ok === false || !Array.isArray(d.mail)) return [];
  return (d.mail as Record<string, unknown>[]).map((m) => ({ id: Number(m.id) || 0, kind: String(m.kind) as Mail['kind'], data: (m.data && typeof m.data === 'object' ? m.data : {}) as Record<string, unknown>, at: Number(m.at) || Date.now() }));
}

// ───────── 직원 모습 ─────────
const STYLE_COLS: [string, string, string][] = [['#f2ece0', '#3a3230', '#2a2422'], ['#dfe8f2', '#2e3440', '#1e1c1c'], ['#20263a', '#20263a', '#141212']]; // [윗옷, 아래, 신]
const APRON = ['#2f5a46', '#7a2e2e', '#2a3a5a'];
/** 가게 직원 — 앞치마 · 셔츠 · 정장 */
export function staffLook(s: Staff, seed = 0): Look {
  const sk = SKIN_COLORS[s.skin] ?? SKIN_COLORS[0], hc = HAIR_COLORS[s.hairColor] ?? HAIR_COLORS[0], [top, bot, shoe] = STYLE_COLS[s.style];
  const base: Look = { sex: s.sex, build: 1, skin: s.skin, hair: s.hair, hairColor: s.hairColor, top: 0, bottom: 0, outfit: s.style === 0 ? 'apron' : s.style === 2 ? 'mafia' : 'casual', cols: { 1: sk, 10: sk, 2: hc, 3: top, 9: top, 4: bot, 5: shoe } };
  if (s.style === 0) base.cols![7] = APRON[seed % APRON.length];
  if (s.style === 2) base.cols = { 2: hc, 3: '#232a40', 4: '#1e2436', 5: '#141212', 10: '#f2f0ea', 12: '#7a2e3a', 14: '#c9a23e', 15: '#1e1c22' }; // 정장: 남색 · 흰 셔츠 · 포도주빛 넥타이
  return base;
}
/** CENTRAUM 직원: 남색 정장 · 흰 셔츠 (여 · 남은 그때그때) */
export function centraumLook(seed: number): Look {
  const f = seed % 2 === 0, skin = seed % 3 === 2 ? 1 : 0, sk = SKIN_COLORS[skin];
  void sk;
  return { sex: f ? 'f' : 'm', build: 1, skin, hair: f ? (seed % 4 < 2 ? 4 : 2) : (seed % 4 < 2 ? 0 : 1), hairColor: 0, top: 0, bottom: 0, outfit: 'mafia', cols: { 2: HAIR_COLORS[0], 3: '#1c2440', 4: '#1a2034', 5: '#121014', 10: '#f4f2ee', 12: '#c9a23e', 14: '#e8d08a', 15: '#151a2a' } }; // 남색 정장 · 금빛 넥타이 (CENTRAUM 색)
}
/** 상가 열쇠 → 구역 · 바닥 첫 칸 */
export function rentAt(id: string): { zone: string; i: number; j: number } | null { const m = /^([a-z0-9-]+):(\d+),(\d+)$/.exec(id); return m ? { zone: m[1], i: +m[2], j: +m[3] } : null; }
