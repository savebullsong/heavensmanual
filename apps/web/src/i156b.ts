// 156차(3): 윤회의 규칙 — 성체로 떨어진다 · 흐릿한 기억(독백) · 휴대전화는 미스 황 하나 · 나라마다 은행 · 윤회 상속세 · 드문 병사
// 156차(4): 설정 — 환생은 본래 아기로 시작한다. 주인공만 시스템 오류로 '현실로 부활'한다 (원인 불명 · 다른 영혼은 모두 새로 태어난다)
//   환생 시스템은 천국이 설계하고 지옥이 협조한다. 현실은 둘 모두의 영향을 받는 중립 지대.
//   천국에서 → 하계국(환생국과 함께, 5%) · 지옥에서 → 대외국(명부국과 함께, 10%)이 현실 재산을 정산한다
import type { Lang } from './i18n.ts';
import { X311 } from './i311.ts'; // 311차 바바오요
import { ecInherit, ecYear } from './ec315.ts'; // 315차
import { nycInterest, nyExempt, usExempt } from './year342.ts'; // 342차 해마다 바뀌는 값
import { EUR_RATE, USD_RATE } from './items.ts';
/** 190차: 은행이 있는 도시 (파리 · 뉴욕 추가) */
type BC = 'seoul' | 'bkk' | 'hk' | 'paris' | 'nyc' | 'dubai' | 'baba'; // 230차 두바이

export type Illness = 'heart' | 'stroke' | 'aneurysm' | 'lung' | 'stomach' | 'liver' | 'pancreas' | 'colon' | 'leukemia' | 'pneumonia' | 'kidney' | 'dengue' | 'natural' | 'heartfail' | 'sepsis' | 'cirrhosis' | 'diabetes' | 'tb' | 'cholangio'; // 157차: 심부전 · 패혈증 · 간경화 · 당뇨 합병증 · 결핵 · 담관암 (나라마다 많은 병이 다르다)

export interface T156b {
  /** 다시 태어날 때마다 하나 (우주새 상점 바닥에서 눈을 뜬 직후) */
  reborn: string[];
  /** 156차(4) 정산 문자를 보내는 곳: 천국에서 → 하계국(환생국과 함께) · 지옥에서 → 대외국(명부국과 함께) */
  senderHeaven: string; senderHell: string;
  /** 정산 문자: 머리 · 나라별 한 줄({bank} {gross} → 윤회세 {p}% {r} · {nat} {t} → {net}) · 꼬리 */
  taxHead: string; taxRow: string; taxRowNoNat: string; taxTail: string;
  natTax: Record<BC, string>;
  /** 나라 상속세가 0일 때 (태국 1억 바트 이하 · 홍콩) */
  natNone: Record<BC, string>;
  bankName: Record<BC, string>;
  /** 은행 창: 이 나라 돈만 찾을 수 있다 · 다른 나라에 맡긴 돈 */
  bankLine: string; bankAbroad: string; bankAbroadSep: string;
  /** 죽음 창: 은행 예금은 남는다 (다시 태어나면 세금을 떼고) */
  deathKept: string;
  /** 병 — 쓰러지기 직전 속엣말 · 죽음의 이유 */
  illFeel: Record<Illness, string>;
  illWhy: Record<Illness, string>;
  /** 156차(4) 매달 세금: 탭 · 다음 달 예상 · 납부 내역 · 나라별 비교 · 문자 */
  taxTab: string; taxNext: string; taxNextNone: string; taxHist: string; taxHistNone: string;
  taxRate: string; taxCmp: string; taxCmpInt: string; taxCmpLife: string; taxCmpFree: string; taxCmpNone: string; taxTotal: string;
  taxSmsHead: string; /** 348차 문자 속의 셈: 붙은 이자 · 남은 잔고 · 면제 한도 */ taxSmsInt: string; taxSmsBal: string; taxSmsFree: string; /** 350차 상한에 걸린 달 ({x} = 세율대로면) */ taxSmsCap: string; taxSender: Record<BC, string>;
  taxName: Record<'int' | 'inc' | 'hlt' | 'pen' | 'ss' | 'mpf', Record<BC, string>>;
  taxLineNote: string;
}

const ko: T156b = {
  reborn: [
    '여기가 어디지. 바닥에서 눈을 떴는데, 언제 잠들었는지 모르겠다. 나는… 누구였더라.',
    '주머니를 더듬어 본다. 신분증과 휴대전화가 나온다. 둘 다 내 것이라는데, 아무것도 떠오르지 않는다.',
    '또 살아났군. 몸은 멀쩡한데, 머릿속만 텅 비었다.',
    '반겨 줄 부모도, 기다리는 사람도 없다. 이번에도 혼자서 시작이다.',
    '흐릿한 기억이 하나 있긴 하다. 하지만 그건 천국과 지옥을 알기 전의 일이다. 그 뒤로는 안개뿐이다.',
    '물려받은 것은 아무것도 없다. 주머니엔 신분증과 휴대전화뿐. 그래도 어딘가에 내 몫이 남아 있을 것만 같다.',
    '창밖은 어제와 다르지 않다. 죽었다 돌아왔는데 시간은 거의 흐르지 않았다. 이 시스템은 엉터리다.',
    '죽었는데 아기로 돌아오지 않았다. 눈을 떠 보니 이미 다 자란 몸이다.',
    '손등에 무언가 적어 두었던 것 같다. 들여다보니 지워지고 없다. 잊지 않으려고 써 둔 것이었을 텐데.',
    '휴대전화를 켠다. 연락처에 이름이 하나뿐이다. 미스 황.',
    '진열장 유리에 얼굴이 비친다. 낯선 얼굴인데, 눈빛만은 어디서 본 것 같다.',
    '누군가를 찾아야 했던 것 같다. 이름도 얼굴도 생각나지 않는데, 그 마음만 남아 있다.',
    '신분증을 꺼내 본다. 적힌 생일은 오늘이 아니다. 그런데 나는 오늘 깨어났다.',
    '긴 꿈을 꾼 것 같다. 아주 뜨겁거나, 아주 하얀 꿈. 눈을 뜨자마자 흩어져 버렸다.',
    '무엇 하나 떠오르지 않는다. 기억하면 안 된다는 것, 그것 하나만은 또렷하다.',
    '휴대전화의 문자함이 텅 비어 있다. 누군가와 주고받던 말들이 분명 있었을 텐데.',
    '처음 보는 가게다. 그런데 이 냄새는 이상하게 익숙하다.',
    '몸이 가볍다. 무거운 무언가를 어딘가에 내려놓고 온 것처럼.',
    '이번엔 잘 살아 보자. 지난번이 어땠는지는 모르지만, 아마 잘 살진 못했을 것이다.',
    '신분증의 사진을 한참 들여다본다. 이게 나라고 한다. 내가 나라는 증거는 이 작은 카드 한 장뿐이다.',
    '귓가에 종소리가 남아 있다. 어디서 들었더라. 떠올리려 할수록 더 멀어진다.',
    '지갑은 텅 비었다. 그런데 이상하게 걱정이 되지 않는다. 어딘가에 맡겨 둔 게 있는 것처럼.',
    '기억은 사라져도 버릇은 남는 모양이다. 손이 저절로 주머니를 더듬고 있다.',
    '다른 영혼들은 아기로 다시 태어난다던데. 왜 나만 이 몸 그대로 돌아온 걸까.',
    '어딘가 고장 났다. 나를 이렇게 돌려보낸 무언가가. 그게 무엇인지는 모르겠다.',
  ],
  senderHeaven: '하계국',
  senderHell: '대외국',
  taxHead: '윤회 상속 정산 — 지난 생의 예금을 이번 생으로 옮겼습니다.',
  taxRow: '{bank} {gross} → 윤회세 {p}% {r} · {nat} {t} → {net}',
  taxRowNoNat: '{bank} {gross} → 윤회세 {p}% {r} · {nat} → {net}',
  taxTail: '이 문자는 기억에 남지 않습니다. 발설하지 마십시오.',
  natTax: { seoul: '한국 상속세', bkk: '태국 상속세', hk: '홍콩 상속세 없음', paris: '프랑스 상속세', nyc: '미국 상속세(연방 · 뉴욕주)', dubai: '아랍에미리트 상속세 없음', baba: X311.ko.bank.natTax },
  natNone: { seoul: '한국 상속세 면제', bkk: '태국 상속세 면제(1억 바트 이하)', hk: '홍콩 상속세 없음', paris: '프랑스 상속세 면제(€1,594 이하)', nyc: '미국 상속세 면제(뉴욕주 $7,350,000 이하)', dubai: '아랍에미리트 상속세 없음', baba: X311.ko.bank.natNone },
  bankName: { seoul: '미리내은행', bkk: '루앙카오은행', hk: '골든 카프 은행', paris: '무에트 은행', nyc: '프렌더개스트 저축은행', dubai: '랜턴 은행', baba: X311.ko.bank.name }, // 264차: 실제 은행과 겹치던 '도시 이름 + 은행'을 거리에 있는 지어낸 은행으로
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
  taxTab: '세금', taxNext: '다음 달 예상 세금', taxNextNone: '다음 달에 낼 세금이 없습니다.', taxHist: '세금 납부 내역', taxHistNone: '아직 낸 세금이 없습니다.',
  taxRate: '세율', taxCmp: '나라별 비교', taxCmpInt: '이자·투자 수익 세금', taxCmpLife: '매달 세금 (잔고)', taxCmpFree: '면제 한도', taxCmpNone: '없음', taxTotal: '합계',
  taxSmsHead: '[{ym}] {bank} 통장에서 세금 {total} 출금', taxSmsInt: '이자 (연 {r}% ÷ 12) +{n}', taxSmsBal: '남은 잔고 {b}', taxSmsFree: '이자 세금 말고는 면제 한도({x}) 위의 잔고에만 매깁니다.', taxSmsCap: '잔고에 붙는 세금은 세율대로면 {x}이지만, 세금을 뗀 이자의 절반까지만 걷습니다.', taxSender: { seoul: '국세청', bkk: '태국 국세청', hk: '홍콩 세무국', paris: '프랑스 국세청', nyc: '미국 국세청', dubai: '아랍에미리트 연방 국세청', baba: X311.ko.bank.taxSender },
  taxName: {
    int: { seoul: '이자소득세(지방세 포함)', bkk: '이자 원천징수세', hk: '이자 세금', paris: '이자 단일세(PFU · 소득세 + 사회보장세)', nyc: '이자 소득세(연방 · 뉴욕주 · 뉴욕시)', dubai: '이자 세금 없음', baba: X311.ko.bank.int },
    inc: { seoul: '종합소득세 · 지방소득세', bkk: '개인소득세', hk: '급여세', paris: '소득세', nyc: '연방 · 뉴욕주 · 뉴욕시 소득세', dubai: '개인소득세 없음', baba: X311.ko.bank.inc },
    hlt: { seoul: '건강보험료', bkk: '건강보험료', hk: '건강보험료', paris: '건강보험료', nyc: '메디케어', dubai: '건강보험료', baba: X311.ko.bank.hlt },
    pen: { seoul: '국민연금', bkk: '연금', hk: '연금', paris: '퇴직연금 분담금', nyc: '연금', dubai: '연금 분담금(내국인)', baba: X311.ko.bank.pen },
    ss: { seoul: '사회보험', bkk: '사회보장기금', hk: '사회보험', paris: '사회보장분담금(CSG · CRDS)', nyc: '사회보장세', dubai: '사회보험', baba: X311.ko.bank.ss },
    mpf: { seoul: '퇴직적립금', bkk: '퇴직적립금', hk: '강제퇴직적립금(MPF)', paris: '퇴직적립금', nyc: '퇴직적립금', dubai: '퇴직적립금', baba: X311.ko.bank.mpf },
  },
  taxLineNote: '윤회력으로 매달 1일(현실로 이틀 반마다) 이자가 붙고 그 나라 세금이 한 번에 빠집니다 (문자로 알림). 잔고에 붙는 세금은 세금을 뗀 이자의 절반을 넘지 않아, 넣어 둔 돈이 줄지는 않습니다. 오래 접속하지 않아도 밀린 것은 한 해 치까지만 셉니다. 투자금은 찾을 때 수익에 이자와 같은 세율이 붙습니다.',
};

const th: T156b = {
  reborn: [
    'ที่นี่ที่ไหน ลืมตาขึ้นมาบนพื้น จำไม่ได้ว่าหลับไปตอนไหน ฉัน… เป็นใครนะ',
    'ลองล้วงกระเป๋าดู เจอบัตรประชาชนกับมือถือ ว่ากันว่าเป็นของฉันทั้งคู่ แต่นึกอะไรไม่ออกเลย',
    'ฟื้นขึ้นมาอีกแล้วสินะ ร่างกายยังดีอยู่ แต่ในหัวว่างเปล่า',
    'ไม่มีพ่อแม่มารับ ไม่มีใครรออยู่ ครั้งนี้ก็เริ่มต้นคนเดียวอีกแล้ว',
    'มีความทรงจำเลือนรางอยู่อย่างหนึ่ง แต่นั่นมันก่อนที่ฉันจะรู้จักสวรรค์กับนรก หลังจากนั้นมีแต่หมอก',
    'ไม่มีอะไรตกทอดมาถึงฉันเลย ในกระเป๋ามีแค่บัตรประชาชนกับมือถือ แต่ก็รู้สึกเหมือนยังมีส่วนของฉันเหลืออยู่ที่ไหนสักแห่ง',
    'นอกหน้าต่างก็ไม่ต่างจากเมื่อวาน ตายแล้วกลับมาแต่เวลาแทบไม่ได้ผ่านไปเลย ระบบนี้มั่วชะมัด',
    'ตายแล้วแต่ไม่ได้กลับมาเป็นทารก ลืมตาขึ้นมาก็เป็นร่างผู้ใหญ่แล้ว',
    'เหมือนเคยเขียนอะไรไว้ที่หลังมือ ก้มดูแล้วมันลบไปหมด คงเขียนไว้เพื่อจะได้ไม่ลืมแท้ ๆ',
    'เปิดมือถือดู ในรายชื่อมีอยู่ชื่อเดียว มิสฮวัง',
    'เงาหน้าสะท้อนบนกระจกตู้โชว์ หน้าแปลกตา แต่แววตาเหมือนเคยเห็นที่ไหนมาก่อน',
    'เหมือนต้องตามหาใครสักคน นึกชื่อนึกหน้าไม่ออก เหลือแต่ความรู้สึกนั้น',
    'หยิบบัตรประชาชนขึ้นมาดู วันเกิดที่เขียนไว้ไม่ใช่วันนี้ แต่ฉันเพิ่งตื่นขึ้นวันนี้',
    'เหมือนฝันยาวมาก ฝันที่ร้อนจัด หรือไม่ก็ขาวโพลน ลืมตาปุ๊บก็กระจายหายไปหมด',
    'นึกอะไรไม่ออกสักอย่าง จำได้ชัดอยู่เรื่องเดียว ว่าห้ามจำ',
    'กล่องข้อความในมือถือว่างเปล่า ทั้งที่ต้องเคยคุยกับใครไว้แน่ ๆ',
    'ร้านที่ไม่เคยเห็นมาก่อน แต่กลิ่นนี้คุ้นจมูกอย่างประหลาด',
    'ตัวเบาโหวง เหมือนเพิ่งวางของหนัก ๆ ทิ้งไว้ที่ไหนสักแห่ง',
    'ชาตินี้อยู่ให้ดีเถอะ ไม่รู้ว่าชาติก่อนเป็นยังไง แต่คงไม่ได้ดีนักหรอก',
    'จ้องรูปในบัตรประชาชนอยู่นาน เขาว่านี่คือฉัน หลักฐานว่าฉันคือฉันมีแค่บัตรใบเล็ก ๆ ใบนี้',
    'เสียงระฆังยังก้องอยู่ข้างหู ได้ยินมาจากไหนนะ ยิ่งพยายามนึกก็ยิ่งไกลออกไป',
    'กระเป๋าตังค์ว่างเปล่า แต่แปลกที่ไม่รู้สึกกังวล เหมือนมีอะไรฝากไว้ที่ไหนสักแห่ง',
    'ความจำหายไปแต่นิสัยคงยังอยู่ มือคลำกระเป๋าเองโดยไม่รู้ตัว',
    'ได้ยินว่าวิญญาณอื่นไปเกิดใหม่เป็นทารก ทำไมมีแค่ฉันที่กลับมาในร่างนี้',
    'มีอะไรบางอย่างพังแน่ ๆ สิ่งที่ส่งฉันกลับมาแบบนี้ แต่ไม่รู้ว่ามันคืออะไร',
  ],
  senderHeaven: 'สำนักโลกเบื้องล่าง',
  senderHell: 'สำนักการต่างประเทศ (นรก)',
  taxHead: 'ชำระมรดกข้ามชาติภพ — ย้ายเงินฝากชาติก่อนมาชาตินี้แล้ว',
  taxRow: '{bank} {gross} → ภาษีเวียนเกิด {p}% {r} · {nat} {t} → {net}',
  taxRowNoNat: '{bank} {gross} → ภาษีเวียนเกิด {p}% {r} · {nat} → {net}',
  taxTail: 'ข้อความนี้จะไม่อยู่ในความทรงจำ ห้ามเปิดเผย',
  natTax: { seoul: 'ภาษีมรดกเกาหลี', bkk: 'ภาษีมรดกไทย', hk: 'ฮ่องกงไม่มีภาษีมรดก', paris: 'ภาษีมรดกฝรั่งเศส', nyc: 'ภาษีมรดกสหรัฐฯ (รัฐบาลกลาง · รัฐนิวยอร์ก)', dubai: 'สหรัฐอาหรับเอมิเรตส์ไม่มีภาษีมรดก', baba: X311.th.bank.natTax },
  natNone: { seoul: 'ยกเว้นภาษีมรดกเกาหลี', bkk: 'ยกเว้นภาษีมรดกไทย (ไม่เกิน 100 ล้านบาท)', hk: 'ฮ่องกงไม่มีภาษีมรดก', paris: 'ยกเว้นภาษีมรดกฝรั่งเศส (ไม่เกิน €1,594)', nyc: 'ยกเว้นภาษีมรดกสหรัฐฯ (ไม่เกิน $7,350,000 ของรัฐนิวยอร์ก)', dubai: 'สหรัฐอาหรับเอมิเรตส์ไม่มีภาษีมรดก', baba: X311.th.bank.natNone },
  bankName: { seoul: 'ธนาคารมีรีแน', bkk: 'ธนาคารรวงข้าว', hk: 'ธนาคารปลาคาร์ปทอง', paris: 'ธนาคารมูแอ็ต', nyc: 'ธนาคารออมทรัพย์เพรนเดอร์แกสต์', dubai: 'ธนาคารแลนเทิร์น', baba: X311.th.bank.name },
  bankLine: 'เงินในบัญชียังอยู่แม้ตาย — เกิดใหม่จะถูกหักภาษีมรดกเวียนเกิด ถอนได้เฉพาะธนาคารของประเทศที่ฝากไว้',
  bankAbroad: 'เงินที่ฝากไว้ต่างประเทศ: {list} (ถอนได้ที่ธนาคารประเทศนั้นเท่านั้น)',
  bankAbroadSep: ' · ',
  deathKept: 'เงินฝาก ฿{n} ยังอยู่ เกิดใหม่จะได้คืนหลังหักภาษีมรดกเวียนเกิด',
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
    natural: 'ง่วงเหลือเกิน ง่วงจนแทบลืมตาไม่ขึ้น',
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
    natural: 'คุณเสียชีวิตตามธรรมชาติขณะหลับ',
    heartfail: 'คุณเสียชีวิตด้วยภาวะหัวใจล้มเหลว',
    sepsis: 'คุณเสียชีวิตด้วยภาวะติดเชื้อในกระแสเลือด',
    cirrhosis: 'คุณเสียชีวิตด้วยโรคตับแข็ง',
    diabetes: 'คุณเสียชีวิตด้วยโรคแทรกซ้อนจากเบาหวาน',
    tb: 'คุณเสียชีวิตด้วยวัณโรค',
    cholangio: 'คุณเสียชีวิตด้วยมะเร็งท่อน้ำดี',
  },
  taxTab: 'ภาษี', taxNext: 'ภาษีที่คาดว่าจะถูกหักเดือนหน้า', taxNextNone: 'เดือนหน้าไม่มีภาษีต้องจ่าย', taxHist: 'ประวัติการเสียภาษี', taxHistNone: 'ยังไม่เคยเสียภาษี',
  taxRate: 'อัตราภาษี', taxCmp: 'เทียบแต่ละประเทศ', taxCmpInt: 'ภาษีดอกเบี้ย/กำไรลงทุน', taxCmpLife: 'ภาษีรายเดือน (จากยอดเงิน)', taxCmpFree: 'ยอดยกเว้น', taxCmpNone: 'ไม่มี', taxTotal: 'รวม',
  taxSmsHead: '[{ym}] หักภาษีจากบัญชี{bank} {total}', taxSmsInt: 'ดอกเบี้ย ({r}% ต่อปี ÷ 12) +{n}', taxSmsBal: 'ยอดคงเหลือ {b}', taxSmsFree: 'นอกจากภาษีดอกเบี้ย คิดเฉพาะยอดเงินส่วนที่เกิน {x}', taxSmsCap: 'ภาษีที่คิดจากยอดเงินตามอัตราคือ {x} แต่เก็บได้ไม่เกินครึ่งหนึ่งของดอกเบี้ยหลังหักภาษี', taxSender: { seoul: 'กรมสรรพากรเกาหลี', bkk: 'กรมสรรพากร', hk: 'กรมสรรพากรฮ่องกง', paris: 'กรมสรรพากรฝรั่งเศส', nyc: 'กรมสรรพากรสหรัฐฯ', dubai: 'กรมสรรพากรกลางสหรัฐอาหรับเอมิเรตส์', baba: X311.th.bank.taxSender },
  taxName: {
    int: { seoul: 'ภาษีดอกเบี้ย (รวมภาษีท้องถิ่น)', bkk: 'ภาษีหัก ณ ที่จ่ายดอกเบี้ย', hk: 'ภาษีดอกเบี้ย', paris: 'ภาษีเหมาจ่ายดอกเบี้ย (PFU · ภาษีเงินได้ + เงินสมทบสังคม)', nyc: 'ภาษีเงินได้จากดอกเบี้ย (รัฐบาลกลาง · รัฐนิวยอร์ก · นครนิวยอร์ก)', dubai: 'ไม่มีภาษีดอกเบี้ย', baba: X311.th.bank.int },
    inc: { seoul: 'ภาษีเงินได้รวม · ภาษีเงินได้ท้องถิ่น', bkk: 'ภาษีเงินได้บุคคลธรรมดา', hk: 'ภาษีเงินเดือน', paris: 'ภาษีเงินได้', nyc: 'ภาษีเงินได้ (รัฐบาลกลาง · รัฐนิวยอร์ก · นครนิวยอร์ก)', dubai: 'ไม่มีภาษีเงินได้บุคคลธรรมดา', baba: X311.th.bank.inc },
    hlt: { seoul: 'เบี้ยประกันสุขภาพ', bkk: 'เบี้ยประกันสุขภาพ', hk: 'เบี้ยประกันสุขภาพ', paris: 'เบี้ยประกันสุขภาพ', nyc: 'เมดิแคร์', dubai: 'เบี้ยประกันสุขภาพ', baba: X311.th.bank.hlt },
    pen: { seoul: 'เงินบำนาญแห่งชาติ', bkk: 'เงินบำนาญ', hk: 'เงินบำนาญ', paris: 'เงินสมทบบำนาญ', nyc: 'เงินบำนาญ', dubai: 'เงินสมทบบำนาญ (พลเมือง)', baba: X311.th.bank.pen },
    ss: { seoul: 'ประกันสังคม', bkk: 'กองทุนประกันสังคม', hk: 'ประกันสังคม', paris: 'เงินสมทบประกันสังคม (CSG · CRDS)', nyc: 'ภาษีประกันสังคม', dubai: 'ประกันสังคม', baba: X311.th.bank.ss },
    mpf: { seoul: 'กองทุนเกษียณ', bkk: 'กองทุนเกษียณ', hk: 'กองทุนสำรองเลี้ยงชีพภาคบังคับ (MPF)', paris: 'กองทุนเกษียณ', nyc: 'กองทุนเกษียณ', dubai: 'กองทุนเงินออมเกษียณ', baba: X311.th.bank.mpf },
  },
  taxLineNote: 'ทุกวันที่ 1 ของเดือนตามปฏิทินเวียนเกิด (ทุกสองวันครึ่งในโลกจริง) ดอกเบี้ยจะเข้าบัญชีและภาษีของประเทศนั้นจะถูกหักครั้งเดียว (แจ้งทาง SMS) ภาษีที่คิดจากยอดเงินจะไม่เกินครึ่งหนึ่งของดอกเบี้ยหลังหักภาษี เงินที่ฝากไว้จึงไม่ลดลง แม้ไม่ได้เข้าเกมนาน ยอดค้างจะนับไม่เกินหนึ่งปี เมื่อถอนเงินลงทุน กำไรจะถูกหักภาษีในอัตราเดียวกับภาษีดอกเบี้ย',
};

const en: T156b = {
  reborn: [
    'Where is this? You opened your eyes on the floor and can’t recall falling asleep. Who… were you?',
    'You pat your pockets. An ID and a phone. Both are supposedly yours, yet nothing comes back.',
    'Alive again, then. The body is fine. Only the head is empty.',
    'No parents to welcome you, no one waiting. Starting alone, again.',
    'There is one faint memory. But it is from before you knew of heaven and hell. After that, only fog.',
    'Nothing was left to you. Just an ID and a phone in your pockets. Still, it feels as if something of yours is kept somewhere.',
    'The street outside looks like yesterday. You died and came back, and hardly any time has passed. This system is a joke.',
    'You died, yet you did not come back as a baby. You opened your eyes already grown.',
    'You had written something on the back of your hand. You look, and it is gone. You must have written it so you would not forget.',
    'You switch on the phone. One name in the contacts. Miss Hwang.',
    'Your face shows in the glass of the display case. A stranger’s face, though the eyes seem familiar.',
    'You were supposed to find someone. No name, no face comes to mind. Only the feeling remains.',
    'You take out the ID. The birthday on it is not today. Yet you woke up today.',
    'A long dream, it seems. Very hot, or very white. It scattered the moment you opened your eyes.',
    'Nothing comes back. Only one thing is clear: that you must not remember.',
    'The phone’s inbox is empty. There must have been conversations with someone.',
    'A shop you have never seen. Yet the smell is strangely familiar.',
    'You feel light, as if you set something heavy down somewhere.',
    'Live well this time. You don’t know how last time went, but probably not well.',
    'You stare at the photo on the ID for a long while. This is you, it says. This small card is the only proof you are you.',
    'A bell still rings in your ear. Where did you hear it? The harder you try, the further it goes.',
    'The wallet is empty. Strangely, you are not worried, as if something was left in safekeeping somewhere.',
    'Memory fades, but habits stay, it seems. Your hand is patting your pockets on its own.',
    'Other souls are reborn as babies, they say. Why did only you come back in this same body?',
    'Something is broken. Whatever sent you back like this. You can’t tell what it is.',
  ],
  senderHeaven: 'Lower Realms Bureau',
  senderHell: 'Bureau of External Affairs (Hell)',
  taxHead: 'Rebirth estate settlement — your past life\'s savings have been moved to this life.',
  taxRow: '{bank} {gross} → rebirth levy {p}% {r} · {nat} {t} → {net}',
  taxRowNoNat: '{bank} {gross} → rebirth levy {p}% {r} · {nat} → {net}',
  taxTail: 'You will not remember this message. Do not speak of it.',
  natTax: { seoul: 'Korean inheritance tax', bkk: 'Thai inheritance tax', hk: 'no Hong Kong estate duty', paris: 'French inheritance tax', nyc: 'US estate tax (federal · New York State)', dubai: 'No UAE inheritance tax', baba: X311.en.bank.natTax },
  natNone: { seoul: 'Korean inheritance tax exempt', bkk: 'Thai inheritance tax exemption (up to ฿100M)', hk: 'no Hong Kong estate duty', paris: 'French inheritance tax exempt (up to €1,594)', nyc: 'US estate tax exempt (up to New York\'s $7,350,000)', dubai: 'No UAE inheritance tax', baba: X311.en.bank.natNone },
  bankName: { seoul: 'Mirinae Bank', bkk: 'Ruangkhao Bank', hk: 'Golden Carp Bank', paris: 'Banque de la Mouette', nyc: 'Prendergast Savings Bank', dubai: 'Lantern Bank', baba: X311.en.bank.name },
  bankLine: 'Money in the bank survives death, minus the rebirth estate levy when you are reborn. You can withdraw it only in the country where you deposited it.',
  bankAbroad: 'Held abroad: {list} (withdraw only in that country)',
  bankAbroadSep: ' · ',
  deathKept: '฿{n} remains in the bank. Reborn, you get it back minus the rebirth estate levy.',
  illFeel: {
    heart: 'Your chest… suddenly tightens.',
    stroke: 'Your words slur. One arm goes weak.',
    aneurysm: 'Your head feels like it will split.',
    lung: 'There is blood in your cough.',
    stomach: 'A burning pain in the pit of your stomach.',
    liver: 'The whites of your eyes had been yellow lately.',
    pancreas: 'A deep pain lodged in your back.',
    colon: 'Your gut twists.',
    leukemia: 'Bruises keep appearing. You feel so heavy.',
    pneumonia: 'Short of breath. Burning with fever.',
    kidney: 'You are swollen and breathless.',
    dengue: 'Your joints feel like they are breaking. The fever will not drop.',
    natural: 'Drowsiness washes over you. A deep, heavy drowsiness.',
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
    natural: 'You died of natural causes in your sleep.',
    heartfail: 'You died of heart failure.',
    sepsis: 'You died of sepsis.',
    cirrhosis: 'You died of cirrhosis of the liver.',
    diabetes: 'You died of complications of diabetes.',
    tb: 'You died of tuberculosis.',
    cholangio: 'You died of bile duct cancer.',
  },
  taxTab: 'Taxes', taxNext: 'Estimated tax next month', taxNextNone: 'No tax due next month.', taxHist: 'Tax payment history', taxHistNone: 'No taxes paid yet.',
  taxRate: 'Tax rate', taxCmp: 'By country', taxCmpInt: 'Interest & gains tax', taxCmpLife: 'Monthly tax (balance)', taxCmpFree: 'Exempt up to', taxCmpNone: 'none', taxTotal: 'Total',
  taxSmsHead: '[{ym}] Tax of {total} debited from your {bank} account', taxSmsInt: 'Interest ({r}% a year ÷ 12) +{n}', taxSmsBal: 'Balance left {b}', taxSmsFree: 'Apart from the tax on interest, only the balance above {x} is taxed.', taxSmsCap: 'At full rates the taxes on your balance would be {x}, but they never take more than half of your after-tax interest.', taxSender: { seoul: 'Korea National Tax Service', bkk: 'Thai Revenue Department', hk: 'HK Inland Revenue Department', paris: 'French tax office', nyc: 'US tax office', dubai: 'UAE Federal Tax Authority', baba: X311.en.bank.taxSender },
  taxName: {
    int: { seoul: 'Interest income tax (incl. local)', bkk: 'Interest withholding tax', hk: 'Interest tax', paris: 'Flat tax on interest (PFU · income tax + social levies)', nyc: 'Interest income tax (federal · NY State · NYC)', dubai: 'No tax on interest', baba: X311.en.bank.int },
    inc: { seoul: 'Comprehensive income tax · local income tax', bkk: 'Personal income tax', hk: 'Salaries tax', paris: 'Income tax', nyc: 'Federal · NY State · NYC income tax', dubai: 'No personal income tax', baba: X311.en.bank.inc },
    hlt: { seoul: 'Health insurance premium', bkk: 'Health insurance premium', hk: 'Health insurance premium', paris: 'Health insurance premium', nyc: 'Medicare', dubai: 'Health insurance premium', baba: X311.en.bank.hlt },
    pen: { seoul: 'National Pension', bkk: 'Pension', hk: 'Pension', paris: 'Pension contributions', nyc: 'Pension', dubai: 'Pension contribution (nationals)', baba: X311.en.bank.pen },
    ss: { seoul: 'Social insurance', bkk: 'Social Security Fund', hk: 'Social insurance', paris: 'Social levies (CSG · CRDS)', nyc: 'Social Security tax', dubai: 'Social insurance', baba: X311.en.bank.ss },
    mpf: { seoul: 'Retirement fund', bkk: 'Retirement fund', hk: 'Mandatory Provident Fund (MPF)', paris: 'Retirement fund', nyc: 'Retirement fund', dubai: 'End-of-service savings', baba: X311.en.bank.mpf },
  },
  taxLineNote: 'On the 1st of each month of the Samsara calendar (every two and a half real days), interest is paid in and that country\'s taxes are debited in one go (SMS notice). Taxes on the balance never take more than half of your after-tax interest, so the money you put in does not shrink. However long you stay away, no more than one year is ever settled at once. When you withdraw an investment, your gains are taxed at the same rate as interest income.',
};

export const X156b: Record<Lang, T156b> = { ko, th, en };

/** 156차(3) 상속세 (2026년 각국 법 기준 · 윤회한 자신은 가족이 아니므로 가족 공제 없이)
 *  한국: 과세표준 1억 이하 10% · 5억 20% · 10억 30% · 30억 40% · 초과 50% (누진, 원화로 계산)
 *  태국: 1억 바트를 넘는 부분에만 10% (직계가 아닌 상속인의 세율)
 *  홍콩: 2006년 2월 11일 유산세 폐지 — 0%
 *  190차 프랑스: 남남(non-parents) 상속 — 공제 €1,594 뒤 60% 단일 세율 (CGI 777조 · 788조)
 *  190차 미국(뉴욕): 뉴욕주 상속세 — 면제 $7,350,000 · 105%($7,717,500)를 넘으면 면제가 통째로 사라지는 '절벽' · 누진 3.06~16%
 *                    (100~105% 사이는 면제가 줄어드는 만큼만 근사) → 연방 상속세 — 면제(2026년 $15,000,000 · 2027년 $15,480,000)를 넘는 부분 40% (주 상속세는 빼고 셈) */
const NY_EST: [number, number, number][] = [[500_000, 0, 0.0306], [1_000_000, 15_300, 0.05], [1_500_000, 40_300, 0.055], [2_100_000, 67_800, 0.065], [2_600_000, 106_800, 0.08], [3_100_000, 146_800, 0.088], [3_600_000, 190_800, 0.096], [4_100_000, 238_800, 0.104], [5_100_000, 290_800, 0.112], [6_100_000, 402_800, 0.12], [7_100_000, 522_800, 0.128], [8_100_000, 650_800, 0.136], [9_100_000, 786_800, 0.144], [10_100_000, 930_800, 0.152], [Infinity, 1_082_800, 0.16]];
const FR_ABATT = 1_594;
function nyEstate(usd: number) {
  const NY_BEA = nyExempt();
  if (usd <= NY_BEA) return 0;
  let lo = 0, full = 0;
  for (const [hi, base, r] of NY_EST) { if (usd <= hi) { full = base + (usd - lo) * r; break; } lo = hi; }
  return usd >= NY_BEA * 1.05 ? full : full * ((usd - NY_BEA) / (NY_BEA * 0.05));
}
export function nationalTax(city: BC, baht: number, wonRate: number): number {
  if (baht <= 0) return 0;
  if (city === 'baba') return ecInherit(baht * USD_RATE) / USD_RATE; // 311차 에콰도르 상속세 — 315차: 해마다 바뀌는 표는 ec315.ts
  if (city === 'hk' || city === 'dubai') return 0; // 230차 아랍에미리트도 상속세가 없다
  if (city === 'bkk') return Math.max(0, baht - 100_000_000) * 0.1;
  if (city === 'paris') return (Math.max(0, baht * EUR_RATE - FR_ABATT) * 0.6) / EUR_RATE;
  if (city === 'nyc') { const usd = baht * USD_RATE, ny = nyEstate(usd), fed = Math.max(0, usd - ny - usExempt()) * 0.4; return (ny + fed) / USD_RATE; }
  const krw = baht * wonRate;
  const br: [number, number][] = [[100_000_000, 0.1], [500_000_000, 0.2], [1_000_000_000, 0.3], [3_000_000_000, 0.4], [Infinity, 0.5]];
  let tax = 0, lo = 0;
  for (const [hi, r] of br) { if (krw <= lo) break; tax += (Math.min(krw, hi) - lo) * r; lo = hi; }
  return tax / wonRate;
}
/** 윤회세: 천국에서 환생하면 하계국에 5% · 지옥에서 환생하면 대외국에 10% (어느 나라 통장이든) */
export const REBIRTH_LEVY = { heaven: 0.05, hell: 0.1 } as const;
/** 156차(4) 매달 세금 (나라마다 · 통장 잔고에서 한 번에)
 *  이자 세금은 실제 세율: 한국 15.4%(소득세 14% + 지방소득세) · 태국 개인 15% 원천징수 · 홍콩 개인 이자 비과세
 *  · 190차 프랑스 단일세(PFU) 31.4%(2026년부터 — 소득세 12.8% + 사회보장세 18.6%)
 *  · 315차 에콰도르 이자 원천징수 3% (2026년 3월 1일부터 2%에서 오름 · 180일 넘게 묶어 둔 예금만 면제)
 *  · 190차 미국은 원천징수 없이 종합과세 — 연방 22% 구간 + 뉴욕주(2026년 5.4% · 2027년 5.3%) + 뉴욕시 3.876% = 31.3% → 31.2% (year342.ts)
 *  잔고에 붙는 매달 세금은 게임 값 — 실제 조세 부담(OECD 2025 세수/GDP: 프랑스 44.2% > 한국 > 미국 26.2% > 태국 > 홍콩)에 비례한다. 면제 한도 아래는 0 · 350차: 그 달 세후 이자의 절반까지만 (main.ts taxFor) — 잔고에 매달 매기는 세금은 어느 나라에도 없다 */
export type TaxKey = 'int' | 'inc' | 'hlt' | 'pen' | 'ss' | 'mpf';
export const TAX: Record<BC, { int: number; exemptLocal: number; life: [TaxKey, number][] }> = {
  seoul: { int: 0.154, exemptLocal: 1_000_000, life: [['inc', 0.0025], ['hlt', 0.0015], ['pen', 0.001]] },
  bkk: { int: 0.15, exemptLocal: 20_000, life: [['inc', 0.002], ['ss', 0.001]] },
  hk: { int: 0, exemptLocal: 5_000, life: [['inc', 0.0012], ['mpf', 0.0008]] },
  paris: { int: 0.314, exemptLocal: 550, life: [['inc', 0.0024], ['ss', 0.004], ['pen', 0.0015]] },
  nyc: { get int() { return nycInterest(); }, exemptLocal: 650, life: [['inc', 0.003], ['ss', 0.0012], ['hlt', 0.0005]] },
  dubai: { int: 0, exemptLocal: 10_000, life: [['hlt', 0.0004]] }, baba: { int: 0.03, get exemptLocal() { return ecYear().sbu; }, life: [['inc', 0.0009], ['ss', 0.0025]] }, // 230차 아랍에미리트: 개인소득세 · 이자 세금 · 상속세 모두 없다 (연방 세수/GDP 1% 남짓 — 부가세 · 법인세뿐) — 건강보험료만 아주 조금 (AED 10,000 아래는 0)
};
