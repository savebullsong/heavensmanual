// 129차 글자: 채널 (한 구역에 사람이 많으면 '지옥 1층 · 2채널' …로 나눈다)
import type { Lang } from './i18n.ts';

interface Tx129 {
  /** 상단 장소 줄 곁의 작은 표시 ({n} = 채널 번호) */
  chanTag: string;
  chanTitle: string;
  chanAsk: string;
  /** 고르는 줄: {n} 채널 · {p} 명 */
  chanLine: string;
  chanHere: string;
  chanFull: string;
  chanNew: string;
  chanStay: string;
  chanFight: string;
  chanBusy: string;
  chanMoved: string;
  chanLoading: string;
}

export const X129: Record<Lang, Tx129> = {
  ko: {
    chanTag: '{n}채널',
    chanTitle: '채널',
    chanAsk: '이 구역은 사람이 많아 채널이 나뉘어 있습니다. 같은 채널에 있는 사람끼리만 보이고, 괴물도 채널마다 따로 나옵니다.',
    chanLine: '{n}채널 · {p}명',
    chanHere: ' (지금)',
    chanFull: ' · 붐빔',
    chanNew: '새 채널 열기 ({n}채널)',
    chanStay: '그대로 있기',
    chanFight: '싸우는 중에는 채널을 옮길 수 없습니다.',
    chanBusy: '지금은 채널을 옮길 수 없습니다.',
    chanMoved: '{n}채널로 옮겼습니다.',
    chanLoading: '채널을 옮기는 중…',
  },
  th: {
    chanTag: 'แชนแนล {n}',
    chanTitle: 'แชนแนล',
    chanAsk: 'โซนนี้คนเยอะจึงแบ่งเป็นหลายแชนแนล จะเห็นเฉพาะคนในแชนแนลเดียวกัน และมอนสเตอร์ก็แยกกันในแต่ละแชนแนล',
    chanLine: 'แชนแนล {n} · {p} คน',
    chanHere: ' (ตอนนี้)',
    chanFull: ' · แน่น',
    chanNew: 'เปิดแชนแนลใหม่ (แชนแนล {n})',
    chanStay: 'อยู่ที่เดิม',
    chanFight: 'ย้ายแชนแนลระหว่างต่อสู้ไม่ได้',
    chanBusy: 'ตอนนี้ย้ายแชนแนลไม่ได้',
    chanMoved: 'ย้ายไปแชนแนล {n} แล้ว',
    chanLoading: 'กำลังย้ายแชนแนล…',
  },
  en: {
    chanTag: 'Ch {n}',
    chanTitle: 'Channel',
    chanAsk: 'This area is busy, so it is split into channels. You only see people in the same channel, and each channel has its own monsters.',
    chanLine: 'Channel {n} · Players {p}',
    chanHere: ' (here)',
    chanFull: ' · crowded',
    chanNew: 'Open a new channel (Ch {n})',
    chanStay: 'Stay',
    chanFight: 'You cannot change channels during a fight.',
    chanBusy: 'You cannot change channels right now.',
    chanMoved: 'Moved to channel {n}.',
    chanLoading: 'Changing channel…',
  },
};
