/**
 * 249차 문구 — 그레테의 앞치마 가게(수량을 골라 한꺼번에) · 황혼: 떨군 물건이 아직 쓰러진 자리에 있을 때
 */
import type { Lang } from './i18n.ts';

export interface T249 {
  /** 그레테와의 대화 — 가게 열기 */
  greteShop: string;
  /** 가게를 열며 그레테가 속삭이는 말 */
  greteShopGo: string[];
  /** 가게 창 맨 위 한 줄 (그레테의 속삭임 — 고를 때마다 바뀐다) */
  greteShopLine: string[];
  /** 은 탄환을 샀을 때 ({n} 발 수) */
  greteSoldShells: string[];
  /** 여러 가지를 한꺼번에 샀을 때 */
  greteSoldMix: string[];
  /** 황혼: 떨군 물건이 아직 쓰러진 자리에 있다 ({item} 물건 · {m} 남은 분) */
  hlostFloor: string[];
  /** 황혼: 떨군 노전이 아직 쓰러진 자리에 있다 ({n} 액수 · {m} 남은 분) */
  hlostFloorNotes: string[];
}

const ko: T249 = {
  greteShop: '앞치마 주머니를 들여다본다',
  greteShopGo: [
    '(앞치마 자락을 살짝 들추며) 빨리 골라요. 대왕님 하품은 사 초예요.',
    '(속삭임) 몇 개든 괜찮아요. 세는 건 제가 해요. 대왕님은 셋 넘으면 못 세세요.',
    '(속삭임) 안쪽 주머니부터 봐요. 바깥쪽엔 대왕님 발톱 부스러기밖에 없어요.',
    '(주위를 살피고) 지금이에요. 대왕님이 수염을 꼬기 시작했어요. 그거 한참 걸려요.',
  ],
  greteShopLine: [
    '은 탄환은 앞치마 안쪽, 계란은 바깥쪽. 헷갈리면 계란을 쏘게 돼요.',
    '탄환 은은 제 귀걸이를 녹인 거예요. 귀걸이는 원래 두 쌍이었어요.',
    '계란은 아침마다 삶아요. 대왕님 아침상에서 하나씩 빼 두는 거예요. 아직 안 들켰어요.',
    '많이 사 가도 돼요. 주머니가 가벼우면 도망칠 때 덜 무거워요. 언젠가요.',
    '값은 깎아 줄 수 없어요. 노전은 제가 아니라 대왕님 금고 밑바닥에 숨겨요.',
  ],
  greteSoldShells: [
    '{n}발이에요. 한 발쯤은 아껴 둬요. 제가 여기서 나가는 날, 축포로요.',
    '{n}발. 은은 거짓말을 못 해요. 맞으면 맞은 거예요.',
    '{n}발, 앞치마 안쪽이 그만큼 가벼워졌어요. 귀걸이 한 짝 값이에요.',
  ],
  greteSoldMix: [
    '다 챙겼어요? 주머니가 가벼워지니까 저도 조금 가벼워요.',
    '쉿, 봉지는 겉옷 안에 넣어요. 바스락 소리는 대왕님 귀에 천둥이에요.',
    '고마워요. 오늘 밤엔 굴뚝이 아니라 부엌에서 잘 수 있을지도 몰라요.',
  ],
  hlostFloor: [
    '{item}, 아직 쓰러진 자리에 있어요. {m}분 안에 아무도 안 주우면 그때 제가 거둬 둘게요.',
    '그건 아직 바닥에 있어요. {item}. 지금 가면 공짜예요. {m}분 지나면 제 우리로 오고요.',
    '{item} 말이에요? 아직 제 손에 안 들어왔어요. 쓰러진 자리를 먼저 보세요. {m}분은 기다려 줄게요.',
  ],
  hlostFloorNotes: [
    '떨어트린 노전 {n}닢도 아직 그 자리에 있어요. 노전은 제가 안 거둬요. 먼저 줍는 사람 거예요.',
    '노전 {n}닢이 바닥에서 반짝이고 있을 거예요. 서둘러요. 지옥에선 반짝이는 게 오래 안 가요.',
  ],
};

const en: T249 = {
  greteShop: 'Peek into her apron pocket',
  greteShopGo: [
    '(lifting the hem of her apron) Quickly. His Majesty’s yawn lasts four seconds.',
    '(whisper) Take as many as you like. I’ll do the counting. He can’t count past three.',
    '(whisper) Inner pocket first. The outer one is only his toenail clippings.',
    '(glancing around) Now. He’s started twirling his beard. That takes a while.',
  ],
  greteShopLine: [
    'Silver rounds in the inner pocket, eggs in the outer. Mix them up and you’ll be shooting eggs.',
    'The silver came from my earrings. I had two pairs, once.',
    'I boil the eggs every morning. I sneak one off His Majesty’s breakfast tray each time. He hasn’t caught me yet.',
    'Buy as much as you like. A lighter pocket is easier to run with. Someday.',
    'I can’t lower the price. I don’t keep the obols. I hide them at the bottom of the King’s vault.',
  ],
  greteSoldShells: [
    '{n} rounds. Save one. For the day I walk out of here — a salute.',
    '{n} rounds. Silver can’t lie. If it hits, it hits.',
    '{n} rounds. My inner pocket is that much lighter. About one earring’s worth.',
  ],
  greteSoldMix: [
    'Got everything? My pockets are lighter, so I feel a little lighter too.',
    'Shh — tuck the bag inside your coat. A rustle is thunder to his ears.',
    'Thank you. Maybe tonight I’ll sleep in the kitchen instead of the chimney.',
  ],
  hlostFloor: [
    '{item} is still where you fell. If nobody picks it up within {m} min, I’ll take it in then.',
    'That one’s still on the ground — {item}. Free if you go now. In {m} min it comes to my cage.',
    '{item}? Not in my hands yet. Check where you fell first. I’ll wait {m} min.',
  ],
  hlostFloorNotes: [
    'Your {n} obols are still lying there too. I don’t collect obols — they belong to whoever picks them up first.',
    '{n} obols will be glinting on the ground. Hurry. Nothing glints for long in hell.',
  ],
};

const th: T249 = {
  greteShop: 'แอบดูกระเป๋าผ้ากันเปื้อน',
  greteShopGo: [
    '(เลิกชายผ้ากันเปื้อนขึ้นนิดหนึ่ง) เลือกเร็ว ๆ นะ ท่านราชาหาวแค่สี่วินาที',
    '(กระซิบ) เอากี่อันก็ได้ ฉันนับให้เอง ท่านราชานับเกินสามไม่เป็น',
    '(กระซิบ) ดูกระเป๋าด้านในก่อน ด้านนอกมีแต่เศษเล็บของท่านราชา',
    '(เหลียวมองรอบ ๆ) ตอนนี้แหละค่ะ ท่านราชาเริ่มม้วนหนวดแล้ว กว่าจะเสร็จก็อีกนาน',
  ],
  greteShopLine: [
    'กระสุนเงินอยู่ด้านใน ไข่อยู่ด้านนอก สลับกันเมื่อไหร่จะได้ยิงไข่แทน',
    'ฉันหลอมต่างหูมาทำกระสุนเงินค่ะ เมื่อก่อนฉันมีต่างหูสองคู่',
    'ไข่ฉันต้มทุกเช้า แอบหยิบจากถาดอาหารเช้าของท่านราชาวันละฟอง ยังไม่โดนจับได้',
    'ซื้อไปเยอะ ๆ ก็ได้ กระเป๋าเบาวิ่งหนีง่าย สักวันหนึ่งน่ะ',
    'ฉันลดราคาให้ไม่ได้ค่ะ โอบอลไม่ได้เข้ากระเป๋าฉันหรอก ฉันซ่อนไว้ที่ก้นตู้เซฟของท่านราชาค่ะ',
  ],
  greteSoldShells: [
    '{n} นัด เก็บไว้สักนัดนะ ไว้ยิงฉลองวันที่ฉันได้ออกไปจากที่นี่',
    '{n} นัด เงินโกหกไม่เป็น โดนก็คือโดน',
    '{n} นัดค่ะ กระเป๋าด้านในผ้ากันเปื้อนเบาลงไปเท่านั้นพอดี มูลค่าเท่าต่างหูข้างหนึ่ง',
  ],
  greteSoldMix: [
    'ได้ครบแล้วใช่ไหม กระเป๋าเบาลง ฉันก็รู้สึกเบาขึ้นนิดหนึ่ง',
    'ชู่ว์ ซุกถุงไว้ในเสื้อนะ เสียงกรอบแกรบเข้าหูท่านราชาดังเหมือนฟ้าผ่า',
    'ขอบคุณนะ คืนนี้ฉันอาจได้นอนในครัวแทนในปล่องไฟ',
  ],
  hlostFloor: [
    '{item} ยังอยู่ตรงที่คุณล้ม ถ้าภายใน {m} นาทีไม่มีใครเก็บ ฉันจะเก็บมาไว้ให้',
    'ของชิ้นนั้นยังอยู่บนพื้น — {item} ไปตอนนี้ไม่เสียเงิน อีก {m} นาทีมันจะมาอยู่ในกรงของฉัน',
    '{item} เหรอ ยังไม่ถึงมือฉันเลย ไปดูตรงที่ล้มก่อนนะ ฉันรอได้ {m} นาที',
  ],
  hlostFloorNotes: [
    'โอบอล {n} ที่ทำหล่นก็ยังอยู่ตรงนั้น ฉันไม่เก็บโอบอลนะ ใครเก็บก่อนก็ของคนนั้น',
    'โอบอล {n} คงกำลังวาววับอยู่บนพื้น รีบไปเถอะ ในนรกของวาว ๆ อยู่ได้ไม่นาน',
  ],
};

export const X249: Record<Lang, T249> = { ko, th, en };
