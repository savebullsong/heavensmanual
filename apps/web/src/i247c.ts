/**
 * 247차 문구 — 은행 경호 창구(경호원 계약) · 마피아 사무실의 조직원 빌리기 · 장부 밖 송금(나에게).
 * 경호원은 막기만 한다(나를 친 자와 싸운다) · 조직원은 내가 치는 자도 함께 친다. 둘 다 그 도시 안에서만 따라다닌다.
 */
import type { Lang } from './i18n.ts';

export type EscK = 'guard' | 'bat' | 'gun';
export interface T247c {
  tag: Record<EscK, string>;
  /** 은행 창의 단추 */ deskBtn: string;
  deskName: string;
  deskHi: string[];
  /** {w} 한 사람 시급 */ deskAsk: string;
  /** {p} */ hours: [string, string];
  count: [string, string];
  no: string;
  guardFull: string;
  /** {p} */ noMoney: string;
  /** {h} */ guardDone: string;
  come: Record<EscK, string[]>;
  fight: Record<EscK, string[]>;
  idle: Record<EscK, string[]>;
  /** {tag} */ endToast: string; downToast: string;
  /** {h} {m} */ talkLeft: string;
  talkKeep: string; talkFire: string; fired: Record<EscK, string>;
  /** 마피아 사무실 */ hireOpt: string;
  /** {b} {g} 시급 */ hireAsk: string;
  /** {p} */ hireKinds: [string, string, string, string];
  hireFull: string; hireDone: string;
  remitOpt: string;
  remitIntro: string[];
  remitWhere: string;
  /** {p} */ remitAmt: string;
  /** {t} */ remitWait: string;
  remitNoCash: string;
  /** {city} {p} */ remitDone: string;
}

const ko: T247c = {
  tag: { guard: '경호원', bat: '조직원', gun: '조직원' },
  deskBtn: '경호 창구',
  deskName: '은행 경호 창구',
  deskHi: ['현금 호송 맡기시게요? 사람도 지켜 드립니다.', '요즘 거리가 험하죠. 경호원 붙여 드릴까요?', '큰돈 찾으셨으면 혼자 다니지 마세요. 저희가 붙어 드립니다.'],
  deskAsk: '경호원 한 사람 시급은 이 나라 최저임금 그대로, {w}입니다. 나를 친 사람만 막고, 먼저 손대지는 않아요. 이 도시 안에서만 따라붙습니다.',
  hours: ['8시간 · 한 사람 {p}', '24시간 · 한 사람 {p}'],
  count: ['한 사람', '두 사람'],
  no: '괜찮아요',
  guardFull: '이미 두 분이 붙어 있어요. 한 손님께 둘까지만 보내 드립니다.',
  noMoney: '지갑이 모자라요. {p}이 있어야 해요.',
  guardDone: '밖에 나가시면 바로 붙을 거예요. 계약은 {h}시간입니다. 쓰러지면 거기서 끝이고, 환불은 없어요.',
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
  endToast: '{tag}의 계약 시간이 끝났다. 인사도 없이 걸어간다.',
  downToast: '{tag}이(가) 쓰러졌다. 계약은 거기서 끝이다.',
  talkLeft: '남은 계약 시간은 {h}시간 {m}분입니다.',
  talkKeep: '계속 부탁해요', talkFire: '오늘은 여기까지 (환불 없음)',
  fired: { guard: '알겠습니다. 조심히 들어가세요.', bat: '그래. 필요하면 또 불러.', gun: '알았어. 오늘 본 건 잊어.' },
  hireOpt: '애들 좀 빌려 줘',
  hireAsk: '배트 든 놈은 시급 {b}, 총 든 놈은 {g}. 둘까지. 네가 치는 놈은 같이 치고, 너를 친 놈은 끝까지 쫓는다. 이 도시 밖으론 안 따라가.',
  hireKinds: ['배트 · 8시간 {p}', '권총 · 8시간 {p}', '배트 · 24시간 {p}', '권총 · 24시간 {p}'],
  hireFull: '벌써 둘 붙어 있잖아. 더 데려가면 우리 쪽이 비어.',
  hireDone: '밖에 나가면 붙을 거다. 쓰러지면 그걸로 끝이고, 돈은 안 돌려준다.',
  remitOpt: '돈 좀 옮겨 줘',
  remitIntro: ['은행 모르게, 다른 나라 네 통장으로. 열이틀에 한 번, 미화 만 달러어치까지.', '수수료는 삼천 달러어치. 깎을 생각 하지 마. 세금도, 서류도 없는 값이야.'],
  remitWhere: '어느 나라 통장으로?',
  remitAmt: '{p} 보내기',
  remitWait: '열이틀은 지나야 해. 다음은 {t} 뒤.',
  remitNoCash: '지갑에 수수료도 없잖아. 현금으로만 받는다.',
  remitDone: '됐다. {city} 통장에 {p} 들어갔을 거야. 우리는 오늘 만난 적 없는 거다.',
};

const en: T247c = {
  tag: { guard: 'Bodyguard', bat: 'Crew', gun: 'Crew' },
  deskBtn: 'Security desk',
  deskName: 'Bank security desk',
  deskHi: ['Cash escort? We guard people too.', 'The streets are rough lately. Want a bodyguard?', 'If you’ve just withdrawn a lot, don’t walk alone. We’ll stay with you.'],
  deskAsk: 'One bodyguard costs this country’s minimum wage, {w} an hour. They only stop whoever hits you — they never start it. They follow you inside this city only.',
  hours: ['8 hours · {p} each', '24 hours · {p} each'],
  count: ['One', 'Two'],
  no: 'No thanks',
  guardFull: 'You already have two. We send at most two per client.',
  noMoney: 'Not enough in your wallet. You need {p}.',
  guardDone: 'They’ll join you as soon as you step outside. The contract is {h} hours. If they go down, it ends there — no refunds.',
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
  endToast: 'The {tag}’s contract has run out. They walk off without a word.',
  downToast: 'The {tag} is down. The contract ends there.',
  talkLeft: '{h} h {m} min left on the contract.',
  talkKeep: 'Keep going', talkFire: 'That’s all for today (no refund)',
  fired: { guard: 'Understood. Get home safe.', bat: 'Sure. Call if you need us.', gun: 'Fine. Forget what you saw today.' },
  hireOpt: 'Lend me some of your guys',
  hireAsk: 'A bat costs {b} an hour, a gun {g}. Two at most. They hit whoever you hit, and chase whoever hits you. They don’t leave this city.',
  hireKinds: ['Bat · 8 h {p}', 'Gun · 8 h {p}', 'Bat · 24 h {p}', 'Gun · 24 h {p}'],
  hireFull: 'You’ve got two already. Take more and we’re short here.',
  hireDone: 'They’ll pick you up outside. If they go down, that’s it — no money back.',
  remitOpt: 'Move some money for me',
  remitIntro: ['Off the books, to your own account in another country. Once every twelve days, up to ten thousand dollars’ worth.', 'The fee is three thousand dollars’ worth. Don’t haggle. That’s the price of no tax and no paperwork.'],
  remitWhere: 'Which country’s account?',
  remitAmt: 'Send {p}',
  remitWait: 'Twelve days have to pass. Next one in {t}.',
  remitNoCash: 'You can’t even cover the fee. Cash only.',
  remitDone: 'Done. {p} should be in your {city} account. We never met today.',
};

const th: T247c = {
  tag: { guard: 'บอดี้การ์ด', bat: 'ลูกน้อง', gun: 'ลูกน้อง' },
  deskBtn: 'เคาน์เตอร์รักษาความปลอดภัย',
  deskName: 'เคาน์เตอร์รักษาความปลอดภัยของธนาคาร',
  deskHi: ['จะใช้บริการขนเงินไหมคะ เราคุ้มกันคนด้วยนะ', 'ช่วงนี้ถนนไม่ค่อยปลอดภัย ให้บอดี้การ์ดตามไหมคะ', 'ถอนเงินก้อนใหญ่แล้วอย่าเดินคนเดียวนะคะ เราไปด้วย'],
  deskAsk: 'บอดี้การ์ดหนึ่งคนคิดตามค่าแรงขั้นต่ำของประเทศนี้ ชั่วโมงละ {w} จะกันเฉพาะคนที่ทำร้ายคุณ ไม่ลงมือก่อน และตามเฉพาะในเมืองนี้',
  hours: ['8 ชั่วโมง · คนละ {p}', '24 ชั่วโมง · คนละ {p}'],
  count: ['หนึ่งคน', 'สองคน'],
  no: 'ไม่เป็นไร',
  guardFull: 'มีตามอยู่สองคนแล้วค่ะ ลูกค้าหนึ่งคนส่งได้สูงสุดสองคน',
  noMoney: 'เงินในกระเป๋าไม่พอค่ะ ต้องมี {p}',
  guardDone: 'ออกไปข้างนอกแล้วจะตามทันที สัญญา {h} ชั่วโมง ถ้าล้มก็จบตรงนั้น ไม่คืนเงิน',
  come: {
    guard: ['เริ่มคุ้มกันตั้งแต่ตอนนี้ครับ', 'ผมจะอยู่ข้างหลังสองก้าว', 'เดินสบายๆ ข้างหลังเราดูให้'],
    bat: ['พี่ใหญ่ส่งมา', 'มีใครต้องสั่งสอนไหม', 'เอาไม้มาแล้ว บอกมาคำเดียว'],
    gun: ['หวังว่าไม่ต้องยิงนะ', 'บอสสั่งให้ดูแลแก', 'ปืนเอาไว้ทีหลังสุด ปกติน่ะ'],
  },
  fight: {
    guard: ['ถอยไปครับ!', 'อย่าแตะลูกค้าผม!', 'ผมกันเอง!', 'แค่นั้นพอ!'],
    bat: ['หาเรื่องผิดคนแล้ว!', 'มานี่!', 'วันนี้ซวยแล้วแก', 'แขกของพี่ใหญ่นะโว้ย!'],
    gun: ['หมอบ!', 'อย่าขยับ', 'นัดหน้าของจริง', 'ก้มหัวลง!'],
  },
  idle: {
    guard: ['รอบๆ ปลอดภัยครับ', 'คนนั้นสายตาไม่ค่อยดี ผมจะจับตาไว้', 'เดินช้าๆ ก็ได้ครับ', 'ซอยนี้ผมเข้าไปก่อน'],
    bat: ['เด็กแถวนี้รู้จักหมด', 'ไม้มันหนัก รีบๆ หน่อย', 'วันนี้เงียบดี', 'พวกนั้นไม่ใช่คนของเรา'],
    gun: ['…', 'ดูหน้าต่างไว้', 'ระวังรถ', 'อย่าอยู่ตรงนี้นาน'],
  },
  endToast: '{tag}หมดเวลาสัญญาแล้ว เดินจากไปโดยไม่พูดอะไร',
  downToast: '{tag}ล้มลงแล้ว สัญญาจบตรงนั้น',
  talkLeft: 'เหลือเวลาสัญญาอีก {h} ชั่วโมง {m} นาที',
  talkKeep: 'ดูแลต่อนะ', talkFire: 'วันนี้พอแค่นี้ (ไม่คืนเงิน)',
  fired: { guard: 'รับทราบครับ กลับบ้านปลอดภัยนะครับ', bat: 'ได้ มีอะไรเรียกอีกนะ', gun: 'โอเค ลืมที่เห็นวันนี้ซะ' },
  hireOpt: 'ขอยืมลูกน้องหน่อย',
  hireAsk: 'ถือไม้ชั่วโมงละ {b} ถือปืน {g} สูงสุดสองคน แกตีใครก็ตีด้วย ใครตีแกก็ตามไม่ปล่อย ไม่ออกนอกเมืองนี้',
  hireKinds: ['ไม้ · 8 ชม. {p}', 'ปืน · 8 ชม. {p}', 'ไม้ · 24 ชม. {p}', 'ปืน · 24 ชม. {p}'],
  hireFull: 'มีตามสองคนแล้ว เอาไปมากกว่านี้ทางนี้ขาดคน',
  hireDone: 'ออกไปข้างนอกเดี๋ยวตามไป ล้มก็จบ ไม่คืนเงิน',
  remitOpt: 'ช่วยย้ายเงินหน่อย',
  remitIntro: ['ไม่ผ่านธนาคาร ส่งเข้าบัญชีของแกเองในอีกประเทศ สิบสองวันครั้ง ไม่เกินหนึ่งหมื่นดอลลาร์', 'ค่าธรรมเนียมสามพันดอลลาร์ อย่าต่อรอง นี่คือราคาของการไม่มีภาษีไม่มีเอกสาร'],
  remitWhere: 'บัญชีประเทศไหน',
  remitAmt: 'ส่ง {p}',
  remitWait: 'ต้องรอให้ครบสิบสองวัน อีก {t}',
  remitNoCash: 'ค่าธรรมเนียมยังไม่มีเลย รับแต่เงินสด',
  remitDone: 'เรียบร้อย {p} น่าจะเข้าบัญชี{city}แล้ว วันนี้เราไม่เคยเจอกัน',
};

export const X247C: Record<Lang, T247c> = { ko, th, en };
