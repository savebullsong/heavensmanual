/** 312차 글: 바바오요 시내버스 · 할 일 15 차장의 부탁 · 16 떠내려간 자루 */
import type { Lang } from './i18n.ts';

export interface X312T {
  /** 처음 남의 더미를 보았을 때 한 번 */ loot: string;
  bus: {
    name: string; freeWord: string; hi: string[]; ride: string; rideFree: string; send: string; poor: string; noFight: string;
    stopOk: string[]; bye: string[]; off: string[]; honk: string[]; free: string[];
    ring: string; ringing: string; next: string; nextSoon: string; on: string; line: string; guide: string; guideBtn: string; where: Record<number, string>;
    /** 0 장례식장 앞 · 1 대성당 뒤 · 2 시장 끝 사거리 · 3 강변길 · 4 동쪽 골목 */
    stops: [string, string, string, string, string];
  };
  env: {
    title: string; step: string[]; item: string; note: string;
    ask: string[]; yes: string; rideOnly: string; ok: string; hint: string; got: string; about: string; wait: string[]; notMe: string;
    btn: string; give: string[][]; cash: string; again: string; all: string;
    colCome: string[]; colShort: string[]; pay: string; thatsAll: string; poor: string; paid: string[]; draw: string; paidToast: string;
    back: string[]; free: string; shots: string; win: string; hunt: string; dead: string; deadLook: string; deadNote: string; gone: string;
  };
  sack: {
    title: string; step: string[]; item: string; note: string;
    ask: string[]; yes: string; no: string; ok: string; refuse: string; hint: string; wait: string[]; busy: string;
    found: string; last: string; decoy: string[]; look: string; search: string;
    heavy: string; tell: string; open: string; whistle: string;
    come: string[]; boss: string[]; pay: string; bye: string;
    knot: string; person: string; mermaid: string; caught: string; sorry: string; hunt: string; win: string; empty: string; after: string[];
  };
}

const ko: X312T = {
  loot: '흐리게 보이는 것은 떨군 사람 몫이다. 3초가 지나면 먼저 밟는 사람이 임자다.',
  bus: {
    name: '{n}번 버스 기사', freeWord: '무료', hi: ['빨리 타요. 뒤에서 경적 울리기 전에.', '문은 반만 열려요. 나머지 반은 작년에 떨어졌어요.', '앞자리 비었어요. 뒷자리는 닭이 탔고.', '브레이크 말고는 다 새것이에요. 농담이에요. 브레이크만 새것이에요.', '거스름돈 없어요. 노래는 있어요.'],
    ride: '탄다 ({p})', rideFree: '탄다 (무료)', send: '보낸다', poor: '그 돈으론 문턱까지예요.', noFight: '이대로는 못 탄다.',
    stopOk: ['서요, 서! 문 조심하고.', '한 명? 한 명이면 서죠.', '손 봤어요!', '끼이익— 됐죠?'], bye: ['안 타요? 그럼 갑니다!', '다음 차는 십 분 뒤예요. 아마도.', '손은 왜 들었대.'],
    off: ['다리가 아직 흔들린다.', '귀에서 노래가 안 끝난다.', '땅이 이렇게 조용한 거였나.'],
    honk: ['빵! 빵빵!', '비켜요, 비켜! 브레이크가 새것이 아니라고!', '거기 길이에요, 길!', '거기 서 있으면 동상도 비켜요!'],
    free: ['아, 그 얼굴. 들었어요. 그냥 타요.', '차장이 그린 그림이랑 똑같네. 귀만 빼고.', '당신은 공짜예요. 노래 신청은 유료고.'],
    ring: '벨을 누른다', ringing: '내릴 곳을 찾는 중', next: '다음 · {to}', nextSoon: '곧 · {to}', on: '{n}번 버스에 탔다. 내릴 때는 벨을 누른다.', line: '{n}번 · {where}', guide: '버스는 다섯 대. 번호마다 도는 길이 다르다. 아무 데서나 누르면 선다.', guideBtn: '버스 번호를 묻는다',
    where: { 3: '큰길을 끝까지 갔다가 강변길로 돌아온다', 7: '장례식장 앞 큰길과 그 아랫골목을 돈다', 12: '대성당을 끼고 시장길로 돈다', 15: '동쪽 큰길에서 강변길로 내려간다', 21: '큰길에서 대성당 동쪽으로 꺾어 강변길을 지난다' },
    stops: ['장례식장 앞', '대성당 뒤', '시장 끝 사거리', '강변길', '동쪽 골목'],
  },
  env: {
    title: '차장의 부탁',
    step: ['버스 {a}번 · {b}번 · {c}번을 세워 기사에게서 봉투에 넣을 돈을 받는다. 지붕 위에 봉투가 떠 있는 버스다. ({n}/3)', '세 대치를 다 받았다. 수금원이 알아서 찾아온다고 했다.', '모자란 돈을 내 지갑에서 채웠다. 「{stop}」의 차장에게 돌아간다.', '수금원이 총을 뽑았다.', '수금원을 쓰러뜨렸다. 「{stop}」의 차장에게 돌아간다.'],
    item: '차장의 봉투', note: '겉에 버스 번호 셋이 연필로 적혀 있다. 받을 때마다 하나씩 줄을 긋게 되어 있다.',
    ask: ['저기요, 발 빠르죠? 딱 보면 알아요. 저는 이 정류장을 못 비워서요.', '오늘 정오에 수금원이 와요. 버스 한 대에 이십 달러씩. 안 내면 그날 밤에 버스가 타요. 안에 사람이 있어도 타요.', '{a}번, {b}번, {c}번이 아직 안 냈어요. 이 봉투 들고 가서 기사님들한테 받아다 주실래요?'],
    yes: '봉투를 맡는다', rideOnly: '버스만 타러 왔어요', ok: '고마워요. 손만 들면 서요. 세 대치 다 모이면 수금원이 먼저 찾아올 거예요. 그 사람들, 사람 찾는 건 진짜 잘하거든요.', hint: '길에 다니는 버스를 누르면 선다. 번호는 지붕과 앞머리에 적혀 있다.', got: '빈 봉투를 받았다.', about: '봉투 이야기를 한다', wait: ['{a}번, {b}번, {c}번이에요. 숫자는 지붕에도 있어요. 새들도 읽으라고.', '정오가 가까워요. 여기선 종소리 말고 오토바이 소리로 알아요.', '기사님들 표정이 안 좋아도 이해하세요. 자기 돈 내면서 웃는 사람 없잖아요.'], notMe: '그 봉투는 「{stop}」 차장 거예요. 저는 제 봉투만 알아요.',
    btn: '봉투를 내민다',
    give: [
      ['벌써 왔어요? 여기, 스무 장. 다 맞아요. 세지 마세요. 손에 땀 나서 두 장이 붙었을 뿐이에요.', '이번 주만 세 번째 봉투예요. 봉투값은 누가 내는지 몰라.'],
      ['아침 내내 학생만 탔어요. 교복은 반값이거든요. …열여섯 장. 넷은 모자라요.', '모자란다고 말해 줘요. 말만 해 줘요. 내 이름은 빼고.'],
      ['막내 약값이 먼저였어요. 아홉 장이 전부예요.', '미안해요. 당신한테 미안할 일은 아닌데, 지금 앞에 있는 게 당신이라서.'],
    ],
    cash: '봉투에 {p}를 넣었다. {n}/3', again: '난 아까 냈어요. 두 번 내는 건 그 사람들한테만 해요.', all: '세 대치를 다 모았다. 봉투가 생각보다 얇다.',
    colCome: ['봉투. 그거 내 거야. 네가 들고 있을 뿐이고.', '(침을 묻혀 센다) 스물… 서른여섯… 마흔다섯.'], colShort: ['세 대면 육십이지. 여긴 마흔다섯이고. 십오가 어디로 갔을까.', '버스가 먹었나, 네가 먹었나. 난 둘 다 배를 갈라 볼 수 있어.'],
    pay: '내 지갑에서 {p}를 채워 넣는다', thatsAll: '그게 전부라고 말한다', poor: '지갑을 열어 보았다. {p}가 안 된다.', paid: ['육십. …셈이 되는 사람이네. 오래 살겠어. 이 동네 기준으로.', '차장한테 전해. 다음 주에도 정오라고.'], draw: '전부라고. 그래. 그럼 너도 전부 내놔.', paidToast: '{p}를 채워 넣었다.',
    back: ['다 냈다고요? 모자랐을 텐데. …당신 돈으로요?', '왜 그랬냐고 안 물을게요. 물으면 갚아야 할 것 같아서.', '대신 이 동네 버스는 이제 공짜예요. 기사님들한테 얼굴을 그려서 돌릴게요. 그림은 못 그려요. 이해하세요.'],
    free: '바바오요 버스와 차장의 정류장 버스가 이번 생 동안 무료다.', shots: '큰길 쪽에서 총소리가 두 번 났다. 새들이 한꺼번에 날아올랐다.', win: '봉투의 {a}와 수금원의 지갑. 합쳐서 {p}가 됐다.', hunt: '찾는 건 내가 잘한다고 했지.',
    dead: '차장이 정류장에 누워 있다. 한 발은 아직 버스 계단 높이에 걸쳐 있다.', deadLook: '총 맞은 자리가 둘이다. 손가락 사이에 끼워 둔 지폐는 그대로다. 아무도 가져가지 않았다.', deadNote: '주머니에서 쪽지가 나왔다. {a}, {b}, {c}. 그 아래에 「고마워요」라고 쓰다 말았다.', gone: '정류장에 아무도 없다. 버스는 그래도 선다.',
  },
  sack: {
    title: '떠내려간 자루',
    step: ['강변에서 물결이 이상하게 도는 곳을 살펴 떠내려간 공구 자루 넷을 찾는다. ({n}/4)', '자루 넷을 다 찾았다. 마지막 자루는 유난히 무겁다.', '지부장과 목수가 총을 뽑았다.'],
    item: '젖은 공구 자루', note: '노끈이 물을 먹어 매듭이 돌처럼 단단하다. 흔들면 안에서 쇠 부딪는 소리가 난다.',
    ask: ['어젯밤에 물이 손가락 넷만큼 올랐어. 기둥에 묶어 둔 자루 넷이 떠내려갔고. 톱이랑 끌이랑, 내 손가락 같은 것들이야.', '강변을 따라가면서 물을 봐. 바람도 없는데 물결이 도는 데가 있어. 자루는 가라앉다 말고 숨을 쉬거든.', '넷이야. 셋 아니고 넷. 찾아 줄래?'],
    yes: '찾아볼게요', no: '물은 보기만 할래요', ok: '찾으면 열지는 마. 연장은 젖은 채로 꺼내면 녹이 슬어. …그것뿐이야.', refuse: '그래. 강은 늘 거기 있으니까.', hint: '강변에 물결이 도는 곳이 생겼다. 누르면 가서 살펴본다.',
    wait: ['넷이야. 세고 있어.', '아래쪽으로 갔을 거야. 강은 위로는 안 가.', '안 열어 봤지? 아니, 그냥. 녹슬까 봐.'], busy: '지금은 살펴볼 수 없다.',
    found: '자루를 찾았다 {n}/4', last: '자루를 찾았다 4/4', decoy: ['메기가 내 손을 보더니 실망한 얼굴로 가라앉았다.', '자동차 타이어다. 작은 물고기 가족이 세 들어 산다.', '코코넛이 혼자 돌고 있었다. 이유는 없어 보인다.', '밥그릇이 엎어진 채 떠 있다. 누군가 저녁을 먹다 나간 모양이다.'], look: '바람이 없는데 물결이 한자리에서 돈다.', search: '물에 손을 넣어 더듬는다…',
    heavy: '마지막 자루다. 흔들어도 쇳소리가 나지 않는다.', tell: '다 찾았다는 걸 알린다', open: '자루를 열어 본다', whistle: '강 쪽으로 휘파람을 길게 불었다.',
    come: ['넷 다? …이것도?', '젖었네. 고마워. 정말로. 이제 그거 이리 줘.'], boss: ['수고했어. 요즘 부탁받은 일을 끝까지 하는 사람이 드물어.', '안 열어 봤지? …표정 보니까 안 열어 봤네. 좋아. 오래 살아.'], pay: '{p}를 받았다.', bye: '강에서 번 돈은 강에서 써.',
    knot: '매듭이 두 번 묶여 있다. 연장을 묶는 매듭이 아니다.', person: '사람이 들어 있다. 살았는지 죽었는지 모르겠다. 살아 있을 가능성은 없어 보인다.', mermaid: '인어가 아니라면.', caught: '열지 말라고 했을 텐데.', sorry: '미안해. 나도 넷째는 몰랐어. …아니야. 알았어.', hunt: '강을 봤으면 강에 남아야지.', win: '강변이 다시 조용해졌다.', empty: '자루가 비어 있다. 젖은 자국이 물가까지 이어진다. 발자국은 없다.',
    after: ['연장은 잘 말랐어. 톱은 하나 버렸고.', '강변에 물결 도는 데가 또 있으면… 그냥 지나가. 응.', '지부장님이 안부 전하래. 아니, 안 전해도 된대.'],
  },
};

const en: X312T = {
  loot: 'Faded drops belong to whoever earned them. After 3 seconds, the first person to step on them takes them.',
  bus: {
    name: 'Driver of No. {n}', freeWord: 'free', hi: ['Hop on, quick, before someone honks behind me.', 'The door opens halfway. The other half fell off last year.', 'Front seat\'s free. The back seat has a chicken in it.', 'Everything\'s new but the brakes. Kidding. Only the brakes are new.', 'No change. I do have music.'],
    ride: 'Get on ({p})', rideFree: 'Get on (free)', send: 'Wave it on', poor: 'That gets you as far as the step.', noFight: 'I can\'t get on like this.',
    stopOk: ['Stopping, stopping! Mind the door.', 'Just one? I stop for one.', 'I saw your hand!', 'Screeeech. There. Happy?'], bye: ['Not coming? Then I\'m off!', 'Next one\'s in ten minutes. Maybe.', 'So why wave?'],
    off: ['My legs are still shaking.', 'That song won\'t leave my ears.', 'Was the ground always this quiet?'],
    honk: ['HONK! Honk honk!', 'Move, move! These brakes aren\'t new!', 'That\'s a road you\'re standing on. A road!', 'Even a statue would step aside!'],
    free: ['Ah, that face. I heard. Just get on.', 'You look just like the conductor\'s drawing. Except the ears.', 'You ride free. Song requests still cost.'],
    ring: 'Ring the bell', ringing: 'Looking for a place to stop', next: 'Next · {to}', nextSoon: 'Soon · {to}', on: 'You are on bus No. {n}. Ring the bell to get off.', line: 'No. {n} · {where}', guide: 'There are five buses, and each number runs its own loop. Tap one anywhere and it stops.', guideBtn: 'Ask about the numbers',
    where: { 3: 'the avenue to its far end, then back along the river road', 7: 'the avenue by the funeral home and the lanes below it', 12: 'around the cathedral and through the market street', 15: 'the east end of the avenue, then down to the river road', 21: 'the avenue, a turn east of the cathedral, then the river road' },
    stops: ['Funeral home', 'Behind the cathedral', 'Corner at the end of the market', 'River road', 'East lane'],
  },
  env: {
    title: 'The conductor\'s favor',
    step: ['Stop buses No. {a}, No. {b} and No. {c} and collect the money for the envelope from their drivers. They are the ones with an envelope floating over the roof. ({n}/3)', 'You have the money from all three. The collector is supposed to find you.', 'You made up the shortfall from your own wallet. Go back to the conductor at “{stop}”.', 'The collector drew a gun.', 'You took the collector down. Go back to the conductor at “{stop}”.'],
    item: 'Conductor\'s envelope', note: 'Three bus numbers are pencilled on the front, each one meant to be crossed out when it\'s paid.',
    ask: ['Excuse me, you\'re quick on your feet, aren\'t you? I can tell. I can\'t leave this stop.', 'The collector comes at noon. Twenty dollars a bus. If we don\'t pay, that bus burns the same night. With people in it or without.', 'No. {a}, No. {b} and No. {c} haven\'t paid. Could you take this envelope round to the drivers for me?'],
    yes: 'Take the envelope', rideOnly: 'I only came for the bus', ok: 'Thank you. Raise a hand and they\'ll stop. Once you have all three, the collector will come to you. Finding people is what they\'re good at.', hint: 'Tap a bus on the road and it stops. The number is on the roof and over the windscreen.', got: 'You take the empty envelope.', about: 'Talk about the envelope', wait: ['No. {a}, No. {b}, No. {c}. The numbers are on the roofs too. So the birds can read them.', 'It\'s nearly noon. Here you can tell by the motorbikes, not the bells.', 'Don\'t mind the drivers\' faces. Nobody smiles handing over their own money.'], notMe: 'That envelope belongs to the conductor at “{stop}”. I only know my own.',
    btn: 'Hold out the envelope',
    give: [
      ['Here already? Twenty, all of it. Don\'t count. Two of them are just stuck together, my hands were sweating.', 'Third envelope this week. I wonder who pays for the envelopes.'],
      ['Schoolkids all morning. Uniforms ride half price. …Sixteen. It\'s four short.', 'Tell them it\'s short. Just tell them. Leave my name out.'],
      ['My youngest needed medicine first. Nine is everything I have.', 'I\'m sorry. It isn\'t you I should be sorry to, but you\'re the one standing here.'],
    ],
    cash: '{p} goes into the envelope. {n}/3', again: 'I paid already. Paying twice is something I only do for them.', all: 'That\'s all three. The envelope is thinner than you expected.',
    colCome: ['The envelope. It\'s mine. You\'re only holding it.', '(licks a thumb and counts) Twenty… thirty-six… forty-five.'], colShort: ['Three buses is sixty. This is forty-five. Now where did fifteen go?', 'Did the buses eat it, or did you? I can open either one up and look.'],
    pay: 'Make up {p} from my own wallet', thatsAll: 'Tell him that\'s all of it', poor: 'You open your wallet. You don\'t have {p}.', paid: ['Sixty. …Someone who can add. You\'ll live long. By local standards.', 'Tell the conductor. Next week, noon again.'], draw: 'All of it. Fine. Then I\'ll have all of you.', paidToast: 'You put in {p}.',
    back: ['All paid? But it must have been short. …With your own money?', 'I won\'t ask why. If I ask, I\'ll feel I have to pay you back.', 'So the buses here are free for you now. I\'ll draw your face and pass it round the drivers. I can\'t draw. Please understand.'],
    free: 'Buses in Babahoyo, and the conductors\' stop-to-stop rides, are free for the rest of this life.', shots: 'Two shots from the direction of the avenue. Every bird went up at once.', win: '{a} from the envelope and the rest from the collector\'s wallet. {p} in all.', hunt: 'I told you finding people is what I do.',
    dead: 'The conductor is lying at the stop. One foot is still raised to the height of a bus step.', deadLook: 'He was hit twice. The bills are still folded between his fingers. Nobody took them.', deadNote: 'There is a note in his pocket. {a}, {b}, {c}. Under the numbers he had started to write “thank y”.', gone: 'There is nobody at the stop. The bus stops anyway.',
  },
  sack: {
    title: 'The sacks that drifted away',
    step: ['Search the riverbank wherever the water circles strangely and find the four tool sacks that drifted away. ({n}/4)', 'You have all four sacks. The last one is oddly heavy.', 'The branch boss and the carpenter drew guns.'],
    item: 'Wet tool sack', note: 'The cord has drunk so much water the knot is hard as stone. Shake it and metal knocks on metal.',
    ask: ['The river came up four fingers last night and took four sacks I\'d tied to the post. Saws, chisels. They\'re as good as my fingers.', 'Walk the bank and watch the water. There\'ll be places where it turns with no wind. A sack doesn\'t sink all at once. It breathes.', 'Four of them. Not three, four. Will you look?'],
    yes: 'I\'ll look for them', no: 'I only like looking at water', ok: 'If you find them, don\'t open them. Tools rust if you take them out wet. …That\'s the only reason.', refuse: 'All right. The river isn\'t going anywhere.', hint: 'The water has started circling at places along the bank. Tap one to go and search it.',
    wait: ['Four. I\'m counting.', 'They\'ll have gone downstream. Rivers don\'t go up.', 'You didn\'t open one, did you? No, nothing. Just the rust.'], busy: 'You can\'t search right now.',
    found: 'Found a sack {n}/4', last: 'Found a sack 4/4', decoy: ['A catfish looked at your hand and sank with a disappointed face.', 'A car tyre. A family of small fish is renting it.', 'A coconut, spinning by itself. There seems to be no reason.', 'A rice bowl, floating upside down. Somebody left in the middle of dinner.'], look: 'There is no wind, but the water keeps turning in one place.', search: 'You reach into the water and feel around…',
    heavy: 'This is the last one. It makes no sound of metal when you shake it.', tell: 'Let him know you found them all', open: 'Open the sack', whistle: 'You whistle long and low toward the river.',
    come: ['All four? …This one too?', 'It\'s wet. Thank you. I mean it. Now give me that.'], boss: ['Good work. It\'s rare these days, someone who finishes what they\'re asked.', 'You didn\'t look inside? …No. It\'s in your face. Good. Live long.'], pay: 'You received {p}.', bye: 'Money from the river should be spent by the river.',
    knot: 'The knot is tied twice. It isn\'t a knot for tools.', person: 'There is a person inside. You can\'t tell if they are alive or dead. It doesn\'t look possible that they are alive.', mermaid: 'Unless it\'s a mermaid.', caught: 'You were told not to open it.', sorry: 'I\'m sorry. I didn\'t know about the fourth one either. …No. I did.', hunt: 'You\'ve seen the river. Now stay in it.', win: 'The bank is quiet again.', empty: 'The sack is empty. A wet trail runs down to the water. There are no footprints.',
    after: ['The tools dried out fine. I threw one saw away.', 'If you see the water turning again… just walk past. Yes.', 'The branch boss says hello. No, he says I needn\'t pass it on.'],
  },
};

const th: X312T = {
  loot: 'ของที่เห็นจาง ๆ เป็นของคนที่ทำตก พ้น 3 วินาทีแล้ว ใครเหยียบก่อนได้ไป',
  bus: {
    name: 'คนขับรถเมล์สาย {n}', freeWord: 'ฟรี', hi: ['ขึ้นเร็ว ๆ ก่อนคันหลังจะบีบแตร', 'ประตูเปิดได้ครึ่งเดียวนะ อีกครึ่งหลุดไปเมื่อปีที่แล้ว', 'ที่นั่งหน้าว่าง ที่นั่งหลังมีไก่นั่งอยู่', 'ใหม่ทุกอย่างยกเว้นเบรก ล้อเล่น ใหม่แค่เบรก', 'ไม่มีเงินทอน แต่มีเพลง'],
    ride: 'ขึ้นรถ ({p})', rideFree: 'ขึ้นรถ (ฟรี)', send: 'ปล่อยให้ไป', poor: 'เงินแค่นั้นได้ถึงแค่บันได', noFight: 'สภาพนี้ขึ้นรถไม่ได้',
    stopOk: ['จอด จอดแล้ว! ระวังประตู', 'คนเดียวเหรอ คนเดียวก็จอด', 'เห็นมือแล้ว!', 'เอี๊ยด— พอใจไหม'], bye: ['ไม่ขึ้นเหรอ งั้นไปละ!', 'คันหน้าอีกสิบนาที มั้งนะ', 'แล้วจะโบกทำไม'],
    off: ['ขายังสั่นอยู่เลย', 'เพลงยังดังอยู่ในหู', 'พื้นมันเงียบแบบนี้มาตลอดเหรอ'],
    honk: ['ปี๊น! ปี๊น ๆ!', 'หลบหน่อย หลบ! เบรกไม่ได้ใหม่นะ!', 'ตรงนั้นมันถนนนะ ถนน!', 'ต่อให้เป็นรูปปั้นก็ต้องหลบ!'],
    free: ['อ้อ หน้านี้เอง ได้ยินมาแล้ว ขึ้นเลย', 'เหมือนรูปที่กระเป๋ารถวาดเป๊ะ ยกเว้นหู', 'คุณขึ้นฟรี แต่ขอเพลงคิดเงิน'],
    ring: 'กดกริ่ง', ringing: 'กำลังหาที่จอด', next: 'ถัดไป · {to}', nextSoon: 'ใกล้ถึง · {to}', on: 'ขึ้นรถเมล์สาย {n} แล้ว จะลงให้กดกริ่ง', line: 'สาย {n} · {where}', guide: 'รถเมล์มีห้าคัน แต่ละเบอร์วิ่งคนละเส้น แตะที่ไหนก็จอด', guideBtn: 'ถามเรื่องเบอร์รถ',
    where: { 3: 'วิ่งถนนใหญ่จนสุดแล้ววนกลับทางถนนริมน้ำ', 7: 'วนถนนใหญ่หน้าสถานจัดงานศพกับซอยด้านล่าง', 12: 'วนรอบมหาวิหารแล้วผ่านถนนตลาด', 15: 'จากถนนใหญ่ฝั่งตะวันออกลงไปถนนริมน้ำ', 21: 'จากถนนใหญ่เลี้ยวทางตะวันออกของมหาวิหารแล้วผ่านถนนริมน้ำ' },
    stops: ['หน้าสถานจัดงานศพ', 'หลังมหาวิหาร', 'สี่แยกท้ายตลาด', 'ถนนริมน้ำ', 'ซอยฝั่งตะวันออก'],
  },
  env: {
    title: 'คำขอของกระเป๋ารถ',
    step: ['โบกรถเมล์สาย {a} · {b} · {c} แล้วรับเงินใส่ซองจากคนขับ เป็นคันที่มีซองลอยอยู่เหนือหลังคา ({n}/3)', 'ได้เงินครบสามคันแล้ว เขาว่าคนเก็บเงินจะมาหาเอง', 'ควักเงินตัวเองเติมส่วนที่ขาดไปแล้ว กลับไปหากระเป๋ารถที่ “{stop}”', 'คนเก็บเงินชักปืนออกมา', 'ล้มคนเก็บเงินได้แล้ว กลับไปหากระเป๋ารถที่ “{stop}”'],
    item: 'ซองของกระเป๋ารถ', note: 'หน้าซองเขียนเบอร์รถสามเบอร์ด้วยดินสอ รับเงินคันไหนก็ขีดออกทีละเบอร์',
    ask: ['คุณครับ ขาไวใช่ไหม ดูก็รู้ ผมทิ้งป้ายนี้ไปไม่ได้', 'เที่ยงนี้คนเก็บเงินจะมา คันละยี่สิบดอลลาร์ ถ้าไม่จ่าย คืนนั้นรถจะไหม้ มีคนอยู่ข้างในก็ไหม้', 'สาย {a} สาย {b} แล้วก็สาย {c} ยังไม่จ่าย ช่วยถือซองนี้ไปเก็บจากคนขับให้หน่อยได้ไหมครับ'],
    yes: 'รับซองไว้', rideOnly: 'แค่มาขึ้นรถ', ok: 'ขอบคุณครับ ยกมือเขาก็จอด พอครบสามคัน คนเก็บเงินจะมาหาคุณเอง พวกนั้นหาคนเก่งมาก', hint: 'แตะรถเมล์ที่วิ่งอยู่แล้วรถจะจอด เบอร์อยู่บนหลังคากับหน้ารถ', got: 'ได้ซองเปล่ามา', about: 'คุยเรื่องซอง', wait: ['สาย {a} สาย {b} สาย {c} บนหลังคาก็มีเบอร์ เผื่อนกจะอ่าน', 'ใกล้เที่ยงแล้ว ที่นี่ดูเวลาจากเสียงมอเตอร์ไซค์ ไม่ใช่เสียงระฆัง', 'คนขับหน้าบึ้งก็อย่าถือสา ไม่มีใครยิ้มตอนควักเงินตัวเองหรอก'], notMe: 'ซองนั้นของกระเป๋ารถที่ “{stop}” ผมรู้แค่ซองของผม',
    btn: 'ยื่นซองให้',
    give: [
      ['มาแล้วเหรอ นี่ ยี่สิบใบ ครบ ไม่ต้องนับ มือเปียกเหงื่อ มันแค่ติดกันสองใบ', 'อาทิตย์นี้ซองที่สามแล้ว ค่าซองใครจ่ายก็ไม่รู้'],
      ['ทั้งเช้ามีแต่นักเรียน ชุดนักเรียนครึ่งราคา …สิบหกใบ ขาดสี่', 'บอกเขาว่าขาด บอกแค่นั้นพอ ไม่ต้องบอกชื่อผม'],
      ['ค่ายาลูกคนเล็กต้องมาก่อน ทั้งหมดมีเก้าใบ', 'ขอโทษนะ ที่จริงไม่ใช่คุณที่ผมควรขอโทษ แต่คนที่ยืนอยู่ตรงนี้คือคุณ'],
    ],
    cash: 'ใส่ {p} ลงในซอง {n}/3', again: 'ผมจ่ายไปแล้ว จ่ายสองรอบน่ะ ผมทำให้แต่พวกนั้น', all: 'ครบสามคันแล้ว ซองบางกว่าที่คิด',
    colCome: ['ซองนั่นของฉัน แกแค่ถือไว้ให้', '(แตะน้ำลายแล้วนับ) ยี่สิบ… สามสิบหก… สี่สิบห้า'], colShort: ['สามคันก็หกสิบ นี่สี่สิบห้า แล้วสิบห้าหายไปไหน', 'รถกินไปหรือแกกินไป ฉันผ่าท้องดูได้ทั้งคู่'],
    pay: 'ควักเงินตัวเองเติมให้ {p}', thatsAll: 'บอกว่ามีแค่นี้', poor: 'เปิดกระเป๋าเงินดูแล้ว ไม่ถึง {p}', paid: ['หกสิบ …คิดเลขเป็นนี่ อายุยืนแน่ ตามมาตรฐานแถวนี้นะ', 'ไปบอกกระเป๋ารถด้วย อาทิตย์หน้าก็เที่ยงเหมือนเดิม'], draw: 'มีแค่นี้สินะ ได้ งั้นเอามาให้หมด ทั้งตัวแกด้วย', paidToast: 'เติมเงินไป {p}',
    back: ['จ่ายครบแล้วเหรอ น่าจะขาดนะ …เงินคุณเองเหรอ', 'ผมจะไม่ถามว่าทำไม ถ้าถามแล้วจะรู้สึกว่าต้องคืน', 'เอาเป็นว่ารถเมล์แถวนี้คุณขึ้นฟรี ผมจะวาดหน้าคุณส่งให้คนขับทุกคัน ผมวาดไม่สวยนะ เข้าใจกันหน่อย'],
    free: 'ชาตินี้ขึ้นรถเมล์ในบาบาโฮโยและรถของกระเป๋ารถที่ป้ายได้ฟรี', shots: 'เสียงปืนดังสองนัดจากทางถนนใหญ่ นกบินขึ้นพร้อมกันหมด', win: '{a} ในซองกับเงินในกระเป๋าคนเก็บเงิน รวมเป็น {p}', hunt: 'บอกแล้วไงว่าเรื่องหาคนน่ะฉันเก่ง',
    dead: 'กระเป๋ารถนอนอยู่ที่ป้าย เท้าข้างหนึ่งยังยกค้างอยู่ระดับบันไดรถ', deadLook: 'ถูกยิงสองที่ ธนบัตรที่หนีบไว้ระหว่างนิ้วยังอยู่ครบ ไม่มีใครเอาไป', deadNote: 'ในกระเป๋ามีกระดาษแผ่นหนึ่ง {a}, {b}, {c} ข้างใต้เขียนคำว่า “ขอบคุ” ค้างไว้', gone: 'ที่ป้ายไม่มีใคร แต่รถเมล์ก็ยังจอด',
  },
  sack: {
    title: 'กระสอบที่ลอยหายไป',
    step: ['เดินดูริมน้ำตรงที่น้ำวนแปลก ๆ แล้วหากระสอบเครื่องมือสี่ใบที่ลอยไป ({n}/4)', 'เจอกระสอบครบสี่ใบแล้ว ใบสุดท้ายหนักผิดปกติ', 'หัวหน้าสาขากับช่างไม้ชักปืนออกมา'],
    item: 'กระสอบเครื่องมือเปียก', note: 'เชือกอมน้ำจนปมแข็งเหมือนหิน พอเขย่าจะได้ยินเสียงเหล็กกระทบกัน',
    ask: ['เมื่อคืนน้ำขึ้นมาสี่นิ้ว กระสอบสี่ใบที่ผูกไว้กับเสาลอยไปหมด มีเลื่อย มีสิ่ว ของพวกนั้นเหมือนนิ้วมือฉัน', 'เดินเลียบน้ำแล้วคอยดูนะ จะมีที่ที่น้ำวนทั้งที่ไม่มีลม กระสอบมันไม่จมทีเดียว มันจะหายใจก่อน', 'สี่ใบนะ ไม่ใช่สาม สี่ ช่วยหาให้หน่อยได้ไหม'],
    yes: 'จะลองหาดู', no: 'ขอดูน้ำเฉย ๆ ดีกว่า', ok: 'เจอแล้วอย่าเปิดนะ เครื่องมือถ้าเอาออกมาตอนเปียกจะขึ้นสนิม …แค่นั้นแหละ', refuse: 'อืม แม่น้ำมันก็อยู่ตรงนั้นเสมอ', hint: 'ริมน้ำมีจุดที่น้ำวนอยู่ แตะแล้วจะเดินไปค้นดู',
    wait: ['สี่ใบ ฉันนับอยู่', 'คงลอยลงไปข้างล่าง แม่น้ำไม่ไหลขึ้นหรอก', 'ไม่ได้เปิดดูใช่ไหม เปล่า แค่กลัวสนิม'], busy: 'ตอนนี้ค้นไม่ได้',
    found: 'เจอกระสอบแล้ว {n}/4', last: 'เจอกระสอบแล้ว 4/4', decoy: ['ปลาดุกมองมือฉันแล้วจมลงไปด้วยสีหน้าผิดหวัง', 'ยางรถยนต์ ครอบครัวปลาเล็ก ๆ เช่าอยู่ข้างใน', 'ลูกมะพร้าวหมุนอยู่ลูกเดียว ดูไม่มีเหตุผลอะไร', 'ชามข้าวลอยคว่ำอยู่ เหมือนมีใครลุกไปกลางมื้อเย็น'], look: 'ไม่มีลม แต่น้ำวนอยู่ที่เดิม', search: 'เอามือลงไปควานในน้ำ…',
    heavy: 'ใบสุดท้ายแล้ว เขย่าก็ไม่มีเสียงเหล็ก', tell: 'บอกว่าเจอครบแล้ว', open: 'เปิดกระสอบดู', whistle: 'ผิวปากยาว ๆ ไปทางแม่น้ำ',
    come: ['ครบสี่ใบเลยเหรอ …ใบนี้ด้วยเหรอ', 'เปียกหมดเลย ขอบคุณนะ ขอบคุณจริง ๆ ทีนี้ส่งมาให้ฉัน'], boss: ['ทำดี สมัยนี้คนที่รับปากแล้วทำจนจบหายาก', 'ไม่ได้เปิดดูใช่ไหม …ดูหน้าก็รู้ว่าไม่ได้เปิด ดี ขอให้อายุยืน'], pay: 'ได้รับ {p}', bye: 'เงินจากแม่น้ำก็ใช้ริมแม่น้ำนะ',
    knot: 'ปมผูกไว้สองชั้น ไม่ใช่ปมสำหรับผูกเครื่องมือ', person: 'มีคนอยู่ข้างใน ไม่รู้ว่าเป็นหรือตาย ดูแล้วไม่น่าจะยังมีชีวิตอยู่', mermaid: 'ถ้าไม่ใช่นางเงือก', caught: 'ก็บอกแล้วไงว่าอย่าเปิด', sorry: 'ขอโทษนะ ใบที่สี่ฉันก็ไม่รู้ …ไม่ใช่ ฉันรู้', hunt: 'เห็นแม่น้ำแล้วก็ต้องอยู่กับแม่น้ำสิ', win: 'ริมน้ำกลับมาเงียบอีกครั้ง', empty: 'กระสอบว่างเปล่า มีรอยเปียกลากไปถึงริมน้ำ ไม่มีรอยเท้า',
    after: ['เครื่องมือแห้งดีแล้ว ทิ้งเลื่อยไปอันหนึ่ง', 'ถ้าเห็นน้ำวนอีก… ก็เดินผ่านไปนะ อืม', 'หัวหน้าสาขาฝากทักทาย ไม่สิ เขาบอกว่าไม่ต้องบอกก็ได้'],
  },
};

export const X312: Record<Lang, X312T> = { ko, th, en };
