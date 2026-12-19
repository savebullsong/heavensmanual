/**
 * 241차 문구 — 자리를 비운 사이(지옥 전투 필드) 자동 회복으로 버틴 횟수. 맞은 횟수 알림 뒤에 붙는다.
 * (도움말 페이지 글은 helptext.ts)
 */
import type { Lang } from './i18n.ts';

export interface T241 {
  /** {n} = 자동 회복품을 쓴 횟수 */
  awayHealed: string[];
  /** 게임 안 'Heaven’s Manual 정보'의 도움말 링크 */
  help: string;
}

const KO: T241 = {
  help: '도움말',
  awayHealed: [
    '빠른 칸의 회복품으로 {n}번 버텼다.',
    '쓰러지기 전에 {n}번, 손이 먼저 회복품을 찾았다.',
    '회복품 {n}개가 몸을 붙들어 두었다.',
    '정신이 없는 동안에도 {n}번 회복품을 삼켰다.',
  ],
};

const TH: T241 = {
  help: 'คู่มือ',
  awayHealed: [
    'ใช้ของฟื้นฟูในช่องด่วนประคองตัวไว้ {n} ครั้ง',
    'ก่อนจะล้ม มือคว้าของฟื้นฟูไปก่อนถึง {n} ครั้ง',
    'ของฟื้นฟู {n} ชิ้นช่วยยื้อร่างไว้',
    'แม้ไม่ได้สติ ร่างก็ยังกลืนของฟื้นฟูไป {n} ครั้ง',
  ],
};

const EN: T241 = {
  help: 'Help',
  awayHealed: [
    'Your quick-slot healing kept you standing {n} times.',
    'Before you could fall, your hand found a healing item {n} times.',
    '{n} healing items held your body together.',
    'Even half-aware, you swallowed a healing item {n} times.',
  ],
};

export const X241: Record<Lang, T241> = { ko: KO, th: TH, en: EN };
