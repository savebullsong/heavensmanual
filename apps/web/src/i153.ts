// 153차: 굶주림 · 탈수(끼니마다 음식 1 · 물 1) · 기온(갈증 · 오한 · 주사위) 글
import type { Lang } from './i18n.ts';

export interface T153 {
  mealBoth: string; drankAuto: string; drankRelief: string;
  dehydFirst: string; dehydWorse: string; drinkSoon: string; deathThirst: string;
  bodyNote: string;
  obeseAteBoth: string; obeseShortD: string;
  lockTip: string;
  ailDehyd: string; ailDehydDesc: string;
  ailHeat: string; ailHeatDesc: string; ailHeatX: string;
  ailCold: string; ailColdDesc: string; ailColdX: string;
  thirstSplash: string; thirstSip: string; thirstNone: string;
  chillTitle: string; chillDo: string; chillBtn: string; chillFight: string; chillNoCloak: string;
  chillWarm: string; chillWrapWork: string; chillNone: string;
  diceHp: string;
  weakCool: string; weakHeat: string;
  tempFirst: string; tempTip: string; tempIn: string;
}

const ko: T153 = {
  mealBoth: '{food}을(를) 먹고 {drink}을(를) 마셨다.',
  drankAuto: '목이 말라 {item}을(를) 마셨다.',
  drankRelief: '{item}을(를) 마셨다. 탈수가 풀렸다.',
  dehydFirst: '마실 것이 없다. 몸이 말라 간다. (탈수 {p}% · 물이나 음료를 마시면 회복한다)',
  dehydWorse: '탈수가 깊어진다. (탈수 {p}% · 물이나 음료를 마시면 회복한다)',
  drinkSoon: '곧 목이 마르다. 가방에 마실 것이 없다.',
  deathThirst: '목이 말라 죽었습니다.',
  bodyNote: '현실과 지옥의 몸은 접속한 1시간을 12시간처럼 산다 — 1시간마다 음식 1개와 물 1개를 저절로 먹는다.',
  obeseAteBoth: '끼니 — 음식 {n}개와 마실 것 {m}개를 먹어 치웠다.',
  obeseShortD: '끼니 — 마실 것이 {n}개뿐이었다. 목이 덜 풀렸다 (탈수 {p}%).',
  lockTip: '피로 {f}% · 굶주림 {h}% · 목마름 {d}% — 이 구간은 저절로 차지 않는다',
  ailDehyd: '탈수',
  ailDehydDesc: '체력 {p}%가 잠겼다 · 물이나 음료를 마시면 회복한다',
  ailHeat: '더위 먹음',
  ailHeatDesc: '이따금 더위를 먹는다 · 가방의 물을 마시고 몸에 뿌린다 (물이 없으면 주사위만큼 체력이 깎인다)',
  ailHeatX: '극한 더위 — 거의 쉬지 않고 더위를 먹는다 · 물을 넉넉히',
  ailCold: '오한',
  ailColdDesc: '이따금 몸이 떨린다 · 담요를 덮거나 불 곁으로 (못 하면 주사위만큼 체력이 깎인다)',
  ailColdX: '극한 추위 — 거의 쉬지 않고 몸이 떨린다 · 불 곁을 떠나지 말 것',
  thirstSplash: '더위 먹음 — {item}을(를) 마시고 몸에 뿌렸다.',
  thirstSip: '더위 먹음 — {item}을(를) 들이켰다.',
  thirstNone: '더위 먹음 — 가방에 마실 것이 없다.',
  chillTitle: '오한',
  chillDo: '{s}초 안에 담요를 덮거나 불 곁으로',
  chillBtn: '덮기',
  chillFight: '싸우는 중 — 불 곁으로',
  chillNoCloak: '등에 걸친 담요 · 망토가 없다 — 불 곁으로',
  chillWarm: '몸이 녹는다.',
  chillWrapWork: '오한 — 어깨에 {item}을(를) 두르고 버텼다.',
  chillNone: '오한 — 몸을 녹이지 못했다.',
  diceHp: '체력 −{n}',
  weakCool: '냉방이 약한 가게다. 일하면 피로가 더 쌓인다.',
  weakHeat: '난방이 약한 가게다. 일하면 피로가 더 쌓인다.',
  tempFirst: '들판마다 기온이 다르다. 더우면 더위를 먹고, 추우면 몸이 떨린다 — 물과 담요를 챙기자.',
  tempTip: '기온',
  tempIn: '실내',
};

const th: T153 = {
  mealBoth: 'กิน{food} แล้วดื่ม{drink}',
  drankAuto: 'คอแห้งจึงดื่ม{item}',
  drankRelief: 'ดื่ม {item} แล้ว หายจากภาวะขาดน้ำแล้ว',
  dehydFirst: 'ไม่มีอะไรดื่ม ร่างกายเริ่มขาดน้ำ (ขาดน้ำ {p}% · ดื่มน้ำหรือเครื่องดื่มแล้วจะฟื้นตัว)',
  dehydWorse: 'อาการขาดน้ำรุนแรงขึ้น (ขาดน้ำ {p}% · ดื่มน้ำหรือเครื่องดื่มแล้วจะฟื้นตัว)',
  drinkSoon: 'อีกไม่นานจะคอแห้ง แต่ในกระเป๋าไม่มีอะไรดื่ม',
  deathThirst: 'ตายเพราะขาดน้ำ',
  bodyNote: 'ทั้งในโลกจริงและนรก เวลาออนไลน์ 1 ชั่วโมงเท่ากับ 12 ชั่วโมงสำหรับร่างกาย — ทุก 1 ชั่วโมงที่ออนไลน์ คุณจะกินอาหาร 1 ชิ้นและดื่มน้ำ 1 ขวดโดยอัตโนมัติ',
  obeseAteBoth: 'มื้อนี้ — กินอาหารไป {n} ชิ้น ดื่มไป {m} ขวด',
  obeseShortD: 'มื้อนี้ — มีเครื่องดื่มแค่ {n} ขวด ยังไม่หายคอแห้ง (ขาดน้ำ {p}%)',
  lockTip: 'ความล้า {f}% · ความหิว {h}% · ความกระหาย {d}% — ช่วงนี้ไม่ฟื้นเอง',
  ailDehyd: 'ขาดน้ำ',
  ailDehydDesc: 'พลังชีวิต {p}% ถูกล็อก · ดื่มน้ำหรือเครื่องดื่มแล้วจะฟื้น',
  ailHeat: 'เพลียแดด',
  ailHeatDesc: 'เพลียแดดเป็นพัก ๆ · ดื่มน้ำในกระเป๋าแล้วราดตัว (ถ้าไม่มีน้ำ พลังชีวิตจะลดตามแต้มลูกเต๋า)',
  ailHeatX: 'ร้อนสุดขั้ว — เพลียแดดแทบไม่หยุด · พกน้ำไปให้พอ',
  ailCold: 'หนาวสั่น',
  ailColdDesc: 'ตัวสั่นเป็นพัก ๆ · ห่มผ้าหรือเข้าใกล้ไฟ (ถ้าทำไม่ทัน พลังชีวิตจะลดตามแต้มลูกเต๋า)',
  ailColdX: 'หนาวสุดขั้ว — ตัวสั่นแทบไม่หยุด · อย่าห่างจากไฟ',
  thirstSplash: 'เพลียแดด — ดื่ม{item}แล้วราดตัว',
  thirstSip: 'เพลียแดด — ดื่ม{item}รวดเดียว',
  thirstNone: 'เพลียแดด — ในกระเป๋าไม่มีอะไรดื่ม',
  chillTitle: 'หนาวสั่น',
  chillDo: 'ห่มผ้าหรือเข้าใกล้ไฟภายใน {s} วินาที',
  chillBtn: 'ห่ม',
  chillFight: 'กำลังสู้ — ไปใกล้ไฟ',
  chillNoCloak: 'ไม่มีผ้าห่มหรือเสื้อคลุมที่หลัง — ไปใกล้ไฟ',
  chillWarm: 'ตัวอุ่นขึ้นแล้ว',
  chillWrapWork: 'หนาวสั่น — เอา{item}คลุมไหล่แล้วทนหนาวจนผ่านไปได้',
  chillNone: 'หนาวสั่น — ทำให้ตัวอุ่นไม่ทัน',
  diceHp: 'พลังชีวิต −{n}',
  weakCool: 'ร้านนี้แอร์ไม่ค่อยเย็น ทำงานที่นี่จะล้าเร็วขึ้น',
  weakHeat: 'ร้านนี้ฮีตเตอร์ไม่ค่อยอุ่น ทำงานที่นี่จะล้าเร็วขึ้น',
  tempFirst: 'อุณหภูมิแต่ละพื้นที่ไม่เท่ากัน ร้อนแล้วเพลียแดด หนาวแล้วตัวสั่น — พกน้ำกับผ้าห่มไว้',
  tempTip: 'อุณหภูมิ',
  tempIn: 'ในอาคาร',
};

const en: T153 = {
  mealBoth: 'You ate the {food} and drank the {drink}.',
  drankAuto: 'Thirsty, you drank the {item}.',
  drankRelief: 'You drank the {item}. You’re no longer dehydrated.',
  dehydFirst: 'You have nothing to drink. You’re getting dehydrated. (Dehydration {p}% · drink water or another beverage to recover)',
  dehydWorse: 'Your dehydration is getting worse. (Dehydration {p}% · drink water or another beverage to recover)',
  drinkSoon: "You'll be thirsty soon, and there's nothing to drink in your bag.",
  deathThirst: 'You died of thirst.',
  bodyNote: 'In the real world and in Hell, 1 hour online feels like 12 hours to your body — every hour online, you automatically consume 1 serving of food and 1 unit of water.',
  obeseAteBoth: 'Mealtime — you put away {n} food items and {m} drinks.',
  obeseShortD: 'Mealtime — only {n} drinks. Still parched (dehydration {p}%).',
  lockTip: "Fatigue {f}% · Hunger {h}% · Thirst {d}% — this part doesn't refill on its own",
  ailDehyd: 'Dehydration',
  ailDehydDesc: '{p}% of your HP is locked · any water or drink restores it',
  ailHeat: 'Heat exhaustion',
  ailHeatDesc: "Now and then the heat gets to you · you drink from your bag and splash yourself (no water: lose HP by a dice roll)",
  ailHeatX: 'Extreme heat — the heat gets to you almost nonstop · carry plenty of water',
  ailCold: 'Chills',
  ailColdDesc: "Now and then you shiver · cover up with a blanket or get to a fire (too slow: lose HP by a dice roll)",
  ailColdX: "Extreme cold — you shiver almost nonstop · don't stray from the fire",
  thirstSplash: 'Heat exhaustion — you drank the {item} and splashed yourself.',
  thirstSip: 'Heat exhaustion — you gulped down the {item}.',
  thirstNone: "Heat exhaustion — there's nothing to drink in your bag.",
  chillTitle: 'Chills',
  chillDo: 'Cover up or get to a fire within {s}s',
  chillBtn: 'Cover',
  chillFight: 'In a fight — get to a fire',
  chillNoCloak: 'No blanket or cloak on your back — get to a fire',
  chillWarm: 'You warm up.',
  chillWrapWork: 'Chills — you wrapped {item} around your shoulders and held out.',
  chillNone: "Chills — you couldn't warm up.",
  diceHp: 'HP −{n}',
  weakCool: 'The air-con here is weak. Working here tires you faster.',
  weakHeat: 'The heating here is weak. Working here tires you faster.',
  tempFirst: 'Every field has its own temperature. Heat wears you down and cold sets you shivering — pack water and a blanket.',
  tempTip: 'Temperature',
  tempIn: 'Indoors',
};

export const X153: Record<Lang, T153> = { ko, th, en };
