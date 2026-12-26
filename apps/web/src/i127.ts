// 127차 글자: 앵무새 먹이 주기 (가방에서 골라 준다 · 현실은 도시마다 파는 먹이 셋만 · 지옥은 지옥 음식이면 무엇이든 · 천국에는 앵무새가 없다)
import type { Lang } from './i18n.ts';

/** 현실에서 앵무새가 받아먹는 것: 우주새 카운터에서 도시마다 하나씩 판다 (방콕 해바라기씨 과자 · 서울 고구마 · 홍콩 완두콩 봉지) */
export const PARROT_FEEDS = ['pfeed_seeds', 'pfeed_potato', 'pfeed_peas', 'apple', 'pfeed_nuts', 'pfeed_dates', 'pfeed_chifles'] as const; // 230차 두바이 대추야자 // 174차: 파리 우주새의 사과 · 187차 뉴욕 꿀땅콩
export type ParrotFeed = (typeof PARROT_FEEDS)[number];
/** 그 도시의 우주새가 파는 먹이 */
export const FEED_OF_CITY: Record<'bkk' | 'seoul' | 'hk' | 'paris' | 'nyc' | 'dubai' | 'baba', ParrotFeed> = { bkk: 'pfeed_seeds', seoul: 'pfeed_potato', hk: 'pfeed_peas', paris: 'apple', nyc: 'pfeed_nuts', dubai: 'pfeed_dates', baba: 'pfeed_chifles' }; // 187차 뉴욕 노점 땅콩

interface Tx127 {
  /** 앵무새 앞 선택지 */
  feedBtn: string;
  /** 가방 아래: 먹이를 고르는 중 */
  feedPick: string;
  /** 먹이 고르는 중 다른 것을 눌렀을 때 — 현실 · 지옥 */
  feedNotReal: string;
  feedNotHere: string;
  /** 줄 것이 하나도 없을 때 — 현실({item} = 이 도시 우주새가 파는 먹이) · 지옥/천국 */
  /** 현실에서 줄 것이 없을 때 (다음 줄에 파는 먹이) */
  feedLook: string;
  feedNoneElse: string;
  /** 현실에서 줄 것이 없을 때 이어지는 한 줄 ({item} = 이 도시 우주새가 파는 먹이) */
  feedSold: string;
  /** 앵무새가 먹는 모습 (먹이마다) — 지옥은 {item} */
  eatPotato: string[];
  eatPeas: string[];
  eatAny: string[];
}

export const X127: Record<Lang, Tx127> = {
  ko: {
    feedBtn: '먹이 주기',
    feedPick: '앵무새에게 줄 것을 누르세요 · 반짝이는 것만 받아먹는다',
    feedNotReal: '앵무새가 고개를 돌린다. 이승에서는 해바라기씨 과자 · 고구마 · 완두콩 봉지만 받아먹는다.',
    feedNotHere: '앵무새가 고개를 돌린다. 먹는 것이 아니다.',
    feedLook: '(앵무새가 당신 가방 쪽을 힐끗 보더니 고개를 돌린다.)',
    feedNoneElse: '(앵무새가 당신 가방 쪽을 힐끗 보더니 고개를 돌린다. 먹을 것이 없다.)',
    feedSold: '(카운터 진열대에 앵무새 먹이가 있다 — {item}.)',
    eatPotato: [
      '(앵무새가 고구마를 한 발로 움켜쥐고 껍질부터 벗겨 먹는다. 노란 속살에서 김이 오른다.)',
      '(앵무새가 고구마 끝을 조금 쪼아 보더니, 눈을 가늘게 뜨고 통째로 끌어안는다.)',
      '(앵무새가 반쯤 먹은 고구마를 횃대 옆에 숨겨 둔다. 나중에 먹을 모양이다.)',
    ],
    eatPeas: [
      '(앵무새가 봉지를 부리로 찢고 완두콩을 한 알씩 골라 먹는다. 마른 콩이 데스크 위를 구른다.)',
      '(앵무새가 콩을 하나 깨물고 고개를 갸웃한다. 그러고는 남은 것을 다 먹는다.)',
      '(앵무새가 초록 콩 한 알을 당신 쪽으로 굴려 보낸다. 나눠 먹자는 뜻인 듯하다.)',
    ],
    eatAny: [
      '(앵무새가 {item}을(를) 받아 들고 오래 냄새를 맡는다. 그러고는 조금씩 먹는다.)',
      '(앵무새가 {item}을(를) 부리로 쪼아 삼킨다. 볏이 천천히 선다.)',
      '(앵무새가 {item}을(를) 반만 먹고 나머지는 데스크 구석으로 밀어 둔다.)',
    ],
  },
  th: {
    feedBtn: 'ให้อาหาร',
    feedPick: 'แตะของที่จะให้นกแก้ว · มันกินเฉพาะของที่เป็นประกาย',
    feedNotReal: 'นกแก้วเบือนหน้าหนี ในโลกมนุษย์มันกินแค่ขนมเมล็ดทานตะวัน มันเทศ และถั่วลันเตาถุง',
    feedNotHere: 'นกแก้วเบือนหน้าหนี นี่ไม่ใช่ของกิน',
    feedLook: '(นกแก้วชำเลืองมองกระเป๋าของคุณแล้วเบือนหน้าหนี)',
    feedNoneElse: '(นกแก้วชำเลืองมองกระเป๋าของคุณแล้วเบือนหน้าหนี ไม่มีอะไรให้กินเลย)',
    feedSold: '(บนชั้นที่เคาน์เตอร์มีอาหารนกแก้วขายอยู่ — {item})',
    eatPotato: [
      '(นกแก้วใช้เท้าข้างหนึ่งกำมันเทศไว้ แล้วลอกเปลือกกินก่อน เนื้อสีเหลืองมีไอร้อนลอยขึ้น)',
      '(นกแก้วจิกปลายมันเทศดูนิดหนึ่ง แล้วหรี่ตากอดมันไว้ทั้งหัว)',
      '(นกแก้วเอามันเทศที่กินไปครึ่งหนึ่งไปซ่อนไว้ข้างคอน ดูเหมือนจะเก็บไว้กินทีหลัง)',
    ],
    eatPeas: [
      '(นกแก้วใช้จะงอยปากฉีกถุง แล้วเลือกกินถั่วลันเตาทีละเม็ด ถั่วแห้งกลิ้งไปบนเคาน์เตอร์)',
      '(นกแก้วกัดถั่วเม็ดหนึ่งแล้วเอียงคอ จากนั้นก็กินที่เหลือจนหมด)',
      '(นกแก้วกลิ้งถั่วลันเตาสีเขียวเม็ดหนึ่งมาทางคุณ เหมือนจะชวนกินด้วยกัน)',
    ],
    eatAny: [
      '(นกแก้วรับ{item}ไปแล้วดมกลิ่นอยู่นาน จากนั้นก็ค่อย ๆ กิน)',
      '(นกแก้วจิก{item}แล้วกลืนลงไป หงอนค่อย ๆ ตั้งขึ้น)',
      '(นกแก้วกิน{item}ไปครึ่งหนึ่ง แล้วดันที่เหลือไปไว้มุมเคาน์เตอร์)',
    ],
  },
  en: {
    feedBtn: 'Feed it',
    feedPick: 'Tap what to give the parrot · it only takes the glowing ones',
    feedNotReal: 'The parrot turns its head away. In the living world it only eats sunflower seed snacks, sweet potatoes and bags of peas.',
    feedNotHere: 'The parrot turns its head away. That is not food.',
    feedLook: '(The parrot glances at your bag, then looks away.)',
    feedNoneElse: '(The parrot glances at your bag, then looks away. There is nothing to eat.)',
    feedSold: '(Parrot food sits on the counter shelf — {item}.)',
    eatPotato: [
      '(The parrot clutches the sweet potato in one foot and peels the skin first. Steam rises from the yellow flesh.)',
      '(The parrot pecks the tip of the sweet potato, narrows its eyes, and hugs the whole thing.)',
      '(The parrot hides the half-eaten sweet potato beside its perch. For later, it seems.)',
    ],
    eatPeas: [
      '(The parrot tears the bag open and picks out the peas one by one. Dry peas roll across the desk.)',
      '(The parrot bites a pea and tilts its head. Then it eats all the rest.)',
      '(The parrot rolls one green pea toward you. It seems to want to share.)',
    ],
    eatAny: [
      '(The parrot takes the {item} and sniffs it for a long time. Then it eats, a little at a time.)',
      '(The parrot pecks the {item} and swallows. Its crest slowly rises.)',
      '(The parrot eats half the {item} and pushes the rest into a corner of the desk.)',
    ],
  },
};
