// 130차 글자: 단품 팔기 확인 · 왕자의 독백 · 층주/필드 보스 채널 잠금 · 놀이공원 울타리
import type { Lang } from './i18n.ts';

type Verb = 'buy' | 'sell' | 'store' | 'take' | 'discard';

interface Tx130 {
  /** 하나뿐일 때 창 제목 (몇 개 대신) — 물음은 대화창이 한다 (같은 말을 두 번 보이지 않게) */
  qtyOne: Record<Verb, string>;
  /** 하나뿐일 때 대화창의 물음 ({item}) */
  qtyOneAsk: Record<Verb, string>;
  /** 천국의 왕자: 가까이 가면 혼자 하는 말 (머리 위 말풍선) */
  princeMono: string[];
  /** 왕자가 섬 끝에서 뛰어내릴 때 */
  princeLeap: string;
  /** 같은 보스를 다른 채널에서 다시 잡았을 때 — 보상 없음 */
  bossNoReward: string;
  /** 프로필을 받아 오는 동안 */
  profLoading: string;
  /** 층주를 부르는 말 ({n} = 층) */
  floorBossWord: string;
  /** 채널을 옮길 때: 이 구역 보스의 몫은 이미 받았다 ({boss} · {m} = 풀리기까지 분) */
  bossLockNote: string;
}

export const X130: Record<Lang, Tx130> = {
  ko: {
    qtyOne: { buy: '사기 확인', sell: '팔기 확인', store: '맡기기 확인', take: '찾기 확인', discard: '버리기 확인' },
    qtyOneAsk: { buy: '{item}, 살까요?', sell: '{item}, 정말 팔까요?', store: '{item}, 맡길까요?', take: '{item}, 찾아갈까요?', discard: '{item}, 버릴까요?' },
    princeMono: [
      '…여기서 보면 도시가 손바닥만 하다.',
      '제비야, 너는 남쪽으로 가지 않았구나.',
      '내 눈에 박혔던 사파이어는 어디로 갔을까.',
      '납으로 된 심장은, 깨져도 소리가 작다.',
      '저 아래 누군가 아직 울고 있다.',
      '한 번만 더 내려가 보자.',
    ],
    princeLeap: '왕자가 섬 끝을 박차고 하늘로 뛰어내렸다.',
    bossNoReward: '이번 주기에 이미 {boss}의 몫을 받았다 — 이번엔 아무것도 떨어지지 않는다.',
    profLoading: '불러오는 중…',
    floorBossWord: '{n}층 층주',
    bossLockNote: '{boss}의 몫은 이번 주기에 이미 받았습니다 — 다른 채널에서 잡아도 보상이 없습니다 ({m}분 뒤 풀림).',
  },
  th: {
    qtyOne: { buy: 'ยืนยันการซื้อ', sell: 'ยืนยันการขาย', store: 'ยืนยันการฝาก', take: 'ยืนยันการรับคืน', discard: 'ยืนยันการทิ้ง' },
    qtyOneAsk: { buy: '{item} จะซื้อไหมคะ?', sell: '{item} จะขายจริง ๆ ไหมคะ?', store: '{item} จะฝากไว้ไหมคะ?', take: '{item} จะรับคืนไหมคะ?', discard: '{item} จะทิ้งไหมคะ?' },
    princeMono: [
      '…มองจากตรงนี้ เมืองเล็กเท่าฝ่ามือ',
      'นกนางแอ่น เจ้าไม่ได้บินลงใต้สินะ',
      'ไพลินที่เคยฝังอยู่ในตาข้า หายไปไหนแล้ว',
      'หัวใจตะกั่ว ต่อให้แตกก็เสียงเบา',
      'ข้างล่างนั่น ยังมีใครบางคนร้องไห้อยู่',
      'ลงไปอีกสักครั้งเถอะ',
    ],
    princeLeap: 'เจ้าชายถีบตัวจากขอบเกาะ แล้วกระโดดลงสู่ท้องฟ้า',
    bossNoReward: 'รอบนี้คุณได้ส่วนของ {boss} ไปแล้ว — ครั้งนี้ไม่มีอะไรตกลงมา',
    profLoading: 'กำลังโหลด…',
    floorBossWord: 'เจ้าชั้น {n}',
    bossLockNote: 'รอบนี้คุณได้ส่วนของ {boss} ไปแล้ว — ล้มในแชนแนลอื่นก็ไม่ได้รางวัล (ปลดล็อกใน {m} นาที)',
  },
  en: {
    qtyOne: { buy: 'Confirm purchase', sell: 'Confirm sale', store: 'Confirm storage', take: 'Confirm pickup', discard: 'Confirm discard' },
    qtyOneAsk: { buy: 'Buy the {item}?', sell: 'Really sell the {item}?', store: 'Leave the {item} here?', take: 'Take the {item} back?', discard: 'Throw away the {item}?' },
    princeMono: [
      '…From here the city fits in my palm.',
      'Swallow, you never did fly south.',
      'Where did the sapphires in my eyes go?',
      'A heart of lead makes so little sound when it breaks.',
      'Someone down there is still crying.',
      'Just once more. Let us go down.',
    ],
    princeLeap: 'The prince kicks off the edge of the isle and leaps into the sky.',
    bossNoReward: 'You already took your share of {boss} this cycle — nothing drops this time.',
    profLoading: 'Loading…',
    floorBossWord: 'Lord of Floor {n}',
    bossLockNote: 'You already took your share of {boss} this cycle — killing it in another channel gives no reward (unlocks in {m} min).',
  },
};
