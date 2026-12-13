// 190차 글자: 파리(유로) · 뉴욕(달러) 은행 — 금리 나라 이름 · 통장을 옮겨 준 문자 · 은행 창구 한마디
import type { Lang } from './i18n.ts';

export interface T190 {
  /** 은행 금리 줄의 나라 ('{c} 기준금리') */
  rateC: { fr: string; us: string };
  /** 업데이트 뒤 처음 한 번: 들고 온 통장을 이 도시 은행으로 옮겼다 ({from} 옛 은행 · {bal} 잔고 · {r} 연 금리) */
  migSms: { paris: string[]; nyc: string[] };
  /** 이관 문자 끝에 늘 붙는 상속세 안내 (다시 태어날 때의 그 나라 상속세) */
  migTail: { paris: string; nyc: string };
  /** 은행 창구에 들어설 때 그 도시 은행원 한마디 (bankLine 앞에 붙는다) */
  teller: { paris: string[]; nyc: string[] };
}

const ko: T190 = {
  rateC: { fr: '유로존', us: '미국' },
  migSms: {
    paris: [
      '[파리 은행] 샹젤리제 지점이 문을 열었습니다. 들고 다니시던 {from} 통장은 오늘부로 이곳 계좌로 옮겨 드렸습니다 — 잔고 {bal}. 이자는 유로존 기준금리(연 {r}%)로, 세금은 프랑스 법을 따릅니다. 창구에서 커피 한 잔 대접하겠습니다.',
      '[파리 은행] 오래 기다리셨습니다. {from} 통장을 파리 계좌로 이관했습니다 — 잔고 {bal}. 앞으로는 유로로 맡기고 찾으시면 됩니다. 이자 연 {r}%, 세금은 매달 1일 프랑스 국세청이 떼어 갑니다.',
    ],
    nyc: [
      '[뉴욕 은행] Welcome to New York. 유니언스퀘어 지점이 문을 열어, 들고 오신 {from} 통장을 이곳 계좌로 옮겨 드렸습니다 — 잔고 {bal}. 이자는 미국 기준금리(연 {r}%), 세금은 연방 · 뉴욕주 · 뉴욕시 몫이 따로 붙습니다.',
      '[뉴욕 은행] 계좌 이관 완료 — {from} → 뉴욕, 잔고 {bal}. 이제 달러로 맡기고 찾으세요. 연 {r}%. 4월 15일만 기억하시면 됩니다(농담입니다, 세금은 매달 1일 저희가 알아서 뗍니다).',
    ],
  },
  migTail: {
    paris: ' 덧붙여, 다시 태어날 때 떼는 상속세도 이제 프랑스 법을 따릅니다 — 남남 상속이라 €1,594를 넘는 몫의 60%. 큰돈은 고국 은행에 두셔도 괜찮습니다.',
    nyc: ' 다시 태어날 때의 상속세는 뉴욕주 면제 한도($7,350,000) 아래라면 붙지 않습니다.',
  },
  teller: {
    paris: [
      'Bonjour. 번호표는 저기, 서두르실 것 없습니다 — 파리에서 은행 일은 원래 천천히 합니다.',
      '유로로 맡기시겠어요, 찾으시겠어요? 점심시간(12시~14시)이 아니라 다행이네요.',
      '프랑스는 세금이 높다고들 하죠. 대신 거리의 가로수도, 센 강의 다리도 그 돈으로 서 있답니다.',
      '창구 뒤 액자는 1900년 만국박람회 때 사진이에요. 이 건물은 그보다 몇 해 젊습니다.',
      '통장에 돈이 붙어 있으면 매달 1일에 사회보장세가 먼저 다녀갑니다. 미리 말씀드려야 마음이 편하죠.',
    ],
    nyc: [
      'Next! — 아, 실례했습니다. 여기선 다들 바빠서 말이 먼저 튀어나와요. 무엇을 도와드릴까요?',
      '달러로 맡기시면 미국 기준금리를 그대로 드립니다. 연준이 올리면 저희도 올립니다 — 정직하게.',
      '세금은 세 번 붙습니다. 연방, 주, 시. 뉴욕에 사는 값이죠.',
      '현금을 그렇게 들고 다니시면 14번가에서 금방 가벼워집니다. 맡기세요.',
      '잔돈은 팁으로 두셔도 됩니다 — 농담입니다. 은행은 팁을 받지 않습니다. 아직은요.',
    ],
  },
};

const th: T190 = {
  rateC: { fr: 'ยูโรโซน', us: 'สหรัฐฯ' },
  migSms: {
    paris: [
      '[ธนาคารปารีส] สาขาฌ็องเซลีเซเปิดแล้ว บัญชี{from}ที่คุณถือมาได้ย้ายมาเป็นบัญชีที่นี่ตั้งแต่วันนี้ — ยอดคงเหลือ {bal} ดอกเบี้ยตามอัตรานโยบายยูโรโซน (ปีละ {r}%) ภาษีเป็นไปตามกฎหมายฝรั่งเศส แวะมาดื่มกาแฟที่เคาน์เตอร์ได้นะคะ',
      '[ธนาคารปารีส] ขอบคุณที่รอค่ะ ย้ายบัญชี{from}มาเป็นบัญชีปารีสเรียบร้อย — ยอด {bal} ต่อจากนี้ฝากถอนเป็นยูโรได้เลย ดอกเบี้ยปีละ {r}% ภาษีหักทุกวันที่ 1 โดยกรมสรรพากรฝรั่งเศส',
    ],
    nyc: [
      '[ธนาคารนิวยอร์ก] Welcome to New York. สาขายูเนียนสแควร์เปิดแล้ว ย้ายบัญชี{from}ที่คุณถือมาเป็นบัญชีที่นี่ให้แล้ว — ยอด {bal} ดอกเบี้ยตามอัตรานโยบายสหรัฐฯ (ปีละ {r}%) ภาษีแยกเป็นของรัฐบาลกลาง รัฐนิวยอร์ก และนครนิวยอร์ก',
      '[ธนาคารนิวยอร์ก] ย้ายบัญชีเสร็จแล้ว — {from} → นิวยอร์ก ยอด {bal} ต่อจากนี้ฝากถอนเป็นดอลลาร์ ปีละ {r}% จำแค่วันที่ 15 เมษายนก็พอ (ล้อเล่นค่ะ ภาษีเราหักให้ทุกวันที่ 1)',
    ],
  },
  migTail: {
    paris: ' อนึ่ง ภาษีมรดกตอนเกิดใหม่ก็เป็นไปตามกฎหมายฝรั่งเศสแล้ว — เป็นการรับมรดกระหว่างคนนอกครอบครัว จึงเก็บ 60% ของส่วนที่เกิน €1,594 เงินก้อนใหญ่จะฝากไว้ที่ธนาคารบ้านเกิดก็ได้นะคะ',
    nyc: ' ภาษีมรดกตอนเกิดใหม่จะไม่เก็บ หากไม่เกินวงเงินยกเว้นของรัฐนิวยอร์ก ($7,350,000)',
  },
  teller: {
    paris: [
      'Bonjour ค่ะ บัตรคิวอยู่ตรงนั้น ไม่ต้องรีบนะคะ งานธนาคารที่ปารีสทำกันช้า ๆ อยู่แล้ว',
      'จะฝากหรือถอนเป็นยูโรคะ? โชคดีที่ไม่ใช่เวลาพักเที่ยง (12–14 น.)',
      'ใคร ๆ ก็ว่าภาษีฝรั่งเศสสูง แต่ต้นไม้ริมถนนกับสะพานแม่น้ำแซนก็ตั้งอยู่ได้ด้วยเงินนั้นแหละค่ะ',
      'รูปในกรอบหลังเคาน์เตอร์ถ่ายตอนงานเอกซ์โปปี 1900 ค่ะ ตึกนี้อายุน้อยกว่านั้นไม่กี่ปี',
      'ถ้ามีเงินในบัญชี ทุกวันที่ 1 เงินสมทบสังคมจะมาก่อนเสมอ บอกไว้ก่อนจะได้สบายใจค่ะ',
    ],
    nyc: [
      'Next! — อ้อ ขอโทษครับ ที่นี่ทุกคนรีบ เลยหลุดปากไปก่อน ให้ช่วยอะไรดีครับ',
      'ฝากเป็นดอลลาร์ได้ดอกเบี้ยตามอัตรานโยบายสหรัฐฯ เลยครับ เฟดขึ้น เราก็ขึ้น — ตรงไปตรงมา',
      'ภาษีมาสามชั้นครับ รัฐบาลกลาง รัฐ แล้วก็นคร ค่าอยู่นิวยอร์กครับ',
      'พกเงินสดเยอะขนาดนั้น เดินถนน 14 แป๊บเดียวก็เบาตัวครับ ฝากไว้ดีกว่า',
      'เศษเงินทิ้งไว้เป็นทิปก็ได้ — ล้อเล่นครับ ธนาคารไม่รับทิป ยังไม่รับ',
    ],
  },
};

const en: T190 = {
  rateC: { fr: 'Eurozone', us: 'US' },
  migSms: {
    paris: [
      '[Paris bank] Our Champs-Élysées branch is open. As of today the {from} account you carried here has been moved to an account with us — balance {bal}. Interest follows the Eurozone policy rate ({r}% a year); taxes follow French law. Coffee is on us at the counter.',
      '[Paris bank] Thank you for waiting. Your {from} account has been transferred to Paris — balance {bal}. Deposit and withdraw in euros from now on. {r}% a year; the French tax office takes its share on the 1st of each month.',
    ],
    nyc: [
      '[New York bank] Welcome to New York. Our Union Square branch is open and the {from} account you brought has been moved here — balance {bal}. Interest follows the US policy rate ({r}% a year); federal, state and city taxes are charged separately.',
      '[New York bank] Account transfer complete — {from} → New York, balance {bal}. Dollars from now on. {r}% a year. Just remember April 15th (kidding — we take the taxes on the 1st of every month).',
    ],
  },
  migTail: {
    paris: ' Note that the inheritance tax taken when you are reborn now follows French law too — as an heir outside the family, 60% of anything over €1,594. You may prefer to keep large sums in your home bank.',
    nyc: ' No estate tax is taken at rebirth below New York\'s exemption ($7,350,000).',
  },
  teller: {
    paris: [
      'Bonjour. Tickets are over there — no need to hurry. Banking in Paris is meant to be slow.',
      'Depositing or withdrawing euros? Lucky you came outside the lunch break (12 to 2).',
      'People say French taxes are high. They also keep the plane trees and the Seine bridges standing.',
      'The photo behind the counter is from the 1900 World Expo. This building is a few years younger.',
      'If there is money in the account, social levies come first on the 1st of every month. Better you hear it now.',
    ],
    nyc: [
      'Next! — oh, sorry. Everyone is in a hurry here; it slips out first. What can I do for you?',
      'Deposit dollars and you get the US policy rate, straight. The Fed goes up, we go up.',
      'Taxes come three times here: federal, state, city. The price of living in New York.',
      'Carry that much cash down 14th Street and you will be lighter by the corner. Leave it with us.',
      'You can leave the change as a tip — kidding. Banks do not take tips. Not yet.',
    ],
  },
};

export const X190: Record<Lang, T190> = { ko, th, en };
