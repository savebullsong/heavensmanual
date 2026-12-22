/** 170차 거래 창 새로 — 가방에서 누르고 · 수량을 넣고 · 두 사람 모두 확인하면 바뀐다 */
import type { Lang } from './i18n.ts';

export interface T170t {
  bag: string; bagHint: string; qty: string; all: string; put: string; close: string;
  changed: string; full: string; slotTap: string; nothing: string;
  /** 212차 휴대폰(손가락): 한 번 = 이름 · 두 번 = 올리기 / 내리기 */
  bagHintTouch: string; slotTwice: string;
}
export const X170t: Record<Lang, T170t> = {
  ko: { bag: '내 가방', bagHint: '물건을 누르면 거래 칸에 올라갑니다', qty: '몇 개 올릴까요?', all: '전부', put: '올리기', close: '닫기', changed: '{name}님이 내용을 바꿨습니다 — 다시 살펴보세요', full: '거래 칸이 가득 찼습니다 (12칸)', slotTap: '누르면 내린다', nothing: '가방에 낼 물건이 없습니다', bagHintTouch: '한 번 누르면 이름 · 두 번 누르면 거래 칸에 올라갑니다', slotTwice: '두 번 누르면 내린다' },
  th: { bag: 'กระเป๋าของฉัน', bagHint: 'แตะของเพื่อวางลงช่องแลกเปลี่ยน', qty: 'จะวางกี่ชิ้น?', all: 'ทั้งหมด', put: 'วาง', close: 'ปิด', changed: '{name} เปลี่ยนรายการแล้ว — ตรวจดูอีกครั้ง', full: 'ช่องแลกเปลี่ยนเต็มแล้ว (12 ช่อง)', slotTap: 'แตะเพื่อนำออก', nothing: 'ไม่มีของในกระเป๋าที่ให้ได้', bagHintTouch: 'แตะครั้งเดียวดูชื่อ · แตะสองครั้งวางลงช่องแลกเปลี่ยน', slotTwice: 'แตะสองครั้งเพื่อนำออก' },
  en: { bag: 'My bag', bagHint: 'Tap an item to put it up for trade', qty: 'How many?', all: 'All', put: 'Put up', close: 'Close', changed: '{name} changed their offer — check it again', full: 'Trade slots are full (12)', slotTap: 'Tap to take back', nothing: 'Nothing in your bag to trade', bagHintTouch: 'Tap once to see the name · tap twice to add it to the trade', slotTwice: 'Double-tap to take back' },
};
