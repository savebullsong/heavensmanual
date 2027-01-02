// 지옥 (2단계): 1~3층. 층마다 새 지도·일반 괴물·층주 1명. 휴식 공간 = 울타리 마을 안 황혼의 유황새.
// 지도는 층 번호로 정해진 씨앗에서 만든다 (모두에게 같은 지도).
import { TYPES, finalize, walkable, type Zone, type Building, type HellBuildKind, type Prop, type TileType , type HellVendor, type VistaPlan } from './zone.ts';
import type { Lang } from './i18n.ts';
import { mobXp, guardOf, hitP } from '../../../packages/shared/src/rules.ts';

/**
 * 46차 기준점 — 층마다 괴물이 얼마나 센가 (6층부터 새 층을 만들 때 이 곡선 위에 얹는다)
 * · 1~5층: 지금 그대로. 쇳물 판금 갑주(3만 2천 닢)를 입으면 1 대 1이 수월하다
 * · 322차: 깊은 층일수록 악마의 칼이 자주 들어온다 (층마다 명중 FIELD_ACC) — 대신 영격과 방어구가 한 대의 아픔을 덜어 낸다 (rules guardDR)
 * 값의 기준: 기본 장비 수십~백 닢 · 약간 중급 천 닢대 · 중급 몇 천 · 고급 몇 만 · 6층부터 한 층씩 조금 강한 장비는 몇 십만
 */
/**
 * 101차 들판 악마(층주 · 필드 보스 말고)의 체력 몫 — 1~9층은 강화한 사람 혼자나 둘이서, 10층부터는 2~3인 파티로 사냥하도록.
 * 1층 1.6 · 2층 0.7 · 3층 0.8 · 4층 0.55 · 5층 0.42 · 6~8층 0.45 · 9층 0.5 · 10층 0.95 · 11~13층 1.1 (103차 값). 경험치 · 노전도 이 몫만큼
 * (물건 · 파편 확률은 관리자가 비워 둔 칸만 기본값 × 제곱근 — 137차, cfgdefaults dropDefaultAt)
 */
/**
 * 259차 위쪽 세 층의 무게: 3층이 가장 쉽고(갓 떨어진 영혼이 처음 서는 곳) · 2층은 4층만큼 · 1층은 5층만큼 (환생 바로 앞이 가장 고되게).
 * 층마다 괴물 무리가 달라, 그 층 들판 악마 한 마리의 평균(체력 · 한 대 · 명중 · 회피)을 견줘 맞췄다 (예전 1층 452 · 20 · +4 → 5층 821 · 54 · +8).
 * 체력 몫은 경험치 · 노전 몫도 함께 (고된 만큼 더 준다)
 */
export const FLOOR_FEEL: Record<number, { hp: number; dmg: number; ac: number }> = {
  1: { hp: 1.82, dmg: 2.69, ac: 5 }, // 5층만큼
  2: { hp: 1.22, dmg: 1.64, ac: 4 }, // 4층만큼
  3: { hp: 0.72, dmg: 0.62, ac: 1 }, // 가장 쉽게 — 예전 1층만큼 (1렙 영혼이 녹슨 단검 하나로 한 마리씩은 이긴다 · 맨주먹으로는 못 이긴다 → 341차 맨손 명중: 한 마리씩 골라 치고 쉬면 겨우 이긴다)
};
export function fieldHpMul(f: number): number { return fieldHpBase(f) * (FLOOR_FEEL[f]?.hp ?? 1); }
function fieldHpBase(f: number): number {
  // 103차: 층이 바뀔 때 갑자기 세지거나 약해지지 않게 — 1층이 2층의 절반도 안 되던 것(평균 226 · 560)과 3층이 2층보다 무르던 것을 고르게.
  //   한 마리 평균 체력 1층 452 · 2층 560 · 3층 564 · 4층 686 · 5층 854 · 6층 1,020 · 7층 1,350 · 8층 1,730 · 9층 1,800 (10층부터는 파티)
  // 322차: 10 ~ 15층은 0.95 · 1.1 …에서 낮췄다 — 한 마리에 14 ~ 35초씩 걸리던 싸움을 10 · 12 · 14 · 17 · 19 · 22초로 (경험치 · 노전도 이 몫만큼 줄어 시간당 벌이는 그대로)
  return f <= 1 ? 1.6 : f === 2 ? 0.7 : f === 3 ? 0.8 : f === 4 ? 0.55 : f === 5 ? 0.42 : f <= 8 ? 0.45 : f === 9 ? 0.5 : HP_DEEP[Math.min(15, Math.round(f)) - 10];
}
const HP_DEEP = [0.655, 0.79, 0.67, 0.57, 0.7, 0.7];
/**
 * 141차 깊은 층 노전 줄이기 — 들판 악마 한 마리가 떨구는 노전에 곱한다 (층주 · 필드 보스 몫은 그대로).
 * 10층부터 파티 층이라 체력 몫(fieldHpMul)이 두 배로 뛰며 노전도 함께 뛰던 것(12층 700~1,800 · 13층 사나운 놈 3,000 넘게)을,
 * 한 마리 평균 10층 약 300 · 11층 360 · 12층 430 · 13층 480(사나운 놈 섞어 약 500)으로. 9층까지는 그대로
 */
const CASH_FLOOR = [1, 1, 1, 1, 1, 1, 0.68, 0.62, 0.62, 0.47, 0.5, 0.365, 0.4, 0.42, 0.36, 0.38, 0.41]; // 206차 15층 · 147차 14층
/*
 * 341차: 6층부터 다시 — 진짜 서버로 층마다 세워 두고 재 보니(tools/balance/prog340) 7 · 8 · 9층이 10 ~ 16층보다 두세 배 벌어,
 * 강해진 사람이 더 내려갈 까닭이 없었다 (+12급 · 권속과 함께 한 시간: 8층 16.8만 · 9층 24.4만 · 15층 7.4만 → 10.4만 · 11.5만 · 11.7만, 16층 14.3만).
 * 예전 값 [6층 1 · 1 · 1 · 1 · 0.556 · 0.414 · 0.386 · 0.268 · 0.25 · 15층 0.24]. 수리비 상한(hellKillCash)도 같은 몫만큼 함께 움직인다
 */
export function cashFloorMul(f: number): number { return CASH_FLOOR[Math.max(0, Math.min(CASH_FLOOR.length - 1, Math.round(f)))] ?? 1; }
/** 101차 들판 악마의 한 대: 싸움이 짧아진 만큼 조금 더 아프게 (1~9층 × 1.15 · 10층부터 × 1.05) · 103차 1층 × 1.6 (한 대 평균 14 → 20, 2층은 26) */
export function fieldDmgMul(f: number): number {
  return (f <= 1 ? 1.6 : f <= 9 ? 1.15 : 1.05) * (FLOOR_FEEL[f]?.dmg ?? 1) * (HIT_322[Math.min(15, Math.max(0, Math.round(f)))] ?? 1); // 259차 위쪽 세 층의 무게
}
/** 322차: 자주 맞게 된 만큼 6층부터 한 대는 가볍게 (tools/balance/def322) */
const HIT_322 = [1, 1, 1, 1, 1, 1, 0.85, 0.75, 0.68, 0.64, 0.78, 0.74, 0.64, 0.61, 0.57, 0.61];
/**
 * 103차 무기 공격력의 폭을 좁힌 만큼(깊은 층 무기 22 → 16) 깊은 층 괴물 체력을 덜어 낸다 — 그 층 가게 무기를 든 사람의 한 마리 잡는 시간은 그대로,
 * 강화한 옛 무기(단검 +10 같은)를 든 사람만 빨라진다. 층의 무기 7·8·9·9·11·13·13·14·15·18·19·20·22를 새 값으로 바꿔 힘(8+3×층)과 함께 견준 몫
 */
const HP_COMP = [1, 1, 1, 1, 1, 0.96, 0.93, 0.93, 0.93, 0.91, 0.89, 0.87, 0.88, 0.87, 0.87, 0.87]; // 147차 14층 · 206차 15층
export function floorCurve(f: number) {
  const d = Math.max(0, f - 5);
  // 78차 실전 점검: 층에 맞는 가게 장비(+강화)와 영격으로 혼자 싸울 때 '내가 한 마리를 잡는 시간' 대 '한 마리가 나를 쓰러뜨리는 시간'이
  // 6층 15배 · 7층 7배 · 8층 3배 · 9층 2.5배 · 10층 2배 · 11층 1.4배 · 12층 1배 · 13층 0.4배(파티 전제)가 되도록 낮췄다 (예전엔 8층부터 1 아래, 13층 0.03 — 혼자는 커녕 셋이서도 못 버텼다)
  return {
    // 빗나가도 스치는 몫(graze)은 범위 공격(보스 기술 · 불길)에만
    hp: (1 + d * 0.02) * (HP_COMP[Math.min(15, Math.max(1, f))] ?? 0.87), // 예전 × 0.22 · 103차 무기 폭을 좁힌 몫
    dmg: 1 + d * 0.04, // 예전 × 0.16
  };
}
/**
 * 80차 난이도 B안: 9층부터의 기사급 괴물(그 층의 주력 — 떼 · 해골 · 먼저 덤비지 않는 망자 · 층주는 빼고)은 피해 × 0.7.
 * 회피 기반 싸움이라 한 마리와 1:1을 할 때 잘 키운 사람은 이기고, 약한 사람은 물약을 태워야 겨우 한 마리를 잡는 선에 맞췄다
 */
export const KNIGHT_CLASS = new Set(['loopwraith', 'clockknight', 'blackservant', 'fallenknight', 'paperwraith', 'blankfiend', 'memcollector', 'ironmask', 'dominion', 'palacegiant', 'formless', 'voidgiant', 'abyssshadow', 'doughfiend', 'rationkeeper', 'cracklurk', 'waterbailiff', 'saltgolem', 'mover', 'evictor', 'wireman']); // 150차: 14층 주력(반죽귀 · 배급 집행관)도 13층처럼 기사급 (굶은 배급줄은 떼 · 화덕 해골은 해골이라 뺀다)
export const knightMul = (key: string, f: number) => (f >= 9 && KNIGHT_CLASS.has(key) ? 0.7 : 1);
/**
 * 125차 → 126차 층주 체력을 올린 몫 — 경험치 · 노전도 그만큼 (기여도대로 나누므로 여럿이 나눠도 한 사람 몫이 예전 혼자 몫쯤)
 */
export const BOSS_PAY: Record<string, number> = { ashgal: 1.95, gurma: 1.85, /* 259차 리모델 */ serane: 1.8, barkan: 1.85, marcion: 1.9, lilmir: 2.1, dorkain: 2.05, fenrza: 2.05, crovel: 2.1, morbia: 1.95, enochra: 1.9, thanator: 1.95, formlessking: 1.85, banchi: 1.9, galsoe: 1.95, makin: 1.95 };
/**
 * 322차 악마의 명중 — 층마다 하나 (예전엔 괴물마다 [영격, 공격력]을 적어 d20에 더했다).
 * 1 ~ 9층은 그 층에 갓 온 사람이 두 대에 한 대쯤 맞게(3층은 가장 쉽게), 10 ~ 15층은 잘 갖춘 사람(영격 43 · 방어구 +8)이 17 → 30% 맞게 맞췄다.
 * 16층부터는 그 층에 어울리는 방어력을 기준으로 피격확률이 30%에서 144층 75%까지 곧게 오른다. 층주 · 필드 보스 1.35배 · 경비병 1.15배
 */
const FIELD_ACC = [15, 38, 33, 15, 33, 38, 44, 51, 55, 60, 69, 74, 81, 88, 92, 100];
/** 그 층에 어울리는 사람: 영격 43 + 6.1씩 · 방어구 +8 한 벌 (15층 = 잘 갖춘 지금의 꼭대기) */
export function floorGuard(f: number): number { const d = Math.max(0, f - 15); return guardOf(120 + 2.23 * d, 43 + 6.1 * d); }
/** 그 층에 어울리는 사람이 보통 악마에게 맞는 피격확률 (16층부터) */
export function deepHit(f: number): number { return 0.3 + (0.45 * Math.min(129, Math.max(0, f - 15))) / 129; }
export function fieldAcc(f: number): number { const k = Math.max(1, Math.round(f)); if (k <= 15) return FIELD_ACC[k]; const h = deepHit(k); return Math.round(floorGuard(k) * Math.sqrt(h / (1 - h))); }
/**
 * 323차 영혼 창 '피격확률'의 잣대: 내 영격에 어울리는 층의 악마 (영격 1 = 1층 · 23 = 15층 · 43까지 15층 · 그 뒤로 6.1마다 한 층) — 어디에 서 있든 같은 값이다.
 * 예전엔 서 있는 층의 악마와 견줘 층을 오르내릴 때마다 숫자가 바뀌었다. 3층은 일부러 쉽게 둔 층이라 잣대에서는 곁의 층과 고르게 잇는다. 실제로 맞는 셈은 그대로 — 깊은 층의 악마일수록 자주 맞힌다
 */
const PEER_ACC = [33, 33, 33, 33, 34, 38, 44, 51, 55, 60, 69, 74, 81, 88, 92, 100];
export function peerAcc(rank: number): number {
  const r = Math.max(1, rank), f = r <= 43 ? Math.min(15, 1 + (r - 1) / 1.6) : 15 + (r - 43) / 6.1, a = Math.floor(f), t = f - a;
  const at = (k: number) => (k <= 15 ? PEER_ACC[k] : fieldAcc(k));
  return at(a) * (1 - t) + at(a + 1) * t;
}
export const BOSS_ACC = 1.35, GUARD_ACC = 1.15;
/** 괴물 하나의 명중: 제가 사는 층의 것 (도우러 온 층주 · 다른 층에서 몰려온 것도 제 층만큼) · 길목의 두 층주는 그 무게의 층만큼 */
export function monsterAcc(key: string, floor: number): number { const h = homeOf(key); return fieldAcc(BOSS_FEEL[key] ?? h?.f ?? floor) * (h?.boss || BOSS_KEYS.has(key) ? BOSS_ACC : 1); }
/** 126차 → 322차 경비병 (층이 깊을수록 높다) · 한 대의 배수 — 누구를 치든 같다 (예전엔 사람에게만 최대 체력의 12%) */
export const GUARD_POW = 3;
export function guardAcc(floor: number): number { return fieldAcc(floor) * GUARD_ACC; }
/**
 * 322차 악마의 회피: 영혼이 악마를 칠 때도 같은 공식(hitP). 그 층에 갓 온 사람이 열에 여덟아홉은 맞히게 — 16층부터는 층마다 2.2.
 * 층주 · 필드 보스는 1.25배. 영격 2로 내려온 영혼은 13층에서 둘에 하나가 헛방 (160차의 뜻 그대로)
 */
export function monsterEvade(floor: number, boss: boolean, key?: string): number { const f = (key && BOSS_FEEL[key]) || (boss ? floor : FLOOR_FEEL[floor]?.ac ?? floor); return (f <= 15 ? 11 + 29 * Math.pow((Math.max(1, f) - 1) / 14, 1.15) : 40 + 2.2 * (f - 15)) * (boss ? 1.25 : 1); } // 259차: 위쪽 세 층 · 길목의 두 층주는 그 무게의 층만큼
/** 그 층 보통 악마에게 맞는 실제 피격확률 (영혼 창의 값은 peerAcc로 잰다) */
export function fieldHitP(floor: number, evade: number): number { return hitP(fieldAcc(floor), evade); }
/** 필드 보스 · 인시토르 (FLOORS에 없는 보스급) */
const BOSS_KEYS = new Set(['harden', 'rokk', 'gulon', 'merk', 'ferron', 'manette', 'irene', 'varg', 'ornel', 'temrok', 'molden', 'nomel', 'argon', 'nullmaw', 'ovenboar', 'bucketcat', 'insitor', 'doorcrab']);
let HOME: Record<string, { f: number; boss: boolean }> | null = null;
function homeOf(key: string) { if (!HOME) { HOME = {}; for (const F of FLOORS) { for (const k of F.monsters) HOME[k] ??= { f: F.floor, boss: false }; HOME[F.boss] = { f: F.floor, boss: true }; } } return HOME[key]; }
/** 259차: 길목을 막는 두 층주의 회피는 이 층만큼 (구르마 13층 층주 · 아쉬갈 그보다) */
export const BOSS_FEEL: Record<string, number> = { gurma: 13, ashgal: 14 };
/** 259차: 길목의 두 층주(구르마 · 아쉬갈)는 한 대의 무게도 그 층(13 · 14층)만큼 — 층주 한 대 배수(BOSS_HIT · 층 곡선)를 그 층으로 셈하는 비율 (다른 괴물은 1) */
export function bossHitFloorMul(key: string | undefined, f: number): number { const fe = key ? BOSS_FEEL[key] : undefined; return fe && fe !== f ? (1 + 0.15 * (fe - 1)) / (1 + 0.15 * (f - 1)) * (floorCurve(fe).dmg / floorCurve(f).dmg) : 1; }
export const OPEN_FLOORS = 16; // 206차: 15층 갈라진 우물터 · 147차: 14층 반쪽빵 골목 // 지금 열린 층 (43차: 5층 가면의 도시까지 · 59차: 6층 거울 미궁 · 7층 사슬의 감옥해 · 8~13층은 하나씩 업데이트)

import { alleyZone } from './hell16.ts'; // 331차
export type Theme = 'ash' | 'swamp' | 'market' | 'forge' | 'mask' | 'mirror' | 'prison' | 'forest' | 'clock' | 'rot' | 'archive' | 'palace' | 'abyss' | 'bakery' | 'well' | 'alley'; // 206차 15층 갈라진 우물터 · 147차 14층 반쪽빵 골목 // 60차 3단계: 10층 부패의 궁정 · 11층 무명의 서고 · 12층 왕관 없는 황궁 · 13층 심연의 옥좌 // 60차: 8층 검은 사냥숲 · 9층 멈춘 시간의 도시 // 59차: 6층 거울 미궁 · 7층 사슬의 감옥해 // 24차: 4층 용광로 · 43차: 5층 가면의 도시
export interface FloorDef { floor: number; theme: Theme; name: Record<Lang, string>; sin: Record<Lang, string>; monsters: string[]; boss: string; guard?: string; /** 고문 장면의 고문자 (그 층의 큰 괴물이 몽둥이를 든다) */ torturer: string }
/**
 * 150차 형벌 한 줄 (보완 설정집 S2 — 층 이름 아래 부제): 그 층의 죄가 어떻게 되풀이되는지 한 줄로. 피보다 되풀이가 무섭게,
 * 끝에 늘 '하나가 모자라다 · 늦는다 · 다시 시작된다'가 붙는다. 층에 들어설 때 죄(sin) 아래에 한 줄 더 뜬다.
 */
export const FLOOR_PAIN: Record<number, Record<Lang, string>> = {
  1: { ko: '미룬 일이 재가 되어 어깨에 내려앉는다. 털어 낸 만큼 다시 내린다.', th: 'งานที่ผัดผ่อนไว้กลายเป็นเถ้าร่วงลงบนบ่า ปัดออกเท่าไร ก็ร่วงลงมาใหม่เท่านั้น', en: 'The work you put off falls as ash on your shoulders. Shake it off, and as much falls again.' },
  2: { ko: '삼킨 만큼 배가 꺼진다. 늪 위의 빈 식탁은 늘 한 자리가 모자라다.', th: 'กลืนลงไปเท่าไร ท้องก็ยิ่งแฟบ โต๊ะว่างกลางบึงขาดที่นั่งไปหนึ่งที่เสมอ', en: 'The more you swallow, the emptier you get. The empty tables in the bog are always one seat short.' },
  3: { ko: '속인 저울로 판 만큼 되사야 한다. 셈은 맞는데 늘 한 닢이 모자라다.', th: 'ขายด้วยตาชั่งโกงไปเท่าไร ต้องซื้อคืนเท่านั้น บัญชีลงตัว แต่ขาดไปหนึ่งเหรียญเสมอ', en: 'Whatever you sold on a false scale, you must buy back. The sums add up, and you are always one coin short.' },
  4: { ko: '휘두른 주먹을 쇳물에 다시 벼린다. 식기도 전에 다음 주먹이 들어온다.', th: 'หมัดที่เคยเหวี่ยงถูกตีขึ้นรูปใหม่ในน้ำเหล็ก ยังไม่ทันเย็น หมัดถัดไปก็ถูกโยนลงมา', en: 'The fists you swung are reforged in molten iron. Before they cool, the next one is thrown in.' },
  5: { ko: '웃는 가면이 얼굴에 눌어붙는다. 벗겨 내면 그 아래 또 웃는 얼굴이 있다.', th: 'หน้ากากยิ้มติดแน่นกับใบหน้า ลอกออกก็พบใบหน้ายิ้มอีกชั้นข้างใต้', en: 'The smiling mask sticks to your face. Peel it off, and there is another smiling face beneath.' },
  6: { ko: '거울마다 훔친 얼굴이 비친다. 제 얼굴은 어느 거울에도 없다.', th: 'กระจกทุกบานสะท้อนใบหน้าที่ขโมยมา ใบหน้าของตัวเองไม่อยู่ในกระจกบานใดเลย', en: 'Every mirror shows a face you stole. Your own is in none of them.' },
  7: { ko: '가둔 문의 수만큼 검은 바다에서 열쇠를 찾는다. 찾으면 간수가 다시 던진다.', th: 'ว่ายหากุญแจในทะเลดำเท่าจำนวนประตูที่เคยขัง เจอเมื่อไร ผู้คุมก็โยนทิ้งอีก', en: 'You search the black sea for a key for every door you locked. When you find one, the jailer throws it back.' },
  8: { ko: '숲은 쫓던 쪽을 쫓는다. 밤마다 발소리가 한 걸음씩 가까워진다.', th: 'ป่าไล่ล่าฝ่ายที่เคยล่า ทุกคืนเสียงฝีเท้าขยับเข้ามาใกล้อีกหนึ่งก้าว', en: 'The forest hunts the hunter. Each night the footsteps come one step closer.' },
  9: { ko: '빼앗은 날들을 같은 한 시간으로 되갚는다. 종은 늘 열세 번 친다.', th: 'ใช้ชั่วโมงเดิมซ้ำเพื่อชดใช้วันที่ขโมยมา ระฆังตีสิบสามครั้งเสมอ', en: 'You repay the days you stole by living the same hour again. The bell always strikes thirteen.' },
  10: { ko: '연회는 끝나지 않고, 음식은 입에 닿기 전에 썩는다. 그래도 잔을 든다.', th: 'งานเลี้ยงไม่เคยจบ อาหารเน่าก่อนถึงปาก ถึงอย่างนั้นก็ยังยกแก้ว', en: 'The banquet never ends, and the food rots before it reaches your mouth. You raise your glass anyway.' },
  11: { ko: '지운 이름을 한 자씩 베껴 쓴다. 다 쓰고 나면 첫 장이 지워져 있다.', th: 'คัดลอกชื่อที่ลบไปทีละตัวอักษร คัดจบเมื่อไร หน้าแรกก็ถูกลบไปแล้ว', en: 'You copy out the names you erased, letter by letter. When you finish, the first page has been erased.' },
  12: { ko: '짓밟던 계단이 되어 엎드린다. 위를 지나는 발이 끊이지 않는다.', th: 'หมอบเป็นขั้นบันไดที่เคยเหยียบย่ำ เท้าที่เดินผ่านด้านบนไม่เคยขาดสาย', en: 'You lie down as the stairs you once trampled. The feet passing over never stop.' },
  13: { ko: '절멸시킨 문명의 수만큼 빈 갑주가 고개를 돌려 너를 센다. 하나가 늘 늦는다.', th: 'ชุดเกราะว่างเปล่าหันมานับเจ้าตามจำนวนอารยธรรมที่ทำลาย มีหนึ่งชุดที่หันช้าเสมอ', en: 'For every civilisation you ended, an empty suit of armour turns to count you. One is always late.' },
  14: { ko: '반죽은 끝없이 부풀고, 아무도 먹지 못한다. 굽는 족족 반이 사라진다.', th: 'แป้งโดพองไม่หยุด แต่ไม่มีใครได้กิน อบเสร็จเมื่อไร ครึ่งหนึ่งก็หายไป', en: 'The dough rises without end, and no one gets to eat. Every time it bakes, half of it disappears.' },
  15: { ko: '퍼 올린 두레박은 입술에 닿기 전에 마른다. 줄은 늘 한 뼘이 모자라다.', th: 'ถังที่ชักขึ้นมาแห้งไปก่อนจะถึงริมฝีปาก เชือกสั้นไปหนึ่งคืบเสมอ', en: 'The bucket you haul up runs dry before it reaches your lips. The rope is always a hand too short.' },
  16: { ko: '문을 열 때마다 이미 비워진 집이다. 문패를 새로 달면, 밤사이 누가 이름만 긁어 간다.', th: 'ทุกประตูที่เปิดคือบ้านที่ถูกขนของออกไปแล้ว พอแขวนป้ายชื่อใหม่ ตกกลางคืนก็มีใครมาขูดเอาแต่ชื่อไป', en: 'Every door you open has already been emptied. Hang a new nameplate, and by morning someone has scraped away just the name.' },
};
export const FLOORS: FloorDef[] = [
  { floor: 1, theme: 'ash', name: { ko: '재의 문턱', th: 'ธรณีแห่งเถ้าถ่าน', en: 'Threshold of Ash' }, sin: { ko: '경미한 잘못, 책임 회피', th: 'ความผิดเล็กน้อย การหนีความรับผิดชอบ', en: 'Petty wrongs, evading responsibility' }, monsters: ['ashbug', 'ashen', 'gateyak', 'bonewalker'], boss: 'ashgal', guard: 'ashwarden', torturer: 'gateyak' }, // 26차 설정집: 재충 · 회색 망령 · 뼈지기 (+ 걷는 해골은 우리 것)
  { floor: 2, theme: 'swamp', name: { ko: '굶주림의 늪', th: 'บึงแห่งความหิวโหย', en: 'Swamp of Hunger' }, sin: { ko: '탐욕과 타인의 몫을 빼앗는 행위', th: 'ความโลภและการแย่งส่วนของผู้อื่น', en: 'Greed and taking what belongs to others' }, monsters: ['mudworm', 'glutton', 'bogdead'], boss: 'gurma', guard: 'hollowbowl', torturer: 'glutton' }, // 26차 설정집: 늪충 · 탐식귀 · 진흙거인
  { floor: 3, theme: 'market', name: { ko: '피의 시장', th: 'ตลาดเลือด', en: 'Blood Market' }, sin: { ko: '사기와 반복적인 기만', th: 'การฉ้อโกงและหลอกลวงซ้ำซาก', en: 'Fraud and repeated deceit' }, monsters: ['pactworm', 'broker', 'haggler', 'debtbones'], boss: 'serane', guard: 'waxseal', torturer: 'broker' }, // 26차 설정집: 계약충 · 피상인 · 가면도적 (+ 빚쟁이 해골)
  // 25차: 설정집대로 — 비명의 용광로 · 고의적인 폭력과 상해 · 불씨귀(불을 뿜는다) · 쇠망치병(거대한 망치) · 철갑마(쇠로 덮인 전사) / 층주 바르칸, 용광로의 장군
  { floor: 4, theme: 'forge', name: { ko: '비명의 용광로', th: 'เตาหลอมแห่งเสียงกรีดร้อง', en: 'Furnace of Screams' }, sin: { ko: '고의적인 폭력과 상해', th: 'ความรุนแรงและการทำร้ายโดยเจตนา', en: 'Deliberate violence and injury' }, monsters: ['cinderimp', 'hammerman', 'ironclad', 'chainbones'], boss: 'barkan', guard: 'anvilward', torturer: 'hammerman' }, // + 사슬 해골 (해골은 층마다 우리 것)
  // 43차 5층 가면의 도시 (설정집): 선의를 가장한 조종과 착취 — 수많은 가면이 벽에 걸린 고요한 도시, 모든 건물의 안과 밖이 다르다. 가면귀 · 속삭임꾼 · 인형병사 (+ 가면 쓴 해골)
  { floor: 5, theme: 'mask', name: { ko: '가면의 도시', th: 'นครหน้ากาก', en: 'City of Masks' }, sin: { ko: '선의를 가장한 조종과 착취', th: 'การชักใยและเอาเปรียบภายใต้หน้ากากความดี', en: 'Manipulation and exploitation disguised as kindness' }, monsters: ['maskfiend', 'whisperer', 'puppetsoldier', 'maskbones'], boss: 'marcion', guard: 'maskward', torturer: 'puppetsoldier' },
  // 59차 6층 거울 미궁: 남의 얼굴과 삶을 훔쳐 산 죄 (사칭 · 도용) — 은빛 수은 해자, 거울 벽이 갈라 놓은 좁은 길. 유리거미 · 모방귀 · 파편기사 · 거울 해골 (+ 길 잃은 반영: 먼저 덤비지 않는다)
  { floor: 6, theme: 'mirror', name: { ko: '거울 미궁', th: 'เขาวงกตกระจก', en: 'Mirror Labyrinth' }, sin: { ko: '남의 얼굴과 삶을 훔쳐 산 죄', th: 'ขโมยใบหน้าและชีวิตของผู้อื่นมาใช้', en: "Stealing another person’s face and living their life" }, monsters: ['glassspider', 'mimic', 'shardknight', 'mirrorbones', 'lostreflection'], boss: 'lilmir', guard: 'shardward', torturer: 'shardknight' },
  // 59차 7층 사슬의 감옥해: 남을 가두고 자유를 빼앗은 죄 — 검은 바다 위 감방 섬들. 섬과 섬 사이 다리마다 감옥문 (클라비스의 열쇠). 사슬귀 · 익사망령 · 검은 간수 · 익사 해골 (+ 사슬 끄는 망자)
  { floor: 7, theme: 'prison', name: { ko: '사슬의 감옥해', th: 'ทะเลคุกโซ่ตรวน', en: 'Prison Sea of Chains' }, sin: { ko: '남을 가두고 자유를 빼앗은 죄', th: 'กักขังผู้อื่นและพรากอิสรภาพ', en: 'Caging others and stealing their freedom' }, monsters: ['chainfiend', 'drownedwraith', 'jailer', 'drownbones', 'chaindead'], boss: 'dorkain', guard: 'chainward', torturer: 'jailer' },
  // 60차 8층 검은 사냥숲: 재미로 생명을 사냥한 죄 — 달빛 없는 검은 숲, 짐승 길, 군데군데 칠흑 구역. 그림자늑대(떼) · 뿔사냥꾼 · 목 없는 기사 · 사냥 해골 (+ 쫓기는 망자: 먼저 덤비지 않는다)
  { floor: 8, theme: 'forest', name: { ko: '검은 사냥숲', th: 'ป่าล่าสัตว์สีดำ', en: 'Black Hunting Forest' }, sin: { ko: '재미로 생명을 사냥한 죄', th: 'ล่าชีวิตเพื่อความสนุก', en: 'Hunting lives for sport' }, monsters: ['shadowwolf', 'hornhunter', 'headless', 'huntbones', 'hunted'], boss: 'fenrza', guard: 'huntward', torturer: 'hornhunter' },
  // 60차 9층 멈춘 시간의 도시: 남의 시간을 빼앗은 죄 — 모든 시계가 멈춘 돌 도시, 허공에 멈춘 낙엽. 초침충(떼) · 반복망령 · 시계기사 · 시계 해골 (+ 멈춘 시민)
  { floor: 9, theme: 'clock', name: { ko: '멈춘 시간의 도시', th: 'เมืองแห่งเวลาที่หยุดนิ่ง', en: 'City of Stopped Time' }, sin: { ko: '남의 시간을 빼앗은 죄', th: 'ขโมยเวลาของผู้อื่น', en: "Stealing other people's time" }, monsters: ['tickbug', 'loopwraith', 'clockknight', 'clockbones', 'stillcitizen'], boss: 'crovel', guard: 'clockward', torturer: 'clockknight' },
  // 60차 3단계 10층 부패의 궁정: 남의 피로 차린 연회 — 썩은 권력 · 곰팡이 핀 대리석 궁정, 끝나지 않는 연회 탁자. 마을 없이 층계 대기소만 · 장사꾼은 이 층까지(악마들)
  { floor: 10, theme: 'rot', name: { ko: '부패의 궁정', th: 'ราชสำนักแห่งความเน่าเปื่อย', en: 'Court of Rot' }, sin: { ko: '남의 몫으로 연회를 차리며 썩어 간 권력의 죄', th: 'อำนาจที่เน่าเฟะจากการจัดงานเลี้ยงด้วยส่วนของผู้อื่น', en: 'Power that rotted feasting on what belonged to others' }, monsters: ['rotworm', 'blackservant', 'fallenknight', 'rotbones', 'feastghost'], boss: 'morbia', torturer: 'blackservant' },
  // 11층 무명의 서고: 남의 이름과 기록을 지워 없앤 죄 — 끝없는 서가 · 잉크 웅덩이. 종이망령 · 백지귀 · 기억수집가 (+ 이름 잃은 자)
  { floor: 11, theme: 'archive', name: { ko: '무명의 서고', th: 'หอสมุดไร้นาม', en: 'Archive of the Nameless' }, sin: { ko: '남의 이름과 기록을 지워 존재를 없앤 죄', th: 'ลบชื่อและบันทึกของผู้อื่นจนไม่เหลือตัวตน', en: "Erasing others' names and records until they never existed" }, monsters: ['paperwraith', 'blankfiend', 'memcollector', 'inkbones', 'lostname'], boss: 'enochra', torturer: 'blankfiend' },
  // 12층 왕관 없는 황궁: 남을 짓밟아 군림한 죄 — 무너진 황궁 · 악마 신전. 철면병 · 지배귀 · 황궁거인 (+ 몰락한 신하)
  { floor: 12, theme: 'palace', name: { ko: '왕관 없는 황궁', th: 'พระราชวังไร้มงกุฎ', en: 'Crownless Palace' }, sin: { ko: '남을 짓밟고 군림한 죄', th: 'เหยียบย่ำผู้อื่นเพื่อขึ้นครองอำนาจ', en: 'Ruling by trampling others' }, monsters: ['ironmask', 'dominion', 'palacegiant', 'palacebones', 'courtier'], boss: 'thanator', torturer: 'ironmask' },
  // 13층 심연의 옥좌: 광범위한 생명과 문명의 의도적인 절멸 — 빛도 하늘도 없는 심연 · 떠 있는 대륙 파편 · 거대한 용뼈. 무형귀 · 공허거인 · 심연의 그림자
  { floor: 13, theme: 'abyss', name: { ko: '심연의 옥좌', th: 'บัลลังก์แห่งห้วงลึก', en: 'Throne of the Abyss' }, sin: { ko: '광범위한 생명과 문명의 의도적인 절멸', th: 'จงใจทำลายล้างชีวิตและอารยธรรมอย่างกว้างขวาง', en: 'Deliberate, large-scale annihilation of life and civilisation' }, monsters: ['formless', 'voidgiant', 'abyssshadow'], boss: 'formlessking', torturer: 'voidgiant' },
  // 147차 14층 반쪽빵 골목 (설정집 보완 S7): 기근 때마다 구호빵의 절반을 빼돌린 배급망의 첫 골목 — 화덕이 줄지은 좁은 골목, 빛은 화덕 불뿐.
  //   굶은 배급줄 · 반죽귀 · 배급 집행관 · 화덕 해골 / 층주 빵지기 반치 / 북쪽 끝 사다리(13층 · 굴뚝 같은 하늘 통로) · 남쪽 끝 우물(15층 · 봉인)
  { floor: 14, theme: 'bakery', name: { ko: '반쪽빵 골목', th: 'ตรอกขนมปังครึ่งก้อน', en: 'Half-Loaf Alley' }, sin: { ko: '기근 때마다 구호빵의 절반을 빼돌린 죄', th: 'ยักยอกขนมปังบรรเทาทุกข์ไปครึ่งหนึ่งทุกครั้งที่เกิดความอดอยาก', en: 'Skimming half the relief bread in every famine' }, monsters: ['starveling', 'doughfiend', 'rationkeeper', 'ovenbones'], boss: 'banchi', guard: 'ovenward', torturer: 'rationkeeper' },
  // 206차 15층 갈라진 우물터: 가뭄 때 고을의 우물을 잠가 물을 팔던 자들 — 바닥까지 갈라진 마른 들판, 우물은 많은데 물은 한 방울도 없다. 모든 물은 층주 갈쇠가 우물 밑바닥에 가두었다.
  //   마른입(빈 국자 · 둘씩) · 갈라귀(갈라진 틈에서 기어 나오는 흙 판갑) · 물세 징수꾼(장부) · 소금덩이 · 우물 해골 (+ 물 찾는 망자) / 층주 우물주 갈쇠(우물 바닥) / 필드보스 두레박메기
  //   마을은 게임 하루마다 네 우물 가운데 한 곳으로 옮겨 간다 (그때 결계가 풀려 악마가 덮친다) · 우주새 없음 — 황혼은 한 시간에 5분만 아무 데나 · 물은 물소리꾼 찬샘만 판다 (하루 한 병)
  { floor: 15, theme: 'well', name: { ko: '갈라진 우물터', th: 'ลานบ่อน้ำแตกระแหง', en: 'Cracked Wellfield' }, sin: { ko: '가뭄 때 물을 가두고 목마름을 팔아넘긴 죄', th: 'กักน้ำไว้ในยามแล้ง แล้วขายความกระหายให้ผู้อื่น', en: 'Locking up water in a drought and selling thirst' }, monsters: ['parchmouth', 'cracklurk', 'waterbailiff', 'saltgolem', 'wellbones', 'dryseeker'], boss: 'galsoe', guard: 'wellward', torturer: 'waterbailiff' },
  { floor: 16, theme: 'alley', name: { ko: '지워진 문패길', th: 'ตรอกป้ายชื่อที่ถูกลบ', en: 'Lane of Erased Nameplates' }, sin: { ko: '남의 집을 빼앗고 문패의 이름을 긁어낸 죄', th: 'ยึดบ้านของผู้อื่นแล้วขูดชื่อออกจากป้ายหน้าบ้าน', en: 'Taking other people’s homes and scraping the names off the doors' }, monsters: ['doorpick', 'mover', 'evictor', 'wireman'], boss: 'makin', guard: 'alleyward', torturer: 'evictor' }, // 331차
];
/**
 * 25차: 아직 열지 않은 5~13층 계획 (지옥 설정집). 악업 띠 — 1~4층 개인의 죄 · 5~8층 남을 고의로 망가뜨린 죄 · 9~12층 오래 이어진 학대와 조직적 착취 · 13층 절멸.
 * 설정상 지옥은 144층, 지옥의 주인이 사는 어비스까지 이어지지만 지금 계획은 13층까지. 떨어지는 깊이는 packages/shared rules.ts의 hellNeed()
 */
export const HELL_PLAN: { floor: number; name: string; monsters: string[]; boss: string; title?: string; karma?: string; land?: string; trial?: string }[] = [
  { floor: 6, name: '거울 미궁', monsters: ['유리거미', '모방귀', '파편기사'], boss: '릴미르' },
  { floor: 7, name: '사슬의 감옥해', monsters: ['사슬귀', '익사망령', '검은 간수'], boss: '도르카인' },
  { floor: 8, name: '검은 사냥숲', monsters: ['그림자늑대', '뿔사냥꾼', '목 없는 기사'], boss: '펜르자' },
  { floor: 9, name: '멈춘 시간의 도시', monsters: ['시간을 낭비한 벌레', '반복망령', '시계기사'], boss: '크로벨' },
  { floor: 10, name: '부패의 궁정', monsters: ['부패충', '검은 시종', '타락기사'], boss: '모르비아' },
  { floor: 11, name: '무명의 서고', monsters: ['종이망령', '백지귀', '기억수집가'], boss: '에노크라' },
  { floor: 12, name: '왕관 없는 황궁', monsters: ['철면병', '지배귀', '황궁거인'], boss: '타나토르' },
  // 31차: 13층은 예전 설정집대로 — 무형귀(정해진 형태가 없다) · 공허거인(주변의 빛을 삼킨다) · 심연의 그림자(상대의 능력과 모습을 흡수한다)
  {
    floor: 13, name: '심연의 옥좌', monsters: ['무형귀', '공허거인', '심연의 그림자'], boss: '무형왕', title: '심연의 지배자',
    karma: '광범위한 생명과 문명의 의도적인 절멸',
    land: '빛도 하늘도 없는 무한한 심연. 부서진 대륙의 파편들이 공중에 떠 있고, 중심에 거대한 검은 옥좌',
    trial: '자신이 파괴한 생명의 무게를 온전히 받아들이고, 처음으로 타인의 생존을 위해 자신을 희생할 것',
  },
  // 60차 3단계: 14층은 아직 닫혀 있다 — 13층 검은 옥좌 아래 봉인된 층계(sealstair)가 내려가는 길 · 올라오는 길은 13층 아래층 계단 자리
  { floor: 14, name: '봉인된 층계 아래 (준비 중)', monsters: [], boss: '?', land: '13층 부서진 대륙 끝에서 떨어진 별들이 닿는 곳이라고들 한다 — 올라가는 길은 13층 아래층 계단, 내려가는 길은 아직 이름이 없다' },
];
export const floorDef = (f: number) => FLOORS[Math.max(1, Math.min(FLOORS.length, f)) - 1];
/** 마을이 없는 층 (층계 대기소만) — 60차 3단계: 10~13층 · 147차: 14층은 다시 마을. 186차: 반딧불이도 이것으로 층을 고른다 — 층을 더하면 여기만 고치면 된다 */
export const noVillage = (f: number) => f >= 10 && f <= 13;
/** 186차: 지옥은 141층까지 늘어날 수 있다 (반딧불이가 고를 수 있는 층의 끝) */
export const HELL_MAX_FLOOR = 141;

/**
 * 휴식 마을의 경비병 (「지옥 13층 경비병 설정집」 B01~B03). 층주의 휴전 협약에 따라 마을을 지키는 중립 NPC.
 * 순찰 → 감지 → 개입 → 복귀. 마을과 둘레(완충 경계)에 다가온 괴물을 잡고, 그 안에서 싸움을 건 사람은 경고 뒤 체력 1까지 제압해 마을 밖으로 내보낸다.
 * 한 명 한 명이 그 층의 층주만큼 강하다 (누구든 칠 수 있다). 쓰러뜨려도 보상·카르마·영격은 없다.
 */
export interface GuardDef {
  key: string; body: 'warden1' | 'warden2' | 'warden3' | 'warden4' | 'warden5' | 'shardknight' | 'jailer' | 'hornhunter' | 'clockknight' | 'ovenward' | 'wellward' | 'alleyward'; weapon: string | null; // 44차: 4층 쇠모루지기 · 5층 가면파수꾼 (층마다 겹치지 않게)
  name: Record<Lang, string>; line: Record<Lang, string>; look: Record<Lang, string>;
  cols: Record<number, string>; hp: number; dmg: [number, number]; atk: number; speed: number;
  /** push = 곤봉으로 내려쳐 밀어냄 · mud = 진흙 파문으로 느리게 · seal = 붉은 봉인 낙인 */
  special: 'push' | 'mud' | 'seal';
}
export const GUARDS: Record<string, GuardDef> = {
  ashwarden: {
    key: 'ashwarden', body: 'warden1', weapon: 'knocker',
    name: { ko: '재문지기', th: 'ผู้เฝ้าประตูเถ้า', en: 'Ash Warden' },
    line: { ko: '이 문 앞에서는 더 이상 누구도 다치지 않는다.', th: 'หน้าประตูนี้ จะไม่มีใครต้องเจ็บอีกแล้ว', en: 'Before this gate, no one is hurt anymore.' },
    look: { ko: '얼굴이 있어야 할 자리에 어둠만 고인 깊은 두건. 재가 엉겨 붙은 누더기 망토 사이로 불씨가 숨 쉬고, 어깨에서는 재가 부스러져 흩날린다. 뼈만 남은 손에 문고리 달린 뼈 곤봉.', th: 'ผ้าคลุมหัวลึกที่มีเพียงความมืดแทนใบหน้า ถ่านไฟหายใจอยู่ในผ้าขี้ริ้วที่เถ้าเกาะ เถ้าถ่านร่วงจากบ่าแล้วปลิวกระจาย มือที่เหลือแต่กระดูกถือกระบองกระดูกติดห่วงประตู', en: 'A deep hood with only darkness where a face should be. Embers breathe between ash-caked rags, and flakes of ash drift from its shoulders. Skeletal hands grip a bone club topped with a door knocker.' },
    cols: { 1: '#2a2624', 3: '#5c5853', 4: '#403c38', 10: '#c8bea8', 14: '#6a5a3a', 15: '#050303', 12: '#ff7a2a', 6: '#ff7a2a' },
    hp: 2400, dmg: [22, 32], atk: 1.05, speed: 0.55, special: 'push', // 층주 아쉬갈만큼
  },
  hollowbowl: {
    key: 'hollowbowl', body: 'warden2', weapon: null,
    name: { ko: '빈그릇귀', th: 'ผีชามกลวง', en: 'Hollow Bowl' },
    line: { ko: '굶주림은 핑계가 될 수 없다.', th: 'ความหิวไม่ใช่ข้ออ้าง', en: 'Hunger is no excuse.' },
    look: { ko: '갈비뼈가 휜 배가 텅 빈 그릇처럼 패였다. 한쪽 팔에 진흙으로 빚은 큰 사발을 달았다.', th: 'ท้องที่ซี่โครงโค้งเว้าลึกเหมือนชามเปล่า แขนข้างหนึ่งผูกชามดินเผาใบใหญ่ไว้', en: 'Beneath its bent ribs, its belly caves in like an empty bowl. A large clay bowl is strapped to one arm.' },
    cols: { 1: '#4e6a46', 3: '#2e3a26', 4: '#2e3a26', 10: '#a8b890', 13: '#8a6a4a', 12: '#c8f08a', 15: '#141a10', 6: '#c8f08a' },
    hp: 3200, dmg: [26, 36], atk: 1.15, speed: 0.5, special: 'mud', // 층주 구르마만큼
  },
  waxseal: {
    key: 'waxseal', body: 'warden3', weapon: 'sealstaff',
    name: { ko: '봉랍귀', th: 'ผีตราครั่ง', en: 'Waxseal' },
    line: { ko: '서명은 자유다. 칼은 아니다.', th: 'จะลงนามก็เชิญ แต่ห้ามชักดาบ', en: 'You’re free to sign. Not to draw a blade.' },
    look: { ko: '붉은 봉랍처럼 굳은 얼굴, 검은 상인복, 붉은 밀랍 인장이 달린 긴 지팡이.', th: 'ใบหน้าแข็งเหมือนครั่งแดง ชุดพ่อค้าสีดำ ไม้เท้ายาวติดตราครั่งสีแดง', en: 'A face hardened like red sealing wax, a black merchant coat, and a long staff topped with a red wax seal.' },
    cols: { 1: '#a8281e', 3: '#1e1818', 4: '#141010', 14: '#c9a23e', 13: '#3a2418', 12: '#c8281e', 6: '#ffd08a', 15: '#0e0a0a', 10: '#a8281e' },
    hp: 4200, dmg: [30, 42], atk: 1.0, speed: 0.6, special: 'seal', // 층주 세라네만큼
  },
  // 24차 4층: 모루지기 — 쇠 두건 아래 그을린 얼굴, 모루를 닮은 쇳덩이 곤봉으로 내려쳐 밀어낸다
  anvilward: {
    key: 'anvilward', body: 'warden4', weapon: 'sledge',
    name: { ko: '모루지기', th: 'ผู้เฝ้าทั่ง', en: 'Anvil Warden' },
    line: { ko: '여기선 쇠만 두드린다. 사람은 아니다.', th: 'ที่นี่ตีแต่เหล็ก ไม่ตีคน', en: 'Here we strike iron. Not people.' },
    look: { ko: '눈구멍 한 줄만 뚫린 통 쇠투구(틈으로 쇳물빛), 어깨에 모루 모양 쇠 견갑, 가슴을 가로지른 쇠사슬, 무릎까지 오는 가죽 외투, 두 손으로 드는 큰 쇠메.', th: 'หมวกเหล็กทรงถังเจาะช่องตาแถวเดียว (แสงเหล็กหลอมลอดออกมา) เกราะไหล่รูปทั่ง โซ่พาดอก เสื้อหนังยาวถึงเข่า ค้อนเหล็กใหญ่สองมือ', en: "A bucket helm with one eye slit (molten light leaks through), anvil-shaped pauldrons, a chain across the chest, a knee-length leather coat and a two-handed iron sledge." },
    cols: { 1: '#5a3a2a', 3: '#3a2a1e', 4: '#2a2420', 5: '#141010', 9: '#4a3a2a', 10: '#5a524c', 14: '#6a6e74', 15: '#1a1a1c', 12: '#ff7a1a', 6: '#ff7a1a' },
    hp: 5400, dmg: [34, 46], atk: 1.0, speed: 0.6, special: 'push', // 층주 바르칸만큼
  },
  // 43차 5층: 가면지기 — 흰 가면 · 검은 예복 · 가면을 꿴 인장 지팡이 (마을 안에서 칼을 빼면 봉인 낙인)
  maskward: {
    key: 'maskward', body: 'warden5', weapon: 'spear',
    name: { ko: '가면지기', th: 'ผู้เฝ้าหน้ากาก', en: 'Mask Warden' },
    line: { ko: '여기선 누구도 얼굴을 바꾸지 못한다. 칼도.', th: 'ที่นี่ไม่มีใครเปลี่ยนหน้าได้ มีดก็ด้วย', en: 'No one changes faces here. Not even blades.' },
    look: { ko: '금이 간 무표정 도자기 가면, 겹겹의 흰 주름 깃, 발목까지 오는 흰 연미 외투와 금 견장, 긴 장창. 등 뒤 높이 뜬 십자 막대에서 실이 내려와 어깨와 정수리에 이어진다.', th: 'หน้ากากกระเบื้องไร้สีหน้ามีรอยร้าว ปกจีบขาวซ้อนชั้น เสื้อหางยาวสีขาวถึงข้อเท้ากับอินทรธนูทอง หอกยาว เส้นด้ายห้อยจากไม้บังคับหุ่นรูปกากบาทที่ลอยสูงอยู่ด้านหลังลงมาผูกกับไหล่และกระหม่อม', en: "A cracked, expressionless porcelain mask, layered white ruff, ankle-length white tailcoat with gold epaulettes and a long spear. Strings drop from a cross-bar floating high behind it to its shoulders and crown." },
    cols: { 1: '#e8dcd0', 3: '#ece6da', 4: '#2a2630', 5: '#141014', 9: '#f8f4ee', 10: '#f2eee6', 14: '#d8b048', 13: '#6a4a2a', 7: '#e8e0d0', 15: '#141014' },
    hp: 6400, dmg: [36, 50], atk: 1.0, speed: 0.6, special: 'seal', // 층주 마르시온만큼
  },
  // 59차 6층: 은거울지기 — 흰 금빛 파편 갑주 · 거울 방패 같은 가슴판 · 긴 창 (마을에서 칼을 빼면 봉인 낙인)
  shardward: {
    key: 'shardward', body: 'shardknight', weapon: 'spear',
    name: { ko: '은거울지기', th: 'ผู้เฝ้ากระจกเงิน', en: 'Silver Mirror Warden' },
    line: { ko: '여기서는 거울도 거짓말을 하지 않는다. 너도 하지 마.', th: 'ที่นี่แม้แต่กระจกก็ไม่โกหก เจ้าก็อย่าโกหก', en: 'Here even mirrors do not lie. Neither will you.' },
    look: { ko: '희게 닦은 파편 갑주. 가슴판이 거울이라 마주 선 사람의 얼굴이 비친다. 투구 틈으로 차가운 빛, 손에는 긴 창.', th: 'เกราะเศษกระจกขัดจนขาว แผ่นอกเป็นกระจก สะท้อนใบหน้าของผู้ที่ยืนตรงหน้า แสงเย็นลอดออกจากช่องหมวก ในมือถือหอกยาว', en: 'Shard armour polished white. The breastplate is a mirror; whoever faces it sees their own face. Cold light leaks from the helm slit. A long spear in hand.' },
    cols: { 14: '#d8d0b8', 9: '#f4f8ff', 3: '#e8e4dc', 4: '#a8a090', 12: '#ffe8a0', 15: '#2a2620', 6: '#ffe8a0' },
    hp: 7400, dmg: [38, 52], atk: 1.0, speed: 0.6, special: 'seal', // 층주 릴미르만큼
  },
  // 59차 7층: 등불 간수 — 회색 코트 · 쇠그물 투구 · 허리의 열쇠 꾸러미 · 긴 창 (마을에서 싸우면 곤봉 대신 창 자루로 밀어낸다)
  chainward: {
    key: 'chainward', body: 'jailer', weapon: 'spear',
    name: { ko: '등불 간수', th: 'ผู้คุมตะเกียง', en: 'Lantern Jailer' },
    line: { ko: '이 마을은 감방이 아니다. 감방은 바다 건너 전부다.', th: 'หมู่บ้านนี้ไม่ใช่ห้องขัง ห้องขังคือทุกที่ที่อยู่อีกฟากทะเล', en: 'This village is not a cell. Everything across the sea is.' },
    look: { ko: '빛바랜 회색 코트, 얼굴을 덮은 쇠그물 투구. 허리의 열쇠 꾸러미는 하나도 맞는 게 없다고 한다. 긴 창 끝에 작은 등불을 매달았다.', th: 'เสื้อโค้ตสีเทาซีด หมวกตาข่ายเหล็กปิดหน้า ว่ากันว่าพวงกุญแจที่เอวไม่มีดอกไหนใช้ได้สักดอก ปลายหอกยาวแขวนตะเกียงดวงเล็ก', en: 'A faded grey coat and a mesh helmet over the face. They say not one key on the ring at his belt fits anything. A small lantern hangs from the tip of his long spear.' },
    cols: { 3: '#5a5c62', 4: '#3a3c42', 14: '#8a8e94', 12: '#d8c890', 13: '#4a3a2a', 9: '#e8d8a0', 15: '#141416', 6: '#ffd08a' },
    hp: 8400, dmg: [40, 56], atk: 1.0, speed: 0.6, special: 'push', // 층주 도르카인만큼
  },  // 60차 8층: 숲지기 — 사슴 머리뼈 투구 · 가죽 외투 · 긴 창 (사냥꾼과 같은 몸, 이끼빛)
  huntward: {
    key: 'huntward', body: 'hornhunter', weapon: 'spear',
    name: { ko: '숲지기', th: 'ผู้เฝ้าป่า', en: 'Forest Warden' },
    line: { ko: '이 숲에서 사냥은 금지다. 우리만 빼고.', th: 'ป่านี้ห้ามล่าสัตว์ ยกเว้นพวกเรา', en: 'Hunting is forbidden in this forest. Except for us.' },
    look: { ko: '이끼 낀 사슴 머리뼈를 쓴 사냥꾼. 눈구멍 속에서 초록 불이 깜박인다. 창끝엔 아직 마르지 않은 무언가가 묻어 있다.', th: 'นักล่าสวมกะโหลกกวางที่มีตะไคร่ขึ้น ไฟสีเขียวกะพริบในเบ้าตา ปลายหอกยังมีบางอย่างที่ไม่แห้งติดอยู่', en: 'A hunter in a mossy stag skull. Green fire flickers in the eye sockets. Something not yet dry still clings to the spear tip.' },
    cols: { 1: '#4a5a40', 2: '#3a4a2e', 3: '#4a5a36', 4: '#2a3220', 5: '#1a1e14', 10: '#c8d0a8', 12: '#7aff6a', 13: '#3a2a1a', 15: '#0a0c08', 6: '#7aff6a' },
    hp: 9400, dmg: [42, 58], atk: 1.0, speed: 0.62, special: 'seal', // 층주 펜르자만큼
  },
  // 60차 9층: 태엽 경비 — 은빛 시계기사 · 긴 창 (마을에서 싸우면 시간을 붙잡아 묶는다)
  clockward: {
    key: 'clockward', body: 'clockknight', weapon: 'spear',
    name: { ko: '태엽 경비', th: 'ยามไขลาน', en: 'Clockwork Guard' },
    line: { ko: '마을 안에서는 시간이 조금 더 천천히 간다. 싸움도 그래야 한다.', th: 'ในหมู่บ้าน เวลาเดินช้าลงนิดหนึ่ง การต่อสู้ก็ควรเป็นอย่างนั้น', en: 'Time runs a little slower inside the village. So should fights.' },
    look: { ko: '은빛 판금 가슴에 박힌 시계판. 이 경비의 시계만은 아직 간다 — 아주 느리게. 등 뒤에서 태엽 감기는 소리가 난다.', th: 'หน้าปัดนาฬิกาฝังอยู่บนเกราะอกสีเงิน มีเพียงนาฬิกาของยามคนนี้ที่ยังเดินอยู่ ช้ามาก มีเสียงไขลานดังจากด้านหลัง', en: 'A clock face set into a silver breastplate. Only this guard’s clock still runs — very slowly. You can hear a spring being wound behind him.' },
    cols: { 14: '#b8bcc4', 12: '#d8dce4', 9: '#f4f0e8', 15: '#2a2c34', 3: '#2a3a5a', 4: '#3a3e48', 5: '#2a2c34', 6: '#8ad0ff' },
    hp: 10600, dmg: [44, 60], atk: 1.0, speed: 0.6, special: 'push', // 층주 크로벨만큼
  },
  // 151차 14층: 화덕지기 · 152차 전용 몸 — 머리에 둥근 쇠 화덕을 썼다 (아치형 아가리 창살 사이로 불빛 · 정수리 굴뚝 끝에 불씨), 밀가루 앉은 앞치마, 화덕 문짝 견갑, 등의 땔나무 다발, 화덕 쇠망치
  ovenward: {
    key: 'ovenward', body: 'ovenward', weapon: 'sledge',
    name: { ko: '화덕지기', th: 'ผู้เฝ้าเตาอบ', en: 'Oven Warden' },
    line: { ko: '빵은 반으로 나눠도 된다. 사람은 안 된다.', th: 'ขนมปังแบ่งครึ่งได้ แต่คนแบ่งไม่ได้', en: 'You may halve the bread. Not people.' },
    look: { ko: '머리에 그을린 둥근 쇠 화덕을 썼다. 아치형 아가리의 창살 사이로 불빛이 새고, 정수리 굴뚝 끝에는 불씨가 남아 있다. 밀가루가 하얗게 앉은 두꺼운 앞치마에 밀가루 손자국 하나, 가슴엔 반쪽만 그을린 쇠 명패. 어깨엔 화덕 문짝을 두드려 편 견갑, 등엔 땔나무 한 다발, 손에는 자루 끝이 탄 화덕 쇠망치.', th: 'สวมเตาอบเหล็กทรงโดมที่ดำด้วยเขม่าไว้บนหัว แสงไฟลอดผ่านซี่ลูกกรงของปากเตาทรงโค้ง ปลายปล่องไฟบนกระหม่อมยังมีถ่านคุอยู่ ผ้ากันเปื้อนหนาที่แป้งเกาะขาวมีรอยมือแป้งหนึ่งรอย บนอกมีป้ายเหล็กที่ไหม้ดำเพียงครึ่งเดียว บ่าเกราะตีจากประตูเตาอบ หลังแบกฟืนหนึ่งมัด ในมือถือค้อนเหล็กเตาอบที่ปลายด้ามไหม้', en: 'He wears a soot-black iron dome oven for a helmet. Light leaks between the bars of its arched mouth, and an ember still glows at the tip of the chimney on his crown. A heavy apron dusted white with flour carries a single floury handprint, and an iron badge scorched on one half only. Pauldrons beaten from oven doors, a bundle of firewood on his back, and an oven sledge with a charred handle.' },
    cols: { 1: '#4a3026', 3: '#4a3428', 4: '#2a2018', 5: '#141010', 7: '#6e5e4a', 9: '#b8aa90', 10: '#e8e0cc', 12: '#ff8a2a', 13: '#6a4a30', 14: '#5a524e', 15: '#140f0c', 6: '#ff8a2a' },
    hp: 16800, dmg: [62, 84], atk: 1.0, speed: 0.6, special: 'push', // 14층: 9층 태엽 경비 뒤로 다섯 층 — 들판 악마(반죽귀 58~76)보다 한 걸음 위
  },
  // 206차 15층: 두레지기 — 밑 빠진 두레박을 투구처럼 쓴 마른 가죽 갑옷 · 끝에 쇠갈고리를 단 긴 창 · 허리에 빈 물주머니 셋 (마을이 옮겨 가면 함께 걷는다)
  wellward: {
    key: 'wellward', body: 'wellward', weapon: 'wellspear',
    name: { ko: '두레지기', th: 'ผู้เฝ้าถังตัก', en: 'Bucket Warden' },
    line: { ko: '여기엔 물이 없다. 그러니 싸울 까닭도 없다.', th: 'ที่นี่ไม่มีน้ำ จึงไม่มีเหตุให้ต้องสู้กัน', en: 'There is no water here. So there is nothing to fight over.' },
    look: { ko: '물 빠진 논바닥처럼 갈라진 가죽 갑옷. 밑 빠진 나무 두레박을 투구처럼 눌러썼고, 구멍 난 바닥으로 마른 눈이 내다본다. 긴 창 끝에 쇠갈고리, 허리에 빈 물주머니 셋.', th: 'เกราะหนังแตกระแหงเหมือนท้องนาที่น้ำแห้ง สวมถังตักไม้ก้นทะลุแทนหมวก ดวงตาแห้งผากมองลอดรูก้นถังออกมา ปลายหอกยาวมีตะขอเหล็ก ที่เอวห้อยถุงน้ำเปล่าสามใบ', en: 'Leather armour cracked like a drained rice field. A bottomless wooden bucket is jammed on like a helmet, and dry eyes peer out through the hole. A long spear tipped with an iron hook; three empty water-skins at the belt.' },
    cols: { 1: '#8a6a50', 3: '#7a6448', 4: '#4a3a2a', 5: '#2a2018', 6: '#f0d890', 9: '#8a6a48', 10: '#b8a888', 12: '#e8d8a0', 13: '#6a4a2a', 14: '#8a7a64', 15: '#1a140e' },
    hp: 17800, dmg: [64, 86], atk: 1.0, speed: 0.6, special: 'push', // 15층: 14층 화덕지기보다 한 걸음 위
  },
  alleyward: {
    key: 'alleyward', body: 'alleyward', weapon: 'spear',
    name: { ko: '골목 야경꾼', th: 'ยามราตรีประจำตรอก', en: 'Alley Night Watchman' },
    line: { ko: '딱, 딱. 불조심. 문단속. 그리고 싸움은 담 밖에서.', th: 'เคาะ เคาะ ระวังไฟ ลงกลอนประตู ส่วนจะตีกันก็ไปนอกกำแพง', en: 'Clack, clack. Mind your fires. Lock your doors. And take your fights outside the wall.' },
    look: { ko: '목까지 단추를 채운 남색 제복 외투에 챙 모자. 모자 그늘 아래엔 얼굴 대신 두 점 불빛뿐이다. 왼손엔 딱따기를 매단 등, 가슴엔 호루라기 줄, 손에는 긴 창. 골목의 누구도 그가 앉아 있는 것을 본 적이 없다.', th: 'เสื้อโค้ตเครื่องแบบสีกรมท่าติดกระดุมถึงคอ สวมหมวกแก๊ป ใต้เงาหมวกไม่มีใบหน้า มีเพียงแสงสองจุด มือซ้ายถือโคมห้อยเกราะไม้ ที่อกมีสายนกหวีด อีกมือถือหอกยาว ไม่มีใครในตรอกเคยเห็นเขานั่ง', en: 'A navy uniform coat buttoned to the throat and a peaked cap. Under the brim there is no face, only two points of light. A lantern hung with wooden clappers in the left hand, a whistle cord across the chest, a long spear in the other. No one in the lane has ever seen him sit.' },
    cols: { 1: '#8a2e28', 2: '#2a1c1a', 3: '#28324a', 4: '#1e2638', 5: '#1e1612', 6: '#120808', 9: '#4a3a26', 10: '#e8e0c8', 11: '#2a0808', 12: '#ffd27a', 13: '#d8c8a0', 14: '#c8a24a', 15: '#14161c' },
    hp: 18600, dmg: [66, 89], atk: 1.0, speed: 0.6, special: 'push', // 16층: 15층 두레지기보다 한 걸음 위
  },
  // 222차: 마을이 없는 10 · 11 · 12층의 직원 전용 문 경비병 (그 층엔 마을 경비병이 없어 직원 문 앞이 비어 있었다 — 내려가는 길이 막혔던 것)
  rotwarden: {
    key: 'rotwarden', body: 'warden3', weapon: 'sealstaff',
    name: { ko: '궁정 문지기', th: 'ผู้เฝ้าประตูวัง', en: 'Court Doorkeeper' },
    line: { ko: '연회는 끝나지 않는다. 문지기의 근무도.', th: 'งานเลี้ยงไม่มีวันจบ เวรของคนเฝ้าประตูก็เช่นกัน', en: 'The feast never ends. Neither does the doorkeeper’s shift.' },
    look: { ko: '곰팡이 핀 보랏빛 제복에 녹슨 금단추. 봉인 지팡이 끝에서 단내 섞인 썩은 냄새가 피어오른다. 장갑 낀 손가락이 쉬지 않고 열쇠 꾸러미를 센다.', th: 'เครื่องแบบสีม่วงขึ้นรา กระดุมทองขึ้นสนิม กลิ่นหวานเน่าลอยจากปลายไม้เท้าตราประทับ นิ้วในถุงมือนับพวงกุญแจไม่หยุด', en: 'A mildewed violet livery with rusted gilt buttons. A sweet, rotten smell rises from the tip of his seal staff. Gloved fingers never stop counting the keys on the ring.' },
    cols: { 1: '#4a2a3a', 3: '#2a1e26', 4: '#1a1418', 14: '#8a7a3a', 13: '#3a2418', 12: '#9ad04a', 6: '#c8f08a', 15: '#0e0a0c', 10: '#4a2a3a' },
    hp: 11800, dmg: [46, 62], atk: 1.0, speed: 0.6, special: 'seal', // 10층: 9층 태엽 경비 바로 위
  },
  inkwarden: {
    key: 'inkwarden', body: 'warden5', weapon: 'spear',
    name: { ko: '서고 문지기', th: 'ผู้เฝ้าหอจดหมายเหตุ', en: 'Archive Doorkeeper' },
    line: { ko: '이름을 묻지 마라. 여기선 이름부터 지워진다.', th: 'อย่าถามชื่อ ที่นี่ชื่อถูกลบก่อนอย่างอื่น', en: 'Don’t ask names. Here, names are the first thing erased.' },
    look: { ko: '먹물에 절은 양피지 망토. 얼굴 대신 빈 대출 카드가 붙어 있다. 창대에는 지워진 이름들이 손톱으로 긁혀 있다.', th: 'เสื้อคลุมหนังแกะชุ่มหมึก แทนใบหน้ามีบัตรยืมว่างเปล่าติดอยู่ ด้ามหอกมีรอยเล็บขูดชื่อที่ถูกลบ', en: 'A parchment cloak soaked in ink. Where a face should be, a blank library card is pinned. Erased names are scratched into the spear shaft with fingernails.' },
    cols: { 1: '#d8ccb0', 3: '#2a2630', 4: '#1a1820', 5: '#0e0c10', 9: '#e8dcc0', 10: '#c8bca0', 14: '#3a3440', 13: '#5a4a3a', 7: '#a89878', 15: '#0e0c10' },
    hp: 13000, dmg: [50, 68], atk: 1.0, speed: 0.6, special: 'seal', // 11층
  },
  throneguard: {
    key: 'throneguard', body: 'shardknight', weapon: 'spear',
    name: { ko: '황궁 근위', th: 'องครักษ์วังหลวง', en: 'Palace Guard' },
    line: { ko: '황제가 없어도 근위는 선다. 그게 근위다.', th: 'ไม่มีจักรพรรดิ องครักษ์ก็ยังยืน นั่นแหละองครักษ์', en: 'Emperor or no emperor, the guard stands. That is what a guard is.' },
    look: { ko: '금박이 벗겨진 판금 갑옷에 핏빛 망토. 투구 꼭대기의 왕관 장식만 뜯겨 나가 있다. 창끝이 늘 옥좌 쪽을 향한다.', th: 'เกราะเหล็กที่แผ่นทองหลุดลอก ผ้าคลุมสีเลือด มงกุฎประดับบนหมวกถูกดึงหลุดไป ปลายหอกหันไปทางบัลลังก์เสมอ', en: 'Plate armor with its gilt peeling, a blood-red cloak. Only the crown ornament on the helm has been torn away. The spear tip always points toward the throne.' },
    cols: { 14: '#c8a040', 9: '#f4e0a0', 3: '#7a1e24', 4: '#4a1418', 12: '#ffd060', 15: '#1a1010', 6: '#ffd060' },
    hp: 14200, dmg: [54, 74], atk: 1.0, speed: 0.6, special: 'push', // 12층
  },
};
/** 222차: 직원 전용 문(14층은 우물) 경비병의 종류 — 그 층 경비병, 마을이 없는 10~12층은 따로 */
const STAFF_GUARD: Record<number, string> = { 10: 'rotwarden', 11: 'inkwarden', 12: 'throneguard' };
export function staffGuardKey(f: number): string | undefined { const g = (floorDef(f) as { guard?: string }).guard ?? STAFF_GUARD[f]; return g && GUARDS[g] ? g : undefined; }

/** 괴물: 몸 + 색. 일반 괴물은 모두 무기를 든다. 16차부터 층마다 몸이 다르다:
 *  1층 잿빛 망자(곡괭이) · 불씨 망자(머리가 타오르는 숯 몸, 낙인 쇠) · 걷는 해골 · 문지기 야크 / 층주 아쉬갈(숯 바위 거인, 성문 빗장)
 *  2층 프렛(국자) · 늪 망자(불어 터진 시체, 쇠갈고리 장대) · 탐식귀(두꺼비 거구, 몽둥이) / 층주 구르마(산 같은 배, 맨손)
 *  3층 흥정꾼(웃는 가면 상인, 고기 칼) · 빚쟁이 해골(멍에·족쇄, 빚 갈고리) · 살점 거간꾼(뚱뚱한 금붙이 상인, 고기 칼) / 층주 세라네 */
export type MonsterBody = 'doorpick' | 'mover' | 'evictor' | 'wireman' | 'doorcrab' | 'makin' | 'pactimp' | 'galsoe' | 'bucketcat' | 'parchmouth' | 'cracklurk' | 'waterbailiff' | 'saltgolem' | 'wellbones' | 'dryseeker' | 'ashmaw' | 'pactmaw' | 'ash' | 'pret' | 'yak' | 'bones' | 'serane' | 'ashgal' | 'gurma' | 'cinder' | 'bloat' | 'glutton' | 'hawker' | 'debtor' | 'broker' | 'forgeknight' | 'maskfiend' | 'whisperer' | 'puppet' | 'marcion' | 'manette' | 'rokkb' | 'gulonb' | 'merkb' | 'ferronb' | 'mimic' | 'shardknight' | 'lilmir' | 'iren' | 'chainfiend' | 'drowned' | 'jailer' | 'dorkain' | 'glassspider' | 'varg' | 'shadowwolf' | 'hornhunter' | 'headless' | 'fenrza' | 'ornel' | 'tickbug' | 'loopwraith' | 'clockknight' | 'crovel' | 'temrok' | 'rotworm' | 'blackservant' | 'fallenknight' | 'morbia' | 'paperwraith' | 'blankfiend' | 'memcollector' | 'enochra' | 'ironmask' | 'dominion' | 'palacegiant' | 'thanator' | 'voidgiant' | 'formlessking' | 'molden' | 'insitor' | 'harden' | 'starveling' | 'doughfiend' | 'rationkeeper' | 'banchi' | 'ovenboar'; // 151차 14층 전용 몸 // 103차 13층 아래 계단 앞의 인시토르 · 95차 몰덴 전용 몸 // 60차 8·9층 · 59차 6·7층 · 48차: 필드 보스 전용 몸 · 43차: 5층 가면의 도시
export interface MonsterDef {
  /** 141차: 법관 (문지방 하르덴) — 먼저 덤비지 않고 말을 걸 수 있다 · 네 번째 말 뒤 덤빈다 */
  judge?: boolean;
  key: string; body: MonsterBody; name: Record<Lang, string>;
  skin: string; cloth: string; glow: string; // 살·옷·빛나는 곳 색
  hp: number; dmg: [number, number]; speed: number; notice: number; atk: number; scale: number; notes: [number, number];
  boss?: boolean; weapon?: string | null;
  /** 259차 길목을 막는 거인: 제자리에서 움직이지 않는다 (돌아서서 치고 · 기술로 멀리까지) · 손이 닿는 거리 */
  sit?: boolean; reach?: number;
  /** 260차 구르마: 배가 불러 먹이를 받지 않는다 — 구름맛 빵을 억지로 먹이면 체해서 한동안 회복하지 못한다 (예전엔 sit이 이 뜻까지 겸했다) */
  glut?: boolean;
  /** 198차: 개체마다 발 빠르기가 조금씩 다르다 (±jit — 0.07이면 0.93 ~ 1.07배) */
  jit?: number;
  /** 25차: 불을 뿜는다 — 몇 칸 떨어진 곳에서 불길로 공격한다 (불씨귀) */
  flame?: boolean;
  /** 330차 공격의 갈래 (없으면 물리 · flame 이면 불) · elP 한 대마다 그 갈래일 확률 (기본 1) — resist.ts */
  el?: 'fire' | 'light' | 'elec' | 'poison'; elP?: number;
  /** 이름 뒤에 붙는 칭호 (살펴보기) */
  title?: Record<Lang, string>;
  /** 26차: 떼로 나온다 — 한 마리가 나타날 때 곁에 몇 마리가 더 (재충) */
  swarm?: number;
  /** 26차: 반쯤 비치는 유령 — 맞으면 가던 길을 잃는다 (회색 망령) */
  ghost?: boolean;
  /** 몸 구역 색 덮어쓰기 (가면·금붙이·뿔처럼 살·옷·빛 셋으로 모자란 곳) */
  cols?: Record<number, string>;
  /** 43차 5층: feign = 선량한 얼굴로 천천히 다가와 상냥한 말을 하다 곁에서 찌른다 · rumor = 나를 보면 거짓 소문을 퍼뜨려 둘레 괴물이 몰려온다 · revive = 쓰러져도 한 번 실에 끌려 다시 선다 */
  feign?: boolean; rumor?: boolean; revive?: boolean;
  /** 59차: 먼저 덤비지 않는다 (내가 먼저 치면 그때 반격) — 혼잣말을 중얼거리며 들판을 헤맨다 */
  meek?: boolean;
  /** 126차 보스의 회복력: 싸우는 중에도 1초에 차는 체력 — 혼자서 내는 초당 피해로는 못 따라잡게 (여럿이 쳐야 깎인다) */
  regen?: number;
}
const M = (key: string, body: MonsterBody, ko: string, th: string, en: string, skin: string, cloth: string, glow: string, hp: number, dmg: [number, number], speed: number, notice: number, atk: number, scale: number, notes: [number, number], extra: Partial<MonsterDef> = {}): MonsterDef =>
  ({ key, body, name: { ko, th, en }, skin, cloth, glow, hp, dmg, speed, notice, atk, scale, notes, ...extra });
/** 331차 16층 붉은 살의 악마들이 함께 쓰는 색 */
const RED16: Record<number, string> = { 1: '#a8322a', 2: '#2a1c1a', 5: '#1e1612', 6: '#120808', 11: '#2a0808', 12: '#ffb03a', 13: '#d8c8a0', 14: '#9a9a98', 15: '#141014' };
export const MONSTERS: Record<string, MonsterDef> = Object.fromEntries([
  // 1층 재의 문턱 (26차 설정집): 재충 — 떼 지어 덤비는 작은 벌레 · 회색 망령 — 길을 잃게 하는 유령 · 뼈지기 — 거대한 뼈 몽둥이의 경비병 · 걷는 해골(우리 것)
  // 183차 재충 리모델: 벌레가 아니라 악마 — 숯 판갑 지네 몸 · 판 틈의 잿불 · 치켜든 불 독침 꼬리 · 그을린 사람 해골 머리와 낫 같은 큰턱 (bakearach.py ashmaw)
  M('ashbug', 'ashmaw', '재충', 'หนอนเถ้า', 'Ash mite', '#3a302a', '#2a221c', '#ff6a1a', 120, [5, 9], 1.58, 7, 0.7, 1.5, [2, 5], { jit: 0.07, weapon: null, swarm: 3, cols: { 4: '#3a2e26', 6: '#ffb43a', 10: '#cfc4b0', 13: '#2e2622', 14: '#5a4a3e', 15: '#0e0a08' } }), // 곁가지는 층 전체 8마리까지
  M('ashen', 'ash', '회색 망령', 'วิญญาณสีเทา', 'Gray wraith', '#9a9a9e', '#5a5a60', '#d8e0ff', 260, [8, 14], 1.0, 7, 1.0, 1, [3, 8], { weapon: null, ghost: true, cols: { 6: '#e8eeff', 12: '#c8d2ff' } }),
  M('bonewalker', 'bones', '걷는 해골', 'โครงกระดูกเดินได้', 'Walking bones', '#d8cfb8', '#3a3026', '#ff6a2a', 230, [9, 15], 1.2, 7, 0.9, 1, [4, 9], { weapon: 'femur' }),
  M('gateyak', 'yak', '뼈지기', 'ผู้เฝ้ากระดูก', 'Bone warden', '#6a6e76', '#3a2a22', '#e0b437', 520, [14, 22], 0.9, 5, 1.15, 1.12, [10, 18], { weapon: 'club', cols: { 13: '#e0d6bc', 14: '#c8bea4' } }),
  // 아쉬갈: 숯이 된 바위 거인. 갈라진 틈으로 용암이 흐르고 숫양 뿔이 말렸다. 불탄 성문의 쇠 빗장을 휘두른다
  // 259차 리모델: 온몸을 무쇠 갑옷으로 덮은 거인 — 환생의 길목을 몸으로 다 가리고 서서, 다가오는 자를 불타는 방망이로 마구 친다. 1~13층 층주 가운데 가장 세다 (13층 무형왕보다 한 발 더)
  // 261차 리모델 (사용자 첨부 그림): 숯보다 검은 가시 거인 — 어깨 · 등 · 팔꿈치에 돋은 가시 · 앞으로 휜 굵은 뿔 · 주황으로 타는 눈과 입 · 팔뚝부터 손톱까지 녹은 용암.
  //   무쇠 갑옷 · 방망이(빗장)는 벗었다 — 맨손의 용암 손톱으로 할퀸다 (기술 이름은 그대로 · 외침만 바꿨다). 쓰러지면 사라지지 않고 그 자리에 주저앉는다 (world.ashSit)
  M('ashgal', 'ashgal', '아쉬갈', 'อัชกัล', 'Ashgal', '#1e1a18', '#2a2220', '#ff5a0a', 32500, [92, 118], 0.9, 11, 1.25, 1.85, [900, 1400], { regen: 380, reach: 2.4, // 260차: 앉아 버티던 것을 걷게 · 키 2.35 → 1.85 (너무 커서 문 앞이 다 가려지고 움직임이 어색하던 것) · 무쇠 갑옷이라 조금 느리게 · // 45차: 환생 전 마지막 관문 — 체력 2400 → 8000 · 더 크게 · 기술 여덟(world BOSS_SK) · 126차 혼자 못 잡는 보스 = 막강한 회복력: 1초에 300씩 차서(끝 장비 +11의 초당 피해 260으로도 못 깎는다) 여럿이 쳐야 깎인다 · 피해는 막강하게(×0.75 대신 명중이 높다)
    boss: true, weapon: null, title: { ko: '재의 문지기', th: 'ผู้เฝ้าประตูเถ้า', en: 'Gatekeeper of Ash' }, cols: { 10: '#d6c49a', 13: '#2c2522', 14: '#5a5652', 15: '#0d0908' } }),
  // 2층 굶주림의 늪 (26차 설정집): 늪충 — 진흙 속에서 튀어나온다 · 탐식귀 — 주변을 삼킨다 · 진흙거인 — 거대한 몸으로 길을 막는다
  M('mudworm', 'serane', '늪충', 'หนอนบึง', 'Mud worm', '#4a5a32', '#2a3018', '#c8e05a', 300, [10, 17], 1.45, 6, 0.95, 0.72, [5, 11], { jit: 0.07, weapon: null }),
  M('glutton', 'glutton', '탐식귀', 'ผีตะกละ', 'Glutton', '#5f7a4a', '#c9b27a', '#e0b437', 640, [16, 25], 0.85, 5, 1.15, 1.1, [12, 22], { weapon: 'club', cols: { 4: '#3a2a1a' } }),
  M('bogdead', 'bloat', '진흙거인', 'ยักษ์โคลน', 'Mud giant', '#5a4a32', '#3a2e1c', '#a8c05a', 980, [18, 28], 0.6, 5, 1.3, 1.5, [14, 26], { weapon: 'boathook', cols: { 4: '#2e2416', 10: '#6a5a3a' } }),
  // 259차 리모델: 굶주린 프렛의 왕 → 배가 터지도록 먹고 1층으로 가는 길목에 주저앉은 거대한 포식자. 더는 먹지 않는다 — 거대한 팔을 휘두르고, 멀리 있는 자에겐 늪이 된 침을 뱉는다. 쓰러뜨려야 지나간다 (13층 층주만큼)
  // 261차 리모델 (사용자 첨부 그림): 늪의 녹색 망령 — 머리와 몸이 한 덩이로 부풀고(삼키고 또 삼켰다) 아래로 가늘어져 꼬리처럼 뜬다 · 가시 볏 · 붉게 타는 눈 ·
  //   귀밑까지 찢어진 입과 톱니 이빨(피가 묻었다) · 몸 밖으로 늘어진 긴 팔 · 끝이 붉은 갈고리 손톱. 다리가 없다 (bake261b.py)
  M('gurma', 'gurma', '구르마', 'กูร์มา', 'Gurma', '#5e8c36', '#36561e', '#d8201a', 29400, [74, 100], 0.72, 11, 1.35, 1.8, [800, 1200], { regen: 364, boss: true, weapon: null, glut: true, reach: 2.3, title: { ko: '길목의 포식자', th: 'ผู้ตะกละเฝ้าทางผ่าน', en: 'Glutton of the Crossing' }, cols: { 10: '#ece2c6', 15: '#1a0a08' } }),
  // 3층 피의 시장 (26차 설정집): 계약충 — 물건에 숨어드는 기생 악마 · 피상인 — 거짓 거래로 영혼을 속인다 · 가면도적 — 남의 모습으로 둔갑한다 · 빚쟁이 해골(우리 것)
  // 183차 계약충 리모델: 똬리 튼 양피지빛 몸이 코브라처럼 사람 키만큼 곧추선다 — 얼굴 자리의 붉은 봉랍 · 칠성장어 입 · 펜촉 칼날 팔 (bakearach.py pactmaw)
  M('pactworm', 'pactmaw', '피벌레', 'หนอนเลือด', 'Blood worm', /* 185차: 계약충 → 피벌레 */ '#d8c8a8', '#5a1a14', '#ff3a2a', 340, [12, 19], 1.25, 7, 0.85, 1.7, [6, 12], { weapon: null, cols: { 9: '#cbb98c', 10: '#e8dcc0', 12: '#8a1410', 13: '#1a1614', 14: '#8a6a2a', 15: '#1a1210' } }),
  M('haggler', 'hawker', '가면도적', 'โจรหน้ากาก', 'Masked thief', '#6a5a52', '#1a1414', '#c8281e', 380, [13, 20], 1.25, 6, 0.9, 1, [7, 14], { weapon: 'cleaver', cols: { 10: '#efe8dc', 14: '#c9a23e', 4: '#120e0e' } }),
  M('debtbones', 'debtor', '빚쟁이 해골', 'โครงกระดูกลูกหนี้', 'Debtor bones', '#c9b89a', '#6a5a3a', '#f2c84a', 360, [13, 21], 1.2, 7, 0.9, 1, [7, 13], { weapon: 'hook', cols: { 10: '#e8dcc0' } }),
  M('broker', 'broker', '피상인', 'พ่อค้าเลือด', 'Blood merchant', '#8a5a4a', '#2a1a12', '#f2c84a', 800, [19, 29], 0.9, 5, 1.1, 1.1, [15, 26], { weapon: 'cleaver', cols: { 14: '#c9a23e' } }),
  // 세라네: 피의 시장 끝 나루터 앞에 도사린 거대한 살덩이 애벌레. 세로로 찢어진 아가리에 이빨이 세 겹 (맨손 = 발톱 팔)
  // 4층 비명의 용광로 (25차, 설정집): 불을 뿜는 숯불 꼬마 악귀 · 거대한 쇠망치를 멘 야크 병사 · 온몸을 쇠로 덮은 전사
  M('chainbones', 'debtor', '사슬 해골', 'โครงกระดูกโซ่', 'Chained bones', '#4a423c', '#2a2420', '#ff6a1a', 420, [15, 24], 1.25, 7, 0.88, 1, [8, 15], { weapon: 'hook', cols: { 10: '#5e5650', 14: '#8a8078' } }), // 해골은 층마다 우리 것 (24차의 사슬 해골을 되살림)
  M('cinderimp', 'cinder', '불씨귀', 'ผีลูกไฟ', 'Cinder imp', '#2a2220', '#3a1a10', '#ff9a1a', 380, [14, 22], 1.35, 7, 1.15, 0.95, [8, 15], { weapon: 'brand', flame: true, cols: { 12: '#ffcf4a', 14: '#5a4a40' } }),
  M('hammerman', 'yak', '쇠망치병', 'ทหารค้อนเหล็ก', 'Hammer soldier', '#4a4644', '#2a2422', '#ff7a2a', 950, [24, 34], 0.85, 5, 1.3, 1.14, [18, 30], { weapon: 'sledge', cols: { 13: '#3a2a20', 14: '#7a7470' } }),
  M('ironclad', 'forgeknight', '철갑마', 'อัศวินเกราะเหล็ก', 'Ironclad', '#3e3c3a', '#4a4846', '#ffb04a', 1100, [24, 36], 0.9, 6, 1.15, 1.05, [20, 34], { weapon: 'greatsword', cols: { 13: '#5a5856', 14: '#8a8682', 15: '#141210' } }),
  // 바르칸, 용광로의 장군: 뿔 달린 검은 가시 갑옷, 해골 얼굴에 붉은 눈, 쇠사슬 감긴 철퇴 지팡이, 해진 붉은 망토 (사용자 컨셉 그림)
  M('barkan', 'forgeknight', '바르칸', 'บาร์คาน', 'Barkan', '#2a2422', '#5a0e10', '#ff4a1a', 12900, [34, 48], 0.9, 8, 1.05, 1.6, [520, 640], { regen: 192, boss: true, weapon: 'chainmace', title: { ko: '용광로의 장군', th: 'แม่ทัพแห่งเตาหลอม', en: 'General of the Furnace' }, cols: { 13: '#7a1014', 14: '#5a5250', 15: '#0a0606' } }),
  M('serane', 'serane', '세라네', 'เซราเน', 'Serane', '#5e1a20', '#360a0e', '#e0281e', 11800, [30, 42], 0.8, 6, 1.0, 1.85, [380, 460], { regen: 178, boss: true, weapon: null, title: { ko: '붉은 시장의 주인', th: 'เจ้าตลาดแดง', en: 'Master of the Red Market' } }),
  // 59차 6층 거울 미궁: 유리거미(떼) · 모방귀(선량한 척 다가와 찌른다) · 파편기사(대검) · 거울 해골 · 길 잃은 반영(먼저 덤비지 않는다) / 층주 릴미르, 깨진 거울의 여왕
  M('glassspider', 'glassspider', '유리거미', 'แมงมุมแก้ว', 'Glass spider', '#a8b8c8', '#c8d8f0', '#ff6ab0', 760, [22, 32], 1.66, 8, 0.85, 1.35, [26, 44], { jit: 0.07, weapon: null, swarm: 2, cols: { 9: '#a7bcd4', 14: '#a8b8c8', 10: '#eef4ff', 6: '#ff2a44', 12: '#ff5aa0', 15: '#4a0a16', 1: '#d49a86' } }),
  M('mimic', 'mimic', '모방귀', 'ผีเลียนแบบ', 'Mimic', '#c8ccd4', '#5a5650', '#dce8ff', 1350, [28, 40], 1.1, 7, 0.95, 1.0, [30, 48], { weapon: null, feign: true, cols: { 9: '#e8f0ff', 4: '#4a4640', 12: '#dce8ff', 15: '#1a1a20' } }),
  M('shardknight', 'shardknight', '파편기사', 'อัศวินเศษกระจก', 'Shard knight', '#8a8e96', '#2a2c34', '#e8f4ff', 1700, [32, 46], 0.9, 7, 1.15, 1.06, [34, 52], { weapon: 'greatsword', cols: { 14: '#9aa2ac', 9: '#e0eaf8', 4: '#626a74', 3: '#3e424c', 12: '#e8f4ff', 15: '#1a1c22' } }),
  M('mirrorbones', 'bones', '거울 해골', 'โครงกระดูกกระจก', 'Mirror bones', '#e8ecf4', '#3a4050', '#c8e0ff', 600, [18, 28], 1.25, 7, 0.88, 1, [12, 20], { weapon: 'hook', cols: { 10: '#f4f8ff' } }), // 해골은 층마다 우리 것
  M('lostreflection', 'ash', '길 잃은 반영', 'เงาสะท้อนหลงทาง', 'Lost reflection', '#c8d0e0', '#8a94a8', '#e8f0ff', 900, [16, 24], 0.9, 6, 1.0, 1, [16, 28], { weapon: null, ghost: true, meek: true, cols: { 6: '#ffffff', 12: '#e8f0ff' } }),
  M('lilmir', 'lilmir', '릴미르', 'ลิลมีร์', 'Lilmir', '#efe8e8', '#2a1e3a', '#ff4a6a', 15800, [40, 54], 0.9, 9, 1.35, 1.6, [680, 860], { regen: 235, boss: true, weapon: 'sealstaff', title: { ko: '깨진 거울의 여왕', th: 'ราชินีแห่งกระจกแตก', en: 'Queen of the Broken Mirror' }, cols: { 3: '#2a1e3a', 4: '#1a1424', 5: '#141018', 9: '#d8e4f8', 10: '#f4f0ec', 12: '#ff4a6a', 14: '#c8b070', 15: '#0a080e' } }),
  // 59차 7층 사슬의 감옥해: 사슬귀(사슬 철퇴) · 익사망령(반쯤 비치는 유령) · 검은 간수(창) · 익사 해골 · 사슬 끄는 망자(먼저 덤비지 않는다) / 층주 도르카인, 감옥이 된 자
  M('chainfiend', 'chainfiend', '사슬귀', 'ผีโซ่ตรวน', 'Chain fiend', '#8a6a5a', '#3a3028', '#ff5a2a', 1600, [32, 46], 1.0, 7, 1.1, 1.05, [36, 56], { weapon: 'chainmace', cols: { 14: '#5a5a5e', 4: '#3a3028', 13: '#4a3020', 12: '#ff5a2a', 15: '#0a0808' } }),
  M('drownedwraith', 'drowned', '익사망령', 'วิญญาณจมน้ำ', 'Drowned wraith', '#8aa4a0', '#3a4a48', '#c8f0e0', 1150, [24, 36], 1.05, 7, 1.0, 1.04, [28, 46], { weapon: null, ghost: true, cols: { 2: '#2a4a2a', 3: '#3a4a48', 4: '#2a3634', 10: '#c8c0a8', 12: '#c8f0e0' } }),
  M('jailer', 'jailer', '검은 간수', 'ผู้คุมดำ', 'Black jailer', '#6a5a50', '#1c1e22', '#c9a23e', 1800, [34, 48], 0.95, 8, 1.1, 1.04, [38, 58], { weapon: 'spear', cols: { 14: '#5a5e64', 12: '#c9a23e', 13: '#3a2a1e', 9: '#c8b070', 4: '#18181c', 5: '#0e0e10', 15: '#0a0a0c' } }),
  M('drownbones', 'bones', '익사 해골', 'โครงกระดูกจมน้ำ', 'Drowned bones', '#b8c4b8', '#2a3634', '#7ad0d0', 640, [20, 30], 1.2, 7, 0.88, 1, [13, 22], { weapon: 'hook', cols: { 10: '#c8d0c4' } }),
  M('chaindead', 'debtor', '사슬 끄는 망자', 'ผู้ตายลากโซ่', 'Chain-dragging dead', '#a8a090', '#4a4438', '#8a8a8a', 1000, [18, 26], 0.75, 6, 1.0, 1, [18, 30], { weapon: null, meek: true, cols: { 10: '#c8c0b0', 14: '#6a6a6e' } }),
  M('dorkain', 'dorkain', '도르카인', 'ดอร์เคน', 'Dorkain', '#3a4a4a', '#1e2a2a', '#7ad0d0', 17700, [36, 49], 0.85, 9, 1.4, 1.65, [760, 960], { regen: 243, boss: true, weapon: 'chainmace', title: { ko: '감옥이 된 자', th: 'ผู้กลายเป็นคุก', en: 'He Who Became the Prison' }, cols: { 1: '#3a4a4a', 4: '#1e2a2a', 9: '#5a6262', 10: '#c8c0a8', 12: '#7ad0d0', 13: '#6a3a20', 14: '#3a4a4a', 15: '#2a2a2a' } }),
  // 60차 8층 검은 사냥숲: 그림자늑대(떼) · 뿔사냥꾼(창) · 목 없는 기사(대검) · 사냥 해골 · 쫓기는 망자(먼저 덤비지 않는다) / 층주 펜르자, 사냥의 여왕
  // 114차 후속 몹별 체감 조사: 떼로 오는 것(8층 그림자늑대 · 9층 초침충 · 10층 부패충)은 한 무리를 다 잡는 동안 받는 피해가 그 층 다른 악마의 4~5배였다(늑대 한 대 72~101, 셋이 0.8초마다) → 한 마리를 가볍고 여리게(늑대 한 대 31~43).
  //   8층 뿔사냥꾼 · 목 없는 기사는 한 대가 9~11층 기사보다 컸다(87~125) → 75~106으로 7층과 9층 사이에
  M('shadowwolf', 'shadowwolf', '그림자늑대', 'หมาป่าเงา', 'Shadow wolf', '#16161c', '#24242a', '#e8f0ff', 810, [13, 18], 1.82, 9, 0.8, 1.35, [22, 34], { jit: 0.06, weapon: null, swarm: 3, cols: { 3: '#16161c', 9: '#24242a', 12: '#4a4a58', 15: '#0a0a0c', 6: '#e8f0ff', 10: '#d8d0c0', 1: '#5a1a1a' } }),
  M('hornhunter', 'hornhunter', '뿔사냥꾼', 'นักล่าเขากวาง', 'Horned hunter', '#5a4a40', '#5a4430', '#ff4a2a', 1900, [31, 43], 1.05, 10, 1.05, 1.08, [44, 66], { weapon: 'spear', cols: { 2: '#4a3e34', 4: '#2a221a', 5: '#1a1410', 10: '#d8ccb4', 12: '#ff4a2a', 13: '#3a2a1a', 15: '#0a0808' } }),
  M('headless', 'headless', '목 없는 기사', 'อัศวินไร้หัว', 'Headless knight', '#2a2a2c', '#5a1a1a', '#ff8a2a', 2100, [32, 44], 0.9, 8, 1.2, 1.08, [46, 70], { weapon: 'greatsword', cols: { 14: '#4a4c50', 15: '#121214', 12: '#ff8a2a', 9: '#6a6c70', 4: '#2a2a2c', 5: '#1a1a1c' } }),
  M('huntbones', 'bones', '사냥 해골', 'โครงกระดูกนักล่า', 'Hunting bones', '#c8bca4', '#3a3024', '#8aff6a', 700, [22, 32], 1.2, 7, 0.88, 1, [14, 24], { weapon: 'hook', cols: { 10: '#c8bca4' } }),
  M('hunted', 'ash', '쫓기는 망자', 'ผู้ตายที่ถูกไล่ล่า', 'The hunted', '#8a7a68', '#4a3e30', '#e8d8a0', 1100, [18, 26], 1.3, 6, 1.0, 1, [20, 32], { weapon: null, meek: true, cols: { 6: '#e8d8a0' } }),
  M('fenrza', 'fenrza', '펜르자', 'เฟนร์ซา', 'Fenrza', '#e0d0c8', '#1e1c1e', '#ffd04a', 19900, [33, 45], 1.0, 9, 1.3, 1.55, [860, 1060], { regen: 258, boss: true, weapon: 'spear', title: { ko: '사냥의 여왕', th: 'ราชินีแห่งการล่า', en: 'Queen of the Hunt' }, cols: { 2: '#d8dce0', 3: '#1e1c1e', 4: '#141214', 5: '#0e0c0c', 10: '#3a3a3e', 9: '#e8e0cc', 12: '#ffd04a', 7: '#a8201a', 13: '#3a2a1a', 6: '#6a8aa8' } }),
  // 60차 9층 멈춘 시간의 도시: 초침충(떼) · 반복망령(반쯤 비친다) · 시계기사(망치) · 시계 해골 · 멈춘 시민(먼저 덤비지 않는다) / 층주 크로벨, 멈춘 시간의 영주
  M('tickbug', 'tickbug', '시간을 낭비한 벌레', 'แมลงผลาญเวลา', 'Bug that wasted its time', '#a8823a', '#6a5a3a', '#ff4a2a', 510, [14, 20], 1.78, 8, 0.75, 1.2, [14, 22], { jit: 0.08, weapon: null, swarm: 3, cols: { 14: '#8a6a2e', 9: '#86a2a6', 15: '#120c08', 12: '#7a5426', 13: '#2e2622', 10: '#d8cfb8', 6: '#ff3a1a' } }),
  M('loopwraith', 'loopwraith', '반복망령', 'วิญญาณวนซ้ำ', 'Looping wraith', '#141218', '#5a6070', '#e8dcb0', 1500, [30, 44], 0.95, 8, 1.0, 1.06, [42, 62], { weapon: null, ghost: true, cols: { 3: '#5a6070', 4: '#4a5060', 12: '#e8dcb0', 15: '#1a1814', 9: '#c8e0ff', 7: '#d8a850', 14: '#a8904a' } }),
  M('clockknight', 'clockknight', '시계기사', 'อัศวินนาฬิกา', 'Clock knight', '#a8823a', '#4a1a1a', '#d8b048', 2300, [40, 56], 0.85, 8, 1.25, 1.1, [50, 74], { weapon: 'maul', cols: { 14: '#a8823a', 12: '#d8b048', 9: '#f0e8d0', 15: '#2a2016', 4: '#3a2a1a', 5: '#2a2016' } }),
  M('clockbones', 'bones', '시계 해골', 'โครงกระดูกนาฬิกา', 'Clockwork bones', '#d8ccb0', '#3a3024', '#d8b048', 760, [24, 34], 1.2, 7, 0.88, 1, [15, 26], { weapon: 'hook', cols: { 10: '#d8ccb0' } }),
  M('stillcitizen', 'debtor', '멈춘 시민', 'พลเมืองที่หยุดนิ่ง', 'Stilled citizen', '#a8a8b0', '#4a4e5a', '#c8d0e0', 1200, [18, 26], 0.6, 6, 1.0, 1, [22, 34], { weapon: null, meek: true, cols: { 10: '#c8c8d0', 14: '#8a8a90' } }),
  M('crovel', 'crovel', '크로벨', 'โครเวล', 'Crovel', '#d8ccc4', '#2a1a34', '#d8b048', 22800, [30, 40], 0.9, 9, 1.3, 1.55, [960, 1180], { regen: 283, boss: true, weapon: 'sealstaff', title: { ko: '멈춘 시간의 영주', th: 'เจ้าแห่งเวลาที่หยุดนิ่ง', en: 'Lord of Stopped Time' }, cols: { 2: '#a8a8ac', 3: '#2a1a34', 4: '#1a1420', 5: '#100c14', 12: '#d8b048', 14: '#c8a860', 15: '#1a1614', 9: '#c8e0ff', 7: '#d8a850', 6: '#8a3a3a' } }),
  // 60차 3단계 10층 부패의 궁정
  // 183차 부패충 리모델: 땅에 깔린 구더기 배(안에서 밀어내는 얼굴 · 손바닥 혹)의 앞쪽이 사람 상반신처럼 곧추선다 — 꿰맨 얼굴 · 작은 눈 여섯 · 갈고리 엄니 · 긴 팔의 검은 손톱 (bakearach.py rotmaw)
  M('rotworm', 'rotworm', '부패충', 'หนอนเน่า', 'Rot grub', '#a89c84', '#2e2210', '#b8e83a', 460, [14, 20], 1.72, 8, 0.78, 1.8, [13, 19], { jit: 0.07, weapon: null, swarm: 3, cols: { 9: '#9a8a4e', 7: '#6e5e38', 4: '#2e2210', 15: '#0c0806', 10: '#cfc2a4', 6: '#e8ff5a', 12: '#b8e83a', 13: '#7a6650' } }),
  M('blackservant', 'blackservant', '검은 시종', 'คนรับใช้สีดำ', 'Black servant', '#d8d0c8', '#141216', '#ece8e2', 1700, [34, 48], 1.05, 8, 1.05, 1.06, [46, 68], { weapon: 'knife', cols: { 1: '#d8d0c8', 3: '#141216', 4: '#1a181c', 5: '#0e0c0e', 9: '#ece8e2', 10: '#f4f2ee', 14: '#c8ccd4', 15: '#2a1a1e', 7: '#5a6a2a', 2: '#0e0c10' } }),
  M('fallenknight', 'fallenknight', '타락기사', 'อัศวินตกต่ำ', 'Fallen knight', '#6a6458', '#4a1a1e', '#a8883a', 2500, [42, 60], 0.85, 8, 1.25, 1.12, [54, 80], { weapon: 'arming', cols: { 14: '#6a6458', 12: '#a8883a', 7: '#6a8a3a', 3: '#4a1a1e', 4: '#2a2420', 15: '#141210', 5: '#2a2420' } }),
  M('rotbones', 'bones', '부패한 해골', 'โครงกระดูกเน่า', 'Rotting bones', '#b8ac8a', '#3a4a2a', '#a8c84a', 820, [26, 36], 1.2, 7, 0.88, 1, [16, 28], { weapon: 'hook', cols: { 10: '#b8ac8a' } }),
  M('feastghost', 'debtor', '굶은 연회객', 'แขกงานเลี้ยงผู้หิวโหย', 'Starved guest', '#a89a88', '#4a2a3a', '#d8c8a0', 1250, [20, 28], 0.6, 6, 1.0, 1, [24, 36], { weapon: null, meek: true, cols: { 10: '#d8ccb8', 14: '#8a7a6a' } }),
  M('morbia', 'morbia', '모르비아', 'มอร์เบีย', 'Morbia', '#c8b8a8', '#6a5a6a', '#8aa04a', 22900, [29, 38], 0.9, 9, 1.3, 1.6, [1060, 1300], { regen: 303, boss: true, weapon: 'sickle', title: { ko: '부패의 여왕', th: 'ราชินีแห่งความเน่าเปื่อย', en: 'Queen of Rot' }, cols: { 1: '#c8b8a8', 9: '#6a5a6a', 3: '#3a1a2a', 7: '#8aa04a', 12: '#c8a070', 13: '#3a2a1a', 2: '#1a1418', 8: '#6a1a2a', 5: '#2a1a1a', 6: '#4a2a1a' } }),
  // 11층 무명의 서고
  M('paperwraith', 'paperwraith', '종이망령', 'วิญญาณกระดาษ', 'Paper wraith', '#e8e0cc', '#c8b890', '#a8d8ff', 1650, [32, 46], 0.95, 8, 1.0, 1.06, [48, 70], { weapon: null, ghost: true, cols: { 1: '#e8e0cc', 9: '#e8e0cc', 3: '#c8b890', 15: '#141018', 4: '#5a5040', 6: '#a8d8ff', 10: '#e8e0cc' } }),
  M('blankfiend', 'blankfiend', '백지귀', 'ปีศาจหน้ากระดาษ', 'Blank fiend', '#e8e6e0', '#f4f2ec', '#2a2826', 2100, [40, 56], 1.0, 8, 1.15, 1.1, [54, 78], { weapon: null, cols: { 1: '#e8e6e0', 9: '#f4f2ec', 4: '#a8a49a', 15: '#2a2826', 3: '#d8d4cc', 5: '#e8e6e0' } }),
  M('memcollector', 'memcollector', '기억수집가', 'นักสะสมความทรงจำ', 'Memory collector', '#b89a80', '#3a3a4a', '#a8e8ff', 1900, [36, 52], 0.9, 9, 1.1, 1.05, [52, 76], { weapon: 'hook', cols: { 1: '#b89a80', 3: '#3a3a4a', 4: '#2a2a34', 5: '#1a1a20', 13: '#5a4a30', 9: '#c8e0f0', 12: '#a8e8ff', 14: '#a8884a', 6: '#4ab0d0', 2: '#2a2018' } }),
  M('inkbones', 'bones', '잉크 해골', 'โครงกระดูกหมึก', 'Ink-stained bones', '#c8c0b0', '#141018', '#4a6aa8', 860, [27, 38], 1.2, 7, 0.88, 1, [17, 29], { weapon: 'hook', cols: { 10: '#c8c0b0' } }),
  M('lostname', 'ash', '이름 잃은 자', 'ผู้สูญเสียนาม', 'One who lost a name', '#a8a49a', '#5a5a5a', '#e8e4d8', 1300, [20, 28], 0.6, 6, 1.0, 1, [25, 38], { weapon: null, meek: true, cols: { 6: '#e8e4d8' } }),
  M('enochra', 'enochra', '에노크라', 'เอโนครา', 'Enochra', '#d8ccc0', '#141218', '#c9a23e', 24600, [28, 36], 0.9, 9, 1.3, 1.62, [1150, 1400], { regen: 318, boss: true, weapon: 'ledger', title: { ko: '서고의 여주인', th: 'นายหญิงแห่งหอสมุด', en: 'Mistress of the Archive' }, cols: { 1: '#d8ccc0', 3: '#141218', 4: '#0e0c12', 9: '#e8dcc0', 10: '#f4f0e8', 12: '#c9a23e', 13: '#4a2a1a', 14: '#8a8a90', 15: '#0a0a10', 2: '#e8e4dc', 6: '#3a6a8a', 5: '#141018' } }),
  // 12층 왕관 없는 황궁
  M('ironmask', 'ironmask', '철면병', 'ทหารหน้ากากเหล็ก', 'Iron-mask soldier', '#6a6a70', '#7a1a1a', '#c9a23e', 2000, [40, 56], 1.0, 9, 1.15, 1.06, [56, 80], { weapon: 'spear', cols: { 3: '#7a1a1a', 4: '#2a2228', 5: '#1a1418', 14: '#6a6a70', 12: '#c9a23e', 7: '#d8d0c0', 15: '#0a0a0c' } }),
  M('dominion', 'dominion', '지배귀', 'ปีศาจผู้ปกครอง', 'Dominion fiend', '#8a6a7a', '#3a1a4a', '#ff4a6a', 2300, [44, 60], 0.9, 9, 1.2, 1.08, [60, 86], { weapon: 'sealstaff', cols: { 1: '#8a6a7a', 3: '#3a1a4a', 4: '#2a1438', 12: '#d8b048', 10: '#2a2420', 14: '#6a6a70', 6: '#ff4a6a', 2: '#1a1018', 5: '#1a1018', 9: '#d8b048' } }),
  M('palacegiant', 'palacegiant', '황궁거인', 'ยักษ์แห่งพระราชวัง', 'Palace giant', '#5a5a62', '#5a1a2a', '#ff8a3a', 3200, [52, 72], 0.75, 8, 1.4, 1.5, [72, 104], { weapon: 'maul', cols: { 14: '#5a5a62', 12: '#c9a23e', 3: '#5a1a2a', 4: '#2a2228', 15: '#141214', 9: '#8a8a90', 6: '#ff8a3a' } }),
  M('palacebones', 'bones', '황궁 해골', 'โครงกระดูกในวัง', 'Palace bones', '#d8ccb0', '#5a1a2a', '#c9a23e', 900, [28, 40], 1.2, 7, 0.88, 1, [18, 30], { weapon: 'hook', cols: { 10: '#d8ccb0' } }),
  M('courtier', 'debtor', '몰락한 신하', 'ขุนนางผู้ตกยาก', 'Fallen courtier', '#a8988a', '#3a2a4a', '#d8c070', 1350, [20, 28], 0.6, 6, 1.0, 1, [26, 40], { weapon: null, meek: true, cols: { 10: '#d8c8a8', 14: '#a8904a' } }),
  M('thanator', 'thanator', '타나토르', 'ธานาทอร์', 'Thanator', '#e8e0cc', '#2a2a30', '#ff3a2a', 27200, [24, 32], 0.9, 9, 1.35, 1.65, [1260, 1520], { regen: 345, boss: true, weapon: 'greatsword', title: { ko: '죽음의 황제', th: 'จักรพรรดิแห่งความตาย', en: 'Emperor of Death' }, cols: { 14: '#2a2a30', 12: '#c9a23e', 3: '#6a0e14', 4: '#1a1418', 10: '#e8e0cc', 6: '#ff3a2a', 7: '#ff4a6a', 15: '#0a0a0c' } }),
  // 141차 12층 법관 '문지방 하르덴': 1~12층을 맡은 법관 (사법국 · 열둘 가운데 하나). 개의 귀 · 작은 뿔 · 개 꼬리 · 금빛 눈 · 검은 법복에 금실 가시덩굴 (사용자 그림).
  //   악마 신전 앞 고문터를 거닐며 형벌을 지켜본다 — 네 번 말을 걸면 덤빈다 (고문하던 악마들도 함께). 층주의 다섯 배 (world: 체력은 층주 타나토르 × 5)
  M('harden', 'harden', '문지방 하르덴', 'ฮาร์เดนแห่งธรณีประตู', 'Harden of the Threshold', '#d6ccc2', '#141218', '#e8a030', 27200, [24, 32], 0.85, 9, 1.35, 1.4, [5000, 5800], { regen: 690, weapon: 'sealstaff', judge: true, title: { ko: '열두 층의 법관', th: 'ตุลาการแห่งสิบสองชั้น', en: 'Judge of the Twelve Floors' }, cols: { 1: '#d6ccc2', 2: '#16141a', 3: '#141218', 4: '#0e0c10', 5: '#0a0a0c', 6: '#e8a030', 7: '#b04c4c', 9: '#cfc8bc', 10: '#2e282e', 12: '#b8923a', 13: '#5a4c56', 14: '#d8b048', 15: '#0a080a' } }), // 141차: 전용 몸 (검은 법복 · 개의 귀 · 작은 뿔 · 개 꼬리 · 봉인 지팡이) · 노전은 층주의 두 배쯤 (한 시간에 한 번)
  // 13층 심연의 옥좌 — 무형귀는 다른 괴물의 몸을 빌려 모습이 바뀌고 · 심연의 그림자는 마주친 사람의 모습을 흡수한다 (world)
  M('formless', 'whisperer', '무형귀', 'ปีศาจไร้รูป', 'Formless fiend', '#1a1424', '#0e0a14', '#9a6aff', 2400, [46, 62], 1.74, 9, 1.2, 1.08, [64, 92], { jit: 0.07, weapon: null }),
  M('voidgiant', 'voidgiant', '공허거인', 'ยักษ์แห่งความว่างเปล่า', 'Void giant', '#0a080e', '#0a080e', '#8a4aff', 3600, [56, 76], 0.72, 8, 1.45, 1.55, [78, 112], { weapon: null, cols: { 1: '#0a080e', 15: '#0a080e', 12: '#8a4aff', 3: '#000000', 9: '#f4f0ff', 14: '#2a2434' } }),
  M('abyssshadow', 'ash', '심연의 그림자', 'เงาแห่งห้วงลึก', 'Abyss shadow', '#141020', '#0a0810', '#c8a8ff', 2600, [48, 66], 1.05, 9, 1.2, 1, [68, 96], { weapon: null }),
  M('formlessking', 'formlessking', '무형왕', 'ราชาไร้รูป', 'The Formless King', '#141020', '#141020', '#9a6aff', 29400, [23, 31], 0.95, 10, 1.35, 1.7, [1450, 1760], { regen: 364, boss: true, weapon: 'saber', title: { ko: '심연의 지배자', th: 'ผู้ปกครองห้วงลึก', en: 'Ruler of the Abyss' }, cols: { 3: '#141020', 4: '#0a0810', 14: '#5a5a68', 12: '#9a6aff', 15: '#06040a', 6: '#c8a8ff', 9: '#3a3050', 1: '#06040a' } }),
  // 31차 필드 보스 (사용자 설정집 「지옥 13층 · 필드보스 설정집」): 층주와 다른 희귀 개체 — 하루 한 번, 날마다 다른 자리에. 몸은 있는 것을 빌려 색과 크기로 (전용 모습은 나중에)
  M('rokk', 'rokkb', '로크', 'ร็อก', 'Rokk', '#6e6862', '#3a3430', '#ff8a3a', 8000, [30, 44], 0.95, 8, 1.2, 1.5, [700, 900], { regen: 300, weapon: null, title: { ko: '재등짐승', th: 'สัตว์หลังเถ้า', en: 'Ashback' }, cols: { 2: '#4a4440', 13: '#5a5450', 14: '#7a5a3a', 15: '#1a1614' } }), // 48차: 전용 몸 (굽은 등의 돌덩이 · 엄니)
  M('gulon', 'gulonb', '굴론', 'กูลอน', 'Gulon', '#4e5a3a', '#7a8452', '#d8f04a', 7800, [32, 46], 0.9, 8, 1.15, 1.85, [760, 960], { regen: 172, weapon: null, title: { ko: '빈배의 포식자', th: 'ผู้กลืนกินท้องกลวง', en: 'Hollow Maw' }, cols: { 11: '#e8e0c0', 13: '#3a3020' } }), // 48차: 전용 몸 (빈 항아리 두꺼비)
  M('merk', 'merkb', '메르크', 'เมิร์ก', 'Merk', '#2a2018', '#2a2018', '#b02018', 10000, [32, 46], 0.95, 8, 1.1, 1.65, [820, 1020], { regen: 192, weapon: null, title: { ko: '계약포식자', th: 'ผู้กลืนสัญญา', en: 'Contract Eater' }, cols: { 14: '#4a4440', 13: '#c9a23e', 10: '#e8dcc0' } }), // 48차: 전용 몸 (걸어다니는 금고)
  M('ferron', 'ferronb', '페론', 'เฟอร์รอน', 'Ferron', '#3a3430', '#4a2a1a', '#ff7a1a', 10800, [34, 48], 0.85, 8, 1.15, 1.55, [900, 1150], { regen: 209, weapon: null, title: { ko: '용광로의 심장', th: 'หัวใจเตาหลอม', en: 'Furnace Heart' }, cols: { 15: '#2a2420', 14: '#4a4038', 13: '#8a7a6a' } }), // 48차: 전용 몸 (굴뚝 달린 용광로)
  // 43차 5층 가면의 도시: 가면귀(웃는 얼굴로 다가와 찌른다) · 속삭임꾼(소문을 퍼뜨려 둘레의 괴물을 부른다) · 인형병사(쓰러져도 실에 끌려 한 번 다시 선다) · 가면 쓴 해골(우리 것)
  M('maskfiend', 'maskfiend', '가면귀', 'ผีหน้ากาก', 'Mask fiend', '#efe8dc', '#8a8680', '#d84a5a', 1250, [26, 38], 1.15, 7, 0.95, 1, [24, 40], { weapon: 'rapier', feign: true, cols: { 10: '#f2eee6', 15: '#0e0c0c', 12: '#d84a5a', 9: '#141214', 14: '#b8a070', 4: '#1a1818' } }),
  M('whisperer', 'whisperer', '속삭임꾼', 'นักกระซิบ', 'Whisperer', '#8a9078', '#3a4430', '#c8a040', 900, [18, 28], 1.3, 9, 0.85, 1, [18, 32], { weapon: null, rumor: true, cols: { 9: '#2a3020', 15: '#1a0a0a', 10: '#e8e0c8', 12: '#c8a040', 4: '#1e221a' } }),
  M('puppetsoldier', 'puppet', '인형병사', 'ทหารหุ่นเชิด', 'Puppet soldier', '#b88a5a', '#a8281e', '#e0b437', 1400, [28, 40], 1.42, 8, 1.05, 1.05, [26, 42], { jit: 0.06, weapon: 'saber', revive: true, cols: { 13: '#b88a5a', 4: '#6a4a2a', 10: '#f2eee6', 12: '#d8483a', 15: '#141214', 14: '#e0b437', 9: '#d8d4cc' } }),
  M('maskbones', 'bones', '가면 쓴 해골', 'โครงกระดูกสวมหน้ากาก', 'Masked bones', '#e8e2d4', '#2a2430', '#d84a5a', 520, [16, 26], 1.25, 7, 0.88, 1, [9, 16], { weapon: 'hook', cols: { 10: '#f2eee6' } }), // 해골은 층마다 우리 것
  M('marcion', 'marcion', '마르시온', 'มาร์ซิออน', 'Marcion', '#d8d0c8', '#141016', '#a82030', 14100, [38, 52], 0.9, 9, 1.5, 1.55, [600, 760], { regen: 209, boss: true, weapon: 'sealstaff', title: { ko: '천 개의 가면을 가진 자', th: 'ผู้มีหน้ากากพันหน้า', en: 'He of a Thousand Masks' }, cols: { 9: '#3a1a2a', 10: '#ece6da', 14: '#d8b048', 12: '#a82030', 15: '#08060a', 4: '#100c10', 5: '#0a080a' } }),
  // 43차 5층 필드 보스: 마네트, 실의 어미 — 도자기 가면을 쓴 거대한 목각 인형 (손끝의 검은 실로 작은 인형을 부린다)
  M('manette', 'manette', '마네트', 'มาเนตต์', 'Manette', '#a87a4a', '#5a2a4a', '#c83a3a', 11900, [36, 50], 0.8, 8, 1.2, 2.0, [950, 1200], { regen: 227, weapon: null, title: { ko: '실의 어미', th: 'มารดาแห่งเส้นด้าย', en: 'Mother of Threads' }, cols: { 13: '#a87a4a', 4: '#5a3a22', 10: '#f4f0ea', 12: '#c83a3a', 15: '#141014', 9: '#e8e0d0' } }),
  // 48차 6~13층 필드 보스 (설정집) — 층이 열리면 하루 한 번. 몸은 있는 것을 빌려 색과 크기로
  M('irene', 'iren', '이렌', 'ไอเรน', 'Iren', '#b8d8f0', '#8a90a8', '#c8e0ff', 13200, [36, 50], 1.0, 8, 1.0, 1.9, [1100, 1400], { regen: 255, weapon: 'rapier', title: { ko: '거울의 쌍생자', th: 'คู่แฝดแห่งกระจก', en: 'Mirror Twin' }, cols: { 9: '#f0f6ff', 14: '#d8dce4', 12: '#c8e8ff', 15: '#1a2030' } }), // 59차: 전용 몸 (수정 몸 · 은 가면 · 빛나는 금)
  M('varg', 'varg', '바르그', 'วาร์ก', 'Varg', '#3a4a4a', '#2a3434', '#7ad0d0', 15300, [38, 54], 0.8, 8, 1.2, 2.6, /* 183차: 1.5 → 2.6 (납작한 등딱지라 다른 필드 보스보다 작아 보였다) */ [1250, 1550], { regen: 263, weapon: null, title: { ko: '침몰한 감옥', th: 'คุกที่จมลง', en: 'Sunken Prison' }, cols: { 3: '#26302e', 4: '#1a2220', 10: '#b8b098', 14: '#4a4e54', 13: '#5a321c', 6: '#7ad0d0', 15: '#101010', 12: '#7ad0d0' } }), // 59차: 전용 몸 (등에 감옥을 진 게)
  M('ornel', 'ornel', '오르넬', 'ออร์เนล', 'Ornel', '#2a241e', '#1a1612', '#d89a3a', 17000, [40, 56], 1.05, 9, 1.05, 1.45, [1400, 1700], { regen: 280, weapon: null, title: { ko: '검은 뿌리사슴', th: 'กวางรากดำ', en: 'Black Root Stag' }, cols: { 3: '#2a241e', 4: '#1a1612', 13: '#14100c', 15: '#0a0806', 12: '#3a4a2a', 6: '#d89a3a' } }), // 60차: 전용 몸 (가지 뿔 사슴)
  M('temrok', 'temrok', '템록', 'เท็มร็อก', 'Temrok', '#8a6a3a', '#3a3430', '#f2d27a', 19700, [42, 58], 0.85, 8, 1.2, 1.5, [1550, 1900], { regen: 307, weapon: null, title: { ko: '열세 번째 종', th: 'ระฆังที่สิบสาม', en: 'Thirteenth Bell' }, cols: { 14: '#8a6a3a', 12: '#4a8a7a', 13: '#3a3430', 9: '#c9a23e', 15: '#140e0a', 10: '#a8904a', 4: '#d8ccb0' } }), // 60차: 전용 몸 (걷는 종)
  M('molden', 'molden', '몰덴', 'โมลเดน', 'Molden', '#6a5a2a', '#2a2410', '#e0c84a', 19600, [44, 60], 0.85, 8, 1.15, 1.75, [1700, 2100], { regen: 328, weapon: null, title: { ko: '금빛 부식수', th: 'ไม้ผุทองคำ', en: 'Gilded Rot' }, cols: { 1: '#2e2416', 13: '#33271a', 15: '#140f08', 7: '#4e5e22', 14: '#e0b84a', 12: '#ffe07a', 9: '#7a5a1e', 4: '#3a2a10', 6: '#ffe07a' } }), // 95차: 전용 몸 (구르마 몸을 빌리던 것 — 뿌리 다리 · 금 식기 박힌 썩은 고목 · 고개 숙인 꽃봉오리 머리). 몸이 커진 만큼 크기 2.1 → 1.75
  M('nomel', 'whisperer', '노멜', 'โนเมล', 'Nomel', '#e8e2d4', '#2a2420', '#f4f0e6', 21100, [46, 62], 0.95, 9, 1.05, 2.0, [1850, 2300], { regen: 344, weapon: null, title: { ko: '이름을 먹는 책', th: 'หนังสือกินชื่อ', en: 'Name-Eating Book' } }),
  M('argon', 'forgeknight', '아르곤', 'อาร์กอน', 'Argon', '#4a4a50', '#2a1a1a', '#c8a040', 23200, [50, 66], 0.9, 8, 1.2, 2.2, [2100, 2600], { regen: 376, weapon: 'greatsword', title: { ko: '빈 왕좌의 전차', th: 'รถศึกบัลลังก์ว่าง', en: 'Chariot of the Empty Throne' } }),
  M('nullmaw', 'bloat', '널', 'นัลล์', 'Null', '#0e0c12', '#06060a', '#7a4aff', 25300, [56, 74], 0.8, 10, 1.25, 2.3, [2600, 3200], { regen: 394, weapon: null, title: { ko: '별을 삼킨 것', th: 'ผู้กลืนดวงดาว', en: 'Starless Maw' } }),
  // 147차 14층 반쪽빵 골목 — 몸은 있는 것을 빌려 색으로 (전용 몸은 차례로): 굶은 배급줄(목이 긴 망자 · 빈 배급표) · 반죽귀(상처를 반죽으로 메운 부푼 몸 · 등에 반달 그을음) ·
  //   배급 집행관(밀대 팔 · 앞치마) · 화덕 해골(그을린 뼈 · 갈비 사이 숯불) / 층주 빵지기 반치(거대한 밀판) / 필드보스 검댕등 화덕멧돼지(등이 검댕으로 굳은 네발 짐승)
  // 150차 난이도: 13층보다 '조금' 세게 — 147차 값은 13층 대비 한 대 피해 약 1.7배(기사급 감쇠 없음) · 굶은 배급줄은 둘씩 나와 사실상 두 배였다.
  //   이제 13층 한 마리 평균(체력 약 9,500 · 초당 피해 약 104) 대비: 배급줄 한 쌍 체력 +5% · 피해 +10% / 반죽귀 +6% · +5% / 집행관 +7% · +8% / 반치 체력 +6% · 피해 +5% / 검댕등 +6% · +4%
  M('starveling', 'starveling', '굶은 배급줄', 'แถวรอรับแจกที่หิวโหย', 'Starving queue', '#a8a29a', '#4a4640', '#f2e8c8', 1450, [16, 22], 1.1, 9, 1.15, 1.06, [38, 54], { weapon: null, ghost: true, swarm: 2, cols: { 2: '#3a3630', 3: '#6a6660', 4: '#4a4640', 5: '#8a8278', 6: '#f8f0d8', 10: '#e8dcc0', 12: '#e8dcc0', 13: '#6a4a30', 15: '#141210' } }),
  M('doughfiend', 'doughfiend', '반죽귀', 'ปีศาจแป้งโด', 'Dough fiend', '#e6dcc4', '#c8b89a', '#ff8a3a', 3700, [58, 76], 0.66, 8, 1.5, 1.5, [82, 116], { weapon: null, cols: { 1: '#c8b490', 4: '#3a2a1e', 5: '#1a1410', 7: '#c8bca4', 10: '#f2ead8', 12: '#ff8a3a', 13: '#2a1c14', 15: '#140e0c' } }),
  M('rationkeeper', 'rationkeeper', '배급 집행관', 'ผู้คุมการแจกจ่าย', 'Ration enforcer', '#8a7a6a', '#e8e0d0', '#ff7a2a', 2650, [48, 64], 0.95, 9, 1.2, 1.08, [70, 98], { weapon: null, cols: { 1: '#b89a80', 3: '#3a3430', 4: '#2a221c', 5: '#141010', 7: '#e8e0d0', 9: '#f2ecdc', 10: '#efe8d8', 12: '#c8a060', 13: '#8a6a42', 14: '#6a5a4a', 15: '#0e0a08' } }),
  M('ovenbones', 'bones', '화덕 해골', 'โครงกระดูกเตาอบ', 'Oven bones', '#3a3230', '#1a1412', '#ff6a1a', 1100, [32, 44], 1.2, 7, 0.88, 1, [20, 32], { weapon: 'hook', cols: { 10: '#4a403a' } }),
  M('banchi', 'banchi', '빵지기 반치', 'บันชิ ผู้เฝ้าขนมปัง', 'Banchi the Bread-Keeper', '#c8b8a0', '#e8e0cc', '#ff8a2a', 30500, [23, 31], 0.9, 10, 1.4, 1.85, [1650, 1980], { regen: 375, boss: true, weapon: 'peel', title: { ko: '반달의 제빵사', th: 'คนอบขนมปังแห่งจันทร์ครึ่งเสี้ยว', en: 'Baker of the Half-Moon' }, cols: { 3: '#a89a80', 4: '#2a2018', 5: '#141010', 7: '#d8d0bc', 9: '#f2ece0', 10: '#f2ead8', 11: '#e8dcc0', 12: '#ff8a2a', 13: '#6a4a2a', 15: '#100c0a' } }),
  M('ovenboar', 'ovenboar', '화덕멧돼지', 'หมูป่าเตาอบ', 'Oven boar', '#3a2e28', '#1a1412', '#ff7a2a', 26800, [58, 77], 1.0, 10, 1.25, 1.75, [2900, 3500], { regen: 405, weapon: null, title: { ko: '검댕등', th: 'หลังเขม่า', en: 'Sootback' }, cols: { 1: '#30261f', 2: '#0e0a08', 5: '#2a2018', 9: '#6a4a3e', 10: '#d8cfb8', 12: '#ff7a2a', 13: '#0e0a08', 14: '#6a6460', 15: '#0a0808' } }),
  // 206차 15층 갈라진 우물터 (내부 설정: 들판의 악마는 지옥에 취업한 영혼 — 생전의 죄와 닮은 일에 배치되어 몸이 일의 모양으로 굳었다)
  //   207차: 들판 악마 여섯 · 경비병도 전용 몸 (206차엔 다른 층 몸을 색만 바꿔 빌렸다)
//   마른입(빈 국자를 든 목마른 망자 · 둘씩) · 갈라귀(갈라진 흙 판갑을 두른 긴 몸 · 사람 머리뼈) · 물세 징수꾼(물값 장부) · 소금덩이(마른 우물 바닥의 소금이 엉겨 사람 꼴이 된 것) · 우물 해골
  //   + 물 찾는 망자(먼저 덤비지 않는다) / 층주 우물주 갈쇠(전용 몸 · 사슬 끝에 무쇠 바가지) / 필드보스 두레박메기(전용 몸 · 등에 물통을 진 거대한 메기 · 톱니 박힌 두레박을 휘두른다)
  //   난이도: 14층보다 조금 세게 — 한 마리 평균 체력 +4~6% · 피해 +5% 안팎 · 층주 체력 +7% · 필드보스 +7%
  M('parchmouth', 'parchmouth', '마른입', 'ปากแห้งผาก', 'Parchmouth', '#b0957a', '#6a5440', '#f2dcb0', 1520, [17, 23], 1.12, 9, 1.15, 1.08, [40, 56], { weapon: 'ladle', swarm: 2, cols: { 1: '#b0957a', 2: '#3a3028', 3: '#6a5440', 4: '#4a3a2c', 5: '#3a2c20', 9: '#8a5a4a', 10: '#c8a888', 11: '#2a120c', 12: '#f2dcb0', 13: '#6a4a2a', 15: '#140e0a' } }),
  M('cracklurk', 'cracklurk', '갈라귀', 'ปีศาจรอยแยก', 'Crack lurker', '#8a6a4a', '#5a4230', '#ffd27a', 2950, [46, 62], 0.95, 8, 1.3, 1.95, [74, 104], { jit: 0.06, weapon: null, cols: { 1: '#8a6a4a', 3: '#7a2a2a', 4: '#5a4230', 5: '#3a2a1c', 10: '#d8c4a0', 12: '#ffb85a', 13: '#4a3626', 14: '#b8963a', 15: '#24160c' } }),
  M('waterbailiff', 'waterbailiff', '물세 징수꾼', 'ผู้เก็บภาษีน้ำ', 'Water-tax bailiff', '#8a7262', '#2e2a26', '#d8b060', 2780, [50, 67], 0.95, 9, 1.2, 1.1, [74, 102], { weapon: 'ledger', cols: { 1: '#d8c0a4', 2: '#1a1612', 3: '#2a2a30', 4: '#3a3430', 5: '#1a1612', 6: '#1a1210', 9: '#6a5a48', 10: '#e8dcc0', 12: '#b82a24', 13: '#6a4a2a', 14: '#c8a24a', 15: '#0e0c0a' } }),
  M('saltgolem', 'saltgolem', '소금덩이', 'ก้อนเกลือ', 'Salt hulk', '#d8d0c0', '#a89c88', '#c8e8f0', 3900, [60, 80], 0.62, 8, 1.55, 1.55, [86, 120], { weapon: 'boathook', cols: { 1: '#a8b4b8', 3: '#e8e4da', 4: '#c8c2b4', 5: '#8a8070', 7: '#5a4a38', 9: '#c8b4a0', 10: '#8a7a5a', 12: '#c8e8f0', 13: '#6a4a2a', 15: '#2a2620' } }),
  M('wellbones', 'wellbones', '우물 해골', 'โครงกระดูกในบ่อ', 'Well bones', '#c8b898', '#4a3a2a', '#e8d8a0', 1180, [34, 46], 1.2, 7, 0.88, 1, [22, 34], { weapon: 'hook', cols: { 1: '#cfc0a0', 7: '#5a6a3a', 10: '#8a7a5a', 12: '#9ad8e8', 14: '#6a5a4a', 15: '#140e0a' } }),
  M('dryseeker', 'dryseeker', '물 찾는 망자', 'ผู้ตายที่ตามหาน้ำ', 'Water-seeking dead', '#a8987e', '#5a4a3a', '#d8e8f0', 1300, [20, 28], 0.6, 6, 1.0, 1, [28, 42], { weapon: null, meek: true, cols: { 1: '#a8987e', 2: '#2a241e', 3: '#8a7e68', 4: '#5a4a3a', 5: '#3a2e22', 7: '#c8a058', 10: '#7a6a50', 12: '#d8e8f0', 13: '#6a4a2a', 14: '#6a645a', 15: '#140e0a' } }),
  M('galsoe', 'galsoe', '우물주 갈쇠', 'กัลเซ เจ้าแห่งบ่อน้ำ', 'Galsoe, Lord of the Well', '#5a4a3a', '#2a2620', '#9ad8e8', 32800, [24, 33], 0.9, 10, 1.4, 1.9, [1780, 2120], { regen: 392, boss: true, weapon: 'chainladle', title: { ko: '마지막 한 바가지', th: 'ทัพพีสุดท้าย', en: 'The Last Ladleful' }, cols: { 1: '#8a6e52', 2: '#3a3632', 3: '#3c3a4e', 4: '#2a2620', 5: '#1e1812', 6: '#0e1418', 7: '#e8e2d4', 9: '#b8ae98', 10: '#8a7a5a', 12: '#9ad8e8', 13: '#4a3020', 14: '#5e5a54', 15: '#141210' } }),
  M('bucketcat', 'bucketcat', '두레박메기', 'ปลาดุกถังตัก', 'Bucket catfish', '#5a5448', '#8a7e64', '#c8e8f0', 28600, [61, 81], 0.95, 10, 1.25, 1.85, [3050, 3650], { regen: 422, weapon: null, title: { ko: '마른 바닥의 수염', th: 'หนวดแห่งก้นบ่อแห้ง', en: 'Whiskers of the Dry Bed' }, cols: { 1: '#4a4636', 2: '#2a2820', 3: '#7a6a4a', 5: '#2a261e', 9: '#a89e84', 10: '#9a8a70', 11: '#5a2a22', 12: '#c8e8f0', 13: '#6a4a2e', 14: '#5a5a56', 15: '#121010' } }),
  // 331차 16층 지워진 문패길 (남의 집을 빼앗고 이름을 긁어낸 죄): 붉은 살의 사람꼴 악마 넷 — 문따는 자(빠르고 둘씩) · 이삿짐을 훔치는 자(짐을 진 큰 몸) · 강제집행인(쇠망치) · 전기기사(전기 — 갑옷이 반만 듣는다)
  M('doorpick', 'doorpick', '문따는 자', 'มารสะเดาะกลอน', 'Lock-picker', '#a8322a', '#6a7078', '#ffb03a', 1980, [32, 44], 1.24, 9, 0.98, 1.05, [48, 66], { jit: 0.07, weapon: 'crowbar', swarm: 2, cols: { ...RED16, 3: '#6a7078', 4: '#3a3430', 9: '#5a3a22', 10: '#d8d0b8' } }),
  M('mover', 'mover', '이삿짐을 훔치는 자', 'มารขโมยของขนย้าย', 'Moving-day thief', '#a8322a', '#3a5a8a', '#ffb03a', 3560, [56, 74], 0.86, 8, 1.35, 1.22, [84, 116], { jit: 0.05, weapon: 'club', cols: { ...RED16, 3: '#e4e0d4', 4: '#4a4a3a', 7: '#8a2a4a', 9: '#c8a03a', 10: '#d8d4c4' } }),
  M('evictor', 'evictor', '강제집행인', 'มารบังคับไล่ที่', 'Evictor', '#a8322a', '#5a6058', '#ffb03a', 3280, [60, 80], 0.94, 9, 1.28, 1.24, [80, 110], { weapon: 'maul', cols: { ...RED16, 3: '#5a6058', 4: '#2a2c30', 7: '#e0b030', 9: '#d8b83a', 10: '#e0d8c0', 12: '#e83a2a' } }),
  // 334차 빈집의 불법주거자: 악마가 아니라 사람 (몸은 world.ts squatLook 이 그린다 · 몸 이름 'ash'는 자리 채움) — 방 안에만 있다
  M('squatter', 'ash', '불법주거자', 'ผู้บุกรุกบ้านร้าง', 'Squatter', '#c8a080', '#5a5048', '#e8c080', 2350, [42, 56], 1.12, 9, 1.05, 1, [52, 72], { jit: 0.06, weapon: 'pipe' }),
  M('squatterf', 'ash', '불법주거자', 'ผู้บุกรุกบ้านร้าง', 'Squatter', '#d0a888', '#6a4a4a', '#e8c080', 1980, [38, 52], 1.24, 9, 0.88, 1, [50, 70], { jit: 0.06, weapon: 'knife' }),
  M('wireman', 'wireman', '전기기사', 'มารช่างไฟ', 'Wireman', '#a8322a', '#5a6a7a', '#9ae0ff', 2720, [50, 68], 1.02, 10, 1.2, 1.12, [74, 102], { jit: 0.05, weapon: 'livewire', el: 'elec', elP: 0.6, cols: { ...RED16, 3: '#5a6a7a', 4: '#3a4048', 7: '#c86a1e', 9: '#d8a82a', 10: '#e8e4d8', 12: '#9ae0ff', 14: '#c8783a' } }),
  M('pactimp', 'pactimp', '계약집행악마', 'มารบังคับสัญญา', 'Contract enforcer', '#8a2a24', '#3a2a22', '#ffd04a', 980, [22, 30], 1.18, 14, 0.95, 0.92, [16, 24], { jit: 0.08, weapon: null, cols: { ...RED16, 1: '#8e2a26', 3: '#d8c8a0', 4: '#2a1c1a', 7: '#c8b080', 9: '#b8281e', 10: '#e0d4b0', 12: '#d8281e' } }),
  M('makin', 'makin', '집주인 막인', 'มักอิน เจ้าของบ้าน', 'Makin the Landlord', '#b83a2e', '#5a1e4a', '#9ae0ff', 34400, [25, 34], 1.02, 12, 1.3, 1.62, [1880, 2240], { regen: 408, boss: true, weapon: 'whip', el: 'elec', elP: 0.5, title: { ko: '이 골목의 모든 문', th: 'ทุกบานประตูในตรอกนี้', en: 'Every Door in This Lane' }, cols: { ...RED16, 1: '#b83a2e', 2: '#1a1214', 3: '#5a1e4a', 4: '#c8c0b0', 7: '#e0d0a0', 9: '#c89a3a', 10: '#e8e0d0', 12: '#ffd04a', 14: '#e0b23a', 15: '#1a1418' } }),
  M('doorcrab', 'doorcrab', '문짝게', 'ปูบานประตู', 'Door crab', '#7a2a22', '#3a5a4a', '#ffb03a', 30000, [64, 85], 1.0, 10, 1.3, 1.9, [3200, 3850], { regen: 440, weapon: null, title: { ko: '두드리면 열리는 것', th: 'สิ่งที่เปิดเมื่อเคาะ', en: 'What Opens When You Knock' }, cols: { ...RED16, 1: '#7a2a22', 3: '#8a3a2a', 6: '#0e0a0a', 7: '#4a5a34', 9: '#c8a080', 10: '#e8e4d8', 12: '#ffb03a', 13: '#3a5a4a', 14: '#8a8478', 15: '#2e3438' } }),
  // 103차 13층 → 14층 계단 앞: 인시토르, 깨우는 자 — 층주만큼 세다 (체력 · 피해는 world가 따로 정한다 · 들판 악마 셈에서 빠진다)
  M('insitor', 'insitor', '인시토르', 'อินซิทอร์', 'Insitor', '#5a3a44', '#1a1218', '#ff6a2a', 17000, [160, 200], 0.95, 12, 1.25, 2.3, [1500, 1800], { weapon: null, title: { ko: '깨우는 자', th: 'ผู้ปลุก', en: 'The Waker' } }),
].map((m) => [m.key, m]));
/** 31차: 층마다 하루 한 번 나오는 필드 보스 */
export const FIELD_BOSS: Record<number, string> = { 1: 'rokk', 2: 'gulon', 3: 'merk', 4: 'ferron', 5: 'manette', 6: 'irene', 7: 'varg', 8: 'ornel', 9: 'temrok', 10: 'molden', 11: 'nomel', 12: 'argon', 13: 'nullmaw', 14: 'ovenboar', 15: 'bucketcat', 16: 'doorcrab' }; // 48차: 6~13층은 층이 열리면

// ───────────────────────── 지도 ─────────────────────────
const TI = Object.fromEntries(TYPES.map((t, k) => [t, k])) as Record<TileType, number>;
function rng(seed: number) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/** 2층 여울이 구불거리는 정도 (북쪽 끝 몇 칸은 곧게: 끝에 닿기 쉽게) */
export const fordWob = (j: number) => (j < 7 ? 0 : Math.round(Math.sin(j * 0.45) * 1.2));
const hash2 = (a: number, b: number) => { let h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
/** 부드러운 값 잡음 (0~1): 해안선과 산등성이를 구불구불하게 */
function vnoise(x: number, y: number, seed: number) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
  const h = (a: number, b: number) => hash2(a + seed * 131, b - seed * 71);
  const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
  return (h(xi, yi) * (1 - sx) + h(xi + 1, yi) * sx) * (1 - sy) + (h(xi, yi + 1) * (1 - sx) + h(xi + 1, yi + 1) * sx) * sy;
}
const cache = new Map<number, Zone>();
/** 위층 통행세와 속죄의 회당 목표 (노전). 층주를 피해 지나가는 값은 아주 비싸다 */
export const TOLL: Record<number, number> = { 1: 10000, 2: 20000, 3: 30000, 4: 40000, 5: 50000, 6: 60000, 7: 70000, 8: 80000, 9: 90000, 10: 100000, 11: 110000, 12: 120000, 13: 130000, 14: 140000, 15: 150000 }; // 60차 3단계: 14층 자리를 미리
export const ATONE_GOAL: Record<number, number> = { 1: 11000, 2: 21000, 3: 31000, 4: 41000, 5: 51000, 6: 61000, 7: 71000, 8: 81000, 9: 91000, 10: 101000, 11: 111000, 12: 121000, 13: 131000, 14: 141000, 15: 151000 };
/**
 * 183차 어그로(위협) — WoW · FF14 · 리니지처럼, 괴물은 '위협'이 가장 큰 적을 노린다. 악마에게는 사람도 권속도 적이다.
 *  - 처음 알아챌 때: 알아채는 거리 안에서 가장 가까운 적(사람 · 권속)에게 위협 pull — 권속이 가까우면 권속부터
 *  - 준 피해 1 = 위협 1 · 권속의 한 대는 fam배 (곁에서 막아 선다 — 탱커처럼)
 *  - 싸우는 중 몸이 닿아 있으면(닿는 거리 + 0.6칸) 1초에 body씩 (몸으로 막는 위협)
 *  - 지금 노리는 적보다 곁(닿는 거리 + 1칸)에선 melee배, 멀리서는 range배를 넘어야 돌아선다 (자꾸 바뀌지 않게)
 *  - every초마다 cool만큼 식는다 · forget칸 넘게 멀어지거나 · 쓰러지거나 · 마을로 들어가면 잊는다
 */
export const AGGRO = { pull: 1, fam: 1.5, body: 2, melee: 1.1, range: 1.3, cool: 0.015, forget: 20, every: 0.5 } as const;
/**
 * 4층부터: 마을의 결계(보호)가 주기적으로 걷힌다. 그동안 괴물이 마을로 몰려들고, 경비병은 휴전 협약대로 움직이지 않는다.
 * 모두에게 같은 시각에 일어나도록 실제 시계로 정한다 (층마다 어긋나게).
 * 69차: 마을이 있는 층(4~9층)만 · 한 시간에 한 번 3분 (10~13층은 마을이 없으니 결계도 없다) · 151차: 14층 마을도
 */
/**
 * 184차 노전 운 (괴물이 떨구는 노전의 출렁임): 평균 100닢인 곳에서 0닢 · 2닢이 나오기도 하고 200닢이 넘게 나오기도 한다.
 * 그래도 오래 잡으면 평균과 '정확히' 같다 — 사람마다 카드 40장(배수) 한 벌을 섞어 한 장씩 뽑고, 한 벌이 끝날 때 장부를 맞춘다.
 *  - 한 벌: 0배 6장(15%) · 0.02~0.12배 6장 · 0.3~0.7배 8장 · 1.1~1.6배 10장 · 1.8~2.2배 8장 · 2.4~2.6배 2장 → 합이 정확히 40이 되게 고른다
 *  - 장부(owe): 받아야 할 평균(base)과 실제로 받은 것의 차. 괴물마다 평균이 달라 생긴 차와 반올림만 0배가 아닌 남은 장에 나눠 메우고, 한 벌의 마지막 장에서 마저 맞춘다
 *  - 한 장이 너무 많이 주지 않게: 지금까지 받아야 할 것 + 남은 장들이 되갚을 수 있는 만큼까지 (마지막 장에서 갚을 길이 없어 남지 않게)
 *  - 정예 · 우두머리는 장부에 넣지 않는다 (몇 배 큰 평균이 장부를 흔든다 — 예전처럼 폭 안에서 굴린다)
 *  - 한 시간에 보통 100~300마리 — 40마리마다 평균과 같아지고(시험: 1만 5천 번 가운데 99.8%가 1닢 안) · 200마리 뒤 어긋남은 0.04% 아래
 */
export const LUCK_N = 40;
export interface NoteLuck { deck: number[]; owe: number; at: number }
const LUCK_TIERS: [number, number, number][] = [[6, 0, 0], [6, 0.02, 0.12], [8, 0.3, 0.7], [10, 1.1, 1.6], [8, 1.8, 2.2], [2, 2.4, 2.6]];
/** 섞은 한 벌 (합 = LUCK_N) */
export function luckDeck(rnd: () => number = Math.random): number[] {
  const d: number[] = [];
  for (const [n, a, b] of LUCK_TIERS) for (let k = 0; k < n; k++) d.push(a + (b - a) * rnd());
  // 합을 정확히 40으로: 0이 아닌 카드를 같은 비율로 (2.6배 위로는 넘기지 않고 남는 몫은 나머지에)
  for (let it = 0; it < 6; it++) {
    const sum = d.reduce((x, y) => x + y, 0), free = d.filter((v) => v > 0 && v < 2.6).reduce((x, y) => x + y, 0);
    if (Math.abs(sum - LUCK_N) < 1e-9 || free <= 0) break;
    const k = (free + LUCK_N - sum) / free;
    for (let i = 0; i < d.length; i++) if (d[i] > 0 && d[i] < 2.6) d[i] = Math.min(2.6, d[i] * k);
  }
  for (let i = d.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; }
  return d;
}
/** 평균 base닢을 받을 자리에서 이번에 받을 노전 (0일 수 있다) — st는 그 사람의 장부 */
export function luckNotes(base: number, st: NoteLuck, rnd: () => number = Math.random, now = Date.now()): number {
  if (!(base > 0)) return 0;
  st.at = now;
  if (!st.deck.length) st.deck = luckDeck(rnd);
  const m = st.deck.pop()!;
  // 메울 차 = 장부 + (남은 장 수 − 남은 배수의 합) × 지금 평균 — 남은 카드가 저절로 갚을 몫은 빼고, 괴물마다 평균이 달라 생긴 차와 반올림만.
  //   그것을 0배가 아닌 남은 장에 나눠 메우고(0배 카드는 그대로 0), 한 벌의 마지막 장에서 마저 맞춘다
  //   (184차 후속: 장부를 통째로 나눠 메우던 것 → 남은 큰 카드가 또 갚아 지나치게 메워져 마지막 장에서 수십 닢이 남던 것)
  let nz = 1, rest = 0;
  for (const v of st.deck) { rest += v; if (v > 0) nz++; }
  const net = st.owe + base * (st.deck.length + 1 - (m + rest));
  // 한 장에 너무 많이 주지 않는다: 지금까지 받아야 할 것 + 남은 장들이 0닢으로 되갚을 수 있는 만큼까지 (다음 괴물이 지금의 반만 돼도) — 마지막 장에서 갚을 길이 없어 남던 것
  const cap = st.owe + base + base * 0.5 * st.deck.length;
  const want = st.deck.length ? (m > 0 ? Math.min(cap, Math.max(0, base * m + net / nz)) : 0) : base + st.owe;
  const pay = Math.max(0, Math.round(want));
  st.owe += base - pay;
  if (!Number.isFinite(st.owe)) st.owe = 0;
  return pay;
}
export const RAID = { from: 4, to: 9, every: 60 * 60, length: 3 * 60 };
/** 151차: 결계가 걷히는 층 — 마을이 있는 4~9층과 14층(반쪽빵 골목 굴뚝끝 마을 · 화덕지기) */
export const raidFloor = (f: number) => (f >= RAID.from && f <= RAID.to) || f === 14;
/** 시험용: true/false 로 강제 (null = 시계대로) */
export let raidForce: boolean | null = null;
export const setRaidForce = (v: boolean | null) => { raidForce = v; };
export function raidState(floor: number, nowMs = Date.now()): { on: boolean; left: number } {
  if (raidForce !== null) return { on: raidForce, left: raidForce ? RAID.length : RAID.every };
  if (!raidFloor(floor)) return { on: false, left: Infinity };
  const t = (Math.floor(nowMs / 1000) + floor * 211) % RAID.every;
  const start = RAID.every - RAID.length;
  return t >= start ? { on: true, left: RAID.every - t } : { on: false, left: start - t };
}
/** 2층 층주 구르마가 배불러 잠드는 먹이 수 */
export const GURMA_FULL = 1000; // 94차: 100 → 1000 (100 · 200개씩 여러 번 먹여 쌓는다)
/** 94차: 배부른 구르마가 자는 시간 — 이 동안만 여울을 건널 수 있다 */
/** 208차 구름맛 빵: 2층 구르마가 자는 시간 (10초 → 30초) */
export const CLOUD_NAP_MS = 30_000;
// 208차 층주 주기 — 쓰러뜨리면 위층 문이 5분 열린다 (15층 우물은 10분) · 문이 닫힌 뒤 다음 정각에야 층주가 다시 선다 (한 시간에 한 번 · 그 사이엔 층주가 없다)
export const gateOpenMs = (floor: number) => (floor === 15 || floor === 16 ? 10 : 5) * 60_000;
export const bossReturnAt = (downAt: number, floor: number) => Math.ceil((downAt + gateOpenMs(floor)) / 3600e3) * 3600e3;
/** 212차 위층의 악마 떼: 아래층 층주가 쓰러져 문이 열린 동안, 올라오는 계단 대기소(stairDown) 밖에 몇 마리가 기다리나 (2층 10 · 14층 20) */
export const gateWaveCount = (floor: number) => Math.min(20, 9 + Math.floor(floor * 0.8));
/** 212차: 악마 떼가 기다리는 자리 — 계단 대기소에서 걸어 닿는 땅 중 울타리 2~6칸 밖 (서로 1.6칸 넘게 떨어져) · 서버 HellSim과 내 기기가 같은 규칙 */
export function gateWaveSpots(z: Zone, n: number, rnd: () => number = Math.random): [number, number][] {
  const h = z.hell, sd = h?.safes?.find((q) => q.kind === 'stairDown');
  if (!h || !sd) return [];
  const inSafe = (i: number, j: number) => (h.safes ?? []).some((q) => Math.abs(i - q.i) <= q.r && Math.abs(j - q.j) <= q.r);
  const inVil = (i: number, j: number) => [...(h.villages ?? [h.rest])].some((r) => Math.abs(i - r.i) < r.r + 2 && Math.abs(j - r.j) < r.r + 2);
  const R = sd.r + 6, seen = new Set<number>(), q: [number, number][] = [[sd.i, sd.j]], ring: [number, number][] = [];
  seen.add(sd.j * z.W + sd.i);
  while (q.length) { // 대기소에서 걸어서 닿는 칸만 (벽 너머 · 물 건너는 빼고)
    const [i, j] = q.shift()!;
    const d = Math.max(Math.abs(i - sd.i), Math.abs(j - sd.j));
    if (d >= sd.r + 2 && !inSafe(i, j) && !inVil(i, j)) ring.push([i, j]);
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
      const ni = i + a, nj = j + b;
      if (ni < 0 || nj < 0 || ni >= z.W || nj >= z.H || Math.max(Math.abs(ni - sd.i), Math.abs(nj - sd.j)) > R || seen.has(nj * z.W + ni) || !walkable(z, ni, nj)) continue;
      seen.add(nj * z.W + ni); q.push([ni, nj]);
    }
  }
  for (let k = ring.length - 1; k > 0; k--) { const r = Math.floor(rnd() * (k + 1)); [ring[k], ring[r]] = [ring[r], ring[k]]; }
  const out: [number, number][] = [];
  for (const t of ring) { if (out.length >= n) break; if (out.every((o) => Math.hypot(o[0] - t[0], o[1] - t[1]) > 1.6)) out.push(t); }
  return out;
}
/** 208차 층주 몫 (자주 다시 서니 크게 줄였다): 물건 둘을 늘 주던 것 → 첫째 30% · 둘째 8% · 에틸라 원석 6% → 1.5% (파편은 cfgdefaults DROP_DEFAULT.shardBoss 25% → 7%) */
export const BOSS_DROP = { item1: 0.3, item2: 0.08, tembra: 0.015 };
/** 209차 14층 빼돌린 반쪽빵: 들판 악마마다 따로 15% (배급 창에 30개를 돌려주면 문이 열린다) — 예전엔 일반 물건표에 섞여 한 마리당 0.14%뿐이라 30개에 2만 마리가 넘었다 */
export const HALFLOAF_DROP = 0.15;
/** 342차: 16층 층주 막인이 계량기를 떨굴 확률 (셋이면 재단사가 전기 채찍을 짓는다) */
export const METER_DROP = 0.4;
export const GURMA_NAP_MS = 30_000; // 146차: 3분 → 30초 (깨는 소리를 듣고 건너던 사람이 뛰어야 한다)
/** 146차: 먹고 깬 구르마의 '더부룩' — 깰 때마다 한 겹(최대 3겹), 마지막으로 깬 뒤 10분 동안. 겹마다 한 대 +30% · 걸음 +12% */
/**
 * 148차 공대 인시토르 (서버 · 혼자 길 모두 같은 값): 혼자 90,000 · 한 사람 늘 때마다 +30,000 (12인 420,000) · 한 대 ×1.7
 * 146차 32,000은 혼자서도 쓰러졌다 — 혼자서는 버티기 힘들게, 여럿이 모일수록 할 만하게
 */
export const NAVE_CAP = 12;
export const NAVE_HP_BASE = 90000, NAVE_HP_PER = 30000;
export const naveHp = (n: number) => NAVE_HP_BASE + NAVE_HP_PER * (Math.max(1, Math.min(NAVE_CAP, n)) - 1);
export const NAVE_DMG = 1.7;
export const naveCastMul = (n: number) => Math.max(0.55, 0.85 - 0.028 * (Math.max(1, n) - 1));
export const GURMA_RAGE_MAX = 3;
export const GURMA_RAGE_MS = 600_000;
export const gurmaRageDmg = (n: number) => 1 + 0.3 * Math.max(0, Math.min(GURMA_RAGE_MAX, n));
export const gurmaRageSpd = (n: number) => 1 + 0.12 * Math.max(0, Math.min(GURMA_RAGE_MAX, n));

/**
 * 348차 장사하는 두 싸움꾼이 마을 안에 서 있는 때 (윤회력의 시각 · 모두에게 같다 · 하루의 셋에 하나).
 * k 0 = 8층 무에타이 영혼: 6~10시 · 18~22시 · k 1 = 떠도는 나인: 10~14시 · 22~2시. 그 밖에는 예전처럼 마을 밖을 돈다
 */
export function inTown348(k: 0 | 1, now = Date.now()): boolean {
  const h = ((((now - 14 * 3600e3) * 12) / 3600e3) % 24 + 24) % 24; // clock.ts gameClock 과 같은 셈 (서버는 clock.ts를 옮겨 쓰지 않는다)
  return k === 0 ? (h >= 6 && h < 10) || (h >= 18 && h < 22) : (h >= 10 && h < 14) || h >= 22 || h < 2;
}
/** 348차 마을 안에서 그들이 서는 자리: 둘레 여덟 칸이 모두 비고 장사꾼과 세 칸 넘게 떨어진, 한가운데에 가까운 곳 (문 앞 · 좁은 길을 막지 않게) */
const stand348 = new Map<string, [number, number] | null>();
export function townStand(z: Zone, k: 0 | 1): [number, number] | null {
  const key = `${z.id}:${k}`, had = stand348.get(key); if (had !== undefined) return had;
  const H = z.hell; let best: [number, number] | null = null, bd = 1e9; if (!H) return null;
  const r = H.rest, R = Math.max(3, r.r - 1);
  for (let j = Math.floor(r.j - R); j <= r.j + R; j++) for (let i = Math.floor(r.i - R); i <= r.i + R; i++) {
    const d = Math.hypot(i - r.i, j - r.j); if (d > R) continue;
    let ok = true; for (let b = -1; b <= 1 && ok; b++) for (let a = -1; a <= 1; a++) { const q = (j + b) * z.W + i + a; if (z.blocked[q] || H.hazard?.[q] || H.deep?.[q]) { ok = false; break; } }
    if (!ok || H.vendors.some((v) => Math.hypot(v.i - i, v.j - j) < 3.2)) continue;
    const s = Math.abs(d - Math.min(4, R * 0.6)) + (k ? i - r.i : r.i - i) * 0.05; if (s < bd) { bd = s; best = [i, j]; }
  }
  stand348.set(key, best); return best;
}

/**
 * 층 지도. 층마다 모양이 다르다:
 * · 마을: 1층 둥근 성벽(반지름 15, 가장 크고 반듯) → 2층 늪 위 널빤지 섬(11) → 3층 비좁은 네모(8). 깊을수록 좁고 지저분하다.
 *   마을 안: 유황새 · 지옥 은행 · 속죄의 회당 · 초가집 한 채 · 고깃간과 잡동사니 좌판 · 앉거나 누운 영혼들 (3층은 베스크 대부소)
 * · 위층 길은 맵 북쪽 끝: 1층 = 불탄 도시의 골목 끝 환생 로비 · 2층 = 늪을 걸어 건너는 여울 · 3층 = 나루터. 층주가 그 앞을 지킨다
 * · 아래층 계단은 맵 남쪽 끝에서 아래로 내려간다 (아래층에서 올라오면 여기로 나온다)
 */
export function hellZone(floor: number, site?: number): Zone {
  // 206차 15층: 마을이 게임 하루마다 네 우물 가운데 한 곳으로 옮겨 간다 — 같은 층이라도 마을 자리마다 지도가 따로 (땅 · 들판은 늘 같고 마을만 다르다)
  const WELL = floorDef(floor).theme === 'well';
  const SITE = WELL ? (((site ?? wellSite()) % WELL_N) + WELL_N) % WELL_N : 0;
  const CK = floor + SITE * 1000;
  const hit = cache.get(CK);
  if (hit) return hit;
  const def = floorDef(floor);
  const T = def.theme;
  if (T === 'alley') { const z16 = alleyZone(); cache.set(CK, z16); return z16; } // 331차 16층: 작은 골목 마을은 지도를 따로 짠다
  let r = rng(floor * 7919 + 13);
  // 층 넓이: 1층(재의 문턱)은 1.6배로 넓다 — 층을 늘리기보다 한 층을 넓게 먼저. 개수는 넓이에 맞춰 늘린다
  // 44차: 2층부터도 넓게 (1.7배) — 괴물 수는 넓이와 상관없이 둘레에만 살아 있어 넓혀도 버벅이지 않는다. 대신 층 안을 구역으로 나눈다
  // 259차: 디아블로 2의 들판처럼 넓게 — 1층 1.6 → 2.6 · 2층부터 1.7 → 2.8 (넓이 약 2.7배 · 마을에서 층주까지 걸음 약 1.65배). 층주까지 가는 길이 너무 짧았다 (사용자)
  const S = floor === 1 ? 2.6 : 2.8, A = S * S;
  const W = Math.round(104 * S), H = W;
  const sc = (v: number) => Math.round(v * (T === 'ash' ? 1 : S)); // 1층 자리는 이미 넓힌 지도에 맞춰 적혀 있다
  const sa = (v: number) => Math.round((v * S) / 1.6); // 259차: 1층의 적어 둔 자리(1.6배 지도 기준)를 넓힌 지도에 맞춰 (북쪽 띠 · 층주 터의 깊이는 그대로)
  const at2 = (i: number, j: number) => ({ i: Math.round(i * S), j: Math.round(j * S) });
  const tiles = new Uint8Array(W * H).fill(TI.lot);
  const at = (i: number, j: number) => (i < 0 || j < 0 || i >= W || j >= H ? -1 : tiles[j * W + i]);
  const set = (i: number, j: number, t: TileType) => { if (i >= 0 && j >= 0 && i < W && j < H) tiles[j * W + i] = TI[t]; };
  const disc = (ci: number, cj: number, rad: number, t: TileType) => { for (let j = cj - rad; j <= cj + rad; j++) for (let i = ci - rad; i <= ci + rad; i++) if ((i - ci) ** 2 + (j - cj) ** 2 <= rad * rad + 1) set(i, j, t); };
  // 바깥: 지나갈 수 없는 경계 (네 칸 바위 + 층마다 다른 해자: 1층 용암 두 칸 · 2층 늪 두 칸)
  // 3층(피의 시장)은 바깥이 벽이 아니라 끝없는 피의 용암 바다 (경계 여덟 칸이 모두 피의 용암)
  const MK = T === 'market' || T === 'forge' || T === 'prison' || T === 'abyss'; // 60차 3단계 13층: 바깥은 끝없는 심연 // 4층 용광로도 바깥이 끝없는 쇳물 바다 · 나루터 · 59차 7층 검은 바다
  const SEA = MK;
  const EDGE = SEA ? 0 : 4, MOAT = SEA ? 8 : WELL ? 0 : 2; // 206차 15층: 물 해자 없이 (물이 한 방울도 없는 층 — 바깥은 마른 낭떠러지)
  const edgeD = (i: number, j: number) => Math.min(i, j, W - 1 - i, H - 1 - j);
  const CITY = T === 'ash' ? 14 : 0; // 1층 북쪽 끝: 해자 대신 불탄 도시가 늘어선 띠
  const border = () => { for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const d = edgeD(i, j); if (d < EDGE) set(i, j, 'block'); else if (d < EDGE + MOAT + (SEA ? Math.floor(hash2(i, j) * 2) : 0) && !(CITY && j < CITY && j >= EDGE && i >= EDGE && i < W - EDGE)) set(i, j, 'water'); } };
  border();
  // 자리: 마을 C · 위층 길 U(이 칸에 닿으면 올라간다) · 층주 B · 아래층 계단 D(남쪽 끝 계단 머리)
  // 258차: 마을을 넓힌다 — 결계가 풀릴 때(괴물 · 증원 경비병 · 사람이 한꺼번에) 길이 막히던 것. 1층 15 → 17 · 2층 14(들쭉날쭉한 섬) → 14(네모) · 3~9층 · 14층 11 → 14
  //   (마을이 없는 10~13층 · 마을이 옮겨 다니는 15층은 그대로 11). 가게 자리(LAYOUT)는 같은 비율로 벌린다 (VR0 = 예전 반지름)
  // 93차: 2층 늪 마을이 너무 작았다 (11 → 14) // 49차: 3~5층 마을 8 → 11 (가게 사이가 비좁았다)
  const VR0 = T === 'ash' ? 15 : T === 'swamp' ? 14 : 11;
  const VR = WELL || noVillage(floor) ? VR0 : T === 'ash' ? 17 : 14;
  // 258차: 2층도 다른 마을처럼 반듯한 네모 섬 (들쭉날쭉한 울타리가 골목처럼 꺾여 마을 안이 미로 같았다 — 그 모양은 나중에 미로 층에 쓴다) · 206차 15층: 큰 우물을 둘러싼 둥근 마을
  const shapeOf = (): 'round' | 'blob' | 'square' => (T === 'ash' || WELL ? 'round' : 'square'); // 'blob'(들쭉날쭉한 섬)은 남겨 둔다 — 나중에 미로 층에
  const shape = shapeOf();
  // 93차: 층마다 층주 · 위층 문 · 마을 · 아래층 계단 자리를 다르게 (예전엔 3~13층이 모두 같은 자리라 단순했다) — [i, j]는 지도 넓이에 대한 비율
  const LAY: Record<number, { U: [number, number]; B: [number, number]; C: [number, number]; D: number }> = {
    3: { U: [0.59, 0.1], B: [0.45, 0.18], C: [0.52, 0.58], D: 0.68 },
    4: { U: [0.28, 0.1], B: [0.44, 0.21], C: [0.52, 0.6], D: 0.4 },
    5: { U: [0.8, 0.12], B: [0.62, 0.2], C: [0.44, 0.56], D: 0.24 },
    6: { U: [0.5, 0.08], B: [0.3, 0.17], C: [0.54, 0.6], D: 0.78 },
    7: { U: [0.7, 0.1], B: [0.52, 0.21], C: [0.4, 0.6], D: 0.62 },
    8: { U: [0.24, 0.12], B: [0.4, 0.24], C: [0.5, 0.58], D: 0.74 },
    9: { U: [0.68, 0.09], B: [0.84, 0.2], C: [0.44, 0.62], D: 0.3 },
    10: { U: [0.4, 0.1], B: [0.22, 0.2], C: [0.5, 0.56], D: 0.8 },
    11: { U: [0.78, 0.1], B: [0.58, 0.23], C: [0.42, 0.58], D: 0.5 },
    12: { U: [0.32, 0.09], B: [0.52, 0.19], C: [0.54, 0.62], D: 0.26 },
    13: { U: [0.58, 0.12], B: [0.36, 0.22], C: [0.5, 0.55], D: 0.68 },
    14: { U: [0.46, 0.1], B: [0.62, 0.2], C: [0.4, 0.6], D: 0.56 }, // 147차: 북쪽 사다리 · 남쪽 우물
    15: { U: [0.5, 0.07], B: [0.5, 0.5], C: WELL_AT[SITE], D: 0.5 }, // 206차: 북쪽 끝 우물 벽(14층) · 가운데 우물 밑바닥(층주) · 마을은 네 우물 가운데 오늘의 우물 · 남쪽 끝 갈라진 틈
  };
  /** 206차 15층: 네 우물 터 (마을은 이 가운데 하나) · 층주의 우물 밑바닥 반지름 */
  const WS = WELL ? WELL_AT.map(([a, b]) => ({ i: Math.round(W * a), j: Math.round(H * b) })) : [];
  const LAIR_R = 9;
  const LY = LAY[floor];
  const C = T === 'ash' ? { i: sa(84), j: sa(100) } : T === 'swamp' ? { i: sc(58), j: sc(62) } : LY ? { i: Math.round(W * LY.C[0]), j: Math.round(H * LY.C[1]) } : { i: sc(54), j: sc(60) };
  // 93차: 위층으로 — 1층 골목 끝 로비 · 2층 늪 여울 · 3층(초보 구역 · 뇌물) · 7층(감옥섬)은 나룻배 · 나머지는 층주가 쓰러지면 열리는 거대한 문
  const exit: 'alley' | 'ford' | 'ferry' | 'gate' = T === 'ash' ? 'alley' : T === 'swamp' ? 'ford' : T === 'market' || T === 'prison' ? 'ferry' : 'gate';
  const U = T === 'ash' ? { i: sa(64), j: 8 } : T === 'swamp' ? { i: sc(40), j: 2 } : LY ? { i: Math.round(W * LY.U[0]), j: Math.round(H * LY.U[1]) } : { i: sc(61), j: sc(10) };
  const B = T === 'ash' ? { i: sa(65), j: 26 } : T === 'swamp' ? { i: sc(40), j: sc(23) } : LY ? { i: Math.round(W * LY.B[0]), j: Math.round(H * LY.B[1]) } : { i: sc(47), j: sc(19) };
  const D = { i: Math.round(W * (LY?.D ?? 0.68)), j: H - EDGE - (SEA ? 9 : 4) };
  const posts: [number, number][] = T === 'ash' ? [[sa(62), 16], [sa(67), 16]] : T === 'swamp' ? [[sc(38), sc(15)], [sc(43), sc(15)]] : exit === 'gate' ? [[U.i - 3, U.j + 1], [U.i + 3, U.j + 1]] : [[U.i - 1, U.j], [U.i + 2, U.j]];
  // 2층(굶주림의 늪): 마을과 내려가는 계단 사이 들판의 노름꾼 탈루스 자리
  const TL = T === 'swamp' ? { i: sc(76), j: sc(80) } : null;
  // ── 44차 구역: 들판(마을 · 필드 보스) / 깊은 들판(동쪽 · 센 괴물만) / 층주의 터(북쪽 · 층주와 위층 길) / 4층 광산(서쪽 · 칼드렉) ──
  // 구역 사이는 벽(능선 · 깊은 늪 물길 · 무너진 담)으로 막고, 길이 지나는 고개로만 오간다
  const LJ = B.j + 10; // 층주의 터를 막는 벽 (이 줄보다 북쪽이 층주의 터)
  const DI = Math.round(W * 0.66), DJ = Math.round(H * 0.72); // 깊은 들판: i ≥ DI, LJ < j < DJ
  const MINE = T === 'forge';
  const MI = Math.round(W * 0.3), MJ = Math.round(H * 0.6); // 4층 광산: i ≤ MI, LJ < j < MJ
  const DC = { i: Math.round((DI + W * 0.86) / 2), j: Math.round((LJ + DJ) / 2) }; // 깊은 들판 한가운데 (길이 닿는 곳)
  const MC = { i: Math.round(W * 0.17), j: Math.round((LJ + MJ) / 2) }; // 광산 작업장
  // 깊은 층(4층부터)은 마을이 둘: 깊은 들판 북쪽 끝, 층주의 터 벽 앞에 작은 둘째 마을 — 쓰러지면 가까운 마을에서 일어나니, 일부러 쓰러져 건너오는 영혼들도 있다
  const NOV = noVillage(floor); // 147차: 14층은 다시 마을(굴뚝끝)이 있다 · 60차 3단계: 10~13층은 마을이 없다 — 층계 대기소만 (옛 마을 자리는 10층 악마 장터 · 11층 서고 · 12층 회관 · 13층 검은 옥좌)
  const OP = floor >= 4 && T !== 'prison' && !NOV && !WELL ? { i: Math.round(W * 0.74), j: LJ + 9 } : null; // 59차 7층: 둘째 마을 없음 (감옥섬에 갇혀 바다에 뛰어들면 늘 클라비스의 마을에서 깬다)
  const OR = 5;
  // 95차: 작은 마을(둘째 마을) 울타리 — 네모 대신 층마다 다른 모양 (4층 둥근 · 5층 팔각 · 6층 마름모 · 8층 숲속 빈터처럼 울퉁불퉁 · 9층 톱니바퀴)
  const opShape: 'round' | 'octagon' | 'diamond' | 'blob' | 'gear' = floor === 5 ? 'octagon' : floor === 6 ? 'diamond' : floor === 8 ? 'blob' : floor === 9 ? 'gear' : 'round';
  /** 95차: 작은 마을 울타리의 실제 둘레 (각도 → 반지름) — 칸 계단이 아니라 이 선을 따라 담을 그린다 */
  const opR = (a: number) => {
    const c = Math.abs(Math.cos(a)), sn = Math.abs(Math.sin(a));
    if (opShape === 'octagon') return Math.min(OR / Math.max(c, sn), (OR * 1.5) / (c + sn)) + 0.15;
    if (opShape === 'diamond') return (OR + 1) / (c + sn) + 0.1;
    if (opShape === 'blob') return OR - 0.2 + 0.55 * Math.sin(a * 3 + floor) + 0.3 * Math.sin(a * 5 + 1.7) + 0.2;
    if (opShape === 'gear') return OR - 0.1 + 0.3 * Math.tanh(4 * (Math.cos(a * 8) - 0.2)) + 0.25;
    return OR + 0.3;
  };
  const inOP = (i: number, j: number, m = 0) => {
    if (!OP) return false;
    const di = i - OP.i, dj = j - OP.j, d = Math.hypot(di, dj), a = Math.atan2(dj, di);
    if (opShape === 'octagon') return Math.max(Math.abs(di), Math.abs(dj)) <= OR - m && Math.abs(di) + Math.abs(dj) <= OR * 1.5 - m;
    if (opShape === 'diamond') return Math.abs(di) + Math.abs(dj) <= OR + 1 - m;
    if (opShape === 'blob') return d <= OR - 0.2 + 0.55 * Math.sin(a * 3 + floor) + 0.3 * Math.sin(a * 5 + 1.7) - m;
    if (opShape === 'gear') return d <= OR - 0.1 + (Math.cos(a * 8) > 0.2 ? 0.45 : -0.35) - m;
    return d <= OR - m + 0.3;
  };
  // 층계 대기소 (오기 전 · 온 뒤 — 영혼끼리 싸울 수 없는 보호구역): 위층 길 앞 · 아래층 계단 머리
  const SU = T === 'ash' ? { i: U.i, j: CITY + 2 } : T === 'swamp' ? { i: U.i, j: U.j + 6 } : exit === 'gate' ? { i: U.i, j: U.j + 4 } : { i: U.i, j: U.j + 3 };
  const SD = { i: D.i, j: D.j - 3 };
  // 5층 인형술사 마리의 공방은 마을이 아니라 들판 서쪽 구석 골목에 숨어 있다 (비밀 인물은 숨어 있거나 들판을 돈다)
  const PS = T === 'mask' ? { i: Math.round(W * 0.2), j: LJ + 12 } : null;
  // 59차 6층: 마을 서쪽 문 바깥, 큰 거울 앞에 선 '거울 속 인간' (하루 한 번 나와 싸운다)
  const RF = T === 'mirror' ? { i: C.i - VR - 15, j: C.j - 5 } : null; // 285차: 마을 울타리 밖 싸움터에서 더 멀리 (6 → 15칸)
  // 60차 8층: 마을 동쪽 문 바깥, 검은 나무와 철창으로 지은 루카의 사육장 · 9층: 마을 서쪽 문 바깥, 시계가 모두 다른 시간을 가리키는 템포의 낡은 우체국
  const KN = T === 'forest' ? { i: C.i + VR + 6, j: C.j + 3 } : null;
  const TP = T === 'clock' ? { i: C.i - VR - 8, j: C.j + 3 } : null;
  // 60차 3단계: 12층 악마 신전(마을 자리 서북쪽 · 사도 석상이 늘어선 길) · 13층 별을 세는 자(서쪽 끝 낭떠러지) · 13층 거대한 용뼈(남서쪽 들판)
  const TPL = T === 'palace' ? { i: C.i - 24, j: Math.max(LJ + 10, C.j - 26) } : null;
  const SC = T === 'abyss' ? { i: Math.round(W * 0.1), j: Math.round(H * 0.56) } : null;
  const DB = T === 'abyss' ? { i: Math.round(W * 0.34), j: Math.round(H * 0.84) } : null;
  const keep = [{ ...C, r: VR + 5 }, { ...B, r: 7 }, { ...U, r: 5 }, { ...D, r: 5 }, ...(TL ? [{ ...TL, r: 5 }] : []), { ...DC, r: 4 }, ...(MINE ? [{ ...MC, r: 7 }] : []), ...(OP ? [{ ...OP, r: OR + 4 }] : []), { ...SU, r: 4 }, { ...SD, r: 4 }, ...(PS ? [{ ...PS, r: 4 }] : []), ...(RF ? [{ ...RF, r: 4 }] : []), ...(KN ? [{ ...KN, r: 5 }] : []), ...(TP ? [{ ...TP, r: 5 }] : []), ...(TPL ? [{ i: TPL.i, j: TPL.j + 6, r: 13 }] : []), ...(SC ? [{ ...SC, r: 5 }] : []), ...(DB ? [{ ...DB, r: 9 }] : []), ...(WELL ? [...WS.map((q) => ({ ...q, r: VR + 5 })), { ...B, r: 24 }] : [])];
  const free = (i: number, j: number, m = 0) => keep.every((k) => Math.hypot(i - k.i, j - k.j) > k.r + m) && !(CITY && j < CITY + 4);
  // 지형
  if (T === 'ash') {
    // 용암 강 둘: 왼쪽에서 오른쪽으로 구불구불
    for (const sj of [40, 74].map((v) => Math.round(v * S))) {
      let j = sj + Math.floor(r() * 6) - 3;
      for (let i = 3; i < W - 3; i++) {
        j += Math.floor(r() * 3) - 1; j = Math.max(CITY + 6, Math.min(H - 9, j));
        const wid = 2 + (r() < 0.3 ? 1 : 0);
        for (let k = 0; k < wid; k++) if (free(i, j + k, 1)) set(i, j + k, 'water');
      }
    }
    for (let n = 0; n < 160 * A; n++) { const i = 4 + Math.floor(r() * (W - 8)), j = 4 + Math.floor(r() * (H - 8)); if (at(i, j) === TI.lot && free(i, j)) set(i, j, 'park'); }
  } else if (T === 'swamp') {
    for (let n = 0; n < Math.round((34 * A) / 2.89); n++) { // 259차: 넓힌 만큼 늪 웅덩이도
      const i = 8 + Math.floor(r() * (W - 16)), j = 8 + Math.floor(r() * (H - 16)), rad = 2 + Math.floor(r() * 4);
      if (!free(i, j, rad + 1)) continue;
      disc(i, j, rad, 'water');
    }
    for (let n = 0; n < 500; n++) { const i = 4 + Math.floor(r() * (W - 8)), j = 4 + Math.floor(r() * (H - 8)); if (at(i, j) === TI.lot && free(i, j)) set(i, j, 'park'); }
  } else if (T === 'mirror') {
    // 59차 6층 거울 미궁: 8칸마다 좁은 골목이 반듯하게 (그 사이를 거울 벽 능선이 미로처럼 가른다) · 수은 웅덩이
    for (let i = 6; i < W - 4; i += 8) for (let j = 4; j < H - 4; j++) set(i, j, 'soi');
    for (let j = 6; j < H - 4; j += 8) for (let i = 4; i < W - 4; i++) set(i, j, 'soi');
    for (let n = 0; n < 160; n++) { const i = 4 + Math.floor(r() * (W - 8)), j = 4 + Math.floor(r() * (H - 8)); if (at(i, j) === TI.lot && free(i, j)) set(i, j, 'park'); }
  } else if (T === 'prison') {
    // 59차 7층 사슬의 감옥해: 검은 바닷물이 땅을 바둑판처럼 갈라 감방 섬들을 만든다 (섬 사이는 감옥문 달린 다리로만)
    const step = Math.round(26 * S / 1.7), off = Math.floor(r() * 6);
    for (let i0 = off + 14; i0 < W - 10; i0 += step) for (let j = 4; j < H - 4; j++) { const wob = Math.round(Math.sin(j * 0.13 + i0) * 1.4); for (let k = 0; k < 3; k++) if (free(i0 + wob + k, j, 1)) set(i0 + wob + k, j, 'water'); }
    for (let j0 = off + 14; j0 < H - 10; j0 += step) for (let i = 4; i < W - 4; i++) { const wob = Math.round(Math.sin(i * 0.11 + j0) * 1.4); for (let k = 0; k < 3; k++) if (free(i, j0 + wob + k, 1)) set(i, j0 + wob + k, 'water'); }
    for (let n = 0; n < 220; n++) { const i = 4 + Math.floor(r() * (W - 8)), j = 4 + Math.floor(r() * (H - 8)); if (at(i, j) === TI.lot && free(i, j)) set(i, j, 'park'); }
  } else if (T === 'forest') {
    // 60차 8층 검은 사냥숲: 땅 거의 전부가 이끼 낀 숲 바닥 · 짐승이 다닌 구불구불한 길 (곧은 길은 없다)
    for (let j = 4; j < H - 4; j++) for (let i = 4; i < W - 4; i++) if (at(i, j) === TI.lot && free(i, j) && vnoise(i * 0.09, j * 0.09, floor * 3) > 0.3) set(i, j, 'park');
    for (let n = 0; n < Math.round(16 * A / 2.9); n++) {
      let x = 6 + r() * (W - 12), y = 6 + r() * (H - 12), a = r() * Math.PI * 2;
      for (let k = 0; k < 110; k++) {
        a += (r() - 0.5) * 0.55; x += Math.cos(a); y += Math.sin(a);
        const i = Math.round(x), j = Math.round(y);
        if (i < 5 || j < 5 || i >= W - 5 || j >= H - 5) break;
        if (free(i, j, 1)) set(i, j, 'soi');
      }
    }
  } else if (T === 'clock') {
    // 60차 9층 멈춘 시간의 도시: 10칸마다 넓은 돌길 · 그 사이 좁은 골목 · 시든 화단
    for (let i = 6; i < W - 4; i += 10) for (let j = 4; j < H - 4; j++) { set(i, j, 'walk'); set(i + 1, j, 'walk'); }
    for (let j = 6; j < H - 4; j += 10) for (let i = 4; i < W - 4; i++) { set(i, j, 'walk'); set(i, j + 1, 'walk'); }
    for (let i = 11; i < W - 4; i += 10) for (let j = 4; j < H - 4; j++) if (at(i, j) === TI.lot) set(i, j, 'soi');
    for (let n = 0; n < 180; n++) { const i = 4 + Math.floor(r() * (W - 8)), j = 4 + Math.floor(r() * (H - 8)); if (at(i, j) === TI.lot && free(i, j)) set(i, j, 'park'); }
  } else if (T === 'rot') {
    // 60차 3단계 10층 부패의 궁정: 12칸마다 대리석 회랑 · 그 사이 썩은 정원과 연회장 뜰
    for (let i = 6; i < W - 4; i += 12) for (let j = 4; j < H - 4; j++) { set(i, j, 'walk'); set(i + 1, j, 'walk'); }
    for (let j = 6; j < H - 4; j += 12) for (let i = 4; i < W - 4; i++) { set(i, j, 'walk'); set(i, j + 1, 'walk'); }
    for (let j = 4; j < H - 4; j++) for (let i = 4; i < W - 4; i++) if (at(i, j) === TI.lot && free(i, j) && vnoise(i * 0.08, j * 0.08, floor * 5) > 0.55) set(i, j, 'park');
  } else if (T === 'archive') {
    // 11층 무명의 서고: 8칸마다 서가 사이 통로 (서가 벽이 미로처럼 가른다) · 종이가 쌓인 바닥
    for (let i = 6; i < W - 4; i += 8) for (let j = 4; j < H - 4; j++) set(i, j, 'soi');
    for (let j = 6; j < H - 4; j += 8) for (let i = 4; i < W - 4; i++) set(i, j, 'soi');
    for (let n = 0; n < 200; n++) { const i = 4 + Math.floor(r() * (W - 8)), j = 4 + Math.floor(r() * (H - 8)); if (at(i, j) === TI.lot && free(i, j)) set(i, j, 'park'); }
  } else if (T === 'palace') {
    // 12층 왕관 없는 황궁: 14칸마다 넓은 붉은 길(옛 행진로) · 사이는 무너진 안뜰
    for (let i = 6; i < W - 4; i += 14) for (let j = 4; j < H - 4; j++) for (let k = 0; k < 3; k++) set(i + k, j, 'walk');
    for (let j = 6; j < H - 4; j += 14) for (let i = 4; i < W - 4; i++) for (let k = 0; k < 3; k++) set(i, j + k, 'walk');
    for (let n = 0; n < 160; n++) { const i = 4 + Math.floor(r() * (W - 8)), j = 4 + Math.floor(r() * (H - 8)); if (at(i, j) === TI.lot && free(i, j)) set(i, j, 'park'); }
  } else if (T === 'bakery') {
    // 147차 14층 반쪽빵 골목: 7칸마다 좁은 골목 (화덕이 양쪽에 줄짓는다) · 사이는 밀가루와 재가 섞인 빈터 · 군데군데 식은 재 더미
    for (let i = 6; i < W - 4; i += 7) for (let j = 4; j < H - 4; j++) set(i, j, 'soi');
    for (let j = 6; j < H - 4; j += 9) for (let i = 4; i < W - 4; i++) set(i, j, 'soi');
    for (let j = 4; j < H - 4; j++) for (let i = 4; i < W - 4; i++) if (at(i, j) === TI.lot && free(i, j) && vnoise(i * 0.1, j * 0.1, floor * 7) > 0.62) set(i, j, 'park');
  } else if (T === 'well') {
    // 206차 15층 갈라진 우물터: 거의 다 바닥까지 갈라진 마른 평지 · 하얗게 소금이 앉은 얼룩 · 네 우물에서 바깥으로 흘러 나가던 옛 물길(마른 개울 바닥)
    for (let j = 4; j < H - 4; j++) for (let i = 4; i < W - 4; i++) if (at(i, j) === TI.lot && free(i, j) && vnoise(i * 0.07, j * 0.07, floor * 9) > 0.67) set(i, j, 'park');
    for (const s0 of WS) for (let n = 0; n < 2; n++) {
      let x = s0.i, y = s0.j, a = Math.atan2(s0.j - H / 2, s0.i - W / 2) + (n ? 0.85 : -0.85) + (r() - 0.5) * 0.4;
      for (let k = 0; k < 64; k++) {
        a += (r() - 0.5) * 0.35; x += Math.cos(a); y += Math.sin(a);
        const i = Math.round(x), j = Math.round(y);
        if (i < 5 || j < 5 || i >= W - 5 || j >= H - 5) break;
        if (Math.hypot(i - s0.i, j - s0.j) > VR + 6) { set(i, j, 'soi'); if (k % 3 === 1) set(i + 1, j, 'soi'); }
      }
    }
  } else if (T === 'abyss') {
    // 13층 심연의 옥좌: 떠 있는 대륙 파편 사이로 심연의 틈이 구불구불 (길만 다리로 건넌다)
    for (let j = 4; j < H - 4; j++) for (let i = 4; i < W - 4; i++) {
      if (!free(i, j, 2)) continue;
      const v = vnoise(i * 0.045, j * 0.045, floor * 11);
      if (Math.abs(v - 0.5) < 0.035) set(i, j, 'water');
      else if (vnoise(i * 0.11, j * 0.11, floor * 13) > 0.66) set(i, j, 'park');
    }
  } else if (T === 'mask') {
    // 43차 5층 가면의 도시: 9칸마다 좁은 골목이 반듯하게 · 사이사이 시든 정원 (피도 용암도 없는 고요한 도시)
    for (let i = 6; i < W - 4; i += 9) for (let j = 4; j < H - 4; j++) { set(i, j, 'soi'); set(i + 1, j, 'soi'); }
    for (let j = 6; j < H - 4; j += 9) for (let i = 4; i < W - 4; i++) { set(i, j, 'soi'); set(i, j + 1, 'soi'); }
    for (let n = 0; n < 260; n++) { const i = 4 + Math.floor(r() * (W - 8)), j = 4 + Math.floor(r() * (H - 8)); if (at(i, j) === TI.lot && free(i, j)) set(i, j, 'park'); }
  } else {
    // 피의 시장: 11칸마다 골목, 몇몇 골목 가운데에 핏물 도랑
    for (let i = 6; i < W - 4; i += 11) for (let j = 4; j < H - 4; j++) { set(i, j, 'soi'); set(i + 1, j, 'soi'); }
    for (let j = 6; j < H - 4; j += 11) for (let i = 4; i < W - 4; i++) { set(i, j, 'soi'); set(i, j + 1, 'soi'); }
    for (let i = 4; i < W - 4; i++) if (i % 5 !== 0 && free(i, sc(40), 1)) set(i, sc(40), 'water');
    for (let j = 4; j < H - 4; j++) if (j % 5 !== 0 && free(sc(62), j, 1)) set(sc(62), j, 'water');
    // 피의 강: 시장 서쪽 도랑에서 시작해 층주의 자리 뒤(서쪽)를 돌아 북쪽 바다로 흘러 나간다
    { const pts: [number, number][] = ([[26, 40], [30, 32], [34, 26], [38, 20], [40, 12], [41, 2]] as [number, number][]).map(([a, b]) => [sc(a), b === 2 ? 2 : sc(b)]);
      for (let k = 0; k < pts.length - 1; k++) {
        const [a0, b0] = pts[k], [a1, b1] = pts[k + 1], n = Math.max(Math.abs(a1 - a0), Math.abs(b1 - b0)) * 2;
        for (let s2 = 0; s2 <= n; s2++) {
          const ci = a0 + ((a1 - a0) * s2) / n + Math.sin(s2 * 0.7 + k) * 0.6, cj = b0 + ((b1 - b0) * s2) / n;
          const wid = 1.6 + (cj < 16 ? 0.8 : 0);
          for (let dj = -2; dj <= 2; dj++) for (let di = -2; di <= 2; di++) if (Math.hypot(di, dj) <= wid) { const ii = Math.round(ci + di), jj = Math.round(cj + dj); if (Math.hypot(ii - B.i, jj - B.j) > 6 && Math.hypot(ii - U.i, jj - U.j) > 3) set(ii, jj, 'water'); }
        }
      }
    }
  }
  // 들판의 웅덩이: 1층 용암 · 3층 핏물 (늪은 이미 물웅덩이가 많다)
  if (T !== 'swamp' && !WELL) for (let n = 0, t = 0; n < (T === 'ash' ? 16 : T === 'prison' || T === 'clock' ? 4 : 12) * A && t < 800; t++) {
    const i = 8 + Math.floor(r() * (W - 16)), j = 8 + Math.floor(r() * (H - 16)), rad = 1 + Math.floor(r() * 2);
    if (!free(i, j, rad + 3)) continue;
    disc(i, j, rad, 'water'); n++;
  }
  border(); // 강·늪이 경계를 덮지 않게 다시
  // 2층 위층 길: 북쪽 끝까지 늪을 걸어 건너는 여울 (징검돌과 널빤지, 둘레는 깊은 늪과 갈대)
  if (T === 'swamp') {
    for (let j = 0; j <= B.j + 2; j++) {
      const wob = fordWob(j);
      for (let di = -4; di <= 5; di++) { const i = U.i + wob + di; if (Math.abs(di - 0.5) > 1.5 && j < B.j - 4) set(i, j, j < EDGE ? 'block' : 'water'); }
      for (const di of [0, 1]) set(U.i + wob + di, j, j < B.j - 4 ? 'cross' : 'walk');
    }
    disc(B.i, B.j, 4, 'walk'); // 구르마가 누운 진흙 웅덩이 둘레
  }
  // 1층 위층 길: 북쪽 불탄 도시 사이로 난 골목 (끝에 환생 로비)
  if (T === 'ash') for (let j = EDGE; j < CITY + 6; j++) for (const di of [-2, -1, 0, 1, 2]) set(U.i + di, j, Math.abs(di) < 1.5 ? 'soi' : 'walk');
  // 아래층 계단: 남쪽 끝(맵 가장자리)까지 이어지는 넓은 돌계단 (3층은 피의 바다 위 둑길)
  for (let j = D.j - 1; j < H; j++) for (let di = -2; di <= 2; di++) set(D.i + di, j, Math.abs(di) <= 1 ? 'walk' : j > D.j + 1 ? 'block' : 'walk');
  // ── 17차: 땅을 가로막는 산등성이 (1층 현무암 능선 · 2층 깊은 늪 물길 · 3층 무너진 시장 담) ──
  // 구불구불 이어져 들판을 골짜기로 나눈다. 길만 고개(틈)로 지나간다 → 미로처럼, 빠져나가기 어렵게
  const ridge = new Set<number>();
  {
    const nR = Math.round((T === 'ash' ? 7 : T === 'swamp' ? 6 : T === 'mirror' ? 16 : T === 'archive' ? 14 : T === 'prison' ? 3 : T === 'forest' ? 8 : T === 'abyss' ? 3 : WELL ? 2 : 5) * S); // 206차 15층: 능선은 둘뿐 (대부분 마른 평지) · 59차: 6층은 거울 벽이 촘촘한 미로
    for (let n = 0, tries = 0; n < nR && tries < 80; tries++) {
      let i = 10 + r() * (W - 20), j = 10 + r() * (H - 20);
      if (!free(Math.round(i), Math.round(j), 6)) continue;
      let a = r() * Math.PI * 2;
      const len = Math.round((T === 'mirror' || T === 'archive' ? 10 + r() * 14 : 28 + r() * 30) * S);
      for (let k = 0; k < len; k++) {
        a += (r() - 0.5) * 0.5;
        i += Math.cos(a); j += Math.sin(a);
        if (i < 6 || j < 6 || i > W - 7 || j > H - 7) break;
        const wid = T === 'swamp' || T === 'prison' ? 1.6 : T === 'mirror' || T === 'archive' ? 0.8 : 1.2 + (k % 9 < 3 ? 0.6 : 0);
        for (let dj = -2; dj <= 2; dj++) for (let di = -2; di <= 2; di++) {
          if (Math.hypot(di, dj) > wid) continue;
          const ii = Math.round(i + di), jj = Math.round(j + dj);
          if (!free(ii, jj, 2)) continue;
          if (T === 'swamp' || T === 'prison') set(ii, jj, 'water'); else { set(ii, jj, 'block'); ridge.add(jj * W + ii); }
        }
      }
      n++;
    }
  }
  // 44차 구역 벽: 두 칸 두께. 1층 현무암 · 2층 깊은 늪 물길 · 3층부터 무너진 담. 길이 지나는 곳만 고개(틈)
  const wallT: TileType = T === 'swamp' || T === 'prison' ? 'water' : 'block'; // 59차 7층: 구역 사이도 검은 바닷물
  const wallAt = (i: number, j: number) => { if (i < 2 || j < 2 || i >= W - 2 || j >= H - 2 || !free(i, j, 1)) return; set(i, j, wallT); if (wallT === 'block') ridge.add(j * W + i); };
  if (!WELL) { // 206차 15층: 구역 벽 없이 (층주는 우물 밑바닥 — 둘레의 마른 구덩이가 벽)
    for (let i = 0; i < W; i++) for (const dj of [0, 1]) wallAt(i, LJ + dj + Math.round(Math.sin(i * 0.21 + floor) * 1.2)); // 층주의 터
    for (let j = LJ; j < DJ; j++) for (const di of [0, 1]) wallAt(DI + di + Math.round(Math.sin(j * 0.25 + floor * 2) * 1.2), j); // 깊은 들판 서쪽
    for (let i = DI; i < W; i++) for (const dj of [0, 1]) wallAt(i, DJ + dj + Math.round(Math.sin(i * 0.23 + floor * 3) * 1.2)); // 깊은 들판 남쪽
  }
  if (MINE) {
    for (let j = LJ; j < MJ; j++) for (const di of [0, 1]) wallAt(MI + di + Math.round(Math.sin(j * 0.27) * 1.2), j);
    for (let i = 0; i <= MI; i++) for (const dj of [0, 1]) wallAt(i, MJ + dj + Math.round(Math.sin(i * 0.19) * 1.2));
  }
  const roadTiles = new Set<number>();
  const freeCross = new Set<number>(); // 59차 7층: 감옥문을 달지 않는 다리 (계단 대기소 ↔ 마을)
  const freeRoad = new Set<number>(); // 59차 7층: 열린 길 (마을 ↔ 층주의 터 ↔ 위층 길)
  // 길: 마을 문 ↔ 층주 ↔ 위층 길, 마을 문 ↔ 아래층 계단 (물 위는 다리, 산등성이는 고개로 뚫는다)
  const road = (a: { i: number; j: number }, b: { i: number; j: number }, open = false) => {
    const mid = { i: Math.round((a.i + b.i) / 2 + (r() - 0.5) * 10), j: Math.round((a.j + b.j) / 2 + (r() - 0.5) * 10) };
    for (const [p, q] of [[a, mid], [mid, b]] as const) {
      const n = Math.max(Math.abs(q.i - p.i), Math.abs(q.j - p.j));
      for (let k = 0; k <= n; k++) {
        const i = Math.round(p.i + ((q.i - p.i) * k) / n), j = Math.round(p.j + ((q.j - p.j) * k) / n);
        for (const [di, dj] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
          const t = at(i + di, j + dj), idx = (j + dj) * W + i + di;
          if (t === TI.block && !ridge.has(idx)) continue;
          if (ridge.has(idx)) ridge.delete(idx); // 고개
          set(i + di, j + dj, t === TI.water || t === TI.cross ? 'cross' : 'walk');
          roadTiles.add(idx);
          if (open) { freeRoad.add(idx); if (t === TI.water || t === TI.cross) freeCross.add(idx); }
        }
      }
    }
  };
  // 마을 문 넷 (울타리 바로 바깥까지 길을 낸다)
  const gates = [{ i: C.i, j: C.j - VR - 1 }, { i: C.i - VR - 1, j: C.j }, { i: C.i + VR + 1, j: C.j }, { i: C.i, j: C.j + VR + 1 }];
  const gateFor = (t: { i: number; j: number }) => gates.reduce((a, g) => (Math.hypot(g.i - t.i, g.j - t.j) < Math.hypot(a.i - t.i, a.j - t.j) ? g : a));
  const approach = T === 'ash' ? { i: U.i, j: CITY + 5 } : T === 'swamp' ? { i: B.i, j: B.j + 3 } : U;
  if (WELL) {
    // 206차 15층: 네 우물 터를 고리처럼 잇는 마른 길 + 북쪽 끝 우물 벽 · 남쪽 끝 갈라진 틈 — 마을이 어디로 옮겨 가도 같은 길 (마을 문은 이 길 끝에 선다)
    const sg = (q: { i: number; j: number }, t: { i: number; j: number }) => [{ i: q.i, j: q.j - VR - 1 }, { i: q.i - VR - 1, j: q.j }, { i: q.i + VR + 1, j: q.j }, { i: q.i, j: q.j + VR + 1 }].reduce((a, g) => (Math.hypot(g.i - t.i, g.j - t.j) < Math.hypot(a.i - t.i, a.j - t.j) ? g : a));
    const RP = (ang: number) => ({ i: Math.round(W / 2 + Math.cos(ang) * 33), j: Math.round(H / 2 + Math.sin(ang) * 33) });
    const RA = [-Math.PI / 2, 0, Math.PI / 2, Math.PI]; // 북서–북동 사이(북) · 북동–남동(동) · 남동–남서(남) · 남서–북서(서)
    for (let k = 0; k < 4; k++) { const a = WS[k], b2 = WS[(k + 1) % 4], m = RP(RA[k]); road(sg(a, m), m); road(m, sg(b2, m)); }
    road(RP(RA[0]), approach, true); road(RP(RA[2]), { i: D.i, j: D.j - 1 });
  } else {
  road(gateFor(B), B, T !== 'prison'); road(B, approach, true); road(gateFor(D), { i: D.i, j: D.j - 1 }, T === 'prison'); // 59차 7층 → 93차: 아래층에서 올라와 마을까지는 열린 다리(가는 길 괴물을 잡으며) · 마을에서 층주까지는 감옥문(열쇠)
  // 44차: 깊은 들판으로 (고개 둘: 마을 동쪽 문에서 · 아래층 계단 쪽에서) · 광산으로 · 둘째 마을에서 층주의 터로 (일부러 쓰러져 건너온 영혼들의 길)
  road(gateFor(DC), DC); road({ i: D.i + 2, j: D.j - 6 }, { i: DC.i, j: DJ - 6 });
  }
  if (MINE) road(gateFor(MC), MC);
  if (OP) { road(DC, { i: OP.i, j: OP.j + OR + 1 }); road({ i: OP.i, j: OP.j - OR - 1 }, { i: OP.i - 4, j: LJ - 4 }); }
  if (PS) road(gateFor(PS), { i: PS.i + 1, j: PS.j + 3 });
  if (RF) road(gateFor(RF), { i: RF.i + 1, j: RF.j + 2 });
  if (KN) road(gateFor(KN), { i: KN.i - 1, j: KN.j + 3 });
  if (TP) road(gateFor(TP), { i: TP.i + 1, j: TP.j + 3 });
  if (TPL) road(gateFor(TPL), { i: TPL.i, j: TPL.j + 17 });
  if (SC) road(gateFor(SC), { i: SC.i + 2, j: SC.j + 1 });
  if (DB) road(gateFor(DB), { i: DB.i, j: DB.j - 5 });
  if (!WELL) disc(B.i, B.j, 6, 'walk'); disc(D.i, D.j - 2, 2, 'walk');
  if (WELL) for (const q of WS) { disc(q.i, q.j, 5, 'soi'); disc(q.i, q.j, 3, 'walk'); } // 206차: 우물마다 둘레 돌바닥 (마을이 서면 그 위로 마을 바닥)
  if (MK && exit === 'ferry') for (let j = 3; j < U.j; j++) { set(U.i, j, j < U.j - 1 ? 'cross' : 'walk'); freeCross.add(j * W + U.i); } // 나루터 부두 (널빤지) · 93차: 문으로 오르는 층은 부두 없이
  // 59차 7층 둑길: 마을에서 층주의 터까지 열린 길 양옆을 검은 바다로 판다 (길에서 들판으로 내려설 수 없다 — 들판은 감옥문 너머)
  if (T === 'prison' && false) for (const k of freeRoad) { // 93차: 둑길 없이 — 아래층에서 올라온 길은 섬 들판을 지나며 괴물을 만난다
    const i = k % W, j = (k - i) / W;
    if (j <= LJ + 2 || Math.max(Math.abs(i - C.i), Math.abs(j - C.j)) <= VR + 4) continue;
    for (let b2 = -3; b2 <= 3; b2++) for (let a2 = -3; a2 <= 3; a2++) {
      if (Math.max(Math.abs(a2), Math.abs(b2)) < 2) continue; // 길 곁 한 칸은 갓길
      const ii = i + a2, jj = j + b2, kk = jj * W + ii;
      if (ii < 2 || jj < 2 || ii >= W - 2 || jj >= H - 2 || freeRoad.has(kk) || jj <= LJ + 1) continue;
      if (Math.max(Math.abs(ii - C.i), Math.abs(jj - C.j)) <= VR + 4) continue;
      const t = tiles[kk];
      if (t === TI.walk || t === TI.soi || t === TI.lot || t === TI.park) tiles[kk] = TI.water;
    }
  }

  // ── 마을 ──
  const inV = (i: number, j: number, m = 0) => {
    const di = i - C.i, dj = j - C.j;
    if (shape === 'square') return Math.max(Math.abs(di), Math.abs(dj)) <= VR - m;
    if (shape === 'round') return Math.hypot(di, dj) <= VR - m + 0.3;
    const a = Math.atan2(dj, di), rr = VR * (0.86 + 0.16 * Math.sin(a * 3 + 1.3) + 0.08 * Math.sin(a * 5 + 0.4));
    return Math.hypot(di, dj) <= rr - m;
  };
  // 둘레: 2층 섬은 바깥 두 칸이 늪물 (문 앞만 널다리)
  if (T === 'swamp') for (let j = C.j - VR - 4; j <= C.j + VR + 4; j++) for (let i = C.i - VR - 4; i <= C.i + VR + 4; i++) if (!inV(i, j, -1) && inV(i, j, -3)) set(i, j, 'water'); // 258차: 둥근 섬 둘레의 늪물 (예전 blob 모양에만)
  // 59차 7층: 마을을 두른 검은 바다 해자 (네 문 앞만 다리 — 층주의 터로 가는 문 하나만 열려 있다)
  if (T === 'prison') {
    for (let j = C.j - VR - 5; j <= C.j + VR + 5; j++) for (let i = C.i - VR - 5; i <= C.i + VR + 5; i++) if (!inV(i, j, -1) && inV(i, j, -4)) set(i, j, 'water');
    for (const k of freeRoad) { const i = k % W, j = (k - i) / W; if (!inV(i, j, -1) && inV(i, j, -4)) { tiles[k] = TI.cross; freeCross.add(k); } }
  }
  for (const g of gates) for (let k = T === 'swamp' ? -5 : -3; k <= (T === 'swamp' ? 5 : 3); k++) { // 93차: 2층은 문길을 늪 해자 너머까지 길게
    const i = g.i === C.i ? g.i : g.i + (g.i < C.i ? -k : k), j = g.i === C.i ? g.j + (g.j < C.j ? -k : k) : g.j;
    // 93차: 2층 문은 네 칸 너비
    for (const o of T === 'swamp' ? [-1, 0, 1, 2] : [0, 1]) { const ii = g.i === C.i ? i + o : i, jj = g.i === C.i ? j : j + o; if (!inV(ii, jj)) { set(ii, jj, at(ii, jj) === TI.water ? 'cross' : 'walk'); if (T === 'prison' && g === gateFor(D) && at(ii, jj) === TI.cross) freeCross.add(jj * W + ii); } }
  }
  // 마을 안 바닥: 1층 재 위의 돌 광장 · 2층 늪 위 널빤지 · 3층 붉은 타일 광장과 자갈길
  for (let j = C.j - VR - 3; j <= C.j + VR + 3; j++) for (let i = C.i - VR - 3; i <= C.i + VR + 3; i++) {
    if (!inV(i, j, 1)) continue;
    const plaza = Math.hypot(i - C.i, j - C.j) < VR * 0.38 || (i - C.i) * (j - C.j) === 0;
    set(i, j, T === 'swamp' ? 'walk' : MK ? (plaza ? 'walk' : 'soi') : plaza ? 'walk' : WELL ? 'soi' : 'lot'); // 206차 15층: 마을 바닥은 다진 흙
  }
  // ── 17차: 사각형이 아닌 땅 — 들쭉날쭉한 해안선 ──
  // 땅 = 가운데에서 잡음으로 흔든 반지름 안 + 꼭 필요한 곳(마을·층주·위층 길·아래층 계단·길) 둘레.
  // 바깥: 1층 용암 바다(가장자리는 현무암 절벽) · 2층 늪물 너머 안개 낀 바위산 · 3층 피의 용암 바다
  const ph = [r() * 6.28, r() * 6.28, r() * 6.28];
  const coast = (i: number, j: number) => {
    const dx = (i - W / 2) / (W * 0.5), dy = (j - H / 2) / (H * 0.5);
    const a = Math.atan2(dy, dx), dd = Math.hypot(dx, dy);
    const R0 = 0.74 + 0.08 * Math.sin(3 * a + ph[0]) + 0.05 * Math.sin(5 * a + ph[1]) + 0.035 * Math.sin(9 * a + ph[2]) + (vnoise(i * 0.09, j * 0.09, floor) - 0.5) * 0.18;
    return Math.min(0.9, R0) - dd;
  };
  const vital: { i: number; j: number; r: number }[] = [{ i: C.i, j: C.j, r: VR + 7 }, { i: B.i, j: B.j, r: 9 }, { i: U.i, j: U.j, r: 6 }, { i: D.i, j: D.j, r: 6 }, ...(TL ? [{ i: TL.i, j: TL.j, r: 7 }] : []),
    { ...DC, r: 9 }, ...(MINE ? [{ ...MC, r: 10 }] : []), ...(OP ? [{ ...OP, r: OR + 6 }] : []), { ...SD, r: 5 }, ...(PS ? [{ ...PS, r: 5 }] : []), ...(RF ? [{ ...RF, r: 5 }] : []), ...(KN ? [{ ...KN, r: 6 }] : []), ...(TP ? [{ ...TP, r: 6 }] : []), ...(TPL ? [{ i: TPL.i, j: TPL.j + 6, r: 14 }] : []), ...(SC ? [{ ...SC, r: 6 }] : []), ...(DB ? [{ ...DB, r: 10 }] : [])];
  const byRoad = (i: number, j: number, rad: number) => { for (let b2 = -rad; b2 <= rad; b2++) for (let a2 = -rad; a2 <= rad; a2++) if (roadTiles.has((j + b2) * W + i + a2)) return true; return false; };
  const landHold = (i: number, j: number) =>
    vital.some((v) => Math.hypot(i - v.i, j - v.j) <= v.r + (hash2(i, j) < 0.5 ? 0 : 1)) ||
    (CITY > 0 && j < CITY + 6 && Math.abs(i - U.i) <= 24 + Math.floor(vnoise(j * 0.3, 1, floor) * 6)) ||
    (T === 'swamp' && Math.abs(i - U.i - fordWob(j)) <= 6 && j <= B.j + 2) ||
    (Math.abs(i - D.i) <= 4 && j >= D.j - 2) ||
    byRoad(i, j, 3);
  const cliff = new Set<number>();
  // 206차 15층: 땅 모양 — 가운데가 끝이 보이지 않는 마른 구덩이(그 밑바닥 섬이 층주의 자리)인 고리 땅 · 고리에 붙은 네 우물 터(둥근 볼) · 북쪽 끝 우물 벽(위층) · 남쪽 끝 갈라진 틈(아래층)으로 뻗은 두 갈래
  const coastW = (i: number, j: number) => {
    const cx = W / 2, cy = H / 2, dx = i - cx, dy = j - cy, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
    const n1 = (vnoise(i * 0.09, j * 0.09, floor) - 0.5) * 5, n2 = (vnoise(i * 0.23, j * 0.23, floor + 3) - 0.5) * 2.2;
    const rin = 21 + 1.6 * Math.sin(a * 5 + ph[0]) + n2, rout = 43 + 2.5 * Math.sin(a * 3 + ph[1]) + n1;
    let v = Math.min(d - rin, rout - d);
    for (const q of WS) v = Math.max(v, 25 + n1 + n2 * 0.6 - Math.hypot(i - q.i, j - q.j));
    const fw = 6.5 + n2 * 0.6 + n1 * 0.15;
    if (dy < -rin) v = Math.max(v, Math.min(fw - Math.abs(dx), j - (U.j - 6)));
    if (dy > rin) v = Math.max(v, Math.min(fw - Math.abs(dx), D.j + 6 - j));
    return Math.max(v, LAIR_R + n2 * 0.6 - d);
  };
  const pitW = (i: number, j: number) => WELL && Math.hypot(i - W / 2, j - H / 2) < 24 && Math.hypot(i - B.i, j - B.j) > LAIR_R + 2.5;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    if (WELL) {
      if (landHold(i, j) && !pitW(i, j)) continue;
      const cv = coastW(i, j);
      if (cv >= 0.6) continue;
      set(i, j, 'block');
      if (cv < -0.6) ridge.delete(j * W + i); // 낭떠러지 위로 뻗어 나간 능선은 지운다
      if (cv >= -0.6) cliff.add(j * W + i); // 가장자리 한 줄은 갈라진 흙 둔덕 (입체 벽) · 그 너머는 끝이 보이지 않는 낭떠러지
      continue;
    }
    if (landHold(i, j)) continue;
    const cv = coast(i, j);
    if (cv >= 0.03 || (SEA && cv >= 0)) continue;
    if (cv >= 0) { if (!MK) { set(i, j, 'block'); cliff.add(j * W + i); } continue; } // 해안 절벽
    if (T === 'swamp') set(i, j, cv < -0.07 ? 'block' : 'water'); // 늪물 너머는 바위산
    else set(i, j, 'water');
  }
  const buildings: Building[] = [];
  const BL = (di: number, dj: number, w: number, d: number, h: number, cat: Building['cat'], hk?: HellBuildKind, sign?: 'left' | 'right') => {
    const b: Building = { i0: C.i + di, j0: C.j + dj, w, d, h, cat, sign, color: '#3a2a2a', hk };
    buildings.push(b);
    return b;
  };
  // 층마다 다른 배치 (깊을수록 비좁고 가게가 줄어든다)
  type Slot = [number, number, number, number, number, Building['cat'], HellBuildKind?, ('left' | 'right')?];
  // 17차: 들어갈 수 없는 집은 없앴다. 대신 층마다 다른 조형물 — 1층 재의 악마상(엎드려 비는 영혼들) · 2층 굶주린 아가리 · 3층 피의 저울
  const LAYOUT: Record<Theme, Slot[]> = {
    alley: [], // 331차 16층은 hell16.ts 가 따로 그린다
    ash: [[-1, -10, 3, 2, 58, 'ujusae', undefined, 'left'], [6, -10, 3, 3, 60, 'hbank', undefined, 'left'], [-10, -7, 3, 3, 64, 'atone', undefined, 'left'], [-11, 3, 3, 3, 150, 'generic', 'idol'],
      [5, 5, 2, 1, 30, 'generic', 'butcher'], [8, 4, 2, 1, 30, 'generic', 'butcher'], [-6, 9, 2, 1, 26, 'generic', 'stall'], [-2, 9, 2, 1, 26, 'generic', 'stall'], [9, -2, 1, 2, 26, 'generic', 'stall'], [2, 9, 2, 1, 26, 'generic', 'stall']],
    swamp: [[-1, -7, 3, 2, 58, 'ujusae', undefined, 'left'], [4, -8, 3, 3, 58, 'hbank', undefined, 'left'], [-8, -6, 3, 3, 60, 'atone', undefined, 'left'], [-7, 2, 3, 3, 46, 'generic', 'idol'],
      [-4, 6, 2, 1, 24, 'generic', 'stall'], [6, 0, 1, 2, 24, 'generic', 'stall']],
    // 49차: 3~5층 마을을 넓히고(반지름 11) 은행 · 회당 · 대부소 · 조형물을 키웠다 (우주새 자리 그림 칸은 그대로 2×2)
    market: [[-1, -9, 3, 2, 58, 'ujusae', undefined, 'left'], [4, -9, 4, 3, 70, 'loan', undefined, 'left'], [-9, -9, 3, 3, 60, 'hbank', undefined, 'left'], [-9, 2, 3, 3, 60, 'atone', undefined, 'left'],
      [4, 4, 2, 1, 28, 'generic', 'butcher'], [-4, 7, 2, 1, 24, 'generic', 'stall'], [7, -2, 1, 2, 24, 'generic', 'stall'], [-4, -3, 3, 3, 84, 'generic', 'idol']],
    // 4층 용광로: 대부소 없이 · 쇠를 두드리는 대장간 노점 · 가운데 큰 모루 조형물
    forge: [[-1, -9, 3, 2, 58, 'ujusae', undefined, 'left'], [5, -9, 3, 3, 60, 'hbank', undefined, 'left'], [-9, -9, 3, 3, 60, 'atone', undefined, 'left'],
      [4, 4, 2, 1, 28, 'generic', 'butcher'], [-4, 7, 2, 1, 24, 'generic', 'stall'], [7, -2, 1, 2, 24, 'generic', 'stall'], [-9, 2, 1, 2, 24, 'generic', 'stall'], [-4, -3, 3, 3, 84, 'generic', 'idol']], // 44차: 칼드렉의 대장간은 서쪽 광산으로
    // 43차 5층: 가운데 큰 가면 조형물 · 인형술사 마리의 작은 공방 (수백 개의 인형이 진열되었다)
    mask: [[-1, -9, 3, 2, 58, 'ujusae', undefined, 'left'], [5, -9, 3, 3, 60, 'hbank', undefined, 'left'], [-9, -9, 3, 3, 60, 'atone', undefined, 'left'],
      [4, 4, 2, 1, 28, 'generic', 'butcher'], [-4, 7, 2, 1, 24, 'generic', 'stall'], [7, -2, 1, 2, 24, 'generic', 'stall'], [-9, 2, 1, 2, 24, 'generic', 'stall'], [-4, -3, 3, 3, 96, 'generic', 'idol']], // 44차: 마리의 공방은 들판 구석에 숨었다
    // 59차 6층: 가운데 깨진 큰 거울 조형물 · 7층: 가운데 거대한 자물쇠와 사슬 조형물
    mirror: [[-1, -9, 3, 2, 58, 'ujusae', undefined, 'left'], [5, -9, 3, 3, 60, 'hbank', undefined, 'left'], [-9, -9, 3, 3, 60, 'atone', undefined, 'left'],
      [4, 4, 2, 1, 28, 'generic', 'butcher'], [-4, 7, 2, 1, 24, 'generic', 'stall'], [7, -2, 1, 2, 24, 'generic', 'stall'], [-9, 2, 1, 2, 24, 'generic', 'stall'], [-4, -3, 3, 3, 120, 'generic', 'idol']],
    prison: [[-1, -9, 3, 2, 58, 'ujusae', undefined, 'left'], [5, -9, 3, 3, 60, 'hbank', undefined, 'left'], [-9, -9, 3, 3, 60, 'atone', undefined, 'left'],
      [4, 4, 2, 1, 28, 'generic', 'butcher'], [-4, 7, 2, 1, 24, 'generic', 'stall'], [7, -2, 1, 2, 24, 'generic', 'stall'], [-9, 2, 1, 2, 24, 'generic', 'stall'], [-4, -3, 3, 3, 104, 'generic', 'idol']],
    // 60차 8층: 가운데 사슴뿔과 머리뼈로 쌓은 사냥 토템 · 9층: 가운데 무너진 시계탑
    forest: [[-1, -9, 3, 2, 58, 'ujusae', undefined, 'left'], [5, -9, 3, 3, 60, 'hbank', undefined, 'left'], [-9, -9, 3, 3, 60, 'atone', undefined, 'left'],
      [4, 4, 2, 1, 28, 'generic', 'butcher'], [-4, 7, 2, 1, 24, 'generic', 'stall'], [7, -2, 1, 2, 24, 'generic', 'stall'], [-9, 2, 1, 2, 24, 'generic', 'stall'], [-4, -3, 3, 3, 130, 'generic', 'idol']],
    clock: [[-1, -9, 3, 2, 58, 'ujusae', undefined, 'left'], [5, -9, 3, 3, 60, 'hbank', undefined, 'left'], [-9, -9, 3, 3, 60, 'atone', undefined, 'left'],
      [4, 4, 2, 1, 28, 'generic', 'butcher'], [-4, 7, 2, 1, 24, 'generic', 'stall'], [7, -2, 1, 2, 24, 'generic', 'stall'], [-9, 2, 1, 2, 24, 'generic', 'stall'], [-4, -3, 3, 3, 170, 'generic', 'idol']],
    // 60차 3단계 (마을 없음 — 유황새는 위층 길 계단 대기소에 · 속죄의 제단은 아래층 계단 대기소에): 10층 악마 장터와 몰로의 고물상 · 11층 거대한 서고 · 12층 레갈의 깃발 회관 · 13층 검은 옥좌
    rot: [[4, 4, 2, 1, 28, 'generic', 'butcher'], [-4, 7, 2, 1, 24, 'generic', 'stall'], [7, -2, 1, 2, 24, 'generic', 'stall'], [-9, 2, 1, 2, 24, 'generic', 'stall'], [5, -8, 1, 2, 24, 'generic', 'stall'], [-4, -3, 3, 3, 110, 'generic', 'idol'], [-10, -9, 4, 3, 64, 'generic', 'junkyard']],
    archive: [[-3, -4, 7, 5, 150, 'generic', 'library']],
    palace: [[-2, -3, 5, 4, 112, 'generic', 'flaghall']],
    abyss: [[-2, -2, 4, 4, 210, 'generic', 'idol']],
    // 147차 14층 굴뚝끝 (빵집 마을): 우주새 상점 · 황혼 없음 — 빵집 · 은행 · 속죄의 회당 · 배급 창 · 가운데 반쪽빵 저울
    // 206차 15층 (우주새 · 황혼 없음 · 물장수 없음): 재정국 물세 출장소 · 은행 · 속죄의 회당 · 좌판 넷 — 가운데 큰 우물은 네 우물 터 모두에 따로 선다
    well: [[-8, -5, 5, 3, 66, 'generic', 'watertax', 'left'], // 212차: 북쪽 문 바로 안쪽(-2, -10)에서 서북쪽으로 — 문을 통째로 막고 있었다 [5, -9, 3, 3, 60, 'hbank', undefined, 'left'], [-10, -9, 3, 3, 60, 'atone', undefined, 'left'],
      [5, 4, 2, 1, 24, 'generic', 'stall'], [-6, 6, 2, 1, 24, 'generic', 'stall'], [7, -2, 1, 2, 24, 'generic', 'stall'], [-9, 2, 1, 2, 24, 'generic', 'stall']],
    bakery: [[-2, -10, 5, 3, 64, 'generic', 'bakehouse', 'left'], [5, -9, 3, 3, 60, 'hbank', undefined, 'left'], [-10, -9, 3, 3, 60, 'atone', undefined, 'left'],
      [-9, 2, 2, 2, 34, 'generic', 'ration'], [4, 4, 2, 1, 24, 'generic', 'stall'], [-4, 7, 2, 1, 24, 'generic', 'stall'], [7, -2, 1, 2, 24, 'generic', 'stall'], [-3, -3, 3, 3, 96, 'generic', 'idol']],
  };
  let shop: Building | null = null;
  // 257차: 마을 문 안쪽 길목(문에서 네 칸 · 양옆 세 칸)에는 좌판도 장사꾼도 서지 않는다 — 8층 약장수가 서쪽 문 길목에 좌판을 펴 나가는 길을 막던 것
  //   (4~10층 서쪽 좌판 [-9, 2]이 모두 그 자리였다). 길목에 걸린 좌판은 가까운 빈자리(마을 안 · 다른 것과 한 칸 띄워)로 옮긴다
  const inLane = (i: number, j: number, depth = 4) => gates.some((g) => {
    const dx = Math.sign(C.i - g.i), dy = Math.sign(C.j - g.j);
    return dx ? Math.abs(j - g.j) <= 3 && (i - g.i) * dx >= -1 && (i - g.i) * dx <= depth : Math.abs(i - g.i) <= 3 && (j - g.j) * dy >= -1 && (j - g.j) * dy <= depth;
  });
  const slotRects = LAYOUT[T].map(([a, b2, w2, d2]) => (VR !== VR0 ? { i0: C.i + Math.round((a + w2 / 2) * (VR / VR0) - w2 / 2), j0: C.j + Math.round((b2 + d2 / 2) * (VR / VR0) - d2 / 2), w: w2, d: d2 } : { i0: C.i + a, j0: C.j + b2, w: w2, d: d2 })); // 258차: 넓힌 마을의 자리
  const stallBad = (k: number, di: number, dj: number, w: number, d: number) => {
    const vi = w >= d ? C.i + di + 1 : C.i + di - 1, vj = w >= d ? C.j + dj - 1 : C.j + dj + 1; // 장사꾼이 서는 칸 (아래 vendors.push와 같은 셈)
    const pts: [number, number][] = [[vi, vj]];
    for (let jj = 0; jj < d; jj++) for (let ii = 0; ii < w; ii++) pts.push([C.i + di + ii, C.j + dj + jj]);
    if (pts.some(([i, j]) => inLane(i, j) || Math.hypot(i - C.i, j - C.j) > VR - 1.5)) return true;
    return slotRects.some((r2, q) => q !== k && C.i + di - 1 < r2.i0 + r2.w && C.i + di + w + 1 > r2.i0 && C.j + dj - 1 < r2.j0 + r2.d && C.j + dj + d + 1 > r2.j0);
  };
  for (let k = 0; k < LAYOUT[T].length; k++) {
    let [di, dj] = LAYOUT[T][k];
    const [, , w, d, h, cat, hk, sign] = LAYOUT[T][k];
    if (VR !== VR0) { const s2 = VR / VR0; di = Math.round((di + w / 2) * s2 - w / 2); dj = Math.round((dj + d / 2) * s2 - d / 2); slotRects[k] = { i0: C.i + di, j0: C.j + dj, w, d }; } // 258차: 넓힌 만큼 가게 사이도 벌린다
    if ((hk === 'stall' || hk === 'butcher') && stallBad(k, di, dj, w, d)) {
      const near: [number, number][] = [];
      for (let a = -4; a <= 4; a++) for (let b2 = -4; b2 <= 4; b2++) if (a || b2) near.push([a, b2]);
      near.sort((x, y) => Math.hypot(x[0], x[1]) - Math.hypot(y[0], y[1]));
      const ok = near.find(([a, b2]) => !stallBad(k, di + a, dj + b2, w, d));
      if (ok) { di += ok[0]; dj += ok[1]; slotRects[k] = { i0: C.i + di, j0: C.j + dj, w, d }; }
    }
    const b = BL(di, dj, w, d, h, cat, hk, sign);
    if (cat === 'ujusae') shop = b;
  }
  if (NOV) { // 60차 3단계: 유황새는 위층 길 계단 대기소 동쪽에 · 속죄의 제단은 아래층 계단 대기소 서쪽에
    // 93차: 10~13층 유황새가 모두 층주의 터(위층 대기소 곁)에 있던 것 — 10층 악마 장터 곁 · 11층 아래층 대기소 곁 · 12층 깃발 회관 곁 · 13층만 위층 대기소 (가장 깊은 곳은 끝까지 가야 산다)
    const want: Record<number, [number, number]> = { 10: [C.i + 7, C.j + 4], 11: [SD.i + 4, SD.j - 2], 12: [C.i + 6, C.j + 3], 13: [SU.i + 6, SU.j + 2] }; // 13층: 위층 문을 가리지 않게 대기소 동쪽
    const [ti, tj] = want[floor] ?? [SU.i + 2, SU.j - 1];
    const okAt = (i0: number, j0: number) => {
      for (let j = j0 - 1; j <= j0 + 3; j++) for (let i = i0 - 1; i <= i0 + 3; i++) { const t2 = at(i, j); if (t2 === TI.block || t2 === TI.water || t2 < 0) return false; } // 197차 3×2
      return !buildings.some((b) => i0 - 1 < b.i0 + b.w && i0 + 4 > b.i0 && j0 - 1 < b.j0 + b.d && j0 + 3 > b.j0);
    };
    let best: [number, number] = [SU.i + 2, SU.j - 1], bd = Infinity;
    for (let j0 = tj - 6; j0 <= tj + 6; j0++) for (let i0 = ti - 6; i0 <= ti + 6; i0++) { if (!okAt(i0, j0)) continue; const d = Math.hypot(i0 - ti, j0 - tj); if (d < bd) { bd = d; best = [i0, j0]; } }
    shop = { i0: best[0], j0: best[1], w: 3, d: 2, h: 58, cat: 'ujusae', sign: 'left', color: '#3a2a2a' };
    for (let j = best[1]; j <= best[1] + 3; j++) for (let i = best[0] - 1; i <= best[0] + 3; i++) if (at(i, j) === TI.park || at(i, j) === TI.lot) set(i, j, j >= best[1] + 2 ? 'walk' : 'lot');
    buildings.push(shop);
    // 142차: 13층 속죄의 회당은 위층 대기소(쉼터) 서쪽으로 — 아래층 대기소 곁이면 되살아나 문을 나서자마자 14층 문 앞(인시토르의 자리)이었다
    let ag: [number, number] = [SD.i - 6, SD.j - 1];
    if (floor === 13) {
      const okA = (i0: number, j0: number) => {
        for (let j = j0 - 1; j <= j0 + 4; j++) for (let i = i0 - 1; i <= i0 + 3; i++) { const t2 = at(i, j); if (t2 === TI.block || t2 === TI.water || t2 < 0) return false; }
        return !buildings.some((b) => i0 - 1 < b.i0 + b.w && i0 + 4 > b.i0 && j0 - 1 < b.j0 + b.d && j0 + 4 > b.j0) && Math.abs(i0 + 1 - U.i) + Math.abs(j0 - U.j) > 4;
      };
      const ti = SU.i - 8, tj = SU.j - 1;
      let bd = Infinity, got: [number, number] | null = null;
      for (let j0 = tj - 6; j0 <= tj + 6; j0++) for (let i0 = ti - 6; i0 <= ti + 4; i0++) { if (!okA(i0, j0)) continue; const d = Math.hypot(i0 - ti, j0 - tj); if (d < bd) { bd = d; got = [i0, j0]; } }
      if (got) { ag = got; for (let j = got[1] + 3; j <= got[1] + 4; j++) for (let i = got[0] - 1; i <= got[0] + 3; i++) if (at(i, j) === TI.park || at(i, j) === TI.lot) set(i, j, 'walk'); }
    }
    buildings.push({ i0: ag[0], j0: ag[1], w: 3, d: 3, h: 64, cat: 'atone', sign: 'right', color: '#3a2a2a' });
  }
  // 206차 15층: 네 우물 터마다 큰 우물 (n = 우물 번호 · 오늘 마을이 선 우물만 뛰어내릴 수 있다 — 층주의 우물 밑바닥으로)
  if (WELL) WS.forEach((q, k) => buildings.push({ i0: q.i - 2, j0: q.j - 2, w: 4, d: 4, h: 72, cat: 'generic', color: '#3a3026', hk: 'bigwell', n: k + (k === SITE ? 10 : 0) })); // n ≥ 10 = 오늘 마을의 우물
  const dAnchor = shop ?? buildings.find((b) => b.hk === 'bakehouse') ?? buildings.find((b) => b.hk === 'watertax') ?? null; // 147차 14층: 우주새 상점이 없다 — 굴뚝끝 빵집 문이 마을의 문
  const door = dAnchor ? { i: dAnchor.i0 + 1, j: dAnchor.j0 + dAnchor.d } : { i: C.i, j: C.j + 2 };
  // 93차: 위층으로 가는 거대한 문 — 위층 길(U) 바로 뒤에 선다 (U는 문턱 칸). 층주가 쓰러지면 열린다 (그림은 층마다: 4층 용암 디딤돌 · 5층 가면 · 6층 거울 · 8층 숲 · 9층 태엽 · 10층 성벽 · 11층 책장 · 12층 해골 · 13층 우주빛 계단)
  if (exit === 'gate' && WELL) {
    // 208차 15층: 위층(14층)으로 가는 길은 문이 아니라 우물 — 14층 북쪽 우물과 한 쌍. 층주가 쓰러지기 전엔 모래가 들어찬 마른 우물 (문 표시 없음)
    //   (206차의 수문 그림은 hellhalls TH9['well']에 남겨 두었다 — 다른 층의 위층 문으로 쓸 것)
    buildings.push({ i0: U.i - 1, j0: U.j, w: 2, d: 2, h: 70, cat: 'generic', color: '#3a3026', hk: 'upwell' }); // 문턱(U) 칸 위 — 뒤쪽 먼 경치에 걸치지 않게
    for (let j = U.j; j <= U.j + 3; j++) for (let i = U.i - 2; i <= U.i + 2; i++) if (at(i, j) !== TI.water) set(i, j, 'walk'); // 우물 자리와 앞 마당
  } else if (exit === 'gate') {
    // 94차: 건물 대신 산을 타고 오르는 계단 — 문은 계단 첫 줄(세 칸 너비)에 선 문짝 · 바위 문설주만 (그 뒤로 계단이 산 위로 이어 보인다)
    buildings.push({ i0: U.i - 1, j0: U.j - 1, w: 3, d: 1, h: 150, cat: 'upgate', color: '#1a1414' });
    for (let j = U.j; j <= U.j + 2; j++) for (let i = U.i - 2; i <= U.i + 2; i++) if (at(i, j) !== TI.water) set(i, j, 'walk'); // 문 앞 마당
  }
  /**
   * 328차 벙커 자리: (ci, cj)에서 rMin~rMax 칸 · 네모 둘 × 둘과 앞마당 두 줄은 걸을 수 있고 · 뒤(−j)나 왼쪽(−i) 면이 절벽에 닿은 곳.
   * 길을 막지 않게 앞 · 옆은 비워 둔다. 절벽에 닿은 곳이 없으면 null (부르는 쪽이 예전 자리를 쓴다)
   */
  const bunkerAt = (ci: number, cj: number, rMin: number, rMax: number, ok: (i: number, j: number) => boolean, bare = false, jMax = H, near?: (i: number, j: number) => boolean): [number, number] | null => {
    let hit: [number, number] | null = null, hd = Infinity;
    const wk = (i: number, j: number) => { const q = at(i, j); return q !== TI.block && q !== TI.water && q >= 0; }, wall = (i: number, j: number) => { const q = at(i, j); return q === TI.block || q < 0; };
    for (let j0 = cj - rMax; j0 <= cj + rMax; j0++) for (let i0 = ci - rMax; i0 <= ci + rMax; i0++) {
      const d = Math.hypot(i0 + 1 - ci, j0 + 1 - cj); if (d < rMin || d > rMax || d >= hd + 3 || j0 + 4 > jMax) continue;
      let free = true; for (let j = j0; j <= j0 + 3 && free; j++) for (let i = i0; i <= i0 + 2 && free; i++) if (!wk(i, j)) free = false; // 몸 · 앞마당 두 줄 · 오른쪽 한 줄
      if (!free) continue;
      if (near && !near(i0 + 1, j0 + 2)) continue; // 340차: 물 건너 절벽을 골라 놓고 닿을 수 없어 버리던 것 (3층엔 내려와 설 벙커가 없었다)
      const back = wall(i0, j0 - 1) && wall(i0 + 1, j0 - 1), side = wall(i0 - 1, j0) && wall(i0 - 1, j0 + 1);
      if (!back && !side && !(bare && ok(i0, j0))) continue;
      if (buildings.some((b) => i0 - 1 < b.i0 + b.w && i0 + 3 > b.i0 && j0 - 1 < b.j0 + b.d && j0 + 4 > b.j0)) continue;
      if (shop && Math.hypot(i0 - shop.i0, j0 - shop.j0) < 6) continue;
      if (Math.abs(i0 + 1 - D.i) + Math.abs(j0 + 2 - D.j) <= 3 || Math.abs(i0 + 1 - U.i) + Math.abs(j0 + 2 - U.j) <= 4) continue;
      const score = d + (back && side ? -2.5 : back ? -1 : side ? 0 : 6); if (score < hd) { hd = score; hit = [i0, j0]; }
    }
    return hit;
  };
  // 93차: 아래층 계단 대기소 — 직원 전용 문과 그 앞을 지키는 경비병 (내려가려면 경비병에게 말을 건다)
  let staff: { i: number; j: number; door: { i: number; j: number } } | undefined;
  if (floor < OPEN_FLOORS && floor !== 13 && floor !== 14) { // 206차: 14층 아래는 우물로 뛰어내린다 (직원 문 없음) · 145차: 가장 깊은 층(13층)엔 직원 전용 문이 없다 — 봉인된 계단 위의 찬송의 대회당으로 들어간다
    const okS = (i0: number, j0: number) => {
      for (let j = j0 - 1; j <= j0 + 3; j++) for (let i = i0 - 1; i <= i0 + 2; i++) { const t2 = at(i, j); if (t2 === TI.block || t2 === TI.water || t2 < 0) return false; }
      // 104차: 유황새 바로 뒤(화면에서 가게에 가려지는 자리)에는 세우지 않는다 — 11층 직원 전용 문이 유황새 뒤에 숨어 있던 것
      const hid = !!shop && (Math.hypot(i0 - shop.i0, j0 - shop.j0) < 5 || ((i0 + j0) < (shop.i0 + shop.j0) && Math.abs((i0 - j0) - (shop.i0 - shop.j0)) < 6 && Math.hypot(i0 - shop.i0, j0 - shop.j0) < 8)); // 바로 곁도 피한다 (서로 가리지 않게)
      return !hid && !buildings.some((b) => i0 - 1 < b.i0 + b.w && i0 + 3 > b.i0 && j0 - 1 < b.j0 + b.d && j0 + 3 > b.j0) && Math.abs(i0 + 1 - D.i) + Math.abs(j0 + 2 - D.j) > 2;
    };
    let best: [number, number] | null = null, bd = Infinity;
    for (let j0 = SD.j - 6; j0 <= SD.j + 1; j0++) for (let i0 = SD.i + 1; i0 <= SD.i + 8; i0++) { if (!okS(i0, j0)) continue; const d = Math.hypot(i0 - (SD.i + 3), j0 - (SD.j - 3)); if (d < bd) { bd = d; best = [i0, j0]; } }
    if (!best) for (let j0 = SD.j - 6; j0 <= SD.j + 1; j0++) for (let i0 = SD.i - 8; i0 <= SD.i - 2; i0++) { if (!okS(i0, j0)) continue; const d = Math.hypot(i0 - (SD.i - 4), j0 - (SD.j - 3)); if (d < bd) { bd = d; best = [i0, j0]; } }
    { // 328차: 직원 통로는 벙커 — 가까이에 절벽(막힌 땅)이 있으면 그 벽에 등을 붙인다 (없으면 예전 자리)
      const c0 = bunkerAt(SD.i, SD.j - 4, 3, 16, okS, false, D.j - 1); // 남쪽 끝 낭떠러지(아래층 길)에 걸치지 않게 if (c0) best = c0;
    }
    if (best) {
      buildings.push({ i0: best[0], j0: best[1], w: 2, d: 2, h: 40, cat: 'staffdoor', color: '#2a2422' }); // 328차: 82 → 40 (낮은 벙커 · 팻말은 열렸을 때만)
      const dr = { i: best[0] + 1, j: best[1] + 2 };
      set(dr.i, dr.j, 'walk'); set(dr.i - 1, dr.j, 'walk'); set(dr.i, dr.j + 1, 'walk');
      staff = { i: dr.i - 1, j: dr.j + 1, door: dr };
    }
  }
  // 44차: 마을 밖 건물 — 4층 광산 작업장(칼드렉의 대장간 · 갱도 입구) · 5층 숨은 인형 공방 · 5층 마을 바깥 인형 조형물
  if (MINE) {
    buildings.push({ i0: MC.i - 1, j0: MC.j - 1, w: 2, d: 2, h: 54, cat: 'generic', color: '#3a2a2a', hk: 'smithy' });
  }
  if (PS) buildings.push({ i0: PS.i, j0: PS.j, w: 2, d: 2, h: 50, cat: 'generic', color: '#3a2a2a', hk: 'puppetshop' });
  if (T === 'mask') buildings.push({ i0: C.i - VR - 7, j0: C.j + 3, w: 3, d: 3, h: 150, cat: 'generic', color: '#3a2a2a', hk: 'puppetidol' });
  // 장사꾼은 좌판 앞(마을 쪽)에 선다
  // 22차: 장사꾼은 종류마다 한 명 (겹치던 고깃간·넝마를 정리) — 고깃간 좌판에 고깃간 하나, 나머지 좌판엔 물장수·넝마·약장수·장사꾼·무기상 차례로.
  // 좌판이 모자란 층은 뒤에서 빈 땅에 자리를 편다
  const vendors: { i: number; j: number; kind: HellVendor }[] = [];
  const STALL_KINDS: HellVendor[] = WELL ? ['junk', 'medic', 'trader', 'arms'] : ['water', 'junk', 'medic', 'trader', 'arms']; // 206차 15층: 물장수가 없다 (물은 물소리꾼 찬샘만 판다)
  const stalls = buildings.filter((b) => b.hk === 'butcher' || b.hk === 'stall').sort((a, b) => (a.hk === 'butcher' ? 0 : 1) - (b.hk === 'butcher' ? 0 : 1));
  for (const b of stalls) {
    const kind: HellVendor | undefined = b.hk === 'butcher' && !vendors.some((v) => v.kind === 'butcher') ? 'butcher' : STALL_KINDS.find((k) => !vendors.some((v) => v.kind === k));
    if (!kind) continue;
    b.vend = kind;
    vendors.push({ i: b.w >= b.d ? b.i0 + 1 : b.i0 - 1, j: b.w >= b.d ? b.j0 - 1 : b.j0 + 1, kind });
  }
  // 1층 북쪽: 불탄 도시 — 그을린 건물 껍데기가 늘어선 띠, 가운데 골목 끝에 환생 로비 (멀쩡한 현대식 문, 흰 빛)
  if (T === 'ash') {
    buildings.push({ i0: U.i - 2, j0: EDGE, w: 5, d: 3, h: 104, cat: 'rebirth', sign: 'left', color: '#2a2a2e' }); // 95차: 잿빛 폐허 빌딩 (96 → 104)
    // 골목 양옆: 그을린 건물 껍데기가 바짝 붙어 좁은 골목을 만든다
    buildings.push({ i0: U.i - 6, j0: EDGE + 3, w: 4, d: CITY + 3 - EDGE - 3, h: 88, cat: 'generic', color: '#1e1a18', hk: 'burnt', mon: { face: 'L', a: U.i - 5.9, len: 3.8, z0: 96, beam: 50 } }); // 285차 → 287차: 로비 왼쪽 폐허의 남쪽 끝 벽(남서쪽 — 골목 어귀 경비병 쪽을 보는 면) 위로 H빔을 세워 건 광고판 (들쭉날쭉한 벽 높이와 상관없이)
    buildings.push({ i0: U.i + 3, j0: EDGE + 3, w: 4, d: CITY + 3 - EDGE - 3, h: 104, cat: 'generic', color: '#1e1a18', hk: 'burnt' });
    for (let i = EDGE + 1; i < W - EDGE - 1;) {
      const w = 3 + Math.floor(r() * 4), d = 4 + Math.floor(r() * 5);
      if (i + w > U.i - 6 && i < U.i + 7) { i = U.i + 7; continue; }
      if (i + w > W - EDGE - 1) break;
      const jb = EDGE + Math.floor(r() * 2), db = Math.min(d, CITY - EDGE - 1);
      let land = true;
      for (let jj = jb; jj < jb + db && land; jj++) for (let ii = i; ii < i + w; ii++) if (at(ii, jj) === TI.water || cliff.has(jj * W + ii)) { land = false; break; }
      if (land) buildings.push({ i0: i, j0: jb, w, d: db, h: 54 + Math.floor(r() * 70), cat: 'generic', color: '#1e1a18', hk: 'burnt' });
      i += w + (r() < 0.35 ? 1 : 0);
    }
  }
  // 44차: 층계 대기소 바닥(돌 광장) · 광산 작업장 마당 · 숨은 공방 앞 · 둘째 마을 바닥
  disc(SU.i, SU.j, 3, 'walk'); disc(SD.i, SD.j, 3, 'walk');
  if (NOV) { disc(SU.i + 3, SU.j + 1, 2, 'walk'); disc(SD.i - 3, SD.j, 2, 'walk'); }
  // 60차 3단계 12층 악마 신전: 신전(북쪽) · 308차 앞에 하르덴의 재판석 · 남쪽 길 양옆이 형장
  if (TPL) {
    for (let j = TPL.j - 1; j <= TPL.j + 17; j++) for (let i = TPL.i - 5; i <= TPL.i + 5; i++) set(i, j, Math.abs(i - TPL.i) <= 1 ? 'walk' : 'lot');
    buildings.push({ i0: TPL.i - 4, j0: TPL.j - 8, w: 9, d: 7, h: 190, cat: 'dtemple', color: '#1a1014', hk: 'demontemple' }); // 69차: 붉은 문으로 들어간다
    buildings.push({ i0: TPL.i - 1, j0: TPL.j + 1, w: 3, d: 2, h: 150, cat: 'generic', color: '#1a1014', hk: 'judgeseat' }); // 308차: 군주상 · 사도상은 신전 안으로 — 밖은 하르덴의 형장 (재판석이 길을 굽어본다)
  }
  // 13층: 심연의 끝에 앉은 별을 세는 자의 자리 · 들판의 거대한 용뼈 · 14층으로 내려가는 봉인된 계단
  if (SC) { disc(SC.i + 1, SC.j, 3, 'soi'); buildings.push({ i0: SC.i - 2, j0: SC.j - 2, w: 2, d: 2, h: 34, cat: 'generic', color: '#0e0c14', hk: 'edgeseat' }); }
  if (DB) buildings.push({ i0: DB.i - 6, j0: DB.j - 2, w: 12, d: 5, h: 170, cat: 'generic', color: '#0e0c14', hk: 'dragonbones' });
  // (145차: 13층 봉인된 계단 건물 → 계단 위를 덮는 찬송의 대회당 — 낭떠러지 지형을 정한 뒤에 세운다)
  if (MINE) disc(MC.i, MC.j + 2, 4, 'soi');
  if (PS) disc(PS.i + 1, PS.j + 3, 2, 'soi');
  if (OP) for (let j = OP.j - OR - 2; j <= OP.j + OR + 2; j++) for (let i = OP.i - OR - 2; i <= OP.i + OR + 2; i++) if (inOP(i, j) || ((Math.abs(i - OP.i) <= 1 || Math.abs(j - OP.j) <= 1) && Math.max(Math.abs(i - OP.i), Math.abs(j - OP.j)) <= OR + 1)) set(i, j, Math.abs(i - OP.i) <= 1 || Math.abs(j - OP.j) <= 1 ? 'walk' : 'lot'); // 95차: 마을 모양대로 (문길은 울타리 밖 한 칸까지)
  for (const b of buildings) for (let j = b.j0; j < b.j0 + b.d; j++) for (let i = b.i0; i < b.i0 + b.w; i++) set(i, j, 'block');
  const occupied = (i0: number, j0: number, w: number, d: number) => {
    for (let j = j0 - 1; j <= j0 + d; j++) for (let i = i0 - 1; i <= i0 + w; i++) {
      const t = at(i, j);
      if (t !== TI.lot && t !== TI.park) return true;
      if (!free(i, j)) return true;
    }
    return buildings.some((b) => i0 < b.i0 + b.w + 1 && i0 + w + 1 > b.i0 && j0 < b.j0 + b.d + 1 && j0 + d + 1 > b.j0);
  };
  // 마을 밖: 감옥·뼈집은 몇 채만, 대신 대형 짐승 시체·뼈 무더기·내장 더미와 지옥의 나무·바위·땅의 자국
  const mixes: Record<Theme, [HellBuildKind, number][]> = {
    alley: [],
    ash: [['prison', 2], ['bonehouse', 2], ['carcass', 4], ['bonepile', 4], ['guts', 2], ['burnt', 3]],
    swamp: [['bonehouse', 1], ['carcass', 3], ['bonepile', 3], ['guts', 3]],
    market: [['bonehouse', 4], ['prison', 3], ['carcass', 3], ['bonepile', 3], ['guts', 2]],
    forge: [['prison', 4], ['burnt', 4], ['bonepile', 3], ['carcass', 2]], // 4층: 쇠 감옥 · 타 버린 집 · 녹다 만 뼈 무더기
    mask: [['maskhouse', 9], ['prison', 2], ['bonepile', 2]], // 43차 5층: 앞은 말끔하고 옆은 썩은 집 · 인형 감옥
    mirror: [['mirrorhall', 8], ['prison', 2], ['bonepile', 2]], // 59차 6층: 거울을 둘러친 정자 · 유리 감옥
    prison: [['cellblock', 8], ['prison', 3], ['bonepile', 2]], // 59차 7층: 돌로 지은 감방 동 · 쇠 감옥
    forest: [['hunthut', 7], ['prison', 2], ['bonepile', 3]], // 60차 8층: 검은 통나무 사냥꾼 오두막 (처마에 가죽 · 뿔)
    clock: [['clockhouse', 10], ['prison', 1], ['bonepile', 1]], // 60차 9층: 멈춘 큰 시계를 단 좁고 높은 돌집
    rot: [['rothall', 8], ['carcass', 2], ['bonepile', 2]], // 60차 3단계 10층: 곰팡이가 뒤덮은 연회장 정자
    archive: [['bookstack', 12], ['bonepile', 1]], // 11층: 무너질 듯 쌓인 책 더미 탑
    palace: [['palaceruin', 9], ['prison', 2], ['bonepile', 1]], // 12층: 기둥만 남은 황궁 회랑
    abyss: [['abyssshard', 8], ['bonepile', 1]], // 13층: 공중에 뜬 검은 바위 조각
    bakery: [['ovenrow', 10], ['burnt', 2], ['bonepile', 1]], // 147차 14층: 화덕 줄 (군데군데 무너져 빈 화덕 틈)
    well: [['drywell', 8], ['cistern', 4], ['carcass', 3], ['bonepile', 2]], // 206차 15층: 바닥까지 마른 우물 · 깨진 돌 물탱크 · 목말라 쓰러진 짐승
  };
  const sizeOf = (k: HellBuildKind): [number, number, number] => {
    const a = r() < 0.5;
    if (k === 'drywell') return [2, 2, 30 + Math.floor(r() * 8)];
    if (k === 'cistern') return a ? [3, 2, 34 + Math.floor(r() * 10)] : [2, 3, 34 + Math.floor(r() * 10)];
    if (k === 'ovenrow') return a ? [3 + Math.floor(r() * 2), 1, 40 + Math.floor(r() * 12)] : [3, 1, 44]; // 147차: 화덕 셋 넷이 한 줄
    if (k === 'carcass') return a ? [4, 2, 50 + Math.floor(r() * 14)] : [2, 4, 50 + Math.floor(r() * 14)];
    if (k === 'bonepile') return r() < 0.3 ? [3, 3, 40] : [2, 2, 28 + Math.floor(r() * 8)];
    if (k === 'guts') return r() < 0.3 ? [3, 3, 34] : [2, 2, 24 + Math.floor(r() * 7)]; // 78차: 갈비가 덮인 더미라 조금 높다
    if (k === 'prison') return [2 + Math.floor(r() * 3), 2 + Math.floor(r() * 2), 38 + Math.floor(r() * 10)];
    if (k === 'burnt') return [3 + Math.floor(r() * 2), 3 + Math.floor(r() * 2), 40 + Math.floor(r() * 30)];
    if (k === 'maskhouse') return [3 + Math.floor(r() * 2), 3 + Math.floor(r() * 2), 56 + Math.floor(r() * 34)];
    if (k === 'mirrorhall') return [3 + Math.floor(r() * 2), 3 + Math.floor(r() * 2), 64 + Math.floor(r() * 40)];
    if (k === 'hunthut') return [3 + Math.floor(r() * 2), 3, 44 + Math.floor(r() * 20)];
    if (k === 'clockhouse') return [3, 3, 96 + Math.floor(r() * 60)];
    if (k === 'rothall') return [3 + Math.floor(r() * 2), 3 + Math.floor(r() * 2), 60 + Math.floor(r() * 30)];
    if (k === 'bookstack') return [2 + Math.floor(r() * 2), 2 + Math.floor(r() * 2), 90 + Math.floor(r() * 80)];
    if (k === 'palaceruin') return a ? [4 + Math.floor(r() * 2), 2, 80 + Math.floor(r() * 40)] : [2, 4 + Math.floor(r() * 2), 80 + Math.floor(r() * 40)];
    if (k === 'abyssshard') return [2 + Math.floor(r() * 2), 2 + Math.floor(r() * 2), 70 + Math.floor(r() * 60)];
    if (k === 'cellblock') return a ? [4 + Math.floor(r() * 2), 2 + Math.floor(r() * 2), 46 + Math.floor(r() * 20)] : [2 + Math.floor(r() * 2), 4 + Math.floor(r() * 2), 46 + Math.floor(r() * 20)];
    if (k === 'bonehouse') return [2 + Math.floor(r() * 2), 2 + Math.floor(r() * 2), 26 + Math.floor(r() * 8)];
    return [2 + Math.floor(r() * 2), 2 + Math.floor(r() * 2), 28 + Math.floor(r() * 6)];
  };
  for (const [kind, n00] of mixes[T]) {
    const n0 = kind === 'guts' ? n00 : Math.round(n00 * S); // 넓은 층은 조금 더 (내장 더미는 그대로)
    for (let n = 0, tries = 0; n < n0 && tries < 900; tries++) {
      const [w, d, h] = sizeOf(kind);
      const i0 = 6 + Math.floor(r() * (W - 12 - w)), j0 = 6 + Math.floor(r() * (H - 12 - d));
      if (occupied(i0, j0, w, d)) continue;
      buildings.push({ i0, j0, w, d, h, cat: 'generic', color: '#3a2a2a', hk: kind });
      for (let j = j0; j < j0 + d; j++) for (let i = i0; i < i0 + w; i++) set(i, j, 'block');
      n++;
    }
  }
  // 소품
  const props: Prop[] = [];
  if (T === 'ash') props.push({ i: U.i - 2, j: EDGE + 3, kind: 'stele', o: 0 }); // 285차 환생돌파비: 1층 환생 로비 입구 왼쪽
  // 마을 울타리: 둘레 칸에 (문 자리는 비운다). 방향 = 둘레의 결
  const ring: [number, number][] = [];
  for (let j = C.j - VR - 2; j <= C.j + VR + 2; j++) for (let i = C.i - VR - 2; i <= C.i + VR + 2; i++) {
    if (inV(i, j) && !inV(i, j, 1)) continue;
    if (!inV(i, j)) continue;
  }
  for (let j = C.j - VR - 2; j <= C.j + VR + 2; j++) for (let i = C.i - VR - 2; i <= C.i + VR + 2; i++) {
    if (!inV(i, j)) continue;
    const edge = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => !inV(i + a, j + b));
    if (edge) ring.push([i, j]);
  }
  for (const [i, j] of NOV ? [] : ring) {
    // 94차: 2층 늪 마을은 둘레가 울퉁불퉁해 서쪽 둘레가 문 자리(VR+1)보다 훨씬 안쪽이었다 — 문 줄 위의 울타리가 비스듬히 남아 네 칸 문길 중 한 칸만 지나갔다.
    //   문 쪽 반 바퀴의 둘레라면 문 줄 위 울타리는 모두 튼다 (둥근 · 네모 마을은 예전과 같다)
    const lane = (g: { i: number; j: number }) => g.i === C.i
      ? Math.abs(i - g.i - 0.5) <= 1.5 && (shape === 'blob' ? Math.sign(j - C.j) === Math.sign(g.j - C.j) && Math.abs(j - C.j) >= VR * 0.4 : Math.abs(j - g.j) <= 3)
      : Math.abs(j - g.j - 0.5) <= 1.5 && (shape === 'blob' ? Math.sign(i - C.i) === Math.sign(g.i - C.i) && Math.abs(i - C.i) >= VR * 0.4 : Math.abs(i - g.i) <= 3);
    if (gates.some(lane)) { set(i, j, 'walk'); continue; }
    if (buildings.some((b) => i >= b.i0 && i < b.i0 + b.w && j >= b.j0 && j < b.j0 + b.d)) continue;
    const oi = !inV(i + 1, j) || !inV(i - 1, j), oj = !inV(i, j + 1) || !inV(i, j - 1);
    props.push({ i, j, kind: 'fence', o: oi && oj ? 2 : oi ? 1 : 0 });
  }
  // 93차: 큰 건물(회당 · 은행 · 대부소)과 울타리 사이 골목이 막다른 길이던 것 (3층 회당 왼쪽 골목) — 건물 옆 울타리를 터서 밖으로 나가게
  for (const b of buildings) {
    if (b.cat !== 'atone' && b.cat !== 'hbank' && b.cat !== 'loan') continue;
    for (let n = props.length - 1; n >= 0; n--) {
      const q = props[n];
      if (q.kind !== 'fence') continue;
      const west = q.i >= b.i0 - 2 && q.i < b.i0 && q.j >= b.j0 && q.j < b.j0 + b.d;
      const north = q.j >= b.j0 - 2 && q.j < b.j0 && q.i >= b.i0 && q.i < b.i0 + b.w;
      if (!west && !north) continue;
      props.splice(n, 1);
      const oi = west ? q.i - 1 : q.i, oj = north ? q.j - 1 : q.j;
      for (const [ii, jj] of [[q.i, q.j], [oi, oj], [west ? oi - 1 : oi, north ? oj - 1 : oj]] as [number, number][]) { const tt = at(ii, jj); if (tt === TI.lot || tt === TI.park || tt === TI.block) set(ii, jj, 'soi'); }
    }
  }
  // 19차: 출입문 앞(간판 면)은 울타리를 비우고 땅으로 — 문 앞이 울타리 너머에 갇혀 못 들어가던 일 (2층 속죄의 회당)
  for (const b of buildings) {
    if (!b.sign) continue;
    const fi = b.sign === 'right' ? b.i0 + b.w : b.i0 + Math.floor(b.w / 2), fj = b.sign === 'right' ? b.j0 + Math.floor(b.d / 2) : b.j0 + b.d;
    for (let n = props.length - 1; n >= 0; n--) { const q = props[n]; if (q.kind === 'fence' && Math.abs(q.i - fi) <= 1 && Math.abs(q.j - fj) <= 1) props.splice(n, 1); }
    for (const [a, c] of [[0, 0], [0, 1], [1, 0], [-1, 0], [1, 1], [-1, 1]]) {
      const ii = fi + a, jj = fj + c;
      if (buildings.some((o) => ii >= o.i0 && ii < o.i0 + o.w && jj >= o.j0 && jj < o.j0 + o.d)) continue;
      const tt = at(ii, jj);
      if (tt === TI.block || tt === TI.water) set(ii, jj, 'walk');
    }
  }
  // 마을 불빛: 1층 광장 모닥불 · 2층 도깨비불 장대 · 3층 붉은 등롱
  const vLight: Prop['kind'] = T === 'ash' ? 'lamp' : 'lantern';
  if (!NOV || T === 'rot') props.push({ i: C.i + 2, j: C.j + 1, kind: T === 'ash' ? 'bonfire' : 'lantern' });
  for (const g of NOV ? [] : gates) props.push(g.i === C.i ? { i: g.i + 2, j: g.j + (g.j < C.j ? 2 : -2), kind: vLight } : { i: g.i + (g.i < C.i ? 2 : -2), j: g.j + 2, kind: vLight });
  const taken = (i: number, j: number) => buildings.some((b) => i >= b.i0 - 1 && i <= b.i0 + b.w && j >= b.j0 - 1 && j <= b.j0 + b.d) || props.some((p) => Math.abs(p.i - i) + Math.abs(p.j - j) < 2) || vendors.some((v) => v.i === i && v.j === j);
  // 지저분한 시장: 마을 안 곳곳에 쓰레기·궤짝·자루 더미 (깊을수록 더)
  const vin: [number, number][] = [];
  for (let j = C.j - VR; j <= C.j + VR; j++) for (let i = C.i - VR; i <= C.i + VR; i++) if (inV(i, j, 2) && !taken(i, j) && Math.abs(i - door.i) + Math.abs(j - door.j) > 2 && (i - C.i) * (j - C.j) !== 0) vin.push([i, j]);
  const pickV = () => vin.splice(Math.floor(r() * vin.length), 1)[0];
  for (let k = 0; k < (T === 'ash' ? 7 : T === 'swamp' ? 8 : NOV && T !== 'rot' ? 0 : 9) && vin.length; k++) { const [i, j] = pickV(); if (!taken(i, j)) props.push({ i, j, kind: 'junk' }); }
  if (T === 'market') for (const [di, dj] of [[3, 3], [-4, 2]]) props.push({ i: C.i + di, j: C.j + dj, kind: 'skulls' }); // 광장의 해골 더미 (촛불)
  // 22차: 좌판 없이 자리 편 장사꾼 · 지옥호텔(바깥 공터에 매트리스만, 지배인 하나) · 서큐버스 (층마다 하나)
  // 마을이 좁은 층(2·3층)도 자리가 나도록: 처음엔 넉넉한 조건, 안 되면 조금씩 느슨하게
  // 71차: 화면에서 건물 · 조형물 뒤에 가려지는 칸 — 건물보다 안쪽(뒤)이고, 가로로 겹치고, 머리가 건물 윗선보다 아래에 오면 가려진다
  const hidden = (i: number, j: number) => buildings.some((b) => {
    const i1 = b.i0 + b.w, j1 = b.j0 + b.d;
    if (!(i < i1 && j < j1) || (i >= b.i0 && j >= b.j0)) return false; // 앞에 있거나 건물 안
    const x = i - j; if (x <= b.i0 - j1 + 0.3 || x >= i1 - b.j0 - 0.3) return false; // 가로로 안 겹친다
    const hh = b.h + (b.hk === 'idol' ? 64 : 0); // 조형물은 받침 높이보다 위로 솟는다 (시계탑 꼭대기 · 모루 틀 · 거울 왕관)
    return i + j + 1 - 56 / 16 > b.i0 + b.j0 - hh / 16 + Math.abs(x - (b.i0 - b.j0));
  });
  const freeSpot = (minD: number, maxD: number, ok: (i: number, j: number) => boolean = () => true): [number, number] | null => {
    for (const [m, gap, dd, see] of [[2, 3, 4, 1], [1, 2, 3, 1], [1, 2, 2, 1], [1, 2, 2, 0]] as const)
      for (let t = 0; t < 600; t++) {
        const a = r() * Math.PI * 2, rr = Math.max(1.5, minD - (m === 1 ? 1 : 0)) + r() * (maxD + (m === 1 ? 1 : 0) - minD);
        const i = Math.round(C.i + Math.cos(a) * rr), j = Math.round(C.j + Math.sin(a) * rr);
        if (!inV(i, j, m) || taken(i, j) || Math.abs(i - door.i) + Math.abs(j - door.j) < dd || vendors.some((v) => Math.abs(v.i - i) + Math.abs(v.j - j) < gap) || !ok(i, j) || (see && inLane(i, j, 6))) continue; // 257차: 빈 땅의 장사꾼도 문 길목에는 서지 않는다
        if (see && hidden(i, j)) continue;
        return [i, j];
      }
    return null;
  };
  for (const kind of (NOV && T !== 'rot' ? [] : ['butcher', ...STALL_KINDS]) as HellVendor[]) { // 60차 3단계: 장사꾼은 10층(악마 장터)까지
    if (vendors.some((v) => v.kind === kind)) continue;
    const at = freeSpot(3, VR - 3);
    if (at) vendors.push({ i: at[0], j: at[1], kind });
  }
  // 30차 대장간: 모루와 숯불 화로 옆에 선 대장장이 (지옥 장비 수리 · 템브라 강화)
  // 34차: 4층은 칼드렉 — 제 대장간(건물) 앞에 선다. 다른 대장장이는 없다
  // 43차 5층: 인형술사 마리는 제 공방 앞에 선다
  if (T === 'prison') { // 59차 7층 열쇠 노인 클라비스 · 61차 후속: 제 앞에 열쇠 · 자물쇠 노점을 편다
    const clear = (i: number, j: number) => [[-1, -1], [0, -1], [-1, -2], [0, -2]].every(([a, b]) => !taken(i + a, j + b) && inV(i + a, j + b, 1)); // 노점은 클라비스 바로 뒤 (열쇠 널판을 등지고 선다 — 앞에 두면 널판에 가려진다)
    const at = freeSpot(3, VR - 3, clear) ?? freeSpot(3, VR - 3);
    if (at) {
      vendors.push({ i: at[0], j: at[1], kind: 'clavis' });
      if (clear(at[0], at[1])) buildings.push({ i0: at[0] - 1, j0: at[1] - 1, w: 2, d: 1, h: 26, cat: 'generic', hk: 'stall', vend: 'clavis', color: '#2a2420' });
    }
  }
  if (T === 'bakery') { const bh = buildings.find((b) => b.hk === 'bakehouse'); const at = bh ? [bh.i0 + bh.w + 1, bh.j0 + bh.d + 1] as [number, number] : freeSpot(3, VR - 3); if (at) vendors.push({ i: at[0], j: at[1], kind: 'dumi' }); } // 147차 14층 빵꼬다리 장수 두미 (빵집 문 곁)
  if (RF) vendors.push({ i: RF.i + 1, j: RF.j + 2, kind: 'reflection' }); // 59차 6층 거울 속 인간 (큰 거울 앞)
  if (floor === 1) { const at = freeSpot(4, VR - 2); if (at) vendors.push({ i: at[0], j: at[1], kind: 'parlo' }); } // 100차 1층 마을 귀퉁이의 밀수업자 파를로 (지옥 물건을 다음 생으로)
  // 60차: 루카의 사육장 · 템포의 낡은 우체국 (건물 앞에 선다)
  if (KN) {
    buildings.push({ i0: KN.i - 1, j0: KN.j - 3, w: 4, d: 3, h: 60, cat: 'generic', color: '#1a1612', hk: 'kennel' });
    for (let j = KN.j - 3; j < KN.j; j++) for (let i = KN.i - 1; i < KN.i + 3; i++) set(i, j, 'block');
    vendors.push({ i: KN.i, j: KN.j + 1, kind: 'luka' });
  }
  if (TP) {
    buildings.push({ i0: TP.i - 1, j0: TP.j - 3, w: 3, d: 3, h: 110, cat: 'generic', color: '#3a3a40', hk: 'oldpost' });
    for (let j = TP.j - 3; j < TP.j; j++) for (let i = TP.i - 1; i < TP.i + 2; i++) set(i, j, 'block');
    vendors.push({ i: TP.i, j: TP.j + 1, kind: 'tempo' });
  }
  // 60차 3단계: 10층 몰로(고물상 앞) · 11층 무명의 기록관(서고 문 앞) · 12층 레갈(깃발 회관 앞) · 13층 별을 세는 자(심연의 끝)
  { const jy = buildings.find((b) => b.hk === 'junkyard'); if (jy) vendors.push({ i: jy.i0 + 2, j: jy.j0 + jy.d, kind: 'mollo' }); }
  { const lb = buildings.find((b) => b.hk === 'library'); if (lb) vendors.push({ i: lb.i0 + Math.floor(lb.w / 2), j: lb.j0 + lb.d + 1, kind: 'nameless' }); }
  { const fh = buildings.find((b) => b.hk === 'flaghall'); if (fh) vendors.push({ i: fh.i0 + Math.floor(fh.w / 2), j: fh.j0 + fh.d + 1, kind: 'regal' }); }
  if (SC) vendors.push({ i: SC.i + 1, j: SC.j + 1, kind: 'starcounter' });
  // 105차 통행국 서기: 6~13층 층계 대기소(위층에서 내려와 닿는 곳)에 도착 장부를 들고 선다 — 이 층 이름난 이의 소문을 흘리고, 물으면 펜 끝으로 가리킨다
  if (floor >= 6) {
    const okC = (i: number, j: number) => { const t2 = at(i, j); return t2 >= 0 && t2 !== TI.block && t2 !== TI.water && !taken(i, j) && posts.every(([a, b]) => Math.abs(a - i) + Math.abs(b - j) >= 2) && Math.abs(i - U.i) + Math.abs(j - U.j) > 2; };
    for (const [a, b] of [[2, 0], [-2, 0], [2, 1], [-2, 1], [2, -1], [-2, -1], [3, 1], [-3, 1], [1, 2], [-1, 2]]) if (okC(SU.i + a, SU.j + b)) { vendors.push({ i: SU.i + a, j: SU.j + b, kind: 'scribe' }); break; }
  }
  const pshop = buildings.find((b) => b.hk === 'puppetshop');
  if (pshop) vendors.push({ i: pshop.i0 + 1, j: pshop.j0 + pshop.d, kind: 'puppeteer' });
  const smithy = buildings.find((b) => b.hk === 'smithy');
  if (NOV && T !== 'rot') { /* 60차 3단계: 11~13층엔 대장장이도 없다 */ }
  else if (smithy) { vendors.push({ i: smithy.i0 + 1, j: smithy.j0 + smithy.d, kind: 'smith' }); props.push({ i: smithy.i0 + smithy.w, j: smithy.j0 + smithy.d, kind: 'anvil' }); }
  else {
    // 33차: 대장장이 등 뒤(한 칸 뒤 대각)에 대장간 — 벽돌 화덕·풀무·연장 걸이·담금질 통 (자리가 없으면 모루만)
    const at = freeSpot(3, VR - 2, (i, j) => inV(i + 1, j, 1) && !taken(i + 1, j) && inV(i - 1, j - 1, 1) && !taken(i - 1, j - 1)) ?? freeSpot(3, VR - 2, (i, j) => inV(i + 1, j, 1) && !taken(i + 1, j));
    if (at) {
      vendors.push({ i: at[0], j: at[1], kind: 'smith' });
      props.push({ i: at[0] + 1, j: at[1], kind: 'anvil' });
      if (inV(at[0] - 1, at[1] - 1, 1)) props.push({ i: at[0] - 1, j: at[1] - 1, kind: 'forge' });
    }
  }
  // 지옥호텔: 매트리스 셋이 한 줄 (사이를 한 칸씩 띄워 밟고 지나갈 수 있다)
  // 281차: 매트리스 한 장이 두 칸 길이 (사람이 누울 만큼) — o 0 = j 쪽으로 길게 · 1 = i 쪽으로 길게. 꼬리 칸엔 그리지 않는 표시(o 9)를 둬 다른 것이 붙지 않게
  // 좁으면 두 장, 그래도 안 되면 방향을 바꿔서
  let hotel: { at: [number, number]; cells: [number, number][]; o: 0 | 1 } | null = null;
  for (const [o, cells] of (NOV ? [] : [[0, [[0, 0], [2, 0], [4, 0]]], [1, [[0, 0], [0, 2], [0, 4]]], [0, [[0, 0], [2, 0]]], [1, [[0, 0], [0, 2]]]]) as [0 | 1, [number, number][]][]) {
    const tail = (a: number, b: number): [number, number] => (o === 0 ? [a, b + 1] : [a + 1, b]);
    const at = freeSpot(3, VR - 1, (i, j) => cells.every(([a, b]) => { const [ta, tb] = tail(i + a, j + b); return inV(i + a, j + b, 1) && !taken(i + a, j + b) && inV(ta, tb, 1) && !taken(ta, tb); }) && !taken(i - 1, j + 1));
    if (at) { hotel = { at, cells, o }; break; }
  }
  if (hotel) {
    const { at, o } = hotel;
    for (const [a, b] of hotel.cells) {
      props.push({ i: at[0] + a, j: at[1] + b, kind: 'mattress', o });
      props.push({ i: at[0] + a + (o === 1 ? 1 : 0), j: at[1] + b + (o === 0 ? 1 : 0), kind: 'mattress', o: 9 });
    }
    vendors.push({ i: at[0] - 1, j: at[1] + 1, kind: 'hotel' });
  }
  // 46차: 서큐버스는 좌판 없이 작은 천막 앞에 선다 (천막은 한 칸 뒤 대각)
  const sucAt = NOV ? null : freeSpot(3, VR - 3, (i, j) => inV(i - 1, j - 1, 1) && !taken(i - 1, j - 1) && !taken(i - 1, j) && !taken(i, j - 1) && !hidden(i - 1, j - 1)) ?? freeSpot(3, VR - 3); // 71차: 천막까지 가려지지 않는 자리
  if (sucAt) {
    vendors.push({ i: sucAt[0], j: sucAt[1], kind: 'succubus' });
    if (inV(sucAt[0] - 1, sucAt[1] - 1, 1) && !taken(sucAt[0] - 1, sucAt[1] - 1)) props.push({ i: sucAt[0] - 1, j: sucAt[1] - 1, kind: 'tent' });
  }
  // 216차 15층 밀수꾼 이마도: 마을 가장자리 (난수를 쓰지 않는 자리 찾기 — 다른 것들의 자리가 바뀌지 않게)
  if (WELL) {
    let best: [number, number] | null = null;
    for (let rr = 4; rr <= VR - 2 && !best; rr++) for (let k = 0; k < 24 && !best; k++) {
      const a = Math.PI * 0.25 + (k / 24) * Math.PI * 2, i = Math.round(C.i + Math.cos(a) * rr), j = Math.round(C.j + Math.sin(a) * rr);
      if (!inV(i, j, 1) || taken(i, j) || Math.abs(i - door.i) + Math.abs(j - door.j) < 3 || vendors.some((v) => Math.abs(v.i - i) + Math.abs(v.j - j) < 3) || hidden(i, j)) continue;
      best = [i, j];
    }
    if (best) vendors.push({ i: best[0], j: best[1], kind: 'imado' });
  }
  // 319차 재단사: 대장장이 곁 (망토 · 천 · 가죽을 고치고 판다) — 난수를 쓰지 않는 자리 찾기라 다른 것들의 자리는 그대로. 등 뒤에 옷 걸친 몸통과 가죽 말리는 틀
  { const sm = vendors.find((v) => v.kind === 'smith');
    if (sm) {
      const okT = (i: number, j: number, gap: number) => inV(i, j, 1) && !taken(i, j) && Math.abs(i - door.i) + Math.abs(j - door.j) >= 3 && vendors.every((v) => Math.abs(v.i - i) + Math.abs(v.j - j) >= gap) && !inLane(i, j, 6);
      let best: [number, number, boolean] | null = null;
      for (const [gap, post] of [[3, true], [2, true], [2, false]] as [number, boolean][]) {
        for (let rr = 2; rr <= 6 && !best; rr++) for (const [a, b] of [[rr, 0], [0, rr], [-rr, 0], [0, -rr], [rr, 1], [1, rr], [-1, rr], [rr, -1], [-rr, 1], [1, -rr], [rr, 2], [2, rr], [-2, rr], [-rr, 2], [2, -rr], [rr, -2], [rr, rr], [-rr, rr], [rr, -rr]] as [number, number][]) {
          const i = sm.i + a, j = sm.j + b;
          if (okT(i, j, gap) && !hidden(i, j) && (!post || (inV(i - 1, j - 1, 1) && !taken(i - 1, j - 1)))) { best = [i, j, post]; break; }
        }
        if (best) break;
      }
      if (best) { vendors.push({ i: best[0], j: best[1], kind: 'tailor' }); if (best[2]) props.push({ i: best[0] - 1, j: best[1] - 1, kind: 'tailorpost' }); }
    } }
  // 앉거나 누운 영혼들: 모닥불 둘레와 좌판 앞, 담 밑 (1층 많이 · 깊을수록 지쳐 누운 이가 많다)
  const souls: { i: number; j: number; pose: 'sit' | 'lie' | 'stand'; d: number; pray?: boolean }[] = [];
  const idol = buildings.find((b) => b.hk === 'idol')!;
  if (T === 'ash' && idol) {
    // 악마상 앞 두 줄: 상을 바라보고 무릎 꿇고 앉아 빈다
    const fi = idol.i0 + idol.w / 2, fj = idol.j0 + idol.d / 2;
    for (const [di, dj] of [[0, 1], [1, 1], [2, 1], [-1, 2], [0.5, 2], [2, 2], [3, 0], [3, 1.5]] as [number, number][]) {
      const i = Math.round(idol.i0 + di), j = Math.round(idol.j0 + idol.d + dj);
      if (!inV(i, j, 1) || taken(i, j)) continue;
      const ai = fi - (i + 0.5), aj = fj - (j + 0.5);
      souls.push({ i, j, pose: 'sit', d: Math.abs(ai) > Math.abs(aj) ? (ai > 0 ? 0 : 3) : aj > 0 ? 1 : 2, pray: true });
    }
  }
  const nSoul = souls.length + (T === 'ash' ? 10 : T === 'swamp' ? 12 : NOV ? 0 : 9);
  for (let k = 0, t = 0; souls.length < nSoul && t < 400; t++) {
    const near = k++ % 3 === 0;
    const a = r() * Math.PI * 2, rr = near ? 2.2 + r() * 1.5 : 3 + r() * (VR - 4);
    const i = Math.round(C.i + 2 + Math.cos(a) * rr), j = Math.round(C.j + 1 + Math.sin(a) * rr);
    if (!inV(i, j, 1) || taken(i, j) || souls.some((s2) => Math.abs(s2.i - i) + Math.abs(s2.j - j) < 2) || (i === door.i && Math.abs(j - door.j) < 3) || inLane(i, j, 6)) continue; // 258차: 지친 영혼도 문 길목에는 눕지 않는다
    const roll = r();
    const pose = T === 'swamp' ? (roll < 0.25 ? 'sit' : roll < 0.85 ? 'lie' : 'stand') : T === 'market' ? (roll < 0.25 ? 'sit' : roll < 0.4 ? 'lie' : 'stand') : roll < 0.5 ? 'sit' : roll < 0.75 ? 'lie' : 'stand';
    souls.push({ i, j, pose, d: Math.floor(r() * 4) });
  }
  // 44차: 층계 대기소 네 귀퉁이 등불 · 둘째 마을(울타리 · 모닥불 · 약장수 · 물장수 · 지친 영혼) · 광산 작업장(바위 · 화톳불)
  for (const q of [SU, SD]) for (const [a, b2] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) if ([TI.lot, TI.park, TI.walk, TI.soi].includes(at(q.i + a, q.j + b2)) && !buildings.some((o) => q.i + a >= o.i0 - 1 && q.i + a <= o.i0 + o.w && q.j + b2 >= o.j0 - 1 && q.j + b2 <= o.j0 + o.d)) props.push({ i: q.i + a, j: q.j + b2, kind: 'lantern' });
  if (OP) {
    for (let j = OP.j - OR - 2; j <= OP.j + OR + 2; j++) for (let i = OP.i - OR - 2; i <= OP.i + OR + 2; i++) {
      if (!inOP(i, j) || [[1, 0], [-1, 0], [0, 1], [0, -1]].every(([a2, c2]) => inOP(i + a2, j + c2))) continue; // 모양의 둘레 칸만
      if (Math.abs(i - OP.i) <= 1 || Math.abs(j - OP.j) <= 1) continue; // 네 문
      if (at(i, j) === TI.block || at(i, j) === TI.water || at(i, j) < 0) continue;
      // 95차: 둥근 둘레를 따라 매끈한 담 한 토막 (칸 가운데에서 본 두 끝 · 문 쪽 끝엔 기둥) — o = 65536 + 끝점 넷(0.05칸 단위) + 기둥 표시
      const a0 = Math.atan2(j - OP.j, i - OP.i), rr = opR(a0), dA = 0.64 / rr;
      const Q = (a2: number): [number, number] => [OP.i + 0.5 + Math.cos(a2) * opR(a2), OP.j + 0.5 + Math.sin(a2) * opR(a2)];
      const gate = (a2: number) => { const [x, y] = Q(a2); return Math.abs(Math.floor(x) - OP.i) <= 1 || Math.abs(Math.floor(y) - OP.j) <= 1; };
      const [ax, ay] = Q(a0 - dA), [bx, by] = Q(a0 + dA);
      const qz = (v2: number) => Math.max(0, Math.min(48, Math.round((v2 - 0) / 0.05) + 24));
      const flags = (gate(a0 - dA * 2.2) ? 1 : 0) | (gate(a0 + dA * 2.2) ? 2 : 0);
      props.push({ i, j, kind: 'fence', o: 65536 + ((((qz(ax - i - 0.5) * 49 + qz(ay - j - 0.5)) * 49 + qz(bx - i - 0.5)) * 49 + qz(by - j - 0.5)) * 4 + flags) });
    }
    props.push({ i: OP.i + 2, j: OP.j + 2, kind: 'bonfire' });
    vendors.push({ i: OP.i - 2, j: OP.j - 2, kind: 'medic' }, { i: OP.i + 3, j: OP.j - 2, kind: 'water' });
    for (const [a, b2, pose] of [[-3, 2, 'sit'], [2, 3, 'lie'], [3, 1, 'sit']] as [number, number, 'sit' | 'lie'][]) souls.push({ i: OP.i + a, j: OP.j + b2, pose, d: Math.floor(r() * 4) }); // 95차: 어느 모양 울타리든 안쪽
  }
  if (MINE) for (const [a, b2, k] of [[3, -2, 'rock'], [-3, 3, 'rock'], [4, 4, 'bonfire'], [-6, 1, 'rock'], [-2, -4, 'rock']] as [number, number, Prop['kind']][]) { const i = MC.i + a, j = MC.j + b2; if (at(i, j) !== TI.block && at(i, j) !== TI.water) props.push({ i, j, kind: k }); }
  const empty = (i: number, j: number) => (at(i, j) === TI.lot || at(i, j) === TI.park) && free(i, j) && !buildings.some((b) => i >= b.i0 - 1 && i <= b.i0 + b.w && j >= b.j0 - 1 && j <= b.j0 + b.d) && !props.some((p) => Math.abs(p.i - i) + Math.abs(p.j - j) < 2);
  /** 206차: 마을 곁인가 — 15층은 네 우물 터 모두 (마을이 어디에 서든 들판 장식이 같은 자리에 오게) */
  const nearVil = (i: number, j: number, m: number) => (WELL ? WS.some((q) => Math.hypot(i - q.i, j - q.j) < VR + m) : Math.hypot(i - C.i, j - C.j) < VR + m);
  const scatter = (kind: Prop['kind'], n: number) => { for (let k = 0, t = 0; k < n && t < n * 30; t++) { const i = 4 + Math.floor(r() * (W - 8)), j = 4 + Math.floor(r() * (H - 8)); if (empty(i, j)) { props.push({ i, j, kind }); k++; } } };
  const scatterO = (kind: Prop['kind'], n: number, o: (k: number) => number, sep = 0) => {
    for (let k = 0, t = 0; k < n && t < n * 40; t++) {
      const i = 5 + Math.floor(r() * (W - 10)), j = 5 + Math.floor(r() * (H - 10));
      if (!empty(i, j) || (sep && props.some((q) => q.kind === kind && Math.hypot(q.i - i, q.j - j) < sep))) continue;
      props.push({ i, j, kind, o: o(k) }); k++;
    }
  };
  if (WELL) r = rng(floor * 7919 + 1301); // 206차: 들판 장식은 마을 자리와 상관없이 늘 같은 자리에 (마을이 옮겨 가도 들판이 그대로이게)
  // 지옥의 나무: 1층 숯 나무·뼈나무 · 2층 부푼 썩은 나무·손 덤불 · 3층 가시 나무·피 묻은 뼈나무
  scatterO('htree', Math.round((T === 'swamp' ? 70 : T === 'ash' ? 56 : T === 'forest' ? 260 : T === 'clock' ? 30 : T === 'archive' ? 24 : T === 'abyss' ? 26 : T === 'palace' ? 34 : WELL ? 18 : 58) * A), (k) => (k % 10 < (T === 'swamp' ? 6 : 7) ? 0 : 1), T === 'forest' ? 2 : 3); // 60차 8층: 빽빽한 검은 숲
  scatter('tree', Math.round((T === 'swamp' ? 60 : T === 'ash' ? 26 : 6) * A)); // 잎 없는 검은 나무 (예전 것)
  scatterO('rock', Math.round((T === 'ash' ? 60 : T === 'swamp' ? 36 : 46) * A), () => 0, 3);
  scatterO('crack', Math.round((T === 'ash' ? 60 : T === 'market' ? 56 : WELL ? 90 : 40) * A), () => 0, WELL ? 3 : 4); // 206차 15층: 땅이 온통 갈라졌다
  if (T === 'ash') scatter('pillar', 5); // 무너진 돌기둥 몇 개만
  // 2층 여울 둘레의 갈대
  if (T === 'swamp') for (let j = 4; j < B.j - 3; j += 1) for (const di of [-3, 4]) { const i = U.i + fordWob(j) + di; if (at(i, j) === TI.water && (i + j) % 2 === 0) props.push({ i, j, kind: 'reeds' }); }
  // 탈루스의 자리: 진흙을 다진 작은 터, 주사위 판(나무 상자)과 작은 모닥불
  if (TL) {
    for (let j = TL.j - 2; j <= TL.j + 2; j++) for (let i = TL.i - 2; i <= TL.i + 2; i++) if (Math.hypot(i - TL.i, j - TL.j) < 2.6) set(i, j, 'soi');
    props.push({ i: TL.i + 1, j: TL.j - 1, kind: 'dicetable' }, { i: TL.i - 1, j: TL.j + 1, kind: 'campfire' });
  }
  // 처절함: 고문 장면 · 가마솥 · 철창 · 꼬챙이 · 해골 더미 · 흩어진 뼈 (길에서 보이는 곳에 먼저)
  const nearRoad = (i: number, j: number, d: number) => { for (let b = -d; b <= d; b++) for (let a = -d; a <= d; a++) { const t = at(i + a, j + b); if (t === TI.walk || t === TI.soi) return true; } return false; };
  const place = (kind: Prop['kind'], n: number, road: number, extra?: (i: number, j: number) => boolean, o?: (k: number) => number, sep = 6) => {
    for (let k = 0, t = 0; k < n && t < n * 120; t++) {
      const i = 6 + Math.floor(r() * (W - 12)), j = 6 + Math.floor(r() * (H - 12));
      if (!empty(i, j) || nearVil(i, j, 6) || (road && !nearRoad(i, j, road)) || (extra && !extra(i, j))) continue;
      if (props.some((p) => p.kind === kind && Math.hypot(p.i - i, p.j - j) < sep)) continue; // 한곳에 몰리지 않게
      props.push({ i, j, kind, o: o?.(k) }); k++;
    }
  };
  if (T === 'mask') place('maskpost', Math.round(22 * S), 2, undefined, (k) => k % 3, 5); // 43차: 길가마다 가면을 줄줄이 건 기둥
  if (T === 'mirror') place('mirrorpost', Math.round(30 * S), 2, undefined, (k) => k % 3, 5); // 59차: 길가마다 선 사람 키만 한 거울
  if (T === 'clock') place('streetclock', Math.round(28 * S), 2, undefined, (k) => k % 4, 6); // 60차: 길가의 멈춘 가로 시계 (바늘이 다 다르다)
  if (T === 'clock') place('clocksculpt', Math.round(22 * S), 3, undefined, (k) => k, 9); // 95차: 시계 조형물 여덟 가지 (괘종 · 모래시계 · 해시계 · 녹은 시계 · 묻힌 회중시계 · 혼천의 · 자명종 · 뻐꾸기 시계탑)
  if (RF) { disc(RF.i + 1, RF.j + 2, 2, 'soi'); props.push({ i: RF.i + 1, j: RF.j, kind: 'bigmirror' }); }
  place('torture', Math.round(4 * S), 3, (i, j) => empty(i + 1, j) && empty(i - 1, j) && (WELL ? WS : [C]).every((q) => Math.max(Math.abs(i - q.i), Math.abs(j - q.j)) > VR + 13), (k) => k % 2, 22); // 258차: 마을 경비병 손이 닿지 않는 곳에만 (마을 둘레 r + 12 안의 괴물은 경비병이 잡는다 — 풀어 준 고문 악마를 경비병이 잡아 형틀이 3분 비던 것)
  { const want = Math.round(4 * S), got = props.filter((q) => q.kind === 'torture').length; if (got < want) place('torture', want - got, 3, (i, j) => empty(i + 1, j) && empty(i - 1, j) && (WELL ? WS : [C]).every((q) => Math.max(Math.abs(i - q.i), Math.abs(j - q.j)) > VR + 13), (k) => (got + k) % 2, 14); } // 258차: 모자라면 서로 덜 떨어뜨려 마저 (1 · 2층에서 반으로 줄던 것)
  place('cauldron', Math.round(3 * S), 4, undefined, undefined, 22);
  place('cage', Math.round((T === 'market' ? 6 : 5) * S), 4, undefined, undefined, 14);
  place('stake', Math.round((T === 'market' ? 12 : 10) * S), 5, undefined, undefined, 10);
  place('skulls', Math.round(10 * S), 6, undefined, undefined, 10);
  // 뼈는 길 위에도 (납작해서 걸어 지나간다)
  for (let k = 0, t = 0; k < (T === 'ash' ? 110 : T === 'market' ? 90 : 60) * A && t < 9000; t++) {
    const i = 5 + Math.floor(r() * (W - 10)), j = 5 + Math.floor(r() * (H - 10)), tt = at(i, j);
    if ((tt !== TI.lot && tt !== TI.park && tt !== TI.walk && tt !== TI.soi) || nearVil(i, j, 3) || props.some((p) => p.i === i && p.j === j)) continue;
    props.push({ i, j, kind: 'bones' }); k++;
  }
  // 104차 들판의 불: 큰 모닥불 · 불타는 나무 · 불타는 시체 (빛나는 가마솥 하나만 되풀이되던 것) — 따로 씨앗을 써서 다른 것의 자리는 그대로 둔다
  {
    const r2 = rng(floor * 9173 + 104), wet = T === 'swamp' || T === 'prison' ? 0.5 : 1;
    const put = (kind: Prop['kind'], n: number, sep: number) => {
      for (let k = 0, t = 0; k < n && t < n * 150; t++) {
        const i = 6 + Math.floor(r2() * (W - 12)), j = 6 + Math.floor(r2() * (H - 12));
        if (!empty(i, j) || nearVil(i, j, 6) || Math.hypot(i - SU.i, j - SU.j) < 8 || Math.hypot(i - SD.i, j - SD.j) < 8) continue;
        if (props.some((q) => (q.kind === kind || q.kind === 'cauldron') && Math.hypot(q.i - i, q.j - j) < sep)) continue;
        props.push({ i, j, kind }); k++;
      }
    };
    put('pyre', Math.round(3 * S * wet), 16);
    put('burntree', Math.round(4 * S * wet), 12);
    put('burncorpse', Math.round(4 * S * wet), 10);
  }
  // 141차 12층 악마 신전 앞 고문터 → 308차 하르덴의 형장: 신전 앞마당에 형틀을 늘어놓는다 — 온갖 죄인이 법관 하르덴 앞에서 고문당한다.
  //   따로 씨앗을 써서 다른 것의 자리는 그대로 (형틀 말뚝 · 바닥에 눕힌 죄인 · 화형대 · 채찍 말뚝, 그 사이에 철창 · 꼬챙이 · 해골 더미)
  if (TPL) {
    const r3 = rng(floor * 7717 + 141);
    const spots: [number, number][] = [];
    for (let j = TPL.j - 6; j <= TPL.j + 17; j++) for (const side of [-1, 1]) for (let di = 6; di <= 12; di++) spots.push([TPL.i + side * di, j]);
    for (let k = spots.length - 1; k > 0; k--) { const m = Math.floor(r3() * (k + 1)); [spots[k], spots[m]] = [spots[m], spots[k]]; }
    // 308차: 저마다 다른 형틀 열 — 길 양옆 두 줄로 여덟(형차 · 저울 · 늘이는 틀 · 칼날 · 누름돌 · 낙인 · 매단 쇠우리 · 못 의자), 바깥에 화형 · 채찍 (world addTorture: 10 넘는 값은 방식을 정한다 · 16~23 은 temple308.ts)
    const STY = [16, 18, 17, 19, 20, 21, 22, 23, 11, 13];
    const LINE: [number, number][] = [[-6, 2], [6, 2], [-6, 6], [6, 6], [-6, 10], [6, 10], [-6, 14], [6, 14], [-10, 8], [10, 8]];
    let n = 0, c = 0;
    // 신전 둘레는 keep 원 안이라 empty()의 free()가 늘 막는다 — 고문터는 따로 본다 (걷는 바닥 · 큰길 밖 · 건물 곁 아님 · 다른 장식과 두 칸)
    const okT = (i: number, j: number) => { const t = at(i, j); return (t === TI.lot || t === TI.walk || t === TI.park) && Math.abs(i - TPL.i) > 2 && !freeRoad.has(j * W + i) && !buildings.some((b) => i >= b.i0 - 1 && i <= b.i0 + b.w && j >= b.j0 - 1 && j <= b.j0 + b.d) && !props.some((p) => Math.abs(p.i - i) + Math.abs(p.j - j) < 2); };
    for (; n < STY.length; n++) {
      const [di, dj] = LINE[n], fit = (i: number, j: number) => okT(i, j) && okT(i + 1, j) && okT(i - 1, j) && !props.some((q) => q.kind === 'torture' && Math.hypot(q.i - i, q.j - j) < 3.6);
      let at2: [number, number] | null = null; const wi = TPL.i + di, wj = TPL.j + dj;
      for (let rr = 0; rr <= 2 && !at2; rr++) for (let a = -rr; a <= rr && !at2; a++) for (let b = -rr; b <= rr && !at2; b++) if (Math.max(Math.abs(a), Math.abs(b)) === rr && fit(wi + a, wj + b)) at2 = [wi + a, wj + b];
      at2 ??= spots.find(([i, j]) => fit(i, j)) ?? null; if (at2) props.push({ i: at2[0], j: at2[1], kind: 'torture', o: STY[n] });
    }
    for (const [i, j] of spots) {
      if (c >= 8) break;
      if (!okT(i, j) || props.some((q) => Math.hypot(q.i - i, q.j - j) < 3)) continue;
      props.push({ i, j, kind: (['cage', 'stake', 'skulls'] as const)[c % 3] }); c++;
    }
  }
  // 경계 장식 (17차): 해안 절벽과 산등성이에 바위 기둥 — 1층 현무암(틈에 용암) · 2층 안개 낀 바위산 · 3층 무너진 담
  const isBlk = (i: number, j: number) => at(i, j) === TI.block && !buildings.some((b) => i >= b.i0 && i < b.i0 + b.w && j >= b.j0 && j < b.j0 + b.d);
  // 45차: 산등성이 · 구역 벽은 칸마다 이어지는 입체 블록으로 (1층 화산재 언덕 · 2층 이끼 낀 진흙 둔덕 · 3층 성벽 · 4층 쇳돌 절벽 · 5층 흰 회벽). 3층부터는 해안 절벽도 같은 벽
  const wallSet = new Set<number>();
  for (const idx of ridge) { const i = idx % W, j = Math.floor(idx / W); if (isBlk(i, j)) wallSet.add(idx); }
  if (T !== 'ash') for (const idx of cliff) { const i = idx % W, j = Math.floor(idx / W); if (isBlk(i, j)) wallSet.add(idx); }
  else for (const idx of cliff) { const i = idx % W, j = Math.floor(idx / W); if (isBlk(i, j) && (i + j) % 2 === 0) props.push({ i, j, kind: 'crag' }); }
  const isW = (i: number, j: number) => wallSet.has(j * W + i);
  for (const idx of wallSet) {
    const i = idx % W, j = Math.floor(idx / W);
    const m = (isW(i, j - 1) ? 1 : 0) | (isW(i + 1, j) ? 2 : 0) | (isW(i, j + 1) ? 4 : 0) | (isW(i - 1, j) ? 8 : 0);
    const deg = (m & 1 ? 1 : 0) + (m & 2 ? 1 : 0) + (m & 4 ? 1 : 0) + (m & 8 ? 1 : 0);
    const hc = T === 'market' ? ((deg <= 1 || hash2(i * 5, j * 3) < 0.05) ? 3 : 0) : Math.max(0, Math.min(3, Math.floor(vnoise(i * 0.14, j * 0.14, floor * 7) * 4.4 - (4 - deg) * 0.35)));
    props.push({ i, j, kind: 'wall', o: (T === 'market' ? m : 0) + 16 * (T === 'mask' ? 0 : hc) }); // 둔덕 · 회벽은 이웃 모양을 안 쓴다 (그림 수를 줄인다)
  }
  if (T === 'swamp') for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    if (!isBlk(i, j) || cliff.has(j * W + i) || ridge.has(j * W + i)) continue;
    const shore = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b2]) => at(i + a, j + b2) === TI.water);
    if (shore ? (i + j) % 2 === 0 : hash2(i * 3, j * 5) < 0.1) props.push({ i, j, kind: 'crag' });
  }
  // 1층 북쪽 불탄 도시 가장자리는 예전처럼 사각형 끝을 현무암으로 막는다
  if (CITY) for (let j = 0; j < CITY; j++) for (let i = 0; i < W; i++) if (edgeD(i, j) === EDGE - 1 && isBlk(i, j)) props.push({ i, j, kind: 'crag' });
  // ── 이어짐 확인: 마을에서 걸어서 못 가는 땅은 고개를 뚫어 잇고, 아주 작은 웅덩이 땅은 바위로 ──
  const pass = (t: number) => t === TI.lot || t === TI.park || t === TI.walk || t === TI.soi || t === TI.cross;
  const inBld = (i: number, j: number) => buildings.some((b) => i >= b.i0 && i < b.i0 + b.w && j >= b.j0 && j < b.j0 + b.d);
  const reach = new Uint8Array(W * H);
  /** 206차 15층: 층주의 우물 밑바닥과 둘레 구덩이 (잇지 않는다) */
  const lairK = (k: number) => WELL && Math.hypot((k % W) - W / 2, Math.floor(k / W) - H / 2) < 25;
  const flood = () => {
    reach.fill(0);
    const q: number[] = [];
    const st = (door.j) * W + door.i;
    reach[st] = 1; q.push(st);
    while (q.length) { const k = q.pop()!; const i = k % W, j = (k - i) / W; for (const [a, b2] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const ii = i + a, jj = j + b2; if (ii < 0 || jj < 0 || ii >= W || jj >= H) continue; const kk = jj * W + ii; if (!reach[kk] && pass(tiles[kk])) { reach[kk] = 1; q.push(kk); } } }
  };
  for (let round = 0; round < 8; round++) {
    flood();
    // 못 가는 땅 덩어리 하나를 찾아 마을 쪽으로 곧게 뚫는다
    let pick = -1, best = 1e9;
    const seen = new Uint8Array(W * H);
    for (let k = 0; k < W * H; k++) {
      if (reach[k] || seen[k] || !pass(tiles[k]) || lairK(k)) continue; // 206차 15층: 층주의 우물 밑바닥은 일부러 떨어진 섬 (뛰어내려야 닿는다)
      const comp: number[] = [k]; seen[k] = 1;
      for (let n = 0; n < comp.length; n++) { const c = comp[n], i = c % W, j = (c - i) / W; for (const [a, b2] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const ii = i + a, jj = j + b2; if (ii < 0 || jj < 0 || ii >= W || jj >= H) continue; const kk = jj * W + ii; if (!seen[kk] && !reach[kk] && pass(tiles[kk])) { seen[kk] = 1; comp.push(kk); } } }
      if (comp.length < 30) { for (const c of comp) tiles[c] = TI.block; continue; }
      for (const c of comp) { const i = c % W, j = (c - i) / W, dd = Math.hypot(i - C.i, j - C.j); if (dd < best) { best = dd; pick = c; } }
    }
    if (pick < 0) break;
    let i = pick % W, j = (pick - i) / W;
    for (let n = 0; n < W * 2; n++) {
      const di = Math.sign(C.i - i), dj = Math.sign(C.j - j);
      if (Math.abs(C.i - i) >= Math.abs(C.j - j)) i += di; else j += dj;
      const k = j * W + i;
      if (reach[k]) break;
      if (inBld(i, j)) break;
      if (tiles[k] === TI.water) tiles[k] = TI.cross; else if (tiles[k] === TI.block) { tiles[k] = TI.walk; ridge.delete(k); }
      for (let n2 = props.length - 1; n2 >= 0; n2--) if (props[n2].i === i && props[n2].j === j && (props[n2].kind === 'crag' || props[n2].kind === 'rock')) props.splice(n2, 1);
    }
  }
  flood();
  // ── 59차 7층 감옥문: 바다를 건너는 다리마다 한가운데를 쇠창살 문으로 막는다 (계단 대기소 ↔ 마을 길의 다리와 나루터 부두만 열려 있다) ──
  const pgates: { i: number; j: number; o: 0 | 1; a: [number, number]; b: [number, number] }[] = [];
  let giant: { i: number; j: number } | undefined;
  if (T === 'prison') {
    const seen = new Uint8Array(W * H);
    for (let k = 0; k < W * H; k++) {
      if (seen[k] || tiles[k] !== TI.cross) continue;
      const comp: number[] = [k]; seen[k] = 1;
      for (let n = 0; n < comp.length; n++) { const c = comp[n], i = c % W, j = (c - i) / W; for (const [a2, b2] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const ii = i + a2, jj = j + b2; if (ii < 0 || jj < 0 || ii >= W || jj >= H) continue; const kk = jj * W + ii; if (!seen[kk] && tiles[kk] === TI.cross) { seen[kk] = 1; comp.push(kk); } } }
      if (comp.some((c) => freeCross.has(c))) continue;
      let i0 = W, i1 = 0, j0 = H, j1 = 0;
      for (const c of comp) { const i = c % W, j = (c - i) / W; i0 = Math.min(i0, i); i1 = Math.max(i1, i); j0 = Math.min(j0, j); j1 = Math.max(j1, j); }
      const alongI = i1 - i0 >= j1 - j0; // 다리가 동서로 놓였다 → 한 줄(같은 i)을 막는다
      const mid = alongI ? Math.round((i0 + i1) / 2) : Math.round((j0 + j1) / 2);
      const cut = comp.filter((c) => { const i = c % W, j = (c - i) / W; return alongI ? i === mid : j === mid; });
      if (!cut.length) continue;
      const pass2 = (i: number, j: number) => { const t = at(i, j); return t === TI.lot || t === TI.park || t === TI.walk || t === TI.soi || t === TI.cross; };
      const c0 = cut[Math.floor(cut.length / 2)], ci = c0 % W, cj = (c0 - ci) / W;
      const side = (dir: number): [number, number] | null => { for (let d = 1; d <= 3; d++) { const ii = alongI ? ci + dir * d : ci, jj = alongI ? cj : cj + dir * d; if (pass2(ii, jj) && !cut.includes(jj * W + ii)) return [ii, jj]; } return null; };
      const A2 = side(-1), B2 = side(1);
      if (!A2 || !B2) continue;
      for (const c of cut) { const i = c % W, j = (c - i) / W; props.push({ i, j, kind: 'pgate', o: alongI ? 1 : 0 }); }
      pgates.push({ i: ci, j: cj, o: alongI ? 1 : 0, a: A2, b: B2 });
    }
    // 바다 끝, 쇠사슬에 묶여 무릎 꿇은 거인 (서쪽 바다 — 섬 가장자리에서 몇 칸 떨어진 물 위)
    const jG = Math.round(H * 0.46);
    let landI = -1;
    for (let i = 2; i < W / 2; i++) if (tiles[jG * W + i] !== TI.water) { landI = i; break; }
    if (landI > 10) {
      const gi = Math.max(2, landI - 8);
      buildings.push({ i0: gi, j0: jG - 2, w: 4, d: 4, h: 210, cat: 'generic', color: '#1a1e22', hk: 'chaingiant' });
      for (let j = jG - 2; j < jG + 2; j++) for (let i = gi; i < gi + 4; i++) set(i, j, 'block');
      giant = { i: gi + 2, j: jG };
    }
  }
  // 괴물이 나오는 자리: 휴식 공간에서 멀리
  const spawns: [number, number][] = [];
  for (let t = 0; spawns.length < 60 * A && t < 9000; t++) {
    const i = 4 + Math.floor(r() * (W - 8)), j = 4 + Math.floor(r() * (H - 8));
    const tt = at(i, j);
    if (reach[j * W + i] && (tt === TI.lot || tt === TI.park || tt === TI.walk || tt === TI.soi) && !nearVil(i, j, 8) && Math.hypot(i - B.i, j - B.j) > 8 && (!TL || Math.hypot(i - TL.i, j - TL.j) > 14) && Math.hypot(i - D.i, j - D.j) > 6 && !(CITY && j < CITY + 2) && Math.hypot(i - SU.i, j - SU.j) > 8 && Math.hypot(i - SD.i, j - SD.j) > 8 && (!OP || Math.hypot(i - OP.i, j - OP.j) > OR + 7) && (!MINE || Math.hypot(i - MC.i, j - MC.j) > 10) && (!PS || Math.hypot(i - PS.i, j - PS.j) > 6)) spawns.push([i, j]);
  }
  void ring;
  // 44차 구역 표 (칸마다): 0 들판 · 1 깊은 들판 · 2 층주의 터 · 3 광산
  const region = new Uint8Array(W * H);
  if (WELL) { // 206차 15층: 우물 밑바닥(층주) 2 · 마을 맞은편 우물 터(대각선)는 깊은 들판 1 (마을이 옮겨 가면 함께 바뀐다) · 나머지 들판 0
    const opp = WS[(SITE + 2) % 4];
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) region[j * W + i] = Math.hypot(i - B.i, j - B.j) <= LAIR_R + 3 ? 2 : Math.hypot(i - opp.i, j - opp.j) < 27 ? 1 : 0;
  } else
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) region[j * W + i] = j <= LJ + 1 ? 2 : i >= DI && j < DJ ? 1 : MINE && i <= MI && j < MJ ? 3 : 0;
  // 206차 15층 우물 밑바닥: 축축한 진흙 바닥 · 둘레에 가둔 물 항아리 · 물방울 떨어지는 종유석 (뛰어내려 닿는 자리와 두레박줄 자리는 비운다)
  const wellInfo = WELL ? { site: SITE, sites: WS, lair: { i: B.i, j: B.j, r: LAIR_R }, land: { i: B.i, j: B.j + 6 }, rope: { i: B.i - 1, j: B.j + 3 } } : undefined;
  if (wellInfo) {
    const lr = rng(floor * 31 + 206);
    for (let j = B.j - LAIR_R - 2; j <= B.j + LAIR_R + 2; j++) for (let i = B.i - LAIR_R - 2; i <= B.i + LAIR_R + 2; i++) { const t2 = at(i, j); if (t2 === TI.park || t2 === TI.walk) set(i, j, 'lot'); if (at(i, j) === TI.lot && vnoise(i * 0.3, j * 0.3, floor + 11) > 0.62) set(i, j, 'soi'); }
    const okL = (i: number, j: number) => at(i, j) === TI.lot || at(i, j) === TI.soi;
    const clearL = (i: number, j: number) => Math.hypot(i - wellInfo.land.i, j - wellInfo.land.j) > 2.5 && Math.hypot(i - wellInfo.rope.i, j - wellInfo.rope.j) > 2.5 && Math.hypot(i - B.i, j - B.j) > 3.5;
    for (let k = 0, t = 0; k < 14 && t < 400; t++) {
      const a = lr() * Math.PI * 2, rr = LAIR_R - 1.2 - lr() * 1.6, i = Math.round(B.i + Math.cos(a) * rr), j = Math.round(B.j + Math.sin(a) * rr);
      if (!okL(i, j) || !clearL(i, j) || props.some((q) => Math.abs(q.i - i) + Math.abs(q.j - j) < 2)) continue;
      props.push({ i, j, kind: k % 4 === 3 ? 'drip' : 'waterjar', o: k % 3 }); k++;
    }
  }
  const villages = NOV ? [{ i: SU.i, j: SU.j, r: 4 }, { i: SD.i, j: SD.j, r: 4 }] : [{ i: C.i, j: C.j, r: VR }, ...(OP ? [{ i: OP.i, j: OP.j, r: opShape === 'diamond' ? OR + 1 : OR }] : [])]; // 95차: 마름모 마을은 끝 칸까지 보호 // 60차 3단계: 쓰러지면 가까운 계단 대기소에서
  const safes: { i: number; j: number; r: number; kind: 'stairUp' | 'stairDown' | 'mine' | 'mirror' }[] = [{ ...SU, r: 4, kind: 'stairUp' }, { ...SD, r: 4, kind: 'stairDown' }, ...(MINE ? [{ ...MC, r: 5, kind: 'mine' as const }] : [])];
  if (RF) safes.push({ i: RF.i + 1, j: RF.j + 1, r: 5, kind: 'mirror' }); // 285차: 6층 큰 거울 앞 — 악마가 들어오지 않는다 (거울 속 인간과의 결투가 들판 싸움에 휩쓸리지 않게)
  if (floor > 1 && floor % 12 === 1) props.push({ i: SU.i + 2, j: SU.j - 2, kind: 'stele', o: 1 }); // 285차 지옥정벌비: 13 · 25 · 37 … 층 — 위에서 내려와 닿는 층계 대기소
  // 50차 위험한 길: 화염길 · 용암길(식은 껍질 사이로 달아오른 금) · 가시밭길 — 들판을 구불구불 가로지른다. 걸을 수 있지만 걸을수록 다친다
  const hazard = new Uint8Array(W * H);
  if (WELL) r = rng(floor * 7919 + 1777); // 206차: 위험한 땅도 마을 자리와 상관없이 같은 자리에
  {
    const onB = new Uint8Array(W * H);
    for (const b of buildings) for (let j = b.j0 - 2; j < b.j0 + b.d + 2; j++) for (let i = b.i0 - 2; i < b.i0 + b.w + 2; i++) if (i >= 0 && j >= 0 && i < W && j < H) onB[j * W + i] = 1;
    const kinds: number[] = T === 'ash' ? [1, 1, 1, 2, 2] : T === 'swamp' ? [3, 3, 3, 3, 1] : T === 'market' ? [2, 2, 3, 3, 3] : T === 'forge' ? [2, 2, 2, 1, 1] : WELL ? [3, 3, 1, 3, 3] : [3, 3, 3, 3, 3]; // 206차 15층: 마른 가시덤불 · 가끔 마른 풀에 붙은 불
    const ok = (i: number, j: number) => i > EDGE + 2 && j > EDGE + 2 && i < W - EDGE - 3 && j < H - EDGE - 3 && (at(i, j) === TI.lot || at(i, j) === TI.park) && !onB[j * W + i] && free(i, j, 2);
    const DIR8: [number, number][] = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
    const strokes = Math.round(12 * A / 2.6);
    for (let n = 0, tries = 0; n < strokes && tries < strokes * 40; tries++) {
      let i = 6 + Math.floor(r() * (W - 12)), j = 6 + Math.floor(r() * (H - 12));
      if (!ok(i, j)) continue;
      n++;
      const kind = kinds[Math.floor(r() * kinds.length)], len = 16 + Math.floor(r() * 20), wid = r() < 0.35 ? 3 : 2;
      let d = Math.floor(r() * 8);
      for (let k = 0; k < len; k++) {
        for (let a2 = 0; a2 < wid; a2++) for (let b2 = 0; b2 < wid; b2++) { const ii = i + a2 - (wid >> 1), jj = j + b2 - (wid >> 1); if (ok(ii, jj)) hazard[jj * W + ii] = kind; }
        if (r() < 0.28) d = (d + (r() < 0.5 ? 1 : 7)) % 8;
        const ni = i + DIR8[d][0], nj = j + DIR8[d][1];
        if (!ok(ni, nj)) { d = (d + 2 + Math.floor(r() * 5)) % 8; continue; }
        i = ni; j = nj;
      }
    }
  }
  // 69차 아래층 계단: 남쪽 끝 돌계단이 땅을 파고 내려가 큰 구덩이를 이룬다 — 계단(가운데 세 칸)만 걸을 수 있고 둘레(양옆 네 칸)는 구덩이.
  //   뒤늦게 깔린 길 · 소품이 덮지 않게 마지막에 다시 새긴다 (그림은 world.drawStairsDown)
  for (let j = D.j - 1; j < H; j++) for (let di = -5; di <= 5; di++) {
    const ii = D.i + di;
    if (Math.abs(di) <= 1) set(ii, j, 'walk');
    else if (j > D.j && Math.abs(di) <= 4) set(ii, j, 'block');
    else if (j <= D.j && Math.abs(di) <= 2) set(ii, j, 'walk');
  }
  for (let n = props.length - 1; n >= 0; n--) { const q = props[n]; if (q.j > D.j - 1 && Math.abs(q.i - D.i) <= 5) props.splice(n, 1); }
  for (let n = buildings.length - 1; n >= 0; n--) { const q = buildings[n]; if (q.j0 + q.d > D.j && q.i0 <= D.i + 5 && q.i0 + q.w >= D.i - 5 && q.j0 < H) buildings.splice(n, 1); }
  // 94차 층 끝 지형: 위층 길 뒤로는 층의 성질을 닮은 산이 시야 끝까지 솟고(계단이 산을 타고 오른다), 아래층 계단 앞으로는 땅이 낭떠러지로 꺼져 내려간다.
  //   산과 낭떠러지 칸은 걸을 수 없다 (그림은 hellvista.ts). 1층은 산 대신 이면세계의 도심 · 2층은 늪 너머 언덕 · 3 · 7층은 바다 건너 절벽
  const wobble = (ci: number, rx: number, near: number, seed: number, max: number) => {
    const wob: number[] = new Array(rx * 2 + 1).fill(0);
    for (const side of [-1, 1]) {
      let prev = 0;
      for (let c = 1; c <= rx; c++) {
        const want = c <= near ? 0 : Math.max(0, Math.min(max, Math.round((vnoise((ci + side * c) * 0.13, seed, seed) - 0.3) * (max + 1.5))));
        prev = Math.max(prev - 1, Math.min(prev + 1, want)); // 이웃 줄과 한 칸 넘게 어긋나지 않게 (뒤에 선 사람이 앞 줄 산에 가려지는 일이 없게)
        wob[rx + side * c] = prev;
      }
    }
    return wob;
  };
  const vistaUp: VistaPlan = exit === 'alley'
    ? { kind: 'up', ci: U.i, at: EDGE - 1, rx: 44, rows: 26, stair: false, city: true, wob: wobble(U.i, 44, 5, floor * 17 + 3, 2) }
    : exit === 'ferry' // 95차 나루터 층: 지도 끝 너머로 바다가 열두 줄 펼쳐지고 그 너머 먼 기슭에서 계단이 산을 오른다 (예전엔 부두 바로 뒤에 산이 솟아 부두가 절벽에 걸쳐 보였다)
      ? { kind: 'up', ci: U.i, at: -1, rx: 30, rows: 30, stair: true, sea: 12, wob: new Array(61).fill(0) }
      : { kind: 'up', ci: U.i, at: U.j - 1, rx: 30, rows: 28, stair: T !== 'bakery' && T !== 'well', wob: wobble(U.i, 30, 3, floor * 17 + 3, 3) }; // 147차 14층: 산 계단 대신 굴뚝 사다리(문 그림) · 208차 15층: 우물로 오른다 (산 계단 없음)
  const downAt = D.j + 1;
  const vistaDown: VistaPlan = { kind: 'down', ci: D.i, at: downAt, rx: 24, rows: H - downAt + 16, stair: floor < OPEN_FLOORS && floor !== 13 && floor !== 15, /* 331차: 15층의 아래 길은 계단이 아니라 절벽 끝의 전선 */ wob: wobble(D.i, 24, 3, floor * 23 + 9, 2) }; // 145차: 13층 계단은 대회당이 덮는다
  const inUp = (i: number, j: number) => { const c = i - vistaUp.ci; return Math.abs(c) <= vistaUp.rx && j <= vistaUp.at - vistaUp.wob[c + vistaUp.rx]; };
  const inDown = (i: number, j: number) => { const c = i - vistaDown.ci; return Math.abs(c) <= vistaDown.rx && j >= vistaDown.at + vistaDown.wob[c + vistaDown.rx]; };
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    if (inUp(i, j)) set(i, j, 'block');
    else if (inDown(i, j) && (Math.abs(i - D.i) > 1 || floor >= OPEN_FLOORS || floor === 15)) set(i, j, 'block'); // 계단 세 줄만 걷는다 (145차: 13층은 그 세 줄도 대회당 밑)
  }
  for (let n = props.length - 1; n >= 0; n--) { const q = props[n]; if (inUp(q.i, q.j) || (inDown(q.i, q.j) && Math.abs(q.i - D.i) > 1) || (q.kind === 'crag' && Math.abs(q.i - U.i) <= 7 && q.j <= U.j + 8)) props.splice(n, 1); } // 계단 앞을 가리던 바위 뿔도 치운다
  for (let n = buildings.length - 1; n >= 0; n--) {
    const q = buildings[n]; if (q.cat === 'upgate' || q.cat === 'rebirth' || q.hk === 'upwell') continue;
    let hit = false;
    for (let j = q.j0; j < q.j0 + q.d && !hit; j++) for (let i = q.i0; i < q.i0 + q.w && !hit; i++) if (inUp(i, j) || inDown(i, j)) hit = true;
    if (hit) buildings.splice(n, 1);
  }
  for (let n = spawns.length - 1; n >= 0; n--) { const [i, j] = spawns[n]; if (inUp(i, j) || inDown(i, j)) spawns.splice(n, 1); }
  if (staff) { const sd = staff.door; for (let n = props.length - 1; n >= 0; n--) { const p = props[n]; if (p.i >= sd.i - 2 && p.i <= sd.i + 1 && p.j >= sd.j - 3 && p.j <= sd.j + 2) props.splice(n, 1); } } // 328차: 벙커 입구를 가리던 나무 · 뼈를 치운다
  // 328차: 위층 직원 통로로 내려오면 여기로 나온다 — 위층 길 곁 절벽 면에 파 넣은 숨은 벙커 출구 (밖에서는 열리지 않는다)
  //   문이 산으로 난 층(gate)은 산의 앞면에 그대로 박고(n 1), 바다 · 늪 너머에 산이 있는 층은 가까운 막힌 땅에 붙인다
  let staffOut: { i: number; j: number } | undefined;
  if (floor >= 2 && floor !== 14 && floor !== 15) {
    const wk = (i: number, j: number) => { const q = at(i, j); return q !== TI.block && q !== TI.water && q >= 0; };
    const seen = new Set<number>(), q0: [number, number][] = []; // 위층 길 들머리에서 걸어서 닿는 칸 (둘레 26칸)
    for (let j = U.j; j <= U.j + 6 && !q0.length; j++) if (wk(U.i, j)) q0.push([U.i, j]);
    for (const [i, j] of q0) seen.add(j * W + i);
    for (let h = 0; h < q0.length; h++) { const [i, j] = q0[h]; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) { const x = i + a, y = j + b, k = y * W + x; if (!wk(x, y) || seen.has(k) || Math.abs(x - U.i) > 26 || Math.abs(y - U.j) > 26) continue; if (buildings.some((bb) => x >= bb.i0 && x < bb.i0 + bb.w && y >= bb.j0 && y < bb.j0 + bb.d)) continue; seen.add(k); q0.push([x, y]); } }
    const reach = (i: number, j: number) => seen.has(j * W + i);
    let s0: [number, number] | null = null, cliff = false;
    if (exit === 'gate') {
      const edge = (i: number) => vistaUp.at - (vistaUp.wob[i - vistaUp.ci + vistaUp.rx] ?? 0);
      for (const loose of [false, true]) for (let c = loose ? 4 : 6; c <= 22 && !s0; c++) for (const i of [U.i + c, U.i - c - 1]) {
        const e = edge(i); if (edge(i + 1) !== e || edge(i + 2) > e || (!loose && edge(i - 1) > e)) continue; // 두 칸이 한 면이고 옆 산이 앞을 가리지 않게
        let ok = reach(i + 1, e + 1) && reach(i, e + 1); for (let y = e + 1; y <= e + (loose ? 2 : 3) && ok; y++) for (let x = i - (loose ? 0 : 1); x <= i + (loose ? 1 : 2) && ok; x++) if (!reach(x, y)) ok = false;
        if (!ok || buildings.some((b) => i - 1 < b.i0 + b.w && i + 3 > b.i0 && e - 2 < b.j0 + b.d && e + 4 > b.j0)) continue;
        s0 = [i, e - 1]; cliff = true; break;
      }
    }
    if (!s0) { const q = bunkerAt(U.i, U.j + 3, 5, 20, () => true, false, H, reach) ?? bunkerAt(U.i, U.j + 3, 6, 16, () => true, true, H, reach); if (q && reach(q[0] + 1, q[1] + 2)) s0 = q; }
    if (s0) {
      const fj = s0[1] + 2;
      buildings.push({ i0: s0[0], j0: s0[1], w: 2, d: 2, h: 34, cat: 'staffdoor', color: '#2a2422', hk: 'bunkerout', ...(cliff ? { n: 1 } : {}) }); staffOut = { i: s0[0] + 1, j: fj };
      for (const [i, j] of [[s0[0] + 1, fj], [s0[0], fj], [s0[0] + 1, fj + 1]]) set(i, j, 'walk');
      for (let n = props.length - 1; n >= 0; n--) { const p = props[n]; if (p.i >= s0[0] - 1 && p.i <= s0[0] + 2 && p.j >= fj - 1 && p.j <= fj + 2) props.splice(n, 1); }
    }
  }
  // 145차 13층 찬송의 대회당: 아래로 가는 계단 머리를 덮고 선다 (속죄의 회당을 닮았지만 훨씬 크다) — 문은 동쪽(+i) 면, 계단 대기소에서 오른쪽으로 돌아 들어간다.
  //   문을 열면 인시토르가 기다리는 안쪽(인스턴트 · hymnNave)으로. 혼자 들어가고, 파티면 파티원끼리 같은 안쪽
  if (floor === 13) { // 147차: 13층에만 (14층이 열려도)
    const hall: Building = { i0: D.i - 6, j0: D.j - 1, w: 7, d: 7, h: 124, cat: 'hymnhall', sign: 'right', color: '#141018' };
    for (let n = buildings.length - 1; n >= 0; n--) { const q = buildings[n]; if (q.i0 < hall.i0 + hall.w + 3 && q.i0 + q.w > hall.i0 - 1 && q.j0 < hall.j0 + hall.d + 1 && q.j0 + q.d > hall.j0 - 2) buildings.splice(n, 1); }
    for (let n = props.length - 1; n >= 0; n--) { const q = props[n]; if (q.i >= hall.i0 - 1 && q.i <= hall.i0 + hall.w + 3 && q.j >= hall.j0 - 2 && q.j <= hall.j0 + hall.d) props.splice(n, 1); }
    buildings.push(hall);
    for (let j = hall.j0; j < hall.j0 + hall.d; j++) for (let i = hall.i0; i < hall.i0 + hall.w; i++) set(i, j, 'block');
    // 문 앞 돌길: 계단 대기소 동쪽에서 내려와 문 앞까지 (문 앞 = 동쪽 면 가운데 바로 앞 칸)
    const fi = hall.i0 + hall.w, fj = hall.j0 + Math.floor(hall.d / 2);
    for (let j = hall.j0 - 1; j <= fj + 1; j++) for (let i = fi; i <= fi + 2; i++) set(i, j, 'walk');
  }
  // 95차: 8층 — 위층 계단 둘레가 숲으로 무성하게 (문 앞 마당과 길은 비워 둔다)
  if (T === 'forest') for (let j = U.j - 2; j <= U.j + 7; j++) for (let i = U.i - 10; i <= U.i + 10; i++) {
    if (Math.abs(i - U.i) <= 2 || inUp(i, j) || hash2(i * 7 + floor, j * 13) > 0.5 - Math.abs(i - U.i) * 0.015) continue;
    const t2 = at(i, j); if (t2 !== TI.park || Math.hypot(i - SU.i, j - SU.j) < 6) continue; // 들판 흙에만 (층계 대기소 바닥은 비운다)
    if (props.some((q) => Math.abs(q.i - i) <= 1 && Math.abs(q.j - j) <= 1) || buildings.some((q) => i >= q.i0 - 1 && i <= q.i0 + q.w && j >= q.j0 - 1 && j <= q.j0 + q.d)) continue;
    props.push({ i, j, kind: 'htree' });
  }
  // 60차 칠흑 구역 → 69차: 7층부터, 들판 군데군데 작은 얼룩이 아니라 한 층에 한 구역을 넓게 — 반딧불이 등롱이 있어야 발밑이 보인다.
  //   마을 · 층계 대기소 · 층주 · 계단 · 이름난 곳에서 가장 먼 쪽을 중심으로, 지도 너비의 약 4분의 1 반지름 (가장자리는 울퉁불퉁)
  let dark: Uint8Array | undefined;
  if (WELL) {
    // 206차 15층: 칠흑은 가운데 마른 구덩이와 그 밑바닥(층주의 자리)뿐 — 고리 땅에서 내려다보면 흙 둔덕 너머로 끝이 보이지 않는 검은 구멍. 밑바닥에 내려서면 내 둘레만 겨우 보인다 (world)
    dark = new Uint8Array(W * H);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (lairK(j * W + i) && !(cliff.has(j * W + i) && Math.hypot(i - B.i, j - B.j) > LAIR_R + 5) && (tiles[j * W + i] !== TI.lot && tiles[j * W + i] !== TI.park && tiles[j * W + i] !== TI.soi && tiles[j * W + i] !== TI.walk ? true : Math.hypot(i - B.i, j - B.j) <= LAIR_R + 3)) dark[j * W + i] = 1;
  } else if (floor >= 7) {
    dark = new Uint8Array(W * H);
    const keepOut = [SU, SD, U, D, B, ...(KN ? [KN] : []), ...(TP ? [TP] : []), ...(TPL ? [TPL] : []), ...(SC ? [SC] : []), ...(DB ? [DB] : [])];
    const far = (i: number, j: number) => Math.hypot(i - C.i, j - C.j) > VR + 10 && (villages ?? []).every((v) => Math.hypot(i - v.i, j - v.j) > v.r + 7) && (safes ?? []).every((q) => Math.hypot(i - q.i, j - q.j) > q.r + 5) && keepOut.every((q) => Math.hypot(i - q.i, j - q.j) > (q === TPL ? 14 : 8)); // 60차 3단계: 신전 · 심연 끝 · 용뼈는 어둠에 묻지 않는다
    // 중심: 지도 안쪽 격자점 가운데 '지켜야 할 곳들'에서 가장 먼 점 (같은 층이면 늘 같은 자리)
    const anchors = [{ i: C.i, j: C.j }, ...keepOut, ...(villages ?? [])];
    let ci = W / 2, cj = H / 2, best = -1;
    for (let gj = 0.2; gj <= 0.8; gj += 0.05) for (let gi = 0.2; gi <= 0.8; gi += 0.05) {
      const i = Math.round(W * gi), j = Math.round(Math.max(LJ + 6, H * gj));
      const d = Math.min(...anchors.map((a) => Math.hypot(i - a.i, j - a.j))) + r() * 3;
      if (d > best) { best = d; ci = i; cj = j; }
    }
    const rad = Math.round(W * (0.22 + r() * 0.05)), sd = Math.floor(r() * 1000), stretch = 0.75 + r() * 0.5;
    for (let j = Math.max(2, Math.floor(cj - rad * 1.4)); j <= Math.min(H - 3, cj + rad * 1.4); j++) for (let i = Math.max(2, Math.floor(ci - rad * 1.4)); i <= Math.min(W - 3, ci + rad * 1.4); i++) {
      if (!far(i, j)) continue;
      const d = Math.hypot((i - ci) * stretch, (j - cj) / stretch) / rad + (vnoise(i * 0.12, j * 0.12, sd) - 0.5) * 0.55 + (vnoise(i * 0.4, j * 0.4, sd + 7) - 0.5) * 0.18;
      if (d < 1) dark[j * W + i] = 1;
    }
  }
  // 92차 유황새 곁 광고판: 두 기둥 위 네모난 판 (2층 높이) — 판은 북동–남서(j)로 놓여 남동쪽에서 보인다. 맨 끝에 붙여 다른 건물 번호는 그대로
  // 93차: 자리를 층마다 다르게 — diag 가게 왼쪽 대각선 끝선 · in 마을 안 어딘가 · out 마을 밖 · far 먼 곳(아래층 대기소 쪽)에 하나 더.
  //   돌길 · 다리 위에는 세우지 않는다 (길을 좁히던 것) · 1층은 하나만 · 2층(작은 늪 마을)은 마을 밖
  if (shop) {
    const sp = shop;
    const AD_PLAN: Record<number, ('diag' | 'in' | 'out' | 'far')[]> = { 1: ['diag'], 2: ['out'], 3: ['diag', 'far'], 4: ['in'], 5: ['diag'], 6: ['out', 'far'], 7: ['in'], 8: ['diag', 'far'], 9: ['out'], 10: ['diag'], 11: ['far'], 12: ['diag', 'far'], 13: ['out'] };
    const hold: [number, number][] = [];
    const free = (i0: number, j0: number) => {
      for (let j = j0 - 1; j <= j0 + 3; j++) for (let i = i0 - 1; i <= i0 + 1; i++) { const t2 = at(i, j); if (t2 === TI.block || t2 === TI.water || t2 < 0) return false; }
      for (let j = j0; j < j0 + 3; j++) { const t2 = at(i0, j); if (t2 === TI.walk || t2 === TI.road || t2 === TI.cross) return false; } // 길을 좁히지 않게
      if (props.some((p) => p.i >= i0 - 1 && p.i <= i0 + 1 && p.j >= j0 - 1 && p.j <= j0 + 3)) return false;
      if (Math.abs(i0 - door.i) + Math.abs(j0 + 1 - door.j) < 3) return false; // 가게 문 앞은 비운다
      if (Math.hypot(i0 - SU.i, j0 + 1 - SU.j) < 5 || Math.hypot(i0 - SD.i, j0 + 1 - SD.j) < 5 || Math.hypot(i0 - U.i, j0 + 1 - U.j) < 6 || Math.hypot(i0 - D.i, j0 + 1 - D.j) < 5) return false;
      if (hold.some(([a2, b2]) => Math.hypot(a2 - i0, b2 - j0) < 8)) return false;
      return !buildings.some((b) => i0 - 1 < b.i0 + b.w && i0 + 2 > b.i0 && j0 - 1 < b.j0 + b.d && j0 + 4 > b.j0);
    };
    const pickBy = (box: [number, number, number, number], score: (i0: number, j0: number) => number): [number, number] | null => {
      let pick: [number, number] | null = null, best = Infinity;
      for (let j0 = box[2]; j0 <= box[3]; j0++) for (let i0 = box[0]; i0 <= box[1]; i0++) { if (!free(i0, j0)) continue; const sc = score(i0, j0); if (sc < best) { best = sc; pick = [i0, j0]; } }
      return pick;
    };
    const gD = gateFor(D), rr = rng(floor * 131 + 7);
    const tryOne = (how: 'diag' | 'in' | 'out' | 'far') => {
      const pick = how === 'diag'
        // 가게 서쪽 모서리 줄(i0)을 따라 남서쪽으로 — 화면에선 가게 왼쪽, 가게와 같은 대각선 끝선에 맞춘다
        ? pickBy([sp.i0 - 5, sp.i0 + 1, sp.j0 - 1, sp.j0 + sp.d + 10], (i0, j0) => Math.abs(i0 - (sp.i0 - 1)) * 3 + Math.abs(j0 - (sp.j0 + sp.d + 2)) + (j0 < sp.j0 + sp.d ? 6 : 0))
        : how === 'in'
          ? pickBy([C.i - VR + 2, C.i + VR - 3, C.j - VR + 2, C.j + VR - 4], (i0, j0) => -Math.hypot(i0 - sp.i0, j0 - sp.j0) + rr() * 4 + (inV(i0, j0, 2) && inV(i0, j0 + 2, 2) ? 0 : 99))
          : how === 'out'
            ? pickBy([C.i - VR - 10, C.i + VR + 10, C.j - VR - 10, C.j + VR + 10], (i0, j0) => { const dv = Math.hypot(i0 - C.i, j0 + 1 - C.j); return (dv < VR + 3 || dv > VR + 9 ? 99 : 0) + Math.hypot(i0 - gD.i, j0 - gD.j) * 0.4 + rr() * 2; })
            : pickBy([SD.i - 12, SD.i + 12, SD.j - 14, SD.j - 2], (i0, j0) => Math.hypot(i0 - (SD.i - 5), j0 - (SD.j - 8)) + rr() * 2);
      if (!pick) return false;
      const [i0, j0] = pick;
      hold.push(pick);
      buildings.push({ i0, j0, w: 1, d: 3, h: 100, cat: 'adstand', color: '#2a2422', mon: { face: 'R', a: j0 + 0.25, len: 2.5, z0: 38 } });
      for (let j = j0; j < j0 + 3; j++) set(i0, j, 'block');
      return true;
    };
    const plan = AD_PLAN[floor] ?? ['diag'];
    // 첫째 자리는 꼭 하나 (그 방법으로 자리가 없으면 다른 방법으로) · 둘째(먼 곳)는 자리가 있을 때만
    if (!tryOne(plan[0])) for (const alt of ['diag', 'out', 'in', 'far'] as const) if (alt !== plan[0] && tryOne(alt)) break;
    for (const how of plan.slice(1)) tryOne(how);
  }
  // 95차: 울타리를 이어 그린다 — 둥근 · 팔각 · 울퉁불퉁한 울타리는 대각선 계단이라 기둥만 점점이 남아 끊겨 보였다.
  //   대각선으로만 맞닿은 두 칸 사이를 바깥쪽 한 칸으로 메우고, 칸마다 이웃 울타리 쪽으로만 담을 뻗는다 (o: 0 = i 방향 곧은 담 · 1 = j 방향 · 16+방향표 = 꺾임 · 끝 · 갈림)
  {
    const fk = (i: number, j: number) => j * W + i;
    const F = new Set<number>(), SM = new Set<number>(); for (const q of props) if (q.kind === 'fence') { F.add(fk(q.i, q.j)); if ((q.o ?? 0) >= 65536) SM.add(fk(q.i, q.j)); }
    const free2 = (i: number, j: number) => { const t2 = at(i, j); return (t2 === TI.lot || t2 === TI.park) && !props.some((q) => q.i === i && q.j === j) && !buildings.some((q) => i >= q.i0 && i < q.i0 + q.w && j >= q.j0 && j < q.j0 + q.d); };
    const ins = (i: number, j: number) => (OP && Math.hypot(i - OP.i, j - OP.j) < OR + 3 ? inOP(i, j) : inV(i, j));
    for (const q of props.filter((x) => x.kind === 'fence' && (x.o ?? 0) < 65536)) for (const [a2, b2] of [[1, 1], [1, -1]]) {
      const ni = q.i + a2, nj = q.j + b2;
      if (!F.has(fk(ni, nj)) || F.has(fk(ni, q.j)) || F.has(fk(q.i, nj)) || SM.has(fk(ni, nj))) continue;
      const cands: [number, number][] = [[ni, q.j], [q.i, nj]];
      cands.sort((x, y) => Number(ins(x[0], x[1])) - Number(ins(y[0], y[1]))); // 바깥 칸 먼저
      const c = cands.find(([i, j]) => free2(i, j));
      if (!c) continue;
      props.push({ i: c[0], j: c[1], kind: 'fence', o: 0 }); F.add(fk(c[0], c[1]));
    }
    for (const q of props) if (q.kind === 'fence' && (q.o ?? 0) < 65536) {
      const m = (F.has(fk(q.i + 1, q.j)) ? 1 : 0) | (F.has(fk(q.i - 1, q.j)) ? 2 : 0) | (F.has(fk(q.i, q.j + 1)) ? 4 : 0) | (F.has(fk(q.i, q.j - 1)) ? 8 : 0);
      q.o = m === 3 ? 0 : m === 12 ? 1 : 16 + m;
    }
  }
  // ── 127차 이어짐 확인 2: 실제로 걸을 수 있는지로 다시 본다 ──
  //   앞의 확인은 칸(땅·물·벽)만 보아서, 들판에 흩은 바위 · 숯 나무 · 해골 더미가 고개 틈을 막은 것을 몰랐다
  //   → 1층 용암 강과 현무암 능선 사이에 해골·고깔 악마가 갇히고 영혼도 못 들어갔다.
  //   모든 것을 다 놓은 뒤 마을 문에서 걸어 퍼져 보고, 못 가는 땅은 가장 덜 부수는 길로 잇는다
  //   (흩은 바위·나무는 치우고 · 능선은 고개로 · 용암·물은 다리로). 건물 · 울타리 · 감옥문 · 맵 끝은 건드리지 않는다.
  //   그래도 못 잇는 작은 틈은 괴물이 나오지 않게 한다.
  {
    const WALKP = new Set(['tree', 'bones', 'crack', 'reeds', 'mattress', 'zoogate', 'padlight', 'litter']); // finalize가 밟고 지나가게 두는 것
    const SOFT = new Set(['rock', 'crag', 'htree', 'burntree', 'skulls', 'pillar', 'stake', 'wall', 'burncorpse']); // 치워도 되는 들판 장식
    const N = W * H, hard = new Uint8Array(N), soft = new Uint8Array(N), gate = new Uint8Array(N), inB = new Uint8Array(N);
    for (const b of buildings) for (let j = b.j0; j < b.j0 + b.d; j++) for (let i = b.i0; i < b.i0 + b.w; i++) if (i >= 0 && j >= 0 && i < W && j < H) inB[j * W + i] = 1;
    for (const p of props) { if (WALKP.has(p.kind)) continue; const k = p.j * W + p.i; if (k < 0 || k >= N) continue; if (p.kind === 'pgate') gate[k] = 1; else if (SOFT.has(p.kind)) soft[k] = 1; else hard[k] = 1; }
    const tileBlk = (k: number) => tiles[k] === TI.block || tiles[k] === TI.void || tiles[k] === TI.water || tiles[k] === TI.hill;
    // 감옥문은 열쇠로 건너는 길이라 이어진 것으로 본다
    const open = (k: number) => gate[k] === 1 || (!tileBlk(k) && !hard[k] && !soft[k] && !inB[k]);
    const D4: [number, number][] = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    const reach2 = new Uint8Array(N);
    const flood2 = () => {
      reach2.fill(0);
      const q: number[] = [door.j * W + door.i]; reach2[q[0]] = 1;
      while (q.length) { const k = q.pop()!, i = k % W, j = (k - i) / W; for (const [a2, b2] of D4) { const ii = i + a2, jj = j + b2; if (ii < 0 || jj < 0 || ii >= W || jj >= H) continue; const kk = jj * W + ii; if (!reach2[kk] && open(kk)) { reach2[kk] = 1; q.push(kk); } } }
    };
    // 한 칸 부수는 값: 흩은 장식 1 · 능선 2 · 물(다리) 2 · 그 밖은 못 부순다
    const INF = 1e9;
    const cost = (k: number) => {
      if (open(k)) return 0;
      const i = k % W, j = (k - i) / W;
      if (inB[k] || hard[k] || gate[k] || edgeD(i, j) < EDGE + 2 || !free(i, j) || lairK(k)) return INF;
      const t = tiles[k];
      if (t === TI.void || t === TI.hill) return INF;
      if (t === TI.water) return T === 'prison' ? 3 : 2; // 7층 검은 바다: 129차 — 다리 없던 감방 섬도 감옥문 다리로 잇는다 (아래에서 문을 단다)
      if (t === TI.block) return 2;
      return soft[k] ? 1 : INF;
    };
    const dist = new Float64Array(N), from = new Int32Array(N), giveUp = new Uint8Array(N);
    const removeAt = new Set<number>();
    for (let round = 0; round < 60; round++) {
      flood2();
      // 못 가는 땅 덩어리 중 가장 큰 것부터
      const seen = new Uint8Array(N);
      let comp: number[] | null = null;
      for (let k = 0; k < N; k++) {
        if (reach2[k] || seen[k] || giveUp[k] || !open(k) || gate[k] || lairK(k)) continue;
        const c: number[] = [k]; seen[k] = 1;
        for (let n = 0; n < c.length; n++) { const i = c[n] % W, j = (c[n] - i) / W; for (const [a2, b2] of D4) { const ii = i + a2, jj = j + b2; if (ii < 0 || jj < 0 || ii >= W || jj >= H) continue; const kk = jj * W + ii; if (!seen[kk] && !reach2[kk] && open(kk)) { seen[kk] = 1; c.push(kk); } } }
        if (c.length >= 6 && (!comp || c.length > comp.length)) comp = c;
      }
      if (!comp) break;
      // 덩어리 전체에서 시작하는 가장 싼 길 (0 · 1 · 2 값이라 칸 버킷으로)
      dist.fill(INF); from.fill(-1);
      const buckets: number[][] = [[]];
      for (const c of comp) { dist[c] = 0; buckets[0].push(c); }
      let goal = -1;
      for (let d = 0; d < buckets.length && goal < 0; d++) {
        const bk = buckets[d]; if (!bk) continue;
        for (let n = 0; n < bk.length && goal < 0; n++) {
          const k = bk[n]; if (dist[k] !== d) continue;
          if (reach2[k]) { goal = k; break; }
          const i = k % W, j = (k - i) / W;
          for (const [a2, b2] of D4) {
            const ii = i + a2, jj = j + b2; if (ii < 0 || jj < 0 || ii >= W || jj >= H) continue;
            const kk = jj * W + ii, c2 = cost(kk); if (c2 >= INF) continue;
            const nd = d + c2; if (nd >= dist[kk]) continue;
            dist[kk] = nd; from[kk] = k; (buckets[nd] ??= []).push(kk);
          }
        }
      }
      if (goal < 0) { for (const c of comp) giveUp[c] = 1; continue; }
      const pathK: number[] = []; // 이어진 땅(goal) → 섬 쪽으로
      for (let k = goal; k >= 0; k = from[k]) { pathK.push(k); if (dist[k] <= 0) break; }
      const wet = pathK.map((k) => tiles[k] === TI.water && !open(k));
      for (let k = goal; k >= 0 && dist[k] > 0; k = from[k]) {
        if (open(k)) continue;
        const t = tiles[k];
        if (t === TI.water) tiles[k] = TI.cross; else if (t === TI.block) { tiles[k] = TI.lot; ridge.delete(k); }
        if (soft[k]) { soft[k] = 0; removeAt.add(k); }
      }
      // 129차 7층: 바다를 건넌 새 다리마다 한가운데에 감옥문 (열쇠로 건넌다 — 다른 다리와 같게. 열린 길이 새로 생기지 않는다)
      if (T === 'prison') for (let n = 0; n < pathK.length; n++) {
        if (!wet[n] || (n > 0 && wet[n - 1])) continue;
        let e = n; while (e + 1 < pathK.length && wet[e + 1]) e++;
        const m = Math.floor((n + e) / 2), gk = pathK[m], pk = pathK[m - 1], nk = pathK[m + 1];
        if (pk === undefined || nk === undefined) continue;
        const gi = gk % W, gj = (gk - gi) / W, pi = pk % W, pj = (pk - pi) / W, ni = nk % W, nj = (nk - ni) / W;
        const o: 0 | 1 = pi !== gi ? 1 : 0;
        props.push({ i: gi, j: gj, kind: 'pgate', o });
        pgates.push({ i: gi, j: gj, o, a: [pi, pj], b: [ni, nj] });
        gate[gk] = 1;
        n = e;
      }
    }
    if (removeAt.size) for (let n = props.length - 1; n >= 0; n--) { const p = props[n]; if (SOFT.has(p.kind) && removeAt.has(p.j * W + p.i)) props.splice(n, 1); }
    // 끝내 못 잇는 틈(아주 작은 바위 틈 · 맵 끝)에는 괴물을 세우지 않는다
    flood2();
    //   (뒤에 놓인 바위·나무에 깔린 자리는 가장 가까운 빈 들판으로 옮긴다)
    const okSp = (i: number, j: number) => i >= 0 && j >= 0 && i < W && j < H && reach2[j * W + i] === 1 && !gate[j * W + i] && (tiles[j * W + i] === TI.lot || tiles[j * W + i] === TI.park || tiles[j * W + i] === TI.walk || tiles[j * W + i] === TI.soi);
    for (let n = spawns.length - 1; n >= 0; n--) {
      const [i, j] = spawns[n];
      if (okSp(i, j)) continue;
      let to: [number, number] | null = null;
      for (let rr = 1; rr <= 3 && !to; rr++) for (let b2 = -rr; b2 <= rr && !to; b2++) for (let a2 = -rr; a2 <= rr && !to; a2++) if (Math.max(Math.abs(a2), Math.abs(b2)) === rr && okSp(i + a2, j + b2) && region[(j + b2) * W + i + a2] === region[j * W + i]) to = [i + a2, j + b2];
      if (to) spawns[n] = to; else spawns.splice(n, 1);
    }
  }
  // 148차 부활 캡슐 — 죽은 자리에서 속죄의 회당보다 가까우면 여기서 깨어난다 (상점은 없다 · 대신 다시 걷는 수고가 줄어든다)
  //   7층 층계 대기소: 속죄의 회당과 같은 큰 캡슐 하나 · 사제 한 명 · 아주 좁은 샤워 자리 (대기소의 북쪽 — 화면 위쪽, 나무다리 · 문에서 비켜)
  //   작은 마을(둘째 마을)이 있는 층: 작은 캡슐 하나 · 사제 한 명
  const capsules: { i: number; j: number; big: boolean }[] = [];
  {
    const ground = (i: number, j: number) => i > 1 && j > 1 && i < W - 2 && j < H - 2 && (tiles[j * W + i] === TI.walk || tiles[j * W + i] === TI.soi || tiles[j * W + i] === TI.lot || tiles[j * W + i] === TI.park) && !buildings.some((b) => i >= b.i0 - 1 && i < b.i0 + b.w + 1 && j >= b.j0 - 1 && j < b.j0 + b.d + 1) && !vendors.some((v) => Math.abs(v.i - i) + Math.abs(v.j - j) < 2);
    const place = (cx: number, cy: number, R2: number, sz: 1 | 2, score: (i: number, j: number) => number) => {
      let best: [number, number] | null = null, bs = Infinity;
      for (let dj = -R2; dj <= R2; dj++) for (let di = -R2; di <= R2; di++) {
        const i = cx + di, j = cy + dj;
        let ok = true;
        for (let b2 = -1; b2 <= sz && ok; b2++) for (let a2 = -1; a2 <= sz && ok; a2++) if (!ground(i + a2, j + b2)) ok = false; // 캡슐 둘레 한 칸까지 빈 땅
        if (!ok || !ground(i, j + sz + 1) || !ground(i - 1, j + sz + 1)) continue; // 앞 샤워 자리 · 사제 자리
        const sc = score(i, j); if (sc < bs) { bs = sc; best = [i, j]; }
      }
      if (!best) return;
      const [ci, cj] = best;
      for (let b2 = 0; b2 < sz; b2++) for (let a2 = 0; a2 < sz; a2++) tiles[(cj + b2) * W + ci + a2] = TI.block;
      buildings.push({ i0: ci, j0: cj, w: sz, d: sz, h: sz === 2 ? 86 : 60, cat: 'generic', color: '#2a2e30', hk: 'capsule' });
      for (let n = props.length - 1; n >= 0; n--) { const q = props[n]; if (q.i >= ci - 1 && q.i <= ci + sz && q.j >= cj - 1 && q.j <= cj + sz + 1) props.splice(n, 1); }
      capsules.push({ i: ci + (sz === 2 ? 1 : 0), j: cj + sz, big: sz === 2 });
      vendors.push({ i: ci - 1, j: cj + sz, kind: 'capriest' });
    };
    if (floor === 7) place(SU.i, SU.j, 5, 2, (i, j) => (i + j) - (SU.i + SU.j) + Math.abs(i - j - (SU.i - SU.j)) * 0.35); // 화면 위쪽(i + j가 작을수록)
    if (OP) place(OP.i, OP.j, OR + 1, 1, (i, j) => Math.hypot(i - OP.i - 2, j - OP.j + 2));
    // 160차 마을이 없는 층(10~13층): 속죄의 회당 하나뿐이라 들판 끝에서 쓰러지면 한참을 다시 걸었다 —
    //   위층 대기소에서 걸어 닿는 들판 가운데 대기소 · 회당 · 층계 문에서 가장 먼 곳 두 군데(서로도 멀리)에 작은 캡슐과 사제 한 명씩.
    //   층주의 자리(14칸 안) · 위험한 땅(2칸 안)은 피하고, 이미 부활지에서 18칸 안이면 더 놓지 않는다
    if (NOV) {
      const atn = buildings.find((b) => b.cat === 'atone');
      const anchors: [number, number][] = [[SU.i, SU.j], [SD.i, SD.j], [U.i, U.j], [D.i, D.j], ...(atn ? [[atn.i0 + 1, atn.j0 + 1] as [number, number]] : [])];
      const okT = (i: number, j: number) => i > 1 && j > 1 && i < W - 2 && j < H - 2 && [TI.walk, TI.soi, TI.lot, TI.park, TI.cross].includes(tiles[j * W + i]);
      const reachN = new Uint8Array(W * H), q: number[] = [];
      if (okT(SU.i, SU.j)) { reachN[SU.j * W + SU.i] = 1; q.push(SU.j * W + SU.i); }
      for (let h = 0; h < q.length; h++) { const k = q[h], i = k % W, j = (k - i) / W; for (const [a2, b2] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const ii = i + a2, jj = j + b2; if (okT(ii, jj) && !reachN[jj * W + ii]) { reachN[jj * W + ii] = 1; q.push(jj * W + ii); } } }
      const hazNear = (i: number, j: number) => { for (let b2 = -2; b2 <= 2; b2++) for (let a2 = -2; a2 <= 2; a2++) { const ii = i + a2, jj = j + b2; if (ii >= 0 && jj >= 0 && ii < W && jj < H && hazard[jj * W + ii]) return true; } return false; };
      for (let n = 0; n < 2; n++) {
        let best: [number, number] | null = null, bd = -1;
        for (let j = 4; j < H - 4; j += 2) for (let i = 4; i < W - 4; i += 2) {
          if (!reachN[j * W + i] || hazNear(i, j) || Math.hypot(i - B.i, j - B.j) < 14) continue;
          const dm = Math.min(...anchors.map(([a2, b2]) => Math.hypot(i - a2, j - b2)));
          if (dm > bd) { bd = dm; best = [i, j]; }
        }
        if (!best || bd < 18) break;
        const [bi, bj] = best;
        place(bi, bj, 3, 1, (i, j) => Math.hypot(i - bi, j - bj) + (reachN[(j + 2) * W + i] ? 0 : 50));
        anchors.push(best);
      }
    }
  }
  // 342차 4층 용암층 채굴장: 쇳물 바다 쪽으로 넓게 파고든 노천 갱 — 북쪽 · 서쪽은 층층이 깎인 벽, 안쪽에 착암기 · 파쇄기 · 선별기, 앞마당이 '수리 상업지구'
  let mine: NonNullable<NonNullable<Zone['hell']>['mine']> | undefined;
  const mineOpen: number[] = [];
  if (MINE) {
    const X0 = MC.i - 24, Y0 = MC.j - 21, m = new Uint8Array(W * H); // 갱의 안쪽 모서리 (북서)
    const inY = (i: number, j: number) => i >= X0 - 4 + (j >= Y0 + 24 ? 2 + Math.round(Math.sin(j * 0.9) * 1.3) : 0) && j >= Y0 - 4 && (j < MC.j - 10 ? i <= MC.i + 1 + Math.round(Math.sin(j * 0.7) * 0.8) : i <= MC.i + 7 + Math.round(Math.sin(j * 0.5) * 1.2)) && j <= MC.j + 7 + Math.round(Math.sin(i * 0.45) * 1.6 + (i < X0 + 8 ? 1 : 0));
    // 348차: 낱낱이 흩어져 있던 기계를 한 줄로 이었다 — 용암 응고지(단) 위의 천공기 둘 → 벨트 → 파쇄기 → 벨트 → 선별기 → 광차 → 야적장
    // [i0, j0, 종류(0 용암 누적층 · 1 원석 노출지 · 2 천공기 · 3 파쇄기 · 4 선별기 · 5 용암 응고지 · 6 · 7 벨트 · 8 야적장 · 9 원석 덩이) + 10이면 좌우를 뒤집고 + 20이면 단의 높이만큼 올린다, 너비, 깊이]
    const PART_H = [120, 118, 176, 118, 112, 40, 90, 60, 60, 40];
    const parts: [number, number, number, number?, number?][] = [[X0 - 4, Y0 - 4, 20]];
    [0, 1, 0, 0, 1, 0].forEach((k, n) => { parts.push([X0 + n * 4, Y0 - 4, k + (n < 3 ? 20 : 0)]); parts.push([X0 - 4, Y0 + n * 4, 10 + (n % 3 === 1 ? 1 : 0) + (n < 2 ? 20 : 0)]); });
    parts.push([X0, Y0, 5, 12, 8], [X0 + 1, Y0 + 1, 22], [X0 + 6, Y0 + 1, 22], [X0 + 12, Y0 + 2, 6, 2, 1], [X0 + 14, Y0, 3], [X0 + 14, Y0 + 4, 7, 8, 1], [X0 + 21, Y0 + 1, 4, 3, 4], [X0 + 26, Y0 + 11, 8, 3, 3], [X0, Y0 + 8, 19, 2, 2]);
    for (let j = Y0 - 4; j <= MC.j + 11; j++) for (let i = X0 - 4; i <= MC.i + 9; i++) {
      if (i < 1 || j < 1 || i >= W - 1 || j >= H - 1 || !inY(i, j)) continue;
      const k = j * W + i;
      if (buildings.some((b) => i >= b.i0 && i < b.i0 + b.w && j >= b.j0 && j < b.j0 + b.d)) { m[k] = 1; continue; }
      if (tiles[k] !== TI.walk) tiles[k] = TI.soi;
      m[k] = 1; hazard[k] = 0; ridge.delete(k); region[k] = 3;
    }
    for (let k = props.length - 1; k >= 0; k--) { const q = props[k]; if (m[Math.floor(q.j) * W + Math.floor(q.i)] && q.kind !== 'anvil') props.splice(k, 1); else if (Math.hypot(q.i - MC.i - 5, q.j - MC.j + 3) < 3) props.splice(k, 1); }
    for (let k = spawns.length - 1; k >= 0; k--) if (Math.hypot(spawns[k][0] - (MC.i - 8), spawns[k][1] - (MC.j - 6)) < 22) spawns.splice(k, 1);
    for (const [a, b, n, w = 4, d = 4] of parts) {
      buildings.push({ i0: a, j0: b, w, d, h: PART_H[n % 10], cat: 'generic', color: '#2c2a30', hk: 'minepart', n });
      // 벽 그림의 앞쪽 반은 바닥이다 — 막지 않는다 (단에 붙은 벽은 단이 막는다)
      if (n < 20 && n % 10 < 2) for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) if (x + y >= 5) mineOpen.push((b + y) * W + a + x);
    }
    // 수리 상업지구: 칼드렉은 갱 안 선별기 앞 · 옛 대장간 자리에 대장장이 악마 · 마을에 있던 사수와 새 재단사도 이 앞마당으로
    vendors.push({ i: X0 + 17, j: Y0 + 9, kind: 'ferum' });
    const ar = vendors.find((v) => v.kind === 'arms');
    buildings.push({ i0: MC.i + 4, j0: MC.j - 2, w: 2, d: 1, h: 26, cat: 'generic', color: '#3a2a2a', hk: 'stall', vend: 'arms' });
    if (ar) { for (const b of buildings) if (b.vend === 'arms' && Math.hypot(b.i0 - ar.i, b.j0 - ar.j) < 4) b.vend = undefined; ar.i = MC.i + 5; ar.j = MC.j - 3; } else vendors.push({ i: MC.i + 5, j: MC.j - 3, kind: 'arms' });
    vendors.push({ i: MC.i - 5, j: MC.j + 2, kind: 'tailor' }); props.push({ i: MC.i - 6, j: MC.j + 1, kind: 'tailorpost' });
    for (const [a, b, k] of [[3, 4, 'bonfire'], [-9, 4, 'bonfire'], [7, -6, 'rock'], [-20, 6, 'rock']] as [number, number, Prop['kind']][]) props.push({ i: MC.i + a, j: MC.j + b, kind: k });
    const sf = safes.find((s) => s.kind === 'mine')!; sf.i = MC.i - 8; sf.j = MC.j - 6; sf.r = 19;
    mine = {
      m, bench: [X0, Y0, 12, 8], rail: [X0 + 24, Y0, Y0 + 14],
      guards: [[X0 + 13, Y0 + 11, 'se'], [X0 + 21, Y0 + 11, 'sw'], [MC.i + 6, MC.j + 1, 'se'], [MC.i - 2, MC.j + 6, 'sw']],
      clerks: [[X0 + 14, Y0 + 8, 'se'], [X0 + 20, Y0 + 7, 'sw'], [X0 + 25, Y0 + 10, 'sw']],
      hands: [[X0 + 3, Y0 + 11], [X0 + 9, Y0 + 11], [X0 + 5, Y0 + 15], [X0 + 12, Y0 + 15]],
      top: [[X0 + 2.7, Y0 + 7, 'nw'], [X0 + 10.8, Y0 + 4.3, 'ne']], carry: [[X0 + 25, Y0 + 12], [X0 + 19, Y0 + 9]],
    };
  }
  const z = finalize({
    id: `hell-${floor}`, W, H, tiles, buildings, props, lanes: [], door, spawn: door, ...(T === 'bakery' || WELL ? { shop: false } : {}), // 206차 15층도 유황새가 없다 // 150차: 14층엔 유황새가 없다 — 마을 문(빵집 문)이 유황새 가게로 열리던 것
    hell: { floor, ...(capsules.length ? { capsules } : {}), rest: NOV ? { i: SU.i, j: SU.j, r: 4 } : { i: C.i, j: C.j, r: VR }, up: U, down: D, boss: B, talus: TL ?? undefined, spawns, exit, ...(staff ? { staff } : {}), ...(staffOut ? { staffOut } : {}), shape, souls, vendors, posts, region, villages, safes, hazard, ...(mine ? { mine } : {}), ...(pgates.length ? { gates: pgates } : {}), ...(giant ? { giant } : {}), ...(dark ? { dark } : {}), vista: { up: vistaUp, down: vistaDown }, ...(wellInfo ? { well: wellInfo } : {}) },
  });
  for (const k of mineOpen) { z.blocked[k] = 0; } // 342차
  if (mine) { // 348차: 기계 사이에 갇힌 빈칸은 막는다 (벨트가 앞을 가로막아, 거기 들어서면 나올 길이 없다)
    const [bi, bj, bw] = mine.bench, seen = new Uint8Array(W * H), q = [(bj + 10) * W + bi + 17]; seen[q[0]] = 1;
    for (let n = 0; n < q.length; n++) { const k = q[n], i = k % W; for (const o of [k - 1, k + 1, k - W, k + W]) { const a = o % W; if (Math.abs(a - i) > 1 || seen[o] || z.blocked[o] || !mine.m[o]) continue; seen[o] = 1; q.push(o); } }
    for (let j = bj - 4; j < bj + 6; j++) for (let i = bi; i < bi + bw + 14; i++) { const k = j * W + i; if (mine.m[k] && !seen[k]) z.blocked[k] = 1; }
  }
  // 50차 물에 들어가기: 뭍에서 몇 칸째인지 (물가 1칸은 다치며 건너고, 그 너머는 죽음 — 지옥인들이 가까운 마을로 가려고 일부러 뛰어든다)
  z.hell!.deep = deepOf(z, T === 'prison');
  if (T === 'bakery') { const fz = flipNS(z); cache.set(floor, fz); return fz; } // 148차 14층: 남북을 뒤집는다 — 사다리(13층)는 남쪽, 우물(15층)은 북쪽 (모든 층이 같은 구조면 지루하다)
  cache.set(CK, z);
  return z;
}

/**
 * 206차 15층 갈라진 우물터: 마을은 게임 하루(현실 2시간)마다 네 우물 가운데 한 곳으로 옮겨 간다 — 모두에게 같은 자리 (게임 · 서버가 같은 셈).
 * 게임 하루 = 현실 2시간. 311차: 자정이 아니라 윤회력 정오에 옮긴다 (UTC 13:00 기준) — 방콕 · 서울 시계로 짝수 시 정각(2 · 4 · 6 …시). 예전엔 홀수 시라 '4시 정각'에 기다리면 볼 수 없었다. 64일 묶음마다 처음 자리를 뽑고, 그 뒤로는 날마다 '다른' 세 곳 가운데 하나로 (어제와 같은 곳에 서지 않는다)
 */
export const WELL_N = 4;
/** 네 우물 터 (지도 넓이에 대한 비율): 북서 · 북동 · 남동 · 남서 — 조금씩 어긋나게 */
export const WELL_AT: [number, number][] = [[0.245, 0.3], [0.76, 0.275], [0.75, 0.715], [0.255, 0.735]];
/** 시험용: 0~3 으로 강제 (null = 시계대로) */
export let wellForce: number | null = null;
export const setWellForce = (v: number | null) => { wellForce = v; };
const WELL_T0 = 13 * 3600e3; // 311차 (예전 14시)
export function wellDay(ms = Date.now()) { return Math.floor(((ms - WELL_T0) * 12) / 864e5); }
export function wellSite(ms = Date.now()): number {
  if (wellForce !== null) return ((wellForce % WELL_N) + WELL_N) % WELL_N;
  const d = wellDay(ms), a = Math.floor(d / 64) * 64;
  let s = Math.floor(hash2(a, 151) * WELL_N) % WELL_N;
  for (let k = a + 1; k <= d; k++) s = (s + 1 + Math.floor(hash2(k, 157) * (WELL_N - 1))) % WELL_N;
  return s;
}
/** 다음 마을 옮김까지 현실 밀리초 */
export function wellMoveIn(ms = Date.now()) { const g = (ms - WELL_T0) * 12, inDay = g - Math.floor(g / 864e5) * 864e5; return (864e5 - inDay) / 12; }

/** 50차 물(용암 · 늪 · 재 구덩이)의 깊이: 뭍(막히지 않은 칸)에서 몇 칸째인지 — 1 물가 · 2부터 죽음 (150차: 14층 둑길을 놓은 뒤 다시 셈하려고 함수로) */
function deepOf(z: Zone, prison: boolean): Uint8Array {
  const { W, H, tiles } = z;
  const deep = new Uint8Array(W * H);
  const q: number[] = [];
  const isW = (i: number, j: number) => i >= 0 && j >= 0 && i < W && j < H && tiles[j * W + i] === TI.water;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    if (!isW(i, j)) continue;
    if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a2, b2]) => { const ii = i + a2, jj = j + b2; return ii >= 0 && jj >= 0 && ii < W && jj < H && !z.blocked[jj * W + ii]; })) { deep[j * W + i] = 1; q.push(j * W + i); }
  }
  for (let h2 = 0; h2 < q.length; h2++) {
    const k = q[h2], i = k % W, j = (k - i) / W, dv = deep[k];
    for (const [a2, b2] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const ii = i + a2, jj = j + b2; if (isW(ii, jj) && !deep[jj * W + ii]) { deep[jj * W + ii] = Math.min(250, dv + 1); q.push(jj * W + ii); } }
  }
  if (prison) for (let k = 0; k < W * H; k++) if (deep[k] === 1) deep[k] = 2; // 59차 7층: 검은 바다는 물가부터 깊다 (헤엄쳐 감옥문을 건너뛸 수 없다)
  return deep;
}

/**
 * 148차 14층: 만든 층을 남북으로 뒤집는다 (j → H-1-j). 땅 · 건물 · 소품 · 괴물 자리 · 마을 · 대기소 · 층주 · 위아래 출구를 모두 함께.
 * 건물 그림은 그대로(보이는 앞면은 늘 남쪽) — 자리만 옮긴다. 지도 끝 풍경(산 계단 · 내려가는 계단)은 그리지 않는다.
 * 150차: 남쪽 끝에 남아 있던 막힌 땅(예전 산 계단 자리 — 사다리가 그 모서리에 어정쩡하게 붙어 있던 것)을 걷어 재 구덩이 바다로.
 *   층계 대기소 들머리에서 남서쪽(화면 왼쪽 아래)으로 좁은 둑길이 바다 한가운데까지 뻗고, 끝의 작은 디딤터에 사다리 하나가
 *   굴뚝 없이 하늘 끝까지 서 있다 (끝이 보이지 않는다). 북쪽 우물 뒤의 막힌 땅도 바다로 · 바다 곳곳엔 가라앉은 빵 공방의 잔해.
 */
function flipNS(z: Zone): Zone {
  const { W, H } = z, h = z.hell!;
  const fj = (j: number) => H - 1 - j;
  const flipArr = <T extends Uint8Array | undefined>(a: T): T => { if (!a) return a; const o = new Uint8Array(a.length); for (let j = 0; j < H; j++) o.set(a.subarray(j * W, j * W + W), fj(j) * W); return o as T; };
  const pt = <P extends { i: number; j: number }>(p: P): P => ({ ...p, j: fj(p.j) });
  const pr = ([i, j]: [number, number]): [number, number] => [i, fj(j)];
  const buildings = z.buildings.map((b) => ({ ...b, j0: H - b.j0 - b.d })).filter((b) => b.cat !== 'upgate'); // 사다리는 아래에서 새 자리에
  let props = z.props.map((q) => ({ ...q, j: fj(q.j) }));
  // 281차: 두 칸 매트리스(j 쪽으로 긴 것)는 뒤집으면 꼬리가 머리 위로 간다 — 머리와 꼬리의 자리를 맞바꿔 늘 머리 → +j 꼬리로
  for (const hd of props) if (hd.kind === 'mattress' && hd.o === 0) { const tl = props.find((q) => q.kind === 'mattress' && q.o === 9 && q.i === hd.i && q.j === hd.j - 1); if (tl) { tl.j = hd.j; hd.j -= 1; } }
  const tiles = flipArr(z.tiles);
  const region = flipArr(h.region), hazard = flipArr(h.hazard), dark = flipArr(h.dark);
  const up0 = pt(h.up), down = pt(h.down); // up0: 예전 문턱 (층계 대기소 바로 앞) — 이제 둑길 들머리 앞
  // 북쪽 끝(예전 내려가는 계단 자리): 봉인된 우물 — 2×2 돌우물 (도르래 틀 · 검은 물)
  const wi = Math.max(2, Math.min(W - 4, down.i)), wj = Math.max(2, down.j + 1);
  for (let j = wj; j < wj + 2; j++) for (let i = wi; i < wi + 2; i++) tiles[j * W + i] = TI.block;
  buildings.push({ i0: wi, j0: wj, w: 2, d: 2, h: 70, cat: 'generic', color: '#2a2220', hk: 'well14' });
  // ① 남 · 북 끝의 막힌 땅 → 재 구덩이 바다 (그 위의 바위벽 소품도 함께 걷는다)
  const inB = new Uint8Array(W * H);
  for (const b of buildings) for (let j = b.j0; j < b.j0 + b.d; j++) for (let i = b.i0; i < b.i0 + b.w; i++) if (i >= 0 && j >= 0 && i < W && j < H) inB[j * W + i] = 1;
  const gone = new Uint8Array(W * H);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const k = j * W + i; if (tiles[k] === TI.block && !inB[k] && (j > up0.j || j < wj)) { tiles[k] = TI.water; gone[k] = 1; } }
  // 213차: 우물 뒤로 지도 끝까지 이어지던 옛 내려가는 길(세 칸 너비)은 우물 뒤 세 줄만 남기고 끊는다 — 길은 보이는데 더 갈 수 없던 것 (지도 밖 거울에도 길이 이어져 보였다)
  for (let j = 0; j < wj - 3; j++) for (let i = wi - 4; i <= wi + 5; i++) { if (i < 0 || i >= W) continue; const k = j * W + i; if (tiles[k] !== TI.water && !inB[k]) { tiles[k] = TI.water; gone[k] = 1; } }
  // ② 둑길 (두 칸 너비 · 들머리 jA부터 세 줄 · 한 칸 동쪽으로 꺾여 세 줄) → 끝의 디딤터 (여섯 칸 · 네 귀를 깎았다) → 디딤터 남쪽 끝 줄에 사다리 (두 칸).
  //   대기소 한가운데에서 보면 사다리 밑동이 화면 왼쪽 아래 끝(남서)에 걸리고, 줄기는 화면 위 끝까지 솟는다 (게임 기본 배율 1.2 · 1209×860 화면 기준)
  const ci = up0.i, jA = up0.j + 1, jJ = jA + 3, jL = Math.min(H - 10, jA + 6), jT = jL + 3, cL = ci + 1;
  const onWay = (i: number, j: number) => (j >= jA && j < jJ && i >= ci && i <= ci + 1) || (j >= jJ && j < jL && i >= ci + 1 && i <= ci + 2) || (j >= jL && j <= jT && i >= cL - 2 && i <= cL + 3 && !((j === jL || j === jT) && (i === cL - 2 || i === cL + 3)));
  const rg = region ? region[up0.j * W + up0.i] : 0;
  for (let j = jA; j <= jT; j++) for (let i = cL - 2; i <= cL + 3; i++) if (onWay(i, j)) { const k = j * W + i; tiles[k] = TI.walk; gone[k] = 1; if (region) region[k] = rg; if (hazard) hazard[k] = 0; if (dark) dark[k] = 0; }
  buildings.push({ i0: cL, j0: jT, w: 2, d: 1, h: 150, cat: 'upgate', color: '#1a1414' });
  const up = { i: cL, j: jT - 1 }; // 사다리 앞 문턱
  props = props.filter((q) => !gone[q.j * W + q.i]);
  // ③ 바다의 잔해: 뭍에서 3~13칸 떨어진 재 구덩이에 — 반쯤 가라앉은 화덕 · 탄 빵껍질 바위 · 뒤집힌 배급 수레 · 반쯤 잠긴 밀대 · 불붙은 구호 포대.
  //   둑길 · 사다리 둘레(시야)와 우물 곁 · 지도 끝 세 칸은 비운다. 서로 다섯 칸 넘게 떨어지게 (같은 층이면 늘 같은 자리)
  {
    const dist = new Uint8Array(W * H), q: number[] = [];
    const isLand = (k: number) => tiles[k] !== TI.water; // 해안 절벽(막힌 칸)도 뭍으로 — 절벽 너머 바다까지 잰다
    for (let k = 0; k < W * H; k++) if (isLand(k)) { dist[k] = 1; q.push(k); }
    for (let n = 0; n < q.length; n++) {
      const k = q[n], i = k % W, j = (k - i) / W;
      for (const [a2, b2] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const ii = i + a2, jj = j + b2; if (ii < 0 || jj < 0 || ii >= W || jj >= H) continue; const kk = jj * W + ii; if (!dist[kk] && tiles[kk] === TI.water) { dist[kk] = Math.min(250, dist[k] + 1); q.push(kk); } }
    }
    const placed: [number, number][] = [];
    const KINDS = ['sunkoven', 'sunkoven', 'crustrock', 'crustrock', 'cartwreck', 'rollpin', 'sackheap'] as const;
    for (let j = 3; j < H - 3; j++) for (let i = 3; i < W - 3; i++) {
      const k = j * W + i, d = dist[k];
      if (tiles[k] !== TI.water || inB[k] || d < 4 || d > 14 || dark?.[k]) continue; // 칠흑 속엔 두지 않는다 (불빛만 둥둥 떠 보였다)
      if (hash2(i * 7 + 3, j * 11 + 5) > 0.2 || vnoise(i * 0.07, j * 0.07, 1414) < 0.42) continue; // 군데군데 몰려 있고 군데군데 비어 있게 (고른 점무늬가 되지 않게)
      if (i >= ci - 6 && i <= ci + 7 && j >= up0.j - 1) continue; // 둑길 · 사다리 둘레
      if (Math.abs(i - wi) < 6 && Math.abs(j - wj) < 6) continue; // 우물 곁
      if (placed.some(([a, b]) => Math.max(Math.abs(a - i), Math.abs(b - j)) < 5)) continue;
      placed.push([i, j]);
      props.push({ i, j, kind: KINDS[Math.floor(hash2(i * 13 + 1, j * 17 + 2) * KINDS.length)], o: Math.floor(hash2(i * 5 + 9, j * 3 + 4) * 4) });
    }
  }
  // 308차: 굴뚝끝 빵집과 남쪽 울타리 사이 한 칸짜리 길을 문 곁의 등롱이 막아, 남문에서 오른쪽으로 갈 수 없었다 — 등롱을 문 밖 기둥 곁으로
  { const v = pt(h.rest), k = props.findIndex((p) => p.kind === 'lantern' && Math.abs(p.i - v.i) === 2 && p.j === v.j + v.r - 1 && buildings.some((b) => p.i >= b.i0 && p.i < b.i0 + b.w && b.j0 + b.d === p.j)); if (k >= 0) props[k] = { ...props[k], i: v.i + (props[k].i < v.i ? -3 : 3), j: v.j + v.r + 1 }; }
  const out = finalize({
    ...z, tiles, buildings, props, door: pt(z.door), spawn: pt(z.spawn), thin: flipArr(z.thin),
    hell: {
      ...h, rest: pt(h.rest), up, down: { i: wi + 1, j: wj + 2 }, boss: pt(h.boss), pashar: h.pashar ? pt(h.pashar) : undefined, talus: h.talus ? pt(h.talus) : undefined,
      spawns: h.spawns.map(pr), staff: { i: wi + 1, j: wj + 2, door: { i: wi, j: wj + 2 } } /* 222차: 우물 경비병 — 우물 바로 앞 (치우거나 · 15층 층주가 쓰러져 우물이 열린 동안에만 뛰어내린다) */, vista: undefined,
      souls: h.souls.map(pt), vendors: h.vendors.map(pt), posts: h.posts.map(pr), villages: h.villages?.map(pt), safes: h.safes?.map(pt),
      region, hazard, deep: undefined, dark,
      gates: h.gates?.map((g) => ({ ...g, j: fj(g.j), a: pr(g.a), b: pr(g.b) })), giant: h.giant ? pt(h.giant) : undefined,
      capsules: h.capsules?.map((c) => ({ ...c, j: fj(c.j) })), // (캡슐 앞 샤워 자리는 남북이 뒤집히면 캡슐 뒤가 된다 — 아래에서 다시)
      lad: { mouth: { i: ci, j: jA }, i0: cL - 2, i1: cL + 3, j0: jA, j1: jT },
    },
  } as Omit<Zone, 'blocked'>);
  out.hell!.deep = deepOf(out, false); // 150차: 둑길 · 걷어 낸 땅이 바뀌었으니 다시 셈한다
  // 캡슐은 그림의 앞(남쪽)이 그대로이니 샤워 자리 · 사제도 뒤집힌 건물의 남쪽 앞으로 (원래 북쪽 한 줄도 빈 땅으로 골라 두었다)
  for (const c of out.hell!.capsules ?? []) {
    const b = out.buildings.find((q) => q.hk === 'capsule' && c.i >= q.i0 && c.i < q.i0 + q.w + 1 && Math.abs(c.j - (q.j0 - 1)) <= 1);
    if (!b) continue;
    const pv = out.hell!.vendors.find((v) => v.kind === 'capriest' && Math.abs(v.i - (b.i0 - 1)) <= 0 && Math.abs(v.j - c.j) <= 1);
    c.j = b.j0 + b.d;
    if (pv) pv.j = b.j0 + b.d;
  }
  return out;
}

/**
 * 145차 13층 찬송의 대회당 안쪽 — 인시토르가 기다리는 인스턴트 (혼자 · 또는 파티원끼리만).
 * 심연 위에 떠 있는 무너진 대회당의 신랑(身廊): 남쪽 끝 큰 문으로 들어와 신도석 사이 통로를 지나면, 북쪽 끝 확성기 오르간 앞 제단에서 인시토르가 솟는다.
 * 벽은 군데군데 무너져 심연이 보이고, 기둥 몇은 부러졌다. 바깥은 걸을 수 없는 심연 (물 칸 — 13층 그림).
 * 지도는 늘 같다 — 서버(HellSim nave)도 이 지도로 길을 찾는다.
 */
export const NAVE_ID = 'hell-13nave';
let naveCache: Zone | null = null;
export function hymnNave(): Zone {
  if (naveCache) return naveCache;
  // 신랑은 가운데에 — 둘레를 심연으로 넉넉히 (지도 끝이 화면에 보이지 않게)
  const OX = 30, OY = 30, W = 34 + OX * 2, H = 58 + OY * 2;
  const tiles = new Uint8Array(W * H).fill(TI.water);
  const set = (i: number, j: number, t: TileType) => { i += OX; j += OY; if (i >= 0 && j >= 0 && i < W && j < H) tiles[j * W + i] = TI[t]; };
  const buildings: Building[] = [], props: Prop[] = [];
  // 바닥: 신랑 (i 9~24 · j 7~50) · 가운데 통로와 제단 단은 결이 다른 돌
  for (let j = 7; j <= 50; j++) for (let i = 9; i <= 24; i++) set(i, j, 'walk');
  for (let j = 16; j <= 50; j++) for (let i = 15; i <= 18; i++) set(i, j, 'soi');
  for (let j = 9; j <= 15; j++) for (let i = 11; i <= 22; i++) set(i, j, 'soi');
  const B = (i0: number, j0: number, w: number, d: number, h: number, hk: HellBuildKind, n?: number) => {
    const b: Building = { i0: i0 + OX, j0: j0 + OY, w, d, h, cat: 'generic', color: '#141018', hk, ...(n !== undefined ? { n } : {}) };
    buildings.push(b);
    for (let j = j0; j < j0 + d; j++) for (let i = i0; i < i0 + w; i++) set(i, j, 'block');
  };
  // 북쪽 끝: 확성기를 단 파이프 오르간 (끌 수 없는 찬송이 여기서 나온다)
  B(11, 4, 12, 3, 150, 'hymnorgan');
  // 무너진 옆벽 (사이사이로 심연이 보인다) · 높이는 들쭉날쭉
  const runs: [number, number, number][] = [[9, 5, 96], [17, 6, 78], [27, 5, 104], [36, 5, 70], [45, 5, 92]];
  runs.forEach(([j0, d, h], k) => { B(8, j0, 1, d, h, 'navewall', k); B(25, j0, 1, d, h - 10 + (k % 2) * 18, 'navewall', k + 10); });
  // 기둥 (둘은 부러졌다)
  ([[10, 12, 128], [23, 12, 128], [10, 24, 60], [23, 24, 128], [10, 34, 128], [23, 34, 46], [10, 44, 128], [23, 44, 128]] as const).forEach(([i, j, h], k) => B(i, j, 1, 1, h, 'navepillar', k));
  // 신도석 (가운데 통로를 두고 두 줄씩)
  for (const j of [27, 30, 33, 36, 39, 42]) { B(11, j, 3, 1, 16, 'pew', j); B(20, j, 3, 1, 16, 'pew', j + 1); }
  // 148차 제단 뒤(북동쪽 구석): 14층으로 오르내리는 사다리 문 — 아치 안 어둠 속으로 쇠사다리가 내려간다
  B(22, 7, 2, 1, 64, 'naveladder');
  // 남쪽 끝: 나가는 큰 문 (13층 계단 대기소로)
  B(13, 51, 8, 1, 112, 'navedoor');
  // 벽 곁의 등불
  for (const j of [16, 25, 35, 46]) { props.push({ i: 9 + OX, j: j + OY, kind: 'lantern' }); props.push({ i: 24 + OX, j: j + OY, kind: 'lantern' }); }
  const enter = { i: 16 + OX, j: 48 + OY }, exit = { i: 16 + OX, j: 50 + OY };
  const far = { i: 1, j: 1 };
  naveCache = finalize({
    id: NAVE_ID, W, H, tiles, buildings, props, lanes: [], door: exit, spawn: enter, shop: false,
    hell: { floor: 13, rest: { i: enter.i, j: enter.j, r: 0 }, up: far, down: far, boss: far, spawns: [], exit: 'gate', shape: 'square', souls: [], vendors: [], posts: [], villages: [], safes: [], nave: { ins: [16 + OX, 13 + OY], trig: 25 + OY, exit, enter, ladder: { i: 22 + OX, j: 8 + OY } } },
  });
  return naveCache;
}

// ───────────────────────── 217차 몹 약점 · 단단함 · 경험치 ─────────────────────────
/**
 * 약점: 이 갈래로 치면 몹 방어가 절반 (총은 방어를 아예 무시하니 약점이 따로 없다). 346차: 눈에 보이는 모습대로 다시 정했다 — 하나 또는 둘.
 *   화살 arrow = 빠르거나 떠 있는 것 · 짐승 · 느려서 피하지 못하는 큰 몸      날붙이 blade = 맨살 · 부푼 살 · 가죽 · 천
 *   둔기 blunt = 뼈 · 돌 · 유리 · 도자기 · 갑옷                               맨손 fist  = 갑옷 없이 사람 꼴로 다가오는 것 (멱살이 잡히는 것)
 *   불 fire   = 종이 · 봉랍 · 나무 · 털 · 마른 것 · 곰팡이 · 어둠으로 된 것      전기 elec  = 젖은 것 · 온몸이 쇠인 것 · 태엽 · 몸이 비치는 것
 * 층주 · 필드 보스 · 인시토르에게는 화살 약점을 두지 않는다 — 모두 '화살 저항'(−30%)이라 두 글자가 함께 뜨면 어긋난다.
 * 치는 쪽: 화살은 화살 · 불화살은 화살과 불 · 구리선 화살은 화살과 전기 · 불붙은 무기는 제 갈래와 불 · 전기 채찍은 날붙이와 전기 · 맨손과 권갑과 글러브는 맨손.
 */
export type Weak = 'arrow' | 'blade' | 'blunt' | 'fist' | 'fire' | 'elec';
export const WEAK_KEYS: readonly Weak[] = ['arrow', 'blade', 'blunt', 'fist', 'fire', 'elec'];
const WEAK: Record<string, readonly Weak[]> = {
  // 1층 재의 문턱
  ashbug: ['arrow', 'blunt'] /* 숯 판갑 · 떼로 달린다 */, ashen: ['arrow', 'elec'] /* 반쯤 비친다 */, bonewalker: ['blunt'], gateyak: ['blunt'], ashgal: ['blunt'] /* 숯이 된 바위 */, rokk: ['blunt'] /* 등의 돌덩이 */,
  // 2층 굶주림의 늪
  mudworm: ['blade', 'elec'] /* 젖은 살 */, glutton: ['blade', 'fist'], bogdead: ['elec', 'blade'] /* 진흙은 때려도 도로 붙는다 */, gurma: ['blade', 'fist'] /* 부푼 배 */, gulon: ['blunt'] /* 빈 항아리 */,
  // 3층 피의 시장
  pactworm: ['fire', 'blade'] /* 양피지와 봉랍 */, haggler: ['fist', 'arrow'], debtbones: ['blunt'], broker: ['fist', 'blade'], serane: ['blade', 'fire'] /* 살덩이 애벌레 */, merk: ['elec', 'blunt'] /* 걸어다니는 금고 */,
  // 4층 비명의 용광로
  chainbones: ['blunt', 'elec'], cinderimp: ['arrow', 'fist'] /* 작고 날래다 */, hammerman: ['blunt', 'arrow'], ironclad: ['blunt', 'elec'], barkan: ['blunt', 'elec'], ferron: ['blunt', 'elec'] /* 굴뚝 달린 용광로 */,
  // 5층 가면의 도시
  maskfiend: ['fist', 'blunt'] /* 도자기 가면 */, whisperer: ['arrow', 'fist'], puppetsoldier: ['fire', 'blade'] /* 나무와 실 */, maskbones: ['blunt'], marcion: ['blunt', 'fire'] /* 가면 · 예복 */, manette: ['fire', 'blunt'] /* 거대한 목각 인형 */,
  // 6층 거울 미궁
  glassspider: ['blunt', 'arrow'], mimic: ['fist', 'blade'], shardknight: ['blunt'], mirrorbones: ['blunt'], lostreflection: ['elec', 'blunt'], lilmir: ['blunt'], irene: ['blunt'] /* 수정 몸 */,
  // 7층 사슬의 감옥해
  chainfiend: ['elec', 'blunt'] /* 온몸에 감긴 쇠사슬 */, drownedwraith: ['elec', 'arrow'], jailer: ['blunt', 'elec'], drownbones: ['blunt', 'elec'], chaindead: ['fist', 'elec'], dorkain: ['elec', 'blunt'], varg: ['blunt', 'elec'] /* 감옥을 진 게 */,
  // 8층 검은 사냥숲
  shadowwolf: ['arrow', 'fire'] /* 짐승 · 털 */, hornhunter: ['arrow', 'blade'], headless: ['blunt', 'elec'], huntbones: ['blunt'], hunted: ['fist', 'arrow'], fenrza: ['fire', 'blade'], ornel: ['blade', 'fire'] /* 가지 뿔 사슴 */,
  // 9층 멈춘 시간의 도시
  tickbug: ['arrow', 'blunt'] /* 모래시계 배 */, loopwraith: ['elec', 'arrow'], clockknight: ['elec', 'blunt'] /* 태엽 */, clockbones: ['blunt', 'elec'], stillcitizen: ['fist'], crovel: ['elec', 'blunt'], temrok: ['blunt', 'elec'] /* 걷는 종 */,
  // 10층 부패의 궁정
  rotworm: ['fire', 'blade'], blackservant: ['fist', 'blade'], fallenknight: ['blunt', 'elec'], rotbones: ['blunt', 'fire'] /* 곰팡이 */, feastghost: ['fist', 'blade'], morbia: ['fire', 'blade'], molden: ['fire', 'blade'] /* 썩은 고목 */,
  // 11층 무명의 서고
  paperwraith: ['fire', 'blade'], blankfiend: ['fire', 'fist'], memcollector: ['fist', 'arrow'], inkbones: ['blunt', 'elec'] /* 잉크에 젖었다 */, lostname: ['fist'], enochra: ['fire', 'blade'], nomel: ['fire', 'blade'],
  // 12층 왕관 없는 황궁
  ironmask: ['blunt', 'elec'], dominion: ['arrow', 'fist'], palacegiant: ['blunt', 'arrow'], palacebones: ['blunt'], courtier: ['fist', 'fire'] /* 삭은 예복 */, thanator: ['blunt', 'elec'], harden: ['blade', 'fist'] /* 법복 한 벌 */, argon: ['blunt', 'elec'],
  // 13층 심연의 옥좌
  formless: ['fire', 'elec'], voidgiant: ['fire', 'arrow'] /* 빛을 삼킨다 · 느리다 */, abyssshadow: ['fist', 'fire'] /* 나를 닮은 그림자 */, formlessking: ['fire', 'elec'], nullmaw: ['fire'], insitor: ['fist', 'blade'],
  // 14층 반쪽빵 골목
  starveling: ['fist', 'arrow'], doughfiend: ['fire', 'blade'] /* 반죽은 썰고 굽는다 */, rationkeeper: ['fist', 'blade'], ovenbones: ['blunt'], banchi: ['fist', 'blade'], ovenboar: ['blade'] /* 네발 짐승 */,
  // 15층 갈라진 우물터
  parchmouth: ['fist', 'fire'], cracklurk: ['blunt'] /* 흙 판갑 */, waterbailiff: ['fist', 'fire'] /* 장부 */, saltgolem: ['blunt'], wellbones: ['blunt'], dryseeker: ['fist', 'fire'], galsoe: ['fist', 'blade'], bucketcat: ['elec', 'blade'] /* 거대한 메기 */,
  // 16층 지워진 문패길
  doorpick: ['fist', 'blade'], mover: ['fire', 'blade'] /* 등에 진 장롱 */, evictor: ['blade', 'fist'] /* 양복 윗도리 */, squatter: ['fist', 'blunt'], squatterf: ['fist', 'blade'], wireman: ['arrow', 'blunt'] /* 전기는 통하지 않는다 */, pactimp: ['fire', 'arrow'] /* 계약서를 말아 만든 몸 */, makin: ['fist', 'fire'] /* 문패와 집문서 */, doorcrab: ['blunt', 'fire'] /* 나무 문짝 */,
};
export function weaksOf(key: string): readonly Weak[] { return WEAK[key] ?? [(['blade', 'blunt', 'arrow', 'fist'] as const)[[...key].reduce((s, c) => s + c.charCodeAt(0), 0) % 4]]; }
/** 치는 갈래 가운데 이 몹의 약점에 닿는 것 (없으면 null) */
export function weakAny(key: string, kinds: readonly Weak[]): Weak | null { if (!kinds.length) return null; const w = weaksOf(key); return kinds.find((k) => w.includes(k)) ?? null; }
/**
 * 352차 불 저항: 이미 타 버렸거나 · 불 속에서 일하거나 · 젖었거나 · 흙과 소금으로 된 몸은 불의 피해를 덜 받는다 (막지는 못한다 — 가장 높아도 −60%).
 *   듣는 것: 불화살(마귀 권속의 것도) · 화염방사기 · 화염병의 피해와, 몸에 붙어 타는 불. 불붙은 냄비로 때린 몫은 쇠로 맞은 것이라 그대로이고 옮겨 붙은 불만 줄어든다.
 *   불에 약한 몸(WEAK의 fire)에는 두지 않는다. 얕은 층은 조금(2할) · 용광로와 화덕의 것은 많이 — 새 몬스터를 만들 때 모습이 맞으면 한 줄.
 *   머리 위에는 처음 한 번만 '불 저항', 서른 마리를 잡으면 살펴보기에 몇 %인지.
 */
const FIRE_RES: Record<string, number> = {
  ashbug: 0.2 /* 숯 판갑 */, ashen: 0.2 /* 재가 된 사람 */, ashgal: 0.35 /* 숯이 된 바위 */, // 1층 재의 문턱
  mudworm: 0.2 /* 젖은 진흙 */, bogdead: 0.25, // 2층 늪
  merk: 0.25 /* 걸어 다니는 금고 */, // 3층
  cinderimp: 0.6 /* 불씨로 된 꼬마 */, hammerman: 0.35 /* 모루 곁에서 사는 몸 */, ironclad: 0.3, chainbones: 0.2, barkan: 0.45, ferron: 0.6 /* 굴뚝 달린 용광로 */, // 4층 비명의 용광로
  drownedwraith: 0.35 /* 물에 잠긴 */, drownbones: 0.35, varg: 0.3, // 7층 젖은 감옥해
  temrok: 0.25 /* 걷는 종 */, // 9층
  inkbones: 0.25 /* 잉크에 젖은 뼈 */, // 11층
  ovenbones: 0.5 /* 화덕에서 나온 뼈 */, ovenboar: 0.45, // 14층 화덕 골목
  cracklurk: 0.3 /* 흙 판갑 */, saltgolem: 0.35 /* 소금은 타지 않는다 */, bucketcat: 0.3 /* 젖은 메기 */, // 15층
};
export const fireResOf = (key?: string): number => (key ? FIRE_RES[key] ?? 0 : 0);
/** 시험용: 불에 약하면서 불 저항도 있는 것 (없어야 한다) */
export const fireClash = (): string[] => Object.keys(FIRE_RES).filter((k) => !WEAK[k] || weaksOf(k).includes('fire') || FIRE_RES[k] > 0.6);
/**
 * 351차 구리선 화살: 꽂힌 몸에서 곁의 적에게 전기가 튄다 (기기 · 서버가 같은 셈).
 * 3칸 안에서 지금 싸우고 있는 것 가운데 가장 가까운 하나에게, 준 피해의 2할 — 꽂힌 몸이 전기에 약하면 둘에게. 방어는 다시 셈하지 않는다 (이미 뚫고 들어간 피해의 몫).

 * 몫은 진짜 서버로 재서 정했다 (한 자리에 선 활잡이 · 한 시간에 잡는 수, 흑요석 화살 = 100): 불화살 7층 131 · 9층 139 · 12층 126 / 구리선 2할 150 · 139 · 121 (3할이면 163 · 156 · 129 — 어디서나 불화살을 이겨 버린다). 하나만 상대하면 100 ~ 113으로 불화살(128)이 낫다.
 */
export const ARC_R = 3, ARC_SHARE = 0.2;
export function arcPick<T extends { x: number; y: number }>(src: T, key: string, near: Iterable<T>, ok: (o: T) => boolean): T[] {
  const d = (o: T) => Math.hypot(o.x - src.x, o.y - src.y);
  return [...near].filter((o) => o !== src && d(o) <= ARC_R && ok(o)).sort((a, b) => d(a) - d(b)).slice(0, weaksOf(key).includes('elec') ? 2 : 1);
}
/** 약점 갈래 ↔ 서버에 알리는 수 (첫째 + 10 × 둘째 · 1부터) */
export const weakCode = (kinds: readonly Weak[]) => (WEAK_KEYS.indexOf(kinds[0]) + 1) + 10 * (WEAK_KEYS.indexOf(kinds[1]) + 1);
export function weakFrom(code: number): Weak[] { const c = Math.max(0, Math.floor(code) || 0); return [WEAK_KEYS[(c % 10) - 1], WEAK_KEYS[Math.floor(c / 10) - 1]].filter((x): x is Weak => !!x); }
/** 218차 성수탄이 1.5배로 드는 것: 흐릿한 것 — 몸이 비치거나 정해진 몸이 없는 것 (346차까지는 '화살에 약한 것'으로 갈음했다) */
const WISPY = new Set(['ashen', 'lostreflection', 'drownedwraith', 'loopwraith', 'paperwraith', 'starveling', 'whisperer', 'formless', 'nomel', 'abyssshadow', 'maskfiend', 'irene', 'manette', 'blankfiend', 'fenrza', 'formlessking', 'marcion', 'insitor', 'voidgiant', 'dominion', 'memcollector', 'enochra']);
export const wispy = (key: string) => WISPY.has(key);
/** 단단한 놈(갑옷 · 쇠 · 소금 · 큰 몸) 방어 × 1.6 · 무른 놈(벌레 · 반죽 · 부푼 살) × 0.6 */
const HARD = new Set(['ironclad', 'shardknight', 'headless', 'clockknight', 'fallenknight', 'ironmask', 'argon', 'jailer', 'hammerman', 'palacegiant', 'saltgolem', 'barkan', 'thanator', 'harden', 'puppetsoldier', 'voidgiant', 'doorcrab', 'evictor']);
const SOFT = new Set(['mudworm', 'pactworm', 'rotworm', 'ashbug', 'tickbug', 'doughfiend', 'nullmaw', 'glutton', 'bogdead', 'starveling', 'mimic', 'serane']);
export function armorMulOf(key: string): number { return HARD.has(key) ? 1.6 : SOFT.has(key) ? 0.6 : 1; }
/** 몹을 쓰러뜨린 경험치의 몫 (경험치 = 10 × 몫): 체력 × 0.044 × (1 + 0.06 × (층 − 1)) — 서버(HellSim)도 이것으로 */
export function xpMultOf(maxHp: number, f: number): number { return Math.max(0.1, Math.round(mobXp(maxHp, f)) / 10); }

// ───────────────────────── 218차 총기 단계 드랍 ─────────────────────────
/** 그 단계 층의 사나운 놈 0.3% · 층주 4% — T1(1~12층) 수제 파이프총 · 신호탄총 / T2(13~24층) 섬광탄 · 성수탄 한 줌 (서버 HellSim도 이것으로) */
export const GUN_DROP: Record<number, string[]> = { 1: ['pipegun', 'flaregun'], 2: ['flashbang', 'holybox'] };
export function gunDropAt(f: number, elite: boolean, boss: boolean, r: () => number = Math.random): string | null {
  const list = GUN_DROP[f <= 12 ? 1 : f <= 24 ? 2 : 0];
  if (!list || !(r() < (boss ? 0.04 : elite ? 0.003 : 0))) return null;
  return list[Math.floor(r() * list.length)] ?? null;
}
