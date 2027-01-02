// 서버: 아이디·비밀번호 가입과 저장 (Supabase 함수), 같은 동네 사람들 실시간 (Supabase Realtime)
// 표는 직접 못 읽는다. 모든 것은 hm_* 함수로만 (비밀번호는 서버에서 bcrypt로 바꿔 보관).
import { deviceId, seatFree } from './oneseat308.ts';
import { createClient, type RealtimeChannel } from '@supabase/supabase-js';
import type { RemoteInfo, NetPos } from './world.ts';

import { SB_URL as URL, SB_ANON as KEY } from './sbpublic.ts';
const sb = createClient(URL, KEY, { auth: { persistSession: false, autoRefreshToken: false } });

const ACC = 'heavensmanual.account';
export interface Account { token: string; username: string; name?: string; admin?: boolean }
export function account(): Account | null {
  try { return JSON.parse(localStorage.getItem(ACC) ?? 'null'); } catch { return null; }
}
function setAccount(a: Account | null) {
  try { if (a) localStorage.setItem(ACC, JSON.stringify(a)); else localStorage.removeItem(ACC); } catch { /* 무시 */ }
}
/** 123차: 서버가 이 기기의 로그인을 모른다고 했다(세션 만료) — 로그아웃과 같게 처음 화면으로 (전에는 손님처럼 그 삶이 이어졌다) */
let lostHook: (() => void) | null = null;
export function onSessionLost(h: () => void) { lostHook = h; }
function sessionLost() { if (!account()) return; setAccount(null); lostHook?.(); }
/** 비회원의 떠돌이 번호 (실시간에서 나를 구분) */
function guestId() {
  try {
    let g = localStorage.getItem('heavensmanual.guest');
    if (!g) { g = 'g-' + Math.random().toString(36).slice(2, 10); localStorage.setItem('heavensmanual.guest', g); }
    return g;
  } catch { return 'g-' + Math.random().toString(36).slice(2, 10); }
}
const LOOP = (() => { try { return new URLSearchParams(location.search).has('loopnet'); } catch { return false; } })();
let loopId = '';
export function myId() {
  // 시험용 (?loopnet): 탭마다 다른 사람
  if (LOOP) return (loopId ||= `loop-${Math.random().toString(36).slice(2, 7)}`);
  return account()?.username ?? guestId();
}

/** 272차 장비 기록: 줄을 서버에 올린다 — 'nofn'은 서버에 함수가 아직 없다(DB 적용 전) */
export async function pushGearLog(rows: unknown[]): Promise<'ok' | 'nofn' | 'login' | 'bad' | 'net'> {
  const a = account(); if (!a) return 'login';
  try {
    const { data, error } = await sb.rpc('hm_gear_log', { p_token: a.token, p_rows: rows });
    if (error) return /function|does not exist|schema cache|PGRST202/i.test(error.message ?? '') || (error as { code?: string }).code === 'PGRST202' ? 'nofn' : 'net';
    const e = (data as { ok?: boolean; error?: string } | null);
    return e?.ok ? 'ok' : e?.error === 'session' ? 'login' : e?.error === 'bad' ? 'bad' : 'net';
  } catch { return 'net'; }
}
/** 48차 경제 통계: 하루치(들어온 돈 · 나간 돈 · 논 시간)를 서버에 올린다 (기기 또는 계정마다 하루 한 줄) */
export async function pushEco(day: string, data: unknown) {
  try { await sb.rpc('hm_eco_push', { p_who: myId(), p_day: day, p_data: data }); } catch { /* 무시 */ }
}
/** 48차: 모든 사람의 합 (관리자만) — 최근 n일 */
export async function ecoSum(days: number): Promise<{ e: Record<string, number>; s: Record<string, number>; he: Record<string, number>; hs: Record<string, number>; t: number; players: number } | null> {
  const a = account();
  if (!a) return null;
  try { const { data, error } = await sb.rpc('hm_eco_sum', { p_token: a.token, p_days: days }); return error ? null : data; } catch { return null; }
}

/** 50차 게임 설정 (관리자가 고친 층별 드랍 · 금리). 못 읽으면 null */
export async function fetchConfig(key: 'drops' | 'bank' | 'ads' | 'hunger' | 'net'): Promise<Record<string, unknown> | null> {
  try { const { data, error } = await sb.rpc('hm_config_get', { p_key: key }); return error ? null : (data as Record<string, unknown>) ?? null; } catch { return null; }
}

/** 49차 편지: 종교시설 · 속죄의 회당에서 쓴 편지 (비회원은 기기 번호로) */
export interface Letter { id: number; realm: string; place: string; body: string; at: string; reply?: string | null; replied_at?: string | null; lang?: string; guest?: boolean; who?: string }
export async function sendLetter(realm: 'real' | 'heaven' | 'hell', place: string, body: string, lang: string): Promise<'ok' | 'wait' | 'bad' | 'net'> {
  try {
    const { data, error } = await sb.rpc('hm_letter_send', { p_token: account()?.token ?? '', p_guest: guestId(), p_realm: realm, p_place: place, p_body: body, p_lang: lang });
    if (error) return 'net';
    return data?.ok ? 'ok' : data?.error === 'wait' ? 'wait' : 'bad';
  } catch { return 'net'; }
}
export async function myLetters(): Promise<Letter[]> {
  try { const { data, error } = await sb.rpc('hm_letter_mine', { p_token: account()?.token ?? '', p_guest: guestId() }); return error ? [] : (data ?? []); } catch { return []; }
}
/** 관리자: 편지 목록 (최근 50통씩) · 답장 · 지우기 */
export async function letterList(before?: number): Promise<Letter[] | null> {
  const a = account(); if (!a) return null;
  try { const { data, error } = await sb.rpc('hm_letter_list', { p_token: a.token, p_before: before ?? null }); return error ? null : data; } catch { return null; }
}
export async function letterReply(id: number, reply: string): Promise<boolean> {
  const a = account(); if (!a) return false;
  try { const { data, error } = await sb.rpc('hm_letter_reply', { p_token: a.token, p_id: id, p_reply: reply }); return !error && !!data; } catch { return false; }
}
export async function letterDelete(id: number): Promise<boolean> {
  const a = account(); if (!a) return false;
  try { const { data, error } = await sb.rpc('hm_letter_delete', { p_token: a.token, p_id: id }); return !error && !!data; } catch { return false; }
}

/** 52차 휴대전화 문자 (가입한 사람끼리 — 아이디나 게임 속 이름으로) */
export interface Msg { id: number; dir: 'in' | 'out'; who: string; nick: string | null; body: string; at: string; seen: boolean }
export async function sendMsg(to: string, body: string): Promise<'ok' | 'login' | 'nouser' | 'self' | 'bad' | 'wait' | 'net'> {
  const a = account(); if (!a) return 'login';
  try { const { data, error } = await sb.rpc('hm_msg_send', { p_token: a.token, p_to: to, p_body: body }); if (error) return 'net'; return data?.ok ? 'ok' : (data?.error ?? 'bad'); } catch { return 'net'; }
}
export async function msgInbox(): Promise<Msg[] | null> {
  const a = account(); if (!a) return [];
  try { const { data, error } = await sb.rpc('hm_msg_inbox', { p_token: a.token }); return error ? null : (data ?? []); } catch { return null; }
}
export async function msgUnread(): Promise<number> {
  const a = account(); if (!a) return 0;
  try { const { data, error } = await sb.rpc('hm_msg_unread', { p_token: a.token }); return error ? 0 : Number(data) || 0; } catch { return 0; }
}
export async function msgRead() {
  const a = account(); if (!a) return;
  try { await sb.rpc('hm_msg_read', { p_token: a.token }); } catch { /* 무시 */ }
}

// ───────── 83차 광고판: 시간표 · 그림 · 입찰 · 내 광고 · 돌려받기 (서버에 함수가 없으면 null → 기본 배너만) ─────────
export interface AdItem { id: number; slot?: number; kind: 'text' | 'img'; body: string; color: string | null; /** 114차 후속: 누르면 묻고 여는 주소 (http/https) */ link?: string | null }
/**
 * 116차 옥외 디지털 광고(DOOH): 10분 = 15초 칸 40개. list[칸] = 그 칸의 광고 (운영 광고가 앞, 유저 광고는 하루 입찰가 높은 순) · 빈 칸은 기본 배너.
 * 운영 광고와 유저 광고를 합쳐 40개 — 운영 광고가 늘면 가장 낮은 유저 광고부터 밀려나 환불된다
 */
/** 173차 한 가지 돈(현금 · 깃털)의 칸: cap 쓸 수 있는 칸 · n 밀려나지 않은 광고 수 · full 다 찼다 · min 지금 들어갈 하루 값 · low 가장 낮은 값 · step 올림 폭 (입찰이 많을수록 커진다) · push 깃털이 현금 칸을 빼앗는다 · floor 현금 보호 칸 */
export interface AdPool { base: number; step: number; cap: number; n: number; full: boolean; min: number | null; low: number | null; push?: boolean; floor?: number; on?: boolean }
export interface AdBoard { /** 173차 현금 · 깃털 칸 (r173이 없으면 둘 다 없다) */ cash?: AdPool; feather?: AdPool; now: number; base: number; step: number; cap: number; full: boolean; min: number; list: AdItem[]; /** 운영 광고 수 (유저 자리 = cap - adminN) */ adminN: number; maxDays: number; /** 가장 낮은 유저 입찰 (꽉 찼을 때) */ low?: number; /** 114차 후속: 서버가 광고 링크를 받는가 */ link?: boolean; /** 116차 서버(r116)인가 — 아니면 예전 시간표를 고쳐 쓴 것 (입찰은 막는다) */ dooh?: boolean }
/** 114차 후속: 광고 링크로 쓸 수 있는 주소인가 (http/https · 300자 · 빈칸 · 따옴표 · 꺾쇠 없음) — 고친 주소를 돌려준다 */
export function adLinkOk(raw: string): string | null {
  const v = raw.trim();
  if (!v || v.length > 300 || /[\s<>"]/.test(v)) return null;
  try { const u = new globalThis.URL(v); return (u.protocol === 'https:' || u.protocol === 'http:') && u.hostname.includes('.') ? u.href : null; } catch { return null; }
}
/** 114차 후속: 내 광고에 링크 달기 (빈 문자열이면 뗀다) */
export async function adLinkSet(id: number, link: string): Promise<boolean> {
  const a = account(); if (!a) return false;
  try { const { data, error } = await rpc2('hm_dooh_link_set', 'hm_ad_link_set', { p_token: a.token, p_id: id, p_link: link }); return !error && !!data?.ok; } catch { return false; }
}
let doohOld = false; // r116이 아직 없으면 예전 hm_ad_now를 고쳐 쓴다
export async function adNow(): Promise<AdBoard | null> {
  if (!doohOld) {
    try {
      const { data, error } = await sb.rpc('hm_dooh_now');
      if (!error && data) return { ...(data as AdBoard), dooh: true };
      if (error && !/function|does not exist|404|schema cache/i.test(error.message ?? '')) return null;
      doohOld = true;
    } catch { return null; }
  }
  try {
    const { data, error } = await sb.rpc('hm_ad_now');
    if (error || !data) return null;
    const o = data as { now: number; base: number; step: number; paid?: AdItem[]; admin?: AdItem[]; link?: boolean };
    const admin = (o.admin ?? []).slice(0, 40), list = [...admin, ...(o.paid ?? [])].slice(0, 40);
    return { now: o.now, base: o.base, step: o.step, cap: 40, full: true, min: o.base, list, adminN: admin.length, maxDays: 3, link: o.link, dooh: false };
  } catch { return null; }
}
/** 116차: 같은 기능의 'dooh' 이름을 먼저 (광고 차단기가 '_ad_' 주소를 막을 수 있다) — 서버에 아직 없으면 예전 이름으로 */
const noFn = (e: { message?: string } | null) => !!e && /function|does not exist|404|schema cache/i.test(e.message ?? '');
// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function rpc2(fresh: string, old: string, args: Record<string, unknown>): Promise<{ data: any; error: { message?: string } | null }> {
  if (!doohOld) {
    try { const r = await sb.rpc(fresh, args); if (!noFn(r.error)) return r; doohOld = true; } catch { /* 예전 이름으로 */ }
  }
  return await sb.rpc(old, args);
}
export async function adImg(id: number): Promise<string | null> {
  try { const { data, error } = await rpc2('hm_dooh_img', 'hm_ad_img', { p_id: id }); return error || typeof data !== 'string' ? null : data; } catch { return null; }
}
export type AdBidRes = { ok: true; id: number; bank: number; starts: number; ends: number; /** 173차 */ pay?: 'cash' | 'feather'; feathers?: number | null; wait?: boolean } | { ok: false; error: 'login' | 'bad' | 'img' | 'many' | 'wait' | 'low' | 'realm' | 'money' | 'net' | 'off' | 'full' | 'days' | 'feather'; min?: number; have?: number };
/** 116차: 하루 입찰가 × 기간(1~3일)을 현실 은행에서 낸다 · 링크도 함께 */
export async function adBid(kind: 'text' | 'img', body: string, img: string | null, color: string | null, daily: number, days: number, link: string | null, pay: 'cash' | 'feather' = 'cash'): Promise<AdBidRes> {
  const a = account(); if (!a) return { ok: false, error: 'login' };
  try {
    const { data, error } = await sb.rpc('hm_dooh_bid', { p_token: a.token, p_kind: kind, p_body: body, p_img: img, p_color: color, p_daily: daily, p_days: days, p_link: link ?? '', ...(pay === 'feather' ? { p_pay: 'feather' } : {}) }); // 173차: 현금이면 예전처럼 (r173 전 서버도 받게)
    if (error) return { ok: false, error: /function|does not exist|404|schema cache/i.test(error.message ?? '') ? 'off' : 'net' };
    return data as AdBidRes;
  } catch { return { ok: false, error: 'net' }; }
}
export interface MyAd { id: number; kind: 'text' | 'img'; body: string; amount: number; slot: number | null; status: 'live' | 'out' | 'done' | 'gone'; at: number; ends: number; refund: number; days?: number; daily?: number; /** 173차 */ pay?: 'cash' | 'feather'; starts?: number; doom?: number | null; due?: number; refund_f?: number }
export async function adMine(): Promise<MyAd[] | null> {
  const a = account(); if (!a) return [];
  try { const { data, error } = await rpc2('hm_dooh_mine', 'hm_ad_mine', { p_token: a.token }); return error ? null : (data ?? []); } catch { return null; }
}
let adGone = false; // 서버에 아직 함수가 없으면 더 묻지 않는다
export async function adClaim(): Promise<number> {
  const a = account(); if (!a || adGone) return 0;
  try {
    const { data, error } = await rpc2('hm_dooh_claim', 'hm_ad_claim', { p_token: a.token });
    if (error && /function|does not exist|404|schema cache/i.test(error.message ?? '')) adGone = true;
    return error || !data?.ok ? 0 : Number(data.amount) || 0;
  } catch { return 0; }
}

// ───────── 173차 우주새 깃털 장부 (계정마다 서버가 센다) — 함수가 아직 없으면 error 'off' ─────────
export type FeatherFn = 'hm_feather_me' | 'hm_feather_buy' | 'hm_feather_use' | 'hm_feather_found' | 'hm_feather_trade' | 'hm_feather_trade_state' | 'hm_merc_extend' | 'hm_merc_rename' | 'hm_feather_discard' | 'hm_merc_peek' | 'hm_exo_extend'; // 289차 외골격 가방에서 연장 // 177차 깃털 상품 거래 · 181차 연장 · 새 이름 · 버리기
export async function featherRpc(fn: FeatherFn, args: Record<string, unknown> = {}): Promise<Record<string, unknown>> {
  const a = account();
  if (!a) return { ok: false, error: 'login' };
  try {
    const { data, error } = await sb.rpc(fn, { p_token: a.token, ...args });
    if (error) return { ok: false, error: noFn(error) ? 'off' : 'net' };
    return data && typeof data === 'object' ? (data as Record<string, unknown>) : { ok: false, error: 'net' };
  } catch { return { ok: false, error: 'net' }; }
}

// ───────── 54차: 지하 감옥 낙서 · 소포 · 떨군 물건 나누기 · 버린 돈 총액 · 생명책 · 망원경 ─────────
/** 낙서 한 획: 색 번호 · 굵기 · 점들(0~1000 정수, x y 번갈아) */
export interface Stroke { c: number; w: number; p: number[] }
export async function graffitiPost(stay: string, strokes: Stroke[]): Promise<'ok' | 'dup' | 'wait' | 'bad' | 'net'> {
  try { const { data, error } = await sb.rpc('hm_graffiti_post', { p_token: account()?.token ?? '', p_guest: guestId(), p_stay: stay, p_strokes: strokes }); if (error) return 'net'; return data?.ok ? 'ok' : (data?.error ?? 'bad'); } catch { return 'net'; }
}
export interface GraffitiList { authors: number; total: number; items: { id: number; nick: string | null; at: string }[] }
export async function graffitiList(before?: number): Promise<GraffitiList | null> {
  try { const { data, error } = await sb.rpc('hm_graffiti_list', { p_before: before ?? null }); return error ? null : data; } catch { return null; }
}
export async function graffitiGet(id: number): Promise<{ id: number; nick: string | null; at: string; strokes: Stroke[] } | null> {
  try { const { data, error } = await sb.rpc('hm_graffiti_get', { p_id: id }); return error ? null : data; } catch { return null; }
}
export async function graffitiDelete(id: number): Promise<boolean> {
  const a = account(); if (!a) return false;
  try { const { data, error } = await sb.rpc('hm_graffiti_delete', { p_token: a.token, p_id: id }); return !error && !!data; } catch { return false; }
}
export interface ParcelBox { inbox: { id: number; from: string; item: string; qty: number; extra: unknown; note: string; at: string }[]; coming: number; sent: { to: string; item: string; qty: number; at: string }[] }
export async function parcelSend(to: string, item: string, qty: number, extra: unknown, note: string): Promise<'ok' | 'login' | 'nouser' | 'self' | 'hell' | 'wait' | 'bad' | 'net'> {
  const a = account(); if (!a) return 'login';
  try { const { data, error } = await sb.rpc('hm_parcel_send', { p_token: a.token, p_to: to, p_item: item, p_qty: qty, p_extra: extra ?? null, p_note: note }); if (error) return 'net'; return data?.ok ? 'ok' : (data?.error ?? 'bad'); } catch { return 'net'; }
}
export async function parcelBox(): Promise<ParcelBox | null> {
  const a = account(); if (!a) return null;
  try { const { data, error } = await sb.rpc('hm_parcel_box', { p_token: a.token }); return error || data?.error ? null : data; } catch { return null; }
}
export async function parcelClaim(id: number): Promise<{ item: string; qty: number; extra: unknown } | null> {
  const a = account(); if (!a) return null;
  try { const { data, error } = await sb.rpc('hm_parcel_claim', { p_token: a.token, p_id: id }); return !error && data?.ok ? data : null; } catch { return null; }
}
// 100차 지전송금: 성소 · 천상은행 → 지옥에 있는 친구의 지옥 은행 (받는 쪽은 지옥 은행 창구에서 한꺼번에)
export type RemitVia = 'church' | 'temple' | 'mosque' | 'heaven';
export interface RemitIn { id: number; from: string; notes: number; via: RemitVia; note: string; at: string }
export async function remitSend(to: string, notes: number, via: RemitVia, note: string): Promise<{ r: 'ok' | 'login' | 'nouser' | 'self' | 'nothell' | 'wait' | 'bad' | 'net'; name?: string }> {
  const a = account(); if (!a) return { r: 'login' };
  try { const { data, error } = await sb.rpc('hm_remit_send', { p_token: a.token, p_to: to, p_notes: Math.floor(notes), p_via: via, p_note: note }); if (error) return { r: 'net' }; return data?.ok ? { r: 'ok', name: data.name } : { r: data?.error ?? 'bad' }; } catch { return { r: 'net' }; }
}
export async function remitWaiting(): Promise<number> {
  const a = account(); if (!a) return 0;
  try { const { data, error } = await sb.rpc('hm_remit_box', { p_token: a.token }); return error || data?.error ? 0 : Number(data?.n ?? 0); } catch { return 0; }
}
export async function remitClaim(): Promise<RemitIn[] | null> {
  const a = account(); if (!a) return null;
  try { const { data, error } = await sb.rpc('hm_remit_claim', { p_token: a.token }); return !error && data?.ok ? (data.list as RemitIn[]) : null; } catch { return null; }
}
export interface SharedDrop { id: number; x: number; y: number; kind: 'item' | 'notes'; item: string; qty: number; owner: string; left: number }
export async function dropPut(zone: string, x: number, y: number, kind: 'item' | 'notes', item: string, qty: number, life: number): Promise<number | null> {
  try { const { data, error } = await sb.rpc('hm_drop_put', { p_who: myId(), p_zone: zone, p_x: x, p_y: y, p_kind: kind, p_item: item, p_qty: qty, p_life: Math.round(life) }); return error ? null : (data ?? null); } catch { return null; }
}
export async function dropList(zone: string): Promise<SharedDrop[] | null> {
  try { const { data, error } = await sb.rpc('hm_drop_list', { p_zone: zone }); return error ? null : (data ?? []); } catch { return null; }
}
export async function dropTake(id: number): Promise<{ ok: boolean; kind?: string; item?: string; qty?: number } | null> {
  try { const { data, error } = await sb.rpc('hm_drop_take', { p_who: myId(), p_id: id }); return error ? null : data; } catch { return null; }
}
export async function counterAdd(key: 'discard', n: number): Promise<number | null> {
  try { const { data, error } = await sb.rpc('hm_counter_add', { p_key: key, p_n: Math.round(n) }); return error ? null : Number(data); } catch { return null; }
}
export async function counterGet(key: 'discard'): Promise<number | null> {
  try { const { data, error } = await sb.rpc('hm_counter_get', { p_key: key }); return error ? null : Number(data); } catch { return null; }
}
export interface LifeLine { nick: string | null; realm: string | null; good: number; evil: number; rank: number; region: string | null; at: string }
export async function lifebookPeek(): Promise<LifeLine[] | null> {
  try { const { data, error } = await sb.rpc('hm_lifebook_peek', { p_token: account()?.token ?? '' }); return error ? null : (data ?? []); } catch { return null; }
}

// ───────── 60차 3단계: 지옥 길드 (레갈이 세우고 문장을 새긴다. 가입·관리는 어느 층에서나) ─────────
/** 문장: s 방패 모양 · f 바탕색 · c 그림 · k 그림색 */
export interface Emblem { s: number; f: number; c: number; k: number }
export type GuildRole = 'leader' | 'officer' | 'member';
export interface GuildMember { username: string; name: string; rank: number; role: GuildRole; me: boolean; /** 78차 서버 접속 기록 (ms) · 마지막 자리 */ seen?: number | null; where?: string }
export interface GuildMine {
  guild: { id: number; name: string; emblem: Emblem; notice: string; at: string } | null;
  role?: GuildRole; members?: GuildMember[]; requests?: { username: string; name: string; rank: number }[]; applied?: number[]; /** 78차 서버 시각 (ms) */ now?: number;
  /** 222차 후속: 받은 초대 (길드가 없을 때) · 알림 방 열쇠 · 마지막 대화 번호 · 보낸 초대 (길드장) */
  invites?: { id: number; name: string; emblem: Emblem; members: number; by: string }[]; chan?: string; lastchat?: number; invited?: { username: string; name: string; at: number }[];
}
export interface GuildRow { id: number; name: string; emblem: Emblem; members: number; power: number; leader: string }
type GuildRes = 'ok' | 'login' | 'name' | 'bad' | 'already' | 'taken' | 'leader' | 'nope' | 'full' | 'many' | 'net' | 'money' | 'off';
/** 78차: 서버가 생성비 · 문장비를 저장본에서 뺐으면 남은 노전 (아직 옛 서버면 undefined — 그때는 기기에서 뺀다) */
export let guildPaid: number | undefined;
async function guildCall(fn: string, args: Record<string, unknown>): Promise<GuildRes> {
  const a = account(); if (!a) return 'login';
  guildPaid = undefined;
  try { const { data, error } = await sb.rpc(fn, { p_token: a.token, ...args }); if (error) return 'net'; if (data?.ok && typeof data.notes === 'number') guildPaid = data.notes; return data?.ok ? 'ok' : (data?.error ?? 'bad'); } catch { return 'net'; }
}
/** 78차 접속 기록: 게임이 켜져 있는 동안 1분마다 (서버에 아직 없으면 조용히 넘어간다) */
let seenOff = false;
export async function seen(where: string) {
  const a = account(); if (!a || seenOff) return;
  try { const { error } = await sb.rpc('hm_seen', { p_token: a.token, p_where: where.slice(0, 40) }); if (error && /function|does not exist|404/i.test(error.message ?? '')) seenOff = true; } catch { /* 무시 */ }
}
/** 78차 거래 검증: 내놓는 것이 서버 저장본에 있는지 (로그인한 사람만 · 서버에 아직 없으면 통과) */
export async function tradeCheck(peer: string, sig: string, give: { items: { key: string; n: number }[]; money: number }): Promise<'ok' | 'money' | 'item' | 'busy' | 'bad'> {
  const a = account(); if (!a) return 'ok';
  try { const { data, error } = await sb.rpc('hm_trade_check', { p_token: a.token, p_peer: peer, p_sig: sig, p_give: give }); if (error) return 'ok'; return data?.ok ? 'ok' : (data?.error ?? 'bad'); } catch { return 'ok'; }
}
/** 79차 나눔 · 파티 검증: 방장이 나눈 더미와 파티원에게 보낸 몫을 서버에 적고, 받는 쪽은 서버에 적힌 만큼만 한 번 받는다.
 *  로그인하지 않았거나 서버에 아직 함수가 없으면 'off' — 그때는 예전처럼 기기끼리 */
let shareOff = false;
const missingFn = (m?: string) => /function|does not exist|404|schema cache/i.test(m ?? '');
export const shareOn = () => !!account() && !shareOff;
export type ShareRow = { sid: string; cash?: number; notes?: boolean; item?: string; n?: number; src?: string };
export async function sharePut(kind: 'pile' | 'party', rows: ShareRow[]): Promise<'ok' | 'off' | 'over' | 'nosrc' | 'busy' | 'bad' | 'net'> {
  const a = account(); if (!a || shareOff || !rows.length) return 'off';
  try {
    const { data, error } = await sb.rpc('hm_share_put', { p_token: a.token, p_kind: kind, p_rows: rows });
    if (error) { if (missingFn(error.message)) shareOff = true; return shareOff ? 'off' : 'net'; }
    return data?.ok ? 'ok' : (data?.error ?? 'net');
  } catch { return 'net'; }
}
export type ShareGot = { r: 'ok'; cash: number; notes: boolean; item: string | null; n: number } | { r: 'off' | 'none' | 'taken' | 'net' };
export async function shareTake(sid: string): Promise<ShareGot> {
  const a = account(); if (!a || shareOff) return { r: 'off' };
  try {
    const { data, error } = await sb.rpc('hm_share_take', { p_token: a.token, p_sid: sid });
    if (error) { if (missingFn(error.message)) shareOff = true; return { r: shareOff ? 'off' : 'net' }; }
    if (data?.ok) return { r: 'ok', cash: Math.max(0, Number(data.cash) || 0), notes: !!data.notes, item: typeof data.item === 'string' ? data.item : null, n: Math.max(1, Number(data.n) || 1) };
    return { r: data?.error === 'taken' ? 'taken' : data?.error === 'none' ? 'none' : 'net' };
  } catch { return { r: 'net' }; }
}
export const guildCreate = (name: string, emblem: Emblem) => guildCall('hm_guild_create', { p_name: name, p_emblem: emblem });
export const guildEmblem = (emblem: Emblem) => guildCall('hm_guild_emblem', { p_emblem: emblem });
export const guildApply = (id: number) => guildCall('hm_guild_apply', { p_guild: id });
export const guildCancel = (id: number) => guildCall('hm_guild_cancel', { p_guild: id });
export const guildDecide = (username: string, ok: boolean) => guildCall('hm_guild_decide', { p_username: username, p_ok: ok });
export const guildKick = (username: string) => guildCall('hm_guild_kick', { p_username: username });
export const guildRole = (username: string, role: GuildRole) => guildCall('hm_guild_role', { p_username: username, p_role: role });
export const guildLeave = () => guildCall('hm_guild_leave', {});
/** 229차: 결사를 해체한다 (수장만 · 결사원 · 대화 · 초대 · 신청이 함께 사라진다) — 함수가 없으면(DB 적용 전) 'net' */
export const guildDisband = () => guildCall('hm_guild_disband', {});
export const guildNotice = (text: string) => guildCall('hm_guild_notice', { p_text: text });
export async function guildMine(): Promise<GuildMine | null> {
  const a = account(); if (!a) return null;
  try { const { data, error } = await sb.rpc('hm_guild_mine', { p_token: a.token }); return error || data?.error ? null : data; } catch { return null; }
}
export async function guildList(q = ''): Promise<GuildRow[] | null> {
  try { const { data, error } = await sb.rpc('hm_guild_list', { p_q: q }); return error ? null : (data ?? []); } catch { return null; }
}
export async function guildOf(username: string): Promise<{ name: string; emblem: Emblem; role: GuildRole } | null> {
  try { const { data, error } = await sb.rpc('hm_guild_of', { p_username: username }); return error ? null : (data ?? null); } catch { return null; }
}
/** 망원경: 다른 구역(현실 거리)에 지금 있는 사람들 — 그 구역 실시간 방을 잠깐 엿본다 (나를 알리지 않고 듣기만) */
export async function peekZone(zoneId: string, ms = 2600): Promise<{ id: string; info: RemoteInfo; pos: NetPos }[]> {
  if (LOOP) return [];
  if (netMode === 'coly') { try { const r = await fetch(`${colyUrl}/peek?key=${encodeURIComponent(/^hell-/.test(zoneId) ? hellKey(zoneId) : zoneId)}`, { signal: AbortSignal.timeout(ms + 2000) }); return r.ok ? ((await r.json()) as { id: string; info: RemoteInfo; pos: NetPos }[]).filter((x) => x?.id && x.info && x.pos) : []; } catch { return []; } }
  // 129차: 채널이 여럿이면 모든 채널을 함께 본다 (망원경)
  const chans = await new Promise<Set<number>>((done) => {
    const out = new Set<number>([1]);
    const ch = sb.channel(`lobby:${zoneId}`, { config: { presence: { key: `peek-${Math.random().toString(36).slice(2, 8)}` } } });
    const read = () => { try { for (const v of Object.values(ch.presenceState() as Record<string, { c?: number }[]>)) { const c = Math.floor(Number(v[v.length - 1]?.c) || 0); if (c >= 1 && c <= 99) out.add(c); } } catch { /* 무시 */ } };
    ch.on('presence', { event: 'sync' }, read);
    ch.subscribe();
    setTimeout(() => { read(); void sb.removeChannel(ch); done(out); }, Math.min(1400, ms));
  });
  const all = await Promise.all([...chans].map((c) => peekOne(channelKey(zoneId, c), ms)));
  const seen = new Set<string>();
  return all.flat().filter((x) => !seen.has(x.id) && !!seen.add(x.id));
}
function peekOne(key: string, ms: number): Promise<{ id: string; info: RemoteInfo; pos: NetPos }[]> {
  return new Promise((done) => {
    const ch = sb.channel(`zone:${key}`, { config: { presence: { key: `peek-${Math.random().toString(36).slice(2, 8)}` } } });
    let out: { id: string; info: RemoteInfo; pos: NetPos }[] = [];
    const read = () => { try { const st = ch.presenceState() as Record<string, { info: RemoteInfo; pos: NetPos }[]>; out = Object.entries(st).filter(([, v]) => v[0]?.info && v[0]?.pos).map(([id, v]) => ({ id, info: v[0].info, pos: v[0].pos })); } catch { /* 무시 */ } };
    ch.on('presence', { event: 'sync' }, read);
    ch.subscribe();
    setTimeout(() => { read(); void sb.removeChannel(ch); done(out); }, ms);
  });
}

type Err = 'bad_id' | 'bad_pw' | 'taken' | 'bad' | 'wait' | 'net' | 'session' | 'reserved';
async function rpc<T>(fn: string, args: Record<string, unknown>): Promise<T | { error: Err }> {
  try {
    const { data, error } = await sb.rpc(fn, args);
    if (error) return { error: 'net' };
    return data as T;
  } catch {
    return { error: 'net' };
  }
}

export async function register(username: string, password: string, save: unknown) {
  const r = await rpc<{ token: string; username: string; error?: Err }>('hm_register', { p_username: username, p_password: password, p_save: save });
  if ('token' in r && r.token) setAccount({ token: r.token, username: r.username });
  return r;
}
export async function login(username: string, password: string) {
  const r = await rpc<{ token: string; username: string; save: unknown; error?: Err }>('hm_login', { p_username: username, p_password: password });
  if ('token' in r && r.token) setAccount({ token: r.token, username: r.username });
  return r;
}
export async function logout() {
  const a = account();
  if (a) await rpc('hm_logout', { p_token: a.token });
  setAccount(null);
}
export async function loadServer() {
  const a = account();
  if (!a) return null;
  const r = await rpc<{ username: string; name: string | null; save: unknown; profile: ProfileDecor; email: string | null; email_verified: boolean; google?: string | null; has_pw?: boolean; admin?: boolean; error?: Err }>('hm_load', { p_token: a.token });
  if (!r || typeof r !== 'object') return null; // 103차: 빈 대답에도 멈추지 않게
  if ('error' in r && r.error === 'session') sessionLost();
  if ('error' in r && r.error) return null;
  const ok = r as { username: string; name: string | null; save: unknown; profile: ProfileDecor; email: string | null; email_verified: boolean; google?: string | null; has_pw?: boolean; admin?: boolean };
  // 게임 속 이름과 관리자 지정은 기기에도 적어 둔다
  if ((ok.name ?? undefined) !== a.name || !!ok.admin !== !!a.admin) setAccount({ ...a, name: ok.name ?? undefined, admin: !!ok.admin || undefined });
  return ok;
}
let lastSaved = '';
/** 서버 저장 (바뀐 것이 있을 때만) */
let pushFrozen = false;
/** 101차 후속: 쉬는 창(다른 창에서 게임을 열었다)은 서버에도 올리지 않는다 */
export function freezePush() { pushFrozen = true; }
/** 101차 후속 접속 잠금: 이 페이지(창 · 기기 한 번 켬)의 표식 — 서버는 마지막으로 자리를 잡은 표식의 저장만 받는다 */
export const CLIENT_ID = (() => { try { return crypto.randomUUID().replace(/-/g, '').slice(0, 20); } catch { return Math.random().toString(36).slice(2, 12) + Date.now().toString(36); } })();
const SYNC_KEY = 'heavensmanual.synced';
/** 170차 후속: 이 기기가 마지막으로 올리려 한 저장본의 표식 (대답을 받기 전에 적는다) */
const PEND_KEY = 'heavensmanual.pushpend';
export function pushPend(): { u: string; id: string } | null { try { const v = JSON.parse(localStorage.getItem(PEND_KEY) ?? 'null'); return v && typeof v.id === 'string' && typeof v.u === 'string' ? v : null; } catch { return null; } }
/** 이 기기가 마지막으로 서버에 올린 시각 (서버 시계) — 켤 때 서버 것이 더 새것인지 가린다 */
export function syncedAt(): { u: string; at: string } | null { try { const v = JSON.parse(localStorage.getItem(SYNC_KEY) ?? 'null'); return v && typeof v.at === 'string' ? v : null; } catch { return null; } }
export function markSynced(at: string) { const a = account(); if (!a) return; try { localStorage.setItem(SYNC_KEY, JSON.stringify({ u: a.username, at })); } catch { /* 무시 */ } }
let takenHook: (() => void) | null = null;
/** 다른 접속이 자리를 가져갔을 때 (저장이 'taken'으로 거절) */
export function onTaken(f: () => void) { takenHook = f; }
/** 게임을 켤 때 자리를 잡고 서버 저장본 · 마지막 저장 시각을 받는다 */
let claimP: Promise<unknown> | null = null;
export function claim(): Promise<{ save: unknown; at: string | null } | null> {
  const p = claim0();
  claimP = p.catch(() => null);
  return p;
}
async function claim0(): Promise<{ save: unknown; at: string | null } | null> {
  const a = account();
  if (!a) return null;
  const r = await rpc<{ ok?: boolean; save?: unknown; at?: string | null; error?: Err }>('hm_claim', { p_token: a.token, p_client: CLIENT_ID });
  if (!r || typeof r !== 'object') return null;
  if ('error' in r && r.error === 'session') { sessionLost(); return null; }
  if (!('ok' in r) || !r.ok) return null;
  return { save: r.save ?? null, at: r.at ?? null };
}
/**
 * 122차 후속(계정이 섞인 사고): 계정을 바꾸는 사이에는 올리지 않는다 — 로그인 응답으로 계정이 바뀐 순간,
 * 이 기기의 (다른 계정의) 삶이 20초 저장 · 화면 가림 저장으로 새 계정에 올라가 그 계정의 삶을 덮어썼다
 */
let pushHeld = false;
export function holdPush(v: boolean) { pushHeld = v; }
export async function pushSave(save: unknown, force = false) { return (await pushSaveR(save, force)) === 'ok'; }
/** 올린 결과: ok · taken(다른 기기 · 창이 자리를 가져갔다) · fail(망 · 세션) · none(올리지 않았다) */
export async function pushSaveR(save: unknown, force = false): Promise<'ok' | 'taken' | 'fail' | 'none'> {
  const a = account();
  if (!a || pushFrozen || pushHeld) return 'none';
  if (claimP) await claimP; // 자리를 잡기 전에 올리면 남의 자리로 보고 거절당한다
  if (pushFrozen || pushHeld || account()?.username !== a.username) return 'none';
  const s = JSON.stringify(save);
  if (!force && s === lastSaved) return 'ok';
  // 170차 후속: 올리는 저장본마다 표식을 달고 기기에 먼저 적어 둔다 — 창을 닫는 사이 대답을 못 받아도, 다음에 켤 때 서버 것이 '이 기기가 마지막으로 올린 것'인지 알아본다
  const pushId = Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
  try { localStorage.setItem(PEND_KEY, JSON.stringify({ u: a.username, id: pushId })); } catch { /* 무시 */ }
  const body = save && typeof save === 'object' ? { ...(save as Record<string, unknown>), pushId } : save;
  const r = await rpc<{ ok?: boolean; at?: string; error?: string }>('hm_save2', { p_token: a.token, p_save: body, p_client: CLIENT_ID });
  if (!r || typeof r !== 'object') return 'fail';
  if ('error' in r && r.error === 'taken') { pushFrozen = true; takenHook?.(); return 'taken'; }
  if ('error' in r && r.error === 'session') { sessionLost(); return 'fail'; }
  if (!('ok' in r) || !r.ok) return 'fail';
  lastSaved = s;
  if (r.at) markSynced(r.at);
  return 'ok';
}
/** 122차 후속: 이 기기가 어느 계정의 삶을 올렸는지 잊는다 (로그아웃하고 기기의 삶을 비울 때) */
export function forgetDevice() { try { localStorage.removeItem(SYNC_KEY); localStorage.removeItem(PEND_KEY); } catch { /* 무시 */ } lastSaved = ''; }
/** 47차 프로필 꾸미기: 칭호 · 소개 · 연락처 · 링크(http/https) · 색 · 테두리 */
export interface ProfileDecor { intro: string; contact: string; title?: string; link?: string; theme?: string; frame?: string; /** 280차 정보 공개 · 말풍선 (장부 r280 전엔 서버가 버린다) */ pub?: boolean; bub?: boolean }
export async function setProfile(p: ProfileDecor, email: string) {
  const a = account();
  if (!a) return false;
  return (await rpc<boolean>('hm_profile_set2', { p_token: a.token, p_profile: p, p_email: email })) === true;
}
/** 게임 속 이름 짓기·바꾸기 */
export async function setName(name: string): Promise<{ name?: string; error?: string; days?: number }> {
  const a = account();
  if (!a) return { error: 'session' };
  const r = await rpc<{ name?: string; error?: string; days?: number }>('hm_name_set', { p_token: a.token, p_name: name });
  if ('name' in r && r.name) setAccount({ ...a, name: r.name });
  return r as { name?: string; error?: string; days?: number };
}
/** 비밀번호 바꾸기 (지금 비밀번호 확인) */
export async function setPassword(oldPw: string, newPw: string): Promise<{ ok?: boolean; error?: string }> {
  const a = account();
  if (!a) return { error: 'session' };
  return (await rpc<{ ok?: boolean; error?: string }>('hm_password_set', { p_token: a.token, p_old: oldPw, p_new: newPw })) as { ok?: boolean; error?: string };
}
/** 339차 구글로 로그인: /api/google 이 돌려준 표로 이 기기의 계정을 정한다 */
export function adopt(r: { token?: string; username?: string }) { if (r.token && r.username) setAccount({ token: r.token, username: r.username }); }
export async function unlinkGoogle(): Promise<{ ok?: boolean; error?: string }> {
  const a = account();
  if (!a) return { error: 'session' };
  return (await rpc<{ ok?: boolean; error?: string }>('hm_google_unlink', { p_token: a.token })) as { ok?: boolean; error?: string };
}
/** 메일 함수 (인증 메일 · 비밀번호 다시 정하기) */
async function mail(body: Record<string, unknown>): Promise<{ ok?: boolean; error?: string; email?: string; username?: string }> {
  try {
    const r = await fetch('/api/email', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
    return await r.json();
  } catch {
    return { error: 'net' };
  }
}
export function sendVerify(email: string, lang: string) {
  const a = account();
  if (!a) return Promise.resolve({ error: 'session' } as { ok?: boolean; error?: string; email?: string });
  return mail({ action: 'verify', token: a.token, email, lang });
}
export const requestReset = (username: string, lang: string) => mail({ action: 'reset', username, lang });
export const finishReset = (code: string, password: string) => mail({ action: 'resetDone', code, password });

export async function getProfile(username: string) {
  const r = await rpc<{ username: string; name: string | null; rank: number; intro: string | null; contact: string | null; title?: string | null; link?: string | null; theme?: string | null; frame?: string | null; pub?: boolean } | null>('hm_profile_get', { p_username: username });
  return r && !('error' in r) ? r : null;
}
/** 123차: 로그인은 이름을 돌려주지 않는다 — 프로필에서 이름을 읽어 이 기기 계정에 붙인다 (머리 위 이름표용). 바뀌었으면 true */
export async function refreshName(): Promise<boolean> {
  const a = account();
  if (!a) return false;
  const p = await getProfile(a.username);
  const now = account();
  if (!p || !now || now.username !== a.username) return false;
  const nm = (p.name ?? '').trim() || undefined;
  if (nm === now.name) return false;
  setAccount({ ...now, name: nm });
  return true;
}
export async function report(target: string, reason: string) {
  const a = account();
  if (!a) return false;
  return (await rpc<boolean>('hm_report', { p_token: a.token, p_target: target, p_reason: reason })) === true;
}

// ───────────────────────── 실시간: 같은 동네 사람들 ─────────────────────────
let channel: RealtimeChannel | null = null;
let timer = 0;
let lastTrack = 0;
/** 옷·무기가 바뀌었을 때 바로 알린다 */
export function nudge() { lastTrack = 0; }
/** 사람끼리 싸움 (PvP): 맞은 쪽 기기가 자기 체력을 계산한다 (때린 쪽은 '때렸다'만 알린다) */
export interface PvpHooks {
  hit(from: string, dmg: number, crit: boolean, kind: string, lv?: number, atk?: number): void;
  down(victim: string, by: string, cash: number, wasCriminal: boolean): void;
  /** 259차: 내가 친 사람이 피했다 (그 사람 기기가 알린다 — 내 화면에 '빗나감') */
  dodge?(from: string): void;
}
let pvp: PvpHooks | null = null;
export function sendHit(to: string, dmg: number, crit: boolean, kind: string, lv = 0, atk = 0) {
  channel?.send({ type: 'broadcast', event: 'hit', payload: { from: myId(), to, dmg, crit, kind, lv, atk } }); // 50차: 치는 사람의 영격·공격력 (빗나감 계산)
}
/** 259차: 나를 친 사람에게 '피했다'를 알린다 (내 기기가 회피를 굴린다 — 때린 쪽은 치명타 빛만 보고 빗나간 줄 몰랐다) */
export function sendDodge(to: string) {
  channel?.send({ type: 'broadcast', event: 'dg', payload: { from: myId(), to } });
}
export function sendDown(by: string, cash: number, wasCriminal: boolean) {
  channel?.send({ type: 'broadcast', event: 'down', payload: { id: myId(), by, cash, crim: wasCriminal } });
}
// ───────────────────────── 41차: 같은 구역의 몹은 한 사람(방장)이 계산해 나눈다 ─────────────────────────
// 방장 = 이 구역에 가장 먼저 들어온 사람 (같은 때면 아이디 순). 방장 기기가 몹·행인을 움직이고 0.2초마다 모두에게 나눠 준다.
// 손님은 그 몹을 비춰 그리고, 때리면 '때렸다'만 방장에게 알린다. 나중에 전용 서버(C안)가 방장 자리를 대신한다.
export interface MobHooks {
  /** 방장이 정해졌다 · 바뀌었다 (peers = 나 말고 같은 구역 사람 수) */
  role(host: boolean, hostId: string, peers: number): void;
  /** 방장 → 모두: 몹 위치·동작 (134차: t = 방장 시계 초) */
  snap(host: string, l: unknown[], t?: number): void;
  /** 방장 → 모두: 몹 생김새 (새로 나왔거나 바뀐 것) */
  desc(host: string, l: unknown[]): void;
  /** 손님 → 방장: 모르는 몹의 생김새를 달라 */
  req(from: string, ids: number[]): void;
  /** 손님 → 방장: 이 몹을 때렸다 */
  hit(from: string, id: number, dmg: number, crit: boolean, kind: string): void;
  /** 방장 → 손님: 몹이 나를 쳤다 (144차: host = 보낸 이 — '~srv'면 서버 몫의 몹) */
  /** fam: 183차 서버 괴물이 내 권속을 쳤다 */
  strike(id: number, dmg: number, crit: boolean, kind: string, host?: string, fam?: boolean): void;
  /** 방장 → 모두: 몹이 쓰러졌다 (by = 쓰러뜨린 사람) */
  kill(id: number, by: string, host?: string, boss?: number): void; // 210차 boss: 서버가 알린 층주의 층 (그 몸을 못 본 영혼도 '쓰러졌다'를 본다)
  /** 52차 방장 → 모두: 몹의 말풍선 · 필드 보스 예고 · 소매치기 */
  event?(host: string, ev: Record<string, unknown>): void;
  /** 312차 서버 → 모두: 바닥에 놓인 돈 · 물건 · 누가 주웠다 */
  drops?(p: Record<string, unknown>): void;
  dropGone?(id: number, by: string): void;
  /** 134차 손님 → 방장: 마을 둘레에서 싸움을 걸었다 (방장 기기의 경비병이 본다) */
  guard?(from: string, p: Record<string, unknown>): void;
  /** 143차 2-1 서버 → 모두: 괴물을 굴리던 기기가 나갔다 — 서버 장부 (새 방장이 이어받는다) */
  restore?(l: unknown[]): void;
  /** 144차 2-2a: 이 방은 서버가 들판 괴물을 굴린다 ('me'.sim) — 내 기기는 들판 괴물을 내지 않고 서버 것을 비춘다 */
  srv?(on: boolean): void;
}
let mob: MobHooks | null = null;
let joinedAt = 0;
const peerSince = new Map<string, number>();
/** 134차: 창을 내려 둔 사람 (그 사이 그 기기는 몹을 굴리지 못한다 — 방장으로 고르지 않는다) */
const peerAway = new Map<string, boolean>();
let meAway = false;
let curHost = '';
let roleKey = '';
/** 144차 2-2a: 서버가 몹을 알릴 때의 이름 (사람 아이디와 겹치지 않게 '~'로 시작) · 이 방이 서버 몹 방인가 */
/** 331차: 서버가 괴물을 굴리는 지옥 층의 끝 — 층을 열 때 함께 올린다 (hell.ts OPEN_FLOORS · 층 시험 r331 이 견준다) */
export const SRV_FLOORS = 16;
export const SRV = '~srv';
let srvSim = false;
/** 144차: 서버가 보낸 것인가 (서버 몹 방에서만 믿는다 — 다른 방에서 '~srv'를 사칭할 수 없다: 서버가 보낸 이 이름을 고쳐 쓴다) */
const fromSrv = (h: unknown) => srvSim && h === SRV;
/** 144차 2-2a 시험: ?srvsim=1 이면 이 기기는 모든 지옥 들판에서 서버가 괴물을 굴리는 방(…~sim)에 들어간다 (?srvsim=0 이면 다시 관리자 설정대로) — 기억해 둔다 */
const SRVSIM_KEY = 'heavensmanual.srvsim';
const srvSimDevice = (() => {
  try {
    const q = new URLSearchParams(location.search).get('srvsim');
    if (q === '1') localStorage.setItem(SRVSIM_KEY, '1'); else if (q === '0') localStorage.removeItem(SRVSIM_KEY);
    return localStorage.getItem(SRVSIM_KEY) === '1';
  } catch { return false; }
})();
/**
 * 144차 4-5: 관리자 스위치 「지옥 괴물 — 서버가 움직임: 끔 / 층 고르기 / 모두」 (net 설정의 srvmobs)
 *   켜진 층은 서버가 괴물을 굴리는 방(hell-N~sim)으로 들어간다. 옛 판 게임은 원래 방(hell-N)에 남아 서로 섞이지 않는다.
 *   마지막으로 읽은 값을 기기에 적어 둔다 — 설정을 읽기 전 첫 구역에서 남과 다른 방에 들어가 서로 안 보이는 일이 없게 (135차와 같다)
 */
/** 170차: 거리의 적을 서버가 맡는 도시 — true = 모든 도시 (166차 옛 꼴) · 배열 = 고른 도시만 */
export const STREET_CITIES = ['bkk', 'seoul', 'hk', 'paris', 'nyc', 'dubai', 'baba'] as const; // 311차 바바오요 · // 195차 뉴욕 (유니언스퀘어 · 매디슨스퀘어) · 230차 두바이 (관리자가 골라야 켜진다)
/** 195차: 예전 설정의 street: true(모든 도시)는 그때 있던 네 도시만 — 뉴욕은 관리자가 따로 골라야 켜진다 (배포하자마자 저절로 켜지지 않게) */
const STREET_LEGACY: readonly StreetCity[] = ['bkk', 'seoul', 'hk', 'paris'];
export type StreetCity = (typeof STREET_CITIES)[number];
export type SrvMobsCfg = { mode: 'off' | 'floors' | 'all'; floors: number[]; /** 166차 4-5a: 현실 거리의 적도 서버가 · 170차: 도시별 */ street?: true | StreetCity[] };
const SRVMOBS_KEY = 'heavensmanual.srvmobs';
export function parseSrvMobs(v: unknown): SrvMobsCfg {
  const o = (v && typeof v === 'object' ? v : {}) as { mode?: unknown; floors?: unknown };
  const mode = o.mode === 'all' || o.mode === 'floors' ? o.mode : 'off';
  const floors = Array.isArray(o.floors) ? [...new Set(o.floors.map(Number).filter((f) => Number.isInteger(f) && f >= 1 && f <= SRV_FLOORS))].sort((a, b) => a - b) : [];
  const st = (o as { street?: unknown }).street;
  const cities = Array.isArray(st) ? STREET_CITIES.filter((c) => st.includes(c)) : [];
  const street: true | StreetCity[] | undefined = st === true ? true : cities.length ? cities : undefined; // 195차: 다 골라도 목록 그대로 (true는 예전 네 도시)
  return { mode, floors, ...(street ? { street } : {}) };
}
let srvMobsCfg: SrvMobsCfg = (() => { try { return parseSrvMobs(JSON.parse(localStorage.getItem(SRVMOBS_KEY) ?? 'null')); } catch { return parseSrvMobs(null); } })();
/** 이 지옥 층은 서버가 괴물을 움직이는가 (전용 서버 길일 때만 · 221차: 1~15층 — 14 · 15층도 서버가 돌린다 (147 · 206차에 서버는 이미 알았다)) */
export function srvSimFor(floor: number) {
  if (netMode !== 'coly' || !(floor >= 1 && floor <= SRV_FLOORS)) return false;
  if (srvSimDevice) return true;
  return srvMobsCfg.mode === 'all' || (srvMobsCfg.mode === 'floors' && srvMobsCfg.floors.includes(floor));
}
/**
 * 166차 4-5a 시험: ?srvstreet=1 이면 이 기기는 현실 거리에서 서버가 거리의 적을 굴리는 방(…~sim)에 들어간다 (?srvstreet=0 이면 다시 관리자 설정대로) — 기억해 둔다
 */
const SRVSTREET_KEY = 'heavensmanual.srvstreet';
const srvStreetDevice = (() => {
  try {
    const q = new URLSearchParams(location.search).get('srvstreet');
    if (q === '1') localStorage.setItem(SRVSTREET_KEY, '1'); else if (q === '0') localStorage.removeItem(SRVSTREET_KEY);
    return localStorage.getItem(SRVSTREET_KEY) === '1';
  } catch { return false; }
})();
/** 166차 4-5a: 이 현실 구역은 서버가 거리의 적을 움직이는가 (전용 서버 길일 때만 · 관리자 스위치 「거리의 적 — 서버가 움직임」) */
export function srvStreetFor(zoneId: string) {
  const m = /^(bkk|seoul|hk|paris|nyc|dubai|baba)-[a-z0-9-]+$/.exec(zoneId);
  if (netMode !== 'coly' || !m) return false;
  const st = srvMobsCfg.street, c = m[1] as StreetCity;
  return srvStreetDevice || (st === true ? STREET_LEGACY.includes(c) : Array.isArray(st) && st.includes(c)); // 170차: 도시별로 켠다 (파리부터 시험)
}
/** 구역 → 실시간 방 이름 (지옥 들판이고 서버 몹 층이면 …~sim · 166차: 현실 거리이고 서버가 거리의 적을 굴리면 …~sim) */
export function hellKey(zoneId: string) { const m = /^hell-(\d+)$/.exec(zoneId); if (m) return srvSimFor(Number(m[1])) ? `${zoneId}~sim` : zoneId; return srvStreetFor(zoneId) ? `${zoneId}~sim` : zoneId; }
/** 145차 13층 찬송의 대회당 안쪽 — 임자(나 · 파티)마다 하나인 방 (서버 몹 층이면 서버가 인시토르를 굴린다) */
/**
 * 146차 길드 입장 대기실 (13층 찬송의 대회당 문 앞). want = 이끄는 사람이 정한 인원수 (기다리기만 하면 0).
 * st: 지금 몇이 기다리는지 · 정한 수 · 이름들 · 내가 이끄는지 / go: 다 모였다 — 그 길드의 안쪽으로. 전용 서버(coly)에서만 (아니면 null)
 */
export type NaveQState = { want: number; n: number; names: string[]; lead: string; me: number };
export async function naveQueue(g: string, name: string, want: number, on: { st: (s: NaveQState) => void; go: () => void; lost: () => void }): Promise<{ leave: () => void; want: (n: number) => void } | null> {
  if (netMode !== 'coly' || LOOP) return null;
  try {
    const { Client } = await import('@colyseus/sdk');
    const client = new Client(colyUrl);
    const acc = account();
    if (acc?.token) client.auth.token = acc.token;
    const r: any = await client.joinOrCreate('naveq', { g, id: myId(), name, want });
    let done = false;
    r.onMessage('st', (m: NaveQState) => on.st(m));
    r.onMessage('go', () => { if (done) return; done = true; on.go(); void r.leave(); });
    r.onLeave(() => { if (!done) { done = true; on.lost(); } });
    return { leave: () => { if (!done) { done = true; void r.leave(); } }, want: (n: number) => r.send('want', { n }) };
  } catch { return null; }
}
export function naveKey(owner: string) { return `hell-13nave~${srvSimFor(13) ? 'sim~' : ''}${owner.replace(/[^a-zA-Z0-9_.\-]/g, '').slice(0, 56)}`; }
function computeHost() {
  const id = myId();
  // 134차: 창을 내려 둔 기기는 방장이 될 수 없다 (얼어 있는 동안 몹이 멈췄다가 2.5초 뒤 모두 사라지고, 돌아오면 다시 나타나며 '순간이동'하던 것).
  //   모두 내려 두었으면 예전대로 가장 먼저 온 사람
  const cands: [string, number][] = [];
  if (!meAway) cands.push([id, joinedAt]);
  for (const [pid, s] of peerSince) if (!peerAway.get(pid)) cands.push([pid, s]);
  if (!cands.length) { cands.push([id, joinedAt]); for (const [pid, s] of peerSince) cands.push([pid, s]); }
  let [best, bs] = cands[0];
  for (const [pid, s] of cands) if (s < bs || (s === bs && pid < best)) { best = pid; bs = s; }
  curHost = best;
  const k = `${best}|${peerSince.size}`;
  if (k !== roleKey) { roleKey = k; mob?.role(best === id, best, peerSince.size); }
}
export function hostId() { return curHost; }
/** 134차: 내 창을 내렸다(true) · 돌아왔다(false) — 돌아올 때는 renewSince()를 먼저 */
/** 250차: 창을 내린 채(연결은 살아 있는) 지옥 전투 필드의 몸을 서버 자동 사냥에 맡긴다 · 돌아오면 거둔다 */
/** 323차: 창을 내린 채 서버가 다시 켜져(배포) 새로 이어졌으면 '맡아 달라'를 다시 — 예전엔 한 번만 말해, 다시 이어진 뒤엔 얼어 있는 기기의 몸이 받아치지 못하고 맞기만 했다 */
let hideOn = false;
export function huntHide(on: boolean) { hideOn = on; const co = channel as unknown as { __coly?: boolean; hh?: (v: boolean) => void } | null; if (co?.__coly) co.hh?.(on); }
export function setAway(v: boolean) { if (meAway === v) return; meAway = v; if (channel) computeHost(); }
/** 134차: 창을 내려 둔 뒤 돌아왔다 — 들어온 때를 지금으로 (그 사이 다른 기기가 맡은 방장 자리를 되찾지 않는다). 곧바로 presence에 싣는다 */
export function renewSince() {
  if (!channel) return;
  const co = channel as unknown as { __coly?: boolean; renew?: () => void };
  if (co.__coly) { co.renew?.(); return; } // 135차: 전용 서버 — since는 서버가 정한다
  joinedAt = Date.now(); lastTrack = 0; computeHost();
}
export function isHost() { return !!curHost && curHost === myId(); }
function bsend(event: string, payload: unknown) { channel?.send({ type: 'broadcast', event, payload }); }
export function sendMobSnap(l: unknown[], t?: number) { bsend('ms', { h: myId(), l, ...(typeof t === 'number' ? { t } : {}) }); }
export function sendMobDesc(l: unknown[]) { bsend('md', { h: myId(), l }); }
export function sendMobReq(ids: number[], to = curHost) { bsend('mq', { from: myId(), to, ids: ids.slice(0, 80) }); }
/** 4-4: ally = 곁에서 싸우는 것(마리오네트 · 짐승 · 노을)의 한 대 — 서버가 층의 상한으로 본다 (내 한 대는 계정 저장본의 장비로) */
export function sendMobHit(id: number, dmg: number, crit: boolean, kind: string, to = curHost, ally: boolean | 2 = false, cb?: string, fx?: string) { bsend('mh', { from: myId(), to, id, dmg, crit, kind, ...(ally ? { a: ally === 2 ? 2 : 1 } : {}), ...(cb ? { cb } : {}), ...(fx ? { fx } : {}) }); } // 220차 cb: 밀수품의 한 대 (g 총 · b 폭약 · f 섬광) // 173차: 2 = 깃털 용병 (서버가 내 한 대의 7할까지 받는다)
export function sendMobStrike(to: string, id: number, dmg: number, crit: boolean, kind: string) { bsend('mx', { h: myId(), to, id, dmg, crit, kind }); }
export function sendMobKill(id: number, by: string) { bsend('mk', { h: myId(), id, by }); }
export function sendMobEvent(ev: Record<string, unknown>) { bsend('mv', { ...ev, h: myId() }); }
/** 143차 2-1 방장 → 서버(건네지 않음): 온 판 괴물 장부. 2-1단계 서버(me.v ≥ 2)에만 — 옛 서버 · Supabase 길에서는 보내지 않는다 */
export function sendMobLedger(m: { r?: unknown[]; d?: unknown[]; full?: 1 }) { if (netMode === 'coly' && colyVer >= 2) (channel as unknown as { ml?: (x: unknown) => void } | null)?.ml?.(m); }
/** 69차 손님 → 방장: 이 나눔 더미를 줍겠다 */
/** 312차: 내가 떨군 돈 · 물건을 방에 맡긴다 (서버 길에서만 — 다른 길이면 예전처럼 내 화면에만) */
export function sendDropPut(p: Record<string, unknown>): boolean { if (netMode !== 'coly' || !channel) return false; bsend('pd', { ...p, from: myId(), to: SRV }); return true; }
export function sendLootTake(id: number, to = curHost) { bsend('lq', { from: myId(), to, id }); }
/** 144차 2-2b: 서버 몹에게 하는 일 (구르마 먹이기 · 법관 도발 …) — 서버 몹 방에서만 */
export function sendSrv(e: string, p: Record<string, unknown>) { if (srvSim) bsend(e, { ...p, from: myId(), to: SRV }); }
/** 134차 손님 → 방장: 마을 둘레에서 싸움을 걸었다 · 마을 사람을 쳤다 · 정벌로 쫓긴다 */
export function sendGuardAlarm(p: { hit?: number; sight?: number; crime?: 1; force?: 1 }) { bsend('ga', { ...p, from: myId(), to: srvSim ? SRV : curHost }); } // 2-2b(5): 서버 몹 방에서는 서버의 경비병에게
// ───────── 69차: 파티(세 명까지) · 거래 — 같은 구역 사람끼리 (같은 실시간 방) ─────────
export interface SocialHooks {
  party(p: Record<string, unknown>): void;
  trade(p: Record<string, unknown>): void;
  lootReq(from: string, id: number): void;
}
let social: SocialHooks | null = null;
/** 213차: 망이 끊긴 동안(휴대폰을 내려 앱이 얼었다) 공격 필드에 남은 몸이 맞은 것 · 털린 것 — 다시 이어지면 서버가 한꺼번에 ('aq') */
export interface AwayHitIn { /** 324차 앞의 한 대부터 저절로 찬 체력 */ g?: number; id: number; dmg: number; kind: string; t: number; /** 249차 서버가 회피 · 막기 · 치명타를 굴렸다 · 치명타였다 */ r?: 1; c?: 1; /** 251차 친 이: 사람 이름 · 악마 종류 */ by?: string; bk?: string }
export interface AwayPickIn { id: number; n: number; g?: 1 | 2 | 3; t: number }
/** 213차 후속: 끊긴 동안 받은 몫 (처치 몫 lx · 습격 기여 lr — 서버가 보낸 'mv' 그대로) */
export interface AwayRewardIn { ev: Record<string, unknown>; t: number }
export type AwayQ = { /** 325차 서버의 내부 기록 */ bb?: unknown[]; /** 307차 서버가 세던 남은 체력의 몫 · 쓰러진 때 */ hp?: number; dnAt?: number; /** 304차 장부 번호 (셈한 뒤 답한다) */ n?: string; l: AwayHitIn[]; pk: AwayPickIn[]; rw: AwayRewardIn[]; /** 242차: 자동 사냥 몸이 마지막으로 선 자리 */ xy?: [number, number]; /** 253차: 서버가 맡은 권속이 마지막으로 선 자리 */ fxy?: [number, number]; /** 249차: 끊긴 몸이 쓰러졌다 (남의 화면에도) — 돌아온 기기가 그 자리에서 쓰러진다 */ dn?: 1; /** 251차 쓰러뜨린 것 */ dnBy?: { k: 'pk' | 'mob' | 'hz'; n?: string } };
let awayQ: ((q: AwayQ) => void) | null = null;
export function onAwayQueue(f: (q: AwayQ) => void) { awayQ = f; }
/** 349차: 서버가 맡은(맡았던) 몸의 졸음 시계 — 가만히 있은 초 · 졸음이 남은 초 · 지금 싸우는 중인가 */
let nodHook: ((zi: number, zs: number, hold: boolean) => void) | null = null;
export function onNod(f: (zi: number, zs: number, hold: boolean) => void) { nodHook = f; }
/** 304차: 장부(번호 n)를 셈하고 저장했다 — 서버가 이제 놓아도 된다 (답하기 전에 앱이 다시 열리면 서버가 같은 번호로 다시 건넨다) */
export function awayAck(n: string) { const co = channel as unknown as { __coly?: boolean; aqk?: (n: string) => void } | null; if (co?.__coly) co.aqk?.(n); }
/** 304차: 다른 기기 · 창이 내 자리를 넘겨받았다(4044) — 정말 자리를 내주었는지 물어보는 갈고리 */
const REPLACED = 4044;
/** 308차: 같은 기기에서 다른 계정이 들어왔다 (한 기기에 한 접속 · 관리자 제외) */
const SAME_DEVICE = 4045;
let sameDeviceHook: (() => void) | null = null;
export function onSameDevice(f: () => void) { sameDeviceHook = f; }
let replacedHook: (() => Promise<'ok' | 'taken' | 'fail' | 'none'>) | null = null;
export function onReplaced(f: () => Promise<'ok' | 'taken' | 'fail' | 'none'>) { replacedHook = f; }
export function setSocial(h: SocialHooks) { social = h; }
export function sendParty(p: Record<string, unknown>) { bsend('pt', { ...p, from: myId() }); }
export function sendTrade(p: Record<string, unknown>) { bsend('tr', { ...p, from: myId() }); }
// ───────── 91차 채팅: 같은 구역(같은 실시간 방) 사람끼리 · 말풍선 + 아래 작은 줄 ─────────
let chatHook: ((from: string, text: string) => void) | null = null;
export function setChatHook(f: (from: string, text: string) => void) { chatHook = f; }
export function sendChat(text: string) { bsend('ch', { from: myId(), t: text.slice(0, 120) }); }
// 226차: 마을 밖 판매 권속을 쓰러뜨렸다 — 같은 구역 사람들에게 (누가 쳤는지는 서버가 고쳐 쓴다)
export interface StallKill { from: string; id: number; by: string; owner: string; m: string }
let stallKillHook: ((k: StallKill) => void) | null = null;
export function setStallKillHook(f: (k: StallKill) => void) { stallKillHook = f; }
// 227차: 판매 권속이 맞서 싸우는 모습 — 치는 사람 기기가 굴리고 같은 구역 사람들에게 알린다 (보이는 것만 · 체력은 서버가 센다)
export interface StallMercNet { id: number; x: number; y: number; d: string; aw: 0 | 1; sw: number; hx: number; hp: number; tg: string }
let stallMercHook: ((from: string, p: StallMercNet) => void) | null = null;
export function setStallMercHook(f: (from: string, p: StallMercNet) => void) { stallMercHook = f; }
export function sendStallMerc(p: StallMercNet) { bsend('sm', { from: myId(), ...p }); }
export function sendStallKill(k: Omit<StallKill, 'from'>) { bsend('sk', { from: myId(), id: k.id, by: k.by.slice(0, 24), owner: k.owner.slice(0, 24), m: k.m.slice(0, 24) }); }
// ───────── 225차 방을 넘는 말: 귓속말 · 결속 (Colyseus 서버가 받을 사람에게만) ─────────
export interface DmHooks { whisper(from: string, text: string, nick: string): void; whisperAck(ok: boolean, to: string, text: string, why: string): void; bond(from: string, p: Record<string, unknown>): void; /** 280차 살펴보기 묻기 · 답 */ peer?(from: string, p: Record<string, unknown>): void; }
let dmHooks: DmHooks | null = null;
export function setDmHooks(h: DmHooks) { dmHooks = h; }
/** 보냈으면 true (전령 방 · 서버 구역 방에 이어져 있을 때만 — 옛 길 · 끊김이면 false) */
export function sendDm(to: string | string[], e: 'wh' | 'bd' | 'pi', p: Record<string, unknown>): boolean { // 280차 'pi': 살펴보기 (묻기 · 답 — 서버가 받을 사람에게만 건넨다)
  const list = Array.isArray(to) ? to : [to];
  if (post) { try { post.send('dm', { to: list, e, p }); return true; } catch { /* 끊김 — 구역 방으로 */ } }
  const c = channel as unknown as { dm?: (to: string[], e: string, p: unknown) => boolean } | null;
  return !!c?.dm?.(list, e, p);
}
/** 받은 방을 넘는 말 (전령 방 · 구역 방 어느 쪽이든) */
function dmFire(e: string, payload: any) {
  if (!payload || typeof payload !== 'object') return;
  const me = myId().toLowerCase();
  if (e === 'whr') { dmHooks?.whisperAck(!!payload.ok, String(payload.to ?? ''), String(payload.t ?? ''), String(payload.why ?? '')); return; }
  const from = String(payload.from ?? '');
  if (!from || from.toLowerCase() === me) return;
  if (e === 'wh' && typeof payload.t === 'string') dmHooks?.whisper(from, payload.t.slice(0, 120), String(payload.n ?? '').slice(0, 24));
  else if (e === 'bd') dmHooks?.bond(from, payload as Record<string, unknown>);
  else if (e === 'pi') dmHooks?.peer?.(from, payload as Record<string, unknown>); // 280차 살펴보기
}
// 225차 전령 방: 로그인한 동안 늘 하나 이어 둔다 — 구역을 옮기거나 건물 안에 혼자 있어도(구역 방이 없다) 귓속말 · 결속의 말이 닿게
let post: any = null, postUser = '', postBusy = false, postTries = 0, postRetryT = 0;
function postDrop() { const r = post; post = null; postUser = ''; try { void r?.leave(); } catch { /* 무시 */ } }
function postRetry() { if (postRetryT) return; postRetryT = window.setTimeout(() => { postRetryT = 0; postEnsure(); }, Math.min(60_000, 3000 * 2 ** Math.min(5, postTries))); }
/** 이어져 있지 않으면 잇는다 (로그인 · 로그아웃 · 계정 바뀜도 맞춘다) */
export function postEnsure() {
  const acc = account(), u = acc?.username ?? '';
  if (netMode !== 'coly' || LOOP || !u || !acc?.token) { if (post) postDrop(); return; }
  if (post && postUser === u) return;
  if (post) postDrop();
  if (postBusy) return;
  postBusy = true;
  void (async () => {
    try {
      const { Client } = await import('@colyseus/sdk');
      const client = new Client(colyUrl);
      client.auth.token = acc.token;
      const r: any = await client.joinOrCreate('post', { id: u });
      if ((account()?.username ?? '') !== u || post) { void r.leave(); return; }
      post = r; postUser = u; postTries = 0;
      r.onMessage('b', (m: { e?: unknown; p?: unknown }) => { if (m && typeof m.e === 'string') dmFire(m.e, m.p); });
      r.onMessage('*', () => undefined);
      r.onLeave(() => { if (post !== r) return; post = null; postUser = ''; postTries++; postRetry(); });
    } catch { postTries++; postRetry(); } finally { postBusy = false; }
  })();
}
export function postOn(): boolean { return !!post; }
if (typeof window !== 'undefined') window.setInterval(() => postEnsure(), 30_000);
// ───────── 122차 소매치기 (사람끼리): 훔친 쪽은 '손을 댔다'만 알리고, 털린 쪽 기기가 제 주머니에서 약 1%를 떼어 되알린다 ─────────
export interface PickHooks { picked(from: string, ok: boolean): void; paid(from: string, n: number, hell: boolean): void }
let pickHook: PickHooks | null = null;
export function setPickHooks(h: PickHooks) { pickHook = h; }
export function sendPick(to: string, ok: boolean) { bsend('pp', { from: myId(), to, ok: ok ? 1 : 0 }); }
export function sendPickPaid(to: string, n: number, hell: boolean) { bsend('pq', { from: myId(), to, n, h: hell ? 1 : 0 }); }
// ───────── 173차 부활의 기적 (사람끼리): ask 쓰겠다 → yes/no → (쓴 사람 장부에서 뗀 뒤) go 살아나라 · fail ─────────
export type ReviveKind = 'ask' | 'yes' | 'no' | 'go' | 'fail';
/** 184차: 기적을 쓴 사람의 자리 (go 에 실어 보낸다 — 받은 쪽은 그 곁에서 일어선다) */
export type ReviveAt = { z: string; x: number; y: number };
/** 200차 임대 상가: 주인이 손님을 내보낸다 (받는 쪽 기기가 보낸 이가 그 상가 주인인지 다시 본다) */
let kickHook: ((from: string, shop: string) => void) | null = null;
export function setKickHook(f: (from: string, shop: string) => void) { kickHook = f; }
export function sendKick(to: string, shop: string) { bsend('kk', { from: myId(), to, s: shop.slice(0, 48) }); }
/** 200차 임대 상가 · CENTRAUM 장부 (tools/sql/r200_rentals.sql) — 함수가 없으면 'off' (DB 적용 전) */
export async function rentRpc(fn: string, args: Record<string, unknown> = {}, tok = true): Promise<Record<string, unknown>> {
  const a = account();
  if (tok && !a) return { ok: false, error: 'login' };
  try {
    const { data, error } = await sb.rpc(fn, { ...(tok ? { p_token: a!.token } : { p_token: a?.token ?? null }), ...args });
    if (error) return { ok: false, error: noFn(error) ? 'off' : 'net' };
    return data && typeof data === 'object' ? (data as Record<string, unknown>) : { ok: false, error: 'net' };
  } catch { return { ok: false, error: 'net' }; }
}
let reviveHook: ((from: string, k: ReviveKind, id: string, name: string, at?: ReviveAt) => void) | null = null;
export function setReviveHook(f: (from: string, k: ReviveKind, id: string, name: string, at?: ReviveAt) => void) { reviveHook = f; }
export function sendRevive(to: string, k: ReviveKind, id: string, name?: string, at?: ReviveAt) { bsend('rv', { from: myId(), to, k, id, ...(name ? { n: name.slice(0, 24) } : {}), ...(at ? { a: [at.z.slice(0, 40), Math.round(at.x * 100) / 100, Math.round(at.y * 100) / 100] } : {}) }); }
function rvAt(a: unknown): ReviveAt | undefined {
  if (!Array.isArray(a) || a.length !== 3 || typeof a[0] !== 'string' || !Number.isFinite(a[1]) || !Number.isFinite(a[2])) return undefined;
  return { z: a[0].slice(0, 40), x: Number(a[1]), y: Number(a[2]) };
}

/** 시험용 (?loopnet): 같은 브라우저의 탭끼리 BroadcastChannel로 서로 보이고 싸운다 (서버 없이 PvP 확인) */
function loopChannel(name: string, key: string) {
  const bc = new BroadcastChannel(`hm-${name}`);
  const state: Record<string, unknown[]> = {};
  const subs: { type: string; ev: string; cb: (x: any) => void }[] = [];
  const fire = (type: string, ev: string, arg: unknown) => subs.filter((x) => x.type === type && x.ev === ev).forEach((x) => x.cb(arg));
  bc.onmessage = (e) => {
    const m = e.data;
    if (m.k === 'track') { const fresh = !state[m.key]; state[m.key] = [m.meta]; fire('presence', 'sync', {}); if (fresh) bc.postMessage({ k: 'track', key, meta: mine }); }
    else if (m.k === 'leave') { delete state[m.key]; fire('presence', 'leave', { key: m.key }); }
    else if (m.k === 'b') fire('broadcast', m.event, { payload: m.payload });
  };
  let mine: unknown = null;
  addEventListener('pagehide', () => bc.postMessage({ k: 'leave', key }));
  const ch = {
    presenceState: () => state,
    on(type: string, f: { event: string }, cb: (x: any) => void) { subs.push({ type, ev: f.event, cb }); return ch; },
    subscribe(cb: (s: string) => void) { setTimeout(() => cb('SUBSCRIBED'), 0); return ch; },
    track(m: unknown) { mine = m; bc.postMessage({ k: 'track', key, meta: m }); setTimeout(() => fire('presence', 'sync', {}), 0); }, // 133차: Supabase처럼 내 track에도 sync가 온다 (그때 남의 '묵은' 자리가 다시 들어오던 것을 여기서도 보이게)
    send(m: { event: string; payload: unknown }) { bc.postMessage({ k: 'b', event: m.event, payload: m.payload }); },
    close() { bc.postMessage({ k: 'leave', key }); bc.close(); },
  };
  return ch;
}

// ───────── 129차 후속: 실시간 길 — 'sb'(Supabase Realtime, 지금) · 'coly'(Colyseus 전용 서버) ─────────
//   전용 서버는 1단계(중계): 구역마다 방 · 정원 12 · 차면 다음 채널을 서버가 연다. 메시지 이름은 Supabase 쪽과 같다.
//   이 기기만 시험하려면 주소에 ?net=coly (끄기 ?net=sb) — 기억해 둔다. 모두에게 켜는 것은 관리자 설정(net).
const COLY_URL = 'https://sg-sgp-8429cb8e.colyseus.cloud';
const NET_KEY = 'heavensmanual.net';
const netDevice = (() => {
  try {
    const q = new URLSearchParams(location.search).get('net');
    if (q === 'coly' || q === 'sb') localStorage.setItem(NET_KEY, q);
    const v = localStorage.getItem(NET_KEY);
    return v === 'coly' || v === 'sb' ? v : null;
  } catch { return null; }
})();
// 135차: 관리자 설정(net)을 마지막으로 읽은 값을 기기에 적어 두고 처음부터 그것으로 — 설정을 읽기 전에 첫 구역에 들어가거나 읽기에 실패해도
//   다른 사람과 다른 길(Supabase ↔ 전용 서버)로 들어가 서로 안 보이는 일이 없게
const NET_CFG_KEY = 'heavensmanual.netcfg';
let netMode: 'sb' | 'coly' = netDevice ?? (() => { try { return localStorage.getItem(NET_CFG_KEY) === 'coly' ? 'coly' : 'sb'; } catch { return 'sb'; } })();
let colyUrl = (() => { try { const u = new URLSearchParams(location.search).get('colyurl'); return import.meta.env.DEV && u && /^https?:\/\/[a-z0-9.:-]+$/i.test(u) ? u : COLY_URL; } catch { return COLY_URL; } })(); // 개발 중에만 ?colyurl= 로 내 컴퓨터 서버
export const colyUrlNow = () => colyUrl;
/** 관리자 설정(net: { mode, url })을 읽은 뒤 — 이 기기에서 정해 둔 것이 있으면 그것이 먼저. 다음 구역부터 적용 */
export function setNetCfg(c: { mode?: unknown; url?: unknown; srvmobs?: unknown } | null) {
  if (c && typeof c.url === 'string' && /^https:\/\/[a-z0-9.-]+$/i.test(c.url) && colyUrl === COLY_URL) colyUrl = c.url; // 143차: 개발 중 ?colyurl= 로 고른 내 컴퓨터 서버는 설정이 덮지 않는다
  if (!c) return; // 읽기에 실패했으면 지금 길 그대로
  const wasSim = simNow();
  srvMobsCfg = parseSrvMobs(c.srvmobs); // 144차 4-5 (이 기기에서 ?net= 으로 길을 정해 두었어도 따른다)
  try { localStorage.setItem(SRVMOBS_KEY, JSON.stringify(srvMobsCfg)); } catch { /* 무시 */ }
  const prev = netMode;
  if (!netDevice) {
    netMode = c.mode === 'coly' ? 'coly' : 'sb';
    try { localStorage.setItem(NET_CFG_KEY, netMode); } catch { /* 무시 */ }
  }
  if ((prev !== netMode || wasSim !== simNow()) && channel) netModeHook?.(); // 135차: 하는 중에 바뀌었다 — 지금 구역을 새 길로 다시 들어간다 (다음 구역까지 기다리면 서로 안 보인다) · 144차: 이 층의 서버 몹 스위치도
}
/** 144차: 지금 들어 있는 방이 서버 몹 방이어야 하는가 (지옥 들판이 아니면 null) */
function simNow(): boolean | null { const m = /^hell-(\d+)(?:~sim|nave~.+)?$/.exec(joinedZone); if (m) return srvSimFor(Number(m[1])); const r = /^((?:bkk|seoul|hk|paris|nyc|dubai|baba)-[a-z0-9-]+)(?:~sim)?$/.exec(joinedZone); return r ? srvStreetFor(r[1]) : null; } // 145차 대회당 안쪽 방도 · 166차 현실 거리
/** 지금 들어 있는 구역 방 이름 (joinZone 에 넘긴 그대로) */
let joinedZone = '';
let netModeHook: (() => void) | null = null;
export function onNetMode(f: (() => void) | null) { netModeHook = f; }
export function netModeNow() { return netMode; }
let colyPick: { want?: number; party?: string[]; need?: number; seat?: unknown } = {}; // 146차 need: 파티 입장 — 파티가 다 들어갈 자리가 남은 채널
/** 개발용: 전용 서버에서 받은 것 세기 */
export const colyStat: Record<string, number> = {};
let colyCh = 0, colyKey = '';
/** 196차: 전용 서버와 끊긴 때 (0 = 이어져 있다) — 배포로 서버가 다시 시작하는 사이 서버 몹을 지우지 않고 멈춰 둔다 (60초까지) */
let colyLost = 0;
export function colyDown(): boolean { return netMode === 'coly' && colyLost > 0 && Date.now() - colyLost < 60_000; }
/** 143차: 실시간 서버 판 (me.v) — 2 = 2-1단계(괴물 장부 · 서버 심판) */
let colyVer = 1;
let colyCounts = new Map<number, number>();
let colyTimer = 0;
let chanHook: ((c: number) => void) | null = null;
/** 352차: 꽉 찬 채널을 기다린다 (0 = 안 기다린다) · 서버의 알림 (open 새로 열렸다 · call 자리가 났다 · gone 줄이 사라졌다) */
let colyWait = 0;
let chanEvHook: ((e: 'open' | 'call' | 'gone', ch: number, seat?: unknown) => void) | null = null;
export function onChannelEv(f: typeof chanEvHook) { chanEvHook = f; }
export function waitChannel(ch: number): boolean { const co = channel as unknown as { __coly?: boolean; cw?: (c: number) => boolean } | null; if (!co?.__coly || !co.cw?.(ch)) return false; colyWait = ch; return true; }
export function waitingChannel() { return netMode === 'coly' && !LOOP ? colyWait : 0; }
/** 이 구역이 채널로 나뉘는 곳인가 (혼자 가는 곳 · 대회당 공대는 아니다) */
export function channelSplits() { return !!colyKey && !colyKey.includes('~solo~') && !colyKey.startsWith('hell-13nave~'); }
export function channelSeat(seat: unknown, ch: number) { colySeat = { seat, ch }; }
let colySeat: { seat: unknown; ch: number } | null = null;
/** 채널에 들어갔다 (번호가 정해졌다) — 상단 표시 · 'n채널로 옮겼습니다' */
export function onChannel(f: ((c: number) => void) | null) { chanHook = f; }
type ColyRoomInfo = { roomId: string; ch: number; n: number; cap: number; ids?: string[] };
async function colyChannels(key: string): Promise<ColyRoomInfo[]> {
  try { const r = await fetch(`${colyUrl}/channels?key=${encodeURIComponent(key)}`, { signal: AbortSignal.timeout(5000) }); return r.ok ? ((await r.json()) as ColyRoomInfo[]) : []; } catch { return []; }
}
let colyRefreshT = 0;
/** 누가 들고 날 때 채널 인원을 조금 뒤 다시 센다 (한꺼번에 몰려도 한 번만) */
function colyRefreshSoon(key: string) { if (colyRefreshT) return; colyRefreshT = window.setTimeout(() => { colyRefreshT = 0; void colyRefresh(key); }, 2500); }
async function colyRefresh(key: string) {
  const list = await colyChannels(key);
  if (key !== colyKey) return;
  colyCounts = new Map(list.map((x) => [x.ch, x.n]));
  lobbyHook?.();
}
/** 352차: 채널 고르기를 열 때 지금 수를 다시 센다 */
export async function channelRefresh() { if (netMode === 'coly' && !LOOP && colyKey) await colyRefresh(colyKey); }
/** Colyseus 방을 Supabase 방과 같은 꼴로 감싼다 (joinZone 은 그대로 쓴다) */
function colyChannel(key: string, id: string) {
  const state: Record<string, unknown[]> = {};
  const subs: { type: string; ev: string; cb: (x: any) => void }[] = [];
  const fire = (type: string, ev: string, arg: unknown) => subs.filter((x) => x.type === type && x.ev === ev).forEach((x) => x.cb(arg));
  let room: any = null, closed = false, mine: { info?: unknown; pos?: unknown } | null = null, tries = 0;
  const connect = async (cb: (s: string) => void) => {
    try {
      const { Client } = await import('@colyseus/sdk');
      if (closed) return;
      const client = new Client(colyUrl);
      const acc = account();
      if (acc?.token) client.auth.token = acc.token;
      const pick = colyPick; colyPick = {};
      const opts = { key, id, ...(import.meta.env.DEV && !location.search.includes('oneseat') ? {} : { dv: deviceId(), ...(seatFree() ? { xm: 1 } : {}) }) }; // 308차 한 기기에 한 접속
      let r: any = null;
      if (pick.seat) try { r = await client.consumeSeatReservation(pick.seat as never); } catch { r = null; } // 352차: 줄을 서서 받은 자리
      const list = !r && (pick.want || pick.party?.length || pick.need) ? await colyChannels(key) : [];
      if (!r && pick.want) { // 352차: 새 채널은 서버만 연다 — 그 사이 닫혔거나 찼으면 여느 때처럼 앞 채널로
        const hit = list.find((x) => x.ch === pick.want);
        try { r = hit && hit.n < hit.cap ? await client.joinById(hit.roomId, opts) : null; } catch { r = null; }
      }
      if (!r) for (const pid of pick.party ?? []) {
        const hit = list.find((x) => x.ids?.includes(pid) && x.n < x.cap);
        if (hit) { try { r = await client.joinById(hit.roomId, opts); break; } catch { r = null; } }
      }
      if (!r && pick.need) { // 146차 파티 입장: 파티원이 아직 아무도 없으면 — 파티가 다 들어갈 자리가 남은 앞 채널, 없으면 새 채널
        const hit = list.find((x) => x.n + (pick.need ?? 1) <= x.cap);
        try { r = hit ? await client.joinById(hit.roomId, opts) : await client.create('zone', { ...opts, need: pick.need }); } catch { r = null; }
      }
      if (!r) r = await client.joinOrCreate('zone', opts);
      if (closed) { void r.leave(); return; }
      room = r; tries = 0; colyLost = 0;
      const cnt = (t: string) => { if (import.meta.env.DEV) colyStat[t] = (colyStat[t] ?? 0) + 1; };
      r.onMessage('me', (m: { since: number; ch: number; v?: number }) => {
        cnt('me');
        colyVer = Number(m.v) || 1; // 143차: 2-1단계 서버면 2
        srvSim = !!(m as { sim?: number }).sim; mob?.srv?.(srvSim); // 144차 2-2a: 서버가 들판 괴물을 굴리는 방
        joinedAt = Number(m.since) || joinedAt; colyCh = Number(m.ch) || 1; colyKey = key;
        computeHost(); chanHook?.(colyCh); void colyRefresh(key);
      });
      r.onMessage('ps', (list2: { id: string; info: unknown; pos: unknown; since: number }[]) => {
        cnt('ps:' + (list2?.length ?? 0));
        const now = new Set((list2 ?? []).map((p) => p?.id).filter(Boolean));
        for (const k of Object.keys(state)) if (!now.has(k)) { delete state[k]; fire('presence', 'leave', { key: k }); } // 다시 받은 목록이 전부 (끊겼던 사이 나간 사람)
        for (const p of list2 ?? []) if (p?.id) state[p.id] = [{ info: p.info, pos: p.pos, since: p.since }];
        fire('presence', 'sync', {});
      });
      r.onMessage('pr', (p: { id: string; info?: unknown; pos: unknown; since: number }) => { cnt('pr'); if (!p?.id) return; if (!state[p.id]) colyRefreshSoon(key); state[p.id] = [{ info: p.info ?? (state[p.id]?.[0] as { info?: unknown } | undefined)?.info, pos: p.pos, since: p.since }]; fire('presence', 'sync', {}); }); // 253차: 서버는 생김새를 바뀌었을 때 · 3초마다만 싣는다 — 빠지면 지난 것
      r.onMessage('pl', (p: { id: string }) => { cnt('pl'); if (!p?.id) return; colyRefreshSoon(key); delete state[p.id]; fire('presence', 'leave', { key: p.id }); });
      r.onMessage('cn', (m: { ch?: unknown; l?: unknown }) => { cnt('cn'); if (Array.isArray(m?.l)) { colyCounts = new Map((m.l as [number, number][]).map((x) => [Number(x[0]), Number(x[1])])); lobbyHook?.(); } chanEvHook?.('open', Number(m?.ch) || 0); }); // 352차 다음 채널이 미리 열렸다
      r.onMessage('cv', (m: { ch?: unknown; seat?: unknown }) => { cnt('cv'); if (m?.seat) chanEvHook?.('call', Number(m.ch) || 0, m.seat); }); // 기다리던 채널에 자리가 났다
      r.onMessage('cz', (m: { ch?: unknown }) => { cnt('cz'); colyWait = 0; chanEvHook?.('gone', Number(m?.ch) || 0); });
      r.onMessage('host', () => { /* 방장은 들어온 때(since)로 같이 고른다 */ });
      r.onMessage('b', (m: { e: string; p: unknown }) => { cnt('b'); if (m && typeof m.e === 'string') cnt('b:' + m.e.slice(0, 8)); if (m && typeof m.e === 'string') fire('broadcast', m.e, { payload: m.p }); });
      r.onMessage('aq', (m: { n?: unknown; l?: unknown; pk?: unknown; rw?: unknown; xy?: unknown; fxy?: unknown; dn?: unknown; dnBy?: unknown; hp?: unknown; dnAt?: unknown }) => { cnt('aq'); if (m && typeof m === 'object') { const xy = Array.isArray(m.xy) && m.xy.length === 2 && m.xy.every((v) => Number.isFinite(Number(v))) ? [Number(m.xy[0]), Number(m.xy[1])] as [number, number] : undefined; const fxy = Array.isArray(m.fxy) && m.fxy.length === 2 && m.fxy.every((v) => Number.isFinite(Number(v))) ? [Number(m.fxy[0]), Number(m.fxy[1])] as [number, number] : undefined; /* 255차: 권속 자리를 빠뜨려(253차부터) 돌아온 기기의 권속이 서버가 맡던 자리로 옮겨지지 않았다 — 남의 화면에서 순간이동해 보인 까닭 */ awayQ?.({ ...(typeof m.n === 'string' ? { n: m.n.slice(0, 40) } : {}), l: Array.isArray(m.l) ? (m.l as AwayHitIn[]).slice(-4000) : [], pk: Array.isArray(m.pk) ? (m.pk as AwayPickIn[]).slice(-40) : [], rw: Array.isArray(m.rw) ? (m.rw as AwayRewardIn[]).slice(-1500) : [], ...(xy ? { xy } : {}), ...(fxy ? { fxy } : {}), ...(m.dn === 1 ? { dn: 1 as const } : {}), ...(Number(m.hp) > 0 && Number(m.hp) <= 1 ? { hp: Number(m.hp) } : {}), ...(Number(m.dnAt) > 0 ? { dnAt: Number(m.dnAt) } : {}), ...(Array.isArray((m as { bb?: unknown }).bb) ? { bb: ((m as { bb: unknown[] }).bb).slice(-3) } : {}), ...(m.dnBy && typeof m.dnBy === 'object' && ['pk', 'mob', 'hz'].includes(String((m.dnBy as { k?: unknown }).k)) ? { dnBy: { k: String((m.dnBy as { k: unknown }).k) as 'pk' | 'mob' | 'hz', n: String((m.dnBy as { n?: unknown }).n ?? '').slice(0, 24) || undefined } } : {}) }); } }); // 213차: 끊긴 동안 맞은 것 · 털린 것 · 받은 몫
      r.onMessage('nod', (m: { zi?: unknown; zs?: unknown; h?: unknown }) => { cnt('nod'); const zi = Number(m?.zi), zs = Number(m?.zs) || 0; if (Number.isFinite(zi)) nodHook?.(Math.max(0, Math.min(86_400, zi)), Math.max(0, Math.min(600, zs)), m.h === 1); }); // 349차
      r.onMessage('mr', (m: { l?: unknown[] }) => { cnt('mr'); if (Array.isArray(m?.l)) mob?.restore?.(m.l); }); // 143차 2-1: 서버가 넘겨준 괴물 장부
      r.onLeave((code?: number) => {
        if (closed || room !== r) return;
        room = null; colyLost = Date.now(); // 196차: 끊겼다 — 서버 몹은 그 자리에 멈춰 기다린다 (지우지 않는다)
        for (const k of Object.keys(state)) { delete state[k]; fire('presence', 'leave', { key: k }); }
        // 304차: 같은 아이디로 다른 기기 · 창이 들어왔다 — 곧바로 다시 들어가면 새 기기를 밀어낸다 (PC와 휴대폰이 서로 밀어내던 것). 정말 자리를 내주었으면 쉬고, 아니면 보고 있을 때만 다시
        if (code === SAME_DEVICE) { sameDeviceHook?.(); return; } // 308차
        if (code === REPLACED) {
          void (async () => {
            const res = await (replacedHook?.() ?? Promise.resolve('none' as const)).catch(() => 'fail' as const);
            if (closed || room || res === 'taken') return;
            const go = () => { if (closed || room) return; if (document.visibilityState === 'hidden') { document.addEventListener('visibilitychange', go, { once: true }); return; } void connect(() => undefined); };
            setTimeout(go, res === 'ok' ? 1500 : 12_000);
          })();
          return;
        }
        // 끊겼다 (서버 다시 시작 · 망 끊김) — 잠깐 뒤 다시 들어간다
        setTimeout(() => { if (!closed) void connect(() => undefined); }, Math.min(15000, 1500 * ++tries));
      });
      // 잠깐 끊겼다 다시 이어지면(서버가 20초 자리를 잡아 둔다) 방 안 사람들을 다시 받고 나를 다시 알린다
      r.onReconnect?.(() => { try { r.send('hello', { a: 1 }); if (mine) r.send('t', mine); if (hideOn) r.send('hh', { on: 1 }); } catch { /* 무시 */ } });
      r.send('hello', { a: 1 });
      if (mine) r.send('t', mine);
      if (hideOn) r.send('hh', { on: 1 });
      cb('SUBSCRIBED');
    } catch {
      if (closed) return;
      cb('CHANNEL_ERROR');
      setTimeout(() => { if (!closed) void connect(cb); }, Math.min(20000, 2000 * ++tries)); // 서버가 잠깐 없을 때
    }
  };
  const ch = {
    __coly: true,
    presenceState: () => state,
    on(type: string, f: { event: string }, cb: (x: any) => void) { subs.push({ type, ev: f.event, cb }); return ch; },
    subscribe(cb: (s: string) => void) { void connect(cb); return ch; },
    track(m: { info?: unknown; pos?: unknown }) { mine = { info: m.info, pos: m.pos }; try { room?.send('t', mine); } catch { /* 끊김 */ } },
    send(m: { event: string; payload: unknown }) { try { room?.send('b', { e: m.event, p: m.payload }); } catch { /* 끊김 */ } },
    /** 225차: 방을 넘는 말 (귓속말 · 결속) — 서버가 받을 사람에게만 건넨다. 방이 없으면 false */
    dm(to: string[], e: string, p: unknown): boolean { if (!room) return false; try { room.send('dm', { to, e, p }); return true; } catch { return false; } },
    /** 143차 2-1: 서버에만 적는 괴물 장부 */
    ml(m: unknown) { try { room?.send('ml', m); } catch { /* 끊김 */ } },
    /** 135차: 들어온 때를 지금으로 — 서버가 고쳐 모두에게 알리고 'me'로 돌려준다 (since는 서버 시계라 내가 고치면 남과 어긋난다) */
    renew() { try { room?.send('renew'); } catch { /* 끊김 */ } },
    /** 250차: 창을 내린 채 지옥 전투 필드 — 서버가 이 몸을 자동 사냥으로 맡는다(on) · 돌아왔다(off, 장부 'aq'를 받는다) */
    hh(on: boolean) { try { room?.send('hh', { on: on ? 1 : 0 }); } catch { /* 끊김 */ } },
    /** 352차: 꽉 찬 채널을 기다린다 (0 = 그만) */
    cw(ch2: number): boolean { if (!room) return false; try { room.send('cw', { ch: ch2 }); return true; } catch { return false; } },
    /** 304차: 자리 비움 장부를 셈했다 */
    aqk(n: string) { try { room?.send('aqk', { n }); } catch { /* 끊김 */ } },
    close() { closed = true; const r = room; room = null; try { void r?.leave(); } catch { /* 무시 */ } },
  };
  return ch;
}

export function joinZone(zoneId: string, me: () => { info: RemoteInfo; pos: NetPos; alone?: boolean } | null, onPeer: (id: string, info: RemoteInfo | null, pos: NetPos | null) => void, onLeave: (id: string) => void, hooks?: PvpHooks, mobHooks?: MobHooks) {
  pvp = hooks ?? null;
  postEnsure(); // 225차 전령 방
  dropZoneChannel(); // 129차: 채널 로비는 남긴다 (방금 고른 채널을 적어 둔 곳)
  mob = mobHooks ?? null;
  joinedAt = Date.now();
  joinedZone = zoneId;
  const id = myId();
  const ch = (LOOP ? loopChannel(`zone:${zoneId}`, id) : netMode === 'coly' ? colyChannel(zoneId, id) : sb.channel(`zone:${zoneId}`, { config: { presence: { key: id }, broadcast: { self: false } } })) as ReturnType<typeof sb.channel>;
  if (netMode === 'coly' && !LOOP) { colyKey = zoneId; colyCh = 0; colyWait = 0; colyCounts = new Map(); if (colyTimer) clearInterval(colyTimer); colyTimer = window.setInterval(() => void colyRefresh(zoneId), 20000); }
  channel = ch;
  // 133차: '묵은 자리' 거르기 — 누가 들어오거나 6초마다 자기 정보를 다시 올릴 때(sync) 모든 사람의 presence가 다시 오는데,
  //   그 안의 자리는 그 사람이 마지막으로 올린 때(최대 6초 전)의 것이다. 그걸 그대로 받아 걷던 사람을 뒤로 끌어가거나(12칸 넘으면 '휙')
  //   다시 앞으로 튀게 했다 — 순간이동 · 갑자기 빨라지는 발의 가장 큰 원인. 보낸 차례(q)가 이미 받은 것보다 크지 않으면 자리는 버린다
  const seenQ = new Map<string, number>(), seenPos = new Set<string>();
  const noteAway = (pid: string, pos: NetPos) => { const a = !!pos.af; if ((peerAway.get(pid) ?? false) !== a) { peerAway.set(pid, a); computeHost(); } }; // 134차
  const freshPos = (pid: string, pos: NetPos | null | undefined, viaPresence: boolean): NetPos | null => {
    if (!pos || typeof pos.x !== 'number') return null;
    if (typeof pos.q === 'number') {
      const prev = seenQ.get(pid);
      if (prev !== undefined && pos.q <= prev) return null;
      seenQ.set(pid, pos.q); seenPos.add(pid);
      noteAway(pid, pos);
      return pos;
    }
    if (viaPresence && seenPos.has(pid)) return null; // 차례 번호가 없는 옛 판: 처음 만날 때만 presence의 자리를 쓴다
    seenPos.add(pid);
    noteAway(pid, pos);
    return pos;
  };
  const fromPresence = () => {
    const st = ch.presenceState() as Record<string, { info: RemoteInfo; pos: NetPos }[]>;
    for (const [pid, metas] of Object.entries(st)) {
      if (pid === id || !metas.length) continue;
      const m = metas[metas.length - 1] as { info: RemoteInfo; pos: NetPos; since?: number };
      onPeer(pid, m.info, freshPos(pid, m.pos, true));
      // 41차: 방장 고르기 — 들어온 때를 함께 싣는다 (옛 판의 사람은 방장이 되지 않는다)
      peerSince.set(pid, typeof m.since === 'number' ? m.since : Number.MAX_SAFE_INTEGER);
    }
    for (const pid of [...peerSince.keys()]) if (!st[pid]?.length) peerSince.delete(pid);
    computeHost();
  };
  ch.on('presence', { event: 'sync' }, fromPresence);
  ch.on('presence', { event: 'leave' }, ({ key }) => { if (key !== id) { onLeave(key); peerSince.delete(key); seenQ.delete(key); seenPos.delete(key); peerAway.delete(key); computeHost(); } });
  ch.on('broadcast', { event: 'p' }, ({ payload }) => { if (payload?.id && payload.id !== id) { const pos = freshPos(payload.id, payload.pos, false); if (pos) onPeer(payload.id, null, pos); } });
  ch.on('broadcast', { event: 'hit' }, ({ payload }) => {
    if (!payload || payload.to !== id || typeof payload.dmg !== 'number') return;
    pvp?.hit(String(payload.from), Math.max(0, Math.min(400, payload.dmg)), !!payload.crit, String(payload.kind ?? 'fist'), Math.max(0, Math.min(99, Number(payload.lv) || 0)), Math.max(0, Math.min(200, Number(payload.atk) || 0)));
  });
  ch.on('broadcast', { event: 'dg' }, ({ payload }) => { if (payload?.to === id && payload.from && payload.from !== id) pvp?.dodge?.(String(payload.from)); }); // 259차
  ch.on('broadcast', { event: 'down' }, ({ payload }) => {
    if (!payload?.id || payload.id === id) return;
    pvp?.down(String(payload.id), String(payload.by), Math.max(0, Math.min(100000, Number(payload.cash) || 0)), !!payload.crim);
  });
  // 41차: 몹 나누기 (방장 ↔ 손님)
  const num = (v: unknown, lo: number, hi: number) => Math.max(lo, Math.min(hi, Number(v) || 0));
  ch.on('broadcast', { event: 'ms' }, ({ payload }) => { if (payload?.h && ((payload.h === curHost && !isHost()) || fromSrv(payload.h)) && Array.isArray(payload.l)) mob?.snap(payload.h, payload.l, typeof payload.t === 'number' ? payload.t : undefined); });
  ch.on('broadcast', { event: 'ga' }, ({ payload }) => { if (payload?.to === id && isHost() && payload.from && payload.from !== id) mob?.guard?.(String(payload.from), payload as Record<string, unknown>); }); // 134차
  ch.on('broadcast', { event: 'md' }, ({ payload }) => { if (payload?.h && ((payload.h === curHost && !isHost()) || fromSrv(payload.h)) && Array.isArray(payload.l)) mob?.desc(payload.h, payload.l); });
  ch.on('broadcast', { event: 'mq' }, ({ payload }) => { if (payload?.to === id && isHost() && Array.isArray(payload.ids)) mob?.req(String(payload.from), payload.ids.map(Number).filter(Number.isFinite)); });
  ch.on('broadcast', { event: 'mh' }, ({ payload }) => { if (payload?.to === id && isHost() && payload.from) mob?.hit(String(payload.from), num(payload.id, 0, 1e9), num(payload.dmg, 0, 2500), !!payload.crit, String(payload.kind ?? 'fist')); });
  ch.on('broadcast', { event: 'mx' }, ({ payload }) => { if (payload?.to === id && (payload.h === curHost || fromSrv(payload.h))) mob?.strike(num(payload.id, 0, 1e9), num(payload.dmg, 0, 3000), !!payload.crit, String(payload.kind ?? 'fist'), String(payload.h), payload.f === 1); });
  ch.on('broadcast', { event: 'mk' }, ({ payload }) => { if (payload?.h && (payload.h === curHost || fromSrv(payload.h))) mob?.kill(num(payload.id, 0, 1e9), String(payload.by ?? ''), String(payload.h), num(payload.bs, 0, 99) || undefined); });
  ch.on('broadcast', { event: 'lq' }, ({ payload }) => { if (payload?.to === id && isHost() && payload.from) social?.lootReq(String(payload.from), num(payload.id, 0, 1e15)); });
  ch.on('broadcast', { event: 'dp' }, ({ payload }) => { if (netMode === 'coly' && payload && typeof payload === 'object') mob?.drops?.(payload as Record<string, unknown>); }); // 312차
  ch.on('broadcast', { event: 'dt' }, ({ payload }) => { if (netMode === 'coly' && payload) mob?.dropGone?.(num(payload.id, 0, 1e15), String(payload.by ?? '')); });
  ch.on('broadcast', { event: 'pt' }, ({ payload }) => { if (payload?.from && payload.from !== id && typeof payload === 'object') social?.party(payload as Record<string, unknown>); });
  ch.on('broadcast', { event: 'tr' }, ({ payload }) => { if (payload?.from && payload.from !== id && payload.to === id) social?.trade(payload as Record<string, unknown>); });
  ch.on('broadcast', { event: 'pp' }, ({ payload }) => { if (payload?.from && payload.from !== id && payload.to === id) pickHook?.picked(String(payload.from), !!payload.ok); }); // 122차
  ch.on('broadcast', { event: 'kk' }, ({ payload }) => { if (payload?.from && payload.from !== id && payload.to === id && typeof payload.s === 'string') kickHook?.(String(payload.from), payload.s.slice(0, 48)); }); // 200차
  ch.on('broadcast', { event: 'rv' }, ({ payload }) => { if (payload?.from && payload.from !== id && payload.to === id && ['ask', 'yes', 'no', 'go', 'fail'].includes(String(payload.k))) reviveHook?.(String(payload.from), payload.k as ReviveKind, String(payload.id ?? '').slice(0, 24), typeof payload.n === 'string' ? payload.n.slice(0, 24) : '', rvAt(payload.a)); }); // 173차 · 184차 쓴 사람 자리
  ch.on('broadcast', { event: 'pq' }, ({ payload }) => { if (payload?.from && payload.from !== id && payload.to === id) pickHook?.paid(String(payload.from), num(payload.n, 0, 1e9), !!payload.h); });
  ch.on('broadcast', { event: 'wh' }, ({ payload }) => dmFire('wh', payload)); // 225차 귓속말 (전령 방이 없을 때의 길)말
  ch.on('broadcast', { event: 'whr' }, ({ payload }) => dmFire('whr', payload));
  ch.on('broadcast', { event: 'bd' }, ({ payload }) => dmFire('bd', payload)); // 225차 결속
  ch.on('broadcast', { event: 'sm' }, ({ payload }) => { // 227차
    const q = payload as Record<string, unknown> | null;
    if (!q || !q.from || q.from === id || !(Number(q.id) > 0) || !Number.isFinite(Number(q.x)) || !Number.isFinite(Number(q.y))) return;
    stallMercHook?.(String(q.from), { id: Number(q.id), x: Number(q.x), y: Number(q.y), d: String(q.d ?? 'sw').slice(0, 2), aw: q.aw ? 1 : 0, sw: Number(q.sw) || 0, hx: Number(q.hx) || 0, hp: Math.max(0, Math.min(1, Number(q.hp) || 0)), tg: String(q.tg ?? '').slice(0, 64) });
  });
  ch.on('broadcast', { event: 'sk' }, ({ payload }) => { if (payload?.from && payload.from !== id && Number(payload.id) > 0) stallKillHook?.({ from: String(payload.from), id: Number(payload.id), by: String(payload.by ?? '').slice(0, 24), owner: String(payload.owner ?? '').slice(0, 24), m: String(payload.m ?? '').slice(0, 24) }); }); // 226차
  ch.on('broadcast', { event: 'ch' }, ({ payload }) => { if (payload?.from && payload.from !== id && typeof payload.t === 'string') chatHook?.(String(payload.from), payload.t.slice(0, 120)); }); // 91차 채팅
  ch.on('broadcast', { event: 'mv' }, ({ payload }) => { if (payload?.h && ((payload.h === curHost && !isHost()) || fromSrv(payload.h)) && typeof payload === 'object') mob?.event?.(payload.h, payload as Record<string, unknown>); });
  let lastPos = '';
  lastTrack = 0;
  ch.subscribe((status) => {
    if (status !== 'SUBSCRIBED') return;
    computeHost(); // 혼자면 내가 방장
    // 42차: 위치를 0.2초마다 보내지 않는다 — 가는 곳(목적지) · 동작 · 체력 · 표시가 바뀔 때만, 걷는 동안은 3초마다 한 번 확인
    //   (둘레 40칸에 아무도 없으면 6초마다). 멈추면 멈춘 자리를 한 번. 옛 판의 사람도 받아서 걸을 수 있다 (x·y가 함께 간다)
    let lastSent = 0, lastKey = '', lastStill = '', lastInfo = '';
    const tick = (force = false) => {
      const m = me();
      if (!m) return;
      const now = Date.now();
      // 130차: 홍보 말풍선 · 옷 · 숨기 같은 정보가 바뀌면 6초를 기다리지 않고 곧장 (다른 사람 머리 위 말풍선이 늦게 뜨던 것) — 1초에 한 번까지
      const info = JSON.stringify(m.info);
      if (now - lastTrack > 6000 || (info !== lastInfo && now - lastTrack > 1000) || force) { lastTrack = now; lastInfo = info; ch.track({ info: m.info, pos: { ...m.pos, ...(meAway ? { af: 1 } : {}), q: nextQ() }, since: joinedAt }); }
      const p = meAway ? { ...m.pos, af: 1 as const } : m.pos; // 134차: 돌아온 직후 잠깐(새 '들어온 때'가 퍼질 동안)도 자리 비움으로
      const key = JSON.stringify({ ...p, x: 0, y: 0, d: p.m ? 0 : p.d });
      const still = p.m ? '' : `${p.x},${p.y},${p.d}`;
      const beat = p.m ? (m.alone ? 6000 : 1500) : Infinity; // 132차: 걷는 중 확인을 3초 → 1.5초 (남의 화면에서 어긋남이 쌓이기 전에 맞춘다)
      if (force || key !== lastKey || (still && still !== lastStill) || now - lastSent > beat) {
        lastKey = key; lastStill = still; lastSent = now;
        lastPos = JSON.stringify(p);
        ch.send({ type: 'broadcast', event: 'p', payload: { id, pos: { ...p, q: nextQ() } } });
      }
    };
    tick();
    timer = window.setInterval(() => tick(), 200);
    flushPos = () => tick(true);
    pokeFn = () => tick(); // 136차: 쏜 것은 0.2초 틱을 기다리지 않고
  });
}
/** 133차: 보내는 자리마다 붙이는 차례 — 기기 시계(ms)라 새로 고쳐도 앞의 것보다 크다 */
let posSeq = 0;
function nextQ() { posSeq = Math.max(posSeq + 1, Date.now()); return posSeq; }
/** 130차: 지금 자리를 곧장 보낸다 (앱을 내릴 때 — 그 뒤로는 기기가 잠들어 아무것도 못 보낸다) */
let flushPos: (() => void) | null = null;
export function sendPosNow() { try { flushPos?.(); } catch { /* 나가는 중 */ } }
let pokeFn: (() => void) | null = null;
/** 136차: 바뀐 것이 있으면 곧장 (presence는 다시 싣지 않는다) — 쏘는 순간 */
export function pokePos() { try { pokeFn?.(); } catch { /* 무시 */ } }
/** 구역 실시간 방에서만 나간다 (채널 로비는 그대로 — 같은 구역 안에서 채널을 고른 뒤 들어갈 때) */
function dropZoneChannel() {
  flushPos = null; pokeFn = null;
  peerSince.clear(); peerAway.clear(); curHost = ''; roleKey = ''; srvSim = false;
  if (timer) clearInterval(timer);
  timer = 0;
  if (channel) { if (LOOP || (channel as unknown as { __coly?: boolean }).__coly) (channel as unknown as { close(): void }).close(); else sb.removeChannel(channel); }
  channel = null;
  if (colyTimer) { clearInterval(colyTimer); colyTimer = 0; }
  colyKey = ''; colyCh = 0; colyCounts = new Map();
}
export function leaveZone() {
  joinedZone = '';
  dropZoneChannel();
  leaveLobby();
}

// ───────── 129차 채널: 한 구역에 사람이 많으면 '지옥 1층 · 2채널' …로 나눈다 ─────────
//   구역마다 로비(lobby:<구역>)가 하나 — 그 구역 모든 채널 사람이 '몇 채널에 있는지'만 한 번 적어 둔다 (위치 · 싸움은 채널 방에서).
//   들어올 때 로비를 읽어: 고른 채널 → 파티원이 있는 채널 → 정원이 안 찬 가장 앞 채널 → 새 채널.
//   채널마다 방장 · 괴물이 따로다. 1채널은 예전 방 이름 그대로 (옛 판 사람과도 만난다)
/** 한 채널 정원 — 넘으면 다음 사람부터 다음 채널로 (파티원 곁으로 갈 때는 +3까지) · 시험용 ?chcap= (개발 판만 · 0이면 쓰지 않음) */
const CH_TEST = (() => { try { const v = Number(new URLSearchParams(location.search).get('chcap')); return import.meta.env.DEV && v >= 1 ? v : 0; } catch { return 0; } })();
/** 139차 세계마다 정원 — 217차: 지옥 24 · 현실 24 (구역마다) · 천국 30 · 13층 대회당 공대 12 (셋씩 네 파티) · 노을과 가는 정벌 1 (서버 ZoneRoom capOf와 같다) */
export function chCap(base: string): number {
  if (CH_TEST) return CH_TEST;
  if (base.includes('~solo~')) return 1;
  if (base.startsWith('hell-13nave~')) return 12; // 145차 대회당 안쪽 · 146차 공대 12인까지
  if (base.includes('~heaven')) return 30;
  if (base.startsWith('hell-')) return 24;
  return 24;
}
let lobby: RealtimeChannel | null = null;
let myCh = 1;
const chOf = new Map<string, number>();
let lobbyHook: (() => void) | null = null;
export function channelKey(base: string, c: number) { return c <= 1 ? base : `${base}~c${c}`; } // 방 이름은 이미 쓰는 ~heaven · ~solo 와 같은 꼴로
export function channelNow() { return netMode === 'coly' && !LOOP ? colyCh || 1 : myCh; }
/** 로비가 바뀌면 (누가 들고 남 · 채널을 옮김) — 상단 채널 표시를 고친다 */
export function onLobby(f: (() => void) | null) { lobbyHook = f; }
/** 채널마다 사람 수 (나 포함) */
export function channelCounts(): Map<number, number> {
  if (netMode === 'coly' && !LOOP) return colyCh ? new Map(colyCounts.size ? colyCounts : [[colyCh, 1]]) : new Map();
  const n = new Map<number, number>();
  for (const c of chOf.values()) n.set(c, (n.get(c) ?? 0) + 1);
  if (lobby) n.set(myCh, (n.get(myCh) ?? 0) + 1);
  return n;
}
function lobbyRead() {
  if (!lobby) return;
  const id = myId();
  chOf.clear();
  try {
    const st = lobby.presenceState() as Record<string, { c?: number }[]>;
    for (const [pid, metas] of Object.entries(st)) {
      if (pid === id || !metas?.length) continue;
      const meta = metas[metas.length - 1] as { c?: number; h?: number } | undefined;
      const raw = Number(meta?.c);
      if (raw === 0 || meta?.h) continue; // 아직 고르는 중 · 투명한 관리자는 세지 않는다
      chOf.set(pid, Math.max(1, Math.min(99, Math.floor(raw) || 1)));
    }
  } catch { /* 무시 */ }
  lobbyHook?.();
}
function leaveLobby() {
  if (lobby) { if (LOOP) (lobby as unknown as { close(): void }).close(); else void sb.removeChannel(lobby); }
  lobby = null; chOf.clear(); myCh = 1;
}
/**
 * 들어갈 채널을 고르고 로비에 적는다. want = 손으로 고른 채널(정원을 넘어도 그리로) · party = 파티원 아이디
 * (로비를 못 읽으면 1채널 — 예전처럼 · 고르는 사이 구역을 떠났으면 0)
 */
export async function pickChannel(base: string, opt: { want?: number; party?: string[]; hidden?: boolean; need?: number } = {}): Promise<number> {
  leaveLobby();
  if (netMode === 'coly' && !LOOP) { colyPick = { want: opt.want, party: opt.party, need: opt.need, ...(colySeat && colySeat.ch === opt.want ? { seat: colySeat.seat } : {}) }; colySeat = null; return 1; } // 전용 서버: 채널은 서버가 고른다 (방 이름은 구역 그대로)
  const id = myId();
  const ch = (LOOP ? loopChannel(`lobby:${base}`, id) : sb.channel(`lobby:${base}`, { config: { presence: { key: id } } })) as RealtimeChannel;
  lobby = ch;
  ch.on('presence', { event: 'sync' }, lobbyRead);
  ch.on('presence', { event: 'leave' }, lobbyRead);
  await new Promise<void>((done) => {
    let fin = false;
    const end = () => { if (!fin) { fin = true; done(); } };
    ch.on('presence', { event: 'sync' }, () => setTimeout(end, 120));
    ch.subscribe((st) => {
      if (st === 'SUBSCRIBED') { if (LOOP) ch.track({ c: 0 }); setTimeout(end, 1200); } // 시험용 방은 먼저 알려야 남들이 답한다
      else if (st === 'CHANNEL_ERROR' || st === 'TIMED_OUT' || st === 'CLOSED') end();
    });
    setTimeout(end, 2600);
  });
  if (lobby !== ch) return 0; // 그 사이 다른 곳으로 갔다 (부른 쪽은 들어가지 않는다)
  lobbyRead();
  const n = new Map<number, number>();
  for (const c of chOf.values()) n.set(c, (n.get(c) ?? 0) + 1);
  let c = 0;
  if (opt.want && opt.want >= 1) c = Math.min(99, Math.floor(opt.want));
  const cap = chCap(base); // 139차
  if (!c) for (const p of opt.party ?? []) { const pc = chOf.get(p); if (pc && (n.get(pc) ?? 0) < cap + 3) { c = pc; break; } }
  if (!c) for (let k = 1; k <= 99; k++) if ((n.get(k) ?? 0) < cap) { c = k; break; }
  myCh = c || 1;
  try { void ch.track(opt.hidden ? { c: myCh, h: 1 } : { c: myCh }); } catch { /* 무시 */ }
  lobbyHook?.();
  chanHook?.(myCh);
  return myCh;
}

// ───────── 222차 길드 대화 (222차 후속: 서버가 잠근다) ─────────
// 말은 서버 함수(hm_guild_say · hm_guild_chat)로만 쓰고 읽는다 — 길드원이 아니면 쓰지도 읽지도 못한다.
// 실시간 방(길드원에게만 서버가 알려 준 열쇠)은 '새 말이 있다'는 신호만 나른다 (말 · 이름 · 있는 곳은 담기지 않는다)
export interface GuildMsg { id: number; u: string; n: string; t: string; at: number }
let gChatOff = false;
export const guildChatOn = () => !!account() && !gChatOff;
export async function guildSay(text: string): Promise<{ r: 'ok'; id: number; at: number } | { r: 'off' | 'slow' | 'nope' | 'bad' | 'login' | 'net' }> {
  const a = account(); if (!a) return { r: 'login' };
  try {
    const { data, error } = await sb.rpc('hm_guild_say', { p_token: a.token, p_text: text.slice(0, 120) });
    if (error) { if (missingFn(error.message)) gChatOff = true; return { r: gChatOff ? 'off' : 'net' }; }
    if (data?.ok) return { r: 'ok', id: Number(data.id) || 0, at: Number(data.at) || Date.now() };
    const e = String(data?.error ?? 'bad'); return { r: (['slow', 'nope', 'bad', 'login'].includes(e) ? e : 'bad') as 'slow' };
  } catch { return { r: 'net' }; }
}
/** p_after 다음 말들 (null = 읽지 못했다) */
export async function guildChat(after: number): Promise<GuildMsg[] | null> {
  const a = account(); if (!a || gChatOff) return null;
  try {
    const { data, error } = await sb.rpc('hm_guild_chat', { p_token: a.token, p_after: Math.max(0, Math.floor(after)) });
    if (error) { if (missingFn(error.message)) gChatOff = true; return null; }
    if (!data?.ok || !Array.isArray(data.list)) return null;
    return (data.list as Record<string, unknown>[]).map((x) => ({ id: Number(x.id) || 0, u: String(x.u ?? '').slice(0, 32), n: String(x.n ?? '').slice(0, 24), t: String(x.t ?? '').slice(0, 120), at: Number(x.at) || Date.now() })).filter((m) => m.id > 0 && m.t);
  } catch { return null; }
}
/** 초대 (길드장): 아이디나 이름 — 맞은 사람의 이름을 돌려준다 */
export async function guildInvite(who: string): Promise<{ r: 'ok'; name: string } | { r: string }> {
  const a = account(); if (!a) return { r: 'login' };
  try {
    const { data, error } = await sb.rpc('hm_guild_invite', { p_token: a.token, p_who: who.slice(0, 40) });
    if (error) return { r: missingFn(error.message) ? 'off' : 'net' };
    return data?.ok ? { r: 'ok', name: String(data.name ?? who).slice(0, 24) } : { r: String(data?.error ?? 'bad') };
  } catch { return { r: 'net' }; }
}
export const guildInviteCancel = (username: string) => guildCall('hm_guild_invite_cancel', { p_username: username });
export const guildInviteAnswer = (id: number, yes: boolean) => guildCall('hm_guild_invite_answer', { p_guild: id, p_yes: yes });
/** 무작위 찾기: 자리가 남은 길드 여덟 */
export async function guildRandom(): Promise<GuildRow[] | null> {
  try { const { data, error } = await sb.rpc('hm_guild_random'); return error ? null : (data ?? []); } catch { return null; }
}
let gch: RealtimeChannel | null = null, gKey = '', gReady = false, gPing: (() => void) | null = null;
/** 길드 알림 방 (key = 서버가 길드원에게만 준 열쇠 · null = 나온다) */
export function guildPing(key: string | null, onPing: () => void) {
  gPing = onPing;
  if (key && key === gKey && gch) return;
  if (gch) { try { void sb.removeChannel(gch); } catch { /* 무시 */ } }
  gch = null; gKey = ''; gReady = false;
  if (!key || LOOP) return;
  const ch = sb.channel(`hmg:${key}`, { config: { broadcast: { self: false } } });
  gch = ch; gKey = key;
  ch.on('broadcast', { event: 'p' }, () => { if (gch === ch) gPing?.(); });
  ch.on('broadcast', { event: 'lb' }, ({ payload }) => { if (gch === ch && payload && typeof payload === 'object') gLib?.(payload as Record<string, unknown>); }); // 228차 해방 결속
  ch.subscribe((st) => { if (gch === ch) gReady = st === 'SUBSCRIBED'; });
}
/** 228차 해방 결속: 같은 결사 채널로 '결속했다 · 풀었다 · 아직 있다'를 주고받는다 (명단은 접속한 사람끼리만) */
let gLib: ((p: Record<string, unknown>) => void) | null = null;
export function setGuildLibHook(f: (p: Record<string, unknown>) => void) { gLib = f; }
export function guildLibSend(p: Record<string, unknown>) { if (gch && gReady) { try { void gch.send({ type: 'broadcast', event: 'lb', payload: p }); } catch { /* 무시 */ } } }
/** 새 말을 남겼다고 길드원 기기에 알린다 (말은 담지 않는다) */
export function guildPingSend() { if (gch && gReady) { try { void gch.send({ type: 'broadcast', event: 'p', payload: {} }); } catch { /* 무시 */ } } }

/** 223차 장터(판매가판 · 권속 판매 · 판매 의뢰) 서버 함수 — 함수가 없으면 { ok:false, error:'off' } (DB 적용 전). tok=false 면 토큰 없이 */
export async function marketRpc(fn: string, args: Record<string, unknown> = {}, tok = true): Promise<Record<string, unknown>> {
  const a = account();
  if (tok && !a) return { ok: false, error: 'login' };
  try {
    const { data, error } = await sb.rpc(fn, tok ? { p_token: a!.token, ...args } : args);
    if (error) return { ok: false, error: noFn(error) ? 'off' : 'net' };
    return data && typeof data === 'object' ? (data as Record<string, unknown>) : { ok: false, error: 'net' };
  } catch { return { ok: false, error: 'net' }; }
}
