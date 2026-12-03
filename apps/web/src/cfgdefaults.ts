/** 50차 게임 설정 기본값 (관리자 페이지와 게임이 같이 쓴다) */
/** 기본값 — 50차: 에틸라 파편을 더 드물게 (보통 2.5% → 1.2% · 층주 40% → 25% · 필드 보스 파편은 하나하나 60%) */
export const DROP_DEFAULT = { item: 0.05, elite: 0.1, shard: 0.012, shardBoss: 0.25, cashMul: 1, fbShard: 0.6 };
/** 기본 금리: 태국 중앙은행 기준금리 1.00%(2026년 10월 28일 동결) · 한국은행 기준금리 3.00%(2026년 10월 22일 동결) — 관리자가 매달 바꾼다 */
export const BANK_DEFAULT = { th: 1.0, kr: 3.0 };

/**
 * 98차 환전 비율 기본값 (관리자 '드랍 · 금리 · 환율'에서 바꾼다)
 * 현실 → 지옥 (염소대왕의 방 환전상 오볼로): 1닢 = ฿cashPerObol, 수수료 = 바꾸는 돈 × cashFeeRate + ฿cashFeeBase
 * 지옥 → 현실 (환생할 때 파샤르 · 할아버지): 1닢 = ฿bahtPerObol, 수수료 = 바꾸는 노전 × obolFeeRate + obolFeeBase닢
 * 업 한도(묵을 층 ÷ 13)는 그대로
 */
export const XCH_DEFAULT = { cashPerObol: 1000, cashFeeRate: 0.3, cashFeeBase: 500, bahtPerObol: 1, obolFeeRate: 0.3, obolFeeBase: 20 };
