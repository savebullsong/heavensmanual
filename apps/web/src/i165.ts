/**
 * 165차: 요금을 안 내고 내린 손님을 쫓는 택시 기사의 말 (쫓는 동안 · 맞았을 때 · 쓰러졌을 때) ·
 * 옥상 전망대 '난간 너머 내려다보기' (망원경 대신 — 몸을 내밀다 미끄러진다)
 */
import type { Lang } from './i18n.ts';

export interface T165 {
  /** 쫓아오며 외치는 말 (몇 초마다 하나씩, 같은 말을 연달아 하지 않는다) */
  cabYell: string[];
  /** 내가 때렸을 때 */
  cabHurt: string[];
  /** 쓰러졌을 때 */
  cabDown: string[];
  /** 옥상: 난간 앞에 멈춰 섰을 때 */
  leanAsk: string; leanLook: string; leanNo: string;
  /** 내려다본 풍경 창 제목 · 아래 줄 */
  leanTitle: string; leanSub: string;
}

export const X165: Record<Lang, T165> = {
  ko: {
    cabYell: [
      '돈 내! 내 돈 내놔!',
      '도둑놈아! 거기 안 서?',
      '무임승차가 장난인 줄 알아?',
      '기름값은 누가 내냐고!',
      '경찰 부른다! 서라고!',
      '하루 종일 핸들 잡고 번 돈이야!',
      '여러분, 이 사람 도둑이에요!',
      '얼굴 다 기억했어! 어디 숨나 보자!',
      '미터기 찍힌 거 다 봤잖아!',
      '현금 없으면 카드라도 내!',
      '사납금 채워야 한단 말이야!',
      '양심이 있으면 서!',
    ],
    cabHurt: ['이젠 때리기까지 해?!', '도둑놈에 깡패까지!', '아야! 폭행이야, 폭행!', '때린다고 요금이 없어지냐!'],
    cabDown: ['아이고… 내 돈…', '경찰… 누가 경찰 좀 불러 줘요…', '요금 떼먹고 사람까지 패?'],
    leanAsk: '난간 너머로 아래가 내려다보인다. 몸을 조금 내밀어야 바로 밑이 보인다.',
    leanLook: '내려다보기', leanNo: '그만두기',
    leanTitle: '난간 너머', leanSub: '바로 밑 거리',
  },
  th: {
    cabYell: [
      'จ่ายมา! เอาเงินฉันคืนมา!',
      'ไอ้ขโมย! หยุดเดี๋ยวนี้!',
      'นั่งรถฟรีคิดว่าเล่น ๆ เหรอ!',
      'แล้วใครจะจ่ายค่าน้ำมัน!',
      'จะเรียกตำรวจแล้วนะ! หยุด!',
      'เงินที่ขับมาทั้งวันนะโว้ย!',
      'ทุกคน คนนี้ขโมย!',
      'จำหน้าได้หมดแล้ว! หนีไปไหนก็เจอ!',
      'ก็เห็นมิเตอร์อยู่ตำตาแล้วนี่!',
      'ไม่มีเงินสดก็จ่ายบัตรมา!',
      'ฉันยังต้องหาเงินส่งค่ากะรถให้ครบนะ!',
      'มีจิตสำนึกบ้างก็หยุด!',
    ],
    cabHurt: ['นี่ตีกันเลยเหรอ?!', 'ขโมยแล้วยังเป็นนักเลงอีก!', 'โอ๊ย! ทำร้ายร่างกาย!', 'ตีแล้วค่าโดยสารจะหายไปเหรอ!'],
    cabDown: ['โอ๊ย… เงินฉัน…', 'ตำรวจ… ใครก็ได้เรียกตำรวจที…', 'โกงค่ารถแล้วยังทำร้ายคนอีก?'],
    leanAsk: 'มองลงไปข้างล่างได้จากราวกั้น ต้องชะโงกตัวออกไปนิดหนึ่งถึงจะเห็นข้างใต้',
    leanLook: 'มองลงไป', leanNo: 'ไม่ดีกว่า',
    leanTitle: 'เหนือราวกั้น', leanSub: 'ถนนข้างใต้',
  },
  en: {
    cabYell: [
      'Pay up! Give me my money!',
      'Thief! Stop right there!',
      'You think riding free is a joke?',
      'Who pays for the gas, huh?!',
      "I'm calling the police! Stop!",
      "That's a whole day behind the wheel!",
      'Everybody, this guy is a thief!',
      "I won’t forget your face! Let’s see where you hide!",
      'You saw the meter running!',
      'No cash? Then pay by card!',
      'I’ve still got to meet my daily quota on this cab!',
      'Have some shame and stop!',
    ],
    cabHurt: ['Now you hit me too?!', 'A thief AND a thug!', 'Ow! That\'s assault!', "Hitting me won't make the fare go away!"],
    cabDown: ['Ugh… my money…', 'Police… somebody call the police…', 'Skip the fare and beat me up too?'],
    leanAsk: 'The street is right below the railing. You have to lean out a little to see straight down.',
    leanLook: 'Look down', leanNo: 'Not now',
    leanTitle: 'Over the railing', leanSub: 'The street right below',
  },
};
