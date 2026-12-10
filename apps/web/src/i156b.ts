// 156차(3): 윤회의 규칙 — 성체로 떨어진다 · 흐릿한 기억(독백) · 휴대전화는 미스 황 하나 · 나라마다 은행 · 윤회 상속세(흰장부회) · 드문 병사
import type { Lang } from './i18n.ts';

export type Illness = 'heart' | 'stroke' | 'aneurysm' | 'lung' | 'stomach' | 'liver' | 'pancreas' | 'colon' | 'leukemia' | 'pneumonia' | 'kidney' | 'dengue' | 'natural';

export interface T156b {
  /** 다시 태어날 때마다 하나 (우주새 상점 바닥에서 눈을 뜬 직후) */
  reborn: string[];
  /** 흰장부회 — 천국에 있는, 현실의 윤회자를 관리하는 비밀 모임 (휴대전화 문자 보낸 이) */
  ledger: string;
  /** 정산 문자: 머리 · 나라별 한 줄({bank} {gross} → 윤회세 {r} · {nat} {t} → {net}) · 꼬리 */
  taxHead: string; taxRow: string; taxRowNoNat: string; taxTail: string;
  natTax: Record<'seoul' | 'bkk' | 'hk', string>;
  bankName: Record<'seoul' | 'bkk' | 'hk', string>;
  /** 은행 창: 이 나라 돈만 찾을 수 있다 · 다른 나라에 맡긴 돈 */
  bankLine: string; bankAbroad: string; bankAbroadSep: string;
  /** 죽음 창: 은행 예금은 남는다 (다시 태어나면 세금을 떼고) */
  deathKept: string;
  /** 병 — 쓰러지기 직전 속엣말 · 죽음의 이유 */
  illFeel: Record<Illness, string>;
  illWhy: Record<Illness, string>;
}

const ko: T156b = {
  reborn: [
    '나는 누구지?',
    '주머니를 뒤져 보니 신분증과 휴대전화가 있다. 하지만 전혀 기억나지 않는다.',
    '또 태어났군.',
    '또 부모가 없군.',
    '흐릿한 기억이 있긴 하다. 하지만 그건 내가 천국과 지옥을 알기 전의 일이야.',
    '남겨진 재산도 없잖아. 그런데 전생의 재산은 있네.',
    '과거에서 시간이 별로 흐르지도 않았어. 이 시스템은 엉터리다.',
    '죽어도 성체로 부활한다.',
    '손등에 무언가 적어 두었던 것 같은데. 지워졌다.',
    '휴대전화에 이름이 하나뿐이다. 미스 황.',
    '거울 속 얼굴이 낯설다. 눈빛만은 어디서 본 것 같은데.',
    '누군가를 찾아야 했던 것 같다. 누구였더라.',
    '신분증의 생일은 오늘이 아니다. 그런데 나는 오늘 태어났다.',
    '긴 꿈을 꾼 것 같다. 아주 뜨겁거나, 아주 하얀.',
    '기억하면 안 된다는 것만은 기억난다.',
    '문자함이 텅 비었다. 누군가와 주고받던 말들이 있었을 텐데.',
    '처음 보는 가게인데 냄새가 익숙하다.',
    '몸이 가볍다. 무언가를 내려놓고 온 것처럼.',
    '아기였던 적은 없다. 눈을 떠 보니 어른이었다.',
    '이번엔 잘 살아 보자. 지난번이 어땠는지는 모르지만.',
    '사진 한 장 없다. 내가 나라는 증거는 이 신분증뿐.',
    '귓가에 종소리가 남아 있다. 어디서 들었더라.',
    '지갑은 비었는데 통장은 살아 있다. 누가 이걸 관리하는 거지?',
    '기억은 사라져도 버릇은 남는다. 손이 저절로 주머니를 더듬는다.',
  ],
  ledger: '흰장부회',
  taxHead: '윤회 상속 정산 — 지난 생의 예금을 이번 생으로 옮겼습니다.',
  taxRow: '{bank} {gross} → 윤회세 10% {r} · {nat} {t} → {net}',
  taxRowNoNat: '{bank} {gross} → 윤회세 10% {r} · {nat} → {net}',
  taxTail: '이 문자는 기억에 남지 않습니다. 발설하지 마십시오.',
  natTax: { seoul: '한국 상속세', bkk: '태국 상속세', hk: '홍콩 상속세 없음' },
  bankName: { seoul: '서울 은행', bkk: '방콕 은행', hk: '홍콩 은행' },
  bankLine: '통장의 돈은 죽어도 남습니다 — 다시 태어나면 윤회 상속세를 떼고. 맡긴 나라의 은행에서만 찾을 수 있습니다.',
  bankAbroad: '다른 나라에 맡긴 돈: {list} (그 나라 은행에서만)',
  bankAbroadSep: ' · ',
  deathKept: '은행 예금 ฿{n}은 남는다. 다시 태어나면 윤회 상속세를 떼고 돌려받는다.',
  illFeel: {
    heart: '가슴이… 갑자기 조여 온다.',
    stroke: '말이 꼬인다. 한쪽 팔에 힘이 없다.',
    aneurysm: '머리가 쪼개질 것 같다.',
    lung: '기침에 피가 섞여 나온다.',
    stomach: '명치가 타는 듯 쓰리다.',
    liver: '요즘 눈 흰자가 누렇게 떴었지.',
    pancreas: '등 깊숙이 통증이 박혀 있다.',
    colon: '배가 뒤틀린다.',
    leukemia: '멍이 자꾸 든다. 몸이 너무 무겁다.',
    pneumonia: '숨이 가쁘다. 열이 끓는다.',
    kidney: '몸이 붓고 숨이 차다.',
    dengue: '뼈마디가 부서질 듯 아프다. 열이 내리지 않는다.',
    natural: '졸음이 쏟아진다. 아주 깊은 졸음이.',
  },
  illWhy: {
    heart: '당신은 심장마비로 사망했습니다.',
    stroke: '당신은 뇌졸중으로 사망했습니다.',
    aneurysm: '당신은 뇌동맥류 파열로 사망했습니다.',
    lung: '당신은 폐암으로 사망했습니다.',
    stomach: '당신은 위암으로 사망했습니다.',
    liver: '당신은 간암으로 사망했습니다.',
    pancreas: '당신은 췌장암으로 사망했습니다.',
    colon: '당신은 대장암으로 사망했습니다.',
    leukemia: '당신은 백혈병으로 사망했습니다.',
    pneumonia: '당신은 폐렴으로 사망했습니다.',
    kidney: '당신은 신부전으로 사망했습니다.',
    dengue: '당신은 뎅기열로 사망했습니다.',
    natural: '당신은 잠든 채 자연사했습니다.',
  },
};

const th: T156b = {
  reborn: [
    'ฉันคือใคร?',
    'ล้วงกระเป๋าดูเจอบัตรประชาชนกับมือถือ แต่จำอะไรไม่ได้เลย',
    'เกิดใหม่อีกแล้วสินะ',
    'ไม่มีพ่อแม่อีกแล้วสินะ',
    'มีความทรงจำเลือนราง แต่นั่นมันก่อนที่ฉันจะรู้จักสวรรค์กับนรก',
    'ไม่มีมรดกตกทอดสักบาท แต่ทรัพย์สินชาติก่อนยังอยู่แฮะ',
    'เวลาแทบไม่ได้ผ่านไปเลย ระบบนี้มั่วชะมัด',
    'ตายแล้วก็ฟื้นมาเป็นผู้ใหญ่',
    'เหมือนเคยเขียนอะไรไว้ที่หลังมือ แต่มันลบไปแล้ว',
    'ในมือถือมีชื่ออยู่ชื่อเดียว มิสหวง',
    'หน้าในกระจกดูแปลกตา แต่แววตาเหมือนเคยเห็นที่ไหน',
    'เหมือนต้องตามหาใครสักคน ใครนะ',
    'วันเกิดในบัตรไม่ใช่วันนี้ แต่ฉันเพิ่งเกิดวันนี้',
    'เหมือนฝันยาวมาก ร้อนจัด หรือไม่ก็ขาวโพลน',
    'จำได้แค่ว่าห้ามจำ',
    'กล่องข้อความว่างเปล่า ทั้งที่น่าจะเคยคุยกับใครไว้',
    'ร้านที่ไม่เคยเห็น แต่กลิ่นคุ้นจมูก',
    'ตัวเบาโหวง เหมือนเพิ่งวางอะไรบางอย่างลง',
    'ไม่เคยเป็นเด็กทารก ลืมตาขึ้นมาก็เป็นผู้ใหญ่แล้ว',
    'ชาตินี้อยู่ให้ดีกว่าเดิมเถอะ ถึงจะไม่รู้ว่าชาติก่อนเป็นยังไง',
    'ไม่มีรูปสักใบ หลักฐานว่าฉันคือฉันมีแค่บัตรใบนี้',
    'เสียงระฆังยังก้องอยู่ข้างหู ได้ยินมาจากไหนนะ',
    'กระเป๋าตังค์ว่าง แต่บัญชียังอยู่ ใครเป็นคนดูแลนะ',
    'ความจำหายไป แต่นิสัยยังอยู่ มือคลำกระเป๋าเองโดยไม่รู้ตัว',
  ],
  ledger: 'สมาคมบัญชีขาว',
  taxHead: 'ชำระมรดกข้ามชาติภพ — ย้ายเงินฝากชาติก่อนมาชาตินี้แล้ว',
  taxRow: '{bank} {gross} → ภาษีเวียนเกิด 10% {r} · {nat} {t} → {net}',
  taxRowNoNat: '{bank} {gross} → ภาษีเวียนเกิด 10% {r} · {nat} → {net}',
  taxTail: 'ข้อความนี้จะไม่อยู่ในความทรงจำ ห้ามเปิดเผย',
  natTax: { seoul: 'ภาษีมรดกเกาหลี', bkk: 'ภาษีมรดกไทย', hk: 'ฮ่องกงไม่มีภาษีมรดก' },
  bankName: { seoul: 'ธนาคารโซล', bkk: 'ธนาคารกรุงเทพ', hk: 'ธนาคารฮ่องกง' },
  bankLine: 'เงินในบัญชียังอยู่แม้ตาย — เกิดใหม่จะถูกหักภาษีเวียนเกิด ถอนได้เฉพาะธนาคารของประเทศที่ฝากไว้',
  bankAbroad: 'เงินที่ฝากไว้ต่างประเทศ: {list} (ถอนได้ที่ธนาคารประเทศนั้นเท่านั้น)',
  bankAbroadSep: ' · ',
  deathKept: 'เงินฝาก ฿{n} ยังอยู่ เกิดใหม่จะได้คืนหลังหักภาษีเวียนเกิด',
  illFeel: {
    heart: 'หน้าอก… บีบรัดขึ้นมากะทันหัน',
    stroke: 'พูดไม่ชัด แขนข้างหนึ่งไม่มีแรง',
    aneurysm: 'หัวเหมือนจะแตก',
    lung: 'ไอออกมาเป็นเลือด',
    stomach: 'ลิ้นปี่แสบเหมือนโดนไฟ',
    liver: 'ช่วงนี้ตาขาวเหลืองอยู่นี่นา',
    pancreas: 'ปวดลึกเข้าไปถึงกลางหลัง',
    colon: 'ท้องบิดไปหมด',
    leukemia: 'ฟกช้ำง่าย ตัวหนักอึ้ง',
    pneumonia: 'หายใจหอบ ไข้ขึ้นสูง',
    kidney: 'ตัวบวม หายใจไม่ทัน',
    dengue: 'ปวดข้อแทบแหลก ไข้ไม่ยอมลด',
    natural: 'ง่วงจัด ง่วงลึกเหลือเกิน',
  },
  illWhy: {
    heart: 'คุณเสียชีวิตด้วยหัวใจวายเฉียบพลัน',
    stroke: 'คุณเสียชีวิตด้วยโรคหลอดเลือดสมอง',
    aneurysm: 'คุณเสียชีวิตจากหลอดเลือดสมองโป่งพองแตก',
    lung: 'คุณเสียชีวิตด้วยมะเร็งปอด',
    stomach: 'คุณเสียชีวิตด้วยมะเร็งกระเพาะอาหาร',
    liver: 'คุณเสียชีวิตด้วยมะเร็งตับ',
    pancreas: 'คุณเสียชีวิตด้วยมะเร็งตับอ่อน',
    colon: 'คุณเสียชีวิตด้วยมะเร็งลำไส้ใหญ่',
    leukemia: 'คุณเสียชีวิตด้วยมะเร็งเม็ดเลือดขาว',
    pneumonia: 'คุณเสียชีวิตด้วยปอดบวม',
    kidney: 'คุณเสียชีวิตด้วยไตวาย',
    dengue: 'คุณเสียชีวิตด้วยไข้เลือดออก',
    natural: 'คุณจากไปอย่างสงบในขณะหลับ',
  },
};

const en: T156b = {
  reborn: [
    'Who am I?',
    'Your pockets hold an ID and a phone. You remember none of it.',
    'Born again, then.',
    'No parents again, then.',
    'There is a faint memory. But it is from before you knew of heaven and hell.',
    'Nothing left to you by anyone. Yet your past life\'s savings are here.',
    'Hardly any time has passed. This system is a joke.',
    'Even in death, you come back fully grown.',
    'You had written something on the back of your hand. It is gone.',
    'One name in your phone. Miss Hwang.',
    'The face in the mirror is a stranger\'s. Only the eyes seem familiar.',
    'You were supposed to find someone. Who?',
    'The birthday on the ID is not today. Yet you were born today.',
    'A long dream. Either very hot, or very white.',
    'All you remember is that you must not remember.',
    'The inbox is empty. There must have been conversations.',
    'A shop you have never seen. A smell you know.',
    'You feel light, as if you set something down.',
    'You were never a baby. You opened your eyes an adult.',
    'Live well this time. Whatever last time was like.',
    'Not one photo. This ID is the only proof you are you.',
    'A bell still rings in your ear. Where did you hear it?',
    'The wallet is empty, but the bank account lives. Who keeps it?',
    'Memory fades; habits stay. Your hand pats your pockets on its own.',
  ],
  ledger: 'The White Ledger',
  taxHead: 'Rebirth estate settlement — your past life\'s savings have been moved to this life.',
  taxRow: '{bank} {gross} → rebirth levy 10% {r} · {nat} {t} → {net}',
  taxRowNoNat: '{bank} {gross} → rebirth levy 10% {r} · {nat} → {net}',
  taxTail: 'You will not remember this message. Do not speak of it.',
  natTax: { seoul: 'Korean inheritance tax', bkk: 'Thai inheritance tax', hk: 'no Hong Kong estate duty' },
  bankName: { seoul: 'Seoul bank', bkk: 'Bangkok bank', hk: 'Hong Kong bank' },
  bankLine: 'Money in the bank survives death, minus the rebirth levy when you are reborn. You can withdraw it only in the country where you deposited it.',
  bankAbroad: 'Held abroad: {list} (withdraw only in that country)',
  bankAbroadSep: ' · ',
  deathKept: '฿{n} remains in the bank. Reborn, you get it back minus the rebirth levy.',
  illFeel: {
    heart: 'Your chest… suddenly tightens.',
    stroke: 'Your words slur. One arm goes weak.',
    aneurysm: 'Your head feels like it will split.',
    lung: 'There is blood in your cough.',
    stomach: 'A burning pain under your ribs.',
    liver: 'The whites of your eyes had been yellow lately.',
    pancreas: 'A deep pain lodged in your back.',
    colon: 'Your gut twists.',
    leukemia: 'Bruises keep appearing. You feel so heavy.',
    pneumonia: 'Short of breath. Burning with fever.',
    kidney: 'You are swollen and breathless.',
    dengue: 'Your joints feel like they are breaking. The fever will not drop.',
    natural: 'A sleepiness pours over you. A very deep one.',
  },
  illWhy: {
    heart: 'You died of a heart attack.',
    stroke: 'You died of a stroke.',
    aneurysm: 'You died of a ruptured brain aneurysm.',
    lung: 'You died of lung cancer.',
    stomach: 'You died of stomach cancer.',
    liver: 'You died of liver cancer.',
    pancreas: 'You died of pancreatic cancer.',
    colon: 'You died of colon cancer.',
    leukemia: 'You died of leukemia.',
    pneumonia: 'You died of pneumonia.',
    kidney: 'You died of kidney failure.',
    dengue: 'You died of dengue fever.',
    natural: 'You died peacefully in your sleep.',
  },
};

export const X156b: Record<Lang, T156b> = { ko, th, en };

/** 156차(3) 상속세 (2026년 각국 법 기준 · 윤회한 자신은 가족이 아니므로 가족 공제 없이)
 *  한국: 과세표준 1억 이하 10% · 5억 20% · 10억 30% · 30억 40% · 초과 50% (누진, 원화로 계산)
 *  태국: 1억 바트를 넘는 부분에만 10% (직계가 아닌 상속인의 세율)
 *  홍콩: 2006년 2월 11일 유산세 폐지 — 0% */
export function nationalTax(city: 'seoul' | 'bkk' | 'hk', baht: number, wonRate: number): number {
  if (baht <= 0) return 0;
  if (city === 'hk') return 0;
  if (city === 'bkk') return Math.max(0, baht - 100_000_000) * 0.1;
  const krw = baht * wonRate;
  const br: [number, number][] = [[100_000_000, 0.1], [500_000_000, 0.2], [1_000_000_000, 0.3], [3_000_000_000, 0.4], [Infinity, 0.5]];
  let tax = 0, lo = 0;
  for (const [hi, r] of br) { if (krw <= lo) break; tax += (Math.min(krw, hi) - lo) * r; lo = hi; }
  return tax / wonRate;
}
/** 윤회세: 흰장부회에 내는 몫 (어느 나라든) */
export const REBIRTH_LEVY = 0.1;
