/**
 * 238차 이중환율제 — 현실과 지옥 사이의 돈은 '환전'이 아니라 '구매'다 (기축통화: 미국 달러)
 *
 *  · 노전 발행가 (현실 돈으로 노전을 산다): 1달러 = 1닢
 *  · 노전 환매가 (노전으로 현실 돈을 산다): 20,000닢 = 1달러
 *  · 타계자산세: 한계세율 R(x) = 10% + 50% × x/(x+K) — 많이 바꿀수록 무거워지고 60%에 다가간다
 *      누적 세액 T(x) = 0.6x − 0.5K·ln(1 + x/K) · x = 지난 30일(윤회력 360일) 동안 같은 방향으로 바꾼 누적액
 *      K(세율이 35%가 되는 누적액): 현실 → 지옥 $200,000 · 지옥 → 현실 2,000,000닢 + 지옥 기여도 × 20
 *  · 지옥 기여도: 악업을 다 씻은 뒤 속죄의 회당에 바친 노전 — 환매 누진 기준을 넓혀 큰돈을 바꿀 때 세금을 덜어 준다
 *  · 템포의 현금 편지 (지옥 → 다음 생의 은행): 한 주에 한 번 $100 (월요일마다 새로) — 노전 100,000닢 + 수수료 30,000닢 (환매가보다 훨씬 싸다 · 대신 적다)
 *  · 성소의 지전송금 (현실 → 지옥의 친구): 한 주에 $10,000까지 (월요일마다 새로) · 세금은 같다 · 세금의 절반은 그 성소에 기부된다
 * 돈은 모두 바트로 센다 (USD_RATE = 1/35).
 */
import { USD_RATE } from './items.ts';

export const ISSUE_PER_USD = 1;
export const REDEEM_PER_USD = 20_000;
export const TAX_MIN = 0.1, TAX_MAX = 0.6;
export const K_IN_USD = 200_000;
export const K_OUT_NOTES = 2_000_000;
export const CONTRIB_K = 20;
export const XCH_WIN_MS = 30 * 864e5;
export const TEMPO_USD = 100, TEMPO_COST = 100_000, TEMPO_FEE = 30_000;
/** 템포의 편지 · 성소 송금의 한도는 한 주마다 (347차: 예전 윤회력 12일 → 월요일마다 새로 — clock.ts weekStartMs) */
export const FAITH_SEND_CAP_USD = 10_000;
/** 성소 송금: 세금 가운데 그 성소에 기부되는 몫 */
export const SEND_TAX_TO_FAITH = 0.5;

/** 누적 세액 T(x) */
export function taxTotal(x: number, K: number): number {
  if (!(x > 0)) return 0;
  return 0.6 * x - 0.5 * K * Math.log1p(x / K);
}
/** 지금까지 prev를 바꾼 사람이 amt를 더 바꿀 때 내는 세금 (amt와 같은 단위) */
export function taxOn(prev: number, amt: number, K: number): number {
  if (!(amt > 0)) return 0;
  return Math.max(0, taxTotal(Math.max(0, prev) + amt, K) - taxTotal(Math.max(0, prev), K));
}
/** 한계세율 (0.1 ~ 0.6) */
export function marginalRate(x: number, K: number): number { return TAX_MIN + (TAX_MAX - TAX_MIN) * (Math.max(0, x) / (Math.max(0, x) + K)); }
export const bahtToUsd = (b: number) => b * USD_RATE;
export const usdToBaht = (u: number) => u / USD_RATE;
/** 지옥 → 현실 누진 기준 (지옥 기여도만큼 넓어진다) */
export const kOut = (contrib: number) => K_OUT_NOTES + Math.max(0, contrib) * CONTRIB_K;

export interface XchLog { at: number; v: number }
/** 지난 30일 안의 누적액 (오래된 줄은 걷는다) */
export function windowSum(log: XchLog[] | undefined, now = Date.now(), win = XCH_WIN_MS): number {
  if (!log) return 0;
  let s = 0;
  for (let i = log.length - 1; i >= 0; i--) { if (now - log[i].at > win) log.splice(i, 1); else s += log[i].v; }
  return s;
}

/** 현실 돈(바트) b로 노전을 산다: 받는 노전 · 세금(노전) · 평균 세율 */
export function issuePlan(b: number, prevUsd: number) {
  const usd = bahtToUsd(Math.max(0, b)), taxU = taxOn(prevUsd, usd, K_IN_USD);
  const notes = Math.floor((usd - taxU) * ISSUE_PER_USD);
  return { usd, taxU, notes: Math.max(0, notes), rate: usd > 0 ? taxU / usd : TAX_MIN };
}
/** 노전 n으로 현실 돈을 산다: 받는 바트 · 세금(노전) · 평균 세율 */
export function redeemPlan(n: number, prevNotes: number, contrib: number) {
  const K = kOut(contrib), taxN = taxOn(prevNotes, n, K), net = Math.max(0, n - taxN);
  return { taxN, baht: usdToBaht(net / REDEEM_PER_USD), rate: n > 0 ? taxN / n : TAX_MIN, K };
}
