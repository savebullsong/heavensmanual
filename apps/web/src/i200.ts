// 200차 글 (한국어 · 태국어 · 영어): 하계국 건설부 · 천국 동물 이름 · 계란과 암탉 · 쌍둥이 말 · 세 놀이
import type { Lang } from './i18n.ts';

interface T200 {
  /** 하계국 건설부 팀장 천사 */
  bldTitle: string; bldName: string; bldBark: string[]; bldTalk: string[]; bldMail: string; bldCopy: string; bldCopied: string;
  /** 천국 섬의 짐승 이름 */
  henName: string; goatName: string; henLook: string; goatLook: string;
  /** 계란과 암탉 */
  henEats: string; henRage: string; henCalm: string; ywEgg: string[]; upEgg: string[]; nanEgg: string[];
  /** 쌍둥이 혼잣말 더 */
  twinBark2: string[];
  /** 놀이 (술래잡기 대신) */
  playAsk: string; playPick: string; gameNames: [string, string, string]; gameRules: [string, string, string]; gameNo: string;
  gameStart: string; gameGoatWin: string; gameGoatLose: string; gameHenWin: string; gameHenLose: string; gameTimeUp: string;
  cloudHitMe: string; cloudOutMe: string; cloudOutTwin: string; cloudWin: string; cloudLose: string; cloudLeft: string;
  twinWinBark: string[]; twinLoseBark: string[]; twinThrowBark: string[]; twinHitBark: string[]; twinChaseBark: string[];
  /** 쌍둥이 집 */
  twinsHut: string; twinsIn: string; twinsAway: string; twinsEnter: string; twinsHome: string[];
}

export const X200: Record<Lang, T200> = {
  ko: {
    bldTitle: '하계국 건설부 팀장', bldName: '건설부 팀장 천사',
    bldBark: ['현실의 도시 개발을 의뢰하고 싶으면 말씀하세요.', '도시 하나 세우는 데 설계도만 몇 권인지 아세요?', '아래 세상 도로 폭 규정이 또 바뀌었네요.', '새 도시 의뢰는 언제든 받습니다. 공짜는 아니고요.'],
    bldTalk: ['현실 세상에 만드시고 싶은 도시가 있으신가요?', '도시를 새로 하나 만드는 데도 비용이 많이 듭니다.', '관심이 있으시면 아래 이메일로 연락 주세요.'],
    bldMail: 'abyss@heavensmanual.com', bldCopy: '이메일 복사', bldCopied: '이메일 주소를 복사했습니다.',
    henName: '암탉 모이', goatName: '검은염소 루시',
    henLook: '천국 섬의 암탉. 이름은 모이. 쪼아 먹을 것만 보면 눈이 반짝인다.',
    goatLook: '천국 섬의 검은 염소. 이름은 루시. 늘 모이를 쫓아다니지만 잡은 적은 없다.',
    henEats: '모이가 삶은 계란을 쪼아 먹는다…', henRage: '계란을 먹은 모이가 루시를 쫓기 시작했다!', henCalm: '모이가 숨을 고른다. 루시가 겨우 살았다.',
    ywEgg: ['뭐 하시는 거예요?', '…방금 그거, 계란 맞죠?', '천국에서 그걸 왜 닭한테 주세요.', '모이야, 그거 뱉어.'],
    upEgg: ['동족상잔이다.', '모이가 엄마를 먹었어!', '이건 기록해 둬야 돼.'],
    nanEgg: ['모이는 지옥에 갈 거야.', '모이 나빠! …근데 루시 도망가는 거 웃겨.', '계란 또 있어? 아, 아니야. 주지 마.'],
    twinBark2: [
      '{sib}, 구름은 왜 안 떨어져?', '난이가 또 내 날개 깃털 뽑았어!', '어제 노을 언니가 우리 몰래 과자 먹었다~', '루시가 내 신발 끈 먹었어.', '모이한테 이름 지어 준 건 나야!',
      '천국에도 숙제가 있어. 진짜야.', '{sib}는 아래에서 뭐 했어? 나쁜 짓?', '우리 집 창문 하트 모양으로 닦았어!', '쉿! 지금 구름 밑에 누가 있어.', '난 커서 하계국 천사 될 거야.',
      '노을 언니 날개는 우리 둘 덮을 만큼 커.', '오늘은 아무도 안 놀려 줬어. 심심해.', '{sib} 머리에 깃털 붙었다! 거짓말~', '하늘 끝까지 뛰어가 봤는데 또 하늘이야.', '루시 잡아 볼래? 진짜 빨라.',
      '예배 때 하품하면 날개가 접힌대.', '내 비밀 상자 열면 안 돼. 아무것도 없어.', '구름 한 조각 먹어 봤는데 아무 맛도 없어.', '오빠가 또 내 이름 틀리게 불러!', '우리 둘이 똑같이 생겼다고? 하나도 안 닮았거든!',
    ],
    playAsk: '같이 놀자!', playPick: '무슨 놀이 할까?',
    gameNames: ['염소 괴롭히기', '닭 괴롭히기', '구름 던지기'],
    gameRules: ['루시가 도망다닌다. 먼저 닿는 사람이 이긴다. (60초)', '모이가 도망다닌다. 먼저 닿는 사람이 이긴다. (60초)', '공격 단추로 구름공을 앞으로 던진다. 세 대 맞으면 탈락, 마지막까지 남은 사람이 이긴다.'],
    gameNo: '다음에 하자.',
    gameStart: '{game} 시작!',
    gameGoatWin: '루시를 먼저 잡았다! 내가 이겼다.', gameGoatLose: '{n}이(가) 루시를 먼저 잡았다.', gameHenWin: '모이를 먼저 잡았다! 내가 이겼다.', gameHenLose: '{n}이(가) 모이를 먼저 잡았다.', gameTimeUp: '시간이 다 됐다. 아무도 못 잡았다.',
    cloudHitMe: '구름공에 맞았다! ({n}/3)', cloudOutMe: '세 대 맞았다. 탈락!', cloudOutTwin: '{n} 탈락!', cloudWin: '마지막까지 남았다! 내가 이겼다.', cloudLose: '{n}이(가) 마지막까지 남았다.', cloudLeft: '구름공 놀이 — 세 대 맞으면 탈락',
    twinWinBark: ['내가 이겼다~!', '{sib} 느려!', '또 해, 또!', '봤지? 내가 제일 빨라.'],
    twinLoseBark: ['반칙이야!', '다시 해!', '{sib} 날개 썼지!', '이번엔 봐준 거야.'],
    twinThrowBark: ['받아라!', '구름 폭탄!', '이거나 먹어라~', '{sib} 맞아라!'],
    twinHitBark: ['으악!', '안 아파! 하나도!', '차가워!', '얼굴은 반칙이야!'],
    twinChaseBark: ['거기 서!', '잡았… 아니다!', '오른쪽으로 갔어!', '내 거야!'],
    twinsHut: '쌍둥이네 오두막', twinsIn: '쌍둥이가 집에 있다. 들어갈까?', twinsAway: '쌍둥이는 밖에서 놀고 있다. 빈집이지만 들어가 볼 수는 있다.', twinsEnter: '들어간다',
    twinsHome: ['{sib}다! 우리 집 구경 왔어?', '신발 벗고 들어와야 돼!', '이 그림 내가 그렸어. 노을 언니야.', '저 상자는 열지 마. 진짜야.'],
  },
  th: {
    bldTitle: 'หัวหน้าทีมกองก่อสร้าง สำนักโลกเบื้องล่าง', bldName: 'เทวดาหัวหน้าทีมก่อสร้าง',
    bldBark: ['ถ้าอยากให้พัฒนาเมืองในโลกจริง บอกได้เลยนะ', 'รู้ไหมว่าแค่ตั้งเมืองเมืองเดียว แบบแปลนกี่เล่ม', 'กฎความกว้างถนนข้างล่างเปลี่ยนอีกแล้ว', 'รับงานเมืองใหม่ตลอด แต่ไม่ฟรีนะ'],
    bldTalk: ['มีเมืองที่อยากให้สร้างในโลกจริงไหม', 'การสร้างเมืองใหม่สักเมืองใช้เงินเยอะมาก', 'ถ้าสนใจ ติดต่อมาทางอีเมลด้านล่างได้เลย'],
    bldMail: 'abyss@heavensmanual.com', bldCopy: 'คัดลอกอีเมล', bldCopied: 'คัดลอกอีเมลแล้ว',
    henName: 'แม่ไก่ม่อย', goatName: 'แพะดำลูซี่',
    henLook: 'แม่ไก่บนเกาะสวรรค์ ชื่อม่อย เห็นอะไรจิกได้ตาเป็นประกาย',
    goatLook: 'แพะดำบนเกาะสวรรค์ ชื่อลูซี่ ไล่ม่อยทุกวันแต่ไม่เคยจับได้',
    henEats: 'ม่อยจิกกินไข่ต้ม…', henRage: 'ม่อยกินไข่แล้วเริ่มไล่ลูซี่!', henCalm: 'ม่อยหยุดหอบ ลูซี่รอดตัวไป',
    ywEgg: ['ทำอะไรน่ะคะ', '…เมื่อกี้นั่นไข่ใช่ไหมคะ', 'ทำไมเอานั่นให้ไก่กินบนสวรรค์คะ', 'ม่อย คายออกมา'],
    upEgg: ['พวกเดียวกันกินกันเอง', 'ม่อยกินแม่ตัวเอง!', 'เรื่องนี้ต้องจดไว้'],
    nanEgg: ['ม่อยจะต้องลงนรก', 'ม่อยนิสัยไม่ดี! …แต่ลูซี่วิ่งหนีตลกดี', 'มีไข่อีกไหม อ๊ะ ไม่เอา ไม่ต้องให้'],
    twinBark2: [
      '{sib} ทำไมเมฆไม่ตกลงไป', 'นานีถอนขนปีกออบีอีกแล้ว!', 'เมื่อวานพี่โนอึลแอบกินขนม~', 'ลูซี่กินเชือกรองเท้าออบี', 'คนตั้งชื่อให้ม่อยคือออบี!',
      'บนสวรรค์ก็มีการบ้าน จริงนะ', '{sib}ไปทำอะไรมาข้างล่าง ทำเรื่องไม่ดีเหรอ', 'เช็ดหน้าต่างบ้านเป็นรูปหัวใจ!', 'ชู่ว! ใต้เมฆมีคนอยู่', 'โตขึ้นฉันจะเป็นเทวดาสำนักโลกเบื้องล่าง',
      'ปีกพี่โนอึลใหญ่พอห่มพวกเราสองคน', 'วันนี้ไม่มีใครให้แกล้งเลย เบื่อ', 'มีขนนกติดหัว{sib}! โกหก~', 'วิ่งไปสุดฟ้าแล้ว ก็ยังเป็นฟ้า', 'อยากลองจับลูซี่ไหม เร็วมากนะ',
      'หาวตอนนมัสการ ปีกจะพับนะ', 'ห้ามเปิดกล่องลับของนานี ข้างในไม่มีอะไร', 'ลองกินเมฆดูแล้ว ไม่มีรสอะไรเลย', 'ออบีเรียกชื่อนานีผิดอีกแล้ว!', 'เราสองคนหน้าเหมือนกันเหรอ ไม่เหมือนสักนิด!',
    ],
    playAsk: 'มาเล่นกัน!', playPick: 'เล่นอะไรดี',
    gameNames: ['แกล้งแพะ', 'แกล้งไก่', 'ปาเมฆ'],
    gameRules: ['ลูซี่วิ่งหนี ใครแตะได้ก่อนชนะ (60 วินาที)', 'ม่อยวิ่งหนี ใครแตะได้ก่อนชนะ (60 วินาที)', 'กดปุ่มโจมตีเพื่อปาลูกเมฆตรงไปข้างหน้า โดนสามครั้งตกรอบ คนสุดท้ายที่เหลือชนะ'],
    gameNo: 'ไว้คราวหน้า',
    gameStart: 'เริ่ม {game}!',
    gameGoatWin: 'จับลูซี่ได้ก่อน! เราชนะ', gameGoatLose: '{n} จับลูซี่ได้ก่อน', gameHenWin: 'จับม่อยได้ก่อน! เราชนะ', gameHenLose: '{n} จับม่อยได้ก่อน', gameTimeUp: 'หมดเวลา ไม่มีใครจับได้',
    cloudHitMe: 'โดนลูกเมฆ! ({n}/3)', cloudOutMe: 'โดนสามครั้ง ตกรอบ!', cloudOutTwin: '{n} ตกรอบ!', cloudWin: 'เหลือคนสุดท้าย! เราชนะ', cloudLose: '{n} เหลือเป็นคนสุดท้าย', cloudLeft: 'ปาเมฆ — โดนสามครั้งตกรอบ',
    twinWinBark: ['ชนะแล้ว~!', '{sib}ช้า!', 'อีก อีก!', 'เห็นไหม เร็วที่สุดเลย'],
    twinLoseBark: ['ขี้โกง!', 'เล่นใหม่!', '{sib}ใช้ปีกใช่ไหม!', 'รอบนี้ยอมให้นะ'],
    twinThrowBark: ['รับไป!', 'ระเบิดเมฆ!', 'เอานี่ไป~', 'โดนซะ{sib}!'],
    twinHitBark: ['โอ๊ย!', 'ไม่เจ็บ! สักนิด!', 'เย็น!', 'ห้ามปาหน้า!'],
    twinChaseBark: ['หยุดนะ!', 'จับได้… ไม่ใช่!', 'ไปทางขวา!', 'ของฉัน!'],
    twinsHut: 'กระท่อมของฝาแฝด', twinsIn: 'ฝาแฝดอยู่บ้าน เข้าไปไหม', twinsAway: 'ฝาแฝดออกไปเล่นข้างนอก บ้านว่างแต่เข้าไปดูได้', twinsEnter: 'เข้าไป',
    twinsHome: ['{sib}! มาเที่ยวบ้านเราเหรอ', 'ถอดรองเท้าก่อนเข้านะ!', 'รูปนี้นานีวาดเอง พี่โนอึลไง', 'อย่าเปิดกล่องนั่นนะ จริงๆ'],
  },
  en: {
    bldTitle: 'Team Lead, Construction Division, Bureau of the Lower Realms', bldName: 'Construction team lead angel',
    bldBark: ['If you want to commission a city down in the real world, just say so.', 'Do you know how many binders of plans one city takes?', 'Road-width rules changed down there again.', 'New city requests are always welcome. They are not free.'],
    bldTalk: ['Is there a city you would like built in the real world?', 'Building even one new city costs a great deal.', 'If you are interested, write to us at the address below.'],
    bldMail: 'abyss@heavensmanual.com', bldCopy: 'Copy email', bldCopied: 'Email address copied.',
    henName: 'Moi the hen', goatName: 'Lucy the black goat',
    henLook: 'The hen of the heaven isle. Her name is Moi. Her eyes light up at anything she can peck.',
    goatLook: 'The black goat of the heaven isle. Her name is Lucy. She chases Moi all day and has never caught her.',
    henEats: 'Moi pecks at the boiled egg…', henRage: 'Having eaten the egg, Moi starts chasing Lucy!', henCalm: 'Moi catches her breath. Lucy lives another day.',
    ywEgg: ['What are you doing?', '…That was an egg, wasn\'t it?', 'Why would you feed that to a hen, in heaven of all places?', 'Moi, spit that out.'],
    upEgg: ['Fratricide.', 'Moi ate her own mum!', 'Somebody has to write this down.'],
    nanEgg: ['Moi is going to hell.', 'Bad Moi! …But Lucy running away is funny.', 'Is there another egg? No, wait. Don\'t.'],
    twinBark2: [
      '{sib}, why don\'t the clouds fall down?', 'Nani pulled a feather out of my wing again!', 'Noeul ate snacks behind our backs yesterday~', 'Lucy ate my shoelace.', 'I\'m the one who named Moi!',
      'There\'s homework in heaven too. Really.', 'What did you do down there, {sib}? Something bad?', 'We wiped our window in a heart shape!', 'Shh! Someone\'s under the cloud.', 'When I grow up I’ll be an angel with the Bureau of the Lower Realms.',
      'Noeul\'s wings are big enough to cover both of us.', 'Nobody to tease today. Boring.', '{sib}, there\'s a feather on your head! Just kidding~', 'I ran to the end of the sky and it was more sky.', 'Want to try catching Lucy? She\'s really fast.',
      'If you yawn during worship your wings fold up.', 'Don\'t open my secret box. There\'s nothing inside.', 'I tried eating a piece of cloud. It tastes like nothing.', 'My brother got my name wrong again!', 'We look the same? We don\'t look alike at all!',
    ],
    playAsk: 'Let\'s play!', playPick: 'What should we play?',
    gameNames: ['Pester the goat', 'Pester the hen', 'Cloud throw'],
    gameRules: ['Lucy runs away. Whoever touches her first wins. (60 seconds)', 'Moi runs away. Whoever touches her first wins. (60 seconds)', 'Press attack to throw a cloud ball straight ahead. Three hits and you\'re out. Last one standing wins.'],
    gameNo: 'Maybe later.',
    gameStart: '{game} — go!',
    gameGoatWin: 'You caught Lucy first! You win.', gameGoatLose: '{n} caught Lucy first.', gameHenWin: 'You caught Moi first! You win.', gameHenLose: '{n} caught Moi first.', gameTimeUp: 'Time\'s up. Nobody caught her.',
    cloudHitMe: 'Hit by a cloud ball! ({n}/3)', cloudOutMe: 'Three hits. You\'re out!', cloudOutTwin: '{n} is out!', cloudWin: 'Last one standing! You win.', cloudLose: '{n} is the last one standing.', cloudLeft: 'Cloud throw — three hits and you\'re out',
    twinWinBark: ['I won~!', 'You\'re slow, {sib}!', 'Again, again!', 'See? I\'m the fastest.'],
    twinLoseBark: ['No fair!', 'Do-over!', 'You used your wings, {sib}!', 'I let you win that one.'],
    twinThrowBark: ['Catch!', 'Cloud bomb!', 'Take that~', 'Take that, {sib}!'],
    twinHitBark: ['Ow!', 'Didn\'t hurt! Not at all!', 'Cold!', 'Not the face!'],
    twinChaseBark: ['Stop right there!', 'Got her… no!', 'She went right!', 'Mine!'],
    twinsHut: 'The twins\' hut', twinsIn: 'The twins are home. Go in?', twinsAway: 'The twins are out playing. The hut is empty, but you can look inside.', twinsEnter: 'Go in',
    twinsHome: ['It\'s you, {sib}! Came to see our house?', 'Shoes off before you come in!', 'I drew this. It\'s Noeul.', 'Don\'t open that box. I mean it.'],
  },
};
