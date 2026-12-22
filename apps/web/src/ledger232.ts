/**
 * 232차 검은 장부회 — 해외 배송 지령.
 *
 * 지령을 내린 도시의 사무실에서 봉인된 화물 상자를 받는다 → 공항 카운터에서 내 돈으로 비행기표를 산다 →
 * 행선지 도시의 거리에 내려서면 그 도시 보스가 문자로 받을 사람의 자리를 알려 준다 → 넘기려는 순간 —
 *   그대로 넘어가거나(평온) · 다른 조직의 매복이 덮치거나(매복) · 연락책이 가짜라 칼을 꺼낸다(가짜 · 진짜는 문자로 다시).
 * 싸움에서 이기면 넘긴다. 보수에 비행기표 값(이코노미)이 얹힌다. 기한은 게임 사흘(현실 여섯 시간).
 */
import type { Lang } from './i18n.ts';

/** 넘기는 순간: 평온 · 매복 · 가짜 (합 1) */
export const BL_AB_ODDS = { ok: 0.4, ambush: 0.4, betray: 0.2 };
/** 매복 · 가짜의 패 (가짜는 연락책까지 셋) */
export const BL_AB_RIVALS: [number, number] = [3, 4];
export const BL_AB_HELPERS = 2;

export interface TBL2 {
  optCargo: string;
  cargoLines: string[]; cargoName: string; cargoGot: string;
  arriveSms: string[]; realSms: string[];
  ambushOpen: string[]; ambushCry: string[];
  betrayOpen: string[]; betrayCry: string[];
  rivalTag: string; fakeTag: string; rivalBark: string[];
  fightToast: { ambush: string; betray: string };
  afterFight: string[]; afterFake: string;
  /** 가짜를 쓰러뜨린 뒤 진짜 받을 사람 */
  realHandoff: string[];
  handoff: string[]; noCargo: string[];
  whereLater: string;
  customs: string[];
}

export const XBL2: Record<Lang, TBL2> = {
  ko: {
    optCargo: '해외로 보낼 화물을 받는다',
    cargoLines: [
      '(언더보스가 철제 캐비닛 뒤에서 화물을 꺼낸다. 테이프가 칭칭 감겨 있고, 세관 스티커가 벌써 붙어 있다.)',
      '안에 든 건 알 필요 없어. 세관에선 기념품이라고 해.',
      '비행기표는 네가 사. 보수에 표값까지 얹어 놨으니까.',
      '도착하면 그쪽 보스가 문자를 줄 거야. 받을 사람은 그때 알려 준다.',
    ],
    cargoName: '봉인된 화물 상자',
    cargoGot: '공항에서 {dest}행 표를 사야 한다.',
    arriveSms: [
      '물건 왔다고 들었다. {area}의 {who}이(가) 기다린다. 조용히 넘겨.',
      '{dest}에 온 걸 환영한다. 물건은 {area}, {who}에게.',
      '받을 사람은 {area}의 {who}. 눈 마주치면 고개만 끄덕여.',
    ],
    realSms: [
      '방금 그놈은 가짜다. 우리 쪽 말이 샜어. 진짜는 {area}의 {who}. 이번엔 확인하고 넘겨.',
      '가짜를 정리했다고? 잘했다. 진짜는 {area}, {who}.',
      '쥐가 하나 섞여 있었군. 진짜 받을 사람은 {area}의 {who}. 물건 잘 쥐고 있어.',
    ],
    ambushOpen: ['왔군. 먼 길 오느라… 물건은—', '(골목 양쪽에서 발소리가 몰려온다.)'],
    ambushCry: ['매복이다! 숨어!', '젠장, 따라붙었어!', '나는 빼 줘, 물건만 지켜!', '말이 샜다!', '공항에서부터 붙었나 봐!'],
    betrayOpen: ['물건은?', '(연락책의 손이 천천히 품 안으로 들어간다.)', '…미안하게 됐어. 물건만 두고 가.'],
    betrayCry: ['물건 내놔!', '장부회도 별거 없네.', '여기까지 온 건 고마워.'],
    rivalTag: '다른 조직', fakeTag: '가짜 연락책',
    rivalBark: ['그 물건 내려놔.', '장부회 심부름꾼이군.', '여기서 끝이다.', '물건만 두고 가면 살려 준다.', '비행기 타고 온 보람도 없겠네.', '우리 동네에 장부회 냄새가 나.'],
    fightToast: { ambush: '넘기려는 순간 — 매복이다!', betray: '연락책이 칼을 꺼냈다 — 가짜다!' },
    afterFight: ['…살았네. 덕분에.', '(연락책이 물건을 받아 들고 테이프를 확인한다.)', '장부에 적어 두라고 전해. 오늘 일은 두 줄로.'],
    afterFake: '가짜를 쓰러뜨렸다. 보스의 문자를 기다린다.',
    realHandoff: ['가짜가 먼저 나왔다며. 용케 살아서 왔네.', '(진짜 연락책이 물건을 받아 테이프를 하나하나 확인한다.)', '장부에 적어 두라고 전해. 쥐 한 마리 값까지.'],
    handoff: ['(연락책이 물건을 받아 무게를 가늠한다.)', '먼 길 왔네. 세관은 조용했지?', '좋아. 장부에 적어 두라고 전해.'],
    noCargo: ['물건은? …없으면 말 걸지 마.', '나 아무것도 기다리는 거 없는데요.', '물건부터 가져와.'],
    whereLater: '도착하면 알려 준다',
    customs: ['세관원이 화물을 흘끗 보더니 도장을 찍었다.', '엑스레이 앞에서 화물이 잠깐 멈췄다가 그냥 지나갔다.', '탐지견이 화물 냄새를 맡더니 하품을 했다.'],
  },
  th: {
    optCargo: 'รับพัสดุที่จะส่งไปต่างประเทศ',
    cargoLines: [
      '(อันเดอร์บอสหยิบพัสดุออกมาจากหลังตู้เหล็ก พันเทปแน่นหนา และติดสติกเกอร์ศุลกากรไว้แล้ว)',
      'ข้างในมีอะไรไม่ต้องรู้ ที่ศุลกากรก็บอกว่าเป็นของฝาก',
      'ตั๋วเครื่องบินซื้อเอง ค่าตั๋วบวกไว้ในค่าจ้างแล้ว',
      'ถึงแล้วบอสฝั่งนั้นจะส่งข้อความมา ตอนนั้นแหละจะบอกว่าต้องส่งให้ใคร',
    ],
    cargoName: 'กล่องพัสดุปิดผนึก',
    cargoGot: 'ต้องไปซื้อตั๋วไป{dest}ที่สนามบิน',
    arriveSms: ['ได้ยินว่าของมาถึงแล้ว {who}ที่{area}รออยู่ ส่งให้เงียบ ๆ', 'ยินดีต้อนรับสู่{dest} ของส่งให้{who} ที่{area}', 'คนรับคือ{who}ที่{area} สบตาแล้วพยักหน้าก็พอ'],
    realSms: ['เมื่อกี้มันตัวปลอม ข่าวรั่วจากฝั่งเรา ตัวจริงคือ{who}ที่{area} คราวนี้เช็กก่อนส่ง', 'จัดการตัวปลอมแล้วเหรอ ดีมาก ตัวจริงคือ{who} ที่{area}', 'มีหนูปนมาตัวหนึ่ง คนรับตัวจริงคือ{who}ที่{area} ถือของให้แน่น'],
    ambushOpen: ['มาแล้วเหรอ เดินทางไกลเลย… ของล่ะ—', '(เสียงฝีเท้าดังกรูมาจากทั้งสองฝั่งซอย)'],
    ambushCry: ['โดนซุ่มโจมตี! หลบเร็ว!', 'บ้าเอ๊ย ตามมาจนได้!', 'ไม่ต้องห่วงฉัน ปกป้องของไว้ก็พอ!', 'ข่าวรั่ว!', 'คงตามมาตั้งแต่สนามบิน!'],
    betrayOpen: ['ของล่ะ', '(มือของคนประสานงานค่อย ๆ ล้วงเข้าไปในเสื้อ)', '…ขอโทษด้วยนะ วางของไว้แล้วไปซะ'],
    betrayCry: ['เอาของมา!', 'สมาคมก็แค่นี้เอง', 'ขอบใจที่อุตส่าห์มาถึงนี่'],
    rivalTag: 'แก๊งอื่น', fakeTag: 'คนประสานงานตัวปลอม',
    rivalBark: ['วางของลง', 'เด็กส่งของของสมาคมสินะ', 'จบที่นี่', 'ทิ้งของไว้แล้วจะไว้ชีวิต', 'อุตส่าห์นั่งเครื่องบินมาเสียเปล่า', 'แถวนี้ได้กลิ่นสมาคมบัญชีดำ'],
    fightToast: { ambush: 'ตอนจะส่งของ — ถูกซุ่มโจมตี!', betray: 'คนประสานงานชักมีด — ตัวปลอม!' },
    afterFight: ['…รอดแล้ว ขอบใจนะ', '(คนประสานงานรับของแล้วตรวจเทป)', 'บอกให้จดลงบัญชีด้วย งานวันนี้จดสองบรรทัด'],
    afterFake: 'ล้มตัวปลอมแล้ว รอข้อความจากบอส',
    realHandoff: ['ได้ยินว่าตัวปลอมโผล่มาก่อน ยังรอดมาได้นะ', '(คนประสานงานตัวจริงรับของแล้วตรวจเทปทีละเส้น)', 'บอกให้จดลงบัญชีด้วย รวมค่าหนูตัวนั้นด้วย'],
    handoff: ['(คนประสานงานรับของมาชั่งน้ำหนักในมือ)', 'มาไกลนะ ศุลกากรเงียบดีใช่ไหม', 'ดี บอกให้จดลงบัญชีด้วย'],
    noCargo: ['ของล่ะ …ไม่มีก็อย่ามาคุย', 'ฉันไม่ได้รออะไรนะ', 'เอาของมาก่อน'],
    whereLater: 'จะบอกเมื่อถึง',
    customs: ['เจ้าหน้าที่ศุลกากรเหลือบมองพัสดุแล้วประทับตรา', 'ของหยุดหน้าเครื่องเอกซเรย์ครู่หนึ่ง แล้วก็ผ่านไป', 'สุนัขตรวจค้นดมพัสดุแล้วก็หาว'],
  },
  en: {
    optCargo: 'Take the parcel to ship abroad',
    cargoLines: [
      '(The underboss pulls the cargo out from behind the steel cabinet. It is wrapped tight in tape, a customs sticker already on it.)',
      'You don’t need to know what’s inside. At customs, it’s a souvenir.',
      'Buy your own plane ticket. I’ve added the fare to your pay.',
      'When you land, the boss over there will text you. You’ll learn who gets it then.',
    ],
    cargoName: 'sealed parcel',
    cargoGot: 'Buy a ticket to {dest} at the airport.',
    arriveSms: ['Heard the goods arrived. {who} is waiting in {area}. Hand it over quietly.', 'Welcome to {dest}. The package goes to {who}, {area}.', 'Your receiver is {who} in {area}. Catch their eye, just nod.'],
    realSms: ['That one was a fake. Word leaked on our side. The real one is {who} in {area}. Check before you hand it over this time.', 'You dealt with the fake? Good. The real one is {who}, {area}.', 'There was a rat in the line. The real receiver is {who} in {area}. Hold on to that package.'],
    ambushOpen: ['You made it. Long trip… the goods—', '(Footsteps rush in from both ends of the alley.)'],
    ambushCry: ['Ambush! Get down!', 'Damn, they followed you!', 'Leave me out of it — guard the package!', 'Word got out!', 'They must have tailed you from the airport!'],
    betrayOpen: ['The goods?', '(The contact’s hand slides slowly inside the jacket.)', '…Sorry about this. Leave the package and walk away.'],
    betrayCry: ['Hand over the package!', 'So much for the Ledger.', 'Thanks for coming all this way.'],
    rivalTag: 'Rival crew', fakeTag: 'Fake contact',
    rivalBark: ['Put the package down.', 'The Ledger’s errand runner.', 'This is where it ends.', 'Leave the package and you walk.', 'Shame — all that way on a plane.', 'Smells like the Ledger around here.'],
    fightToast: { ambush: 'Right at the handoff — an ambush!', betray: 'The contact pulled a knife — a fake!' },
    afterFight: ['…We’re alive. Thanks to you.', '(The contact takes the package and checks the tape.)', 'Tell them to write it in the ledger. Two lines for today.'],
    afterFake: 'The fake is down. Wait for the boss’s text.',
    realHandoff: ['Heard a fake showed up first. You made it anyway.', '(The real contact takes the package and checks the tape strip by strip.)', 'Tell them to write it in the ledger. The rat included.'],
    handoff: ['(The contact takes the package and weighs it in one hand.)', 'Long way. Customs was quiet?', 'Good. Tell them to write it in the ledger.'],
    noCargo: ['The package? …No package, no talking.', 'I’m not waiting for anything.', 'Bring the goods first.'],
    whereLater: 'told on arrival',
    customs: ['A customs officer glances at the parcel and stamps you through.', 'The package pauses under the X-ray for a moment, then rolls on.', 'A sniffer dog checks the package and yawns.'],
  },
};
