// 326차 글: 닳은 장비의 혼잣말 — 어느 자리가 닳았는지에 맞는 말만 (예전엔 장갑이 닳아도 투구 · 방패 이야기가 섞여 나왔다)
import type { Lang } from './i18n.ts';

/** 닳은 자리: 머리 · 몸통 · 손 · 다리(정강이) · 발 · 등 · 방패 · 장신구 */
export type WornPart = 'head' | 'body' | 'hands' | 'legs' | 'feet' | 'back' | 'shield' | 'acc';
export const X326: Record<Lang, Record<WornPart, string[]>> = {
  ko: {
    head: ['머리에 쓴 게 헛돈다. 고정쇠가 나갔어.', '고개를 돌릴 때마다 머리 위에서 달그락거린다.', '이마 쪽이 서늘하다. 금이 벌어졌나.', '머리는 한 대면 끝인데, 이걸 믿으라고?', '자꾸 눈앞으로 흘러내린다. 이러다 앞을 못 보겠어.', '머리 위에서 부스러기가 떨어진다.'],
    body: ['가슴팍이 벌어졌다. 바람이 든다.', '갑옷이 아니라 누더기를 걸치고 있네.', '옆구리가 터졌다. 숨 쉴 때마다 벌어져.', '명치 쪽이 얇아졌다. 거기만은 맞지 말자.', '여민 자리가 하나씩 풀린다.', '배 앞이 허전하다. 여기까지 닳았나.'],
    hands: ['장갑 손가락 끝이 터졌다.', '손등이 드러났다. 여길 맞으면 무기를 놓친다.', '쥘 때마다 장갑이 따로 논다.', '손목 이음새가 벌어졌어.', '이 장갑, 몇 번 더 쥐면 끝이다.', '손마디가 시리다. 장갑이 다 닳았어.'],
    legs: ['무릎 위가 뜯겼다.', '다리에 두른 게 자꾸 돌아간다.', '정강이를 걷어차이면 그대로 뼈다.', '허벅지가 서늘하다. 언제 이렇게 찢어졌지.', '무릎을 굽힐 때마다 쩍 소리가 난다.', '다리 쪽이 덜렁거린다. 걸음이 꼬여.'],
    feet: ['신발 밑창이 입을 벌렸다.', '발가락이 땅에 닿는다.', '뒤축이 다 닳았다. 미끄러지면 끝이야.', '자꾸 돌이 들어온다. 구멍이 어디지.', '신발 끈을 묶을 데가 없다.', '이 신발로는 도망도 못 가겠다.'],
    back: ['등 쪽이 서늘하다. 언제 찢어졌지.', '어깨에 두른 게 반만 남았다.', '뒷자락이 걸리는 데마다 찢어진다.', '바람이 등을 그냥 지나간다.', '어깨 매듭이 풀리려고 한다.', '등에 걸친 게 걸레가 됐네.'],
    shield: ['방패가 막는 건지 내가 막는 건지.', '방패로 막을 때마다 팔까지 찌르르하다.', '방패 한가운데로 저쪽이 보인다.', '방패 손잡이가 덜렁거린다.', '방패로 한 번만 더 막자. 딱 한 번만.', '방패 테두리가 다 떨어져 나갔다.'],
    acc: ['장신구 알이 흔들린다. 곧 빠지겠어.', '고리가 벌어졌다. 어디 흘리기 전에 고쳐야지.', '이음매가 삭았다. 당기면 끊어지겠어.', '장신구 빛이 죽었다. 속까지 금이 갔나.', '자꾸 만져 보게 된다. 아직 붙어 있나.', '작은 것이 먼저 망가진다. 늘 그렇지.'],
  },
  th: {
    head: ['ของบนหัวหมุนหลวมๆ ตัวล็อกหลุดแล้ว', 'หันหัวทีไร ข้างบนกระทบกันกุกกัก', 'หน้าผากเย็นวาบ รอยร้าวแยกแล้วหรือเปล่า', 'หัวโดนทีเดียวก็จบ แล้วให้ฝากชีวิตไว้กับอันนี้เหรอ', 'มันไหลลงมาบังตาเรื่อย เดี๋ยวก็มองไม่เห็นทาง', 'มีเศษร่วงลงมาจากบนหัว'],
    body: ['ตรงอกแง้มออก ลมเข้า', 'นี่ไม่ใช่เกราะแล้ว ผ้าขี้ริ้ว', 'สีข้างปริแล้ว หายใจทีก็อ้าออกที', 'ตรงลิ้นปี่บางลงมาก อย่าให้โดนตรงนั้น', 'รอยที่ผูกไว้หลุดไปทีละจุด', 'หน้าท้องโล่งๆ สึกมาถึงตรงนี้แล้วเหรอ'],
    hands: ['ปลายนิ้วถุงมือขาดแล้ว', 'หลังมือโผล่ โดนตรงนี้คงทำอาวุธหลุดมือ', 'กำมือทีไร ถุงมือไม่ตามมาด้วย', 'ตะเข็บตรงข้อมืออ้าแล้ว', 'ถุงมือคู่นี้ กำอีกไม่กี่ทีก็หมดสภาพ', 'ข้อนิ้วเย็นเฉียบ ถุงมือสึกหมดแล้ว'],
    legs: ['เหนือเข่าขาดวิ่น', 'ของที่พันขาไว้หมุนไปหมุนมา', 'ถ้าโดนเตะหน้าแข้ง ก็ถึงกระดูกเลย', 'ต้นขาเย็นๆ ขาดไปตั้งแต่เมื่อไหร่', 'งอเข่าทีไร มีเสียงแตกทุกที', 'ตรงขาหลวมโคลงเคลง เดินขาพันกันหมด'],
    feet: ['พื้นรองเท้าอ้าปากแล้ว', 'นิ้วเท้าแตะพื้นเลย', 'ส้นสึกหมด ลื่นเมื่อไหร่จบเมื่อนั้น', 'หินเข้ารองเท้าตลอด รูอยู่ตรงไหนนะ', 'ไม่เหลือที่ให้ผูกเชือกรองเท้าแล้ว', 'รองเท้าแบบนี้ หนียังหนีไม่ทัน'],
    back: ['หลังเย็นๆ ขาดตั้งแต่เมื่อไหร่', 'ของที่คลุมไหล่เหลือแค่ครึ่งเดียว', 'ชายผ้าเกี่ยวตรงไหนขาดตรงนั้น', 'ลมพัดทะลุหลังไปเลย', 'ปมที่ไหล่จะหลุดแล้ว', 'ของบนหลังกลายเป็นผ้าขี้ริ้วไปแล้ว'],
    shield: ['โล่กันให้เรา หรือเรากันให้โล่กันแน่', 'ใช้โล่รับทีไร ชาไปทั้งแขน', 'มองทะลุกลางโล่เห็นอีกฝั่งแล้ว', 'ที่จับโล่หลวมโคลงเคลง', 'ขอใช้โล่รับอีกครั้งเดียว ครั้งเดียวจริงๆ', 'ขอบโล่หลุดหมดแล้ว'],
    acc: ['หัวเครื่องประดับโยกแล้ว เดี๋ยวก็หลุด', 'ห่วงอ้าแล้ว ต้องซ่อมก่อนทำหล่นหาย', 'ข้อต่อเปื่อยแล้ว ดึงนิดเดียวก็ขาด', 'เครื่องประดับหมองไปเลย ร้าวถึงข้างในหรือเปล่า', 'เผลอเอามือคลำอยู่เรื่อย ยังอยู่ใช่ไหม', 'ของชิ้นเล็กพังก่อนเสมอ เป็นแบบนี้ทุกที'],
  },
  en: {
    head: ["The thing on my head spins. The clasp is gone.", 'Something rattles up there every time I turn.', 'My forehead feels cold. Did the crack open up?', "One hit to the head is all it takes, and I'm trusting this?", "It keeps sliding over my eyes. Soon I won't see a thing.", 'Bits keep dropping off the top of my head.'],
    body: ['The chest has come open. I can feel the wind.', "This isn't armour any more. It's rags.", 'The side has split. It opens wider when I breathe.', "It's thin over my stomach. Anywhere but there.", 'The fastenings are going, one by one.', 'My front feels bare. Has it worn through this far?'],
    hands: ['The glove fingertips have burst.', "The back of my hand is showing. A hit there and I'd drop my weapon.", 'The gloves slip every time I grip.', 'The seam at my wrist is opening.', 'A few more grips and these gloves are done.', 'My knuckles are cold. The gloves are worn right through.'],
    legs: ["It's torn above the knee.", 'The leg guard keeps twisting round.', "One kick to the shin and it's straight to the bone.", 'My thigh feels cold. When did that rip?', 'It cracks every time I bend my knee.', "It's flapping round my legs. I keep tripping."],
    feet: ['The sole is gaping open.', 'My toes are touching the ground.', "The heels are gone. If I slip, that's it.", 'Stones keep getting in. Where is that hole?', 'Nothing left to tie the laces to.', "I couldn't even run away in these shoes."],
    back: ['My back feels cold. When did that tear?', "Half of what's on my shoulders is gone.", 'The hem rips on everything it touches.', 'The wind goes straight through my back.', 'The knot at my shoulder is about to give.', "What I've got on my back is a dishrag now."],
    shield: ['Is the shield covering me, or am I covering the shield?', 'Every block with this shield stings right up my arm.', 'I can see through the middle of my shield.', 'The shield grip is hanging loose.', 'One more block with this shield. Just one.', 'The rim of the shield has all come off.'],
    acc: ['The stone in it is loose. It will drop out soon.', "The loop has opened. Better fix it before I lose it.", 'The link has worn thin. One tug and it snaps.', 'It has lost its shine. Is it cracked inside?', 'I keep touching it to check it is still there.', 'The small things always break first.'],
  },
};

/** 326차: 권속이 쓰러진 까닭 (전투 로그) · 빠른 칸의 회복품과 쏠 것이 얼마 남지 않았을 때 */
export interface T326 {
  famHead: string; famBy: string; famHz: [string, string, string]; famUnknown: string; famAway: string; famPots: string;
  potLow: string; potFam: string; potOut: string; potOutAuto: string; arrowLow: string; roundLow: string; /** 327차 */ fistFuel: string;
}
export const X326S: Record<Lang, T326> = {
  ko: {
    famHead: '권속이 쓰러진 기록 {n}', famBy: '{name} — {who}에게 쓰러졌다', famHz: ['{name} — 화염길 위에서 쓰러졌다', '{name} — 용암 위에서 쓰러졌다', '{name} — 가시밭에서 쓰러졌다'], famUnknown: '{name} — 쓰러졌다', famAway: '자리를 비운 사이', famPots: '그동안 마신 회복품 {n}개',
    potLow: '빠른 칸의 {item}이(가) {n}개 남았다.', potFam: '여기부터는 권속이 마시지 않는다.', potOut: '빠른 칸의 {item}이(가) 다 떨어졌다.', potOutAuto: '자동 회복이 멈춘다.', arrowLow: '화살이 {n}대 남았다.', roundLow: '탄이 {n}발 남았다.', fistFuel: '연료가 바닥났다. 방사기를 내리고 주먹을 쥔다.',
  },
  th: {
    famHead: 'บันทึกบริวารล้มลง {n}', famBy: '{name} — ล้มเพราะ{who}', famHz: ['{name} — ล้มลงบนทางไฟ', '{name} — ล้มลงบนลาวา', '{name} — ล้มลงในดงหนาม'], famUnknown: '{name} — ล้มลง', famAway: 'ระหว่างที่ไม่อยู่', famPots: 'ระหว่างนั้นดื่มของฟื้นฟูไป {n} ชิ้น',
    potLow: '{item} ในช่องด่วนเหลือ {n} ชิ้น', potFam: 'จากตรงนี้บริวารจะไม่ดื่มแล้ว', potOut: '{item} ในช่องด่วนหมดแล้ว', potOutAuto: 'การฟื้นฟูอัตโนมัติจะหยุด', arrowLow: 'ลูกธนูเหลือ {n} ดอก', roundLow: 'กระสุนเหลือ {n} นัด', fistFuel: 'เชื้อเพลิงหมดแล้ว ลดเครื่องพ่นไฟลงแล้วกำหมัดแทน',
  },
  en: {
    famHead: 'Familiar falls {n}', famBy: '{name} — brought down by {who}', famHz: ['{name} — fell on the burning path', '{name} — fell on lava', '{name} — fell in the thorns'], famUnknown: '{name} — fell', famAway: 'while you were away', famPots: 'drank {n} healing items before that',
    potLow: '{n} left in the quick slot: {item}.', potFam: 'Your familiar stops drinking here.', potOut: 'The quick slot is out of {item}.', potOutAuto: 'Auto-heal stops.', arrowLow: '{n} arrows left.', roundLow: '{n} rounds left.', fistFuel: 'Out of fuel. You lower the flamethrower and make a fist.',
  },
};
