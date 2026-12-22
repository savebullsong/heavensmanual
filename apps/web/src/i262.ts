/**
 * 262차 문구 — 하나뿐인 장비 · 경호 계약 일당 · 한 우리(맡기기 · 꺼내기 · 확장) · 국적 찾기
 */
import type { Lang } from './i18n.ts';

export interface Tx262 {
  /** 가방에 하나뿐인 장비를 두 칸에 끼우려 할 때 */
  wearOne: string;
  /** 오래 비운 사이 쌓인 경호원 · 조직원 일당을 한 번에 치렀다 — {n} 일 수 · {p} 합계 */
  escPaidMany: string;
  /** 자동 연장 계약 — 현실 하루 넘게 비우면 일당을 몰아 받지 않고 떠난다 · {tag} */
  escAwayQuit: string;
  /** 보관 우리 탭 */
  cageTakeTab: string; cageGrowTab: string;
  /** 확장 — {n} 몇째 칸 · {p} 값 */
  cageGrowNext: string; cageGrowBtn: string; cageGrowAsk: string;
  /** 마지막 100번째 칸의 값 {p} */
  cageGrowTop: string;
  /** 꺼낼 수 없는 다른 세계의 물건을 눌렀을 때 — 지옥에서 현실 물건 · 현실에서 지옥 물건 */
  cageNotHell: string; cageNotHere: string;
  /** 꺼내기 탭 머리 */
  cagePickHint: string;
  /** 국적 드롭다운 — 찾기 칸 · 찾은 것 없음 */
  natSearch: string; natNone: string;
}

const ko: Tx262 = {
  wearOne: '하나뿐인 물건은 한 칸에만 낄 수 있다.',
  escPaidMany: '자리를 비운 사이 일당 {n}일치를 치렀다 · {p}',
  escAwayQuit: '{tag}은 오래 연락이 닿지 않자 다른 일을 찾아 떠났다.',
  cageTakeTab: '꺼내기', cageGrowTab: '확장',
  cageGrowNext: '{n}번째 칸 · {p}', cageGrowBtn: '한 칸 늘리기',
  cageGrowAsk: '{n}번째 칸을 {p}에 늘릴까?',
  cageGrowTop: '칸은 100칸까지. 마지막 100번째 칸은 {p}.',
  cageNotHell: '지옥의 물건이 아니다.',
  cageNotHere: '이 세상의 물건이 아니다.',
  cagePickHint: '꺼낼 물건을 눌러 고른다. 수수료는 물건 값의 2~10%.',
  natSearch: '나라 이름으로 찾기',
  natNone: '그런 나라는 없다.',
};

const th: Tx262 = {
  wearOne: 'ของที่มีชิ้นเดียวใส่ได้แค่ช่องเดียว',
  escPaidMany: 'ระหว่างที่ไม่อยู่ จ่ายค่าจ้างไป {n} วัน · {p}',
  escAwayQuit: '{tag} ติดต่อคุณไม่ได้นานเกินไป เลยไปหางานอื่นแล้ว',
  cageTakeTab: 'เอาออก', cageGrowTab: 'ขยาย',
  cageGrowNext: 'ช่องที่ {n} · {p}', cageGrowBtn: 'เพิ่มหนึ่งช่อง',
  cageGrowAsk: 'เพิ่มช่องที่ {n} ในราคา {p} ไหม?',
  cageGrowTop: 'ขยายได้ถึง 100 ช่อง ช่องที่ 100 ราคา {p}',
  cageNotHell: 'นี่ไม่ใช่ของนรก',
  cageNotHere: 'นี่ไม่ใช่ของโลกนี้',
  cagePickHint: 'แตะเลือกของที่จะเอาออก ค่าธรรมเนียม 2–10% ของราคาของ',
  natSearch: 'ค้นหาชื่อประเทศ',
  natNone: 'ไม่มีประเทศนั้น',
};

const en: Tx262 = {
  wearOne: 'You only have one — it fits in one slot.',
  escPaidMany: 'While you were away, {n} days of wages were paid · {p}',
  escAwayQuit: 'The {tag} couldn’t reach you for too long and left for other work.',
  cageTakeTab: 'Take out', cageGrowTab: 'Expand',
  cageGrowNext: 'Slot {n} · {p}', cageGrowBtn: 'Add one slot',
  cageGrowAsk: 'Add slot {n} for {p}?',
  cageGrowTop: 'Up to 100 slots. The 100th slot costs {p}.',
  cageNotHell: 'This is not a thing of hell.',
  cageNotHere: 'This is not a thing of this world.',
  cagePickHint: 'Tap items to pick them. The fee is 2–10% of each item’s value.',
  natSearch: 'Search by country',
  natNone: 'No such country.',
};

export const X262: Record<Lang, Tx262> = { ko, th, en };
