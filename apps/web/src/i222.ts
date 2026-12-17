// 222차: 14층 우물 경비병 — 15층으로 뛰어내리려면 치우거나(층주가 근무 중이면 일방적으로) · 협상하거나(층주가 없으면) · 15층 층주가 쓰러져 우물이 열린 동안
import type { Lang } from './i18n.ts';

export interface T222 {
  /** 경비병 이름 · 대화 중 직원 통로 대신 우물 */
  title: string; tollQ: string; open: string; goBtn: string; duelWin: string;
  /** 경비병을 치우지 않고 우물을 눌렀다 */
  guarded: string[];
  /** 15층 층주가 쓰러져 우물이 열렸다 ({t} 남은 시간) · 들어와 보니 열려 있다 · 우물로 뛰어내린다 */
  wellOpen: string; wellOpenJoin: string; wellGo: string;
}

export const X222: Record<Lang, T222> = {
  ko: {
    title: '우물 경비병',
    tollQ: '1,000 노전을 내면 우물 덮개를 열어 주지.',
    open: '경비병이 우물 덮개의 쇠고리를 푼다. 검은 물 아래에서 15층의 모래바람 소리가 올라온다.',
    goBtn: '우물로 뛰어내린다',
    duelWin: '…크윽. 약속은 약속이지. 덮개는 열어 두마.',
    guarded: [
      '우물 경비병이 덮개를 깔고 앉아 있다. 비켜 달라고 하든 치우든 해야 한다.',
      '덮개 위에 경비병의 발이 올라가 있다. 저 사람부터 어떻게든 해야 한다.',
      '"어딜 뛰어들어? 이 우물은 내 근무지야." — 경비병이 막아선다.',
    ],
    wellOpen: '15층 층주가 쓰러졌다 — 북쪽 우물이 {t} 동안 열린다.',
    wellOpenJoin: '15층으로 가는 우물이 열려 있다 ({t} 남음) — 경비병도 막지 않는다.',
    wellGo: '열린 우물로 뛰어내린다.',
  },
  th: {
    title: 'ยามบ่อน้ำ',
    tollQ: 'จ่าย 1,000 โอบอล แล้วจะเปิดฝาบ่อให้',
    open: 'ยามปลดห่วงเหล็กบนฝาบ่อ เสียงลมทรายของชั้น 15 ลอยขึ้นมาจากใต้น้ำดำ',
    goBtn: 'กระโดดลงบ่อ',
    duelWin: '…อึก สัญญาก็คือสัญญา จะเปิดฝาทิ้งไว้ให้',
    guarded: [
      'ยามบ่อน้ำนั่งทับฝาอยู่ จะขอให้หลบหรือจะจัดการก็ต้องเลือก',
      'เท้ายามวางอยู่บนฝาบ่อ ต้องจัดการคนนี้ก่อน',
      '"จะกระโดดไปไหน บ่อนี้คือที่ทำงานของข้า" — ยามขวางไว้',
    ],
    wellOpen: 'เจ้าชั้น 15 ล้มแล้ว — บ่อทิศเหนือเปิด {t}',
    wellOpenJoin: 'บ่อไปชั้น 15 เปิดอยู่ (เหลือ {t}) — ยามก็ไม่ขวาง',
    wellGo: 'กระโดดลงบ่อที่เปิดอยู่',
  },
  en: {
    title: 'Well guard',
    tollQ: 'Pay 1,000 obols and I’ll open the well cover.',
    open: 'The guard unhooks the iron ring on the well cover. The sandstorm of floor 15 hisses up from under the black water.',
    goBtn: 'Jump into the well',
    duelWin: '…Ugh. A deal is a deal. I’ll leave the cover open.',
    guarded: [
      'The well guard is sitting on the cover. Ask him to move or move him yourself.',
      'The guard has his boots up on the well cover. He has to be dealt with first.',
      '"Jumping where? This well is my post." — the guard blocks your way.',
    ],
    wellOpen: 'The floor lord of floor 15 has fallen — the north well is open for {t}.',
    wellOpenJoin: 'The well to floor 15 is open ({t} left) — the guard won’t stop you.',
    wellGo: 'Jumping into the open well.',
  },
};
