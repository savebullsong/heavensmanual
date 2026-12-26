/**
 * 50차 관리자가 고치는 게임 설정 — 서버(game_config)에서 읽어 오고, 없거나 못 읽으면 기본값.
 * drops: 층마다 물건이 떨어질 확률 · 에틸라 파편 확률 · 노전 배수 · 괴물별 노전 폭 · 보상 물건 무게(0이면 뺌, 없던 것은 더함)
 * bank : 현실 은행 연 금리(태국 · 한국, %) — 한 달에 한 번 관리자가 바꾼다 · 98차 xch: 현실 ↔ 지옥 환전 비율
 */
import { fetchConfig, setNetCfg } from './net.ts';

export interface FloorDrop {
  /** 보통 괴물이 물건을 떨어뜨릴 확률 (0~1) */ item?: number;
  /** 사나운 괴물 */ elite?: number;
  /** 에틸라 파편 (보통 괴물) */ shard?: number;
  /** 에틸라 파편 (층주) */ shardBoss?: number;
  /** 노전 배수 */ cashMul?: number;
  /** 괴물 키마다 노전 폭 [최소, 최대] (층 배수 · 사나움 배수는 그 위에 곱한다) */ cash?: Record<string, [number, number]>;
  /** 보상 물건 무게: 물건 키 → 무게 (0이면 빼고, 목록에 없던 것은 더한다) */ items?: Record<string, number>;
}
/** 122차 현실 도시 (bkk · seoul · hk) */
export interface CityDrop { /** 드랍 전용 물건 확률 (0~1) */ rare?: number; /** 마피아 · 해결사 */ rareBig?: number; /** 들고 있던 무기 */ weapon?: number; /** 권총 */ gun?: number; /** 쓰러진 사람이 떨구는 돈 배수 */ cashMul?: number; /** 드랍 전용 물건 뽑힐 비중 (0이면 빼고, 없던 것은 더한다) */ items?: Record<string, number> }
export interface DropCfg { /** 122차 */ cities?: Record<string, CityDrop>; floors?: Record<string, FloorDrop>; /** 필드 보스 파편 하나하나가 떨어질 확률 */ fbShard?: number; /** 107차 13층 인시토르의 우주새 깃털 */ ujuFeather?: number }
export interface XchCfg { cashPerObol?: number; cashFeeRate?: number; cashFeeBase?: number; bahtPerObol?: number; obolFeeRate?: number; obolFeeBase?: number }
export interface BankCfg { /** 태국 연 금리 % */ th?: number; /** 한국 연 금리 % */ kr?: number; /** 190차 유로존(파리) · 미국(뉴욕) 연 금리 % */ fr?: number; us?: number; /** 311차 에콰도르(바바오요) */ ec?: number; /** 230차 아랍에미리트(두바이) */ ae?: number; /** 191차 리브레 A 연 % · 192차 그 금리의 적용일 (YYYY-MM-DD) */ livret?: number; livretFrom?: string; /** 적용한 달 (YYYY-MM) */ month?: string; /** 98차 환전 비율 (현실 ↔ 지옥, 바트 — 102차부터 쓰지 않는다) */ xch?: XchCfg; /** 102차 환전 (원화 기준) */ xchW?: XchW }

import { DROP_DEFAULT, REAL_DROP_DEFAULT, BANK_DEFAULT, LIVRET_SCHED, XCH_DEFAULT, XCHW_DEFAULT, XCH_WON, HUNGER_DEFAULT, dropDefaultAt, type XchW } from './cfgdefaults.ts';
export { DROP_DEFAULT, REAL_DROP_DEFAULT, BANK_DEFAULT, XCH_DEFAULT, XCHW_DEFAULT, HUNGER_DEFAULT };

let drops: DropCfg = {};
let bank: BankCfg = {};
/** 92차 광고판 기본 배너(지옥 · 천국 · 방콕 · 서울 공익/홍보 배너) — 관리자가 끌 수 있다. 기본은 켜짐 */
let ads: { house?: boolean } = {};
export function houseAdsOn() { return ads.house !== false; }

/**
 * 층마다의 드랍. worth = 그 층 들판 악마의 체력 몫(hell.ts fieldHpMul — 층주 · 지옥 밖은 1).
 * 137차: 관리자가 적은 확률은 그대로 한 마리당 확률 (관리자 화면의 숫자 = 실제) · 비운 칸만 기본값 (cfgdefaults dropDefaultAt — 254차: 층마다 고르게 · 파편만 층마다 +0.1%)
 */
export function dropCfg(f: number, worth = 1) {
  const c = drops.floors?.[String(f)] ?? {}, D = dropDefaultAt(worth, f), p = (v: unknown, d: number) => Math.min(1, num(v, d));
  return {
    item: p(c.item, D.item), elite: p(c.elite, D.elite),
    shard: p(c.shard, D.shard), shardBoss: p(c.shardBoss, DROP_DEFAULT.shardBoss),
    cashMul: num(c.cashMul, DROP_DEFAULT.cashMul), cash: c.cash ?? {}, items: c.items ?? {},
  };
}
/** 122차 현실 도시의 드랍 */
export function realDropCfg(city: string) {
  const c = drops.cities?.[city] ?? {};
  const D = REAL_DROP_DEFAULT, p = (v: unknown, d: number) => Math.min(1, num(v, d));
  return { rare: p(c.rare, D.rare), rareBig: p(c.rareBig, D.rareBig), weapon: p(c.weapon, D.weapon), gun: p(c.gun, D.gun), cashMul: num(c.cashMul, D.cashMul), items: c.items ?? {} };
}
export function fbShardRate() { return num(drops.fbShard, DROP_DEFAULT.fbShard); }
export function featherRate() { return num(drops.ujuFeather, DROP_DEFAULT.ujuFeather); } // 107차
export function bankRates() { return { th: num(bank.th, BANK_DEFAULT.th), kr: num(bank.kr, BANK_DEFAULT.kr), fr: num(bank.fr, BANK_DEFAULT.fr), us: num(bank.us, BANK_DEFAULT.us), ae: num(bank.ae, BANK_DEFAULT.ae), ec: num(bank.ec, BANK_DEFAULT.ec), livret: livretRateAt(Date.now()) }; }
const ymd = (ms: number) => { const d = new Date(ms); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
/** 192차: 그날의 리브레 A 금리 — 일정(LIVRET_SCHED)을 따르되, 관리자가 정한 금리는 그 적용일부터 (다음 일정이 오기 전까지) */
export function livretRateAt(ms: number): number {
  const d = ymd(ms); let r = LIVRET_SCHED[0][1], from = LIVRET_SCHED[0][0];
  for (const [f, v] of LIVRET_SCHED) if (f <= d) { r = v; from = f; }
  if (typeof bank.livret === 'number' && bank.livretFrom && bank.livretFrom <= d && bank.livretFrom >= from) r = bank.livret;
  return r;
}
/** 192차: 다음 금리 변경 (오늘 뒤 첫 일정 · 관리자가 앞날로 정해 둔 것) — 없으면 null */
export function livretNext(ms: number): { from: string; r: number; est: boolean } | null {
  const d = ymd(ms), c: { from: string; r: number; est: boolean }[] = LIVRET_SCHED.filter(([f]) => f > d).map(([f, v, e]) => ({ from: f, r: v, est: e === 'est' }));
  const admin = typeof bank.livret === 'number' && bank.livretFrom && bank.livretFrom > d ? bank.livretFrom : null;
  if (admin) c.push({ from: admin, r: bank.livret as number, est: false });
  c.sort((a, b) => (a.from < b.from ? -1 : 1));
  const n = c[0]; if (!n) return null;
  return { from: n.from, r: livretRateAt(new Date(`${n.from}T12:00:00`).getTime()), est: n.est && admin !== n.from }; // 195차: 관리자가 같은 날로 정해 두면 공식 값
} // 190차 유로존 · 미국
/** 102차 환전 (관리자가 원화로 적은 값 · 없거나 이상하면 기본값) */
export function xchW() {
  const x: XchW = bank.xchW ?? {}, D = XCHW_DEFAULT, pos = (v: unknown, d: number) => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : d);
  return {
    buyWon: pos(x.buyWon, D.buyWon), buyFeePct: Math.min(95, num(x.buyFeePct, D.buyFeePct)), buyFeeWon: num(x.buyFeeWon, D.buyFeeWon),
    sellWon: pos(x.sellWon, D.sellWon), sellFeePct: Math.min(95, num(x.sellFeePct, D.sellFeePct)), sellFeeWon: num(x.sellFeeWon, D.sellFeeWon),
    inMaxPct: Math.min(100, num(x.inMaxPct, D.inMaxPct)), evilZero: pos(x.evilZero, D.evilZero),
    outPerPct: num(x.outPerPct, D.outPerPct), outMaxPct: Math.min(100, num(x.outMaxPct, D.outMaxPct)),
    goodWonHeaven: num(x.goodWonHeaven, D.goodWonHeaven), goodWonOther: num(x.goodWonOther, D.goodWonOther),
  };
}
/** 게임 속 셈(바트)으로 바꾼 환전 값 — 지전송금 · 밀수도 이 값을 쓴다 */
export function xchCfg() {
  const w = xchW(), R = XCH_WON;
  return {
    cashPerObol: w.buyWon / R, cashFeeRate: w.buyFeePct / 100, cashFeeBase: w.buyFeeWon / R,
    bahtPerObol: w.sellWon / R, obolFeeRate: w.sellFeePct / 100, sellFeeBase: w.sellFeeWon / R,
    inMax: w.inMaxPct / 100, evilZero: w.evilZero, outPer: w.outPerPct / 100, outMax: w.outMaxPct / 100,
    goodHeaven: w.goodWonHeaven / R, goodOther: w.goodWonOther / R,
  };
}
function num(v: unknown, d: number) { return typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : d; }

/**
 * 117차 굶주림 (관리자가 고친다): 접속한 시간 기준 — 끼니 간격(분) · 먹을 것이 없을 때 처음 잠기는 몫(%) · 그 뒤 한 단계(%) · 단계 사이(분) · 미리 알림(분) · 끄기
 */
export interface HungerCfg { on?: boolean; mealMin?: number; firstPct?: number; stepPct?: number; stepMin?: number; warnMin?: number }
let hunger: HungerCfg = {};
export function hungerCfg() {
  const D = HUNGER_DEFAULT, clamp = (v: unknown, d: number, lo: number, hi: number) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : d);
  return {
    on: hunger.on !== false,
    mealSec: Math.round(clamp(hunger.mealMin, D.mealMin, 5, 1440) * 60),
    first: clamp(hunger.firstPct, D.firstPct, 1, 100) / 100,
    step: clamp(hunger.stepPct, D.stepPct, 1, 100) / 100,
    stepSec: Math.round(clamp(hunger.stepMin, D.stepMin, 1, 1440) * 60),
    warnSec: Math.round(clamp(hunger.warnMin, D.warnMin, 0, 120) * 60),
  };
}

/** 처음 한 번, 그 뒤 10분마다 다시 읽는다 */
export async function loadGameCfg() {
  const [d, b, a, h, n] = await Promise.all([fetchConfig('drops'), fetchConfig('bank'), fetchConfig('ads'), fetchConfig('hunger'), fetchConfig('net')]);
  setNetCfg(n && typeof n === 'object' ? n : null); // 129차 후속: 실시간 길 (Supabase · 전용 서버) — 다음 구역부터
  if (d && typeof d === 'object') drops = d as DropCfg;
  if (b && typeof b === 'object') bank = b as BankCfg;
  if (a && typeof a === 'object') ads = a as { house?: boolean };
  if (h && typeof h === 'object') hunger = h as HungerCfg;
}
export function startGameCfg() {
  void loadGameCfg();
  setInterval(() => void loadGameCfg(), 10 * 60 * 1000);
}
