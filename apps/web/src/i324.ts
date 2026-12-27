// 324차 글 — 자동 회복 (계정에 저장 · 세워 두고 나간 몸) · 전투 로그의 한 줄
import type { Lang } from './i18n.ts';

export interface T324 {
  /** 전투 로그 · 자리 비움 보고: 자동 회복을 꺼 둔 채 쓰러졌다 */
  healOff: string;
  /** 설정 → 자동 회복 아래 한 줄 · 아직 한 번도 고르지 않았을 때 덧붙이는 줄 */
  healNote: string; healUnset: string;
}
export const X324: Record<Lang, T324> = {
  ko: {
    healOff: '자동 회복이 꺼져 있어 {item} {n}개를 쓰지 못했다',
    healNote: '지옥에 세워 두고 나간 몸도 이 설정을 따릅니다. 계정에 저장되어 다른 기기에서도 같습니다.',
    healUnset: '아직 고르지 않으셨습니다. 지금은 세워 두고 나간 몸만 체력 30%에서 회복품을 씁니다.',
  },
  th: {
    healOff: 'ปิดการฟื้นฟูอัตโนมัติไว้ จึงไม่ได้ใช้ {item} ที่เหลืออยู่ {n} ชิ้น',
    healNote: 'ตัวละครที่ยืนทิ้งไว้ในนรกก็ใช้ค่านี้ด้วย และบันทึกไว้กับบัญชี เปลี่ยนเครื่องก็ยังเหมือนเดิม',
    healUnset: 'คุณยังไม่ได้เลือก ตอนนี้จะใช้ยาเฉพาะตัวละครที่ยืนทิ้งไว้ เมื่อพลังชีวิตเหลือ 30%',
  },
  en: {
    healOff: 'Auto heal was off, so {n} {item} went unused',
    healNote: 'A body you leave standing in Hell follows this too. It is saved to your account, so every device uses the same setting.',
    healUnset: 'You have not chosen yet. For now only a body you leave standing uses healing items, at 30% health.',
  },
};
