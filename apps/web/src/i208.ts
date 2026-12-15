// 208차: 층주는 한 시간에 한 번 — 쓰러진 뒤 문이 닫히면 다음 정각까지 층주의 터가 비어 있다 (그동안 그 터에 들어서면 혼잣말)
import type { Lang } from './i18n.ts';

export interface T208 {
  /** 층주가 없는 층주의 터에서 (앞의 셋은 사용자가 정한 말) */
  bossAway: string[];
  /** 층주가 쓰러질 때 큰 글의 아랫줄 — 다시 쓰러뜨렸을 때 (문은 곧 닫히고 층주는 다음 정각에) */
  bossFallAgain: string;
}

export const X208: Record<Lang, T208> = {
  ko: {
    bossAway: [
      '층주가 안 보인다.',
      '층주는 아직 출근하지 않은 것 같다.',
      '층주를 기다려야 할 것 같다.',
      '층주의 자리가 비어 있다. 의자만 식어 간다.',
      '승강기 소리가 들리지 않는다. 아직 올 때가 아닌가 보다.',
      '텅 빈 층주의 터에 먼지만 맴돈다.',
      '다음 정각까지는 아무도 오지 않을 것 같다.',
    ],
    bossFallAgain: '문은 곧 닫힌다. 층주는 다음 정각에 승강기를 타고 다시 온다',
  },
  th: {
    bossAway: [
      'มองไม่เห็นเจ้าชั้นเลย',
      'ดูเหมือนเจ้าชั้นยังไม่มาเข้างาน',
      'คงต้องรอเจ้าชั้นสักพัก',
      'ที่นั่งของเจ้าชั้นว่างเปล่า มีแต่เก้าอี้ที่ค่อย ๆ เย็นลง',
      'ไม่ได้ยินเสียงลิฟต์ คงยังไม่ถึงเวลามา',
      'ลานของเจ้าชั้นว่างเปล่า มีแต่ฝุ่นลอยวน',
      'ก่อนถึงต้นชั่วโมงหน้า คงไม่มีใครมา',
    ],
    bossFallAgain: 'ประตูจะปิดในไม่ช้า เจ้าชั้นจะขึ้นลิฟต์กลับมาตอนต้นชั่วโมงหน้า',
  },
  en: {
    bossAway: [
      'The floor lord is nowhere to be seen.',
      'Looks like the floor lord has not clocked in yet.',
      'You will have to wait for the floor lord.',
      "The floor lord's seat is empty. Only the chair is going cold.",
      'No sound from the lift. It is not time yet.',
      "Only dust drifts over the lord's empty ground.",
      'Nobody is coming before the top of the hour.',
    ],
    bossFallAgain: 'The gate will close soon. The floor lord rides the lift back at the top of the hour',
  },
};
