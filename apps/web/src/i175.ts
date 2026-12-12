/**
 * 175차: 권속(Familiar) 대상 칸 — 왼쪽 위 상태창 밑에 곁의 권속(기본 · 끌 수 있다)과 고른 대상(그 아래)을 보인다.
 */
import type { Lang } from './i18n.ts';

export interface T175 {
  famHide: string;
  famPin: string;
  famFighting: string;
  famBeside: string;
  famDown: string;
  famHidden: string;
}

export const X175: Record<Lang, T175> = {
  ko: {
    famHide: '대상 칸에서 숨기기',
    famPin: '대상 칸에 늘 두기',
    famFighting: '싸우는 중',
    famBeside: '곁에 있다',
    famDown: '쓰러져 있다',
    famHidden: '권속 칸을 숨겼다. 권속을 누르면 다시 보인다.',
  },
  th: {
    famHide: 'ซ่อนจากช่องเป้าหมาย',
    famPin: 'แสดงในช่องเป้าหมายเสมอ',
    famFighting: 'กำลังสู้',
    famBeside: 'อยู่ข้างกาย',
    famDown: 'ล้มอยู่',
    famHidden: 'ซ่อนช่องภูตรับใช้แล้ว แตะภูตรับใช้เพื่อแสดงอีกครั้ง',
  },
  en: {
    famHide: 'Hide from target frames',
    famPin: 'Always show in target frames',
    famFighting: 'Fighting',
    famBeside: 'At your side',
    famDown: 'Fallen',
    famHidden: 'Familiar frame hidden. Tap your familiar to show it again.',
  },
};
