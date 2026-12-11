/** 170차 살펴보기 캐릭터 이미지 창 단추 */
import type { Lang } from './i18n.ts';
export const X170c: Record<Lang, { full: string; half: string; close: string }> = {
  ko: { full: '훑어보기', half: '눈 마주치기', close: '닫기' }, // 170차 후속: 전신 보기 → 훑어보기 · 반신 보기 → 눈 마주치기
  th: { full: 'มองให้ทั่ว', half: 'สบตา', close: 'ปิด' },
  en: { full: 'Look them over', half: 'Meet their eyes', close: 'Close' },
};
