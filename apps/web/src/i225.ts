// 225차 글자: 결속(예전 파티) — 대화 · 계약 관리 · 자리 · 부활 장소 공유 · 권속은 혼자 하는 이의 도구 · 귓속말
import type { Lang } from './i18n.ts';

export interface T225 {
  bondBtn: string; bondTitle: string; tabChat: string; tabPact: string;
  pactDesc: string; pactMembers: string; addPact: string; endPact: string; endAsk: string; endYes: string; endNo: string;
  pickTitle: string; pickNone: string; pickFull: string; leader: string; me: string;
  whereHere: string; whereFar: string; whereUnknown: string; whereAgo: string; atoneTag: string; hellFloor: string;
  chatEmpty: string; chatPh: string; chatSend: string; chatRoom: string; chatSlow: string; chatNew: string;
  famBond: string; famBondOff: string; famInst: string; famInstOff: string;
  respawnShared: string;
  stallNoHit: string; stallDown: string; stallOff: string; stallOuch: Record<'gate' | 'ration' | 'acubus' | 'magwi', string[]>;
  stallFar: string; stallKilled: string; stallKilledNoOwner: string; stallSomeone: string; stallWake: Record<'gate' | 'ration' | 'acubus' | 'magwi', string[]>; stallCalm: Record<'gate' | 'ration' | 'acubus' | 'magwi', string[]>;
  bondRespawnBtn: string; bondRecOff: string; bondDeath: string;
  whUsage: string; whMenu: string; whTo: string; whFrom: string; whOff: string; whGuest: string; whSlow: string; whNoRoute: string; whSelf: string; whNoReply: string; whBad: string;
}

export const X225: Record<Lang, T225> = {
  ko: {
    bondBtn: '결속', bondTitle: '결속', tabChat: '대화', tabPact: '계약 관리',
    pactDesc: '결속 계약을 맺은 자들은 지옥에서 동행할 수 있다. 전리품 공유, 불공정한 거래, 절도, 폭력도 상호 간에는 범죄로 취급되지 않는다. 서로의 위치를 알 수 있다. 단, 최대 4인까지만 계약할 수 있으며, 4인이 차지 않으면 남은 자리에 권속도 함께한다. 그 이상의 인원이 참여하는 경우 속죄에 항거하거나 반역을 꾀하는 불순세력으로 규정되어 감찰국과 군단병에게 해체될 것이다. 결속은 1명이 부활 장소를 정해 다른 인원의 부활을 유도할 수 있으며, 그 층의 상층과 하층에 있는 인원까지 가능하다.',
    pactMembers: '결속 {n}/4', addPact: '추가 계약', endPact: '계약 해지', endAsk: '결속 계약을 해지할까? 남은 자들의 결속은 그대로 이어진다.', endYes: '해지한다', endNo: '그만둔다',
    pickTitle: '누구와 계약할까 — 곁의 영혼', pickNone: '곁에 계약할 영혼이 없다. 같은 곳에 있는 영혼에게만 제안할 수 있다.', pickFull: '결속은 네 명까지다. 더 늘리면 불순세력이 된다.', leader: '처음 맺은 자', me: '나',
    whereHere: '곁에 있다', whereFar: '{zone}', whereUnknown: '어디 있는지 아직 모른다', whereAgo: '{zone} · {m}분 전', atoneTag: '부활 장소', hellFloor: '지옥 {f}층',
    chatEmpty: '아직 나눈 말이 없다. 어디에 있든 결속에게 닿는다.', chatPh: '결속에게 할 말', chatSend: '보내기', chatRoom: '서버 길이 닫혀 같은 곳의 결속에게만 전했다.', chatSlow: '말이 너무 빠르다. 잠시 뒤에.', chatNew: '결속 · {name}: {t}',
    famBond: '결속계약이 진행되는 동안 권속의 계약은 발휘되지 않는다.', famBondOff: '{name}이(가) 물러났다 — 결속계약이 진행되는 동안 권속의 계약은 발휘되지 않는다.',
    famInst: '결속 · 결사로 들어온 인스턴트에서는 권속의 계약이 발휘되지 않는다.', famInstOff: '{name}이(가) 물러났다 — 결속 · 결사로 들어온 인스턴트에서는 권속을 부를 수 없다.',
    respawnShared: '결속의 부활 장소 — {name}이(가) 있는 속죄의 회당에서 깨어났다.',
    stallNoHit: '마을 안에서 장사하는 권속에게는 손을 댈 수 없다.', stallDown: '쓰러졌다', stallOff: '아직 판매 권속을 칠 수 없다 — 곧 열린다.',
    stallOuch: {
      magwi: ['장사하는 궁수를 치다니. 활은 내려놨는데요.', '아파요. 기록판에도 안 남는 상처네요.', '값은 말로 깎아 주세요.', '주인님께 말할 거예요. …들어 줄진 모르지만.'],
      gate: ['문지기를 치는 놈은 처음 보는군.', '물건은 안 판다. 이제는.', '내 주인이 이걸 알면…', '방패도 없이 장사하라더니.'],
      ration: ['배급표는 없다고!', '이 빵은 네 것이 아니야.', '아야, 장부가 찢어진다!', '줄 서서 사라니까!'],
      acubus: ['장사하는 날개를 치다니, 촌스럽게.', '값을 깎으려면 말로 해.', '흥, 깃털 하나 안 떨어진다.', '주인님께 이를 거야.'],
    },
    stallFar: '닿지 않는다 — 그 권속 곁에 서야 칠 수 있다.',
    stallKilled: '{by}이(가) {owner}의 권속 {m}을(를) 쓰러뜨렸다.', stallKilledNoOwner: '{by}이(가) 장사하던 권속 {m}을(를) 쓰러뜨렸다.', stallSomeone: '판매 권속',
    stallWake: {
      magwi: ['…좋아요. 오늘은 맞힐게요.', '시위 걸었어요. 도망가요, 지금.', '판매 끝. 지금부터는 양궁장이에요.'],
      gate: ['문지기를 깨웠군. 후회할 거다.', '장사는 끝났다. 이제 지킨다.', '창은 팔지 않는다. 쓴다.'],
      ration: ['줄도 안 서고 손부터?', '배급은 끝났어. 매만 남았지.', '장부에 네 이름을 적어 둘게.'],
      acubus: ['어머, 손님이 아니었네.', '흠집 내면 값이 오르는 거 알아?', '날개 펴게 만들다니, 예의가 없구나.'],
    },
    stallCalm: {
      magwi: ['…갔네요. 화살 주우러 가야겠어요.', '다시 장사할게요. 활은 무릎에 두고요.'],
      gate: ['…다시 자리를 지킨다.', '물건은 아직 그대로다.'],
      ration: ['어디까지 셌더라.', '자, 다시 장사.'],
      acubus: ['머리가 다 헝클어졌잖아.', '다음 손님은 지갑부터 꺼내 줘.'],
    },
    bondRespawnBtn: '결속의 회당에서 깨어나기 ({n}층)', bondDeath: '쓰러졌다… 결속한 {name}이(가) 있는 {where}속죄의 회당에서 깨어난다.', bondRecOff: '결속의 부활로 층을 건넜다 — 이번 지옥 길의 기록은 남지 않는다.',
    whUsage: '귓속말: /귓속말 아이디 할 말  ·  답장: /r 할 말', whMenu: '귓속말', whTo: '→ {id}: {t}', whFrom: '{who}의 귓속말: {t}', whOff: '{id}에게 닿지 않았다 — 지금 접속해 있지 않다.', whGuest: '귓속말은 가입한 영혼끼리만 할 수 있다.',
    whSlow: '귓속말이 너무 잦다. 잠시 뒤에.', whNoRoute: '귓속말 길이 아직 열리지 않았다 — 서버에 이어진 뒤에 다시.', whSelf: '자기에게는 귓속말할 수 없다.', whNoReply: '답할 귓속말이 아직 없다.', whBad: '아이디 뒤에 할 말을 적어야 한다.',
  },
  th: {
    bondBtn: 'พันธะ', bondTitle: 'พันธะ', tabChat: 'สนทนา', tabPact: 'จัดการสัญญา',
    pactDesc: 'ผู้ทำสัญญาพันธะเดินทางร่วมกันในนรกและเห็นตำแหน่งของกันและกันได้ การแบ่งของที่ได้มา การแลกเปลี่ยนที่ไม่เป็นธรรม การขโมยและการใช้ความรุนแรงระหว่างสมาชิกไม่นับเป็นอาชญากรรม ทำสัญญาได้สูงสุด 4 คน ถ้าไม่ครบ 4 คน บริวารจะร่วมเดินทางในช่องที่ว่าง หากเกินกำหนดจะถือเป็นกลุ่มที่ต่อต้านการไถ่บาปหรือคิดกบฏ สำนักตรวจการและทหารกองพลจะเข้าสลายกลุ่ม สมาชิกคนหนึ่งกำหนดจุดคืนชีพร่วมกันได้ จุดนี้ใช้ได้กับผู้ที่อยู่ชั้นเดียวกันและชั้นที่ติดกันทั้งด้านบนและด้านล่าง',
    pactMembers: 'พันธะ {n}/4', addPact: 'ทำสัญญาเพิ่ม', endPact: 'ยกเลิกสัญญา', endAsk: 'ยกเลิกสัญญาพันธะไหม? คนที่เหลือยังคงพันธะต่อไป', endYes: 'ยกเลิก', endNo: 'ไม่ทำ',
    pickTitle: 'ทำสัญญากับใคร — วิญญาณใกล้ ๆ', pickNone: 'ไม่มีวิญญาณให้ทำสัญญาใกล้ ๆ เสนอได้เฉพาะคนที่อยู่ที่เดียวกัน', pickFull: 'พันธะมีได้สี่คน มากกว่านั้นจะเป็นกลุ่มก่อความไม่สงบ', leader: 'ผู้เริ่มสัญญา', me: 'ฉัน',
    whereHere: 'อยู่ใกล้ ๆ', whereFar: '{zone}', whereUnknown: 'ยังไม่รู้ว่าอยู่ที่ไหน', whereAgo: '{zone} · {m} นาทีก่อน', atoneTag: 'จุดคืนชีพ', hellFloor: 'นรกชั้น {f}',
    chatEmpty: 'ยังไม่มีบทสนทนา ข้อความถึงพันธะได้ทุกที่', chatPh: 'พูดกับพันธะ', chatSend: 'ส่ง', chatRoom: 'เส้นทางเซิร์ฟเวอร์ปิดอยู่ ส่งถึงพันธะที่อยู่ที่เดียวกันเท่านั้น', chatSlow: 'พูดเร็วเกินไป รอสักครู่', chatNew: 'พันธะ · {name}: {t}',
    famBond: 'ระหว่างสัญญาพันธะ สัญญาบริวารจะไม่มีผล', famBondOff: '{name} ถอยไปแล้ว — ระหว่างสัญญาพันธะ สัญญาบริวารจะไม่มีผล',
    famInst: 'ในอินสแตนซ์ที่เข้ามาแบบพันธะหรือสมาคม สัญญาบริวารไม่มีผล', famInstOff: '{name} ถอยไปแล้ว — ในอินสแตนซ์แบบพันธะหรือสมาคมเรียกบริวารไม่ได้',
    respawnShared: 'จุดคืนชีพของพันธะ — ตื่นขึ้นที่หอไถ่บาปที่ {name} อยู่',
    stallNoHit: 'บริวารที่ค้าขายในหมู่บ้าน แตะต้องไม่ได้', stallDown: 'ล้มลงแล้ว', stallOff: 'ยังตีบริวารค้าขายไม่ได้ — อีกไม่นาน',
    stallOuch: {
      magwi: ['ทำนักธนูที่กำลังขายของได้ลงคอหรือคะ ทั้งที่ฉันวางธนูลงแล้วแท้ ๆ', 'เจ็บค่ะ แผลที่ไม่ขึ้นกระดานด้วย', 'จะต่อราคาก็พูดกันดี ๆ นะคะ', 'ฉันจะฟ้องนายท่านค่ะ …แต่ไม่รู้ว่าท่านจะฟังไหม'],
      gate: ['ไม่เคยเห็นใครกล้าตีผู้เฝ้าประตู', 'ไม่ขายแล้ว ตอนนี้น่ะ', 'ถ้านายท่านรู้เข้า…', 'สั่งให้ขายของทั้งที่ไม่มีโล่'],
      ration: ['ไม่มีบัตรปันส่วนนะ!', 'ขนมปังนี่ไม่ใช่ของเจ้า', 'โอ๊ย สมุดบัญชีจะขาด!', 'บอกให้เข้าแถวซื้อไง!'],
      acubus: ['ตีปีกข้าตอนกำลังขายของเนี่ยนะ เชยจริง ๆ', 'จะต่อราคาก็พูดดี ๆ', 'หึ ขนสักเส้นก็ไม่ร่วง', 'จะฟ้องนายท่าน'],
    },
    stallFar: 'ไม่ถึง — ต้องยืนใกล้บริวารตัวนั้นจึงจะตีได้',
    stallKilled: '{by} ล้ม {m} บริวารของ {owner} ลงแล้ว', stallKilledNoOwner: '{by} ล้มบริวารค้าขาย {m} ลงแล้ว', stallSomeone: 'บริวารค้าขาย',
    stallWake: {
      magwi: ['…ได้ค่ะ วันนี้ฉันจะยิงให้โดน', 'ขึ้นสายธนูแล้วค่ะ รีบหนีไปเดี๋ยวนี้นะคะ', 'ปิดร้านแล้วค่ะ ตั้งแต่นี้ไปที่นี่เป็นสนามยิงธนู'],
      gate: ['ปลุกผู้เฝ้าประตูซะแล้ว จะเสียใจ', 'เลิกขายแล้ว ตอนนี้เฝ้าอย่างเดียว', 'หอกไม่ได้มีไว้ขาย มีไว้ใช้'],
      ration: ['ไม่เข้าแถวแต่ลงมือก่อนเลยเหรอ', 'ปันส่วนหมดแล้ว เหลือแต่ไม้เรียว', 'จะจดชื่อเจ้าไว้ในบัญชี'],
      acubus: ['อ้าว ไม่ใช่ลูกค้าหรอกเหรอ', 'รู้ไหม ทำรอยไว้ราคาขึ้นนะ', 'ทำให้ต้องกางปีก ไม่มีมารยาทเลย'],
    },
    stallCalm: {
      magwi: ['…ไปแล้วสินะคะ ฉันคงต้องไปเก็บลูกธนูแล้ว', 'จะกลับไปขายของต่อนะคะ คราวนี้จะวางธนูไว้บนตัก'],
      gate: ['…กลับมาเฝ้าที่เดิม', 'ของยังอยู่ครบ'],
      ration: ['นับถึงไหนแล้วนะ', 'เอาล่ะ ขายต่อ'],
      acubus: ['ผมยุ่งหมดแล้ว', 'ลูกค้าคนต่อไป หยิบกระเป๋าเงินออกมาก่อนนะ'],
    },
    bondRespawnBtn: 'ตื่นที่หอไถ่บาปของพันธะ (ชั้น {n})', bondDeath: 'คุณล้มลง… คุณจะตื่นที่หอไถ่บาป{where}ซึ่ง {name} ผู้ร่วมพันธะของคุณอยู่', bondRecOff: 'ข้ามชั้นด้วยการคืนชีพของพันธะ — การเดินทางในนรกรอบนี้จะไม่ถูกบันทึก',
    whUsage: 'กระซิบ: /w ไอดี ข้อความ  ·  ตอบ: /r ข้อความ', whMenu: 'กระซิบ', whTo: '→ {id}: {t}', whFrom: 'กระซิบจาก {who}: {t}', whOff: 'ส่งข้อความไม่ถึง {id} — ตอนนี้ไม่ได้ออนไลน์', whGuest: 'กระซิบได้เฉพาะวิญญาณที่สมัครแล้ว',
    whSlow: 'กระซิบถี่เกินไป รอสักครู่', whNoRoute: 'ทางกระซิบยังไม่เปิด — ลองใหม่หลังเชื่อมเซิร์ฟเวอร์', whSelf: 'กระซิบถึงตัวเองไม่ได้', whNoReply: 'ยังไม่มีกระซิบให้ตอบ', whBad: 'ต้องเขียนข้อความหลังไอดี',
  },
  en: {
    bondBtn: 'Bond', bondTitle: 'Bond', tabChat: 'Talk', tabPact: 'Pact',
    pactDesc: 'A bond pact lets you travel together in Hell and see each other’s locations. Sharing loot, unfair trades, theft and violence between members don’t count as crimes. Up to four people can join. Familiars fill any empty slots. Larger groups are considered subversives resisting atonement or plotting rebellion, and the Inspectorate and the legionaries will disband them. One member can set a shared respawn point. It works for members on that floor and on the floors immediately above and below.',
    pactMembers: 'Bond {n}/4', addPact: 'Add to pact', endPact: 'End pact', endAsk: 'End your bond pact? The others stay bound.', endYes: 'End it', endNo: 'Keep it',
    pickTitle: 'Bind with whom — souls nearby', pickNone: 'No soul nearby to bind with. You can only offer to souls in the same place.', pickFull: 'A bond holds four. Any more is a subversive faction.', leader: 'First to bind', me: 'me',
    whereHere: 'Nearby', whereFar: '{zone}', whereUnknown: 'Whereabouts unknown yet', whereAgo: '{zone} · {m} min ago', atoneTag: 'Revival place', hellFloor: 'Hell floor {f}',
    chatEmpty: 'Nothing said yet. Your words reach your bond wherever they are.', chatPh: 'Say to your bond', chatSend: 'Send', chatRoom: 'The server route is closed — only bond mates in the same place heard it.', chatSlow: 'Too fast. Wait a moment.', chatNew: 'Bond · {name}: {t}',
    famBond: 'While the bond pact lasts, familiar contracts do not take effect.', famBondOff: '{name} withdrew — familiar contracts do not take effect while the bond pact lasts.',
    famInst: 'Familiar contracts do not take effect in an instance entered as a bond or society.', famInstOff: '{name} withdrew — no familiars in an instance entered as a bond or society.',
    respawnShared: 'Your bond\'s revival place — you woke in the Hall of Atonement where {name} stands.',
    stallNoHit: 'You can\'t lay a hand on a familiar trading inside a village.', stallDown: 'Down', stallOff: 'Trading familiars can\'t be struck yet — soon.',
    stallOuch: {
      magwi: ['Hitting an archer who\'s selling? I put my bow down.', 'Ow. A wound that won\'t even make the board.', 'Haggle with words, please.', 'I\'ll tell my owner. …Whether they listen, who knows.'],
      gate: ['First fool I\'ve seen hit a gatekeeper.', 'Not selling. Not anymore.', 'If my master hears of this…', 'And they told me to run a stall without a shield.'],
      ration: ['No ration card, I said!', 'This bread isn\'t yours.', 'Ow — you\'ll tear the ledger!', 'Queue up and buy, like everyone!'],
      acubus: ['Hitting me in the wings while I’m minding the stall? How uncouth.', 'Haggle with words, darling.', 'Hmph. Not one feather fell.', 'I\'m telling my master.'],
    },
    stallFar: 'Out of reach — stand by that familiar to strike it.',
    stallKilled: '{by} struck down {owner}\'s familiar {m}.', stallKilledNoOwner: '{by} struck down the trading familiar {m}.', stallSomeone: 'a trading familiar',
    stallWake: {
      magwi: ['…All right. Today I won’t miss.', 'String\'s on. Run, now.', 'Shop\'s closed. This is a range now.'],
      gate: ['You woke a gatekeeper. You\'ll regret it.', 'Shop\'s closed. Now I guard.', 'The spear isn\'t for sale. It\'s for use.'],
      ration: ['No queue, just fists?', 'Rations are over. Only the switch is left.', 'I\'m writing your name in the ledger.'],
      acubus: ['Oh — not a customer after all.', 'Scratch me and the price goes up, you know.', 'Making me spread my wings? How rude.'],
    },
    stallCalm: {
      magwi: ['…Gone. I should go pick up the arrows.', 'Back to selling. Bow on my lap.'],
      gate: ['…Back to my post.', 'The goods are all still here.'],
      ration: ['What number was I on?', 'Right. Back to business.'],
      acubus: ['My hair is a mess now.', 'Next customer: wallet first, please.'],
    },
    bondRespawnBtn: 'Wake at your bond\'s hall (floor {n})', bondDeath: 'You fell… You’ll wake up in the {where}Hall of Atonement alongside {name}, your bond partner.', bondRecOff: 'You changed floors by respawning with your bond — this run through Hell won’t be recorded.',
    whUsage: 'Whisper: /w id message  ·  Reply: /r message', whMenu: 'Whisper', whTo: '→ {id}: {t}', whFrom: '{who} whispers: {t}', whOff: '{id} is not online right now.', whGuest: 'Only registered souls can whisper.',
    whSlow: 'Whispering too often. Wait a moment.', whNoRoute: 'The whisper route is not open yet — try again once connected to the server.', whSelf: 'You can\'t whisper to yourself.', whNoReply: 'No whisper to reply to yet.', whBad: 'Write your message after the id.',
  },
};
