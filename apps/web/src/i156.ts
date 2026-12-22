// 156차: 몸의 눈금 — 끼니 알림(한 시계) · 칸마다 속엣말 · 피로가 풀릴 때의 말
import type { Lang } from './i18n.ts';

export interface T156 {
  /** 끼니 때 저절로 먹었다 ({t} 다음까지 · {k} 가방에 남은 것 · {n} 비만이 먹은 개수) */
  mealAte: string; mealAteN: string; drinkAte: string; drinkAteN: string;
  /** 미리 먹어 둔 덕에 이번 끼니는 꺼내지 않았다 */
  mealAhead: string; drinkAhead: string;
  /** 끼니를 걸렀다 (칸이 잠겼다) · 비만이 모자랐다 */
  hungerMiss: string; thirstMiss: string; obeseMissH: string; obeseMissD: string;
  /** 칸에 다다를 때 머리 위 속엣말 — [가벼움 · 중간 · 심함] */
  hungerLines: string[][]; thirstLines: string[][]; fatLines: string[][];
  /** 피로가 한꺼번에 풀렸다 (호텔 · 서큐버스 · 병원 · 마사지 · 영화 · 마지막 한 줌) — 앞말 하나 + 몫 */
  recover: string[]; recoverPct: string;
  massageLead: string; movieLead: string;
  /** 천천히 풀리는 동안 머리 위 (졸기 · 망토 · 볏짚 · 둥지) */
  slowLines: string[];
  /** 피로가 쌓였다 — 쉴 곳 안내 (칸 숫자 없이) */
  fatWarn: string;
}

const ko: T156 = {
  mealAte: '식사를 했다. 다음 끼니까지 {t}. 가방 음식 {k}개.',
  mealAteN: '음식 {n}개로 식사를 했다. 다음 끼니까지 {t}. 가방 음식 {k}개.',
  drinkAte: '수분을 섭취했다. 다음 수분 섭취까지 {t}. 마실 것 {k}개.',
  drinkAteN: '마실 것 {n}개로 수분을 섭취했다. 다음 수분 섭취까지 {t}. 마실 것 {k}개.',
  mealAhead: '미리 먹어 둔 덕에 이번 끼니는 넘어갔다. 다음 끼니까지 {t}. 가방 음식 {k}개.',
  drinkAhead: '미리 마셔 둔 덕에 이번엔 넘어갔다. 다음 수분 섭취까지 {t}. 마실 것 {k}개.',
  hungerMiss: '먹을 것이 없다. 체력 5%가 잠겼다.',
  thirstMiss: '마실 것이 없다. 체력 12.5%가 잠겼다.',
  obeseMissH: '음식이 {k}개뿐이었다. 체력 일부가 잠겼다.',
  obeseMissD: '마실 것이 {k}개뿐이었다. 체력 일부가 잠겼다.',
  hungerLines: [
    ['배가 고프다.', '뱃속에서 꼬르륵 소리가 난다.', '뭐라도 좀 먹어야겠다.', '속이 허전하다.', '밥 냄새가 그립다.', '입안에 침이 고인다.', '국물 한 숟갈이면 좋겠다.'],
    ['손끝이 떨린다.', '걸음이 자꾸 느려진다.', '머리가 멍하다. 먹은 게 없어서 그렇다.', '지나가는 음식 냄새에 고개가 돌아간다.', '배가 등가죽에 붙었다.', '속이 쓰리다.', '눈앞이 자꾸 흐려진다.'],
    ['배가 고파서 견딜 수 없다.', '무엇이든 씹고 싶다.', '다리에 힘이 들어가지 않는다.', '빈 위가 몸을 갉아먹는 것 같다.', '이러다 쓰러지겠다.', '마지막으로 먹은 게 언제였더라.'],
  ],
  thirstLines: [
    ['목이 마르다.', '입술이 바싹 말랐다.', '물 한 모금이 간절하다.', '침을 삼켜도 목이 마르다.', '시원한 물이 생각난다.', '혀가 입천장에 들러붙는다.', '목구멍이 칼칼하다.'],
    ['목이 너무 마르다.', '머리가 지끈거린다.', '땀도 더는 나지 않는다.', '입안에 모래를 머금은 것 같다.', '눈이 뻑뻑하다.', '숨을 쉴 때마다 목이 따갑다.', '물소리라도 들렸으면.'],
    ['목이 타들어갈 것 같다.', '온몸의 수분이 사라진 것 같다.', '입술이 갈라져 피 맛이 난다.', '세상이 빙글빙글 돈다.', '몸이 마른 나뭇가지 같다.', '물… 물이 필요하다.'],
  ],
  fatLines: [
    ['조금 피곤하다.', '하품이 나온다.', '어깨가 뻐근하다.', '잠깐 앉아서 쉬고 싶다.', '다리가 무겁다.', '몸이 찌뿌둥하다.', '눈이 자꾸 감긴다.'],
    ['너무 졸리다.', '눈꺼풀이 무겁다.', '온몸이 쑤신다.', '발이 땅에 끌린다.', '머릿속이 솜처럼 흐리다.', '허리가 끊어질 것 같다.', '서 있는 것만으로도 버겁다.'],
    ['서서도 잠들 것 같다.', '몸이 내 것이 아닌 것 같다.', '눈을 뜨고 있기도 힘들다.', '이대로 쓰러져 자고 싶다.', '심장이 이상하게 뛴다.', '한계다. 쉬어야 한다.'],
  ],
  recover: ['몸이 개운해졌다.', '아픈 곳이 나아졌다.', '푹 쉬었다.', '어깨가 한결 가볍다.', '머리가 맑아졌다.', '다리에 힘이 돌아왔다.', '묵은 피로가 녹아내렸다.', '숨이 깊어졌다.', '몸이 새로 태어난 것 같다.', '눈이 또렷해졌다.', '뭉친 곳이 풀렸다.', '다시 걸을 수 있겠다.'],
  recoverPct: '피로 {p}%가 회복됐다.',
  massageLead: '굳은 몸이 풀렸다.',
  movieLead: '영화 한 편에 마음이 풀렸다.',
  slowLines: ['피로가 조금씩 회복되고 있다.', '꿈을 꾸며 체력 회복 중', '새근새근…', '몸이 천천히 풀린다.', '숨이 고르게 가라앉는다.', '아무 생각도 들지 않는다.', '조금만… 조금만 더…', '꿈에서 누군가 부른다.', '따뜻한 꿈을 꾼다.', '뭉친 근육이 녹는다.', '잠결에 입맛을 다신다.', '눈꺼풀 너머로 빛이 어른거린다.'],
  fatWarn: '피로가 쌓였다. 쉬어야 한다. (호텔 · 망토를 덮고 쉬기 · 우주새의 볏짚 · 가만히 서서 졸기)',
};

const th: T156 = {
  mealAte: 'กินข้าวแล้ว อีก {t} ถึงมื้อต่อไป อาหารในกระเป๋า {k} ชิ้น',
  mealAteN: 'กินอาหารไป {n} ชิ้น อีก {t} ถึงมื้อต่อไป อาหารในกระเป๋า {k} ชิ้น',
  drinkAte: 'ดื่มน้ำแล้ว อีก {t} ถึงครั้งต่อไป เครื่องดื่ม {k} ขวด',
  drinkAteN: 'ดื่มไป {n} ขวด อีก {t} ถึงครั้งต่อไป เครื่องดื่ม {k} ขวด',
  mealAhead: 'กินไว้ก่อนแล้ว มื้อนี้เลยข้ามไป อีก {t} ถึงมื้อต่อไป อาหารในกระเป๋า {k} ชิ้น',
  drinkAhead: 'ดื่มไว้ก่อนแล้ว รอบนี้เลยข้ามไป อีก {t} ถึงครั้งต่อไป เครื่องดื่ม {k} ขวด',
  hungerMiss: 'ไม่มีอะไรกิน พลังชีวิต 5% ถูกล็อก',
  thirstMiss: 'ไม่มีอะไรดื่ม พลังชีวิต 12.5% ถูกล็อก',
  obeseMissH: 'มีอาหารแค่ {k} ชิ้น พลังชีวิตบางส่วนถูกล็อก',
  obeseMissD: 'มีเครื่องดื่มแค่ {k} ขวด พลังชีวิตบางส่วนถูกล็อก',
  hungerLines: [
    ['หิวจัง', 'ท้องร้องจ๊อก ๆ', 'ต้องหาอะไรกินสักหน่อย', 'ท้องโล่ง ๆ', 'คิดถึงกลิ่นข้าว', 'น้ำลายสอ', 'ขอน้ำซุปสักช้อนก็ยังดี'],
    ['ปลายนิ้วสั่น', 'ก้าวเดินช้าลงเรื่อย ๆ', 'หัวตื้อไปหมด เพราะไม่ได้กินอะไร', 'ได้กลิ่นอาหารทีไรต้องหันไปมอง', 'ท้องแฟบติดหลัง', 'แสบท้อง', 'ตาพร่าไปหมด'],
    ['หิวจนทนไม่ไหวแล้ว', 'อยากเคี้ยวอะไรก็ได้', 'ขาไม่มีแรง', 'กระเพาะว่าง ๆ เหมือนกำลังกัดกินตัวเอง', 'แบบนี้ล้มแน่', 'กินอะไรครั้งสุดท้ายเมื่อไหร่นะ'],
  ],
  thirstLines: [
    ['คอแห้ง', 'ริมฝีปากแห้งผาก', 'อยากได้น้ำสักอึก', 'กลืนน้ำลายแล้วก็ยังคอแห้ง', 'นึกถึงน้ำเย็น ๆ', 'ลิ้นติดเพดานปาก', 'คอแสบ ๆ'],
    ['คอแห้งมาก', 'ปวดหัวตุบ ๆ', 'เหงื่อไม่ออกแล้ว', 'ในปากเหมือนอมทราย', 'ตาฝืด', 'หายใจทีไรเจ็บคอ', 'ขอแค่ได้ยินเสียงน้ำก็ยังดี'],
    ['คอแทบไหม้', 'น้ำในตัวเหมือนหายไปหมด', 'ปากแตกจนได้รสเลือด', 'โลกหมุนติ้ว', 'ตัวแห้งเหมือนกิ่งไม้', 'น้ำ… ต้องการน้ำ'],
  ],
  fatLines: [
    ['เหนื่อยนิดหน่อย', 'หาวออกมา', 'ไหล่ตึง ๆ', 'อยากนั่งพักสักแป๊บ', 'ขาหนัก', 'ตัวเมื่อย ๆ', 'ตาจะปิดอยู่เรื่อย'],
    ['ง่วงมาก', 'หนังตาหนัก', 'ปวดไปทั้งตัว', 'เท้าลากพื้น', 'หัวมึนเหมือนมีสำลีอัด', 'หลังแทบหัก', 'แค่ยืนก็ไม่ไหวแล้ว'],
    ['ยืนหลับได้เลย', 'ตัวเหมือนไม่ใช่ของเรา', 'ลืมตาไว้ยังยาก', 'อยากล้มลงหลับตรงนี้', 'หัวใจเต้นแปลก ๆ', 'ถึงขีดสุดแล้ว ต้องพัก'],
  ],
  recover: ['ตัวเบาสบาย', 'ที่เจ็บหายแล้ว', 'ได้พักเต็มที่', 'ไหล่เบาขึ้นเยอะ', 'หัวโล่งขึ้น', 'ขามีแรงกลับมา', 'ความล้าที่สะสมละลายหายไป', 'หายใจได้ลึกขึ้น', 'เหมือนได้เกิดใหม่', 'ตาสว่างขึ้น', 'ที่เมื่อยคลายแล้ว', 'เดินต่อไหวแล้ว'],
  recoverPct: 'ความล้าหายไป {p}%',
  massageLead: 'ตัวที่แข็งเกร็งคลายลง',
  movieLead: 'ดูหนังจบไปเรื่อง ใจก็คลายลง',
  slowLines: ['ความล้าค่อย ๆ หายไป', 'กำลังฝันและฟื้นพลังชีวิต', 'คร่อก…', 'ตัวค่อย ๆ คลาย', 'ลมหายใจสม่ำเสมอ', 'ไม่คิดอะไรเลย', 'อีกนิด… อีกนิดเดียว…', 'ในฝันมีใครเรียก', 'ฝันอะไรอุ่น ๆ', 'กล้ามเนื้อที่เกร็งค่อย ๆ คลาย', 'ทำปากจุ๊บ ๆ ขณะหลับ', 'แสงไหว ๆ อยู่หลังเปลือกตา'],
  fatWarn: 'ความล้าสะสมแล้ว ต้องพัก (โรงแรม · ห่มเสื้อคลุมพัก · ฟางของร้านนกจักรวาล · ยืนสัปหงก)',
};

const en: T156 = {
  mealAte: 'You ate. Next meal in {t}. Food in bag: {k}.',
  mealAteN: 'You ate {n} portions. Next meal in {t}. Food in bag: {k}.',
  drinkAte: 'You drank. Next drink in {t}. Drinks left: {k}.',
  drinkAteN: 'You had {n} drinks. Next drink in {t}. Drinks left: {k}.',
  mealAhead: 'You had already eaten, so this meal was skipped. Next meal in {t}. Food in bag: {k}.',
  drinkAhead: 'You had already drunk, so this one was skipped. Next drink in {t}. Drinks left: {k}.',
  hungerMiss: 'Nothing to eat. 5% of your HP is locked.',
  thirstMiss: 'Nothing to drink. 12.5% of your HP is locked.',
  obeseMissH: 'You only had {k} portions of food. Part of your HP is locked.',
  obeseMissD: 'Only {k} drinks. Part of your HP is locked.',
  hungerLines: [
    ['Hungry.', 'Your stomach growls.', 'Should eat something.', 'Your belly feels hollow.', 'You miss the smell of rice.', 'Your mouth waters.', 'A spoonful of soup would do.'],
    ['Your fingertips tremble.', 'Your steps keep slowing.', 'Your head feels foggy because you haven’t eaten.', 'Every food smell turns your head.', 'Your stomach is stuck to your spine.', 'Your stomach burns.', 'Your vision keeps blurring.'],
    ['The hunger is unbearable.', 'You want to chew anything.', 'Your legs have no strength.', 'An empty stomach gnawing at you.', 'You are going to collapse.', 'When did you last eat?'],
  ],
  thirstLines: [
    ['Thirsty.', 'Your lips are dry.', 'One sip of water, please.', 'You swallow, but your throat is still dry.', 'You think of cold water.', 'Your tongue sticks to your palate.', 'Your throat is scratchy.'],
    ['So thirsty.', 'Your head throbs.', 'You have stopped sweating.', 'Your mouth feels full of sand.', 'Your eyes are dry.', 'Every breath stings your throat.', 'If only you could hear water.'],
    ['Your throat is burning up.', 'Every drop has left your body.', 'Your lips crack; you taste blood.', 'The world is spinning.', 'You feel like a dry twig.', 'Water… need water.'],
  ],
  fatLines: [
    ['A little tired.', 'You yawn.', 'Your shoulders are stiff.', 'You want to sit for a bit.', 'Your legs feel heavy.', 'Your body feels sluggish.', 'Your eyes keep closing.'],
    ['So sleepy.', 'Your eyelids are heavy.', 'Everything aches.', 'Your feet drag.', 'Your head is full of cotton.', 'Your back is about to snap.', 'Just standing is hard.'],
    ['You could sleep standing up.', 'Your body does not feel like yours.', 'Keeping your eyes open is a fight.', 'You want to drop and sleep right here.', 'Your heart beats oddly.', 'This is the limit. Rest.'],
  ],
  recover: ['You feel refreshed.', 'The aches are gone.', 'A good, deep rest.', 'Your shoulders feel lighter.', 'Your head is clear.', 'Strength returns to your legs.', 'Old fatigue melts away.', 'Your breathing deepens.', 'You feel reborn.', 'Your eyes are bright again.', 'The knots have loosened.', 'You can walk on again.'],
  recoverPct: 'Fatigue decreased by {p}%.',
  massageLead: 'Your stiff body loosens.',
  movieLead: 'A film eased your mind.',
  slowLines: ['Fatigue is slowly fading.', 'Dreaming · recovering HP', 'Zzz…', 'Your body slowly loosens.', 'Your breathing settles.', 'Not a single thought.', 'Just a little… a little more…', 'Someone calls you in a dream.', 'A warm dream.', 'Knotted muscles melt.', 'You smack your lips in your sleep.', 'Light flickers behind your eyelids.'],
  fatWarn: 'Fatigue has built up. Rest. (Hotel · rest under a cloak · the Cosmic Bird\'s straw · doze standing still)',
};

export const X156: Record<Lang, T156> = { ko, th, en };
