// 325차 글 — 쓰러진 기록에 덧붙는 까닭 (화살 · 탄 · 회복품이 떨어졌다)
import type { Lang } from './i18n.ts';

export interface T325 { noArrow: string; noRound: string; noHeal: string }
export const X325: Record<Lang, T325> = {
  ko: { noArrow: '화살이 떨어져 맨손으로 싸웠다', noRound: '탄이 떨어져 맨손으로 싸웠다', noHeal: '빠른 칸의 회복품이 떨어졌다' },
  th: { noArrow: 'ลูกธนูหมด ต้องสู้ด้วยมือเปล่า', noRound: 'กระสุนหมด ต้องสู้ด้วยมือเปล่า', noHeal: 'ยาฟื้นฟูในช่องด่วนหมด' },
  en: { noArrow: 'Out of arrows, fighting bare-handed', noRound: 'Out of rounds, fighting bare-handed', noHeal: 'No healing items left in the quick slot' },
};
