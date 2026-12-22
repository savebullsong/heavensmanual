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
  // 259차: '이자를 떼어 갔다'만으로는 무슨 일인지 몰랐다 (사용자: "무슨 말이지") — 빌린 적 없는 돈의 '이자'라는 갈취 · 쓰러뜨리면 되찾는다
  ko: { interestToast: '사채 수금원이 "이자"라며 지갑에서 {n}을 뜯어 갔다 — 빌린 적도 없는 돈이다. 쓰러뜨리면 고스란히 되찾는다' },
  th: { interestToast: 'คนทวงหนี้นอกระบบอ้างว่าเป็น "ดอกเบี้ย" แล้วล้วงกระเป๋าไป {n} — ทั้งที่ไม่เคยยืมเงินเลย ล้มเขาได้ก็ได้เงินคืนทั้งหมด' },
  en: { interestToast: 'A loan shark’s collector took {n} from your wallet as “interest” — on money you never borrowed. Knock him down and you get it all back.' },
};
/** 169차 파리 소매치기가 부딪히며 하는 말 (프랑스 말 그대로 — 진압 경찰의 외침처럼) */
export const PARIS_PICK = ['Pardon, pardon !', 'Oh, excusez-moi !', 'Oups, désolé !', 'Pardon, je suis pressé !', 'Ah, pardon !'];
