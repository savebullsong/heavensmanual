/**
 * 231차: 화살이 떨어지면 주먹으로 (나 · 마귀 권속) — 짧은 말들
 */
import type { Lang } from './i18n.ts';

export interface T231 {
  /** 내 화살 · 탄이 떨어져 주먹으로 바꿀 때 */
  fistArrows: string; fistAmmo: string;
  /** 마귀: 화살이 떨어져 활을 내릴 때 · 다시 활을 들 때 */
  magwiFist: string[]; magwiBow: string[];
}

export const X231: Record<Lang, T231> = {
  ko: {
    fistArrows: '화살이 떨어졌다. 활을 내리고 주먹을 쥔다.',
    fistAmmo: '탄이 떨어졌다. 총을 내리고 주먹을 쥔다.',
    magwiFist: [
      '화살이 없어요. …주먹이라도 쓸게요.',
      '시위가 비었어요. 천궁대에선 이런 거 안 배웠는데.',
      '활은 잠깐 등에 걸게요. 손은 아직 있으니까.',
      '화살 좀 채워 주세요. 그때까진 이걸로 버틸게요.',
      '천사가 주먹질이라니. 보는 사람 없죠?',
      '쏠 게 없으면 다가가면 돼요. 조금 무섭지만.',
    ],
    magwiBow: [
      '화살이다. 이제야 숨이 쉬어져요.',
      '다시 쏠게요. 주먹은 아파요.',
      '시위가 다시 팽팽해졌어요.',
      '고마워요. 손가락 마디가 다 까졌었거든요.',
    ],
  },
  th: {
    fistArrows: 'ลูกธนูหมดแล้ว ลดคันธนูลงแล้วกำหมัดแทน',
    fistAmmo: 'กระสุนหมดแล้ว ลดปืนลงแล้วกำหมัดแทน',
    magwiFist: [
      'ลูกธนูหมดแล้วค่ะ …ขอใช้หมัดไปก่อนนะคะ',
      'ไม่มีลูกธนูบนสายเลยค่ะ กองธนูสวรรค์ไม่เคยสอนให้รับมือเรื่องแบบนี้เลย',
      'ขอสะพายธนูไว้ก่อนนะคะ มือยังอยู่ครบ',
      'ช่วยเติมลูกธนูให้หน่อยค่ะ ระหว่างนี้จะสู้ด้วยมือไปก่อน',
      'เทวดาต่อยคนเนี่ยนะ ไม่มีใครเห็นใช่ไหมคะ',
      'ไม่มีอะไรจะยิงก็เข้าไปใกล้ ๆ ก็ได้ค่ะ ถึงจะน่ากลัวหน่อย',
    ],
    magwiBow: [
      'ลูกธนูมาแล้ว ค่อยหายใจออกหน่อยค่ะ',
      'กลับมายิงแล้วนะคะ ต่อยมันเจ็บมือ',
      'สายธนูตึงอีกครั้งแล้วค่ะ',
      'ขอบคุณค่ะ ข้อนิ้วถลอกไปหมดแล้ว',
    ],
  },
  en: {
    fistArrows: 'Out of arrows. You lower the bow and make a fist.',
    fistAmmo: 'Out of rounds. You lower the gun and make a fist.',
    magwiFist: [
      'No arrows left. …I’ll use my fists for now.',
      'No arrow left to nock. They never taught us what to do about that in the Sky Archers.',
      'I’ll sling the bow for a moment. I still have hands.',
      'Fill my quiver when you can. I’ll hold on with these till then.',
      'An angel throwing punches. Nobody’s watching, right?',
      'If there’s nothing to shoot, I’ll just get closer. It’s a little scary.',
    ],
    magwiBow: [
      'Arrows. I can finally breathe.',
      'Back to shooting. Punching hurts.',
      'The string’s taut again.',
      'Thank you. My knuckles were all scraped.',
    ],
  },
};
