/**
 * 264차 — 같은 도시의 다른 은행 창구에서 내 통장을 볼 때 (예전엔 어느 은행 창구든 '이 창구')
 */
import type { Lang } from './i18n.ts';

export interface Tx264 {
  /** 송금 탭 · 보내는 통장 칩: 내 통장 은행이 아닌 같은 도시의 다른 은행 창구 */
  otherCounter: string;
}

export const X264: Record<Lang, Tx264> = {
  ko: { otherCounter: '다른 은행 창구' },
  th: { otherCounter: 'เคาน์เตอร์ธนาคารอื่น' },
  en: { otherCounter: 'another bank’s counter' },
};
