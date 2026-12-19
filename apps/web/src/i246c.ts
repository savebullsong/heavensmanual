/**
 * 246차 문구 (셋째 묶음) — 천궁대 양궁장 표지 · 목욕탕 손님 · 입국 거부 · 경호원 · 마피아 · 지옥 포털 · 영화관 …
 */
import type { Lang } from './i18n.ts';

export interface T246C {
  /** 천궁대 안 양궁장 위에 뜨는 표지 */
  archSign: string;
  /** 목욕탕을 거니는 수영복 차림 손님 */
  bathGuest: string;
  /** 내 광고: 다음 송출까지 */
  adNext: string; adOnAir: string;
  /** 염소대왕 출퇴근 승강기 */
  gkElevIn: string; gkElevOut: string;
}

const ko: T246C = {
  archSign: '🎯 양궁장 · 천사 지키기',
  bathGuest: '목욕 나온 영혼',
  adNext: '다음 송출 {m}분 {s}초 뒤 · 모든 전광판에 10분마다 15초씩',
  adOnAir: '지금 모든 전광판에 송출 중',
  gkElevIn: '띵— 승강기 문이 열리고 염소대왕이 걸어 나온다. 출근이다.',
  gkElevOut: '띵— 염소대왕이 승강기에 오른다. 퇴근이다.',
};
const th: T246C = {
  archSign: '🎯 สนามยิงธนู · ปกป้องทูตสวรรค์',
  bathGuest: 'วิญญาณมาอาบน้ำ',
  adNext: 'ออกอากาศครั้งถัดไปอีก {m} นาที {s} วินาที · ทุกจอ 15 วินาทีทุก 10 นาที',
  adOnAir: 'กำลังออกอากาศบนทุกจออยู่ตอนนี้',
  gkElevIn: 'ติ๊ง— ประตูลิฟต์เปิด ราชาแพะก้าวออกมา ได้เวลาเข้างานแล้ว',
  gkElevOut: 'ติ๊ง— ราชาแพะก้าวเข้าลิฟต์ ได้เวลาเลิกงานแล้ว',
};
const en: T246C = {
  archSign: '🎯 Archery Range · Guard the Angels',
  bathGuest: 'Bathhouse guest',
  adNext: 'Next airing in {m}m {s}s · 15 s on every screen, every 10 minutes',
  adOnAir: 'On air on every screen right now',
  gkElevIn: 'Ding — the lift doors open and the Goat King steps out. Clocking in.',
  gkElevOut: 'Ding — the Goat King steps into the lift. Clocking out.',
};

export const X246C: Record<Lang, T246C> = { ko, th, en };
