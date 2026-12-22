/**
 * 183차: 가방의 깃털 칸을 다른 칸처럼 (위 줄 살펴보기 · 버리기 · 한 번 = 고르기 · 두 번 = 부르기/돌려보내기 · 쓰기) ·
 * 권속 계약은 가방에서 연장 (말풍선 한마디) · 상점은 사기만 · 이름 바꾸기 없음 · 렉이 심하면 잠깐 로딩 화면
 */
import type { Lang } from './i18n.ts';
import type { MercKind } from './feather173.ts';

export interface T183 {
  /** 줄 단추: 연장하기 (30일) */
  extBtn: string;
  /** 창 아래: 연장할지 묻기 ({name} {p} 깃털 · {d} 지금 남은 날) */
  extAsk: string; extGo: string; extNo: string;
  /** 연장한 뒤 권속의 한마디 — 반은 고맙고 반은 자조 */
  extPos: Record<MercKind, string[]>;
  extSelf: Record<MercKind, string[]>;
  /** 깃털 칸: 고르지 않았을 때의 도움말 */
  pickHint: string;
  /** 두 번 누르면 할 일 */
  dblCall: string; dblSend: string; dblUse: string;
  /** 버릴 수 없는 줄 (가방의 우주새 깃털 · 곁에 있는 권속) */
  noDropFeather: string; noDropOut: string;
  /** 계약이 끝난 권속이 떠나며 (권속마다 말투) */
  expiredBye: Record<MercKind, string>;
  expiredCall: string;
  /** 렉이 심할 때 잠깐 덮는 로딩 화면 */
  lagTitle: string; lagSub: string;
  /** 권속 대화: 줍기 켜기 · 끄기 (거리는 성향마다) */
  lootAsk: string; lootOn: string; lootOff: string; lootSub: string;
  lootSet: Record<MercKind, [string, string]>;
  /** 가게 안(우주새 · 유황새 · 천국 가게) 살펴보기 — [현실, 지옥, 천국] */
  roomLook: { hwang: [string, string, string]; parrot: [string, string, string]; vampire: string; cage: string; straw: string; door: string };
  roomNoPick: string;
}

export const X183: Record<Lang, T183> = {
  ko: {
    extBtn: '연장하기 (30일)',
    extAsk: '{name}의 계약을 30일 연장할까. 깃털 {p}개가 든다. (지금 {d})',
    extGo: '연장하기 · 깃털 {p}', extNo: '그만두기',
    extPos: {
      gate: ['또 30일이네. 창은 계속 네 편이야.', '연장됐어. 관문보다는 여기가 낫지.'],
      ration: ['30일 더. 배급은 계속이야.', '연장 고마워. 오늘은 줄 안 세울게.'],
      magwi: ['연장해 주셨네요. …저 같은 거를요. 고마워요.', '또 곁에 있을 수 있게 됐어요. 이번엔 잘 맞힐게요.'], acubus: ['감사합니다. 계약이 연장되었어요.', '또 곁에 있을 수 있게 됐네요. 다행이에요.'],
    },
    extSelf: {
      gate: ['관문 명부엔 언제 돌아가?', '나 좀 풀어 줘. …농담이야. 반만.'],
      ration: ['화덕 앞엔 언제 돌아가?', '깃털 몇 개에 또 팔렸네. 싸게.'],
      magwi: ['언제 천궁대로 돌아갈 수 있을까요?', '저 좀 풀어 주세요. 우체국 면접 봐야 해요.'], acubus: ['언제 집에 돌아갈 수 있나요?', '나 좀 풀어주세요.'],
    },
    pickHint: '한 번 누르면 정보 · 두 번 누르면 부르기 · 돌려보내기 · 쓰기',
    dblCall: '부르기', dblSend: '돌려보내기', dblUse: '쓰기',
    noDropFeather: '우주새 깃털은 버릴 수 없다.', noDropOut: '곁에 있는 권속은 먼저 돌려보낸 뒤에 버릴 수 있다.',
    expiredBye: {
      gate: '계약이 끝났어. 다시 부르고 싶으면 가방에서 연장해.',
      ration: '배급 끝. 다시 보고 싶으면 가방에서 연장해 줘.',
      magwi: '계약이 끝났어요. 다시 부르시려면 가방에서 연장해 주세요. …기다릴게요, 늘 그렇듯.', acubus: '계약이 끝났어요. 다시 부르시려면 가방에서 연장해 주세요.',
    },
    expiredCall: '{m}와(과)의 계약 기간이 끝났다. 가방의 깃털 칸에서 연장하면 다시 부를 수 있다.',
    lagTitle: '세계를 불러오는 중', lagSub: '잠시만 기다려주세요.', // 185차: 한 줄만
    lootAsk: '줍기', lootOn: '켬', lootOff: '끔',
    lootSub: '싸움이 없을 때 땅에 떨어진 돈과 물건을 주워 당신 가방에 넣어요. 미친 · 맞는 성향은 화면 안 넓게, 공격 성향은 그 절반, 방어 성향은 다시 그 절반 거리까지 다녀와요.',
    lootSet: {
      gate: ['떨어진 건 내가 주워 올게.', '알았어. 줍는 건 네가 해.'],
      ration: ['바닥에 떨어진 배급도 챙겨 올게.', '안 주울게. 배급은 네 손으로.'],
      magwi: ['떨어진 건 제가 주워 올게요. 화살 줍는 건 제일 잘해요.', '네, 줍지 않을게요.'], acubus: ['떨어진 건 제가 주워 올게요.', '네, 줍지 않을게요.'],
    },
    roomLook: {
      hwang: ['계산대 뒤의 미스 황. 손님이 무엇을 찾는지 묻기 전에 먼저 아는 눈치다. 앵무새가 울면 고개도 들지 않고 대답한다.', '유황새 계산대의 황혼. 지옥에서도 장부는 깔끔하게 적는다. 노전을 세는 손끝에 그을음 한 점 없다.', '천국 가게를 맡은 황색날개. 날개 끝이 노랗게 물들어 있다. 값을 부를 때도 목소리를 높이지 않는다.'],
      parrot: ['큰 앵무새. 손님의 발소리를 먼저 듣고 볏을 세운다. 눈이 마주치면 먼저 고개를 돌리지 않는다.', '유황빛 깃털의 큰 새. 가게 안을 제집처럼 걸어 다닌다. 눈이 마주치면 먼저 고개를 돌리지 않는다.', '큰 앵무새. 천국에서도 볏은 꼿꼿하다.'],
      vampire: '구석에 웅크린 흡혈귀. 해가 들지 않는 자리만 골라 앉았다. 누가 들어와도 고개를 들지 않는다.',
      cage: '물건을 맡겨 두는 우리. 맡긴 것은 다음에 와도 그 자리에 있다.',
      straw: '볏짚 더미. 누우면 잠깐 눈을 붙일 수 있다.',
      door: '밖으로 나가는 문.',
    },
    roomNoPick: '여기엔 주울 것이 없다.',
  },
  th: {
    extBtn: 'ต่อสัญญา (30 วัน)',
    extAsk: 'ต่อสัญญาของ {name} อีก 30 วันไหม ใช้ขนนก {p} เส้น (ตอนนี้ {d})',
    extGo: 'ต่อสัญญา · ขนนก {p}', extNo: 'ไม่ต่อ',
    extPos: {
      gate: ['อีก 30 วันสินะ หอกยังอยู่ข้างเจ้า', 'ต่อแล้ว ที่นี่ยังดีกว่าประตูด่าน'],
      ration: ['อีก 30 วัน การแจกยังไม่จบ', 'ขอบใจที่ต่อ วันนี้ไม่ต้องต่อแถว'],
      magwi: ['ต่อสัญญาให้ด้วย …กับคนอย่างฉันเนี่ยนะ ขอบคุณค่ะ', 'ได้อยู่ข้างคุณอีกแล้วค่ะ คราวนี้ฉันจะยิงให้โดน'], acubus: ['ขอบคุณค่ะ ต่อสัญญาแล้วนะคะ', 'ได้อยู่ข้างๆ อีกแล้ว โล่งใจจังค่ะ'],
    },
    extSelf: {
      gate: ['เมื่อไรข้าจะได้กลับทะเบียนประตูด่าน', 'ปล่อยข้าไปเถอะ …ล้อเล่น ครึ่งเดียว'],
      ration: ['เมื่อไรจะได้กลับไปหน้าเตาอบ', 'ถูกขายอีกแล้ว ด้วยขนนกไม่กี่เส้น ถูกจัง'],
      magwi: ['เมื่อไหร่ฉันจะได้กลับไปที่กองธนูสวรรค์คะ', 'ปล่อยฉันไปเถอะค่ะ ฉันต้องไปสัมภาษณ์งานที่ไปรษณีย์'], acubus: ['เมื่อไรฉันจะได้กลับบ้านคะ', 'ปล่อยฉันไปเถอะค่ะ'],
    },
    pickHint: 'แตะครั้งเดียวดูข้อมูล · แตะสองครั้งเพื่อเรียก · ส่งกลับ · ใช้',
    dblCall: 'เรียก', dblSend: 'ส่งกลับ', dblUse: 'ใช้',
    noDropFeather: 'ขนนกจักรวาลทิ้งไม่ได้', noDropOut: 'ต้องส่งบริวารที่อยู่ข้างกายกลับก่อน จึงจะทิ้งได้',
    expiredBye: {
      gate: 'สัญญาหมดแล้ว อยากเรียกอีกก็ต่อสัญญาในกระเป๋า',
      ration: 'แจกจบแล้ว อยากเจออีกก็ต่อสัญญาในกระเป๋านะ',
      magwi: 'สัญญาจบแล้ว ถ้าจะเรียกอีกต่อสัญญาในกระเป๋านะคะ …จะรอ เหมือนทุกที', acubus: 'สัญญาหมดแล้วค่ะ ถ้าอยากเรียกอีก ต่อสัญญาในกระเป๋านะคะ',
    },
    expiredCall: 'สัญญากับ {m} หมดอายุแล้ว ต่อสัญญาที่ช่องขนนกในกระเป๋าเพื่อเรียกอีกครั้ง',
    lagTitle: 'กำลังโหลดโลก', lagSub: 'กรุณารอสักครู่',
    lootAsk: 'เก็บของ', lootOn: 'เปิด', lootOff: 'ปิด',
    lootSub: 'ตอนไม่มีการต่อสู้ จะเก็บเงินและของที่ตกอยู่ใส่กระเป๋าคุณ สายคลั่งและสายโดนอย่างเดียวไปได้กว้างทั่วหน้าจอ สายบุกครึ่งหนึ่ง สายป้องกันครึ่งหนึ่งของสายบุก',
    lootSet: {
      gate: ['ของที่ตก ข้าจะเก็บมาให้', 'รู้แล้ว เจ้าเก็บเองนะ'],
      ration: ['ของแจกที่ตกพื้น ข้าจะเก็บมาให้', 'ไม่เก็บแล้ว เก็บเองนะ'],
      magwi: ['ของที่ตกฉันจะเก็บมาให้ค่ะ เก็บลูกธนูนี่ฉันถนัดที่สุดเลย', 'ได้ค่ะ ไม่เก็บ'], acubus: ['ของที่ตก ฉันจะเก็บมาให้ค่ะ', 'ค่ะ จะไม่เก็บแล้วค่ะ'],
    },
    roomLook: {
      hwang: ['มิสฮวังหลังเคาน์เตอร์ ดูเหมือนรู้ก่อนที่ลูกค้าจะถามว่าหาอะไร พอนกแก้วร้องก็ตอบโดยไม่เงยหน้า', 'ฮวางฮนที่เคาน์เตอร์นกกำมะถัน แม้ในนรกก็จดบัญชีเรียบร้อย ปลายนิ้วที่นับโอบอลไม่มีเขม่าสักนิด', 'ปีกเหลืองผู้ดูแลร้านบนสวรรค์ ปลายปีกย้อมเป็นสีเหลือง เวลาบอกราคาก็ไม่เคยขึ้นเสียง'],
      parrot: ['นกแก้วตัวใหญ่ ได้ยินเสียงฝีเท้าลูกค้าก่อนแล้วตั้งหงอน สบตาแล้วไม่ยอมหลบก่อน', 'นกตัวใหญ่ขนสีกำมะถัน เดินไปมาในร้านเหมือนบ้านตัวเอง สบตาแล้วไม่ยอมหลบก่อน', 'นกแก้วตัวใหญ่ บนสวรรค์หงอนก็ยังตั้งตรง'],
      vampire: 'แวมไพร์นั่งขดอยู่ในมุม เลือกแต่ที่ที่แดดส่องไม่ถึง ใครเข้ามาก็ไม่เงยหน้า',
      cage: 'กรงฝากของ ของที่ฝากไว้ยังอยู่ที่เดิมแม้มาคราวหน้า',
      straw: 'กองฟาง นอนลงก็งีบได้สักพัก',
      door: 'ประตูออกไปข้างนอก',
    },
    roomNoPick: 'ที่นี่ไม่มีของให้เก็บ',
  },
  en: {
    extBtn: 'Extend (30 days)',
    extAsk: 'Extend {name}’s contract by 30 days? It costs {p} feathers. (Now: {d})',
    extGo: 'Extend · {p} feathers', extNo: 'Not now',
    extPos: {
      gate: ['Another 30 days. The spear stays on your side.', 'Extended. Still better than the gate.'],
      ration: ['Thirty more days. Rations keep coming.', 'Thanks for extending. No queue for you today.'],
      magwi: ['You renewed it. …For someone like me. Thank you.', 'I get to stay. I\'ll aim better this time.'], acubus: ['Thank you. The contract has been extended.', 'I get to stay beside you a while longer. I’m glad.'],
    },
    extSelf: {
      gate: ['When do I go back on the gate roll?', 'Let me go. …Joking. Half joking.'],
      ration: ['When do I get back to the oven?', 'Sold again, for a few feathers. Cheap.'],
      magwi: ['When can I go back to the Sky Archers?', 'Let me go. I have a post-office interview.'], acubus: ['When can I go home?', 'Please let me go.'],
    },
    pickHint: 'Tap once for info · tap twice to call · send back · use',
    dblCall: 'call', dblSend: 'send back', dblUse: 'use',
    noDropFeather: 'Cosmic Bird feathers can’t be discarded.', noDropOut: 'Send your familiar back before discarding its contract.',
    expiredBye: {
      gate: 'Contract’s over. Want me back? Extend it from your bag.',
      ration: 'Rations are done. Extend it from your bag if you want me back.',
      magwi: 'The contract has ended. Renew it from your bag to call me again. …I\'ll wait. As always.', acubus: 'The contract has ended. If you’d like to call me again, please extend it from your bag.',
    },
    expiredCall: 'Your contract with {m} has ended. Extend it in the feather tab of your bag to call them again.',
    lagTitle: 'Loading the world', lagSub: 'Please wait a moment.',
    lootAsk: 'Pick up', lootOn: 'on', lootOff: 'off',
    lootSub: 'Out of combat, your familiar collects money and items from the ground and puts them in your bag. Berserk and Punching Bag cover the full screen. Aggressive covers half that distance, and Defensive covers half the Aggressive range.',
    lootSet: {
      gate: ['I’ll bring back whatever drops.', 'Got it. Pick it up yourself.'],
      ration: ['I’ll fetch the rations off the floor too.', 'Not picking up. Your hands, your rations.'],
      magwi: ['I\'ll pick up what drops. Picking up arrows is my best skill.', 'Okay, I won\'t pick anything up.'], acubus: ['I’ll bring back whatever falls.', 'Yes, I won’t pick things up.'],
    },
    roomLook: {
      hwang: ['Miss Hwang behind the counter. She seems to know what you’re after before you ask. When the parrot squawks she answers without looking up.', 'Hwanghon at the Sulphur Bird counter. Even in Hell her ledger is neat. Not a speck of soot on the fingers that count the obols.', 'Yellow Wing, keeper of the shop in Heaven. Her wing tips are dyed yellow. She never raises her voice, not even to name a price.'],
      parrot: ['A big parrot. It hears your footsteps first and raises its crest. It never looks away first.', 'A big bird with sulphur-yellow feathers, strolling the shop as if it owns it. It never looks away first.', 'A big parrot. Even in Heaven its crest stands straight.'],
      vampire: 'A vampire curled up in the corner, in the one spot the sun never reaches. Doesn’t look up for anyone.',
      cage: 'A cage for leaving things in safekeeping. Whatever you leave is still there next time.',
      straw: 'A heap of straw. Lie down and you can catch a short nap.',
      door: 'The door out.',
    },
    roomNoPick: 'Nothing to pick up in here.',
  },
};
