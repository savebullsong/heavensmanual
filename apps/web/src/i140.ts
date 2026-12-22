// 140차: 상태 이상 표시 (영혼 창 · 영격 메달) · 지옥의 누적 피로 · 유황새 알 둥지 · 마지막 1%
import type { Lang } from './i18n.ts';

export interface Tx140 {
  /** 영혼 창 위쪽 '상태' 줄 — 이름 · 무엇이 어떻게 되었나 · 어떻게 풀리나 */
  ailHunger: string;
  ailFatigue: string;
  /** {p} = 잠긴 체력 % */
  ailHungerDesc: string;
  ailFatigueReal: string;
  ailFatigueHell: string;
  /** 지옥에서 오래 싸우면 (10 · 20 · 30%) */
  hellFat: [string, string, string];
  /** 유황새 알 둥지 (마우스를 대면 뜨는 이름) */
  nestName: string;
  /** 둥지에 누울 때 (하나를 고른다) */
  nestOn: string[];
  /** 황혼이 한 마디 (하나를 고른다) */
  nestHwanghon: string[];
  /** 사람 키 유황앵무가 (하나를 고른다) */
  nestBird: string[];
  /** 볏짚 · 둥지로는 여기까지 (99%) */
  restNearly: string;
  /** 마지막 1%: 주인에게 말을 걸면 — 앞말 · 하트 뒤의 말 */
  lastHw: [string, string];
  lastHwang: [string, string];
  lastDone: string;
  /** 지옥호텔 · 서큐버스: 지친 만큼 값이 오른다 */
  hotelTired: string;
  sucTired: string;
  /** 굶주린 채 약 · 물을 먹었을 때 (한 번만) */
  medNotFood: string;
}

export const X140: Record<Lang, Tx140> = {
  ko: {
    ailHunger: '굶주림',
    ailFatigue: '누적 피로',
    ailHungerDesc: '체력 {p}%가 잠겼다 · 음식을 먹으면 회복한다 (약 · 물로는 안 된다)',
    ailFatigueReal: '체력 {p}%가 잠겼다 · 쉬면 풀린다 (볏짚 · 담요 · 마사지 · 영화)',
    ailFatigueHell: '체력 {p}%가 잠겼다 · 쉬면 풀린다 (유황새 둥지 · 망토 · 지옥호텔 · 서큐버스)',
    hellFat: [
      '칼자루가 손바닥에 들러붙는다. 오래 싸웠다. (누적 피로 10%)',
      '숨이 쇳물처럼 무겁다. 어깨가 내려앉는다. (누적 피로 20%)',
      '팔이 내 것 같지 않다. 더 지칠 수도 없을 만큼 지쳤다. (누적 피로 30%)',
    ],
    nestName: '알 둥지',
    nestOn: [
      '둥지에 몸을 말았다. 알 두 개가 아직 따뜻하다. (누르면 일어난다)',
      '깃털 냄새, 유황 냄새. 알 사이에 끼어 눈을 감는다. (누르면 일어난다)',
      '둥지가 삐걱인다. 알 하나가 굴러와 등을 데운다. (누르면 일어난다)',
      '여기서는 아무도 나를 깨우지 않는다. 알만 가끔 꿈틀거린다. (누르면 일어난다)',
      '판자 틈으로 붉은 불빛이 샌다. 지옥에서 처음으로 눈꺼풀이 무겁다. (누르면 일어난다)',
    ],
    nestHwanghon: [
      '알은 깨지 마세요. 아직 아무도 안 나왔어요.',
      '그 둥지, 제 거 아니에요. 새 거예요.',
      '자는 값은 안 받아요. 코만 골지 마세요.',
      '알이 따뜻하죠? 그 온기는 꾸어 주는 거예요.',
      '일어나실 때 깃털은 털고 가세요.',
    ],
    nestBird: [
      '(유황앵무가 고개를 갸웃하더니, 알 하나를 부리로 슬쩍 밀어 준다)',
      '(유황앵무가 둥지 곁에 서서 한쪽 날개를 반쯤 편다)',
      '(유황앵무가 낮게 꾸르륵거린다. 화가 난 건지 자장가인지 모르겠다)',
    ],
    restNearly: '몸이 거의 다 풀렸다. 마지막 한 줌은 누가 다독여 줘야 풀릴 것 같다.',
    lastHw: ['…아직 조금 남았네요. 가만히 계세요.', '됐어요. 이제 다 풀렸어요. 다음엔 덜 싸우세요.'],
    lastHwang: ['어머, 아직 덜 풀리셨네요. 잠깐만요.', '다 됐어요. 다음엔 집에서 주무세요.'],
    lastDone: '마지막 한 줌까지 풀렸다.',
    hotelTired: '많이 지치셨군요. 그만큼 오래 주무셔야 합니다. 값도 그만큼이고요.',
    sucTired: '많이 지쳤네. 그만큼 오래 곁에 있어야겠어. 값도 그만큼.',
    medNotFood: '허기는 약이나 물로는 가시지 않는다.',
  },
  th: {
    ailHunger: 'หิวโหย',
    ailFatigue: 'ความล้าสะสม',
    ailHungerDesc: 'พลังชีวิต {p}% ถูกล็อก · กินอาหารแล้วจะฟื้นตัว (ยา · น้ำไม่ได้ผล)',
    ailFatigueReal: 'พลังชีวิต {p}% ถูกล็อก · พักแล้วจะหาย (กองฟาง · ผ้าห่ม · นวด · ดูหนัง)',
    ailFatigueHell: 'พลังชีวิต {p}% ถูกล็อก · พักแล้วจะหาย (รังนกกำมะถัน · ผ้าคลุม · โรงแรมนรก · ซัคคิวบัส)',
    hellFat: [
      'ด้ามดาบติดฝ่ามือ สู้มานานแล้ว (ความล้าสะสม 10%)',
      'ลมหายใจหนักเหมือนเหล็กหลอม ไหล่ทรุดลง (ความล้าสะสม 20%)',
      'แขนไม่เหมือนของตัวเอง ล้าจนล้ากว่านี้ไม่ได้แล้ว (ความล้าสะสม 30%)',
    ],
    nestName: 'รังนกที่มีไข่',
    nestOn: [
      'ขดตัวลงในรัง ไข่สองฟองยังอุ่นอยู่ (แตะเพื่อลุก)',
      'กลิ่นขนนก กลิ่นกำมะถัน ซุกตัวระหว่างไข่แล้วหลับตา (แตะเพื่อลุก)',
      'รังส่งเสียงเอี๊ยด ไข่ฟองหนึ่งกลิ้งมาอุ่นหลัง (แตะเพื่อลุก)',
      'ที่นี่ไม่มีใครปลุก มีแต่ไข่ที่ขยับเป็นบางครั้ง (แตะเพื่อลุก)',
      'แสงแดงลอดผ่านร่องไม้ เพิ่งครั้งแรกในนรกที่เปลือกตาหนัก (แตะเพื่อลุก)',
    ],
    nestHwanghon: [
      'อย่าทำไข่แตกนะคะ ยังไม่มีใครฟักออกมาเลย',
      'รังนั้นไม่ใช่ของฉันค่ะ ของนก',
      'ไม่คิดค่านอนค่ะ แค่อย่ากรนก็พอ',
      'ไข่อุ่นใช่ไหมคะ ความอุ่นนั้นให้ยืมนะ',
      'ลุกแล้วปัดขนนกออกด้วยนะคะ',
    ],
    nestBird: [
      '(นกแก้วกำมะถันเอียงคอ แล้วเอาจะงอยปากดันไข่ฟองหนึ่งมาให้)',
      '(นกแก้วกำมะถันยืนข้างรัง กางปีกข้างหนึ่งครึ่งหนึ่ง)',
      '(นกแก้วกำมะถันครางต่ำ ๆ ไม่รู้ว่าโกรธหรือกล่อมนอน)',
    ],
    restNearly: 'ร่างกายแทบหายล้าแล้ว เหลืออีกนิดเดียวที่ต้องมีใครปลอบถึงจะหาย',
    lastHw: ['…ยังเหลืออีกนิดนะคะ อยู่นิ่ง ๆ', 'เรียบร้อยค่ะ หายหมดแล้ว คราวหน้าสู้ให้น้อยลงนะ'],
    lastHwang: ['อุ๊ย ยังไม่หายดีนี่คะ แป๊บนึงนะ', 'เรียบร้อยค่ะ คราวหน้าไปนอนที่บ้านนะคะ'],
    lastDone: 'หายล้าจนหมดแล้ว',
    hotelTired: 'ดูท่าคุณจะเหนื่อยมากนะครับ คงต้องนอนนานหน่อย ค่าบริการก็จะสูงขึ้นตามไปด้วยครับ',
    sucTired: 'เหนื่อยมากเลยนะ ต้องอยู่ข้าง ๆ นานหน่อย ราคาก็เพิ่มตามไปด้วย',
    medNotFood: 'ยาหรือน้ำไม่ช่วยให้หายหิว',
  },
  en: {
    ailHunger: 'Hunger',
    ailFatigue: 'Built-up fatigue',
    ailHungerDesc: '{p}% of your HP is locked · eating food restores it (medicine and water won’t)',
    ailFatigueReal: '{p}% of your HP is locked · rest lifts it (straw · blanket · massage · a film)',
    ailFatigueHell: '{p}% of your HP is locked · rest lifts it (the Sulphur Bird’s nest · a cloak · Hell Hotel · a succubus)',
    hellFat: [
      'The hilt sticks to your palm. You have been fighting a long time. (Built-up fatigue 10%)',
      'Your breath is heavy as molten iron. Your shoulders sag. (Built-up fatigue 20%)',
      'Your arms no longer feel like yours. Too tired to get any more tired. (Built-up fatigue 30%)',
    ],
    nestName: 'Egg nest',
    nestOn: [
      'You curl up in the nest. The two eggs are still warm. (Tap to get up.)',
      'Feathers and sulphur. You squeeze between the eggs and close your eyes. (Tap to get up.)',
      'The nest creaks. One egg rolls over and warms your back. (Tap to get up.)',
      'No one wakes you here. Only the eggs stir now and then. (Tap to get up.)',
      'Red light leaks between the planks. For the first time in hell, your eyelids are heavy. (Tap to get up.)',
    ],
    nestHwanghon: [
      'Don’t crack the eggs. Nothing has hatched yet.',
      'That nest isn’t mine. It’s the bird’s.',
      'I don’t charge for sleeping. Just don’t snore.',
      'Warm, aren’t they? That warmth is on loan.',
      'Shake the feathers off when you get up.',
    ],
    nestBird: [
      '(The sulphur parrot tilts its head, then nudges an egg toward you with its beak.)',
      '(The sulphur parrot stands by the nest and half-opens one wing.)',
      '(The sulphur parrot gurgles low. Angry or a lullaby, you can’t tell.)',
    ],
    restNearly: 'You are almost fully rested. The last little bit needs someone to soothe it away.',
    lastHw: ['…There’s a little left. Hold still.', 'There. All gone. Fight a little less next time.'],
    lastHwang: ['Oh, you’re not quite rested. One moment.', 'All done. Sleep at home next time.'],
    lastDone: 'The last trace of fatigue is gone.',
    hotelTired: 'You look exhausted. You’ll need a longer stay, so the cost will be higher too.',
    sucTired: 'You’re worn out. I’ll have to stay with you longer. That’ll cost you extra.',
    medNotFood: 'Medicine and water won’t take the hunger away.',
  },
};
