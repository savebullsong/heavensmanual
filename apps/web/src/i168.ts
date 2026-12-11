/**
 * 168차 4-5d — 사채 수금원이 떼어 간 '이자' 알림.
 * 지금까지는 수금원이 떼어 가도 소매치기와 같은 알림("누가 부딪히고 지나갔다")이 떠서 맞지 않았다.
 */
import type { Lang } from './i18n.ts';

export interface T168 {
  /** 수금원이 맞히며 지갑에서 떼어 갔다 ({n} 액수) */
  interestToast: string;
}
export const X168: Record<Lang, T168> = {
  ko: { interestToast: '수금원이 이자를 떼어 갔다 — {n}' },
  th: { interestToast: 'คนทวงหนี้หักดอกเบี้ยไปแล้ว — {n}' },
  en: { interestToast: 'The collector helped himself to the interest — {n}' },
};
/** 169차 파리 소매치기가 부딪히며 하는 말 (프랑스 말 그대로 — 진압 경찰의 외침처럼) */
export const PARIS_PICK = ['Pardon, pardon !', 'Oh, excusez-moi !', 'Oups, désolé !', 'Pardon, je suis pressé !', 'Ah, pardon !'];
