// 218차: 총기 경제 — 유황 낙인 탄 · 1층 파를로(T1) · 15층 이마도(T2) · 던지는 것(화염병 · 파편 수류탄 · 섬광탄)
import type { Lang } from './i18n.ts';

export interface T218 {
  /** 낙인 탄이 떨어졌다 · 이승의 탄밖에 없다 */
  noRounds: string; realMisfire: string;
  /** 탄 칸의 설명 (누르면 장비 칸) */
  roundsLeft: string;
  /** 장비 활용 목록의 줄 · 지옥이 아니다 · 쉼터 안이다 */
  throwLabel: string; throwHere: string; throwSafe: string;
  /** 던질 때 내 머리 위 (가끔) · 섬광에 눈먼 악마 위 */
  throwSay: string[]; blind: string;
  /** 파를로 대화의 새 선택지 · 가게 윗줄 · 가게를 열 때 한마디 */
  parloOptShop: string; parloShopLine: string; parloShopGreet: string[];
  /** 총 · 탄 · 던지는 것을 지옥 상인에게 팔 때 (한 번) */
  resaleNote: string;
  /** 바뀐 것을 처음 한 번 */
  welcome218: string[];
}

export const X218: Record<Lang, T218> = {
  ko: {
    noRounds: '낙인 탄이 없다. 총은 이제 무거운 쇳덩이일 뿐이다.',
    realMisfire: '이승의 탄은 여기서 불발이다 — 유황 낙인이 찍힌 탄이 있어야 한다.',
    roundsLeft: '{item} {n}발 · 단계 높은 탄부터 저절로 들어간다',
    throwLabel: '{item} 던지기 · {n}', throwHere: '던지는 것은 지옥의 들판에서만 쓴다.', throwSafe: '쉼터 안에서는 던질 수 없다. 경비병이 먼저 손목을 잡는다.',
    throwSay: ['받아라.', '엎드려!', '핀은 내가 가질게.', '셋, 둘—', '이건 선물이야.', '불 조심해.'],
    blind: '눈멀음',
    parloOptShop: '물건을 본다 (총 · 탄 · 화염병)',
    parloShopLine: '보따리 밑바닥, 기름 먹은 천 아래에서 쇠 냄새가 올라온다. 탄마다 붉은 유황 낙인이 눌려 있다.',
    parloShopGreet: [
      '세관은 위에 있고, 나는 아래 있지. 뭘 찾아?',
      '총은 싸. 탄이 비싸지. 지옥에선 늘 그래.',
      '낙인 없는 탄은 여기서 불발이야. 이승에서 들고 온 건 기념품이나 해.',
      '리볼버는 녹이 슬어도 돌아가. 사람 마음보다는 정직하지.',
      '화염병은 바람을 등지고 던져. 앞에 있는 건 다 타니까 — 너 빼고.',
      '산탄은 바짝 붙어서 쏴. 멀면 반은 허공에 뿌리는 돈이야.',
      '값은 안 깎아. 대신 어디서 샀는지는 잊어 줄게.',
    ],
    resaleNote: '총 · 탄 · 던지는 것은 지옥 상인이 산 값의 15%만 쳐준다.',
    welcome218: [
      '지옥에서는 이제 유황 낙인이 찍힌 탄만 발사된다. 이승의 탄은 불발이다.',
      '1층 파를로가 리볼버 · 사냥용 산탄총 · 화염병을, 15층 이마도가 9mm 반자동 · 펌프 산탄총 · 파편 수류탄을 판다.',
      '탄은 비싸다. 한 마리를 총으로만 잡으면 그 마리가 떨어트리는 것의 두 배쯤 든다 — 층주 · 막힌 길을 뚫을 때 쓴다.',
    ],
  },
  th: {
    noRounds: 'กระสุนตีตราหมดแล้ว ตอนนี้ปืนเป็นแค่ก้อนเหล็กหนัก ๆ',
    realMisfire: 'กระสุนจากโลกมนุษย์ยิงไม่ออกที่นี่ — ต้องเป็นกระสุนที่ตีตรากำมะถัน',
    roundsLeft: '{item} {n} นัด · บรรจุกระสุนระดับสูงก่อนโดยอัตโนมัติ',
    throwLabel: 'ขว้าง{item} · {n}', throwHere: 'ของขว้างใช้ได้แค่ในทุ่งของนรก', throwSafe: 'ขว้างในที่พักไม่ได้ ยามจับข้อมือไว้ก่อน',
    throwSay: ['รับไป', 'หมอบ!', 'สลักนี่ขอเก็บไว้', 'สาม สอง—', 'ของขวัญนะ', 'ระวังไฟด้วย'],
    blind: 'ตาบอด',
    parloOptShop: 'ดูของ (ปืน · กระสุน · ระเบิดขวด)',
    parloShopLine: 'กลิ่นเหล็กลอยมาจากใต้ผ้าชุบน้ำมันที่ก้นห่อ กระสุนทุกนัดมีตรากำมะถันสีแดงประทับอยู่',
    parloShopGreet: [
      'ศุลกากรอยู่ข้างบน ข้าอยู่ข้างล่าง หาอะไรอยู่?',
      'ปืนน่ะถูก กระสุนแพง นรกเป็นแบบนี้เสมอ',
      'กระสุนไม่ตีตรายิงไม่ออกที่นี่ ของที่ขนมาจากโลกมนุษย์เก็บไว้เป็นที่ระลึกเถอะ',
      'ลูกโม่สนิมขึ้นก็ยังหมุน ซื่อตรงกว่าใจคน',
      'ระเบิดขวดให้ขว้างตอนหันหลังให้ลม ข้างหน้าไหม้หมด — ยกเว้นเจ้า',
      'ยิงลูกปรายต้องเข้าไปใกล้ ๆ ถ้ายิงไกลก็เหมือนโปรยเงินทิ้งไปครึ่งหนึ่ง',
      'ไม่ลดราคา แต่จะลืมให้ว่าซื้อจากที่ไหน',
    ],
    resaleNote: 'ปืน · กระสุน · ของขว้าง พ่อค้านรกรับซื้อแค่ 15% ของราคาซื้อ',
    welcome218: [
      'ในนรกตอนนี้ยิงได้แค่กระสุนที่ตีตรากำมะถัน กระสุนจากโลกมนุษย์ยิงไม่ออก',
      'ปาร์โลชั้น 1 ขายลูกโม่ · ปืนลูกซองล่าสัตว์ · ระเบิดขวด ส่วนอิมาโดะชั้น 15 ขายปืนพกกึ่งอัตโนมัติ 9 มม. · ลูกซองปั๊ม · ระเบิดมือสะเก็ด',
      'กระสุนแพง ถ้าล่าตัวหนึ่งด้วยปืนอย่างเดียวจะเสียราวสองเท่าของที่มันดรอป — เก็บไว้สู้กับเจ้าชั้นหรือฝ่าเส้นทางที่ถูกปิดกั้น',
    ],
  },
  en: {
    noRounds: 'No branded rounds. The gun is just a heavy lump of iron now.',
    realMisfire: 'Rounds from the living world misfire here — you need rounds with the sulfur brand.',
    roundsLeft: '{item} ×{n} · the highest-tier rounds load first',
    throwLabel: 'Throw {item} · {n}', throwHere: 'Throwables only work out on the fields of hell.', throwSafe: 'Not inside a shelter. The guards grab your wrist first.',
    throwSay: ['Catch.', 'Get down!', 'I\'ll keep the pin.', 'Three, two—', 'A little gift.', 'Mind the fire.'],
    blind: 'blinded',
    parloOptShop: 'See the goods (guns · rounds · molotovs)',
    parloShopLine: 'From the bottom of the bundle, under oiled cloth, comes the smell of iron. Every round is pressed with a red sulfur brand.',
    parloShopGreet: [
      'Customs is upstairs. I\'m downstairs. What are you after?',
      'Guns are cheap. Rounds are dear. Hell\'s always been like that.',
      'Unbranded rounds misfire here. Whatever you hauled down from the living world, keep it as a souvenir.',
      'A revolver still turns with rust on it. More honest than a heart.',
      'Throw the molotov with the wind at your back. Everything in front burns — except you.',
      'Fire buckshot up close. From a distance, you’re throwing half your money into the air.',
      'No haggling. But I\'ll forget where you bought it.',
    ],
    resaleNote: 'Hell merchants pay only 15% of the original purchase price for guns, rounds and throwables.',
    welcome218: [
      'In hell, only rounds with the sulfur brand will fire now. Living-world rounds misfire.',
      'Parlo on floor 1 sells a revolver, a hunting shotgun and molotovs; Imado on floor 15 sells a 9mm semi-auto, a pump shotgun and frag grenades.',
      'Rounds are expensive. Killing a demon with bullets alone costs about twice what it drops — save them for floor lords and blocked roads.',
    ],
  },
};
