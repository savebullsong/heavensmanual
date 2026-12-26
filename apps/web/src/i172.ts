/**
 * 172차 — 호스텔(2층 침대 다인실) · 보석 가게(현실 장신구)
 */
import type { Lang } from './i18n.ts';
import { WON_RATE, HKD_RATE, EUR_RATE, USD_RATE, AED_RATE } from './items.ts';

export interface T172 {
  /** 호스텔 안내 데스크 아래 줄 */
  hostelSub: string;
  /** 침대 하나 빌려 자기 ({p} = 값) */
  hostelSleep: string;
  /** 다인실에서 잠드는 장면의 한 줄 */
  hostelDream: string[];
  /** 보석 가게 주인의 한마디 (가게 창 위) */
  storeJewel: string;
}

export const X172: Record<Lang, T172> = {
  ko: {
    hostelSub: '다인실 침대 한 칸 · 사물함은 공짜',
    hostelSleep: '침대 한 칸 빌려 자기 ({p})',
    hostelDream: [
      '위 칸에서 누가 뒤척일 때마다 침대가 흔들렸다. 그래도 눈을 감으니 금방이었다.',
      '건너편 침대에서 낯선 나라 말로 잠꼬대가 들렸다. 이상하게 마음이 놓였다.',
      '새벽에 누군가 조용히 배낭을 싸서 나갔다. 문 닫히는 소리를 들으며 다시 잠들었다.',
      '코 고는 소리가 넷. 세다가 잠들었다.',
    ],
    storeJewel: '금은 녹여도 금이에요. 사람 마음보다 오래가죠.',
  },
  th: {
    hostelSub: 'เตียงหนึ่งที่ในห้องรวม · ล็อกเกอร์ใช้ฟรี',
    hostelSleep: 'เช่าเตียงนอนหนึ่งที่ ({p})',
    hostelDream: [
      'ทุกครั้งที่คนชั้นบนพลิกตัว เตียงก็โยกไปมา แต่พอหลับตาก็หลับไปในไม่ช้า',
      'เตียงฝั่งตรงข้ามมีคนละเมอเป็นภาษาที่ไม่รู้จัก แปลกดีที่ฟังแล้วกลับรู้สึกสบายใจ',
      'ตอนเช้ามืดมีใครสักคนเก็บเป้เงียบๆ แล้วออกไป ได้ยินเสียงประตูปิดแล้วก็หลับต่อ',
      'เสียงกรนสี่เสียง นับไปนับมาก็หลับไป',
    ],
    storeJewel: 'ทองหลอมแล้วก็ยังเป็นทอง อยู่ได้นานกว่าใจคนอีก',
  },
  en: {
    hostelSub: 'One bed in the dorm · Lockers are free',
    hostelSleep: 'Rent a bed for the night ({p})',
    hostelDream: [
      'The bed shook every time the person in the top bunk turned over. Still, you fell asleep almost as soon as you closed your eyes.',
      'Across the room someone talked in their sleep, in a language you don’t know. Oddly, it was soothing.',
      'Before dawn someone packed a backpack in silence and left. You fell asleep again to the door clicking shut.',
      'Four people snoring. You fell asleep counting them.',
    ],
    storeJewel: 'Gold melted down is still gold. It outlasts a heart.',
  },
};

/** 호스텔 다인실 침대 하룻밤 값 (바트로 적고 도시 돈으로 바꿔 보인다 — 도시 돈으로 딱 떨어지게): 방콕 ฿350 · 서울 ₩26,000 · 홍콩 HK$210 · 파리 €34 (호텔은 어디서나 ฿1,500) */
export const HOSTEL_FEE: Record<'bkk' | 'seoul' | 'hk' | 'paris' | 'nyc' | 'dubai' | 'baba', number> = { bkk: 350, seoul: 26000 / WON_RATE, hk: 210 / HKD_RATE, paris: 34 / EUR_RATE, nyc: 68 / USD_RATE, dubai: 110 / AED_RATE, baba: 12 / USD_RATE }; // 230차 마리나 다인실 AED 95 안팎 + 관광세 AED 15 // 187차 뉴욕 다인실 $68
