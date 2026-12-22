/**
 * 279차(긴급 · 무게) 글자: 테카 외골격 남은 날 · 가방 하나만 · 경호 회사 테메나크 전투 가방 · 마피아 사무실 가방 · 넝마장수의 큰 자루
 */
import type { Lang } from './i18n.ts';

export interface T279W {
  exoLeft: string; exoOn: string;
  /** 무게 줄을 눌렀을 때 (어디서 늘었나) */
  capNote: string; capBag: string; capCart: string; capExo: string; capNone: string;
  /** 테메나크 접수대 */
  tmDesk: string; tmHi: string[]; tmHire: string; tmBags: string; tmBye: string;
  tmBagTitle: string; tmBagLine: string[];
  /** 마피아 사무실 */
  mfBags: string; mfBagTitle: string; mfBagLine: string[];
  /** 산 뒤 (가방은 하나만) */
  bagOne: string;
}

export const X279W: Record<Lang, T279W> = {
  ko: {
    exoLeft: '걸친 외골격 {d}일 남음', exoOn: '외골격이 {d}일 동안 무게를 받쳐 준다.',
    capNote: '무게 한도 {m}kg', capBag: '가방 +{n}kg', capCart: '수레 +{n}kg', capExo: '테카 외골격 +{n}kg ({d}일)', capNone: '가방 · 외골격 없음',
    tmDesk: '테메나크 접수대',
    tmHi: ['테메나크입니다. 경호 계약이세요, 장비세요?', '어서 오세요. 오늘은 사람을 구하세요, 짐을 지실 걸 구하세요?', '테메나크 접수대입니다. 계약서는 여기, 장비 진열장은 저쪽이에요.'],
    tmHire: '경호원 계약', tmBags: '전투 가방 보기', tmBye: '나가기',
    tmBagTitle: '테메나크 · 전투 가방',
    tmBagLine: ['현장 요원들이 실제로 메는 것과 같은 규격입니다. 무게는 등판이 받아요.', '싸게는 안 팝니다. 대신 한 번 메면 쉽게 안 끊어져요.', '여러 개 사셔도 등에는 하나만 메실 수 있어요. 제일 큰 걸로 고르세요.'],
    mfBags: '가방 보기',
    mfBagTitle: '사무실 · 가방',
    mfBagLine: ['물건 나르는 애들이 쓰는 거야. 값은 묻지 말고.', '바닥이 두 겹이지. 세관 개들이 코를 대도 몰라.', '하나만 메. 둘 메고 다니면 눈에 띄어.'],
    bagOne: '가방은 여럿 지녀도 가장 큰 하나만 무게를 받쳐 준다.',
  },
  th: {
    exoLeft: 'โครงเสริมที่สวมเหลือ {d} วัน', exoOn: 'โครงเสริมจะช่วยรับน้ำหนักไป {d} วัน',
    capNote: 'รับน้ำหนักได้ {m}kg', capBag: 'กระเป๋า +{n}kg', capCart: 'รถเข็น +{n}kg', capExo: 'โครงเสริมเทกา +{n}kg ({d} วัน)', capNone: 'ไม่มีกระเป๋า · โครงเสริม',
    tmDesk: 'เคาน์เตอร์เทเมนาร์ก',
    tmHi: ['เทเมนาร์กค่ะ มาทำสัญญาบอดี้การ์ด หรือมาดูอุปกรณ์คะ', 'ยินดีต้อนรับค่ะ วันนี้หาคน หรือหาอะไรไว้แบกของคะ', 'เคาน์เตอร์เทเมนาร์กค่ะ สัญญาอยู่ตรงนี้ ตู้อุปกรณ์อยู่ทางโน้นค่ะ'],
    tmHire: 'ทำสัญญาบอดี้การ์ด', tmBags: 'ดูกระเป๋ายุทธวิธี', tmBye: 'ออกไป',
    tmBagTitle: 'เทเมนาร์ก · กระเป๋ายุทธวิธี',
    tmBagLine: ['สเปกเดียวกับที่เจ้าหน้าที่ภาคสนามของเราใช้จริงค่ะ แผ่นหลังช่วยรับน้ำหนัก', 'ไม่ขายถูกค่ะ แต่สะพายแล้วไม่ขาดง่าย ๆ', 'ซื้อหลายใบก็สะพายได้ทีละใบนะคะ เลือกใบที่ใหญ่ที่สุดค่ะ'],
    mfBags: 'ดูกระเป๋า',
    mfBagTitle: 'ออฟฟิศ · กระเป๋า',
    mfBagLine: ['ของที่พวกขนของใช้กัน ไม่ต้องถามราคา', 'ก้นสองชั้น หมาศุลกากรดมก็ไม่รู้', 'สะพายใบเดียวพอ สะพายสองใบเดินไปมามันสะดุดตา'],
    bagOne: 'มีกระเป๋าหลายใบ ก็ช่วยรับน้ำหนักได้แค่ใบที่ใหญ่ที่สุด',
  },
  en: {
    exoLeft: 'Exoskeleton on · {d} days left', exoOn: 'The exoskeleton will take the weight for {d} days.',
    capNote: 'Carry limit {m}kg', capBag: 'Bag +{n}kg', capCart: 'Cart +{n}kg', capExo: 'Teka exoskeleton +{n}kg ({d} days)', capNone: 'No bag · no exoskeleton',
    tmDesk: 'Temenark front desk',
    tmHi: ['Temenark. Here for a protection contract, or for gear?', 'Welcome. Looking for people today, or for something to carry your load?', 'Temenark front desk. Contracts are here; the gear case is over there.'],
    tmHire: 'Hire a bodyguard', tmBags: 'Combat bags', tmBye: 'Leave',
    tmBagTitle: 'Temenark · Combat bags',
    tmBagLine: ['Same spec our field agents carry. The back panel takes the weight.', 'We don’t sell cheap. But once it’s on, it doesn’t give.', 'Buy as many as you like — you can only wear one. Pick the biggest.'],
    mfBags: 'Look at bags',
    mfBagTitle: 'The office · Bags',
    mfBagLine: ['What our runners use. Don’t ask the price.', 'Double bottom. Customs dogs can stick their noses right in and find nothing.', 'Carry one. Two and you start getting looked at.'],
    bagOne: 'Carry as many bags as you like — only the biggest one takes the weight.',
  },
};
