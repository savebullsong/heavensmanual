// 154차: 게임 시간(윤회력 · 예배일은 일요일 — 346차) · 몸의 눈금(굶주림 · 목마름 · 피로) · 졸기 · 각성 · 죽음의 이유
import type { Lang } from './i18n.ts';
import { X311 } from './i311.ts';

export type DeathWhy = 'starve' | 'thirst' | 'fatigue' | 'drown' | 'fall' | 'burn' | 'thorn' | 'car' | 'beaten' | 'pk' | 'demon' | 'angel' | 'heat' | 'cold' | 'ill' | 'gamble' | 'wound' | 'dama' | 'shot'; // 184차 탈루스의 목숨 걸기 // 156차(2) 열사 · 동사 · 156차(3) 병사 (어떤 병인지는 i156b illWhy)

export interface T154 {
  needH: string; needD: string; needF: string;
  needHDesc: string; needDDesc: string; needFDesc: string; obesePer: string;
  fatSt: { move: string; move2: string; idle: string; nod: string; doze: string; rest: string };
  fatSlow: string; fatSlowOn: string; fatWarn: string; fatAt: string;
  hungerAuto: string; hungerManual: string; thirstAuto: string; thirstManual: string;
  hungerMiss: string; thirstMiss: string; obeseMissH: string; obeseMissD: string;
  bodyNote: string;
  svcWhen: string; svcLeft: string; svcToday: string;
  svcEve: string; svcDay: string; svcDayYw: string;
  svcNext: string; svcDone: string; noeulTell: string; palaceSvc: string;
  rule1: string;
  svcAbsentNoeul: string[][]; svcAbsentYw: string[][];
  timeTip: string;
  why: Record<DeathWhy, string>;
  hTime: string;
}

const ko: T154 = {
  needH: '굶주림', needD: '목마름', needF: '피로',
  needHDesc: '{n}/20칸 · 칸마다 체력 5%가 잠긴다 · 다음 끼니까지 {t} · 가방의 음식 {k}개',
  needDDesc: '{n}/8칸 · 칸마다 체력 12.5%가 잠긴다 · 다음 물까지 {t} · 가방의 마실 것 {k}개',
  needFDesc: '{n}/20칸 · 칸마다 체력 5%가 잠긴다 · {st}',
  obesePer: '비만 — 칸마다 5개씩',
  fatSt: {
    move: '몸을 쓰는 중 — 쌓인다',
    move2: '쉬지 않고 움직인 지 1시간이 넘었다 — 두 배로 쌓인다',
    idle: '가만히 있다 — 쌓이지 않는다',
    nod: '서서 꾸벅 — 아주 천천히 풀린다',
    doze: '주저앉아 존다 — 천천히 풀린다',
    rest: '쉬는 중 — 풀린다',
  },
  fatSlow: '각성 {t} 남음 — 절반만 쌓인다',
  fatSlowOn: '{item} — {m}분 동안 피로가 절반만 쌓인다.',
  fatWarn: '피로 {n}/20 — 쉬어야 한다. (호텔 · 망토를 덮고 쉬기 · 우주새의 볏짚 · 가만히 서서 졸기)',
  fatAt: '피로 {n}/20',
  hungerAuto: '배가 고파 {item}을(를) 먹었다. 굶주림이 한 칸 풀렸다.',
  hungerManual: '{item}을(를) 먹었다. 굶주림이 한 칸 풀렸다.',
  thirstAuto: '목이 말라 {item}을(를) 마셨다. 목마름이 한 칸 풀렸다.',
  thirstManual: '{item}을(를) 마셨다. 목마름이 한 칸 풀렸다.',
  hungerMiss: '먹을 것이 없다. 굶주림 {n}/20 — 체력 5%가 잠겼다.',
  thirstMiss: '마실 것이 없다. 목마름 {n}/8 — 체력 12.5%가 잠겼다.',
  obeseMissH: '끼니 — 음식이 {k}개뿐이었다. 굶주림 {n}/20.',
  obeseMissD: '끼니 — 마실 것이 {k}개뿐이었다. 목마름 {n}/8.',
  bodyNote: '체력 막대 밑의 가는 줄 셋 — 굶주림 · 목마름 · 피로. 접속한 1시간(게임의 반나절)마다 음식 1개와 물 1개를 저절로 먹고, 없으면 칸마다 체력이 잠긴다. 피로는 움직이고 싸우고 일할 때만 쌓인다. 영격을 누르면 크게 보인다.',
  svcWhen: '예배일',
  svcLeft: '윤회력 {n}일 뒤',
  svcToday: '오늘',
  svcEve: '종이 한 번 울렸다. 내일은 일요일, 예배일이다 — 하루 종일.',
  svcDay: '예배일의 종이 울렸다. 곧 노을이 데리러 온다.',
  svcDayYw: '예배일의 종이 울렸다. 곧 황색날개가 데리러 온다.',
  svcNext: '예배는 일요일마다, 하루 종일 열립니다. 그날 천국에 있으면 노을 님이나 황색날개가 모시러 갑니다. 다음 예배일은 {t}.',
  svcDone: '이번 예배는 이미 드렸다. 다음 예배일은 {t}.',
  noeulTell: '예배는 일요일마다, 하루 종일이야. 다음 예배일은 {t}. 그날 천국에 있으면 내가 데리러 간다. 숨지 마.',
  palaceSvc: '예배는 일요일마다, 하루 종일이에요. 그날 천국에 계시면 노을 님이 모시러 가세요. 숨어 봤자 소용없고요. 다음 예배일은 {t}.',
  rule1: '하나. 종교행사는 반드시 가요. 예배는 일요일이고, 그날 천국에 있으면 언제든 노을 님이나 제가 모시러 가요. 어느 성소일지는 그날 정해져요.',
  svcAbsentNoeul: [
    ['…어디 갔었지.', '예배일이었다. 천국의 모든 영혼이 자리를 채웠는데, 네 자리만 비어 있었다.', '다음 예배일엔 내가 먼저 찾으러 간다.'],
    ['예배일에 보이지 않더군.', '변명은 듣지 않는다. 다음엔 칼을 뽑기 전에 와 있어라.'],
  ],
  svcAbsentYw: [
    ['어디 갔었어요? 예배일에 안 보이던데요.', '다들 자리를 지켰어요. 노을 님이 몇 번이나 문 쪽을 보셨는지 몰라요.', '다음엔 꼭 와요. 제 옆자리 비워 둘게요.'],
    ['저기요, 지난 예배일에 어디 계셨어요?', '…다음 예배일엔 같이 가요. 약속이에요.'],
  ],
  timeTip: '윤회력 — 현실 2시간이 하루, 12일이 현실 하루 · 일요일은 예배일',
  why: {
    starve: '당신은 아사했습니다.',
    thirst: '당신은 탈수사했습니다.',
    fatigue: '당신은 피로사했습니다.',
    drown: '당신은 익사했습니다.',
    fall: '당신은 추락사했습니다.',
    ill: '당신은 병으로 사망했습니다.',
    dama: X311.ko.dama.death,
    wound: '당신은 상처가 깊어 쓰러졌습니다.', // 249차: 부상으로 막대가 다 잠겼다
    heat: '당신은 열사했습니다.',
    cold: '당신은 동사했습니다.',
    burn: '당신은 불에 타 죽었습니다.',
    thorn: '당신은 가시덤불에 찢겨 죽었습니다.',
    car: '당신은 교통사고로 사망했습니다.',
    beaten: '당신은 맞아 죽었습니다.',
    shot: '당신은 총에 맞아 죽었습니다.', // 346차
    pk: '당신은 살해당했습니다.',
    demon: '악마에게 징벌받았습니다.',
    angel: '천사에게 심판받았습니다.',
    gamble: '도박은 죽음으로 걷는 길이다.',
  },
  hTime: '{h}시간',
};

const th: T154 = {
  needH: 'ความหิว', needD: 'ความกระหาย', needF: 'ความล้า',
  needHDesc: '{n}/20 ช่อง · ทุกช่องล็อกพลังชีวิต 5% · มื้อต่อไปอีก {t} · อาหารในกระเป๋า {k} ชิ้น',
  needDDesc: '{n}/8 ช่อง · ทุกช่องล็อกพลังชีวิต 12.5% · น้ำครั้งต่อไปอีก {t} · เครื่องดื่มในกระเป๋า {k} ขวด',
  needFDesc: '{n}/20 ช่อง · ทุกช่องล็อกพลังชีวิต 5% · {st}',
  obesePer: 'อ้วน — ช่องละ 5 ชิ้น',
  fatSt: {
    move: 'กำลังใช้แรง — สะสม',
    move2: 'เคลื่อนไหวไม่หยุดเกิน 1 ชั่วโมงแล้ว — สะสมสองเท่า',
    idle: 'อยู่นิ่ง ๆ — ไม่สะสม',
    nod: 'ยืนสัปหงก — คลายลงช้ามาก',
    doze: 'นั่งหลับ — คลายลงช้า ๆ',
    rest: 'กำลังพัก — คลายลง',
  },
  fatSlow: 'ตื่นตัวอีก {t} — สะสมแค่ครึ่งเดียว',
  fatSlowOn: '{item} — {m} นาทีนี้ความล้าสะสมแค่ครึ่งเดียว',
  fatWarn: 'ความล้า {n}/20 — ต้องพักแล้ว (โรงแรม · ห่มเสื้อคลุมพัก · ฟางของร้านนกจักรวาล · ยืนสัปหงก)',
  fatAt: 'ความล้า {n}/20',
  hungerAuto: 'หิวจึงกิน{item} ความหิวคลายลงหนึ่งช่อง',
  hungerManual: 'กิน{item}แล้ว ความหิวคลายลงหนึ่งช่อง',
  thirstAuto: 'คอแห้งจึงดื่ม{item} ความกระหายคลายลงหนึ่งช่อง',
  thirstManual: 'ดื่ม{item}แล้ว ความกระหายคลายลงหนึ่งช่อง',
  hungerMiss: 'ไม่มีอะไรกิน ความหิว {n}/20 — พลังชีวิต 5% ถูกล็อก',
  thirstMiss: 'ไม่มีอะไรดื่ม ความกระหาย {n}/8 — พลังชีวิต 12.5% ถูกล็อก',
  obeseMissH: 'มื้อนี้ — มีอาหารแค่ {k} ชิ้น ความหิว {n}/20',
  obeseMissD: 'มื้อนี้ — มีเครื่องดื่มแค่ {k} ขวด ความกระหาย {n}/8',
  bodyNote: 'เส้นบาง ๆ สามเส้นใต้หลอดพลังชีวิต — ความหิว · ความกระหาย · ความล้า ทุก 1 ชั่วโมงที่ออนไลน์ (ครึ่งวันในเกม) จะกินอาหาร 1 ชิ้นและน้ำ 1 ขวดเอง ถ้าไม่มี พลังชีวิตจะถูกล็อกทีละช่อง ความล้าสะสมเฉพาะตอนเดิน สู้ หรือทำงาน แตะระดับวิญญาณเพื่อขยายแถบเหล่านี้',
  svcWhen: 'วันนมัสการ',
  svcLeft: 'อีก {n} วันปฏิทินเวียนเกิด',
  svcToday: 'วันนี้',
  svcEve: 'ระฆังดังครั้งหนึ่ง พรุ่งนี้วันอาทิตย์ เป็นวันนมัสการ — ทั้งวัน',
  svcDay: 'ระฆังวันนมัสการดังแล้ว อีกไม่นานโนอึลจะมารับ',
  svcDayYw: 'ระฆังวันนมัสการดังแล้ว อีกไม่นานปีกเหลืองจะมารับ',
  svcNext: 'มีพิธีนมัสการตลอดทั้งวันทุกวันอาทิตย์ ถ้าอยู่บนสวรรค์ในวันนั้น ท่านโนอึลหรือปีกเหลืองจะไปรับ วันนมัสการครั้งต่อไป: {t}',
  svcDone: 'รอบนี้นมัสการไปแล้ว วันนมัสการครั้งต่อไป: {t}',
  noeulTell: 'พิธีนมัสการมีทุกวันอาทิตย์ ทั้งวัน วันนมัสการครั้งหน้าคือ {t} ถ้าอยู่บนสวรรค์วันนั้นข้าจะไปรับ อย่าซ่อนตัว',
  palaceSvc: 'มีพิธีนมัสการตลอดทั้งวันทุกวันอาทิตย์ค่ะ ถ้าวันนั้นคุณอยู่บนสวรรค์ ท่านโนอึลจะไปรับ หลบไปก็ไม่มีประโยชน์ วันนมัสการครั้งต่อไป: {t}',
  rule1: 'หนึ่ง ต้องไปพิธีทางศาสนาเสมอค่ะ วันนมัสการคือวันอาทิตย์ ถ้าอยู่บนสวรรค์วันนั้น ท่านโนอึลหรือฉันจะไปรับได้ทุกเมื่อ จะเป็นศาสนสถานไหนก็แล้วแต่วันนั้นค่ะ',
  svcAbsentNoeul: [
    ['…ไปไหนมา', 'วันนั้นเป็นวันนมัสการ วิญญาณทุกดวงบนสวรรค์มานั่งประจำที่ มีเพียงที่ของเจ้าที่ว่างอยู่', 'วันนมัสการครั้งหน้า ข้าจะไปตามหาเจ้าก่อน'],
    ['วันนมัสการไม่เห็นเจ้าเลย', 'ไม่ต้องแก้ตัว ครั้งหน้ามาก่อนที่ข้าจะชักดาบ'],
  ],
  svcAbsentYw: [
    ['ไปไหนมาคะ วันนมัสการไม่เห็นเลย', 'ทุกคนนั่งประจำที่หมด ท่านโนอึลหันไปมองประตูไม่รู้กี่ครั้ง', 'ครั้งหน้ามานะคะ ฉันจะเว้นที่ข้าง ๆ ไว้ให้'],
    ['นี่ วันนมัสการคราวก่อนอยู่ไหนคะ', '…วันนมัสการครั้งหน้าไปด้วยกันนะ สัญญาแล้วนะคะ'],
  ],
  timeTip: 'ปฏิทินเวียนเกิด — 2 ชั่วโมงในโลกจริงเท่ากับหนึ่งวันในปฏิทินเวียนเกิด และ 12 วันในปฏิทินนี้เท่ากับหนึ่งวันในโลกจริง · วันอาทิตย์เป็นวันนมัสการ',
  why: {
    starve: 'คุณอดอาหารตาย',
    thirst: 'คุณขาดน้ำตาย',
    fatigue: 'คุณตายเพราะเหนื่อยล้า',
    drown: 'คุณจมน้ำตาย',
    fall: 'คุณตกจากที่สูงตาย',
    ill: 'คุณเสียชีวิตด้วยโรคภัย',
    dama: X311.th.dama.death,
    wound: 'คุณล้มลงเพราะบาดแผลสาหัส',
    heat: 'คุณตายเพราะลมแดด',
    cold: 'คุณหนาวตาย',
    burn: 'คุณถูกไฟคลอกตาย',
    thorn: 'คุณถูกหนามฉีกร่างตาย',
    car: 'คุณเสียชีวิตจากอุบัติเหตุจราจร',
    beaten: 'คุณถูกทำร้ายจนตาย',
    shot: 'คุณถูกยิงเสียชีวิต',
    pk: 'คุณถูกฆาตกรรม',
    demon: 'คุณถูกปีศาจลงทัณฑ์',
    angel: 'คุณถูกทูตสวรรค์พิพากษา',
    gamble: 'การพนันคือทางเดินสู่ความตาย',
  },
  hTime: '{h} ชม.',
};

const en: T154 = {
  needH: 'Hunger', needD: 'Thirst', needF: 'Fatigue',
  needHDesc: '{n}/20 notches · each locks 5% of HP · next meal in {t} · {k} food items in your bag',
  needDDesc: '{n}/8 notches · each locks 12.5% of HP · next drink in {t} · {k} drinks in your bag',
  needFDesc: '{n}/20 notches · each locks 5% of HP · {st}',
  obesePer: 'Obese — 5 per notch',
  fatSt: {
    move: 'Using your body — it builds',
    move2: 'Moving nonstop for over an hour — it builds twice as fast',
    idle: "Standing still — it doesn't build",
    nod: 'Nodding off on your feet — it eases very slowly',
    doze: 'Dozing on the ground — it eases slowly',
    rest: 'Resting — it eases',
  },
  fatSlow: 'Alert for {t} — builds at half speed',
  fatSlowOn: '{item} — fatigue builds at half speed for {m} min.',
  fatWarn: 'Fatigue {n}/20 — you need rest. (Hotel · rest under a cloak · the straw at the Cosmic Bird · doze on your feet)',
  fatAt: 'Fatigue {n}/20',
  hungerAuto: 'Hungry, you ate the {item}. One notch of hunger eased.',
  hungerManual: 'You ate the {item}. One notch of hunger eased.',
  thirstAuto: 'Thirsty, you drank the {item}. One notch of thirst eased.',
  thirstManual: 'You drank the {item}. One notch of thirst eased.',
  hungerMiss: 'Nothing to eat. Hunger {n}/20 — 5% of your HP is locked.',
  thirstMiss: 'Nothing to drink. Thirst {n}/8 — 12.5% of your HP is locked.',
  obeseMissH: 'Mealtime — only {k} food items. Hunger {n}/20.',
  obeseMissD: 'Mealtime — only {k} drinks. Thirst {n}/8.',
  bodyNote: 'The three thin bars under your HP show hunger · thirst · fatigue. Every hour online (half a game day), you automatically consume 1 serving of food and 1 unit of water. If you run out, your HP locks one notch at a time. Fatigue only builds while you move, fight or work. Tap your soul rank to enlarge the bars.',
  svcWhen: 'Service day',
  svcLeft: 'in {n} Samsara days',
  svcToday: 'today',
  svcEve: 'The bell rang once. Tomorrow is Sunday, the day of service — all day.',
  svcDay: 'The bell of the service day rang. Noeul is coming for you.',
  svcDayYw: 'The bell of the service day rang. Yellow Wing is coming for you.',
  svcNext: 'Service is held every Sunday, all day long. If you are in heaven that day, Lady Noeul or Yellow Wing will come for you. Next service day: {t}.',
  svcDone: 'You already attended this service. Next service day: {t}.',
  noeulTell: 'Service is every Sunday and lasts the whole day. The next service day is {t}. If you are in heaven that day, I come for you. Don\'t hide.',
  palaceSvc: 'Services last all day every Sunday. If you’re in Heaven that day, Lady Noeul will come for you. Hiding won’t help. Next service day: {t}.',
  rule1: 'First, attendance is mandatory. Service day is Sunday. If you’re in Heaven that day, Lady Noeul or I may come for you at any time. We’ll find out which sanctuary that day.',
  svcAbsentNoeul: [
    ['…Where were you.', 'It was the day of service. Every soul in heaven filled the pews. Only your seat was empty.', 'Next service day, I come looking for you first.'],
    ['You were nowhere to be seen on service day.', "I won't hear excuses. Next time, be there before I draw my sword."],
  ],
  svcAbsentYw: [
    ["Where were you? I didn't see you on the service day.", 'Everyone kept their seats. You should have seen how often Lady Noeul looked at the door.', "Come next time. I'll save the seat next to me."],
    ['Hey, where were you last service day?', "…Let's go together next service day. Promise."],
  ],
  timeTip: 'Samsara calendar — 2 real hours make one Samsara day, and 12 Samsara days make one real day · Sunday is the day of service',
  why: {
    starve: 'You starved to death.',
    thirst: 'You died of dehydration.',
    fatigue: 'You died of exhaustion.',
    drown: 'You drowned.',
    fall: 'You fell to your death.',
    ill: 'You died of illness.',
    dama: X311.en.dama.death,
    wound: 'You collapsed from your wounds.',
    heat: 'You died of heatstroke.',
    cold: 'You froze to death.',
    burn: 'You burned to death.',
    thorn: 'You were torn apart by thorns.',
    car: 'You died in a traffic accident.',
    beaten: 'You were beaten to death.',
    shot: 'You were shot dead.',
    pk: 'You were murdered.',
    demon: 'You were punished by a demon.',
    angel: 'You were judged by an angel.',
    gamble: 'Gambling is a road that leads to death.',
  },
  hTime: '{h}h',
};

export const X154: Record<Lang, T154> = { ko, th, en };
