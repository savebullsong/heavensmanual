/** 50차 게임 설정 기본값 (관리자 페이지와 게임이 같이 쓴다) */
/** 기본값 — 50차: 에틸라 파편을 더 드물게 (보통 2.5% → 1.2% · 층주 40% → 25% · 필드 보스 파편은 하나하나 60%) */
/**
 * 122차 현실 도시마다의 드랍 (관리자가 고친다) — 기본은 예전 그대로:
 * rare = 드랍 전용 물건(59차) 확률 · rareBig = 마피아 · 해결사 · weapon = 들고 있던 무기(32차) · gun = 권총 · cashMul = 쓰러진 사람이 떨구는 돈 배수
 */
export const REAL_DROP_DEFAULT = { rare: 0.006, rareBig: 0.012, weapon: 0.015, gun: 0.006, cashMul: 1 };
export const DROP_DEFAULT = { item: 0.02, elite: 0.02, /* 240차: 기본 5% → 3% · 정예 10% → 6% · 253차: 기본 2% · 정예 4% · 254차: 정예도 2% */ shard: 0.01, /* 254차: 에틸라 파편 1층 1% · 한 층 내려갈 때마다 +0.1% (shardStep) */ shardStep: 0.001, shardBoss: 0.07, /* 208차: 층주 파편 25% → 7% (층주가 한 시간마다 다시 선다) */ cashMul: 1, fbShard: 0.6, ujuFeather: 0.000001 }; // 107차 ujuFeather: 13층 인시토르가 우주새 깃털을 떨굴 확률 (0.0001%)
/**
 * 층마다의 기본 확률 — 관리자가 비워 둔 칸에만 쓴다. 관리자가 적은 숫자는 그대로 한 마리당 확률.
 * 254차: 층의 악마 체력 몫(√)으로 곱하던 것을 걷고 고르게 — 물건 2% · 정예 2% · 파편은 1층 1%에서 한 층마다 +0.1% (13층 2.2% · 15층 2.4%)
 *   (worth는 예전 부르는 곳과 맞추려 받기만 한다)
 */
export function dropDefaultAt(_worth: number, f = 1) {
  const fl = Math.max(1, Math.floor(Number.isFinite(f) ? f : 1));
  return { item: DROP_DEFAULT.item, elite: DROP_DEFAULT.elite, shard: Math.round((DROP_DEFAULT.shard + DROP_DEFAULT.shardStep * (fl - 1)) * 1e5) / 1e5 };
}
/** 기본 금리: 태국 중앙은행 기준금리 1.00%(2026년 10월 28일 동결) · 한국은행 기준금리 3.00%(2026년 10월 22일 동결)
 *  · 190차 유로존(파리): 유럽중앙은행 예금금리 2.50%(2026년 9월 10일 인상) · 미국(뉴욕): 연준 목표 범위 4.00~4.25%의 하단 4.00%(2026년 12월 9일 인상) — 관리자가 매달 바꾼다 */
export const BANK_DEFAULT = { th: 1.0, kr: 3.0, fr: 2.5, us: 4.0, /** 230차 아랍에미리트 — 기준금리 4.15%(2026년 12월 10일) 아래 예금 금리 */ ae: 3.0, /** 311차 에콰도르 — 중앙은행이 공시한 기준 예금 금리 (2026년 12월 4.91% · 9월 4.99% — 달마다 바뀐다, 관리자 칸에서도 고칠 수 있다) */ ec: 4.91, /** 191차 파리 리브레 A — 지금 금리는 LIVRET_SCHED 로 (관리자 칸의 기본값) */ livret: 1.7 };
/** 192차 리브레 A 금리 일정 (적용일 YYYY-MM-DD, 연 %) — 해마다 2월 1일 · 8월 1일에 바뀐다
 *  2026-02-01 1.5% · 2026-08-01 1.7% (공시) · 2027-02-01 2.6% (공식 계산법 예상치 — 7~11월 다섯 달 자료로 2.5~2.7%, 195차에 2.5→2.6 · 1월 15일 전후 공시되면 고친다) */
export const LIVRET_SCHED: [string, number, 'est'?][] = [['2026-02-01', 1.5], ['2026-08-01', 1.7], ['2027-02-01', 2.6, 'est']]; // 195차: 'est' = 공식 발표 전 예상치 (은행 화면에 '전망'으로)

/**
 * 98차 환전 비율 기본값 (관리자 '드랍 · 금리 · 환율'에서 바꾼다)
 * 현실 → 지옥 (염소대왕의 방 환전상 오볼로): 1닢 = ฿cashPerObol, 수수료 = 바꾸는 돈 × cashFeeRate + ฿cashFeeBase
 * 지옥 → 현실 (환생할 때 파샤르 · 할아버지): 1닢 = ฿bahtPerObol, 수수료 = 바꾸는 노전 × obolFeeRate + obolFeeBase닢
 * 업 한도(묵을 층 ÷ 13)는 그대로
 */
export const XCH_DEFAULT = { cashPerObol: 1000, cashFeeRate: 0.3, cashFeeBase: 500, bahtPerObol: 1, obolFeeRate: 0.3, obolFeeBase: 20 };

/**
 * 102차 환전 (원화 기준 · 관리자 '드랍 · 금리 · 환율'의 환전 칸) — 98차 XCH_DEFAULT(바트)를 대신한다
 * 값: 지옥 갈 때 ₩buyWon = 1닢 (노전을 산다) · 환생할 때 1닢 = ₩sellWon (원화를 산다). 기본은 지옥 물가로 따진 1닢의 값어치(약 ₩120)보다
 *     살 때 3배 넘게 비싸고 팔 때 3분의 1 — 한 바퀴(원 → 닢 → 원) 돌면 수수료까지 약 5%만 남는다 (세계를 건너는 돈은 늘 증발한다)
 * 수수료: 바꾸는 돈의 %에 기본 ₩ 따로 (지옥 갈 때는 통장에서 더 빠지고, 환생할 때는 받을 돈에서 뗀다)
 * 한도: 지옥 갈 때 이승 통장의 최대 inMaxPct%, 악업이 쌓일수록 줄어 악업 evilZero이면 0
 *       환생할 때 가진 노전 × (지옥에서 치른 값 × outPerPct%), 최대 outMaxPct% — 치른 값 = 쓰러진 횟수 + 층주의 문으로 처음 올라간 층마다 10
 * 현생 적응비: 선업 1점마다 천국에서 환생 ₩goodWonHeaven · 지옥 · 경계에서 ₩goodWonOther
 */
export const XCH_WON = 40; // items.ts WON_RATE와 같다 (₩40 = ฿1) — 게임 속 돈은 바트로 세고 원화는 보여 줄 때만
export const XCHW_DEFAULT = {
  buyWon: 400, buyFeePct: 30, buyFeeWon: 20000,
  sellWon: 40, sellFeePct: 30, sellFeeWon: 2000,
  inMaxPct: 10, evilZero: 100,
  outPerPct: 0.1, outMaxPct: 10,
  goodWonHeaven: 10000, goodWonOther: 2000,
};
export type XchW = Partial<typeof XCHW_DEFAULT>;

/** 117차 굶주림 기본값: 끼니 간격 120분 · 먹을 것이 없으면 처음 30% · 그 뒤 120분마다 10% · 10분 전 알림 */
export const HUNGER_DEFAULT = { on: true, mealMin: 60, firstPct: 30, stepPct: 10, stepMin: 60, warnMin: 10 }; // 153차: 몸의 시간 — 접속한 1시간 = 12시간 · 1시간마다 음식 1 · 물 1
