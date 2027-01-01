/** 346차의 글 — 화살 저항 · 체육관의 권갑과 글러브 · 8층 무에타이 영혼과 층을 떠도는 권투하는 영혼 '나인' */
import type { Lang } from './i18n.ts';
interface Seller { hello: string[]; what: string; whatSay: string[]; who: string; whoSay: string[]; /** 348차 마을에 머무는 때 */ when: string; whenSay: string[]; call: string[]; bye: string; byeSay: string[]; bought: string[]; poor: string[]; busy: string[] }
export interface T346 {
  arrowRes: string; gymBuy: string; gymSold: string[]; gymTip: string;
  muay: Seller; box: Seller; boxName: string; boxSub: string; boxLook: string; boxIdle: string[]; boxNoFight: string[];
  buy: string; got: string;
}
const ko: T346 = {
  arrowRes: '화살 저항', gymBuy: '{item} · {p}', gymTip: '{item}을(를) 샀다. 소지품에서 낀다.',
  gymSold: ['처음 사흘은 손목이 아플 거야. 그게 맞는 거야.', '빨아 쓰지 마. 말려 써.', '벽은 치지 마. 벽이 이겨.', '끼고 잠들지는 말고. 꿈에서도 치게 돼.', '첫 켤레는 다들 버린다고 하고, 다들 못 버려.'],
  buy: '{item} — {p}', got: '{item}을(를) 받았다',
  muay: {
    hello: ['(숨을 고르고 두 손을 모아 이마에 댄다) 지금은 싸울 게 없어요. 말할 시간은 있고요.', '이 층 짐승은 물기 전에 어깨부터 낮춰요. 그때 차면 돼요.', '무기를 들면 손이 무거워져요. 그래서 안 들어요.'],
    what: '그 손에 감은 건 뭔가요?', whatSay: ['밧줄이에요. 우리말로는 까드 츠억. 글러브가 들어오기 전에는 다들 이걸 감고 싸웠어요.', '주먹도 되고 발도 돼요. 발차기가 더 아프죠. 정강이는 주먹보다 오래 단련하니까.', '갑옷 입은 것한테는 권하지 않아요. 사람처럼 생긴 것, 멱살이 잡히는 것한테 쓰세요.'],
    who: '살았을 때도 싸웠나요?', whoSay: ['일곱 살부터요. 첫 대전료로 할머니 틀니를 해 드렸어요.', '백쉰두 번 싸웠어요. 진 건 열아홉 번. 마지막 한 번은 셈에 안 넣어요. 링이 아니었거든요.', '(밧줄 끝을 이로 물어 조인다) 환생하면 치과 의사가 되고 싶어요. 틀니값이 너무 비쌌어요.'],
    when: '언제 마을에 있나요?', whenSay: ['아침 여섯 시부터 열 시, 저녁 여섯 시부터 열 시에는 마을 안에 서 있어요. 그 밖에는 밖에서 싸우고요.', '할머니가 그러셨어요. 해 뜰 때와 해 질 때는 사람을 만나라고.'], call: ['밧줄 권갑 있어요. 지금은 안 싸워요.', '(제자리에서 무릎을 올려 찬다)', '저녁 먹기 전까지는 여기 있을게요.', '매듭은 공짜로 다시 묶어 드려요.'],
    bye: '간다', byeSay: ['무릎은 굽히고, 턱은 당기고. 안녕히 가세요.', '다음에 봐요. 다치지 말고요.'],
    bought: ['헌것이지만 매듭은 내가 다시 묶었어요. 풀리면 내 탓이에요.', '감을 때 숨을 내쉬세요. 들이쉬면서 감으면 싸우다 손이 저려요.'], poor: ['노전이 모자라요. 외상은 안 돼요. 여기서는 다들 갚기 전에 죽더라고요.'], busy: ['지금은 싸우는 중이에요. 이따가요.', '아침저녁 여섯 시에서 열 시 사이에 마을로 와요. 그땐 서 있을게요.'],
  },
  box: {
    hello: ['(허공에 잽을 두 번 넣는다) 어, 손님. 종이 안 울려서 쉬는 시간인 줄 알았네.', '가드 올리고 들어와. 말은 그다음에 해도 돼.', '오늘은 이 층이야. 내일은 몰라. 스파링 상대를 찾아다니거든.'],
    what: '글러브를 끼면 뭐가 다르지?', whatSay: ['발은 못 써. 대신 손이 두 배로 바빠져. 이 아래에서 이것보다 빠른 건 없어.', '힘만 세면 반쪽이야. 발이 가벼워야 주먹도 무거워져. 힘하고 민첩, 둘 다 여기로 들어가.', '갑옷은 치지 마. 손만 상해. 살이 보이는 놈, 얼굴이 있는 놈을 쳐.'],
    who: '왜 나인이라고 부르지?', whoSay: ['마지막 경기에서 심판이 아홉까지 셌어. 나는 아홉에 죽었고.', '열은 아직 못 들었어. 그러니까 진 건 아니지. 규칙이 그래.', '(귀에 손을 댄다) 가끔 들려. 여덟, 아홉… 그다음이 늘 조용해.'],
    when: '언제 마을에 있지?', whenSay: ['낮 열 시부터 두 시, 밤 열 시부터 새벽 두 시. 그때는 마을 안에 있어.', '나머지는 마을 문 밖이야. 좁은 데서는 발이 안 풀리거든.'], call: ['글러브 볼 사람. 지금 쉬는 시간이야.', '마을 안은 바닥이 고르네. 발이 편해.', '종 울리기 전에 와.'],
    bye: '간다', byeSay: ['다리 멈추지 마. 멈추면 세기 시작하니까.', '종 울리면 나와. 안 울려도 나오고.'],
    bought: ['솔기가 터졌지. 내 것이었거든. 안에 솜은 새로 채웠어.', '왼손부터 껴. 오른손부터 끼면 재수가 없대. 해 봤는데 정말이더라.'], poor: ['노전이 모자라네. 외상은 안 받아. 코너에 빚쟁이가 앉아 있으면 집중이 안 되거든.'], busy: ['지금은 라운드 중이야.'],
  },
  boxName: '나인', boxSub: '권투하는 영혼 · 아홉까지 센 사람', boxLook: '낡은 글러브를 목에 걸고 허공에 주먹을 넣는다. 발은 한 번도 멈추지 않는다. 귀 한쪽이 양배추처럼 뭉개졌고, 그쪽 귀로 무언가를 듣고 있는 것 같다.',
  boxIdle: ['잽, 잽, 스트레이트. 잽, 잽…', '…여덟, 아홉.', '누가 셌는데. 분명히 셌는데.', '턱 당기고. 턱.', '물 뱉을 양동이 본 사람 없지?', '(제 그림자와 주먹을 섞는다)'], boxNoFight: ['종도 안 울렸는데 치면 반칙이야.', '링 밖에서는 안 받아.'],
};
const th: T346 = {
  arrowRes: 'ต้านธนู', gymBuy: '{item} · {p}', gymTip: 'ซื้อ{item}แล้ว สวมได้จากกระเป๋า',
  gymSold: ['สามวันแรกข้อมือจะเจ็บ แบบนั้นแหละถูกแล้ว', 'อย่าซัก ผึ่งให้แห้งก็พอ', 'อย่าไปชกกำแพง กำแพงชนะ', 'อย่าใส่นอนล่ะ เดี๋ยวไปชกในฝันด้วย', 'คู่แรกใครๆ ก็บอกจะทิ้ง แล้วก็ทิ้งไม่ลงกันทุกคน'],
  buy: '{item} — {p}', got: 'ได้รับ{item}แล้ว',
  muay: {
    hello: ['(ผ่อนลมหายใจ พนมมือแตะหน้าผาก) ตอนนี้ไม่มีอะไรให้สู้ มีเวลาคุยค่ะ', 'สัตว์ชั้นนี้ก่อนจะกัดมันจะลดไหล่ลงก่อน เตะตอนนั้นได้เลย', 'ถืออาวุธแล้วมือหนัก ก็เลยไม่ถือค่ะ'],
    what: 'ที่พันมืออยู่นั่นคืออะไร?', whatSay: ['คาดเชือกค่ะ ก่อนมีนวม ใครๆ ก็พันแบบนี้ขึ้นชก', 'ใช้ได้ทั้งหมัดทั้งเท้า เตะเจ็บกว่า เพราะหน้าแข้งเราฝึกมานานกว่าหมัด', 'กับพวกใส่เกราะไม่แนะนำค่ะ ใช้กับพวกที่หน้าตาเหมือนคน พวกที่จับคอเสื้อได้'],
    who: 'ตอนมีชีวิตก็ชกมวยเหรอ?', whoSay: ['ตั้งแต่เจ็ดขวบค่ะ ค่าตัวครั้งแรกเอาไปทำฟันปลอมให้ยาย', 'ชกมาร้อยห้าสิบสองครั้ง แพ้สิบเก้า ครั้งสุดท้ายไม่นับ เพราะไม่ใช่บนเวที', '(กัดปลายเชือกดึงให้แน่น) เกิดใหม่อยากเป็นหมอฟันค่ะ ค่าฟันปลอมมันแพงเกินไป'],
    when: 'อยู่ในหมู่บ้านตอนไหน?', whenSay: ['หกโมงเช้าถึงสิบโมง กับหกโมงเย็นถึงสี่ทุ่ม จะยืนอยู่ในหมู่บ้านค่ะ นอกนั้นออกไปสู้ข้างนอก', 'ยายบอกว่า ตอนตะวันขึ้นกับตะวันตกให้ไปเจอคน'], call: ['มีคาดเชือกนะคะ ตอนนี้ไม่ได้สู้', '(ตีเข่าอยู่กับที่)', 'จะอยู่ตรงนี้ก่อนถึงเวลาข้าวเย็นค่ะ', 'มัดปมใหม่ให้ฟรีค่ะ'],
    bye: 'ไปล่ะ', byeSay: ['ย่อเข่า เก็บคาง โชคดีนะคะ', 'ไว้เจอกันใหม่ อย่าเจ็บตัวนะคะ'],
    bought: ['ของเก่าแต่ปมนี่มัดใหม่เองค่ะ ถ้าหลุดถือว่าเป็นความผิดเรา', 'ตอนพันให้หายใจออก ถ้าหายใจเข้าแล้วพัน เดี๋ยวชกๆ ไปมือจะชา'], poor: ['โอบอลไม่พอค่ะ เชื่อไม่ได้นะ ที่นี่ใครๆ ก็ตายก่อนจะใช้หนี้'], busy: ['ตอนนี้กำลังสู้อยู่ค่ะ เดี๋ยวก่อนนะ', 'ช่วงหกโมงถึงสิบโมง ทั้งเช้าและค่ำ จะเข้าไปยืนในหมู่บ้านค่ะ'],
  },
  box: {
    hello: ['(ปล่อยหมัดแย็บใส่อากาศสองที) อ้าว ลูกค้า ระฆังไม่ดัง นึกว่ายังพักยก', 'ยกการ์ดก่อนค่อยเข้ามา เรื่องคุยไว้ทีหลังได้', 'วันนี้อยู่ชั้นนี้ พรุ่งนี้ไม่รู้ ข้าเดินหาคู่ซ้อมน่ะ'],
    what: 'ใส่นวมแล้วต่างกันยังไง?', whatSay: ['เท้าใช้ไม่ได้ แต่มือจะยุ่งขึ้นสองเท่า ข้างล่างนี้ไม่มีอะไรเร็วกว่านี้แล้ว', 'มีแต่แรงก็ได้แค่ครึ่ง เท้าต้องเบา หมัดถึงจะหนัก พลังกับความคล่องแคล่วไหลเข้ามาที่นี่ทั้งคู่', 'อย่าไปชกเกราะ เสียมือเปล่าๆ ชกพวกที่เห็นเนื้อ พวกที่มีหน้า'],
    who: 'ทำไมถึงเรียกว่าไนน์?', whoSay: ['นัดสุดท้ายกรรมการนับถึงเก้า ข้าตายตอนเก้า', 'สิบยังไม่ได้ยินเลย ก็แปลว่ายังไม่แพ้ กติกามันว่าอย่างนั้น', '(เอามือป้องหู) บางทีก็ได้ยินนะ แปด เก้า… แล้วก็เงียบทุกที'],
    when: 'อยู่ในหมู่บ้านตอนไหน?', whenSay: ['สิบโมงถึงบ่ายสอง กับสี่ทุ่มถึงตีสอง ช่วงนั้นอยู่ในหมู่บ้าน', 'นอกนั้นอยู่นอกประตู ที่แคบๆ ขยับเท้าไม่ออก'], call: ['ใครจะดูนวมบ้าง ตอนนี้พักยก', 'พื้นในหมู่บ้านเรียบดี สบายเท้า', 'มาก่อนระฆังดังนะ'],
    bye: 'ไปล่ะ', byeSay: ['อย่าหยุดเท้า หยุดเมื่อไหร่เขาเริ่มนับ', 'ระฆังดังก็ออกมา ไม่ดังก็ออกมา'],
    bought: ['ตะเข็บปริหน่อย ก็ของข้าเองนี่ ข้างในยัดนุ่นใหม่แล้ว', 'ใส่ข้างซ้ายก่อน เขาว่าใส่ขวาก่อนจะซวย ข้าลองแล้ว จริง'], poor: ['โอบอลไม่พอนี่ ไม่รับเชื่อ มีเจ้าหนี้นั่งอยู่มุมเวทีแล้วข้าไม่มีสมาธิ'], busy: ['ตอนนี้กำลังชกอยู่'],
  },
  boxName: 'ไนน์', boxSub: 'วิญญาณนักมวยสากล · คนที่ถูกนับถึงเก้า', boxLook: 'คล้องนวมเก่าไว้ที่คอ ปล่อยหมัดใส่อากาศ เท้าไม่เคยหยุดสักครั้ง หูข้างหนึ่งบี้เหมือนกะหล่ำปลี และเหมือนกำลังฟังอะไรบางอย่างด้วยหูข้างนั้น',
  boxIdle: ['แย็บ แย็บ หมัดตรง แย็บ แย็บ…', '…แปด เก้า', 'มีคนนับอยู่ ได้ยินชัดๆ ว่ามีคนนับ', 'เก็บคาง คาง', 'ใครเห็นถังบ้วนน้ำบ้างไหม', '(ชกกับเงาตัวเอง)'], boxNoFight: ['ระฆังยังไม่ดัง ชกแบบนี้ฟาวล์นะ', 'นอกเวทีข้าไม่รับ'],
};
const en: T346 = {
  arrowRes: 'Resists arrows', gymBuy: '{item} · {p}', gymTip: 'You bought {item}. Put them on from your bag.',
  gymSold: ['Your wrists will hurt for three days. That’s how it should be.', 'Don’t wash them. Air them.', 'Don’t hit walls. Walls win.', 'Don’t fall asleep in them. You’ll box in your dreams too.', 'Everyone says they’ll throw out the first pair. Nobody can.'],
  buy: '{item} — {p}', got: 'You received {item}',
  muay: {
    hello: ['(Steadies her breath, palms together at her brow) Nothing to fight right now. I have time to talk.', 'The beasts on this floor drop a shoulder before they bite. That’s when you kick.', 'A weapon makes the hand heavy. So I don’t carry one.'],
    what: 'What’s that around your hands?', whatSay: ['Rope. We call it kard chuek. Before gloves came, everybody fought like this.', 'Fists and feet both work. The kick hurts more. We train the shin longer than the fist.', 'I wouldn’t use it on anything in armour. Use it on things shaped like people, things with a collar to grab.'],
    who: 'Did you fight when you were alive?', whoSay: ['Since I was seven. My first purse bought my grandmother her dentures.', 'A hundred and fifty-two fights. I lost nineteen. I don’t count the last one. It wasn’t in a ring.', '(Pulls the rope tight with her teeth) In my next life I want to be a dentist. Those dentures cost far too much.'],
    when: 'When are you in the village?', whenSay: ['From six to ten in the morning, and six to ten in the evening, I stand inside the village. The rest of the time I’m out fighting.', 'My grandmother used to say: at sunrise and sunset, go and meet people.'], call: ['Rope wraps for sale. I’m not fighting right now.', '(Drives a knee up on the spot)', 'I’ll be here until supper.', 'I’ll retie your knots for free.'],
    bye: 'Leave', byeSay: ['Knees bent, chin down. Go well.', 'See you again. Don’t get hurt.'],
    bought: ['They’re old, but I retied the knots myself. If they come loose, blame me.', 'Breathe out while you wrap. Breathe in and your hands go numb mid-fight.'], poor: ['You’re short of obols. No credit. Down here people keep dying before they pay.'], busy: ['I’m in a fight. Later.', 'Six to ten, morning and evening, I’m in the village. I’ll be standing still then.'],
  },
  box: {
    hello: ['(Two jabs at the air) Oh, a customer. No bell, so I thought we were between rounds.', 'Guard up, then come in. Talk can wait.', 'This floor today. Tomorrow, who knows. I walk around looking for a sparring partner.'],
    what: 'What’s different with gloves on?', whatSay: ['You can’t use your feet. Your hands get twice as busy instead. Nothing down here is faster.', 'Strength alone is only half of it. Light feet make a heavy fist. Strength and Agility both end up in here.', 'Don’t hit armour. You only hurt your hands. Hit the ones with skin showing, the ones with a face.'],
    who: 'Why do they call you Nine?', whoSay: ['In my last fight the referee counted to nine. I died on nine.', 'I never heard ten. So I haven’t lost. That’s the rule.', '(Cups an ear) I hear it sometimes. Eight, nine… and then it’s always quiet.'],
    when: 'When are you in the village?', whenSay: ['Ten in the morning till two, and ten at night till two. That’s when I’m inside the village.', 'Otherwise I’m outside the gate. My feet don’t loosen up in tight places.'], call: ['Anyone for gloves? It’s the break between rounds.', 'The ground’s even in here. Easy on the feet.', 'Get here before the bell.'],
    bye: 'Leave', byeSay: ['Don’t stop your feet. That’s when they start counting.', 'Come out when the bell rings. Come out if it doesn’t.'],
    bought: ['The seam’s split. They were mine. I put new stuffing in.', 'Left hand first. Right hand first is bad luck, they say. I tried it. They’re right.'], poor: ['You’re short of obols. I don’t do credit. I can’t focus with a creditor in my corner.'], busy: ['I’m mid-round.'],
  },
  boxName: 'Nine', boxSub: 'A boxing soul · counted to nine', boxLook: 'Worn gloves hang from his neck while he throws punches at the air. His feet never stop once. One ear is crushed like a cabbage, and he seems to be listening to something with it.',
  boxIdle: ['Jab, jab, straight. Jab, jab…', '…eight, nine.', 'Somebody was counting. I’m sure somebody was.', 'Chin down. Chin.', 'Nobody’s seen a spit bucket, have they?', '(Trades punches with his own shadow)'], boxNoFight: ['No bell yet. That’s a foul.', 'I don’t take fights outside the ring.'],
};
export const X346: Record<Lang, T346> = { ko, th, en };

/** 346차 나인이 오늘 있는 층: 마을이 있는 층을 윤회력 하루(두 시간)마다 옮겨 다닌다 — 모두에게 같다 (8층은 무에타이 영혼의 자리라 뺀다) */
const BOX_FLOORS = [2, 3, 4, 5, 6, 7, 9, 14];
export function boxerFloor(now = Date.now()): number { const d = Math.floor(now / 7_200_000); return BOX_FLOORS[((d * 2654435761) >>> 0) % BOX_FLOORS.length]; }
