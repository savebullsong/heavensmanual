/**
 * 181차: 권속 계약을 여러 개 (같은 권속도) — 상점의 다시 사기 · 연장하기 · 새 이름짓기 · 깃털 상품 버리기 ·
 * 부활의 기적은 나에게 쓸 수 없다 · 거래 창에서 상대의 계약 보기
 */
import type { Lang } from './i18n.ts';

export interface T181 {
  /** 상점 줄: 이 권속 계약을 몇 개 가졌나 */
  owned: string;
  /** 상점 주인의 말 [존댓말, 반말] */
  ownedAsk: [string, string];
  rebuy: string; rebuyNote: [string, string];
  extend: string; extendPick: string; expiredTag: string; extendGo: string;
  rename: string; renamePick: string; renameGo: string; renamed: string; renameAsk: [string, string];
  back: string;
  many: string;
  discard: string; discardAsk: string; discardOne: string; discardAll: string; discardYes: string; discardNo: string; discarded: string; discardMerc: string;
  mirNoSelf: string;
  /** 거래 창: 상대가 올린 계약 (아직 장부를 못 읽었을 때) */
  peekWait: string;
}

export const X181: Record<Lang, T181> = {
  ko: {
    owned: '보유 {n}',
    ownedAsk: ['{kind} 계약을 {n}개 가지고 계시네요. 새로 맺으실래요, 아니면 지금 계약을 손보실래요?', '{kind} 계약이 {n}개 있네. 새로 맺을래, 아니면 있는 걸 손볼래?'],
    rebuy: '다시 사기 · 새 계약', rebuyNote: ['새 계약은 체력도, 숨은 힘도 새로 타고나요. 지금 계약은 그대로 남아요.', '새 계약은 체력도 숨은 힘도 새로 타고나요. 지금 계약은 그대로 남고요.'],
    extend: '연장하기 · 30일', extendPick: '어느 계약을 늘릴까', expiredTag: '기간 만료', extendGo: '깃털 {p}개로 30일 늘리기',
    rename: '새 이름 짓기', renamePick: '누구의 이름을 바꿀까', renameGo: '이 이름으로 부르기', renamed: '이제 {name}(이)라고 부른다.',
    renameAsk: ['새로 불러 줄 이름을 적어 주세요. 깃털은 들지 않아요.', '새로 불러 줄 이름을 적으세요. 깃털은 받지 않아요.'],
    back: '뒤로',
    many: '권속 계약은 30개까지 가질 수 있다.',
    discard: '버리기', discardAsk: '{item}을(를) 버릴까. 깃털은 돌아오지 않는다.', discardOne: '하나 버리기', discardAll: '모두 버리기 ({n})', discardYes: '버린다', discardNo: '그만두기',
    discarded: '{item}을(를) 버렸다.', discardMerc: '{name}의 계약을 찢었다. 깃털이 흩어지며 사라진다.',
    mirNoSelf: '부활의 기적은 나에게 쓸 수 없다. 다른 이가 써 주어야 일어선다.',
    peekWait: '{kind} 계약 · 장부 확인 중…',
  },
  th: {
    owned: 'มี {n}',
    ownedAsk: ['มีสัญญา{kind}อยู่ {n} ฉบับนะคะ จะทำสัญญาใหม่ หรือจะจัดการสัญญาที่มีอยู่คะ', 'มีสัญญา{kind}อยู่ {n} ฉบับ จะทำใหม่ หรือจะจัดการอันที่มี'],
    rebuy: 'ซื้ออีกครั้ง · สัญญาใหม่', rebuyNote: ['สัญญาใหม่จะได้พลังชีวิตและพลังแฝงใหม่ทั้งหมดค่ะ สัญญาเดิมยังอยู่เหมือนเดิม', 'สัญญาใหม่จะได้พลังชีวิตกับพลังแฝงใหม่ทั้งหมดค่ะ สัญญาเดิมยังอยู่เหมือนเดิมนะคะ'],
    extend: 'ต่ออายุ · 30 วัน', extendPick: 'จะต่อสัญญาไหน', expiredTag: 'หมดอายุ', extendGo: 'ต่อ 30 วันด้วยขนนก {p}',
    rename: 'ตั้งชื่อใหม่', renamePick: 'จะเปลี่ยนชื่อของใคร', renameGo: 'เรียกด้วยชื่อนี้', renamed: 'ต่อไปจะเรียกว่า {name}',
    renameAsk: ['เขียนชื่อใหม่ที่จะเรียกค่ะ ไม่เสียขนนก', 'เขียนชื่อใหม่ที่จะเรียกนะคะ ไม่คิดขนนกค่ะ'],
    back: 'ย้อนกลับ',
    many: 'มีสัญญาบริวารได้สูงสุด 30 ฉบับ',
    discard: 'ทิ้ง', discardAsk: 'จะทิ้ง{item}ไหม ขนนกจะไม่คืนมา', discardOne: 'ทิ้งหนึ่งชิ้น', discardAll: 'ทิ้งทั้งหมด ({n})', discardYes: 'ทิ้ง', discardNo: 'ไม่ทิ้ง',
    discarded: 'ทิ้ง{item}แล้ว', discardMerc: 'ฉีกสัญญาของ {name} แล้ว ขนนกกระจายหายไป',
    mirNoSelf: 'ใช้ปาฏิหาริย์คืนชีพกับตัวเองไม่ได้ ต้องให้คนอื่นใช้ให้จึงจะลุกขึ้น',
    peekWait: 'สัญญา{kind} · กำลังตรวจสมุดบัญชี…',
  },
  en: {
    owned: 'own {n}',
    ownedAsk: ['You have {n} {kind} contract(s). Would you like to sign a new one or manage an existing one?', 'You’ve got {n} {kind} contract(s). New one, or fix up what you’ve got?'],
    rebuy: 'Buy again · new contract', rebuyNote: ['Each new familiar comes with its own HP and hidden strength. Your existing contracts stay as they are.', 'A new familiar gets its own HP and hidden strength. You keep your old contracts.'],
    extend: 'Extend · 30 days', extendPick: 'Which contract?', expiredTag: 'expired', extendGo: 'Add 30 days for {p} feathers',
    rename: 'New name', renamePick: 'Whose name?', renameGo: 'Call her this', renamed: 'From now on she is {name}.',
    renameAsk: ['Write the new name to call her. No feathers needed.', 'Write the new name. No feathers.'],
    back: 'Back',
    many: 'You can hold up to 30 familiar contracts.',
    discard: 'Discard', discardAsk: 'Discard {item}? The feathers won’t come back.', discardOne: 'Discard one', discardAll: 'Discard all ({n})', discardYes: 'Discard', discardNo: 'Keep it',
    discarded: 'Discarded {item}.', discardMerc: 'You tore up {name}’s contract. The feathers scatter and fade.',
    mirNoSelf: 'You cannot use a Miracle of Resurrection on yourself. Someone else has to raise you.',
    peekWait: '{kind} contract · checking the ledger…',
  },
};

/** 181차 그 밖: 그레테가 아는 반딧불이의 자리 · 등롱 셋까지 · 마지막 피로 한 줌은 게임 하루에 한 번 */
export interface T181b {
  greteFfAsk: string;
  greteFf: string[];
  /** 등롱: 둘째 · 셋째를 권할 때 · 셋을 다 가졌을 때 · 산 뒤 */
  lampMore: string; lampMax: string; lampSoldMore: string; lampBuyN: string;
  /** 마지막 한 줌: [권하며 · 다 풀린 뒤] — 미스 황(현실) · 황혼(지옥) */
  lastHwang: [string, string][];
  lastHw: [string, string][];
}
export const X181b: Record<Lang, T181b> = {
  ko: {
    greteFfAsk: '반딧불이 아저씨는 지금 어디 있어?',
    greteFf: [
      '(목소리를 낮춘다) {n}층 {name}이요. 큰 마을 어딘가를 떠다녀요. 대왕님 발소리 쪽으로 자꾸 흘러가니까, 그쪽을 보세요.',
      '지금은 {n}층이에요. {name}. 마을 불빛 사이에 하나만 초록색이면 그게 아저씨예요.',
      '{n}층 {name}. …제가 알려 줬다고는 하지 마세요. 아저씨는 들키는 걸 싫어해요.',
    ],
    lampMore: '하나 더요? 둘을 들면 칠흑이 조금 더 물러나요. 셋까지는 팔아요. 그 위로는 불빛끼리 서로를 지워서 소용없어요.',
    lampMax: '세 개면 충분해요. 더 들면 불빛끼리 서로를 지워요. 그리고 제 꽁무니도 남아나질 않고요.',
    lampSoldMore: '가방에 같이 넣어 두세요. 칠흑 속에서 둘이, 셋이 함께 켜져요. 아주 조금 더 멀리 보일 거예요.',
    lampBuyN: '등롱 하나 더 · {p} (가진 것 {n} / 3)',
    lastHwang: [
      ['어머, 눈 밑이 거뭇하시네요. 잠깐만요, 이거 하나 드세요. 냉장고 맨 안쪽에 둔 거라 제일 차가워요.', '(캔 따는 소리) 쭉 들이켜세요. …됐죠? 이건 하루에 한 캔만 드려요. 내일 또 지쳐서 오시면 그때 또요.'],
      ['피곤한 얼굴로 들어오시면 다른 손님이 따라 하품해요. 자, 에너지 드링크. 계산은 안 하셔도 돼요.', '눈이 반짝 뜨이셨네요. 하루에 한 캔이에요. 많이 마시면 심장이 놀라거든요.'],
      ['잠깐 거기 앉아 보세요. 어깨에 힘 좀 빼시고요. 손님 어깨는 원래 안 주물러 드리는데, 오늘만이에요.', '…자, 가벼워졌죠. 이런 건 하루에 한 번이에요. 버릇 되면 곤란하니까요.'],
    ],
    lastHw: [
      ['…아직 조금 남았네요. 이거 드세요. 유황새 둥지 밑에 묻어 식힌 거라, 지옥치고는 시원해요.', '됐어요. 오늘 몫은 이걸로 끝이에요. 다음엔 덜 싸우세요.'],
      ['그 얼굴로 나가면 2층 문지기도 비켜 줄 거예요. 가만히 계세요, 깃털로 한 번만 쓸어 드릴게요.', '(깃털이 이마를 스친다) …다 풀렸어요. 이건 하루에 한 번이에요. 깃털도 닳거든요.'],
      ['재 냄새가 몸에 배었네요. 이거 한 모금만. 빨간 거, 유황 맛 나는 거요.', '쓴 만큼 깨죠? 하루에 한 병이에요. 두 병 마시면 꼬리가 나요. 농담이에요. 아마도요.'],
    ],
  },
  th: {
    greteFfAsk: 'ลุงหิ่งห้อยตอนนี้อยู่ไหน',
    greteFf: [
      '(ลดเสียงลง) ชั้น {n} {name} ค่ะ ลอยอยู่แถวหมู่บ้านใหญ่ ชอบลอยไปทางเสียงฝีเท้าท่านราชาแพะ ลองดูทางนั้นนะคะ',
      'ตอนนี้ชั้น {n} ค่ะ {name} ถ้ามีแสงสีเขียวอยู่ดวงเดียวท่ามกลางไฟหมู่บ้าน นั่นแหละลุง',
      'ชั้น {n} {name} …อย่าบอกนะว่าฉันบอก ลุงไม่ชอบให้ใครรู้',
    ],
    lampMore: 'อีกอันเหรอ ถือสองอันความมืดสนิทจะถอยไปอีกนิด ขายให้ได้ถึงสามอัน มากกว่านั้นแสงจะลบกันเองเปล่า ๆ',
    lampMax: 'สามอันพอแล้ว ถือมากกว่านี้แสงจะลบกันเอง แล้วหางฉันก็จะไม่เหลือด้วย',
    lampSoldMore: 'ใส่ไว้ด้วยกันในกระเป๋านะคะ ในที่มืดสนิท โคมทั้งสองหรือสามอันจะสว่างขึ้นพร้อมกัน คุณจะมองเห็นได้ไกลขึ้นอีกนิดค่ะ',
    lampBuyN: 'โคมอีกอัน · {p} (มี {n} / 3)',
    lastHwang: [
      ['อุ๊ย ใต้ตาคล้ำเชียว แป๊บนึงนะคะ ดื่มนี่สิ อยู่ในสุดของตู้เย็น เย็นที่สุดเลย', '(เสียงเปิดกระป๋อง) ดื่มให้หมดนะคะ …ดีขึ้นใช่ไหม ให้ได้วันละกระป๋องนะคะ พรุ่งนี้เหนื่อยมาอีกค่อยว่ากัน'],
      ['หน้าตาเหนื่อยแบบนี้ ลูกค้าคนอื่นหาวตามหมด นี่ค่ะ เครื่องดื่มชูกำลัง ไม่ต้องจ่ายนะคะ', 'ตาสว่างเลยนะคะ วันละกระป๋องเท่านั้น ดื่มเยอะหัวใจจะตกใจ'],
      ['นั่งตรงนั้นแป๊บนึงค่ะ ผ่อนไหล่ลงหน่อย ปกติไม่นวดไหล่ให้ลูกค้านะคะ วันนี้วันเดียว', '…เบาขึ้นใช่ไหมคะ แบบนี้วันละครั้งนะ เดี๋ยวติดเป็นนิสัย'],
    ],
    lastHw: [
      ['…ยังเหลืออีกนิดนะคะ ดื่มนี่สิ ฝังไว้ใต้รังนกกำมะถันจนเย็น สำหรับนรกถือว่าเย็นนะ', 'เรียบร้อยค่ะ วันนี้พอแค่นี้ คราวหน้าสู้ให้น้อยลงนะ'],
      ['หน้าแบบนี้ออกไป ยามประตูชั้นสองคงหลบให้ อยู่นิ่ง ๆ นะคะ จะปัดด้วยขนนกให้ครั้งเดียว', '(ขนนกปัดหน้าผาก) …หายหมดแล้วค่ะ วันละครั้งนะ ขนนกก็สึกเหมือนกัน'],
      ['กลิ่นเถ้าติดตัวเลย จิบนี่หน่อย อันแดง ๆ รสกำมะถัน', 'ขมเท่าไหร่ก็ตื่นเท่านั้นใช่ไหม วันละขวดนะคะ ดื่มสองขวดหางจะงอก ล้อเล่นค่ะ มั้งนะ'],
    ],
  },
  en: {
    greteFfAsk: 'Where is the firefly man right now?',
    greteFf: [
      '(lowering her voice) Floor {n}, {name}. He drifts somewhere around the big village. He keeps floating toward His Majesty’s footsteps, so look that way.',
      'Floor {n} right now. {name}. If there’s one green light among the village lamps, that’s him.',
      'Floor {n}, {name}. …Don’t say I told you. He hates being found.',
    ],
    lampMore: 'Another one? Carry two and the pitch dark backs off a little more. I’ll sell up to three. Past that, the lights just cancel each other out.',
    lampMax: 'Three is plenty. Any more and the lights cancel each other out. And there’d be nothing left of my tail.',
    lampSoldMore: 'Keep them together in your bag. In pitch darkness, both lanterns light up at once, or all three if you have them. You’ll see a little farther.',
    lampBuyN: 'One more lantern · {p} (have {n} / 3)',
    lastHwang: [
      ['Oh my, those shadows under your eyes. Hold on, have this. It was at the very back of the fridge — the coldest one.', '(can pops) Drink it all. …Better? One can a day, that’s all. Come back tired tomorrow and you’ll get another.'],
      ['When you walk in looking that tired, the other customers start yawning. Here, an energy drink. On the house.', 'Your eyes just lit up. One can a day. Too many and your heart gets a fright.'],
      ['Sit there for a moment. Drop your shoulders. I don’t usually rub customers’ shoulders — today only.', '…There, lighter, right? Once a day. I don’t want it becoming a habit.'],
    ],
    lastHw: [
      ['…A little’s still left. Drink this. I buried it under the Sulphur Bird’s nest to cool it — cold, for Hell.', 'There. That’s all for today. Fight a little less next time.'],
      ['Walk out with that face and even the floor-two gatekeeper will step aside. Hold still, one sweep of a feather.', '(a feather brushes your brow) …All gone. Once a day — feathers wear out too.'],
      ['You smell of ash. One sip of this. The red one, the sulfur-flavoured one.', 'The more bitter it tastes, the more it wakes you up, right? One bottle a day. Two and you grow a tail. Kidding. Probably.'],
    ],
  },
};
