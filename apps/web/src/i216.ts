// 216차: 15층 밀수꾼 이마도 · 달리기 · 부상(현실 + 지옥) · 열병 · 중독(오염된 물) · 되사기
import type { Lang } from './i18n.ts';

export interface T216 {
  /** 이마도에게 말을 걸면 (아무거나 하나) */
  imGreet: string[];
  imOptShop: string; imOptBarter: string; imOptStory: string; imOptBye: string;
  /** '어떻게 여기까지 왔어?' — 차례로 */
  imStory: string[];
  /** 물과 탄 바꾸기: 우물 바닥물이 없다 · 오염된 물뿐이다 · 바꿨다 */
  imBarterNone: string; imBarterFoul: string; imBarterDone: string[];
  imBye: string[];
  /** 달리기 단추 (줍기 위) */
  runLabel: string;
  /** 숨이 찼다 (체력 20% 아래) · 다쳐서 못 뛴다 (부상 30% 이상) · 짐이 무겁다 */
  runTired: string[]; runHurt: string[]; runHeavy: string;
  /** 부상이 깊어질 때 (10% · 30% · 50%를 넘을 때 한 번씩) */
  injUp: string[][];
  injHealed: string; injGone: string;
  ailInjReal: string; ailInjHell: string;
  /** 열병: 이름 · 앓는 중 · 열이 내린 뒤 무거운 몸 · 걸릴 때 (지쳐서 · 물려서 · 더러운 악마) · 고비를 넘겼다 · 나았다 */
  feverName: string; feverDesc: string; feverLate: string;
  feverStart: { tired: string[]; beast: string[]; dirty: string[]; medic: string[] };
  feverBreak: string; feverCured: string;
  /** 중독 */
  poisonName: string; poisonDesc: string; poisonStart: string[]; poisonEnd: string; poisonCured: string;
  /** 지옥 약장수의 무면허 치료 */
  medicFix: string; medicFixDone: string[]; medicFixBad: string;
  /** 병원의 열병 치료 */
  treatIll: string; treatIllDone: string;
  /** 되사기 */
  tabBack: string; backLine: string; backEmpty: string; backWait: string; backBought: string; backLeft: string;
}

export const X216: Record<Lang, T216> = {
  ko: {
    imGreet: [
      '물 냄새 맡고 왔어? 미안. 여긴 쇠 냄새뿐이야.',
      '쉿. 우물주 귀에 들어가면 이 장사도 끝이야.',
      '이승에선 장부를 고쳐 쓰다 왔지. 여기서도 고쳐 쓰는 중이고.',
      '목마르지? 다들 그래. 그래서 탄이 잘 팔려. 마실 게 없으면 쏠 거라도 있어야 하니까.',
      '가까이 와. 겉옷 안쪽은 아무한테나 안 열어.',
      '파를로가 보냈어? 아니면 그냥 길을 잃은 거야?',
      '모래바람 불 땐 말 걸지 마. 기름 먹인 천에 모래가 들어가면 다 버려.',
      '총소리가 나면 다들 우물로 뛰어. 그래서 나는 반대쪽에 서 있지.',
    ],
    imOptShop: '물건을 본다',
    imOptBarter: '물과 탄을 바꾼다 · 우물 바닥물 1 → 겹낙인 권총탄 2발',
    imOptStory: '어떻게 여기까지 왔어?',
    imOptBye: '다음에',
    imStory: [
      '이승에선 군수 창고지기였어. 탄 상자를 세는 일. 숫자 하나 고치면 상자 하나가 사라졌지.',
      '사라진 상자는 다 어딘가에서 터졌어. 나는 그게 어딘지 한 번도 안 물어봤고.',
      '그래서 여기 왔어. 웃기지? 여기서도 상자를 세. 위에서 떨어지는 걸 받아서.',
      '누가 보내냐고? 이승엔 아직도 장부를 고쳐 쓰는 손이 많아. 그 손들이 다 언젠가 여기로 와.',
      '…물 한 바가지면 탄 두 발. 여긴 그게 환율이야. 기억해 둬.',
    ],
    imBarterNone: '바닥물도 없이 탄을 달라고? 여기선 물이 돈이야. 돈보다 귀하지.',
    imBarterFoul: '그건 썩은 물이잖아. 그걸 받느니 내 목을 축이지 않겠어. 우물 바닥물을 가져와.',
    imBarterDone: [
      '한 바가지. 탄 두 발. 공평하지? …아니, 사실 내가 손해야. 목이 마르거든.',
      '흘리지 마. 그 한 모금이 누구한텐 하루야.',
      '좋아. 오늘은 내가 살았네.',
    ],
    imBye: [
      '물 아껴 마셔.',
      '총소리 나면 우물 쪽으로 뛰지 마. 다들 그쪽으로 뛰니까.',
      '다음에 오면 더 큰 걸 구해 놓을게. 위에서 뭐가 떨어지느냐에 달렸지만.',
      '나 본 얘긴 하지 마. 특히 하르덴 같은 치들한텐.',
    ],
    runLabel: '달리기',
    runTired: ['숨이 턱까지 찼다. 더는 못 뛴다.', '다리가 후들거린다. 숨부터 돌려야 한다.', '가슴이 터질 것 같다. 뛰기는 여기까지다.'],
    runHurt: ['다친 다리가 말을 듣지 않는다. 뛸 수 없다.', '상처가 벌어진다. 지금은 뛸 수 없다.'],
    runHeavy: '짐이 너무 무겁다. 이대로는 뛸 수 없다.',
    injUp: [
      ['베인 자리가 욱신거린다.', '어딘가 찢어졌다. 피가 배어난다.', '맞은 자리가 화끈거린다.'],
      ['피가 쉽게 멎지 않는다. 뛰기는 무리다.', '상처가 벌어졌다. 걸음이 무거워진다.'],
      ['몸이 무너진다. 치료를 받아야 한다.', '상처가 깊다. 이대로 싸우다간 쓰러진다.'],
    ],
    injHealed: '{item} — 상처가 한결 낫다 (부상 −{n}%)',
    injGone: '상처가 다 아물었다.',
    ailInjReal: '몸이 다쳤다. 쉬면 천천히 아물고, 붕대 · 구급상자 · 병원이 빠르다. 다친 동안은 걸음과 손이 조금 무겁고, 깊으면 뛸 수 없다.',
    ailInjHell: '몸이 다쳤다. 쉬면 천천히 아물고, 유황 연고 · 망자의 실 꿰매기 · 약장수의 무면허 치료가 빠르다. 다친 동안은 걸음과 손이 조금 무겁고, 깊으면 뛸 수 없다.',
    feverName: '열병',
    feverDesc: '몸이 불덩이 같다. 체력이 천천히 깎인다 — 병원 · 감기약 · 해열 탕약',
    feverLate: '열은 내렸지만 몸이 무겁다. 나을 때까지 피로가 더 빨리 쌓인다 — 병원 · 감기약 · 해열 탕약',
    feverStart: {
      tired: ['오한이 든다. 너무 지쳤다.', '이가 딱딱 부딪친다. 열이 오른다.', '몸이 버티다 버티다 꺾였다. 열이 난다.'],
      beast: ['물린 자리가 화끈거린다. 열이 오른다.', '할퀸 자리가 부어오른다. 몸에 열이 돈다.'],
      dirty: ['썩은 침이 상처에 들어갔다. 열이 오른다.', '고약한 냄새가 목구멍까지 차오른다. 열이 난다.'],
      medic: ['…녹슨 바늘을 닦지 않았다. 열이 오른다.'],
    },
    feverBreak: '열은 한고비 넘겼다. 하지만 아직 몸이 무겁다.',
    feverCured: '열이 내렸다. 몸이 가볍다.',
    poisonName: '중독',
    poisonDesc: '속이 뒤틀린다. 체력이 천천히 깎인다 — 해독제',
    poisonStart: ['물맛이 이상하다… 속이 뒤집힌다.', '썩은 물이었다. 배 속이 타들어 간다.', '목은 축였는데 속이 끓는다.'],
    poisonEnd: '속이 가라앉았다.',
    poisonCured: '해독제가 퍼진다. 속이 가라앉는다.',
    medicFix: '무면허 치료 — 부상 {n}% · {p}',
    medicFixDone: ['약장수가 녹슨 바늘로 꿰맸다. 아프지만 붙었다.', '뜨겁게 달군 칼로 지졌다. 상처가 닫혔다.', '정체 모를 고약을 처바르고 천으로 칭칭 감았다. 신기하게도 낫는다.'],
    medicFixBad: '…바늘을 닦지 않았다.',
    treatIll: '열병 치료 (주사 · 수액) {p}',
    treatIllDone: '주사를 맞고 수액을 맞으며 한참 누워 있었다. 열이 내렸다.',
    tabBack: '되사기',
    backLine: '"팔았던 거? 하루 묵었으니 두 배야. 싫으면 말고."',
    backEmpty: '되살 물건이 없다. 이 층 상인에게 판 물건은 윤회력 하루(현실 2시간) 뒤 여기 나온다.',
    backWait: '아직 들어오지 않은 물건 {n}가지 · 가장 빠른 것은 {t} 뒤',
    backBought: '{item}을(를) 되샀다 ×{n}',
    backLeft: '{t} 뒤 사라진다',
  },
  th: {
    imGreet: [
      'ได้กลิ่นน้ำแล้วมาเหรอ ขอโทษนะ ที่นี่มีแต่กลิ่นเหล็ก',
      'ชู่ว์ ถ้าเจ้าบ่อได้ยินเข้า กิจการนี้ก็จบ',
      'บนโลกฉันแก้ตัวเลขในบัญชีจนต้องมาที่นี่ ตอนนี้ก็ยังแก้อยู่',
      'คอแห้งใช่ไหม ใคร ๆ ก็เป็น กระสุนเลยขายดี ไม่มีอะไรให้ดื่ม ก็ต้องมีอะไรให้ยิง',
      'เข้ามาใกล้ ๆ ฉันไม่ได้เปิดเสื้อคลุมให้ใครดูของข้างในง่าย ๆ นะ',
      'ปาร์โลส่งมาเหรอ หรือแค่หลงทาง',
      'ตอนพายุทรายพัดอย่าเพิ่งทัก ทรายเข้าผ้าชุบน้ำมันเมื่อไรก็ทิ้งหมด',
      'พอได้ยินเสียงปืน ทุกคนวิ่งไปทางบ่อ ฉันเลยยืนอยู่ฝั่งตรงข้าม',
    ],
    imOptShop: 'ดูของ',
    imOptBarter: 'แลกน้ำกับกระสุน · น้ำก้นบ่อ 1 → กระสุนปืนพกตีตราสองชั้น 2 นัด',
    imOptStory: 'มาถึงที่นี่ได้ยังไง',
    imOptBye: 'ไว้คราวหน้า',
    imStory: [
      'บนโลกฉันเป็นคนเฝ้าคลังยุทธภัณฑ์ งานนับลังกระสุน แก้ตัวเลขทีหนึ่ง ลังก็หายไปลังหนึ่ง',
      'ลังที่หายไปทุกลังระเบิดขึ้นที่ไหนสักแห่ง ฉันไม่เคยถามสักครั้งว่าที่ไหน',
      'เลยได้มาอยู่นี่ ตลกดีไหม ที่นี่ฉันก็ยังนับลังอยู่ ลังที่หล่นลงมาจากข้างบน',
      'ใครส่งมาน่ะเหรอ บนโลกยังมีมือที่แก้บัญชีอีกเยอะ วันหนึ่งมือพวกนั้นก็มาที่นี่หมด',
      '…น้ำหนึ่งกระบวยแลกกระสุนสองนัด ที่นี่นั่นคืออัตราแลกเปลี่ยน จำไว้',
    ],
    imBarterNone: 'ไม่มีแม้แต่น้ำก้นบ่อแล้วจะเอากระสุนเหรอ ที่นี่น้ำคือเงิน แพงกว่าเงินด้วยซ้ำ',
    imBarterFoul: 'นั่นมันน้ำเน่า ข้ายอมทนกระหายดีกว่ารับของแบบนั้น เอาน้ำก้นบ่อมา',
    imBarterDone: [
      'หนึ่งกระบวย สองนัด ยุติธรรมดีไหม …จริง ๆ ฉันขาดทุนนะ คอแห้งอยู่เหมือนกัน',
      'อย่าทำหก จิบเดียวนั่นสำหรับบางคนคือทั้งวัน',
      'ดี วันนี้ฉันรอดแล้ว',
    ],
    imBye: [
      'ดื่มน้ำประหยัด ๆ นะ',
      'ถ้าได้ยินเสียงปืนอย่าวิ่งไปทางบ่อ ทุกคนวิ่งไปทางนั้น',
      'คราวหน้ามาจะหาของที่ใหญ่กว่านี้ไว้ให้ แล้วแต่ว่าข้างบนจะหล่นอะไรลงมา',
      'อย่าบอกใครว่าเจอฉัน โดยเฉพาะพวกอย่างฮาร์เดน',
    ],
    runLabel: 'วิ่ง',
    runTired: ['หอบจนสุดลมหายใจ วิ่งต่อไม่ไหวแล้ว', 'ขาสั่นไปหมด ต้องพักหายใจก่อน', 'อกแทบระเบิด วิ่งได้แค่นี้'],
    runHurt: ['ขาที่เจ็บไม่ยอมฟัง วิ่งไม่ได้', 'แผลจะปริ ตอนนี้วิ่งไม่ได้'],
    runHeavy: 'ของหนักเกินไป แบบนี้วิ่งไม่ได้',
    injUp: [
      ['แผลที่โดนฟันปวดตุบ ๆ', 'ฉีกขาดตรงไหนสักแห่ง เลือดซึมออกมา', 'ตรงที่โดนตีร้อนผ่าว'],
      ['เลือดไม่ยอมหยุดง่าย ๆ วิ่งไม่ไหวแล้ว', 'แผลปริออก ก้าวเดินหนักขึ้น'],
      ['ร่างกายจะไม่ไหวแล้ว ต้องรักษา', 'แผลลึกมาก สู้ต่อแบบนี้ล้มแน่'],
    ],
    injHealed: '{item} — แผลดีขึ้นมาก (บาดเจ็บ −{n}%)',
    injGone: 'แผลหายสนิทแล้ว',
    ailInjReal: 'ร่างกายบาดเจ็บ พักแล้วแผลจะค่อย ๆ หาย ถ้าอยากหายเร็วให้ใช้ผ้าพันแผล · ชุดปฐมพยาบาล · หรือไปโรงพยาบาล ระหว่างบาดเจ็บจะเดินและโจมตีช้าลงเล็กน้อย ถ้าแผลลึกจะวิ่งไม่ได้',
    ailInjHell: 'ร่างกายบาดเจ็บ พักแล้วแผลจะค่อย ๆ หาย ถ้าอยากหายเร็วให้ใช้ขี้ผึ้งกำมะถัน · เย็บแผลด้วยด้ายของผู้ตาย · รับการรักษาเถื่อนจากหมอยา ระหว่างบาดเจ็บจะเดินและโจมตีช้าลงเล็กน้อย ถ้าแผลลึกจะวิ่งไม่ได้',
    feverName: 'ไข้',
    feverDesc: 'ตัวร้อนเหมือนไฟ พลังชีวิตค่อย ๆ ลด — โรงพยาบาล · ยาแก้หวัด · ยาต้มแก้ไข้',
    feverLate: 'ไข้ลดแล้วแต่ตัวยังหนัก ความล้าสะสมเร็วขึ้นจนกว่าจะหาย — โรงพยาบาล · ยาแก้หวัด · ยาต้มแก้ไข้',
    feverStart: {
      tired: ['หนาวสั่นขึ้นมา เหนื่อยเกินไปแล้ว', 'ฟันกระทบกันกึก ๆ ไข้ขึ้น', 'ร่างกายฝืนมาจนไม่ไหวแล้ว ไข้ขึ้น'],
      beast: ['รอยกัดร้อนผ่าว ไข้ขึ้น', 'รอยข่วนบวมขึ้น ตัวเริ่มร้อน'],
      dirty: ['น้ำลายเน่าเข้าแผล ไข้ขึ้น', 'กลิ่นเหม็นอัดขึ้นมาถึงคอ ไข้ขึ้น'],
      medic: ['…ไม่ได้เช็ดเข็มขึ้นสนิมเล่มนั้นเลย ไข้ขึ้น'],
    },
    feverBreak: 'ไข้ผ่านช่วงหนักไปแล้ว แต่ตัวยังหนักอยู่',
    feverCured: 'ไข้ลดแล้ว ตัวเบาขึ้น',
    poisonName: 'ติดพิษ',
    poisonDesc: 'ท้องปั่นป่วน พลังชีวิตค่อย ๆ ลด — ยาแก้พิษ',
    poisonStart: ['น้ำรสชาติแปลก ๆ… คลื่นไส้ขึ้นมาแล้ว', 'เป็นน้ำเน่า ในท้องร้อนเหมือนไฟเผา', 'คอชุ่มแล้วแต่ในท้องเดือด'],
    poisonEnd: 'ท้องสงบลงแล้ว',
    poisonCured: 'ยาแก้พิษซึมเข้าไป ท้องสงบลง',
    medicFix: 'รักษาแบบเถื่อน — บาดเจ็บ {n}% · {p}',
    medicFixDone: ['หมอยาเย็บด้วยเข็มสนิม เจ็บแต่ติดกันแล้ว', 'จี้ด้วยมีดเผาไฟ แผลปิดแล้ว', 'โปะยาขี้ผึ้งอะไรไม่รู้แล้วพันผ้าแน่น แปลกที่หายจริง'],
    medicFixBad: '…ไม่ได้เช็ดเข็มเลย',
    treatIll: 'รักษาไข้ (ฉีดยา · ให้น้ำเกลือ) {p}',
    treatIllDone: 'ฉีดยาแล้วนอนให้น้ำเกลืออยู่นาน ไข้ลดแล้ว',
    tabBack: 'ซื้อคืน',
    backLine: '"ของที่ขายไปน่ะเหรอ ค้างคืนมาแล้วก็สองเท่า ไม่เอาก็ไม่เป็นไร"',
    backEmpty: 'ไม่มีของให้ซื้อคืน ของที่ขายให้พ่อค้าชั้นนี้จะมาที่นี่หลังผ่านไปหนึ่งวันตามปฏิทินเวียนเกิด (2 ชั่วโมงจริง)',
    backWait: 'ของที่ยังไม่มาถึง {n} อย่าง · อย่างแรกอีก {t}',
    backBought: 'ซื้อคืน {item} ×{n}',
    backLeft: 'หายไปในอีก {t}',
  },
  en: {
    imGreet: [
      'Smelled water and came over? Sorry. All you’ll smell here is iron.',
      'Shh. If the Well Lord hears about this, my trade is over.',
      'Up there I was rewriting ledgers. Down here I still am.',
      'Thirsty? Everyone is. That’s why ammo sells so well. If there’s nothing to drink, you’d better have something to shoot.',
      'Come closer. I don’t show just anyone what’s under this coat.',
      'Did Parlo send you? Or are you just lost?',
      'Don’t talk to me in a sandstorm. Sand in oiled cloth and the lot goes in the bin.',
      'When guns go off, everyone runs to the well. So I stand on the other side.',
    ],
    imOptShop: 'See the goods',
    imOptBarter: 'Trade water for rounds · well-bottom water 1 → double-branded pistol rounds 2',
    imOptStory: 'How did you end up here?',
    imOptBye: 'Another time',
    imStory: [
      'Up there I kept a munitions depot. I counted ammo crates. Change one number, and a crate disappeared.',
      'Every crate that disappeared went off somewhere. I never once asked where.',
      'So here I am. Funny, isn’t it? I still count crates. The ones that fall from above.',
      'Who sends them? Plenty of hands still rewrite ledgers up there. One day, every one of them ends up here.',
      '…A ladle of water for two rounds. That’s the exchange rate down here. Remember it.',
    ],
    imBarterNone: 'No well-bottom water and you want rounds? Water is money here. Dearer than money.',
    imBarterFoul: 'That’s rotten water. I’d rather go thirsty. Bring me well-bottom water.',
    imBarterDone: [
      'One ladle. Two rounds. Fair? …No, honestly, I’m the one losing. I’m thirsty too.',
      'Don’t spill it. That one mouthful is somebody’s whole day.',
      'Good. I live another day.',
    ],
    imBye: [
      'Drink sparingly.',
      'If you hear gunfire, don’t run toward the well. Everyone runs that way.',
      'Next time I’ll have something bigger. Depends what falls from above.',
      'Don’t tell anyone you saw me. Especially the likes of Harden.',
    ],
    runLabel: 'Run',
    runTired: ['You’re out of breath. You can’t run any more.', 'Your legs are shaking. Catch your breath first.', 'Your chest is about to burst. That’s as far as you run.'],
    runHurt: ['Your injured leg won’t obey. You can’t run.', 'The wound is opening. You can’t run now.'],
    runHeavy: 'Your load is too heavy. You can’t run like this.',
    injUp: [
      ['The cut throbs.', 'Something tore. Blood is seeping through.', 'Where you were hit is burning.'],
      ['The bleeding won’t stop easily. Running is out of the question.', 'The wound has opened. Your steps grow heavy.'],
      ['Your body is giving out. You need treatment.', 'The wound is deep. Keep fighting like this and you’ll drop.'],
    ],
    injHealed: '{item} — the wound feels much better (injury −{n}%)',
    injGone: 'Your wounds have closed.',
    ailInjReal: 'Your body is hurt. Rest heals it slowly; bandages · a first-aid kit · a hospital are faster. While hurt you move and strike a little slower, and if it’s deep you can’t run.',
    ailInjHell: 'Your body is hurt. Rest heals it slowly; sulfur salve · dead man’s stitches · the medic’s unlicensed care are faster. While hurt you move and strike a little slower, and if it’s deep you can’t run.',
    feverName: 'Fever',
    feverDesc: 'You’re burning up. HP drains slowly — hospital · cold tablets · fever brew',
    feverLate: 'The fever broke, but your body is heavy. Fatigue builds faster until you’re cured — hospital · cold tablets · fever brew',
    feverStart: {
      tired: ['A chill runs through you. You’re too worn out.', 'Your teeth chatter. A fever is rising.', 'Your body held out as long as it could, then gave way. You have a fever.'],
      beast: ['The bite is burning. A fever is rising.', 'The scratch is swelling. Heat spreads through you.'],
      dirty: ['Rotten spittle got into the wound. A fever is rising.', 'A foul stench rises up your throat. You have a fever.'],
      medic: ['…He never wiped the rusty needle. A fever is rising.'],
    },
    feverBreak: 'The worst of the fever has passed. But your body is still heavy.',
    feverCured: 'The fever is gone. You feel light.',
    poisonName: 'Poisoned',
    poisonDesc: 'Your gut is twisting. HP drains slowly — antidote',
    poisonStart: ['The water tastes wrong… your stomach turns.', 'It was rotten water. Your gut is on fire.', 'Your throat is wet, but your insides are boiling.'],
    poisonEnd: 'Your stomach settles.',
    poisonCured: 'The antidote spreads. Your stomach settles.',
    medicFix: 'Unlicensed care — injury {n}% · {p}',
    medicFixDone: ['The medic stitched you with a rusty needle. It hurt, but it holds.', 'He seared it with a red-hot blade. The wound is closed.', 'He slapped on some nameless paste and bound it tight. Strangely, it works.'],
    medicFixBad: '…He never wiped the needle.',
    treatIll: 'Fever treatment (injection · IV drip) {p}',
    treatIllDone: 'An injection, then a long lie-down on a drip. The fever is gone.',
    tabBack: 'Buy back',
    backLine: '"The things you sold? They’ve sat a day, so it’s double. Take it or leave it."',
    backEmpty: 'Nothing to buy back. Anything you sell to this floor’s merchants turns up here one Samsara day (2 real hours) later.',
    backWait: '{n} item(s) not here yet · the first in {t}',
    backBought: 'Bought back {item} ×{n}',
    backLeft: 'gone in {t}',
  },
};
