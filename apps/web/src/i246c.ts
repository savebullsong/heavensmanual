/**
 * 246차 문구 (셋째 묶음) — 천궁대 양궁장 표지 · 목욕탕 손님 · 입국 거부 · 경호원 · 마피아 · 지옥 포털 · 영화관 …
 */
import type { Lang } from './i18n.ts';

export interface T246C {
  /** 천궁대 안 양궁장 위에 뜨는 표지 */
  archSign: string;
  /** 목욕탕을 거니는 수영복 차림 손님 */
  bathGuest: string;
}

const ko: T246C = {
  archSign: '🎯 양궁장 · 천사 지키기',
  bathGuest: '목욕 나온 영혼',
};
const th: T246C = {
  archSign: '🎯 สนามยิงธนู · ปกป้องทูตสวรรค์',
  bathGuest: 'วิญญาณมาอาบน้ำ',
};
const en: T246C = {
  archSign: '🎯 Archery Range · Guard the Angels',
  bathGuest: 'Bathhouse guest',
};

export const X246C: Record<Lang, T246C> = { ko, th, en };
