/**
 * 232차: 소지품에서 화살 · 소비템 묶음 나누기 (가방 위 줄 — 살펴보기 오른쪽)
 */
import type { Lang } from './i18n.ts';

export interface T232 {
  splitBtn: string; splitPick: string; splitAsk: string; splitGo: string; splitNo: string;
  splitDone: string; mergeBtn: string; mergeDone: string; pileTag: string;
}
export const X232: Record<Lang, T232> = {
  ko: {
    splitBtn: '나누기', splitPick: '나눌 묶음을 먼저 고르세요 (두 개 이상인 화살 · 소비템).',
    splitAsk: '{item} — 몇 개를 따로 둘까요?', splitGo: '{n}개 나누기', splitNo: '그만두기',
    splitDone: '{n}개를 따로 나눴다.', mergeBtn: '합치기', mergeDone: '다시 한 묶음으로 합쳤다.', pileTag: '나눈 묶음',
  },
  th: {
    splitBtn: 'แบ่ง', splitPick: 'เลือกกองที่จะแบ่งก่อน (ลูกธนู · ของใช้ที่มีตั้งแต่สองชิ้น)',
    splitAsk: '{item} — จะแยกออกมากี่ชิ้น', splitGo: 'แบ่ง {n} ชิ้น', splitNo: 'ยกเลิก',
    splitDone: 'แยกออกมา {n} ชิ้นแล้ว', mergeBtn: 'รวม', mergeDone: 'รวมกลับเป็นกองเดียวแล้ว', pileTag: 'กองที่แบ่งไว้',
  },
  en: {
    splitBtn: 'Split', splitPick: 'Pick a stack to split first (arrows or consumables, two or more).',
    splitAsk: '{item} — how many would you like to split off?', splitGo: 'Split {n}', splitNo: 'Cancel',
    splitDone: 'Set {n} apart.', mergeBtn: 'Merge', mergeDone: 'Merged back into one stack.', pileTag: 'Split stack',
  },
};
