/**
 * 247차 문구 — 은행 경호 창구(경호원 계약) · 마피아 사무실의 조직원 빌리기 · 장부 밖 송금(나에게).
 * 경호원은 막기만 한다(나를 친 자와 싸운다) · 조직원은 내가 치는 자도 함께 친다. 둘 다 그 도시 안에서만 따라다닌다.
 */
import type { Lang } from './i18n.ts';

/** 253차: 경호원 셋(비무장 guard · 호신 gdef · 총기 ggun) + 조직원 둘(bat · gun) — 새 둘의 문구는 i253.ts */
export type EscK = 'guard' | 'gdef' | 'ggun' | 'bat' | 'gun' | 'angel'; // 257차 angel: 환생 쇼핑 '천사 비서' (계약 · 일당 없이 그 생 내내)
export type EscK0 = 'guard' | 'bat' | 'gun';
export interface T247c {
  tag: Record<EscK0, string>;
  no: string;
  come: Record<EscK0, string[]>;
  fight: Record<EscK0, string[]>;
  idle: Record<EscK0, string[]>;
  /** {tag} */ downToast: string; /** {tag} {p} */ payToast: string; /** {tag} */ quitToast: string;
  /** 마피아 사무실 */ hireOpt: string;
  remitOpt: string;
  remitIntro: string[];
  remitWhere: string;
  /** {p} */ remitAmt: string;
  /** 347차 금요일이 아니다 · {n} 며칠 뒤 / 이번 금요일 몫은 끝났다 */ remitWait: string; remitDoneWk: string;
  remitNoCash: string;
  /** {city} {p} */ remitDone: string;
}

const ko: T247c = {
  tag: { guard: '경호원', bat: '조직원', gun: '조직원' },
  no: '괜찮아요',
  come: {
    guard: ['지금부터 붙겠습니다.', '두 걸음 뒤에 있겠습니다.', '편하게 다니세요. 뒤는 저희가 봅니다.'],
    bat: ['형님이 보내서 왔어.', '누구 손 좀 봐 줄까?', '배트 들고 왔다. 말만 해.'],
    gun: ['쏠 일 없으면 좋겠네.', '보스가 너 지키래.', '총은 마지막에 꺼낸다. 보통은.'],
  },
  fight: {
    guard: ['뒤로 물러서세요!', '손님 건드리지 마!', '제가 막습니다!', '거기까지!'],
    bat: ['감히 누굴!', '이리 와 봐!', '오늘 잘못 걸렸다.', '형님 손님이다!'],
    gun: ['엎드려!', '움직이지 마.', '다음은 진짜 쏜다.', '머리 숙여!'],
  },
  idle: {
    guard: ['주변 이상 없습니다.', '저 사람 눈빛이 좀 그러네요. 지켜보겠습니다.', '천천히 가셔도 됩니다.', '골목은 제가 먼저 들어갈게요.'],
    bat: ['이 동네 애들 다 안다.', '배트 무겁다. 빨리 끝내자.', '오늘은 조용하네.', '저기 놈들, 우리 쪽 아니야.'],
    gun: ['…', '창문 쪽 봐 둬.', '차 지나갈 때 조심해.', '여기 오래 있지 말자.'],
  },
  downToast: '{tag}이 쓰러졌다. 계약은 거기서 끝이다.',
  payToast: '{tag} 일당 지급 · {p}',
  quitToast: '{tag}이 일당을 받지 못해 떠났다.',
  hireOpt: '애들 좀 빌려 줘',
  remitOpt: '돈 좀 옮겨 줘',
  remitIntro: ['은행 모르게, 다른 나라 네 통장으로. 금요일마다 한 번, 미화 만 달러어치까지.', '수수료는 삼천 달러어치. 깎을 생각 하지 마. 세금도, 서류도 없는 값이야.'],
  remitWhere: '어느 나라 통장으로?',
  remitAmt: '{p} 보내기',
  remitWait: '우리 수금은 금요일이야. {n}일 뒤에 와. 다른 날엔 금고 여는 사람이 없어.', remitDoneWk: '이번 주 가방은 벌써 떠났어. 다음 금요일에 와.',
  remitNoCash: '지갑에 수수료도 없잖아. 현금으로만 받는다.',
  remitDone: '됐다. {city} 통장에 {p} 들어갔을 거야. 우리는 오늘 만난 적 없는 거다.',
};

const en: T247c = {
  tag: { guard: 'Bodyguard', bat: 'Crew', gun: 'Crew' },
  no: 'No thanks',
  come: {
    guard: ['On duty from now.', 'I’ll stay two steps behind.', 'Walk easy. We’ve got your back.'],
    bat: ['The boss sent me.', 'Need someone straightened out?', 'Brought the bat. Just say the word.'],
    gun: ['Hope I don’t have to shoot.', 'Boss says keep you breathing.', 'The gun comes out last. Usually.'],
  },
  fight: {
    guard: ['Stand back!', 'Hands off my client!', 'I’ve got this!', 'That’s far enough!'],
    bat: ['You picked the wrong one!', 'Come here!', 'Bad day for you.', 'That’s the boss’s guest!'],
    gun: ['Get down!', 'Don’t move.', 'Next one’s for real.', 'Heads down!'],
  },
  idle: {
    guard: ['All clear.', 'Don’t like the look of that one. I’ll watch him.', 'No need to rush.', 'I’ll take the alley first.'],
    bat: ['I know every kid on this block.', 'This bat’s heavy. Let’s wrap up.', 'Quiet today.', 'Those guys over there aren’t ours.'],
    gun: ['…', 'Keep an eye on the windows.', 'Watch the cars.', 'Let’s not stay here long.'],
  },
  downToast: 'The {tag} is down. The contract ends there.',
  payToast: '{tag} daily rate paid: {p}.',
  quitToast: 'The {tag} left — the daily rate couldn’t be paid.',
  hireOpt: 'Lend me some of your guys',
  remitOpt: 'Move some money for me',
  remitIntro: ['Off the books, to your own account in another country. Once a week, on Fridays, up to ten thousand dollars’ worth.', 'The fee is three thousand dollars’ worth. Don’t haggle. That’s the price of no tax and no paperwork.'],
  remitWhere: 'Which country’s account?',
  remitAmt: 'Send {p}',
  remitWait: 'We move money on Fridays. Come back in {n} days. Nobody opens the safe on any other day.', remitDoneWk: 'This week’s bag has already left. Come next Friday.',
  remitNoCash: 'You can’t even cover the fee. Cash only.',
  remitDone: 'Done. {p} should be in your {city} account. We never met today.',
};

const th: T247c = {
  tag: { guard: 'บอดี้การ์ด', bat: 'ลูกน้อง', gun: 'ลูกน้อง' },
  no: 'ไม่เป็นไร',
  come: {
    guard: ['เริ่มคุ้มกันตั้งแต่ตอนนี้ครับ', 'ผมจะอยู่ข้างหลังสองก้าว', 'เดินได้ตามสบายเลยครับ พวกเราจะคอยระวังหลังให้'],
    bat: ['พี่ใหญ่ส่งมา', 'มีใครต้องสั่งสอนไหม', 'เอาไม้มาแล้ว บอกมาคำเดียว'],
    gun: ['หวังว่าไม่ต้องยิงนะ', 'บอสสั่งให้ดูแลแก', 'ปืนเอาไว้ทีหลังสุด ปกติน่ะ'],
  },
  fight: {
    guard: ['ถอยไปครับ!', 'อย่าแตะลูกค้าผม!', 'ผมกันเอง!', 'แค่นั้นพอ!'],
    bat: ['หาเรื่องผิดคนแล้ว!', 'มานี่!', 'วันนี้ซวยแล้วแก', 'แขกของพี่ใหญ่นะโว้ย!'],
    gun: ['หมอบ!', 'อย่าขยับ', 'คราวหน้าฉันยิงจริงนะ', 'ก้มหัวลง!'],
  },
  idle: {
    guard: ['รอบๆ ปลอดภัยครับ', 'คนนั้นแววตาดูน่าสงสัยนะครับ ผมจะคอยจับตาดูไว้', 'เดินช้าๆ ก็ได้ครับ', 'ซอยนี้ผมจะเข้าไปก่อนนะครับ'],
    bat: ['เด็กแถวนี้รู้จักหมด', 'ไม้มันหนัก รีบๆ หน่อย', 'วันนี้เงียบดี', 'พวกนั้นไม่ใช่คนของเรา'],
    gun: ['…', 'ดูหน้าต่างไว้', 'ระวังรถ', 'อย่าอยู่ตรงนี้นาน'],
  },
  downToast: '{tag}ล้มลงแล้ว สัญญาจบตรงนั้น',
  payToast: 'จ่ายค่าจ้างรายวันให้ {tag} · {p}',
  quitToast: '{tag}จากไปเพราะไม่ได้รับค่าจ้างรายวัน',
  hireOpt: 'ขอยืมลูกน้องหน่อย',
  remitOpt: 'ช่วยย้ายเงินหน่อย',
  remitIntro: ['โอนเข้าบัญชีของแกเองในอีกประเทศโดยธนาคารไม่รู้ ทำได้สัปดาห์ละครั้งทุกวันศุกร์ ไม่เกินมูลค่าหนึ่งหมื่นดอลลาร์สหรัฐ', 'ค่าธรรมเนียมสามพันดอลลาร์ อย่าต่อรอง นี่คือราคาของการไม่มีภาษีไม่มีเอกสาร'],
  remitWhere: 'บัญชีประเทศไหน',
  remitAmt: 'ส่ง {p}',
  remitWait: 'พวกเราเก็บเงินวันศุกร์ อีก {n} วันค่อยมา วันอื่นไม่มีใครเปิดเซฟ', remitDoneWk: 'กระเป๋าของสัปดาห์นี้ออกไปแล้ว มาใหม่วันศุกร์หน้า',
  remitNoCash: 'ค่าธรรมเนียมยังไม่มีเลย รับแต่เงินสด',
  remitDone: 'เรียบร้อย {p} น่าจะเข้าบัญชี{city}แล้ว วันนี้เราไม่เคยเจอกัน',
};

export const X247C: Record<Lang, T247c> = { ko, th, en };
