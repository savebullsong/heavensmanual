/**
 * 247차 문구 — 은행 경호 창구(경호원 계약) · 마피아 사무실의 조직원 빌리기 · 장부 밖 송금(나에게).
 * 경호원은 막기만 한다(나를 친 자와 싸운다) · 조직원은 내가 치는 자도 함께 친다. 둘 다 그 도시 안에서만 따라다닌다.
 */
import type { Lang } from './i18n.ts';

export type EscK = 'guard' | 'bat' | 'gun';
export interface T247c {
  tag: Record<EscK, string>;
  deskName: string;
  deskHi: string[];
  /** {w} 한 사람 일당 */ deskAsk: string;
  count: [string, string];
  no: string;
  guardFull: string;
  /** {p} */ noMoney: string;
  /** {h} */ guardDone: string;
  come: Record<EscK, string[]>;
  fight: Record<EscK, string[]>;
  idle: Record<EscK, string[]>;
  /** {tag} */ downToast: string; /** {tag} {p} */ payToast: string; /** {tag} */ quitToast: string;
  /** {h} {m} {p} */ talkLeft: string;
  talkKeep: string; talkFire: string; fired: Record<EscK, string>;
  /** 마피아 사무실 */ hireOpt: string;
  /** {b} {g} 일당 */ hireAsk: string;
  /** {p} */ hireKinds: [string, string];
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
  deskName: '프라임가드 접수',
  deskHi: ['프라임가드입니다. 어떤 분을 지켜 드릴까요?', '요즘 거리가 험하죠. 저희 요원이 하루 단위로 붙어 드립니다.', '어서 오세요, 프라임가드입니다. 상담은 여기서 받습니다.', '큰돈 다루시는 분들이 많이 찾으세요. 앉으셔도 됩니다.', '저희 요원은 먼저 손대지 않습니다. 대신 끝까지 막습니다.'],
  deskAsk: '요원 한 사람 일당은 이 나라 최저임금으로 여덟 시간, {w}입니다. 하루 단위 계약이고 끝내실 때까지 이어집니다. 일당은 지갑에서, 모자라면 통장에서 나갑니다. 현실 어디든 따라붙고, 손님을 친 사람만 막습니다.',
  count: ['한 사람', '두 사람'],
  no: '괜찮아요',
  guardFull: '이미 두 분이 붙어 있어요. 한 손님께 둘까지만 보내 드립니다.',
  noMoney: '지갑이 모자라요. {p}이 있어야 해요.',
  guardDone: '계약됐습니다. 오늘 일당은 받았어요. 밖에 나가시면 바로 붙습니다. 끝내실 땐 요원에게 직접 말씀하세요. 요원이 쓰러지면 그날로 계약이 끝납니다.',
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
  talkLeft: '오늘 몫은 {h}시간 {m}분 남았습니다. 일당은 {p}입니다.',
  talkKeep: '계속 부탁해요', talkFire: '계약을 끝낸다 (오늘 일당은 돌려받지 않는다)',
  fired: { guard: '알겠습니다. 조심히 들어가세요.', bat: '그래. 필요하면 또 불러.', gun: '알았어. 오늘 본 건 잊어.' },
  hireOpt: '애들 좀 빌려 줘',
  hireAsk: '배트 든 놈은 하루 {b}, 총 든 놈은 {g}. 둘까지. 하루치씩 알아서 가져간다 — 지갑에 없으면 통장에서. 네가 치는 놈은 같이 치고, 너를 친 놈은 끝까지 쫓는다. 그만 쓰려면 애들한테 말해.',
  hireKinds: ['배트 · 하루 {p}', '권총 · 하루 {p}'],
  hireFull: '벌써 둘 붙어 있잖아. 더 데려가면 우리 쪽이 비어.',
  hireDone: '오늘 몫은 받았다. 밖에 나가면 붙을 거다. 쓰러지면 그걸로 끝이야.',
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
  deskName: 'Primeguard reception',
  deskHi: ['Primeguard. Who would you like us to protect?', 'The streets are rough lately. Our agents work by the day.', 'Welcome to Primeguard. Consultations are right here.', 'Plenty of people who handle big money come to us. Have a seat.', 'Our agents never strike first. But they hold the line to the end.'],
  deskAsk: 'One agent’s daily rate is eight hours at this country’s minimum wage: {w}. The contract runs day by day until you end it. The rate comes out of your wallet, or your bank if the wallet runs short. They follow you anywhere in the real world and only stop whoever hits you.',
  count: ['One', 'Two'],
  no: 'No thanks',
  guardFull: 'You already have two. We send at most two per client.',
  noMoney: 'Not enough in your wallet. You need {p}.',
  guardDone: 'Contract signed. Today’s rate is paid. They’ll join you the moment you step outside. To end it, tell the agent directly. If an agent goes down, the contract ends that day.',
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
  talkLeft: '{h} h {m} min left on today’s shift. The daily rate is {p}.',
  talkKeep: 'Keep going', talkFire: 'End the contract (today’s rate isn’t refunded)',
  fired: { guard: 'Understood. Get home safe.', bat: 'Sure. Call if you need us.', gun: 'Fine. Forget what you saw today.' },
  hireOpt: 'Lend me some of your guys',
  hireAsk: 'A bat costs {b} a day, a gun {g}. Two at most. They take their day’s cut themselves — from your wallet, or your bank if it’s empty. They hit whoever you hit and chase whoever hits you. Tell them when you’re done.',
  hireKinds: ['Bat · {p} a day', 'Gun · {p} a day'],
  hireFull: 'You’ve got two already. Take more and we’re short here.',
  hireDone: 'Today’s cut is paid. They’ll pick you up outside. If they go down, that’s it.',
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
  deskName: 'ไพรม์การ์ด แผนกต้อนรับ',
  deskHi: ['ไพรม์การ์ดค่ะ ต้องการให้ดูแลใครคะ', 'ช่วงนี้ถนนไม่ค่อยปลอดภัย เจ้าหน้าที่ของเราดูแลเป็นรายวันค่ะ', 'ยินดีต้อนรับสู่ไพรม์การ์ด ปรึกษาได้ที่นี่ค่ะ', 'คนที่ถือเงินก้อนใหญ่มาใช้บริการเราเยอะค่ะ เชิญนั่งก่อน', 'เจ้าหน้าที่ของเราไม่ลงมือก่อน แต่จะกันไว้จนถึงที่สุด'],
  deskAsk: 'เจ้าหน้าที่หนึ่งคนค่าจ้างรายวันเท่าค่าแรงขั้นต่ำแปดชั่วโมงของประเทศนี้ {w} สัญญาเป็นรายวันและต่อไปเรื่อยๆ จนกว่าจะยกเลิก หักจากกระเป๋าเงิน ถ้าไม่พอหักจากบัญชี ตามไปทุกที่ในโลกจริง และกันเฉพาะคนที่ทำร้ายคุณ',
  count: ['หนึ่งคน', 'สองคน'],
  no: 'ไม่เป็นไร',
  guardFull: 'มีตามอยู่สองคนแล้วค่ะ ลูกค้าหนึ่งคนส่งได้สูงสุดสองคน',
  noMoney: 'เงินในกระเป๋าไม่พอค่ะ ต้องมี {p}',
  guardDone: 'ทำสัญญาเรียบร้อย รับค่าจ้างวันนี้แล้ว ออกไปข้างนอกจะตามทันที ถ้าจะยกเลิกบอกเจ้าหน้าที่โดยตรง ถ้าเจ้าหน้าที่ล้มสัญญาจบวันนั้น',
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
  downToast: '{tag}ล้มลงแล้ว สัญญาจบตรงนั้น',
  payToast: 'จ่ายค่าจ้างรายวัน{tag} {p}',
  quitToast: '{tag}จากไปเพราะไม่ได้รับค่าจ้างรายวัน',
  talkLeft: 'กะวันนี้เหลืออีก {h} ชั่วโมง {m} นาที ค่าจ้างรายวัน {p}',
  talkKeep: 'ดูแลต่อนะ', talkFire: 'ยกเลิกสัญญา (ไม่คืนค่าจ้างวันนี้)',
  fired: { guard: 'รับทราบครับ กลับบ้านปลอดภัยนะครับ', bat: 'ได้ มีอะไรเรียกอีกนะ', gun: 'โอเค ลืมที่เห็นวันนี้ซะ' },
  hireOpt: 'ขอยืมลูกน้องหน่อย',
  hireAsk: 'ถือไม้วันละ {b} ถือปืน {g} สูงสุดสองคน เก็บค่าจ้างรายวันเอง ไม่มีในกระเป๋าก็เอาจากบัญชี แกตีใครก็ตีด้วย ใครตีแกก็ตามไม่ปล่อย เลิกใช้เมื่อไหร่ก็บอกพวกมัน',
  hireKinds: ['ไม้ · วันละ {p}', 'ปืน · วันละ {p}'],
  hireFull: 'มีตามสองคนแล้ว เอาไปมากกว่านี้ทางนี้ขาดคน',
  hireDone: 'รับส่วนของวันนี้แล้ว ออกไปข้างนอกเดี๋ยวตามไป ล้มก็จบ',
  remitOpt: 'ช่วยย้ายเงินหน่อย',
  remitIntro: ['ไม่ผ่านธนาคาร ส่งเข้าบัญชีของแกเองในอีกประเทศ สิบสองวันครั้ง ไม่เกินหนึ่งหมื่นดอลลาร์', 'ค่าธรรมเนียมสามพันดอลลาร์ อย่าต่อรอง นี่คือราคาของการไม่มีภาษีไม่มีเอกสาร'],
  remitWhere: 'บัญชีประเทศไหน',
  remitAmt: 'ส่ง {p}',
  remitWait: 'ต้องรอให้ครบสิบสองวัน อีก {t}',
  remitNoCash: 'ค่าธรรมเนียมยังไม่มีเลย รับแต่เงินสด',
  remitDone: 'เรียบร้อย {p} น่าจะเข้าบัญชี{city}แล้ว วันนี้เราไม่เคยเจอกัน',
};

export const X247C: Record<Lang, T247c> = { ko, th, en };
