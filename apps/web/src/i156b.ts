// 156차(3): 윤회의 규칙 — 성체로 떨어진다 · 흐릿한 기억(독백) · 휴대전화는 미스 황 하나 · 나라마다 은행 · 윤회 상속세 · 드문 병사
// 156차(4): 설정 — 환생은 본래 아기로 시작한다. 주인공만 시스템 오류로 '현실로 부활'한다 (원인 불명 · 다른 영혼은 모두 새로 태어난다)
//   환생 시스템은 천국이 설계하고 지옥이 협조한다. 현실은 둘 모두의 영향을 받는 중립 지대.
//   천국에서 → 하계국(환생국과 함께, 5%) · 지옥에서 → 대외국(명부국과 함께, 10%)이 현실 재산을 정산한다
import type { Lang } from './i18n.ts';

export type Illness = 'heart' | 'stroke' | 'aneurysm' | 'lung' | 'stomach' | 'liver' | 'pancreas' | 'colon' | 'leukemia' | 'pneumonia' | 'kidney' | 'dengue' | 'natural' | 'heartfail' | 'sepsis' | 'cirrhosis' | 'diabetes' | 'tb' | 'cholangio'; // 157차: 심부전 · 패혈증 · 간경화 · 당뇨 합병증 · 결핵 · 담관암 (나라마다 많은 병이 다르다)

export interface T156b {
  /** 다시 태어날 때마다 하나 (우주새 상점 바닥에서 눈을 뜬 직후) */
  reborn: string[];
  /** 156차(4) 정산 문자를 보내는 곳: 천국에서 → 하계국(환생국과 함께) · 지옥에서 → 대외국(명부국과 함께) */
  senderHeaven: string; senderHell: string;
  /** 정산 문자: 머리 · 나라별 한 줄({bank} {gross} → 윤회세 {p}% {r} · {nat} {t} → {net}) · 꼬리 */
  taxHead: string; taxRow: string; taxRowNoNat: string; taxTail: string;
  natTax: Record<'seoul' | 'bkk' | 'hk', string>;
  /** 나라 상속세가 0일 때 (태국 1억 바트 이하 · 홍콩) */
  natNone: Record<'seoul' | 'bkk' | 'hk', string>;
  bankName: Record<'seoul' | 'bkk' | 'hk', string>;
  /** 은행 창: 이 나라 돈만 찾을 수 있다 · 다른 나라에 맡긴 돈 */
  bankLine: string; bankAbroad: string; bankAbroadSep: string;
  /** 죽음 창: 은행 예금은 남는다 (다시 태어나면 세금을 떼고) */
  deathKept: string;
  /** 병 — 쓰러지기 직전 속엣말 · 죽음의 이유 */
  illFeel: Record<Illness, string>;
  illWhy: Record<Illness, string>;
  /** 156차(4) 매달 세금: 탭 · 다음 달 예상 · 납부 내역 · 나라별 비교 · 문자 */
  taxTab: string; taxNext: string; taxNextNone: string; taxHist: string; taxHistNone: string;
  taxCmp: string; taxCmpInt: string; taxCmpLife: string; taxCmpFree: string; taxCmpNone: string; taxTotal: string;
  taxSmsHead: string; taxSender: Record<'seoul' | 'bkk' | 'hk', string>;
  taxName: Record<'int' | 'inc' | 'hlt' | 'pen' | 'ss' | 'mpf', Record<'seoul' | 'bkk' | 'hk', string>>;
  taxLineNote: string;
}

const ko: T156b = {
  reborn: [
    '나는 누구지?',
    '주머니를 뒤져 보니 신분증과 휴대전화가 있다. 하지만 전혀 기억나지 않는다.',
    '또 살아났군.',
    '또 부모가 없군.',
    '흐릿한 기억이 있긴 하다. 하지만 그건 내가 천국과 지옥을 알기 전의 일이야.',
    '남겨진 재산도 없잖아. 그런데 전생의 재산은 있네.',
    '과거에서 시간이 별로 흐르지도 않았어. 이 시스템은 엉터리다.',
    '죽어도 성체로 부활한다.',
    '손등에 무언가 적어 두었던 것 같은데. 지워졌다.',
    '휴대전화에 이름이 하나뿐이다. 미스 황.',
    '거울 속 얼굴이 낯설다. 눈빛만은 어디서 본 것 같은데.',
    '누군가를 찾아야 했던 것 같다. 누구였더라.',
    '신분증의 생일은 오늘이 아니다. 그런데 나는 오늘 깨어났다.',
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
    '다른 영혼들은 아기로 다시 태어난다던데. 왜 나만 이 몸 그대로지?',
    '어딘가 고장 났다. 나를 이렇게 돌려보낸 무언가가.',
    '환생이 아니다. 이건 그냥… 되돌아온 거다.',
  ],
  senderHeaven: '하계국',
  senderHell: '대외국',
  taxHead: '윤회 상속 정산 — 지난 생의 예금을 이번 생으로 옮겼습니다.',
  taxRow: '{bank} {gross} → 윤회세 {p}% {r} · {nat} {t} → {net}',
  taxRowNoNat: '{bank} {gross} → 윤회세 {p}% {r} · {nat} → {net}',
  taxTail: '이 문자는 기억에 남지 않습니다. 발설하지 마십시오.',
  natTax: { seoul: '한국 상속세', bkk: '태국 상속세', hk: '홍콩 상속세 없음' },
  natNone: { seoul: '한국 상속세 면제', bkk: '태국 상속세 면제(1억 바트 이하)', hk: '홍콩 상속세 없음' },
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
    heartfail: '몇 걸음에 숨이 턱까지 찬다. 발목이 퉁퉁 부었다.',
    sepsis: '작은 상처였는데. 온몸이 떨리고 열이 끓는다.',
    cirrhosis: '먹은 것도 없는데 배가 불러 온다.',
    diabetes: '아무리 마셔도 목이 마르다. 발끝에 감각이 없다.',
    tb: '기침이 몇 주째 멎지 않는다. 밤마다 식은땀이 흐른다.',
    cholangio: '살갗이 누렇다. 오른쪽 갈비뼈 아래가 묵직하게 아프다.',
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
    heartfail: '당신은 심부전으로 사망했습니다.',
    sepsis: '당신은 패혈증으로 사망했습니다.',
    cirrhosis: '당신은 간경화로 사망했습니다.',
    diabetes: '당신은 당뇨 합병증으로 사망했습니다.',
    tb: '당신은 결핵으로 사망했습니다.',
    cholangio: '당신은 담관암으로 사망했습니다.',
  },
  taxTab: '세금', taxNext: '다음 달 예상 세금', taxNextNone: '다음 달에 낼 세금이 없습니다. (잔고 {x}까지는 면제)', taxHist: '세금 납부 내역', taxHistNone: '아직 낸 세금이 없습니다.',
  taxCmp: '나라별 비교', taxCmpInt: '이자·투자 수익 세금', taxCmpLife: '매달 세금 (잔고)', taxCmpFree: '면제 한도', taxCmpNone: '없음', taxTotal: '합계',
  taxSmsHead: '[{ym}] {bank} 통장에서 세금 {total} 출금', taxSender: { seoul: '국세청', bkk: '태국 국세청', hk: '홍콩 세무국' },
  taxName: {
    int: { seoul: '이자소득세(지방세 포함)', bkk: '이자 원천징수세', hk: '이자 세금' },
    inc: { seoul: '종합소득세 · 지방소득세', bkk: '개인소득세', hk: '급여세' },
    hlt: { seoul: '건강보험료', bkk: '건강보험료', hk: '건강보험료' },
    pen: { seoul: '국민연금', bkk: '연금', hk: '연금' },
    ss: { seoul: '사회보험', bkk: '사회보장기금', hk: '사회보험' },
    mpf: { seoul: '퇴직적립금', bkk: '퇴직적립금', hk: '강제퇴직적립금(MPF)' },
  },
  taxLineNote: '매달 1일 통장에서 그 나라 세금이 한 번에 빠집니다 (문자로 알림). 투자금은 찾을 때 수익에 이자와 같은 세율이 붙습니다.',
};

const th: T156b = {
  reborn: [
    'ฉันคือใคร?',
    'ล้วงกระเป๋าดูเจอบัตรประชาชนกับมือถือ แต่จำอะไรไม่ได้เลย',
    'ฟื้นขึ้นมาอีกแล้วสินะ',
    'ไม่มีพ่อแม่อีกแล้วสินะ',
    'มีความทรงจำเลือนราง แต่นั่นมันก่อนที่ฉันจะรู้จักสวรรค์กับนรก',
    'ไม่มีมรดกตกทอดสักบาท แต่ทรัพย์สินชาติก่อนยังอยู่แฮะ',
    'เวลาแทบไม่ได้ผ่านไปเลย ระบบนี้มั่วชะมัด',
    'ตายแล้วก็ฟื้นมาเป็นผู้ใหญ่',
    'เหมือนเคยเขียนอะไรไว้ที่หลังมือ แต่มันลบไปแล้ว',
    'ในมือถือมีชื่ออยู่ชื่อเดียว มิสหวง',
    'หน้าในกระจกดูแปลกตา แต่แววตาเหมือนเคยเห็นที่ไหน',
    'เหมือนต้องตามหาใครสักคน ใครนะ',
    'วันเกิดในบัตรไม่ใช่วันนี้ แต่ฉันเพิ่งตื่นขึ้นวันนี้',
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
    'ได้ยินว่าวิญญาณอื่นไปเกิดใหม่เป็นทารก ทำไมมีแค่ฉันที่กลับมาในร่างนี้',
    'มีอะไรบางอย่างพังแน่ ๆ สิ่งที่ส่งฉันกลับมาแบบนี้',
    'นี่ไม่ใช่การเกิดใหม่ มันแค่… กลับมา',
  ],
  senderHeaven: 'สำนักโลกเบื้องล่าง',
  senderHell: 'สำนักการต่างประเทศ (นรก)',
  taxHead: 'ชำระมรดกข้ามชาติภพ — ย้ายเงินฝากชาติก่อนมาชาตินี้แล้ว',
  taxRow: '{bank} {gross} → ภาษีเวียนเกิด {p}% {r} · {nat} {t} → {net}',
  taxRowNoNat: '{bank} {gross} → ภาษีเวียนเกิด {p}% {r} · {nat} → {net}',
  taxTail: 'ข้อความนี้จะไม่อยู่ในความทรงจำ ห้ามเปิดเผย',
  natTax: { seoul: 'ภาษีมรดกเกาหลี', bkk: 'ภาษีมรดกไทย', hk: 'ฮ่องกงไม่มีภาษีมรดก' },
  natNone: { seoul: 'ยกเว้นภาษีมรดกเกาหลี', bkk: 'ยกเว้นภาษีมรดกไทย (ไม่เกิน 100 ล้านบาท)', hk: 'ฮ่องกงไม่มีภาษีมรดก' },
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
    heartfail: 'เดินไม่กี่ก้าวก็หอบ ข้อเท้าบวมเป่ง',
    sepsis: 'แค่แผลเล็ก ๆ แท้ ๆ ตัวสั่นไปหมด ไข้ขึ้นสูง',
    cirrhosis: 'ไม่ได้กินอะไรเลย แต่ท้องกลับป่องขึ้นเรื่อย ๆ',
    diabetes: 'ดื่มเท่าไหร่ก็ยังคอแห้ง ปลายเท้าชาไปหมด',
    tb: 'ไอไม่หยุดมาหลายสัปดาห์ เหงื่อเย็นออกทุกคืน',
    cholangio: 'ผิวเหลือง ใต้ชายโครงขวาปวดหน่วง ๆ',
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
    heartfail: 'คุณเสียชีวิตด้วยภาวะหัวใจล้มเหลว',
    sepsis: 'คุณเสียชีวิตด้วยภาวะติดเชื้อในกระแสเลือด',
    cirrhosis: 'คุณเสียชีวิตด้วยโรคตับแข็ง',
    diabetes: 'คุณเสียชีวิตด้วยโรคแทรกซ้อนจากเบาหวาน',
    tb: 'คุณเสียชีวิตด้วยวัณโรค',
    cholangio: 'คุณเสียชีวิตด้วยมะเร็งท่อน้ำดี',
  },
  taxTab: 'ภาษี', taxNext: 'ภาษีที่คาดว่าจะถูกหักเดือนหน้า', taxNextNone: 'เดือนหน้าไม่มีภาษีต้องจ่าย (ยอดไม่เกิน {x} ได้รับยกเว้น)', taxHist: 'ประวัติการเสียภาษี', taxHistNone: 'ยังไม่เคยเสียภาษี',
  taxCmp: 'เทียบแต่ละประเทศ', taxCmpInt: 'ภาษีดอกเบี้ย/กำไรลงทุน', taxCmpLife: 'ภาษีรายเดือน (จากยอดเงิน)', taxCmpFree: 'ยอดยกเว้น', taxCmpNone: 'ไม่มี', taxTotal: 'รวม',
  taxSmsHead: '[{ym}] หักภาษีจากบัญชี{bank} {total}', taxSender: { seoul: 'กรมสรรพากรเกาหลี', bkk: 'กรมสรรพากร', hk: 'กรมสรรพากรฮ่องกง' },
  taxName: {
    int: { seoul: 'ภาษีดอกเบี้ย (รวมภาษีท้องถิ่น)', bkk: 'ภาษีหัก ณ ที่จ่ายดอกเบี้ย', hk: 'ภาษีดอกเบี้ย' },
    inc: { seoul: 'ภาษีเงินได้และภาษีท้องถิ่น', bkk: 'ภาษีเงินได้บุคคลธรรมดา', hk: 'ภาษีเงินเดือน' },
    hlt: { seoul: 'ประกันสุขภาพแห่งชาติ', bkk: 'ประกันสุขภาพ', hk: 'ประกันสุขภาพ' },
    pen: { seoul: 'เงินบำนาญแห่งชาติ', bkk: 'เงินบำนาญ', hk: 'เงินบำนาญ' },
    ss: { seoul: 'ประกันสังคม', bkk: 'ประกันสังคม', hk: 'ประกันสังคม' },
    mpf: { seoul: 'กองทุนเกษียณ', bkk: 'กองทุนเกษียณ', hk: 'กองทุนสำรองเลี้ยงชีพภาคบังคับ (MPF)' },
  },
  taxLineNote: 'ทุกวันที่ 1 ของเดือน ภาษีของประเทศนั้นจะถูกหักจากบัญชีครั้งเดียว (แจ้งทาง SMS) เงินลงทุนจะถูกหักภาษีจากกำไรในอัตราเดียวกับดอกเบี้ยตอนถอน',
};

const en: T156b = {
  reborn: [
    'Who am I?',
    'Your pockets hold an ID and a phone. You remember none of it.',
    'Alive again, then.',
    'No parents again, then.',
    'There is a faint memory. But it is from before you knew of heaven and hell.',
    'Nothing left to you by anyone. Yet your past life\'s savings are here.',
    'Hardly any time has passed. This system is a joke.',
    'Even in death, you come back fully grown.',
    'You had written something on the back of your hand. It is gone.',
    'One name in your phone. Miss Hwang.',
    'The face in the mirror is a stranger\'s. Only the eyes seem familiar.',
    'You were supposed to find someone. Who?',
    'The birthday on the ID is not today. Yet you woke up today.',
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
    'Other souls are reborn as babies, they say. Why do I come back in this same body?',
    'Something is broken. Whatever sent me back like this.',
    'This is not rebirth. I just… came back.',
  ],
  senderHeaven: 'Lower Realms Bureau',
  senderHell: 'Bureau of External Affairs (Hell)',
  taxHead: 'Rebirth estate settlement — your past life\'s savings have been moved to this life.',
  taxRow: '{bank} {gross} → rebirth levy {p}% {r} · {nat} {t} → {net}',
  taxRowNoNat: '{bank} {gross} → rebirth levy {p}% {r} · {nat} → {net}',
  taxTail: 'You will not remember this message. Do not speak of it.',
  natTax: { seoul: 'Korean inheritance tax', bkk: 'Thai inheritance tax', hk: 'no Hong Kong estate duty' },
  natNone: { seoul: 'Korean inheritance tax exempt', bkk: 'Thai inheritance tax exempt (under ฿100M)', hk: 'no Hong Kong estate duty' },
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
    heartfail: 'A few steps and you\'re out of breath. Your ankles have swollen up.',
    sepsis: 'It was only a small cut. Now your whole body shakes with fever.',
    cirrhosis: 'Your belly keeps swelling, though you\'ve eaten nothing.',
    diabetes: 'However much you drink, you\'re still thirsty. Your toes have gone numb.',
    tb: 'The cough hasn\'t stopped in weeks. Cold sweats every night.',
    cholangio: 'Your skin has turned yellow. A dull ache sits under your right ribs.',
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
    heartfail: 'You died of heart failure.',
    sepsis: 'You died of sepsis.',
    cirrhosis: 'You died of cirrhosis of the liver.',
    diabetes: 'You died of complications of diabetes.',
    tb: 'You died of tuberculosis.',
    cholangio: 'You died of bile duct cancer.',
  },
  taxTab: 'Taxes', taxNext: 'Estimated tax next month', taxNextNone: 'No tax due next month (balances up to {x} are exempt).', taxHist: 'Tax payment history', taxHistNone: 'No taxes paid yet.',
  taxCmp: 'By country', taxCmpInt: 'Interest & gains tax', taxCmpLife: 'Monthly tax (balance)', taxCmpFree: 'Exempt up to', taxCmpNone: 'none', taxTotal: 'Total',
  taxSmsHead: '[{ym}] Tax of {total} debited from your {bank} account', taxSender: { seoul: 'Korea National Tax Service', bkk: 'Thai Revenue Department', hk: 'HK Inland Revenue Department' },
  taxName: {
    int: { seoul: 'Interest income tax (incl. local)', bkk: 'Interest withholding tax', hk: 'Interest tax' },
    inc: { seoul: 'Income & local income tax', bkk: 'Personal income tax', hk: 'Salaries tax' },
    hlt: { seoul: 'National Health Insurance', bkk: 'Health insurance', hk: 'Health insurance' },
    pen: { seoul: 'National Pension', bkk: 'Pension', hk: 'Pension' },
    ss: { seoul: 'Social insurance', bkk: 'Social Security Fund', hk: 'Social insurance' },
    mpf: { seoul: 'Retirement fund', bkk: 'Retirement fund', hk: 'Mandatory Provident Fund (MPF)' },
  },
  taxLineNote: 'On the 1st of each month, that country\'s taxes are debited from the account in one go (SMS notice). Investment gains are taxed at the interest rate when you collect them.',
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
/** 윤회세: 천국에서 환생하면 하계국에 5% · 지옥에서 환생하면 대외국에 10% (어느 나라 통장이든) */
export const REBIRTH_LEVY = { heaven: 0.05, hell: 0.1 } as const;
/** 156차(4) 매달 세금 (나라마다 · 통장 잔고에서 한 번에)
 *  이자 세금은 실제 세율: 한국 15.4%(소득세 14% + 지방소득세) · 태국 개인 15% 원천징수 · 홍콩 개인 이자 비과세.
 *  잔고에 붙는 매달 세금은 게임 값 — 세 나라의 실제 조세 부담 순서(한국 > 태국 > 홍콩)를 따른다. 면제 한도 아래는 0 */
export type TaxKey = 'int' | 'inc' | 'hlt' | 'pen' | 'ss' | 'mpf';
export const TAX: Record<'seoul' | 'bkk' | 'hk', { int: number; exemptLocal: number; life: [TaxKey, number][] }> = {
  seoul: { int: 0.154, exemptLocal: 1_000_000, life: [['inc', 0.0025], ['hlt', 0.0015], ['pen', 0.001]] },
  bkk: { int: 0.15, exemptLocal: 20_000, life: [['inc', 0.002], ['ss', 0.001]] },
  hk: { int: 0, exemptLocal: 5_000, life: [['inc', 0.0012], ['mpf', 0.0008]] },
};
