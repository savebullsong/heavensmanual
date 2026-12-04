/**
 * 50차 관리자가 고치는 게임 설정 — 서버(game_config)에서 읽어 오고, 없거나 못 읽으면 기본값.
 * drops: 층마다 물건이 떨어질 확률 · 에틸라 파편 확률 · 노전 배수 · 괴물별 노전 폭 · 보상 물건 무게(0이면 뺌, 없던 것은 더함)
 * bank : 현실 은행 연 금리(태국 · 한국, %) — 한 달에 한 번 관리자가 바꾼다 · 98차 xch: 현실 ↔ 지옥 환전 비율
 */
import { fetchConfig } from './net.ts';

export interface FloorDrop {
  /** 보통 괴물이 물건을 떨어뜨릴 확률 (0~1) */ item?: number;
  /** 사나운 괴물 */ elite?: number;
  /** 에틸라 파편 (보통 괴물) */ shard?: number;
  /** 에틸라 파편 (층주) */ shardBoss?: number;
  /** 노전 배수 */ cashMul?: number;
  /** 괴물 키마다 노전 폭 [최소, 최대] (층 배수 · 사나움 배수는 그 위에 곱한다) */ cash?: Record<string, [number, number]>;
  /** 보상 물건 무게: 물건 키 → 무게 (0이면 빼고, 목록에 없던 것은 더한다) */ items?: Record<string, number>;
}
export interface DropCfg { floors?: Record<string, FloorDrop>; /** 필드 보스 파편 하나하나가 떨어질 확률 */ fbShard?: number; /** 107차 13층 인시토르의 우주새 깃털 */ ujuFeather?: number }
export interface XchCfg { cashPerObol?: number; cashFeeRate?: number; cashFeeBase?: number; bahtPerObol?: number; obolFeeRate?: number; obolFeeBase?: number }
export interface BankCfg { /** 태국 연 금리 % */ th?: number; /** 한국 연 금리 % */ kr?: number; /** 적용한 달 (YYYY-MM) */ month?: string; /** 98차 환전 비율 (현실 ↔ 지옥, 바트 — 102차부터 쓰지 않는다) */ xch?: XchCfg; /** 102차 환전 (원화 기준) */ xchW?: XchW }

import { DROP_DEFAULT, BANK_DEFAULT, XCH_DEFAULT, XCHW_DEFAULT, XCH_WON, type XchW } from './cfgdefaults.ts';
export { DROP_DEFAULT, BANK_DEFAULT, XCH_DEFAULT, XCHW_DEFAULT };

let drops: DropCfg = {};
let bank: BankCfg = {};
/** 92차 광고판 기본 배너(지옥 · 천국 · 방콕 · 서울 공익/홍보 배너) — 관리자가 끌 수 있다. 기본은 켜짐 */
let ads: { house?: boolean } = {};
export function houseAdsOn() { return ads.house !== false; }

export function dropCfg(f: number) {
  const c = drops.floors?.[String(f)] ?? {};
  return {
    item: num(c.item, DROP_DEFAULT.item), elite: num(c.elite, DROP_DEFAULT.elite),
    shard: num(c.shard, DROP_DEFAULT.shard), shardBoss: num(c.shardBoss, DROP_DEFAULT.shardBoss),
    cashMul: num(c.cashMul, DROP_DEFAULT.cashMul), cash: c.cash ?? {}, items: c.items ?? {},
  };
}
export function fbShardRate() { return num(drops.fbShard, DROP_DEFAULT.fbShard); }
export function featherRate() { return num(drops.ujuFeather, DROP_DEFAULT.ujuFeather); } // 107차
export function bankRates() { return { th: num(bank.th, BANK_DEFAULT.th), kr: num(bank.kr, BANK_DEFAULT.kr) }; }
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

/** 처음 한 번, 그 뒤 10분마다 다시 읽는다 */
export async function loadGameCfg() {
  const [d, b, a] = await Promise.all([fetchConfig('drops'), fetchConfig('bank'), fetchConfig('ads')]);
  if (d && typeof d === 'object') drops = d as DropCfg;
  if (b && typeof b === 'object') bank = b as BankCfg;
  if (a && typeof a === 'object') ads = a as { house?: boolean };
}
export function startGameCfg() {
  void loadGameCfg();
  setInterval(() => void loadGameCfg(), 10 * 60 * 1000);
}
