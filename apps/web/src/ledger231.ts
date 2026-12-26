/**
 * 231차 검은 장부회 — 현실의 범죄를 쥐고 흔드는 국제 조직.
 *
 * 마피아 사무실(간판 없는 철문)의 사람들은 모두 이 조직원이고, 사무실의 책임자는 언더보스다.
 * 뒤를 봐주는 것은 지옥의 명부국이지만 — 조직원 누구도 그 이름을 입에 올리지 않는다 (대사에도 쓰지 않는다. '장부 위의 장부' 같은 암시만).
 *
 * 가입: 사무실의 언더보스에게 (이번 생의 악업 BL_JOIN_EVIL 이상) · 조직원으로 들어와 지령을 해낼 때마다 오른다.
 * 지령: 가입한 뒤 게임 12일(현실 하루)에 한 번, 내가 있는 도시의 보스가 문자로 — 게임 이틀(현실 네 시간) 안에.
 *   236차: 지령 하나를 내려 보내던 것 → 일감 둘~넷을 한 통에 적어 보낸다 (문자 안의 단추로 고른다 · ledger236.ts). 목록은 게임 하루(현실 두 시간)마다.
 *   표적 습격 · 가게 털기 · 가게 습격 · 상납금 수금 · 서류 가방 운반. 지령을 하는 동안은 대식자가 오지 않는다.
 *   해내면 통장으로 큰돈. 장부는 환생해도 남는다.
 *   234차: 범죄의 순간마다 고른다 — 조직원이라고 악업이 저절로 붙지 않는다 (덮치기 · 털기 · 습격 · 갈취를 고르면 그 범죄의 악업 한 번,
 *   겁만 주거나 · 값을 치르거나 · 귀띔하거나 · 내 돈으로 채우면 악업 없이 — 보수는 조금 덜). 운반 · 해외 배송은 무엇을 나르는지 모르니 악업이 없다.
 * 탈퇴: 가입한 사무실(아무 사무실이든)에서 모두를 쓰러뜨린다 — 그 뒤 현실에서 죽을 때까지 몇 명씩 찾아온다.
 * 실존 인물 · 실제 조직 · 상표는 쓰지 않는다.
 */
import type { Lang } from './i18n.ts';
import { X311 } from './i311.ts'; // 311차 바바오요
import type { DeedKey } from '../../../packages/shared/src/rules.ts';
import { XMI, MI_PAY } from './mafinst.ts'; // 287차 인스턴스 의뢰 셋

export type BlKind = 'hit' | 'steal' | 'raid' | 'collect' | 'courier' | 'abroad' | 'rival' | 'casino' | 'loan'; // 287차 인스턴스 의뢰: 경쟁 사무실 습격 · 도박장 인수 · 사채 사무실 털이
export const BL_KINDS: BlKind[] = ['hit', 'steal', 'raid', 'collect', 'courier', 'abroad'];
export type BlCity = 'bkk' | 'seoul' | 'hk' | 'paris' | 'nyc' | 'dubai' | 'baba';

export interface BlOrder {
  id: string; kind: BlKind;
  /** 지령이 내려진 도시 · 구역(거리) */
  city: BlCity; zid: string;
  at: number; until: number;
  /** 가게 털기 · 습격 · 수금: 그 구역의 건물 번호 · 이름 */
  b?: number; bn?: string;
  /** 287차 인스턴스 의뢰: 간판 이름 번호 · 쓰러뜨린 자 · 끝냈나 · 사채 장부를 태웠나 */
  mi?: { f: number; killed?: Record<string, number>; done?: 1; burn?: 1 };
  /** 표적 습격 · 운반: 누구(역할 번호) · 서 있는 칸 */
  t?: { r: number; i: number; j: number };
  /** 들고 다니는 것 (훔친 물건 이름 · 상납금 봉투 · 서류 가방) — 팔 수 없다 */
  got?: string;
  /** 운반: 사무실에서 가방을 받았나 */
  picked?: boolean;
  /** 표적이 빌어서 놓아줬다 */
  spared?: boolean;
  /** 232차 해외 배송: 행선지 도시 · 그 도시에서 받을 사람이 선 구역 · 넘기는 순간(평온 · 매복 · 가짜) · 싸움을 이겼나 · 보수에 얹는 표값(바트) */
  to?: BlCity; zid2?: string; amb?: 'ok' | 'ambush' | 'betray'; fought?: boolean; fare?: number;
  /** 234차 해외 배송: 화물(겉모습 · 값이 조금씩 다르다 — i234 BL_CARGO_MUL) · 받는 이(거래처 가게 · 길의 조직원) · 거래처 가게 번호 · 이름 */
  cargo?: number; recv?: 'shop' | 'field'; b2?: number; bn2?: string;
  /** 235차 표적의 등급 (0 약함 · 1 보통 · 2 강함 · 3 부하를 거느림) */
  tier?: number;
  /** 236차 목록에 적힌 보수 (그 값 그대로 — 해외 배송은 표값까지 셈한 값) */
  pay?: number;
  /** 234차 범죄의 순간에 고른 것: force 덮침 · scare 겁만 · defend 겁이 안 먹혀 맞섬 · steal 훔침 · paid 값을 치름 · raid 습격 · warn 귀띔 · extort 갈취 · own 내 돈으로 */
  how?: 'force' | 'scare' | 'defend' | 'steal' | 'paid' | 'raid' | 'warn' | 'extort' | 'own';
}
export interface BlState {
  rank: number; ok: number; fail: number;
  joined: number;
  /** 가입한 사무실의 구역 */
  home: string;
  /** 다음 지령이 오는 때 */
  next: number;
  order?: BlOrder;
  /** 236차 문자로 온 일감 목록 (고르면 order가 된다) · on = 접속해 있던 초 · nudged = 재촉했나 */
  offers?: { id: string; at: number; city: BlCity; list: BlOrder[]; on: number; nudged?: boolean };
  /** 236차 연달아 흘려보낸 목록 수 */
  ign?: number;
  /** 236차 쉬는 동안의 회비 — amt 바트 · 보낸 도시 · on = 접속해 있던 초 · n = 찾아올 수금원 수 · warned = 재촉했나 */
  dues?: { amt: number; city: BlCity; at: number; on: number; n?: number; warned?: boolean };
}

/** 가입에 필요한 이번 생의 악업 (275차 값: 중립 NPC 쓰러뜨리기 0.4 · 훔치기 0.6 · 강도 0.8 · 유저 살해 1 · 반격 없는 살해 2) */
export const BL_JOIN_EVIL = 6;
/** 게임 하루 = 현실 두 시간 (clock.ts GAME_SPEED 12) */
export const GAME_DAY_MS = 864e5 / 12;
export const BL_EVERY_MS = 12 * GAME_DAY_MS; // 235차까지의 지령 간격 (236차부터는 ledger236 BL_LIST_EVERY_MS)
export const BL_DUE_MS = 2 * GAME_DAY_MS;
/** 232차 해외 배송은 사흘 (현실 여섯 시간) */
export const BL_DUE_ABROAD_MS = 3 * GAME_DAY_MS;
/** 가입하고 첫 지령까지 (현실 12분) */
export const BL_FIRST_MS = 12 * 60e3;
/** 계급: 조직원 → 행동대장(3) → 언더보스(8) → 보스(15) → 이사(25) → 회장(40) — 해낸 지령 수 */
export const BL_RANK_AT = [0, 3, 8, 15, 25, 40];
export const BL_RANK_MUL = [1, 1.1, 1.2, 1.3, 1.45, 1.6]; // 303차: 계급이 올라도 정해 둔 폭 안에서 (235차 2.1배까지 · 그 전 4.5배까지)
/**
 * 지령 값 (방콕 바트 기준 — 235차: 도시 물가를 곱한다 · i234 DONATE_LOCAL과 같은 배수). 교통비를 쓰고 조금 남는 만큼 — 위험한 일일수록 더.
 *   덮쳐서 해낸 표적(악업 1.2 — 275차: 범죄자 표적은 0)을 면죄부로 지우면(฿6,000) 남는 것이 거의 없다 — 피를 안 보는 길(겁주기 · 값 치르기 · 귀띔 · 내 돈)이 조금 남는다.
 *   303차: 방콕에서 이틀 일해 버는 돈(฿2,900쯤)에 견주어 — 장부회 일은 어느 계급 · 어느 등급이든 ฿5,000 ~ 20,000 (테메나크는 2,000 ~ 15,000)
 *   235차 예전 값: 표적 32,000 · 털기 22,000 · 습격 48,000 · 수금 18,000 · 운반 26,000 · 해외 60,000
 */
export const BL_PAY: Record<BlKind, number> = { hit: 7_500, steal: 6_000, raid: 10_000, collect: 5_000, courier: 5_500, abroad: 9_000, ...MI_PAY }; // 232차 해외 배송 (+ 비행기표 값) · 303차 새 값 (예전: 7,000 · 4,000 · 12,000 · 2,500 · 3,500 · 18,000 · 인스턴스 26,000까지)
/** 303차 장부회 · 테메나크 보수가 넘지 않는 폭 (방콕 바트 — 도시 배수를 곱하기 전) */
export const BL_PAY_RANGE: [number, number] = [5_000, 20_000], TM_PAY_RANGE: [number, number] = [2_000, 15_000];
/** 303차 의뢰 값의 도시 배수 (방콕 1): 그 도시의 하루 품삯과 물가 사이 — 면죄부 값(DONATE_LOCAL · 뉴욕 7배)을 그대로 쓰면 비싼 도시의 의뢰만 도는 게 낫다 */
export const JOB_CITY: Record<BlCity, number> = { bkk: 1, seoul: 2, hk: 2, paris: 3, nyc: 3.5, dubai: 1.5, baba: 1.6 };
export const jobCityMul = (city?: string) => JOB_CITY[city as BlCity] ?? 1;
/** 303차 회비를 셈하는 바탕 (수금 보수를 올려도 회비는 그대로) */
export const BL_DUES_BASE = 2_500;
/** 235차 표적의 등급: 약함(혼자 · 겁 많음) · 보통 · 강함(몸이 단단하고 총이나 도끼) · 부하를 거느림(둘셋) — 오는 몫 · 보수 배수 · 체력 */
export const BL_HIT_P = [0.3, 0.3, 0.2, 0.2], BL_HIT_MUL = [0.7, 1, 1.3, 1.65], BL_HIT_HP = [380, 680, 1450, 820];
/** 235차 가방 운반도 넷에 하나 남짓은 넘기는 순간 다른 조직이 덮친다 */
export const BL_COURIER_AMB = 0.3;
/** 지령 종류마다의 범죄 (231차: 해내면 두 배로 붙었다 → 234차: 범죄를 고른 순간 한 번만 — main blSuccess) */
export const BL_CRIME: Record<BlKind, DeedKey> = { hit: 'rob', steal: 'steal', raid: 'rob', collect: 'extort', courier: 'extort', abroad: 'extort', rival: 'extort', casino: 'extort', loan: 'extort' }; // 287차: 인스턴스 의뢰는 같은 바닥 사람끼리라 악업을 매기지 않는다 (이 값은 쓰지 않는다)
/** 털 가게에서 훔치기 확률 */
export const BL_STEAL_MUL = 1.6;
/** 장부에서 이름을 지운 뒤 — 몇 분마다 · 몇 명 */
export const BL_HUNT_MIN: [number, number] = [6, 12];
export const BL_HUNT_N: [number, number] = [2, 4];
export const BL_ROLES = 6;
/** 275차: 범죄자인 표적 (roles 번호) — 2 다른 조직의 수금책 · 4 장부를 빼돌린 운전기사 · 5 판돈을 들고 튄 브로커: 쳐도 · 쓰러뜨려도 · 그 돈을 주워도 악업 없음 */
export const BL_CRIM_ROLES = new Set([2, 4, 5]);
export const BL_CONTACTS = 5;

export const blRankOf = (ok: number) => { let r = 0; for (let k = 0; k < BL_RANK_AT.length; k++) if (ok >= BL_RANK_AT[k]) r = k; return r; };
export const blPay = (kind: BlKind, rank: number) => Math.round((BL_PAY[kind] * (BL_RANK_MUL[rank] ?? 1)) / 100) * 100;

export interface TBL {
  society: string;
  /** 아래에서 위로: 조직원 · 행동대장 · 언더보스 · 보스 · 이사 · 회장 */
  ranks: string[];
  city: Record<BlCity, string>;
  /** 문자를 보내는 이 */
  bossFrom: string;
  kind: Record<BlKind, string>;
  // ── 사무실 ──
  optAsk: string; optJoin: string; optOrder: string; optDeliver: string; optPick: string; optLeave: string;
  askLines: string[];
  joinNo: { clean: string[]; near: string[] };
  joinRite: string[]; joinSign: string; joinStop: string; joinStopLine: string; joinDone: string[];
  memberGreet: string[]; highGreet: string[];
  noOrder: string[];
  orderRecap: string;
  deliverOk: string[]; deliverOther: string;
  pickLines: string[]; pickGot: string;
  leaveAsk: string[]; leaveElsewhere: string; leaveSure: string; leaveYes: string; leaveNo: string; leaveBack: string[];
  revolt: string[];
  wiped: string; wipedSms: string;
  hunted: string[];
  // ── 지령 문자 ──
  sms: Record<BlKind, string[]>;
  smsTail: string;
  okSms: string[]; okToast: string;
  failSms: string[]; sparedSms: string[];
  promote: string;
  // ── 표적 · 연락책 ──
  roles: string[]; contacts: string[];
  markTag: string; contactTag: string;
  markBark: string[];
  plea: { live: string[]; forgive: string[]; let: string[] };
  pleaGo: string; pleaSpare: string;
  pleaLast: string[]; spareRun: string[];
  // ── 가게 ──
  lootToast: string; lootTag: string;
  collectOpt: string; collectBrowse: string;
  collectPay: string[]; collectBalk: string[]; collectPress: string; collectLeave: string; collectPressed: string[];
  envelope: string; caseName: string;
  contactLines: string[]; contactNoCase: string[];
  raidIn: string[]; raidGuard: string[]; raidDone: string;
  guardTag: string;
  squadBark: string[];
  /** 휴대전화 · 상태 */
  status: string; statusNone: string; dueLeft: string; hours: string;
}

export const XBL: Record<Lang, TBL> = {
  ko: {
    society: '검은 장부회',
    ranks: ['조직원', '행동대장', '언더보스', '보스', '이사', '회장'],
    city: { bkk: '방콕', seoul: '서울', hk: '홍콩', paris: '파리', nyc: '뉴욕', dubai: '두바이', baba: X311.ko.cityShort },
    bossFrom: '{city}의 보스',
    kind: { ...XMI.ko.kind, hit: '표적 습격', steal: '가게 털기', raid: '가게 습격', collect: '상납금 수금', courier: '가방 운반', abroad: '해외 배송' },
    optAsk: '검은 장부회에 대해 묻는다', optJoin: '장부에 이름을 올리고 싶다', optOrder: '지령을 다시 듣는다', optDeliver: '{item} 넘기기', optPick: '서류 가방을 받는다', optLeave: '장부에서 이름을 지운다',
    askLines: [
      '여기 앉은 놈들 다 같은 장부에 적혀 있어. 검은 장부회.',
      '방콕에도, 서울에도, 홍콩에도. 도시가 달라도 장부는 하나야.',
      '우린 훔치고, 걷고, 지워. 그리고 그 값을 장부에 적지.',
      '누가 뒤를 봐주냐고? …장부 위에도 장부가 있다는 것만 알아 둬. 더는 묻지 마.',
      '들어오고 싶으면 손부터 더럽혀 와. 깨끗한 손은 장부가 안 받아.',
    ],
    joinNo: {
      clean: [
        '네 손에선 아직 비누 냄새가 나. 차나 마시고 가.',
        '장부는 착한 사람 이름을 적을 칸이 없어.',
        '농담하지 마. 너 같은 손은 여기 오면 떨기부터 해.',
        '먼저 바깥에서 뭐라도 해 봐. 소문이 여기까지 들리게.',
      ],
      near: [
        '조금 더 더러워져서 와. 아직은 이름을 적기엔 잉크가 아까워.',
        '소문은 들었어. 그런데 그 정도론 장부가 안 펼쳐져.',
        '거의 됐어. 한두 번만 더 손을 써 봐. 그다음에 다시 와.',
        '그 정도 손으론 행동대장 신발 끈도 못 매.',
      ],
    },
    joinRite: [
      '…좋아. 문 잠가.',
      '(언더보스가 서랍에서 검은 가죽 장부를 꺼낸다. 표지에는 아무것도 적혀 있지 않다.)',
      '여기 이름이 한번 적히면 죽어도 안 지워져. 다시 태어나도.',
      '나가는 길은 하나뿐이야. 이 방에 있는 사람을 전부 쓰러뜨리는 것. 그리고 그 뒤로는 평생 등 뒤를 봐야 해.',
    ],
    joinSign: '장부에 이름을 적는다', joinStop: '아직은 아니다', joinStopLine: '현명하네. 다음에 마음 바뀌면 와. 장부는 기다리는 데 익숙해.',
    joinDone: [
      '(펜촉이 종이를 긁는다. 잉크가 이상하게 붉다.)',
      '됐어. 오늘부터 넌 검은 장부회의 조직원이야.',
      '지령은 문자로 가. 네가 있는 도시의 보스가 보낼 거야. 나흘에 한 번쯤.',
      '지령을 하는 동안엔 그 시끄러운 대식자들이 오지 않아. 장부가 알아서 치워 두거든.',
      '해내면 통장에 돈이 들어가. 못 하면… 다음엔 하면 돼. 너무 자주 못 하진 말고.',
    ],
    memberGreet: [
      '왔어? 앉아. 문은 닫고.',
      '얼굴 좋아 보이네. 장부엔 네 이름 옆에 별이 하나 더 붙었어.',
      '조용히 들어와. 오늘은 손님이 있어.',
      '네 소문 들었어. 보스가 웃더라. 보스가 웃는 거 흔치 않아.',
      '커피? 아니면 바로 일 얘기?',
    ],
    highGreet: [
      '오셨습니까. 자리 비워 두었습니다.',
      '말씀만 하십시오. 애들은 다 밖으로 내보낼까요?',
      '장부 위쪽 분이 이 누추한 데를 다… 차 내오겠습니다.',
    ],
    noOrder: ['지령은 아직이야. 보스가 문자 보낼 때까지 조용히 있어.', '오늘은 할 일 없어. 술이나 한잔하든가.', '조급해하지 마. 장부는 서두르는 놈을 싫어해.'],
    orderRecap: '지금 네 지령은 — {what}. 기한은 {left}.',
    deliverOk: ['(언더보스가 물건을 받아 무게를 가늠하더니 서랍에 넣는다.)', '좋아. 장부에 적어 둘게.', '보스한테 바로 올릴게. 돈은 금방 들어가.'],
    deliverOther: '그건 {city} 쪽 일이야. 거기 사무실에 넘겨.',
    pickLines: ['(언더보스가 책상 밑에서 봉인된 서류 가방을 꺼낸다. 손잡이에 검은 끈이 묶여 있다.)', '열지 마. 무게도 궁금해하지 말고.', '받을 사람은 문자에 적힌 대로야. 다른 사람한텐 절대 안 돼.'],
    pickGot: '봉인된 서류 가방을 받았다.',
    leaveElsewhere: '이름은 올린 사무실에서만 지울 수 있어. {area} 사무실로 가. …갈 수 있다면.',
    leaveAsk: ['…방금 뭐라고 했어?', '장부에서 이름을 지우겠다고?', '지우는 방법은 하나뿐이라고 처음에 말했지.'],
    leaveSure: '정말로 이름을 지울 건가? (이 방의 모두와 싸운다 · 그 뒤로 현실에서 죽을 때까지 쫓긴다)', leaveYes: '지운다', leaveNo: '없던 말로 한다',
    leaveBack: ['그래. 못 들은 걸로 할게.', '술 취한 걸로 해 두지. 다음엔 없어.', '현명해. 오늘은 네 이름에 줄을 긋지 않을게.'],
    revolt: ['문 잠가!', '장부에서 이름 지우는 값, 오늘 받아 간다.', '배신자는 잉크 대신 피로 지워.', '여기서 나가는 건 하나뿐이야.', '보스한테 연락해!'],
    wiped: '사무실이 조용해졌다. 검은 장부의 내 이름 위에 붉은 줄이 그어졌다.',
    wipedSms: '장부는 잊지 않는다.',
    hunted: ['장부에서 지운 이름은 피로 다시 쓴다.', '찾았다. 배신자.', '보스가 안부 전하래.', '이름을 지웠으면 숨도 지워야지.', '도망은 끝났어.', '네 이름에 줄 그은 값, 받으러 왔다.'],
    sms: {
      ...XMI.ko.sms,
      hit: [
        '{area}에 {who}이(가) 있다. 오늘 안에 바닥에 눕혀. {due} 안에. 보수 {pay}.',
        '{who}. {area} 근처를 어슬렁거린다. 입이 가벼운 놈이야. 다물게 해. {due}. {pay}.',
        '일이다. {area}, {who}. 쓰러뜨리기만 하면 돼. 죽일 필요는 없고. {due} 안에 {pay}.',
      ],
      steal: [
        '{area}의 「{shop}」. 거기서 뭐든 하나 들고 나와. 사무실로 가져와. 팔 생각은 마. {due}. {pay}.',
        '「{shop}」 주인이 우리 말을 안 들어. 선반에서 하나 집어 와서 사무실에 놓고 가. {due} 안에. {pay}.',
        '{area} 「{shop}」. 손버릇 좋다며. 하나만. 사무실로. {due}. {pay}.',
      ],
      raid: [
        '{area}의 「{shop}」을(를) 엎어. 안에 있는 놈들 다 바닥에. {due} 안에. {pay}.',
        '「{shop}」이(가) 경비를 붙였다더라. 경비째로 눕혀. {due}. {pay}.',
        '{area} 「{shop}」. 오늘 문 닫게 만들어. 안에 든 사람 전부. {due} 안에 {pay}.',
      ],
      collect: [
        '{area}의 「{shop}」. 이번 달 몫이 안 들어왔다. 걷어서 사무실로. {due}. {pay}.',
        '「{shop}」 주인한테 장부 얘기 해. 봉투 받아서 사무실에 넘겨. {due} 안에. {pay}.',
        '{area} 「{shop}」. 상납금 수금. 공손하게, 안 되면 덜 공손하게. {due}. {pay}.',
      ],
      courier: [
        '사무실에서 가방 받아서 {area}의 {who}에게 넘겨. 열지 마. {due}. {pay}.',
        '서류 가방 하나. 사무실에서 받아 {area}, {who}. 그 사람 말고는 안 돼. {due} 안에 {pay}.',
        '심부름이다. 사무실 → {area}의 {who}. 가방은 봉인돼 있어. 그대로 넘겨. {due}. {pay}.',
      ],
      abroad: [
        '사무실에서 물건 하나 받아서 {dest}(으)로 날라. 비행기표는 네 돈으로 사. 받을 사람은 도착하면 그쪽 보스가 알려 준다. {due} 안에. 보수 {pay}.',
        '해외 일이다. 사무실의 물건을 {dest}까지. 공항 카운터에서 표 끊고, 세관에선 웃어. {due}. {pay}.',
        '{dest} 쪽에서 물건을 기다린다. 사무실에서 받아 비행기로. 열어 보지 마. {due} 안에 {pay}.',
      ],
    },
    smsTail: '— 검은 장부',
    okSms: ['잘했다. {pay} 넣었다. 통장 봐.', '장부에 적었다. {pay}. 다음에도 이렇게.', '깔끔하더군. {pay} 보냈다.', '보스가 만족했다. {pay}. 입은 다물고.'],
    okToast: '지령 완료 · {pay} 입금 ({bank})',
    failSms: ['기한 지났다. 이번 건은 장부에서 뺀다. 다음엔 늦지 마.', '실망이다. 다음 지령은 놓치지 마.', '못 했으면 못 했다고 해. 늦는 건 더 나빠.'],
    sparedSms: ['놓아줬다고? 장부는 자비를 적는 칸이 없어. 이번 건은 없던 걸로 한다.', '마음이 약하군. 다음엔 그 마음, 집에 두고 나와.', '그놈이 벌써 도시를 떴더라. 이번 보수는 없다.'],
    promote: '장부의 네 이름 옆 칸이 바뀌었다. 이제부터 넌 {rank}이다.',
    roles: ['은테 안경을 쓴 회계사', '빚을 안 갚는 수입 업자', '다른 조직의 수금책', '입이 가벼운 목격자', '장부를 빼돌린 운전기사', '판돈을 들고 튄 브로커'],
    contacts: ['빨간 우산을 든 남자', '신문을 거꾸로 든 여자', '조끼를 입은 늙은 기사', '작은 개를 안은 여자', '검은 모자를 쓴 학생'],
    markTag: '표적', contactTag: '연락책',
    markBark: ['뭐, 뭐야 당신!', '장부회에서 보냈군…', '나는 아무것도 몰라!', '돈은 다음 주에 준다니까!', '살려 줘, 누가 좀!'],
    plea: {
      live: ['살려 주세요… 제발, 딸이 있어요.', '죽이지 마세요. 뭐든 할게요.', '살려만 주면 도시를 뜰게요. 오늘 밤에.', '숨이… 살려 주세요.', '부탁이에요, 한 번만 살려 주세요.'],
      forgive: ['용서해 주세요. 다시는 안 그럴게요.', '잘못했습니다. 장부에 다 갚을게요.', '용서해 주세요… 저도 시킨 대로 했을 뿐이에요.', '한 번만 용서해 주세요. 무릎이라도 꿇을게요.', '제가 미쳤었어요. 용서해 주세요.'],
      let: ['보내 주세요. 아무 말도 안 할게요.', '그냥 보내 줘요. 당신 얼굴 못 봤어요.', '가게 해 주세요. 다신 이 동네에 안 나타날게요.', '보내 주세요… 경찰한테도 안 가요.', '놓아줘요. 오늘 일은 잊을게요.'],
    },
    pleaGo: '끝까지 한다', pleaSpare: '놓아준다',
    pleaLast: ['아, 안 돼…', '(마지막 숨이 새어 나간다.)', '장부… 장부가 뭐라고…', '…', '젠장.'],
    spareRun: ['고, 고맙습니다!', '(돌아보지도 않고 달아난다.)', '평생 안 잊을게요!', '살았다…!'],
    lootToast: '{item}을(를) 챙겼다 — 장부회 몫. 팔 수 없다. 사무실에 넘긴다.',
    lootTag: '장부회 몫',
    collectOpt: '검은 장부회에서 왔다고 한다', collectBrowse: '그냥 물건을 본다',
    collectPay: ['(주인의 얼굴이 하얗게 질린다. 계산대 밑에서 두툼한 봉투가 나온다.)', '…이번 달 것까지 다 들었어요. 세어 보지 마세요, 맞아요.', '알았어요, 알았어. 여기요. 그러니까 조용히 가 줘요.', '(봉투를 내미는 손이 떨린다.) 다음 달엔 조금만… 아니에요.'],
    collectBalk: ['…이번 달은 못 내요. 장사가 안 돼서요.', '우린 이미 다른 데 내고 있어요.', '경찰 부를 거예요. 진짜로요.', '돈 없어요. 진짜 없어요.'],
    collectPress: '조금 겁을 준다', collectLeave: '그냥 나간다',
    collectPressed: ['(계산대를 손바닥으로 내리친다. 진열대의 병들이 흔들린다.)', '아, 알았어요! 여기 있어요! 다 가져가요!', '(주인이 금고에서 봉투를 꺼내 내민다.)'],
    envelope: '「{shop}」의 상납금 봉투', caseName: '봉인된 서류 가방',
    contactLines: ['(연락책이 가방을 받아 들고 끈을 확인한다.)', '수고했어. 장부에 적어 두라고 전해.', '아무도 안 따라왔지? 좋아. 이제 각자 갈 길.'],
    contactNoCase: ['가방은? …없으면 말 걸지 마.', '나 아무것도 기다리는 거 없는데요.', '사무실부터 들렀다 와.'],
    raidIn: ['또 왔어? 이번엔 경비가 있어!', '저놈이다! 장부회 놈!', '(주인이 계산대 뒤로 숨는다.)', '경비! 경비!'],
    raidGuard: ['여긴 우리가 지킨다.', '돈 받은 만큼은 한다.', '사장님 뒤로 물러나세요!', '장부회든 뭐든.'],
    raidDone: '가게 안이 조용해졌다. 지령 완료.',
    guardTag: '가게 경비',
    squadBark: ['찾았다.', '장부가 너를 기억한다.', '배신자.', '보스가 안부 전하래.', '여기서 끝이야.'],
    status: '{society} · {rank}', statusNone: '지령 없음', dueLeft: '{h}시간 {m}분 남음', hours: '{h}시간',
  },
  th: {
    society: 'สมาคมบัญชีดำ',
    ranks: ['สมาชิก', 'หัวหน้าหน่วย', 'อันเดอร์บอส', 'บอส', 'กรรมการ', 'ประธาน'],
    city: { bkk: 'กรุงเทพฯ', seoul: 'โซล', hk: 'ฮ่องกง', paris: 'ปารีส', nyc: 'นิวยอร์ก', dubai: 'ดูไบ', baba: X311.th.cityShort },
    bossFrom: 'บอสแห่ง{city}',
    kind: { ...XMI.th.kind, hit: 'จัดการเป้าหมาย', steal: 'ขโมยของจากร้าน', raid: 'บุกร้าน', collect: 'เก็บค่าคุ้มครอง', courier: 'ส่งกระเป๋า', abroad: 'ส่งของข้ามประเทศ' },
    optAsk: 'ถามเรื่องสมาคมบัญชีดำ', optJoin: 'อยากให้จดชื่อลงบัญชี', optOrder: 'ฟังคำสั่งอีกครั้ง', optDeliver: 'ส่ง{item}', optPick: 'รับกระเป๋าเอกสาร', optLeave: 'ลบชื่อออกจากบัญชี',
    askLines: [
      'พวกที่นั่งอยู่ที่นี่ ชื่ออยู่ในบัญชีเล่มเดียวกันหมด สมาคมบัญชีดำ',
      'กรุงเทพฯ โซล ฮ่องกง เมืองต่างกันแต่บัญชีมีเล่มเดียว',
      'เราขโมย เราเก็บเงิน เราลบ แล้วจดราคาลงบัญชี',
      'ใครหนุนหลังเหรอ …รู้ไว้แค่ว่าเหนือบัญชีก็ยังมีบัญชีอีกเล่ม อย่าถามมากกว่านี้',
      'อยากเข้าก็ไปทำมือให้สกปรกมาก่อน มือสะอาดบัญชีไม่รับ',
    ],
    joinNo: {
      clean: ['มือนายยังมีกลิ่นสบู่อยู่เลย ดื่มชาแล้วกลับไปเถอะ', 'บัญชีไม่มีช่องให้จดชื่อคนดี', 'อย่าล้อเล่น มือแบบนี้มาถึงก็สั่นก่อนแล้ว', 'ไปทำอะไรข้างนอกมาก่อน ให้ข่าวลือมาถึงที่นี่'],
      near: ['ไปให้สกปรกกว่านี้อีกหน่อย ตอนนี้จดชื่อยังเปลืองหมึก', 'ได้ยินข่าวลืออยู่ แต่แค่นั้นบัญชียังไม่เปิด', 'เกือบแล้ว ลงมืออีกสักครั้งสองครั้งแล้วค่อยมาใหม่', 'มือแค่นี้ ผูกเชือกรองเท้าให้หัวหน้าหน่วยยังไม่ได้เลย'],
    },
    joinRite: [
      '…ก็ได้ ล็อกประตู',
      '(อันเดอร์บอสหยิบบัญชีหนังสีดำออกจากลิ้นชัก บนปกไม่มีอะไรเขียนไว้)',
      'ชื่อที่จดลงไปแล้ว ตายก็ไม่หาย เกิดใหม่ก็ไม่หาย',
      'ทางออกมีทางเดียว คือล้มทุกคนในห้องนี้ให้หมด แล้วหลังจากนั้นก็ต้องคอยระวังหลังไปตลอดชีวิต',
    ],
    joinSign: 'จดชื่อลงบัญชี', joinStop: 'ยังก่อน', joinStopLine: 'ฉลาดดี เปลี่ยนใจเมื่อไหร่ก็มา บัญชีชินกับการรอ',
    joinDone: [
      '(ปลายปากกาขูดกระดาษ หมึกแดงอย่างประหลาด)',
      'เรียบร้อย ตั้งแต่วันนี้นายเป็นสมาชิกสมาคมบัญชีดำ',
      'นายจะได้รับคำสั่งทางข้อความ บอสของเมืองที่นายอยู่จะส่งให้ ราว ๆ สี่วันต่อครั้ง',
      'ระหว่างทำตามคำสั่ง พวกผู้กลืนกินที่ชอบส่งเสียงเอะอะจะไม่มา บัญชีเก็บกวาดไว้ให้แล้ว',
      'ทำสำเร็จเงินเข้าบัญชีธนาคาร ทำไม่ได้… ครั้งหน้าก็ทำ แต่อย่าพลาดบ่อย',
    ],
    memberGreet: ['มาแล้วเหรอ นั่งสิ ปิดประตูด้วย', 'สีหน้าดูดีขึ้นนะ ข้างชื่อนายในบัญชีมีดาวเพิ่มอีกดวงแล้ว', 'เข้ามาเงียบ ๆ วันนี้มีแขก', 'ได้ยินข่าวนายแล้ว บอสยิ้มเลย บอสไม่ค่อยยิ้มนะ', 'กาแฟไหม หรือคุยงานเลย'],
    highGreet: ['มาแล้วหรือครับ เว้นที่ไว้ให้แล้ว', 'สั่งมาได้เลยครับ ให้เด็ก ๆ ออกไปข้างนอกไหม', 'ท่านจากบัญชีชั้นบนมาถึงที่ซอมซ่อแบบนี้… เดี๋ยวชงชาให้ครับ'],
    noOrder: ['ยังไม่มีคำสั่ง อยู่เงียบ ๆ ไปจนกว่าบอสจะส่งข้อความ', 'วันนี้ไม่มีงาน ไปดื่มสักแก้วก็ได้', 'อย่าใจร้อน บัญชีไม่ชอบคนรีบ'],
    orderRecap: 'คำสั่งตอนนี้ของนายคือ — {what} เหลือเวลา {left}',
    deliverOk: ['(อันเดอร์บอสรับของมาชั่งน้ำหนักในมือแล้วใส่ลิ้นชัก)', 'ดี จะจดลงบัญชีไว้', 'จะส่งขึ้นไปให้บอสเลย เงินเข้าเร็ว ๆ นี้'],
    deliverOther: 'นั่นงานฝั่ง{city} ไปส่งที่สำนักงานที่นั่น',
    pickLines: ['(อันเดอร์บอสหยิบกระเป๋าเอกสารที่ปิดผนึกออกมาจากใต้โต๊ะ ที่หูจับผูกเชือกสีดำไว้)', 'ห้ามเปิด ห้ามสงสัยว่ามันหนักแค่ไหนด้วย', 'คนรับตามที่เขียนในข้อความ ห้ามให้คนอื่นเด็ดขาด'],
    pickGot: 'ได้รับกระเป๋าเอกสารที่ปิดผนึกแล้ว',
    leaveElsewhere: 'ลบชื่อได้เฉพาะที่สำนักงานที่จดชื่อไว้ ไปที่สำนักงาน{area} …ถ้าไปถึงนะ',
    leaveAsk: ['…เมื่อกี้ว่าไงนะ', 'จะลบชื่อออกจากบัญชีงั้นเหรอ', 'บอกแล้วตั้งแต่แรกว่าวิธีลบมีทางเดียว'],
    leaveSure: 'จะลบชื่อจริงหรือ (ต้องสู้กับทุกคนในห้องนี้ · หลังจากนั้นจะถูกตามล่าในโลกจริงจนกว่าจะตาย)', leaveYes: 'ลบ', leaveNo: 'ถือว่าไม่ได้พูด',
    leaveBack: ['ได้ ถือว่าไม่ได้ยิน', 'ถือว่าเมานะ ครั้งหน้าไม่มีอีก', 'ฉลาดดี วันนี้จะไม่ขีดฆ่าชื่อนาย'],
    revolt: ['ล็อกประตู!', 'ค่าลบชื่อออกจากบัญชี วันนี้จะเก็บให้หมด', 'คนทรยศต้องลบด้วยเลือดแทนหมึก', 'ทางออกจากที่นี่มีทางเดียว', 'โทรหาบอส!'],
    wiped: 'สำนักงานเงียบลง เหนือชื่อของเราในบัญชีดำมีเส้นแดงขีดทับแล้ว',
    wipedSms: 'บัญชีไม่ลืม',
    hunted: ['ชื่อที่ลบออกจากบัญชี จะเขียนใหม่ด้วยเลือด', 'เจอแล้ว ไอ้คนทรยศ', 'บอสฝากถามข่าว', 'ลบชื่อแล้วก็ต้องลบลมหายใจด้วย', 'หนีมาพอแล้ว', 'มาเก็บค่าขีดฆ่าชื่อแก'],
    sms: {
      ...XMI.th.sms,
      hit: ['ที่ {area} มี {who} อยู่ จัดให้หมอบภายในวันนี้ มีเวลา {due} ค่าจ้าง {pay}', '{who} เดินแถว{area} ปากโป้ง ทำให้หุบปาก {due} {pay}', 'มีงาน {area} {who} แค่ล้มก็พอ ไม่ต้องฆ่า ภายใน{due} {pay}'],
      steal: ['ร้าน「{shop}」ที่{area} หยิบอะไรออกมาสักชิ้น เอามาที่สำนักงาน อย่าคิดขาย {due} {pay}', 'เจ้าของ「{shop}」ไม่ฟังเรา หยิบจากชั้นมาสักชิ้นแล้ววางไว้ที่สำนักงาน ภายใน{due} {pay}', '{area}「{shop}」 ได้ยินว่ามือไว ชิ้นเดียว ส่งสำนักงาน {due} {pay}'],
      raid: ['บุกถล่ม「{shop}」ที่{area} ล้มทุกคนในร้านให้หมด ภายใน{due} {pay}', 'ได้ยินว่า「{shop}」จ้างยาม ล้มยามไปด้วย {due} {pay}', '{area}「{shop}」 วันนี้ต้องทำให้ร้านปิดให้ได้ จัดการทุกคนข้างใน ภายใน{due} {pay}'],
      collect: ['「{shop}」ที่{area} ส่วนของเดือนนี้ยังไม่เข้า เก็บมาส่งสำนักงาน {due} {pay}', 'คุยเรื่องบัญชีกับเจ้าของ「{shop}」 รับซองแล้วส่งสำนักงาน ภายใน{due} {pay}', '{area}「{shop}」 เก็บค่าคุ้มครอง สุภาพไว้ก่อน ไม่ได้ก็สุภาพน้อยลง {due} {pay}'],
      courier: ['รับกระเป๋าที่สำนักงานแล้วส่งให้{who}ที่{area} ห้ามเปิด {due} {pay}', 'กระเป๋าเอกสารหนึ่งใบ รับที่สำนักงานแล้วไปที่ {area} ส่งให้ {who} เท่านั้น ภายใน {due} ค่าจ้าง {pay}', 'งานส่งของ สำนักงาน → {who}ที่{area} กระเป๋าปิดผนึกไว้ ส่งตามนั้น {due} {pay}'],
      abroad: ['รับของชิ้นหนึ่งจากสำนักงานแล้วเอาไปส่งที่ {dest} ค่าตั๋วเครื่องบินแกออกเอง พอไปถึง บอสที่นั่นจะบอกว่าต้องส่งให้ใคร ให้ทันภายใน {due} ค่าจ้าง {pay}', 'งานต่างประเทศ เอาของจากสำนักงานไปส่งที่ {dest} ซื้อตั๋วที่เคาน์เตอร์สนามบิน ที่ศุลกากรก็ยิ้มไว้ {due} {pay}', 'ทาง{dest}รอของอยู่ รับที่สำนักงานแล้วไปทางเครื่องบิน ห้ามเปิดดู ภายใน{due} {pay}'],
    },
    smsTail: '— บัญชีดำ',
    okSms: ['ทำได้ดี โอน {pay} แล้ว ดูบัญชี', 'จดลงบัญชีแล้ว {pay} ครั้งหน้าก็แบบนี้', 'เรียบร้อยดี ส่ง {pay} แล้ว', 'บอสพอใจ {pay} ปิดปากไว้'],
    okToast: 'คำสั่งสำเร็จ · โอน {pay} เข้า ({bank})',
    failSms: ['เลยกำหนดแล้ว งานนี้ตัดออกจากบัญชี ครั้งหน้าอย่าช้า', 'ผิดหวัง คำสั่งหน้าอย่าพลาด', 'ทำไม่ได้ก็บอกว่าทำไม่ได้ ช้ายิ่งแย่'],
    sparedSms: ['ปล่อยไปงั้นเหรอ บัญชีไม่มีช่องจดความเมตตา งานนี้ถือว่าไม่เคยมี', 'ใจอ่อนนะ คราวหน้าทิ้งใจนั้นไว้ที่บ้าน', 'มันออกจากเมืองไปแล้ว ค่าจ้างงานนี้ไม่มี'],
    promote: 'ช่องข้างชื่อในบัญชีเปลี่ยนแล้ว ตั้งแต่นี้นายคือ{rank}',
    roles: ['นักบัญชีแว่นกรอบเงิน', 'พ่อค้านำเข้าที่ไม่ยอมใช้หนี้', 'คนเก็บเงินของแก๊งอื่น', 'พยานปากโป้ง', 'คนขับรถที่แอบเอาสมุดบัญชีไป', 'นายหน้าที่หอบเงินพนันหนี'],
    contacts: ['ผู้ชายถือร่มสีแดง', 'ผู้หญิงถือหนังสือพิมพ์กลับหัว', 'คนขับแก่ ๆ ใส่เสื้อกั๊ก', 'ผู้หญิงอุ้มหมาตัวเล็ก', 'นักเรียนใส่หมวกดำ'],
    markTag: 'เป้าหมาย', contactTag: 'คนประสานงาน',
    markBark: ['อะ อะไรของแก!', 'สมาคมส่งมาสินะ…', 'ฉันไม่รู้อะไรทั้งนั้น!', 'บอกแล้วว่าอาทิตย์หน้าจะจ่าย!', 'ช่วยด้วย ใครก็ได้!'],
    plea: {
      live: ['ไว้ชีวิตด้วย… ได้โปรด ฉันมีลูกสาว', 'อย่าฆ่าเลย ให้ทำอะไรก็ได้', 'ไว้ชีวิตแล้วจะออกจากเมืองคืนนี้เลย', 'หายใจไม่… ไว้ชีวิตด้วย', 'ขอร้อง ไว้ชีวิตสักครั้ง'],
      forgive: ['ยกโทษให้ด้วย จะไม่ทำอีกแล้ว', 'ฉันผิดไปแล้ว จะชดใช้หนี้ในบัญชีให้ครบเลย', 'ยกโทษให้เถอะ… ฉันก็แค่ทำตามที่สั่ง', 'ยกโทษให้สักครั้ง จะคุกเข่าให้ก็ได้', 'ตอนนั้นฉันบ้าไปแล้ว ยกโทษให้ด้วย'],
      let: ['ปล่อยไปเถอะ จะไม่พูดอะไรเลย', 'ปล่อยไปเถอะ ไม่เห็นหน้าคุณเลย', 'ให้ไปเถอะ จะไม่โผล่มาแถวนี้อีก', 'ปล่อยไป… จะไม่ไปหาตำรวจด้วย', 'ปล่อยฉันไปเถอะ ฉันจะลืมเรื่องวันนี้ให้หมด'],
    },
    pleaGo: 'ทำให้จบ', pleaSpare: 'ปล่อยไป',
    pleaLast: ['ไม่ ไม่นะ…', '(ลมหายใจเฮือกสุดท้ายแผ่วออกมา)', 'บัญชี… บัญชีมันอะไรนักหนา…', '…', 'บ้าเอ๊ย'],
    spareRun: ['ขะ ขอบคุณ!', '(วิ่งหนีไปโดยไม่หันกลับมา)', 'จะไม่ลืมไปตลอดชีวิต!', 'รอดแล้ว…!'],
    lootToast: 'ได้{item}มาแล้ว — ส่วนของสมาคม ขายไม่ได้ ต้องส่งสำนักงาน',
    lootTag: 'ส่วนของสมาคม',
    collectOpt: 'บอกว่ามาจากสมาคมบัญชีดำ', collectBrowse: 'ดูของเฉย ๆ',
    collectPay: ['(หน้าเจ้าของร้านซีดเผือด ซองหนา ๆ โผล่ออกมาจากใต้เคาน์เตอร์)', '…รวมของเดือนนี้ไว้ด้วยแล้วนะ ครบแน่นอน ไม่ต้องนับหรอก', 'รู้แล้ว รู้แล้ว นี่ไง แล้วไปเงียบ ๆ นะ', '(มือที่ยื่นซองสั่น) เดือนหน้าขอน้อยลงหน่อย… ไม่ ไม่มีอะไร'],
    collectBalk: ['…เดือนนี้จ่ายไม่ได้ ขายไม่ดีเลย', 'เราจ่ายที่อื่นอยู่แล้ว', 'จะเรียกตำรวจนะ จริง ๆ', 'ไม่มีเงิน ไม่มีจริง ๆ'],
    collectPress: 'ขู่สักหน่อย', collectLeave: 'ออกไปเฉย ๆ',
    collectPressed: ['(ตบเคาน์เตอร์แรง ๆ ขวดบนชั้นสั่นไหว)', 'ระ รู้แล้ว! นี่! เอาไปให้หมด!', '(เจ้าของร้านหยิบซองออกจากตู้เซฟยื่นให้)'],
    envelope: 'ซองค่าคุ้มครองของ「{shop}」', caseName: 'กระเป๋าเอกสารปิดผนึก',
    contactLines: ['(คนประสานงานรับกระเป๋าไปตรวจดูเชือก)', 'ขอบใจ บอกให้จดลงบัญชีด้วย', 'ไม่มีใครตามมาใช่ไหม ดี ต่างคนต่างไป'],
    contactNoCase: ['กระเป๋าล่ะ …ไม่มีก็อย่ามาคุย', 'ฉันไม่ได้รออะไรนะ', 'ไปแวะสำนักงานก่อน'],
    raidIn: ['มาอีกแล้วเหรอ ครั้งนี้มียามนะ!', 'นั่นไง! ไอ้พวกสมาคม!', '(เจ้าของร้านหลบไปหลังเคาน์เตอร์)', 'ยาม! ยาม!'],
    raidGuard: ['ที่นี่เราดูแลเอง', 'ได้เงินมาเท่าไหร่ก็ทำเท่านั้น', 'เถ้าแก่ถอยไปข้างหลัง!', 'สมาคมหรืออะไรก็ช่าง'],
    raidDone: 'ในร้านเงียบลงแล้ว คำสั่งสำเร็จ',
    guardTag: 'ยามร้าน',
    squadBark: ['เจอแล้ว', 'บัญชีจำแกได้', 'ไอ้คนทรยศ', 'บอสฝากถามข่าว', 'จบที่นี่'],
    status: '{society} · {rank}', statusNone: 'ไม่มีคำสั่ง', dueLeft: 'เหลือ {h} ชม. {m} นาที', hours: '{h} ชั่วโมง',
  },
  en: {
    society: 'the Black Ledger',
    ranks: ['Member', 'Field Captain', 'Underboss', 'Boss', 'Director', 'Chairman'],
    city: { bkk: 'Bangkok', seoul: 'Seoul', hk: 'Hong Kong', paris: 'Paris', nyc: 'New York', dubai: 'Dubai', baba: X311.en.cityShort },
    bossFrom: 'The {city} Boss',
    kind: { ...XMI.en.kind, hit: 'Hit', steal: 'Shoplifting', raid: 'Shop raid', collect: 'Collect protection money', courier: 'Case run', abroad: 'Overseas delivery' },
    optAsk: 'Ask about the Black Ledger', optJoin: 'Ask to have your name written in the ledger', optOrder: 'Hear the order again', optDeliver: 'Hand over {item}', optPick: 'Take the document case', optLeave: 'Strike your name from the ledger',
    askLines: [
      'Everyone sitting here is written in the same ledger. The Black Ledger.',
      'Bangkok, Seoul, Hong Kong. Different cities, one ledger.',
      'We take, we collect, we erase. And we write the price in the ledger.',
      'Who backs us? …Just know there’s a ledger above the ledger. Don’t ask more than that.',
      'Want in? Get your hands dirty first. The ledger doesn’t take clean hands.',
    ],
    joinNo: {
      clean: ['Your hands still smell of soap. Have some tea and go.', 'The ledger has no column for good people.', 'Don’t joke. Hands like yours start shaking the moment they walk in.', 'Do something out there first. Let the rumor reach this room.'],
      near: ['Come back a little dirtier. Right now your name isn’t worth the ink.', 'I’ve heard the rumors. Not enough to open the ledger.', 'Almost. Use your hands once or twice more, then come back.', 'With hands like that you couldn’t tie a captain’s shoelaces.'],
    },
    joinRite: [
      '…Fine. Lock the door.',
      '(The underboss takes a black leather ledger from the drawer. Nothing is written on the cover.)',
      'Once a name is written here, it doesn’t come off. Not when you die. Not when you’re born again.',
      'There’s only one way out: put everyone in this room on the floor. And after that, you watch your back for the rest of your life.',
    ],
    joinSign: 'Write your name in the ledger', joinStop: 'Not yet', joinStopLine: 'Smart. Come back if you change your mind. The ledger is used to waiting.',
    joinDone: [
      '(The nib scratches across the page. The ink is a strange red.)',
      'Done. From today you’re a member of the Black Ledger.',
      'Orders come by text. The boss of whatever city you’re in will send them. About once every four days.',
      'While you’re on an order, those noisy Devourers won’t come. The ledger clears them out of the way.',
      'Get it done and money lands in your bank. Miss it… then do the next one. Just don’t miss too often.',
    ],
    memberGreet: ['You’re here? Sit. Close the door.', 'You look well. There’s another star next to your name in the ledger.', 'Come in quietly. We have a guest today.', 'Heard about you. The boss smiled. The boss doesn’t smile much.', 'Coffee? Or straight to business?'],
    highGreet: ['You came, sir. I kept your seat free.', 'Just say the word. Shall I send the boys outside?', 'Someone from the upper pages, in a dump like this… I’ll bring tea.'],
    noOrder: ['No order yet. Keep quiet until the boss texts you.', 'Nothing to do today. Have a drink.', 'Don’t be impatient. The ledger doesn’t like people in a hurry.'],
    orderRecap: 'Your current order — {what}. Time left: {left}.',
    deliverOk: ['(The underboss weighs the thing in his hand, then puts it in the drawer.)', 'Good. I’ll write it in.', 'I’ll take it straight to the boss. You’ll get paid soon.'],
    deliverOther: 'That’s {city} business. Hand it over at the office there.',
    pickLines: ['(The underboss pulls a sealed document case from under the desk. A black cord is tied around the handle.)', 'Don’t open it. Don’t even wonder what it weighs.', 'Hand it to the person named in the text. Nobody else.'],
    pickGot: 'You took the sealed document case.',
    leaveElsewhere: 'A name can only be struck where it was written. Go to the office in {area}. …If you can.',
    leaveAsk: ['…What did you just say?', 'Strike your name from the ledger?', 'I told you at the start. There’s only one way.'],
    leaveSure: 'Really strike your name? (You fight everyone in this room · afterwards you are hunted in the real world until you die)', leaveYes: 'Strike it', leaveNo: 'Take it back',
    leaveBack: ['Fine. I didn’t hear that.', 'Let’s say you were drunk. There won’t be a next time.', 'Smart. No line through your name today.'],
    revolt: ['Lock the door!', 'The price of striking a name — we collect it today.', 'Traitors get erased in blood, not ink.', 'There’s one way out of here.', 'Call the boss!'],
    wiped: 'The office goes quiet. In the black ledger, a red line runs through your name.',
    wipedSms: 'The ledger doesn’t forget.',
    hunted: ['A name struck from the ledger gets rewritten in blood.', 'Found you. Traitor.', 'The boss sends his regards.', 'You crossed out your name. Now we cross out your life.', 'The running’s over.', 'We’re here to collect for that line through your name.'],
    sms: {
      ...XMI.en.sms,
      hit: ['{who} is in {area}. Put them on the ground. Within {due}. Pay: {pay}.', '{who}. Hanging around {area}. Talks too much. Make it stop. {due}. {pay}.', 'Job. {area}, {who}. Just knock them down — no need to kill. Within {due}, {pay}.'],
      steal: ['“{shop}” in {area}. Walk out with anything. Bring it to the office. Don’t think about selling it. {due}. {pay}.', 'The owner of “{shop}” doesn’t listen to us. Lift one thing from the shelf and leave it at the office. Within {due}. {pay}.', '{area}, “{shop}”. They say your fingers are quick. One thing. To the office. {due}. {pay}.'],
      raid: ['Wreck “{shop}” in {area}. Put everyone inside on the floor. Within {due}. {pay}.', 'Heard “{shop}” hired guards. Floor the guards too. {due}. {pay}.', '{area}, “{shop}”. Make them close early today. Everyone inside. Within {due}, {pay}.'],
      collect: ['“{shop}” in {area}. This month’s share hasn’t come in. Collect it, bring it to the office. {due}. {pay}.', 'Mention the ledger to the owner of “{shop}”. Get the envelope and take it to the office. Within {due}. {pay}.', '{area}, “{shop}”. Protection money. Politely — and if that fails, less politely. {due}. {pay}.'],
      courier: ['Pick up a case at the office and hand it to {who} in {area}. Don’t open it. {due}. {pay}.', 'One document case. From the office to {who}, {area}. Nobody else. Within {due}, {pay}.', 'Errand. Office → {who} in {area}. The case is sealed. Hand it over as is. {due}. {pay}.'],
      abroad: ['Pick up a package at the office and fly it to {dest}. Buy your own ticket. When you land, the local boss will tell you who gets it. Within {due}. Pay: {pay}.', 'Overseas job. The package from the office, all the way to {dest}. Get a ticket at the airport counter, and smile at customs. {due}. {pay}.', '{dest} is waiting for the goods. Office, then a plane. Don’t open it. Within {due}, {pay}.'],
    },
    smsTail: '— the Black Ledger',
    okSms: ['Good work. {pay} is in. Check your bank.', 'Written in the ledger. {pay}. Keep it like this.', 'Clean job. {pay} sent.', 'The boss is pleased. {pay}. Keep your mouth shut.'],
    okToast: 'Order done · {pay} deposited ({bank})',
    failSms: ['Deadline’s passed. This one comes off the ledger. Don’t be late next time.', 'Disappointing. Don’t miss the next one.', 'If you can’t, say so. Being late is worse.'],
    sparedSms: ['You let them go? The ledger has no column for mercy. This job never happened.', 'Soft heart. Leave it at home next time.', 'They’ve already left the city. No pay for this one.'],
    promote: 'The column next to your name has changed. From now on you are {rank}.',
    roles: ['the accountant in silver-rimmed glasses', 'the importer who won’t pay his debts', 'a rival crew’s bag man', 'the witness with a loose mouth', 'the driver who skimmed the ledger', 'the broker who ran off with the pot'],
    contacts: ['the man with the red umbrella', 'the woman holding a newspaper upside down', 'the old driver in the vest', 'the woman carrying a small dog', 'the student in the black cap'],
    markTag: 'Target', contactTag: 'Contact',
    markBark: ['W-what do you want!', 'The Ledger sent you…', 'I don’t know anything!', 'I said I’d pay next week!', 'Help, somebody!'],
    plea: {
      live: ['Please spare me… I have a daughter.', 'Don’t kill me. I’ll do anything.', 'Let me live and I’ll leave the city tonight.', 'Can’t… breathe… please, spare me.', 'Please. Just this once, spare me.'],
      forgive: ['Forgive me. I won’t do it again.', 'I was wrong. I’ll pay the ledger back, all of it.', 'Forgive me… I only did what I was told.', 'Forgive me once. I’ll get on my knees.', 'I lost my mind. Forgive me.'],
      let: ['Let me go. I won’t say a word.', 'Just let me go. I never saw your face.', 'Let me walk. I’ll never show up here again.', 'Let me go… I won’t go to the police.', 'Let me go. I’ll forget today.'],
    },
    pleaGo: 'Finish it', pleaSpare: 'Let them go',
    pleaLast: ['N-no…', '(The last breath slips out.)', 'The ledger… what’s a ledger worth…', '…', 'Damn it.'],
    spareRun: ['Th-thank you!', '(Runs without looking back.)', 'I’ll never forget this!', 'I’m alive…!'],
    lootToast: 'You took {item} — the Ledger’s share. It can’t be sold. Hand it over at the office.',
    lootTag: 'Ledger’s share',
    collectOpt: 'Say you’re from the Black Ledger', collectBrowse: 'Just browse',
    collectPay: ['(The owner goes pale. A thick envelope comes out from under the counter.)', '…This month’s is all there. Don’t count it — it’s right.', 'All right, all right. Here. Now please leave quietly.', '(The hand holding out the envelope trembles.) Next month, maybe a little less… never mind.'],
    collectBalk: ['…I can’t pay this month. Business is dead.', 'We already pay someone else.', 'I’ll call the police. I mean it.', 'There’s no money. Really, none.'],
    collectPress: 'Scare them a little', collectLeave: 'Just leave',
    collectPressed: ['(You slam your palm on the counter. The bottles on the shelf rattle.)', 'O-okay! Here! Take it all!', '(The owner pulls an envelope from the safe and holds it out.)'],
    envelope: 'envelope of protection money from “{shop}”', caseName: 'sealed document case',
    contactLines: ['(The contact takes the case and checks the cord.)', 'Good work. Tell them to write it in the ledger.', 'Nobody followed you? Good. Now we go our separate ways.'],
    contactNoCase: ['The case? …No case, no talking.', 'I’m not waiting for anything.', 'Go by the office first.'],
    raidIn: ['You again? This time we have guards!', 'That’s him! The Ledger’s man!', '(The owner ducks behind the counter.)', 'Guards! Guards!'],
    raidGuard: ['We look after this place.', 'We earn what we’re paid.', 'Get behind me, boss!', 'Ledger or whatever.'],
    raidDone: 'The shop has gone quiet. Order done.',
    guardTag: 'Shop guard',
    squadBark: ['Found you.', 'The ledger remembers you.', 'Traitor.', 'The boss sends his regards.', 'It ends here.'],
    status: '{society} · {rank}', statusNone: 'No order', dueLeft: '{h}h {m}m left', hours: '{h} hours',
  },
};
