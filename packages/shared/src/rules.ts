// Heaven's Manual — 게임 규칙 (클라이언트와 서버가 함께 쓰는 판정 코드)
// 기준 문서: 통합 기획서 v1, 3장 영혼 시스템

import { SOUL_NEED, FLOOR_XPH, MOB_ARMOR, DEEP_GROWTH, BODY_NEED } from './curve217.ts';

export const STAT_KEYS = ['str', 'agi', 'vit', 'fai'] as const;
export type StatKey = (typeof STAT_KEYS)[number];
export type Stats = Record<StatKey, number>;

/** 스탯 한 개의 최대치 */
/** 217차: 스탯 상한을 없앴다 (예전 99) — 레벨 제한 없이 영구히 오른다. 숫자로는 화면 · 서버가 받는 끝만 남긴다 */
export const STAT_MAX = 99999;
/** 영격이 1 오를 때 받는 스탯 포인트 */
export const POINTS_PER_RANK = 2;
/** 지옥 층 수 */
export const HELL_FLOORS = 13;

/** 이번 생에서 쌓인 선업·악업 점수 (한 번의 삶 단위로 새로 시작) */
export interface Deeds {
  good: number;
  evil: number;
}

export type Afterlife =
  | { world: 'heaven' }
  | { world: 'border' } // 24차: 경계의 해변 (예전 귀신)
  | { world: 'hell'; floor: number };

/** 악업 비율(%) = 악업 ÷ (선업 + 악업) × 100. 기록이 없으면 null */
export function evilRatio(d: Deeds): number | null {
  const total = d.good + d.evil;
  if (total <= 0) return null;
  return (d.evil / total) * 100;
}

/**
 * 25차 지옥 깊이 공식 — 이번 생에 쌓은 악업 점수 E(죽지 않고 한 생 동안)와 악업 비율 r(%)로 정한다.
 *   1~3층은 쉽다: 1층 = 악업이 선업보다 많으면 · 2층 = E ≥ 2 · 3층 = E ≥ 5
 *   4층부터는 어렵다: f층에 떨어지려면 E ≥ 20 × 1.42^(f−4) 이고 r ≥ 70 + 2.5 × (f−4)
 *     4층 E 20·70% (유저 살해 10번쯤) · 5층 28 · 6층 40 · 7층 57 · 8층 81·80% · 9층 115 · 10층 164 · 11층 232 · 12층 330 · 13층 469·92.5%
 *   (악업 점수 = 행위표 × 0.2: 먼저 때리기 0.4 · 훔치기 0.6 · 빼앗기 0.8 · 살해 2)
 * 설정상 지옥은 144층의 어비스(지옥의 주인)까지 있으나, 지금은 13층까지만 셈한다
 */
export const HELL_EASY = [0, 2, 5]; // 1·2·3층에 필요한 E
export function hellNeed(f: number): { e: number; r: number } {
  if (f <= 3) return { e: HELL_EASY[Math.max(0, f - 1)], r: 50 };
  return { e: Math.round(20 * Math.pow(1.42, f - 4)), r: 70 + 2.5 * (f - 4) };
}
/** 31차: 지옥은 기본 3층에서 시작한다 (1·2층 시작은 형벌이 너무 가볍다) — 1·2층은 위로 올라가며 지나는 곳 */
export const HELL_START = 3;
export function hellDepth(d: Deeds): number {
  const r = evilRatio(d) ?? 0;
  let floor = HELL_START;
  for (let f = HELL_START + 1; f <= HELL_FLOORS; f++) { const n = hellNeed(f); if (d.evil >= n.e && r >= n.r) floor = f; else break; }
  return floor;
}

// 19차: 천국에서 환생하는 혜택은 없다 — 천국을 떠나 다시 태어나는 것은 영혼의 강등이다 (환생관 루엔이 말린다)

/** 사후 판정: 기록 없음·정확히 50% → 귀신, 50% 미만 → 천국, 50% 초과 → 지옥 */
export function judge(d: Deeds): Afterlife {
  const r = evilRatio(d);
  if (r === null || r === 50) return { world: 'border' };
  if (r < 50) return { world: 'heaven' };
  return { world: 'hell', floor: hellDepth(d) };
}

/**
 * 영격 레벨업에 필요한 영혼 경험치 — "아주 힘들고 아주 느리게" (11월 23일 확정)
 * 영격 n → n+1 = 800 × n^1.7
 * 예: 1→2 800 · 5→6 12,341 · 10→11 40,095 · 30→31 259,535
 * 불량배 한 명(30)을 기준으로 영격 2까지 27명, 영격 10까지 누적 129,010
 */
export function soulExpToNext(rank: number): number {
  // 217차: 시간으로 짠 곡선 (tools/balance/curve217.py) — 2레벨 약 2시간 · 10레벨 약 30 · 50레벨 약 416 · 100레벨 약 1,857 · 그 뒤 100레벨마다 한 레벨 43 · 46 · 49 … 시간
  const r = Math.max(1, Math.floor(rank));
  if (r <= SOUL_NEED.length) return SOUL_NEED[r - 1];
  return Math.round(SOUL_NEED[SOUL_NEED.length - 1] * Math.pow(1.004, r - SOUL_NEED.length));
}
/** 217차 이전의 곡선 (800 × n^1.7) — 옛 저장의 '이 레벨에서 간 만큼'을 새 곡선으로 옮길 때만 */
export function soulExpToNextOld(rank: number): number { return Math.round(800 * Math.pow(Math.max(1, rank), 1.7)); }

/** 영혼 경험치를 더하고, 오른 영격 수와 남은 경험치를 돌려준다 */
export function addSoulExp(rank: number, exp: number, gained: number) {
  let r = rank;
  let e = exp + gained;
  let ups = 0;
  while (e >= soulExpToNext(r)) {
    e -= soulExpToNext(r);
    r += 1;
    ups += 1;
  }
  return { rank: r, exp: e, statPoints: ups * POINTS_PER_RANK };
}

export function newStats(): Stats {
  return { str: 1, agi: 1, vit: 1, fai: 1 };
}

// ───────────────────────── 행위별 점수표 (11월 23일 확정) ─────────────────────────
// karma: good = 선업 점수, evil = 악업 점수, none = 카르마 변화 없음 · exp = 영혼 경험치
export type DeedKind = 'good' | 'evil' | 'none';
export interface DeedRule { kind: DeedKind; points: number; exp: number; note?: string }

export const DEED_TABLE = {
  // 선업 — 29차: 적대 NPC(취객·불량배·강도·마피아·그림자)를 쓰러뜨리는 것은 더 이상 선업이 아니다 (경험치만).
  // 천국으로 가는 길: 아무도 먼저 치지 않고(반격은 괜찮다) 병원·학교·종교시설에 기부하고 기도하는 것, 그리고 적대 행인에게 맞서는 사람을 돕는 것
  counterWin: { kind: 'none', points: 0, exp: 20, note: '선제공격 없이 반격만 해서 싸움을 끝냄 (29차: 경험치만)' },
  thugDown: { kind: 'none', points: 0, exp: 30, note: '불량배·건달 처치 (29차: 경험치만)' },
  drunkDown: { kind: 'none', points: 0, exp: 10, note: '이유 없는 폭행범 제압 (29차: 경험치만)' },
  shadeDown: { kind: 'none', points: 0, exp: 8, note: '천국의 그림자(미련)를 흩음 (29차: 경험치만)' },
  robberDown: { kind: 'none', points: 0, exp: 45, note: '강도 처치 (29차: 경험치만)' },
  gangDown: { kind: 'none', points: 0, exp: 60, note: '범죄조직원(마피아) 처치 (29차: 경험치만)' },
  // 234차: 돕기도 결국 살생 — 다섯 번 도와야 0.1 (HELP_EVERY) · 경험치는 매번
  helpNpc: { kind: 'good', points: 0.5, exp: 40, note: '적대 행인에게 맞서는 사람을 도와 그 적을 쓰러뜨림 — 다섯 번에 0.1 (234차)' },
  // 31차 필드 보스: 경험치만 (설정집: 처치가 카르마 회복이나 상승 시련을 대신하지 않는다)
  fbossDown: { kind: 'none', points: 0, exp: 300, note: '수쿰빗 필드 보스(마피아 두목) 처치' },
  fbossFinal: { kind: 'none', points: 0, exp: 900, note: '수쿰빗 최후 보스(방콕의 대식자) 처치' },
  fbossHell: { kind: 'none', points: 0, exp: 500, note: '지옥 필드 보스 처치' },
  // 234차: 남을 치던 유저를 쓰러뜨린 것도 살생 — 돕기와 같이 센다 (다섯 번에 0.1). 붉은 이름이라도 남을 치지 않던 사람을 죽이면 살해
  criminalUserDown: { kind: 'good', points: 0.5, exp: 80, note: '남을 치던(범죄 표시) 유저 처치 — 돕기와 함께 다섯 번에 0.1 (234차)' },
  // 234차: 기부는 한도 없이 · 대신 비싸게 — 그 도시의 기부 값(방콕 ฿500 · rules DONATE_UNIT)마다 0.1. 악업이 있으면 먼저 지운다 (돈을 쏟아부으면 면죄부)
  donate: { kind: 'good', points: 0.5, exp: 5, note: '기부 — 그 도시의 기부 값(방콕 ฿500)마다 0.1 · 한도 없음 (234차)' },
  // 234차: 기도 · 경전 읽기는 현실에서만 · 각각 게임 12일에 한 번 · 5분 — 이번 생 악업의 1% (없으면 선업의 1% · 적어도 0.1)
  pray: { kind: 'good', points: 0.5, exp: 5, note: '종교시설 기도 5분 (게임 12일에 한 번 · 악업의 1%)' },
  readScripture: { kind: 'good', points: 0.5, exp: 10, note: '종교시설에서 경전 5쪽 읽기 5분 (게임 12일에 한 번 · 악업의 1%)' },
  hellAtone: { kind: 'good', points: 0.5, exp: 10, note: '지옥 속죄의 회당에 노전 1,000닢을 바칠 때마다 0.1 (234차)' },
  feed: { kind: 'good', points: 1, exp: 3, note: '천국 동물원의 동물 · 우리 안의 인간 · 괴물에게 먹이 주기 (하루 3번) — 52차' },
  // 233차 봉사 → 234차: 노동처럼 8시간 (무급 · 되풀이 가능) — 현실 종교시설(스님 · 관리인이 맡기는 일) · 지옥 속죄의 회당(대사제가 맡기는 일)
  serve: { kind: 'good', points: 1, exp: 20, note: '현실 종교시설 봉사 — 무급 8시간을 채울 때마다 0.2 (234차 · 접속하지 않아도 이어진다)' },
  hellServe: { kind: 'good', points: 1, exp: 20, note: '지옥 속죄의 회당 봉사 — 무급 8시간을 채울 때마다 0.2 (234차)' },
  // 277차: 현실의 인스턴스 — 건물에 묶인 원혼을 보냄 (명월빌딩 서윤의 퇴근 도장) · 하루 한 번. 원혼을 쓰러뜨리는 것은 경험치만
  soulRest: { kind: 'good', points: 1, exp: 200, note: '건물에 묶인 원혼을 보냄 (명월빌딩) — 0.2 · 하루 한 번 (277차)' },
  burnDebt: { kind: 'good', points: 1, exp: 120, note: '사채 사무실의 채무 장부를 태워 빚진 사람들을 풀어 줌 — 0.2 (287차 장부회 의뢰 · 보수는 절반)' },
  // 악업
  firstStrike: { kind: 'evil', points: 1, exp: 10, note: '(275차부터 쓰지 않음 — 치는 것만으로는 악업이 없다 · 쓰러뜨리면 npcKill) 예전: 현실의 NPC를 먼저 치기' },
  npcKill: { kind: 'evil', points: 2, exp: 10, note: '중립 NPC를 쓰러뜨림 — 0.4 (275차). 현실: 내가 먼저 친 행인 · 고수 · 점원 · 이름 있는 이 · 지옥: 마을 영혼 · 장사꾼 · 싸우는 영혼 · 이름 있는 이' },
  extort: { kind: 'evil', points: 3, exp: 30, note: '갈취 성공' },
  rob: { kind: 'evil', points: 4, exp: 40, note: '쓰러뜨린 피해자의 돈 줍기 — 0.8 (내가 먼저 쳐서 쓰러뜨린 유저가 떨군 돈을 주웠다 · 강도 NPC를 친 것이 아니다. 강도 NPC를 쓰러뜨리면 선업 robberDown)' },
  steal: { kind: 'evil', points: 3, exp: 15, note: '가게에서 훔치기 (20차)' },
  pickpocket: { kind: 'evil', points: 2, exp: 10, note: '소매치기 — 사람 · 영혼의 주머니 (122차 · 성공 · 실패 모두)' },
  suturerHit: { kind: 'evil', points: 4, exp: 40, note: '대식자 공격' },
  murder: { kind: 'evil', points: 5, exp: 100, note: '유저 살해 — 1 (274차 기준값 · 예전 2) · 그 판에 상대도 한 번은 맞받아쳤다 (밀쳐서 일으킨 사고사 포함)' },
  murderUnanswered: { kind: 'evil', points: 10, exp: 100, note: '반격 한 번 없는 유저를 쓰러뜨림 — 2 (274차: 내 첫 한 대부터 쓰러뜨린 한 대까지, 5분 넘게 끊기지 않은 한 판 동안 그 사람 · 그 권속이 나나 내 권속을 한 번도 치지 않았다 · 접속이 끊겨 남은 몸 포함)' },
  angelAssault: { kind: 'evil', points: 5, exp: 0, note: '천사 공격·유혹 — 현실로 강제 환생' },
  hellSoulHit: { kind: 'evil', points: 2, exp: 20, note: '지옥의 중립 영혼 · 장사꾼 · 싸우는 영혼 · 이름 있는 이를 쓰러뜨림 — 0.4 (273 · 274차: 치기만은 악업 없음 · 유저는 murder)' },
  borderHit: { kind: 'evil', points: 3, exp: 0, note: '경계의 해변에서 손을 듦 — 맞은 이마다 한 번 (114차 · 경험치 없음)' },
  copAssault: { kind: 'evil', points: 3, exp: 0, note: '파리 진압 경찰을 거듭 쳐 연행됨 (169차 · 유치장 하룻밤 · 벌금)' },
  // 카르마 변화 없음
  hellMonster: { kind: 'none', points: 0, exp: 10, note: '지옥 괴물 처치 — 경험치 = 10 × 층' },
  labor: { kind: 'none', points: 0, exp: 0, note: '노동 — 돈만 번다' },
} as const satisfies Record<string, DeedRule>;
export type DeedKey = keyof typeof DEED_TABLE;

/** 같은 상대에게서 다시 경험치를 받으려면 기다려야 하는 시간(분) — 짜고 치는 반복 방지 */
export const SAME_TARGET_COOLDOWN_MIN = 60;
/**
 * 234차 속죄의 규칙: 선업은 먼저 이번 생의 악업을 지우고, 지울 악업이 없으면 선업으로 쌓인다 (모든 윤회의 기록도 같은 만큼).
 * 기부 한도는 없다 — 그 도시의 기부 값마다 0.1 (방콕 ฿500 · 서울 ₩40,000 · 홍콩 HK$300 · 파리 €50 · 뉴욕 $100 · 두바이 AED 150 — 그 도시 물가로).
 * 지옥은 속죄의 회당에 노전 1,000닢마다 0.1. 돈을 쏟아부으면 면죄부가 된다.
 */
export const DONATE_UNIT_BKK = 500;
export const ATONE_UNIT = 1000;
/** 돕기 · 남을 치던 유저 처치: 다섯 번에 0.1 */
export const HELP_EVERY = 5;
/** 기도 · 경전 읽기: 이번 생 악업의 1% (없으면 선업의 1%) · 적어도 0.1 · 5분 · 게임 12일에 한 번 */
export const DEVOTE_PCT = 0.01, DEVOTE_MIN = 0.1;
/** 선업 a를 이번 생(과 모든 윤회)의 기록에 — 악업부터 지운다 */
export function atoneApply(d: Deeds, a: number): { deeds: Deeds; erased: number; added: number } {
  const e = Math.min(Math.max(0, d.evil), Math.max(0, a)), g = Math.max(0, a - e);
  const r2 = (x: number) => Math.round(x * 100) / 100;
  return { deeds: { good: r2(d.good + g), evil: r2(d.evil - e) }, erased: r2(e), added: r2(g) };
}

/**
 * 선업·악업은 아주 조금씩 쌓인다 (17차): 표의 점수 × 0.2 (소수 첫째 자리까지)
 * 예: 불량배 처치 +0.6 · 살해 +2 · 속죄 헌금 1,000닢 +0.2. 심판은 이번 생의 비율로
 */
export const KARMA_SCALE = 0.2;
export const karmaPoints = (key: DeedKey) => Math.round(DEED_TABLE[key].points * KARMA_SCALE * 10) / 10;
/**
 * 114차 PK 패널티: 이번 윤회(이번 생)에 쌓은 악업만큼 쓰러질 때 장비 하나를 떨굴 확률.
 * 100 이상이면 반드시 — 그 아래는 (악업 ÷ 100)^1.5. 한두 번 실수한 사람은 거의 잃지 않고, 사람을 거듭 친 자일수록 가파르게.
 * 예: 2(반격 없는 한 사람 살해 · 274차부터 맞받아친 상대는 1) → 0.3% · 10 → 3% · 30 → 16% · 50 → 35% · 80 → 72% · 100 → 100%
 */
export const KARMA_DROP_FULL = 100;
export const karmaDropChance = (evil: number) => (evil <= 0 ? 0 : evil >= KARMA_DROP_FULL ? 1 : Math.pow(evil / KARMA_DROP_FULL, 1.5));
/**
 * 233차 이름의 핏빛 → 234차: 이번 생의 악업이 곧 이름의 붉은 빛 (선업이 악업을 먼저 지우니 따로 셀 것이 없다).
 * 단계 (이름 색은 100에서 가장 붉다): 10 노을빛 · 30 눈에 띔 · 60 짙음 · 100 핏빛 — 10부터 '붉은 이름' (도시의 정의 NPC · 뉴욕 자경단이 노린다)
 */
export const RED_NAME = 10;
export const STAIN_TIERS = [10, 30, 60, 100] as const;
export const stainTier = (s: number) => STAIN_TIERS.filter((x) => s >= x).length;
/** 0.6 · 2 · 12.4 처럼 보이게 */
export const fmtKarma = (n: number) => String(Math.round(n * 10) / 10);

/** 행위 하나를 기록에 더한다. 지옥 괴물은 층수를 곱한다 */
export function applyDeed(d: Deeds, key: DeedKey, opt: { floor?: number; share?: number } = {}): { deeds: Deeds; exp: number } {
  const rule: DeedRule = DEED_TABLE[key];
  // 217차: 괴물의 몫(floor)은 체력에 비례하는 소수 (hell.ts xpMultOf — 경험치 = 10 × 몫) · 지옥 필드 보스는 그 층 사냥 15분어치 (floor = 층)
  const full = key === 'hellMonster' ? Math.max(1, Math.round(rule.exp * Math.max(0.1, opt.floor ?? 1))) : key === 'fbossHell' && opt.floor ? Math.max(rule.exp, Math.round(floorXph(opt.floor) / 4)) : rule.exp;
  // share: 함께 싸우다 경비병이 마무리한 괴물은 내가 준 피해만큼만 (0~1)
  const exp = opt.share !== undefined ? Math.round(full * Math.max(0, Math.min(1, opt.share))) : full;
  const deeds = { ...d };
  const pts = karmaPoints(key);
  if (rule.kind === 'good') deeds.good = Math.round((deeds.good + pts) * 10) / 10;
  else if (rule.kind === 'evil') deeds.evil = Math.round((deeds.evil + pts) * 10) / 10;
  return { deeds, exp };
}

// ───────────────────────── 체력 · 위험 상태 · 사고사 ─────────────────────────
/**
 * 최대 체력 = 1000 + 생명력 × 20 + (영격 − 1) × 8
 * 55차: 체력은 생명력이 먼저, 영격이 그다음 — 영격 하나(스탯 2점)를 생명력에 다 넣으면 +40, 영격 자체로는 +8
 */
export const HP_PER_VIT = 20;
export const HP_PER_RANK = 8;
/** 62차: 타고난 체력 — 몸마다 901~999에서 하나 (세상은 공평하지 않다). 정해지지 않았으면 예전처럼 1000 */
export const HP_BORN_MIN = 901, HP_BORN_MAX = 999;
export function rollBornHp(rand: () => number = Math.random): number { return HP_BORN_MIN + Math.floor(rand() * (HP_BORN_MAX - HP_BORN_MIN + 1)); }
export function maxHp(vit: number, rank = 1, born = 1000, plus = 0): number {
  return born + vit * HP_PER_VIT + Math.max(0, rank - 1) * HP_PER_RANK + plus; // 217차 plus: 현실의 육격이 더하는 체력
}
/** 체력이 25% 이하로 떨어지면 위험 상태 */
export const DANGER_RATIO = 0.25;
export function isDanger(hp: number, max: number): boolean {
  return hp <= max * DANGER_RATIO;
}
/** 위험 상태에서는 걸음이 느려진다 */
export const DANGER_SPEED = 0.8;
/** 차에 치였을 때 체력 피해 (최대 체력 비율) */
export const CAR_HIT_DAMAGE = 0.3;

/**
 * 차에 치임 (11월 23일 확정)
 * 위험 상태가 아니면 크게 다치고 위험 상태로 떨어질 뿐 죽지 않는다.
 * 위험 상태에서 무리하게 다니다 다시 치이면 사망한다.
 * 높은 곳에서 떨어질 때도 같은 규칙을 쓴다.
 */
export function carHit(hp: number, max: number): { hp: number; dead: boolean } {
  if (isDanger(hp, max)) return { hp: 0, dead: true };
  return { hp: Math.max(1, Math.round(hp - max * CAR_HIT_DAMAGE)), dead: false };
}
export const fallHit = carHit;

// ───────────────────────── 기적 (모두 신앙과 연결, 11월 23일 확정) ─────────────────────────
/** 확률적 부활(%) = 2 + 신앙 × 0.25, 최대 25. 한 번 일어나면 24시간 동안 다시 일어나지 않는다 */
export function resurrectionChance(fai: number): number {
  return Math.min(25, 2 + fai * 0.25);
}
export const RESURRECTION_COOLDOWN_H = 24;
/** 부활하면 최대 체력의 30%로 일어난다 */
export const RESURRECTION_HP = 0.3;

/** 신앙 → 치명타 확률(%) = 1 + 신앙 × 0.3 + 민첩 × 0.05, 최대 50 (143차). 치명타는 피해 2배
 *  78차(스탯 99 기준 맞춤): 신앙이 가장 크게(× 0.3) · 민첩이 조금(× 0.05). 신앙 99 = 30.7% · 신앙 99 + 민첩 99 = 35.65% (그 위는 장비 몫) */
export const CRIT_MAX = 50; // 143차 후속: 40 → 50 (스탯만으로는 35.65% — 위 몫은 앞으로 치명타 장비)
export function critChance(fai: number, agi = 0): number {
  return Math.min(CRIT_MAX, 1 + Math.max(0, fai) * 0.3 + Math.max(0, agi) * 0.05);
}
/** 78차: 신앙이 높으면 죽을 때 물건을 덜 떨군다 — 떨굴 확률에 곱하는 값 (신앙 0 = 1 · 신앙 99 = 0.4, 아래는 0.4) */
export function faithDropMul(fai: number): number {
  return Math.max(0.4, 1 - Math.max(0, fai) / 165);
}
/** 78차 지옥에서의 신앙 (아주 드물게): 맞을 때 빛의 막이 한 대를 막는다(%) = 신앙 × 0.02 (99 → 약 2%) ·
 *  죽을 고비에 붙들어 준다(%) = 신앙 × 0.03 (99 → 약 3%, 30분에 한 번) */
export function hellShieldChance(fai: number): number { return Math.max(0, fai) * 0.02; }
export function hellSaveChance(fai: number): number { return Math.max(0, fai) * 0.03; }
export const HELL_SAVE_COOLDOWN_MIN = 30;
export const CRIT_MULTIPLIER = 2;
/** 212차: 적대 NPC(괴물 · 필드 보스 · 거리의 적 · 대식자 등)가 사람을 칠 때의 치명타 확률(%) — 예전엔 0이었다 (거울 속 인간만 따로) */
export const FOE_CRIT = 5;
/** 212차: 공격 필드에서 자리 비움(창을 내림) · 조는 사람 · 노숙하며 잠든 사람은 무방비 — 적대 NPC의 치명타 확률 3배 */
export const DROWSY_CRIT_MUL = 3;
/** 212차: 회복 물건의 효과 배수 — 50~150% 사이 삼각 분포 (두 주사위의 합처럼 가운데가 잦고 양 끝은 드물다 · 평균은 정확히 100%)
 *  80~120%가 64% · 50~70%와 130~150%가 저마다 8% */
export function healRoll(rnd: () => number = Math.random): number { return 0.5 + (rnd() + rnd()) * 0.5; }
/** 212차: 이만큼 넘게 · 아래로 나오면 '잘 들었다' · '별로 안 든다'를 띄운다 */
export const HEAL_GOOD = 1.3, HEAL_WEAK = 0.7;
export function foeCritChance(drowsy: boolean): number { return FOE_CRIT * (drowsy ? DROWSY_CRIT_MUL : 1); }

// ───────────────────────── 322차 전투 공식 (어디서나 이 하나) ─────────────────────────
/**
 * 방어력 = 맨몸 10 + 방어구(투구부터 망토까지 · 강화 포함) + 영격 ÷ 2 (현실의 몸은 육격 ÷ 2). 장신구에는 방어력이 없다.
 *   방어력은 두 가지를 함께 한다 — 덜 맞게 하고(hitP) · 맞아도 덜 아프게 한다(guardDR).
 *   민첩은 덜 맞는 쪽에만 (민첩 ÷ 2).
 * 예전(17~321차)에는 d20 + 명중 보너스가 회피 등급을 넘으면 맞았다: 등급이 상대보다 스물쯤 높으면 5%에 붙어 더 올릴 까닭이 없고,
 *   모자라면 95%라 '하나도 안 맞거나 다 맞거나'였다. 곡선으로 바꿔 어느 층에서나 방어력 한 점이 조금씩 값을 한다.
 */
export const GUARD_BASE = 10, GUARD_LV = 0.5, GUARD_AGI = 0.5, GUARD_K = 400;
export function guardOf(armor: number, lv: number): number { return GUARD_BASE + Math.max(0, armor) + Math.max(0, lv) * GUARD_LV; }
/** 받는 피해가 줄어드는 몫 = 방어력 ÷ (방어력 + 400) — 100이면 20% · 150이면 27% · 400이면 50% · 800이면 67%. 사람끼리는 절반 */
export function guardDR(guard: number): number { const g = Math.max(0, guard); return g / (g + GUARD_K); }
/** 회피에 쓰는 값: 방어력 + 민첩 ÷ 2 */
export function evadeOf(guard: number, agi: number): number { return Math.max(1, guard + Math.max(0, agi) * GUARD_AGI); }
/** 피격확률 = 명중² ÷ (명중² + 회피²) — 같으면 반반 · 어느 쪽도 0%나 100%는 없다 (5 ~ 95%) */
export const HIT_MIN = 0.05, HIT_MAX = 0.95;
export function hitP(acc: number, evade: number): number { const a = Math.max(0, acc) ** 2, e = Math.max(1, evade) ** 2; return Math.min(HIT_MAX, Math.max(HIT_MIN, a / (a + e))); }
/** 341차: 맨손의 명중 — 공격력 3짜리 무기를 든 셈 (322차부터 공격력 0이라 1레벨 맨손은 스무 대에 한 대만 맞았다). 한 대의 피해는 그대로 — 무기를 들면 여전히 몇 배 빠르다 */
export const FIST_ACC = 3;
/** 사람 · 권속의 명중 = 영격 × 0.9 + 공격력(적어도 3) × 4 (괴물은 층마다 — hell.ts monsterAcc) */
export function accOf(lv: number, atk: number): number { return Math.max(0, lv) * 0.9 + Math.max(FIST_ACC, atk) * 4; }
/** 거리의 사람들 · 대식자 · 치안 천사처럼 매서움(3 · 5 · 7 …)으로 적어 둔 것을 명중으로 — 받는 피해까지 견줘 예전 싸움과 비슷하게 맞춘 값 */
export function accFrom(bonus: number): number { return GUARD_BASE + 1.35 * Math.pow((Math.max(0, bonus) + 1) / 0.75, 4 / 3); }
/**
 * 고른 굴림: 피격확률을 통에 담아 가다 1을 넘으면 맞는다 (한 번에 담는 양은 확률의 0.6 ~ 1.4배라 박자를 읽을 수는 없다).
 * 길게 보면 확률 그대로이면서, 30%인데 다섯 대를 잇달아 맞거나 스무 대를 내리 피하는 일이 없다
 */
export interface HitBar { v: number }
export function rollHit(bar: HitBar, p: number, rnd: () => number = Math.random): boolean {
  if (!(bar.v >= 0)) bar.v = rnd() * 0.9;
  bar.v += p * (0.6 + 0.8 * rnd());
  if (bar.v < 1) return false;
  bar.v -= 1;
  return true;
}
/** 방어구를 n번 강화했을 때의 방어력: 한 단계마다 1이나 바탕의 8% 가운데 큰 쪽 — 깊은 층의 두꺼운 갑옷도 강화하는 맛이 난다 */
export const ENH_DEF = 0.08;
export function enhDef(base: number, n: number): number { const b = Math.max(0, base), k = Math.max(0, n); return b + Math.max(k, Math.round(b * ENH_DEF * k)); }
/**
 * 101차 강화한 무기의 한 대 배수 (악마 · 경비병 · 짐승에게 — 사람끼리는 그대로): 1 + 0.06n + 0.004n²
 * +3 1.22 · +5 1.4 · +8 1.74 · +10 2 · +12 2.3 (예전엔 강화 하나에 공격력 +1, 한 대 +3뿐이라 '바늘로 찌르는' 느낌)
 */
export function enhDmgMul(n: number): number {
  return n > 0 ? 1 + 0.06 * n + 0.004 * n * n : 1;
}
/**
 * 55차 공격력에 더해지는 스탯: 근접은 힘 × 1.3, 원거리(권총·활·저격총)는 민첩 × 1.8
 * 근접의 정석은 힘 · 생명력 · 신앙 조금, 원거리의 정석은 민첩 · 신앙(치명타) · 생명력 조금
 */
export const STR_MELEE = 1.3;
export const AGI_RANGED = 1.8;
export function statDamage(s: { str: number; agi: number }, ranged: boolean): number {
  return Math.round(ranged ? s.agi * AGI_RANGED : s.str * STR_MELEE);
}
/** 회복력: 싸움에서 벗어난 뒤 1분마다 최대 체력의 2% × (1 + 신앙/100) */
export function regenPerMinute(max: number, fai: number): number {
  return max * 0.1 * (1 + fai / 100); // 49차: 들판에서도 눈에 띄게 — 약 10분이면 다 찬다 (휴식처의 4분의 1 · 음식·약은 여전히 필요) // 26차: 20분
}
/** 휴식처(지옥 마을·우주새·종교시설·은행·병원·약국 안)에서는 더 빨리 찬다 */
export function restRegenPerMinute(max: number, fai: number): number {
  return max * 0.4 * (1 + fai / 100); // 26차: 휴식처에서도 2분 30초쯤 (예전 50초)
}
/**
 * 349차 졸음: 가만히 있은 초 → 0 깨어 있다 · 1 선 채로 꾸벅 · 2 주저앉아(앉아 있었으면 앉은 채로) 존다.
 * 기기(world.ts dozeTick)와 서버(ZoneRoom.ts — 자리를 비운 몸)가 이 셈 하나를 함께 쓴다. 한쪽에만 시계가 있어, 비운 몸은 남의 화면에서 끝까지 서 있다가 돌아오는 순간 갑자기 주저앉아 졸던 것.
 * 한 번 졸다 깬 뒤 10분(SLEEPY_S) 안이면 금방 다시 존다
 */
export const SLEEPY_S = 600;
export const DOZE_AT = { nod: 30, doze: 180, seat: 90, nod2: 12, doze2: 40, seat2: 30 } as const;
export function dozeStage(idle: number, sleepy: boolean, seated: boolean): 0 | 1 | 2 {
  if (seated) return idle >= (sleepy ? DOZE_AT.seat2 : DOZE_AT.seat) ? 2 : 0;
  return idle >= (sleepy ? DOZE_AT.doze2 : DOZE_AT.doze) ? 2 : idle >= (sleepy ? DOZE_AT.nod2 : DOZE_AT.nod) ? 1 : 0;
}
/** 싸움에서 벗어났다고 보는 시간(초) */
export const OUT_OF_COMBAT_S = 6; // 49차: 8 → 6

/** 기도 응답: 기도할 때 (5 + 신앙 × 0.2)% 확률로 체력 30% 회복, 시설마다 하루 한 번 */
export function prayerAnswerChance(fai: number): number {
  return Math.min(25, 5 + fai * 0.2);
}

/** 지옥 방어막: 같은 층에 30분 넘게 갇히면 생김. 지속 시간(초) = 60 + 신앙 */
export const HELL_SHIELD_STUCK_MIN = 30;
export function hellShieldSeconds(fai: number): number {
  return 60 + fai;
}

// ───────────────────────── 템브라 강화 (55차: 한계 없음 · 사실상 +12가 끝) ─────────────────────────
/**
 * +n으로 올라갈 확률. 평균 시도 횟수 = 1 ÷ 확률
 * +1~+3 꼭 · +4~+6 열 번 아래 · +7 열 번 안팎 · +8~+9 수십 번 · +10~+12 수백 번 · +13 수천 번 · +15 수만 번 · 그 위로는 단계마다 세 배씩 더 어렵다
 */
const ENH_TRIES = [1, 1, 1, 1, 2, 3.5, 6, 10, 30, 70, 150, 300, 650, 3000, 9000, 30000];
export function enhOdds(n: number): number {
  if (n <= 0) return 1;
  if (n < ENH_TRIES.length) return 1 / ENH_TRIES[n];
  return 1 / (ENH_TRIES[ENH_TRIES.length - 1] * Math.pow(3, n - (ENH_TRIES.length - 1)));
}
/**
 * 160차 장신구(반지 · 귀걸이 · 목걸이)는 +1부터 실패할 수 있다 — +1 80% · +2 62% · +3 45% · +4 29% · +5 17% · +6 5% · +7 1.7% · +8 0.67% · +9 0.25% · +10 0.1%
 * (방어구는 +3까지 꼭 붙는다 · 장신구는 방어력과 특수 효과를 함께 올려 몸 전체에 걸리므로 훨씬 어렵게)
 */
const ACC_TRIES = [1, 1.25, 1.6, 2.2, 3.5, 6, 20, 60, 150, 400, 1000, 2500, 6000, 15000, 40000, 100000];
export function accOdds(n: number): number {
  if (n <= 0) return 1;
  if (n < ACC_TRIES.length) return 1 / ACC_TRIES[n];
  return 1 / (ACC_TRIES[ACC_TRIES.length - 1] * Math.pow(3, n - (ACC_TRIES.length - 1)));
}
/** 103차 무기는 한 단계씩 쉽다 — +4까지 꼭 붙고(안전 강화), +5부터는 방어구의 한 단계 아래 확률 (+5 50% · +6 29% · +7 17% · +8 10%) */
export function enhOddsFor(n: number, weapon: boolean, acc = false): number {
  return acc ? accOdds(n) : weapon ? enhOdds(n - 1) : enhOdds(n);
}
/** 확률을 보여 줄 글자: 10% 이상은 정수, 그 아래는 두 자리 (3.3 · 0.67 · 0.033) */
export function fmtOdds(p: number): string {
  const v = p * 100;
  if (v >= 10) return String(Math.round(v));
  return String(Number(v.toPrecision(2)));
}

/**
 * 102차 세계를 건너는 환전의 몫 (값과 수수료는 관리자가 원화로 정한다)
 * 지옥 갈 때: 이승 통장의 최대 10%, 악업이 쌓일수록 곧게 줄어 악업 100이면 0 (계단 없이 — 10점과 11점 사이에 절벽이 없다)
 *   악업 0 → 10% · 10 → 9% · 30 → 7% · 50 → 5% · 99 → 0.1% · 100 이상 → 0
 */
export function hellEntryShare(evil: number, max = 0.1, zero = 100): number {
  return Math.max(0, max * (1 - Math.max(0, evil) / Math.max(1, zero)));
}
/**
 * 환생할 때: 지옥에서 치른 값만큼 — 치른 값 = 쓰러진 횟수(스스로 목숨을 끊은 것은 빼고) + 층주의 문으로 처음 올라간 층마다 climb(10)
 *   치른 값 1마다 0.1%, 최대 10% (100에서 찬다) — 잘 싸워 층을 올라간 영혼도, 많이 쓰러진 영혼도 같은 길이로 셈한다
 */
export function atonedPoints(deaths: number, climbs: number, climb = 10): number {
  return Math.max(0, Math.floor(deaths)) + Math.max(0, Math.floor(climbs)) * climb;
}
export function rebirthShare(atoned: number, per = 0.001, max = 0.1): number {
  return Math.min(max, Math.max(0, atoned) * per);
}

// ───────── 169차: 도시별 소매치기 비율 (그 나라 소매치기 통계를 바탕으로) ─────────
/**
 * 거리의 적이 하나 나올 때 그것이 소매치기일 확률. 새 도시에 소매치기를 둘 때는 그 나라 · 도시의 소매치기 통계를 먼저 보고 정한다.
 *   통계 (경찰이 접수한 소매치기, 인구 10만 명당):
 *   · 한국   — 경찰청: 2006년 3,083건 → 2015년 1,401건 (약 2.7건) · 그 뒤로도 줄어드는 쪽 · 지하철 · 취객 '부축빼기'가 남은 수법
 *   · 홍콩   — 홍콩 경찰: 2023년 673건 · 2024년 476건 · 2025년 208건 (약 2.8~6.3건) · 붐비는 쇼핑가 · 지하철에 몰린다
 *   · 방콕   — 태국 경찰은 소매치기만 따로 내지 않는다. 관광 후기 기준 '사기 + 소매치기' 1위(2025)지만 왕궁 · 짜뚜짝 · 차이나타운 · 카오산(옛 시가지)에 몰리고,
 *              게임의 수쿰윗(아속 · 나나 · 프롬퐁)은 그 한복판이 아니다 → 서울 · 홍콩보다 조금 높게, 예전(5~6%)보다는 낮게
 *   · 파리   — 2024년 10월까지 약 4만 5천 건(경찰 집계 보도) · 사람에 대한 폭력 없는 절도 99,110건(내무부 통계국 SSMSI, 1천 명당 47건) → 서울 · 홍콩의 수백 배.
 *              파리에는 방콕식 불량배를 두지 않으므로 '비율' 대신 구역마다 소매치기 몇을 따로 둔다 (PARIS_PICKPOCKETS)
 */
export const PICK_RATE = { seoul: 0.005, hk: 0.01, bkk: 0.025, bkkSoi: 0.03 } as const;
/** 파리 구역 하나에 늘 돌아다니는 소매치기 수 (관광객이 많은 낮에는 PARIS_PICKPOCKETS_DAY) */
export const PARIS_PICKPOCKETS = 3;
export const PARIS_PICKPOCKETS_DAY = 5;
/** 그 구역의 소매치기 확률 — city 없음 = 방콕 · soi = 골목이 많은 사이 구역(shop === false) */
export function pickRate(city: string | undefined, soi: boolean): number {
  if (city === 'seoul') return PICK_RATE.seoul;
  if (city === 'hk') return PICK_RATE.hk;
  if (city === 'paris') return 0; // 파리는 PARIS_PICKPOCKETS 로 따로
  return soi ? PICK_RATE.bkkSoi : PICK_RATE.bkk;
}

// ───────── 172차: 소매치기는 '이벤트' — 거리에 늘 섞여 돌아다니는 적이 아니다 ─────────
/**
 * 밖(현실 거리)에 있는 시간이 이만큼(분, 평균) 쌓일 때마다 한 번: 평범한 차림의 도둑이 다가와 부딪히고 달아난다.
 * 위 PICK_RATE · PARIS_PICKPOCKETS(169차, 거리의 적 가운데 소매치기 몫)는 더는 쓰지 않는다 — 옛 서버 · 옛 기기가 읽을 수 있게 남겨 둔다.
 * 나라 통계 (169차 조사 + 172차 다시 봄):
 *   · 파리 — 여행자 후기 1만 3천여 건 분석(2024.10~2025.11)에서 세계 1위: 절도 언급의 16.5%, '소매치기'라는 말이 나온 후기의 약 30%가 파리.
 *            폭력 없는 절도 1천 명당 약 49건(2023~2025 평균, 프랑스 평균의 5배 넘게) → 가장 잦게. 관광객이 많은 낮에 더
 *   · 방콕 — 같은 분석 4위(사기 · 소매치기 합친 다른 순위에선 1위) · 게임의 수쿰윗은 왕궁 · 차이나타운 한복판이 아니다 → 파리의 약 1/6
 *   · 홍콩 — 경찰 집계 2024년 476건(인구 약 750만, 전년보다 29% 줄어듦) → 방콕의 약 0.4배
 *   · 서울 — 경찰청 2015년 1,401건 뒤로 더 줄어듦, 지하철 집중 단속 2년에 72명 검거 수준 → 가장 드물게
 *   · 뉴욕 (187차) — 같은 여행자 후기 분석 7위(절도 언급의 3.5%, 방콕 4.4%) · 다른 후기 분석의 '소매치기' 언급은 파리의 약 1/8 ·
 *            경찰 집계 지하철 소매치기 큰 절도 2025년 122건으로 줄어듦 → 방콕보다 조금 드물게 (약 50분). 유니언스퀘어 지하철 입구 언저리
 *   · 두바이 (230차) — 두바이 경찰: 절도 인구 10만 명당 22건 → 12.6건(2017) · 구시가 나이프(소매치기가 가장 잦던 곳) 57건(2018) → 7건 ·
 *            JBR을 포함한 두바이 해변 절도 2020년부터 0건(항만 경찰서) → 서울보다도 드물게 (약 240분)
 *   · 바바오요 (311차) — 에콰도르 검찰 2025년 접수: 강도 85,619건 · 절도(hurto, 소매치기 포함) 14,420건(인구 1,810만 → 10만 명당 약 80건) — 몰래 빼 가기보다 대놓고 뺏는 나라.
 *            뺏는 쪽은 거리의 네 무리가 맡으므로 소매치기는 방콕 · 뉴욕보다 드물게 (약 60분)
 * 169차 PICK_RATE의 차이(서울 0.5% : 홍콩 1% : 방콕 2.5~3%)를 그대로 지키고, 파리는 방콕보다 여섯 배쯤 잦게.
 */
export const PICK_EVENT_MIN = { paris: 7, parisNight: 11, bkk: 40, bkkSoi: 34, hk: 100, seoul: 200, nyc: 50, dubai: 240, baba: 60 } as const;
/** 그 구역에서 소매치기 이벤트가 한 번 일어나기까지 평균 몇 분 (city 없음 = 방콕 · soi = 사이 구역) */
export function pickEventMin(city: string | undefined, soi: boolean, night: boolean): number {
  if (city === 'paris') return night ? PICK_EVENT_MIN.parisNight : PICK_EVENT_MIN.paris;
  if (city === 'seoul') return PICK_EVENT_MIN.seoul;
  if (city === 'hk') return PICK_EVENT_MIN.hk;
  if (city === 'nyc') return PICK_EVENT_MIN.nyc; // 187차
  if (city === 'dubai') return PICK_EVENT_MIN.dubai; // 230차
  if (city === 'baba') return PICK_EVENT_MIN.baba; // 311차
  return soi ? PICK_EVENT_MIN.bkkSoi : PICK_EVENT_MIN.bkk;
}
/** 다음 이벤트까지 걸릴 초 — 평균이 위 분인 지수 분포, 너무 잇달아 일어나지 않게 평균의 1/4 아래로는 내려가지 않는다 */
export function pickEventSec(meanMin: number, r: number = Math.random()): number {
  const m = meanMin * 60;
  return Math.max(m * 0.25, -Math.log(1 - Math.min(0.999, Math.max(0, r))) * m);
}

// ───────────────────────── 217차 개편: 영격 · 육격 · 몹 방어 · 피해 감소 ─────────────────────────
/** 몹 방어: 들어가는 피해 = 한 대² ÷ (한 대 + 방어) — 약한 한 대는 거의 안 박히고, 센 한 대는 거의 다 박힌다 */
export function armored(hit: number, armor: number): number { return armor > 0 && hit > 0 ? (hit * hit) / (hit + armor) : hit; }
/** 층마다 보통 몹의 방어 (16층부터는 몹과 함께 자란다) */
export function mobArmor(f: number): number { const k = Math.max(1, Math.round(f)); return k <= MOB_ARMOR.length ? MOB_ARMOR[k - 1] : MOB_ARMOR[MOB_ARMOR.length - 1] * deepGrowth(k) / deepGrowth(MOB_ARMOR.length); }
/** 16층부터 몹이 강해지는 배수 (15층 = 1): 층마다 3% (72층까지) · 2.5% (108층까지) · 2% (그 뒤) */
export function deepGrowth(f: number): number { const k = Math.max(1, Math.round(f)); return k <= DEEP_GROWTH.length ? DEEP_GROWTH[k - 1] : DEEP_GROWTH[DEEP_GROWTH.length - 1] * Math.pow(1.02, k - DEEP_GROWTH.length); }
/** 몹 경험치: 체력 × 0.044 × (1 + 0.06 × (층 − 1)) — 체력에 비례해 어느 층의 어느 몹이든 '들인 시간'만큼 · 깊을수록 조금 더 */
export const XP_PER_HP = 0.044;
export function mobXp(hp: number, f: number): number { return Math.max(1, Math.round(Math.max(0, hp) * XP_PER_HP * (1 + 0.06 * (Math.max(1, f) - 1)))); }
/** 그 층에 맞는 영격이 사냥으로 버는 시간당 경험치 — 필드 보스 · 습격처럼 '몇 분어치'로 주는 몫 */
export function floorXph(f: number): number { const k = Math.max(1, Math.round(f)); return k <= FLOOR_XPH.length ? FLOOR_XPH[k - 1] : FLOOR_XPH[FLOOR_XPH.length - 1] * deepGrowth(k) / deepGrowth(FLOOR_XPH.length); }
/** 파티로 잡으면 한 사람당 경험치 +10% (나 말고 한 명마다 · 229차 넷까지) — 나눠 받아도 덜 줄어든다 */
export function partyXpMul(n: number): number { return 1 + 0.1 * Math.max(0, Math.min(4, n) - 1); } // 229차: 결속 넷까지

/**
 * 육격(몸의 격): 현실의 살아 있는 몸에만. 238차: 12에서 멈췄다 — 251차: 12는 꾸준히 하면 스무 날쯤(합 32,340)
 * 291차 개편 — 현실은 오래 머무는 곳이 아니다: 오르기는 지옥 영격 1~40을 1~12에 몰아(12까지 합 6,020 — 일 · 기부를 섞으면 며칠),
 *   12부터는 하나씩 영격 41 · 42 · 43 …을 올리는 시간만큼 (지옥에서 그 영격에 걸리는 시간 tools/balance/curve217.py T(n) × 현실 시간당 BODY_XPH).
 *   현실 사냥의 몫은 작고(처치 몫의 0.06) 자동 사냥도 없으니 실제로는 지옥보다 훨씬 더디다. 이론상 끝이 없지만 몸이 죽으면 처음부터.
 *   힘은 미묘하게만: 현실의 몸은 지옥보다 훨씬 약하다 — 같은 장비 · 같은 배분이면 12가 11을 두세 대 남기고 이긴다 (tools/balance/body291.py).
 */
export const BODY_LV_MAX = 999;
export const BODY12_NEED: readonly number[] = [180, 260, 340, 420, 500, 580, 640, 700, 760, 800, 840];
/** 291차 현실의 몸이 버는 시간당 육격 경험치 (일 · 기부 · 단련 · 싸움을 섞어 열심히 할 때) — 12 위의 한 단계 값을 정한다 */
export const BODY_XPH = 300;
/** 291차: 오르는 데 걸리는 시간이 맞먹는 지옥 영격 — 1 = 1 · 12 = 40 · 그 위는 하나씩 (13 = 41 · 14 = 42 …). 싸움의 힘과는 상관없다 (현실의 싸움은 육격 그대로) */
export const BODY_EQ12 = 40;
export function bodyEq(lv: number): number { const l = Math.max(1, Math.floor(lv)); return l <= 12 ? 1 + Math.round(((l - 1) * (BODY_EQ12 - 1)) / 11) : BODY_EQ12 + (l - 12); }
/** 291차: 육격으로 받는 몸의 스탯 포인트 — 12까지는 하나에 1 (12면 11) · 12부터는 하나에 2 */
export function bodyPoints(lv: number): number { const l = Math.max(1, Math.floor(lv)); return Math.min(l, 12) - 1 + 2 * Math.max(0, l - 12); }
/** 지옥에서 영격 n → n+1에 걸리는 시간 (curve217.py T(n) 그대로) */
export function hellHours(n: number): number { const k = Math.max(1, Math.floor(n)); return k < 50 ? 2 + 0.26 * k : k < 100 ? 15 + (27.6 * (k - 50)) / 49 : 43 + 3 * Math.floor((k - 100) / 100); }
export function bodyNeed(lv: number): number { const k = Math.max(1, Math.min(BODY_LV_MAX - 1, Math.floor(lv))); return k <= BODY12_NEED.length ? BODY12_NEED[k - 1] : Math.round(BODY_XPH * hellHours(bodyEq(k))); }
export function addBodyExp(lv: number, exp: number, gained: number) {
  let l = Math.max(1, Math.min(BODY_LV_MAX, lv)), e = exp + gained, ups = 0;
  while (l < BODY_LV_MAX && e >= bodyNeed(l)) { e -= bodyNeed(l); l++; ups++; }
  if (l >= BODY_LV_MAX) e = 0;
  return { lv: l, exp: e, ups };
}
/**
 * 291차 거리의 적 세 등급 (현실 · 서버의 거리 적 · 몸이 같은 표를 쓴다):
 *   0 그대로 — 취객 · 불량배 · 소매치기 · 상속자 · 사기꾼 · 빈털터리 (육격 1의 몫)
 *   1 중간 — 강도 · 수금원 · 복서 · 협객 · 아파치 · 금 도둑 · 선동꾼 · 광신도 · 묻지마 · 자경단 · 갱 · 두바이 경비 · 요트 깡패 · 괴이한 싱시 (체력 1.3배 · 한 대 1.25배)
 *   2 센 — 마피아 · 조직 행동대장 (체력 2배 · 한 대 1.7배) — 무리로 덤빈다: 육격 12가 싼 장비면 셋을 못 당하고 · 보통 장비면 반반 · 비싼 장비나 구급상자면 이긴다
 *   (싱시는 하나로도 질겨 중간 등급에: 보통 장비면 지고 · 구급상자 셋이나 비싼 장비면 이긴다). 필드 보스는 그대로
 */
export const GANG_T2: ReadonlySet<string> = new Set(['mafia', 'enforcer']);
export const GANG_T1: ReadonlySet<string> = new Set(['robber', 'collector', 'boxer', 'wuxia', 'apache', 'goldthief', 'agitator', 'zealot', 'psycho', 'vigil', 'crew', 'guard', 'yachtthug', 'singsi']);
export const GANG_MUL: readonly { hp: number; dmg: number }[] = [{ hp: 1, dmg: 1 }, { hp: 1.3, dmg: 1.25 }, { hp: 2, dmg: 1.7 }, { hp: 2.4, dmg: 1.85 }];
/**
 * 311차 바바오요의 네 갱 — 지금까지의 도시 중 가장 세다 (3등급: 체력 2.4배 · 한 대 1.85배). 게임 world.ts 와 서버 StreetSim 이 같은 표를 쓴다.
 *   마체테 = 빠르고 아프다 · 수금원 = 권총 · 창고지기 = 산탄총(느리지만 한 발이 크다) · 지부장 = 기관단총(한 발은 작고 쉴 새 없다 — 둘레의 패거리를 부른다)
 */
export interface BabaFoe { hp: number; dmg: readonly [number, number]; rate: number; speed: number; cash: readonly [number, number]; weapon: string; gun: boolean; share: number }
export const BABA_FOES: Readonly<Record<string, BabaFoe>> = {
  machetero: { hp: 450, dmg: [15, 24], rate: 0.75, speed: 2, cash: [14, 30], weapon: 'machete', gun: false, share: 0.42 },
  cobrador: { hp: 420, dmg: [15, 23], rate: 1.3, speed: 1.8, cash: [26, 60], weapon: 'pistol', gun: true, share: 0.7 },
  bodega: { hp: 510, dmg: [30, 44], rate: 2.1, speed: 1.65, cash: [20, 44], weapon: 'rifle', gun: true, share: 0.9 },
  jefe: { hp: 620, dmg: [9, 14], rate: 0.42, speed: 1.75, cash: [60, 140], weapon: 'smg', gun: true, share: 1 },
};
/** 고르기: 누적 몫 · 지부장은 둘까지 */
export function rollBabaGang(r: number, jefes: number): string { const k = r < BABA_FOES.machetero.share ? 'machetero' : r < BABA_FOES.cobrador.share ? 'cobrador' : r < BABA_FOES.bodega.share ? 'bodega' : 'jefe'; return k === 'jefe' && jefes >= 2 ? 'machetero' : k; }
/** 바바오요 거리의 적 수 (낮 · 밤) · 조용한 곳: 우주새 문 둘레 14칸(밤 10칸) · 낮의 대성당 광장 */
export const BABA_HOSTILES = 14, BABA_CALM_DAY = 14, BABA_CALM_NIGHT = 10;
export function babaCalm(x: number, y: number, door: { i: number; j: number }, plaza: { i0: number; i1: number; j0: number; j1: number } | undefined, night: boolean): boolean {
  if (Math.hypot(x - door.i, y - door.j) <= (night ? BABA_CALM_NIGHT : BABA_CALM_DAY)) return true;
  return !night && !!plaza && x >= plaza.i0 && x <= plaza.i1 + 1 && y >= plaza.j0 && y <= plaza.j1 + 1;
}
export function gangTier(gang: string | undefined | null, weak?: unknown): 0 | 1 | 2 | 3 { return weak || !gang ? 0 : gang in BABA_FOES ? 3 : GANG_T2.has(gang) ? 2 : GANG_T1.has(gang) ? 1 : 0; }
export function gangMul(gang: string | undefined | null, weak?: unknown): { hp: number; dmg: number } { return GANG_MUL[gangTier(gang, weak)]; }
/** 291차 인스턴스의 적: 층마다 1 + 0.25층 (1층 = 0 · 2층 1.25 · 3층 1.5) — 고층일수록 강하다 (지금까지 맞춘 1층은 그대로) */
export const INST_BASE = { hp: 1, dmg: 1 };
export function instFloorMul(floor: number): number { return 1 + 0.25 * Math.max(0, Math.floor(floor)); }
/** 291차 의뢰의 적: 보수(방콕 값으로 맞춘 값)가 클수록 — 1만 2천 바트가 기본 · 제곱근으로 (0.85 ~ 1.8) */
export const JOB_FOE_BASE = 12_000;
export function jobFoeMul(payBkk: number): number { return Math.max(0.85, Math.min(1.8, Math.sqrt(Math.max(0, payBkk) / JOB_FOE_BASE))); }
/** 예전 곡선 (217차 — 238차 전 몸을 옮길 때 그때까지 채운 몫을 재려고만 쓴다) */
export function bodyNeedOld(lv: number): number { const k = Math.max(1, Math.floor(lv)); return k <= BODY_NEED.length ? BODY_NEED[k - 1] : Math.round(BODY_NEED[BODY_NEED.length - 1] * Math.pow(1.01, k - BODY_NEED.length)); }
/** 육격 하나마다: 체력 +22 (영격의 8과 합쳐 30) · 한 대 +1 · 방어 +0.5(guardOf) · 들 수 있는 짐 +2kg · 노동 피로 −3% (30%까지) — 291차: 12가 11을 두세 대 남기고 이길 만큼 (예전 +58 · 1.5 · 1은 여섯 대) */
export const BODY_HP = 22, BODY_HIT = 1, BODY_CARRY = 2, BODY_LABOR = 0.03;

// ───────────────────────── 218차 총기 경제 ─────────────────────────
/**
 * 지옥에서 총은 '유황 낙인 탄'만 쏜다 — 한 발의 피해는 탄의 단계가 정하고(영격 · 힘 · 치명타와 상관없이), 총은 배수만 곱한다.
 * T0 화승총 납탄(219차: 24 → 520 — 수백 년 전 총의 한 발 · 화승총만 쏜다) · T1 1~12층 · T2 13~24층 — 단계 보통 몹 체력의 ⅙ (검토서 7장)
 */
export const ROUND_DMG = [520, 1100, 1800];
/** 219차 화승총: 열에 한둘은 불발 (탄만 사라진다) */
export const MATCH_MISFIRE = 0.15;
/** 산탄: 한 발에 여덟 알 · 1.5칸 안은 다 박히고 멀어질수록 덜 (5칸이면 셋) */
export const PELLETS = 8;
export function pelletsAt(d: number): number { return Math.max(2, Math.min(PELLETS, Math.round(PELLETS - Math.max(0, d - 1.5) * 1.5))); }
/** 총이 사람을 칠 때: 피해 절반, 그리고 한 발이 상대 최대 체력의 2할을 넘지 않는다 */
export const GUN_PVP = 0.5, GUN_PVP_CAP = 0.2;
/** 던지는 것: 화염병(T1) · 파편 수류탄(T2) — 단계 몹 체력의 세 배를 반경 안 모두에게 · 섬광탄은 피해 없이 눈을 멀게 한다 */
export const THROW_DMG = { fire: 19000, frag: 32000, flash: 0 } as const;
export const THROW_RAD = { fire: 2.2, frag: 2.6, flash: 3.2 } as const;
/** 총 · 탄 · 던지는 것은 지옥 상인에게 팔면 산 값의 15%만 */
export const GUN_RESALE = 0.15;

/** 317차 위험한 땅에서 1초에 잃는 체력의 몫 (내 몸 · 권속) — [없음, 화염길, 용암길, 가시밭]. 불길과 용암은 가시밭보다 훨씬 세다 (예전 2.8% · 3.5%). 괴물이 타는 몫은 예전 그대로 (용암으로 꾀어 잡지 않게) */
export const HZ_RATE = [0, 0.055, 0.09, 0.018] as const;
/** 물가: 차가운 물 · 끓는 물 */
export const HZ_SHORE = 0.07, HZ_SHORE_HOT = 0.1;
