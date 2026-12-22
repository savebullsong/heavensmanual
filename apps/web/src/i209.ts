// 209차: 15층 그을린 일기장 — 유황새가 없는 층이라 떠도는 황혼 곁으로 데려간다 (지금 좌판을 폈으면 그 곁, 아니면 다음에 펼 자리)
import type { Lang } from './i18n.ts';

export interface T209 {
  /** 넘어가는 동안 가림막 글 */
  diaryFx: string;
  /** 황혼이 지금 좌판을 펴고 있다 */
  duskHere: string[];
  /** 아직 — {m}분 뒤 이 자리에 편다 */
  duskSoon: string[];
  /** 뉴욕 푸드트럭이 지나가는 사람을 부르는 말 (0 핫도그 · 1 버거 · 2 커피) — 예전엔 방콕 노점의 '망고 찹쌀밥!'을 외쳤다 */
  truckCalls: [string[], string[], string[]];
  /** 도시마다 마사지 · 바 호객원 (방콕은 i18n16 그대로 · 파리 · 뉴욕엔 호객원이 없다) */
  promo: Partial<Record<'seoul' | 'hk', Promo>>;
}
export interface Promo { massageCalls: string[]; massageLines: string[]; massageLook: string; barCalls: string[]; barLines: string[]; barLook: string }

export const X209: Record<Lang, T209> = {
  ko: {
    diaryFx: '일기장 속 붉은 등불을 따라간다',
    duskHere: [
      '눈을 뜨니 붉은 등불 아래다. 황혼이 좌판을 펴 놓고 있다.',
      '일기장 마지막 장의 그림이 눈앞에 있다 — 황혼의 좌판.',
      '모래바람 너머로 붉은 블라우스가 보인다. 황혼이 여기 있다.',
    ],
    duskSoon: [
      '아무도 없다. 일기장엔 이 자리에 동그라미가 쳐져 있다 — {m}분 뒤면 황혼이 여기 좌판을 편다.',
      '빈 땅에 등불 자국만 남아 있다. {m}분쯤 기다리면 황혼이 온다.',
      '일기장이 가리킨 자리다. 황혼은 아직 — {m}분 뒤.',
    ],
    truckCalls: [
      ['핫도그! 갓 구운 핫도그!', '양파는 공짜예요!', '프레첼 있어요, 따끈해요!', '핫도그 두 개에 음료 하나!', '줄 금방 줄어요, 서세요!'],
      ['버거! 패티 두 장!', '감자튀김 막 나왔어요!', '치즈 듬뿍 올려 드려요!', '밤새 열어요, 배고프면 와요!', '철판 뜨거워요, 금방 돼요!'],
      ['커피! 아이스도 돼요!', '베이글 오늘 아침 거예요!', '라지 한 잔이면 오후가 버텨져요!', '크림치즈 듬뿍!', '걸으면서 마시기 딱 좋아요!'],
    ],
    promo: {
      seoul: {
        massageCalls: ['마사지 받고 가세요~ 바로 돼요!', '발마사지 있어요, 올라오세요~', '어깨 뭉쳤죠? 딱 보여요.', '야근하셨죠? 한 시간이면 풀려요.', '오늘 첫 방문 할인해 드려요~'],
        massageLines: ['2층이에요. 엘리베이터 타고 올라가세요.', '지금 자리 있어요. 기다리실 필요 없어요.', '쿠폰 드릴게요. 열 번 오시면 한 번은 그냥!'],
        massageLook: '가게 유니폼에 쿠폰 전단 한 묶음. 건물 입구 계단에서 고개를 내밀고 지나가는 사람을 살핀다.',
        barCalls: ['오늘 이벤트 있어요! 한잔하고 가세요~', '안주 서비스 나가요!', '자리 있어요, 들어오세요~', '2차는 여기죠! 노래도 돼요~', '한 잔만, 딱 한 잔만~'],
        barLines: ['처음 오셨죠? 기본 안주는 서비스예요.', '단체석 비어 있어요. 일행 다 들어오세요!', '오늘 금요일이잖아요. 그냥 가시면 섭섭하죠.'],
        barLook: '가게 이름이 박힌 옷에 전단지 뭉치. 지나가는 사람마다 한 장씩 내민다.',
      },
      hk: {
        massageCalls: ['발마사지요! 위층이에요, 바로 돼요!', '종일 걸었죠? 발 좀 쉬었다 가요.', '지압 있어요~ 올라와요!', '어깨, 목, 발 — 다 돼요!', '오늘 할인해요, 올라와요!'],
        massageLines: ['좁은 계단으로 3층까지요. 엘리베이터는 고장이에요.', '따뜻한 보이차 한 잔 드려요.', '발바닥 보면 다 알아요. 위가 안 좋죠?'],
        massageLook: '가게 유니폼에 발바닥 경혈 그림 전단. 좁은 계단 입구에 비켜 서 있다.',
        barCalls: ['해피아워! 두 잔에 한 잔 값!', '오늘 밤 라이브 있어요~', '루프톱 자리 있어요, 올라가요!', '축구 중계해요! 들어와요~', '한 잔만, 딱 한 잔만~'],
        barLines: ['해피아워는 아홉 시까지예요. 서두르세요!', '창가 자리에서 트램 지나가는 게 보여요.', '첫 잔은 하우스 칵테일로 드릴게요.'],
        barLook: '형광 팔찌를 한 줄 찬 호객원. 칵테일 메뉴판을 부채처럼 흔든다.',
      },
    },
  },
  th: {
    diaryFx: 'ตามแสงตะเกียงแดงในสมุดบันทึกไป',
    duskHere: [
      'ลืมตาขึ้นมาก็อยู่ใต้ตะเกียงแดงแล้ว ฮวังฮนกำลังกางแผงขายของ',
      'ภาพในหน้าสุดท้ายของสมุดบันทึกอยู่ตรงหน้า — แผงของฮวังฮน',
      'ผ่านพายุทรายไป เห็นเสื้อสีแดงเลือด ฮวังฮนอยู่ที่นี่',
    ],
    duskSoon: [
      'ไม่มีใครเลย ในสมุดบันทึกวงกลมที่นี่ไว้ — อีก {m} นาทีฮวังฮนจะมากางแผงตรงนี้',
      'บนพื้นว่างเหลือแค่รอยตะเกียง รออีกราว {m} นาทีฮวังฮนจะมา',
      'ที่นี่คือจุดที่สมุดบันทึกชี้ ฮวังฮนยังไม่มา — อีก {m} นาที',
    ],
    truckCalls: [
      ['ฮอทด็อก! ฮอทด็อกย่างใหม่ ๆ!', 'หัวหอมฟรีนะ!', 'มีเพรตเซลร้อน ๆ!', 'ฮอทด็อกสองชิ้นแถมน้ำหนึ่ง!', 'คิวเดินเร็ว ต่อแถวเลย!'],
      ['เบอร์เกอร์! เนื้อสองชั้น!', 'เฟรนช์ฟรายส์เพิ่งออกจากหม้อ!', 'ใส่ชีสให้เต็ม ๆ!', 'เปิดทั้งคืน หิวเมื่อไหร่ก็มา!', 'กระทะร้อนแล้ว เดี๋ยวเดียวได้!'],
      ['กาแฟ! มีเย็นด้วย!', 'เบเกิลเพิ่งรับมาเมื่อเช้า!', 'กาแฟแก้วใหญ่แก้วเดียว อยู่ได้ทั้งบ่าย!', 'ครีมชีสเต็ม ๆ!', 'ถือเดินดื่มได้สบาย!'],
    ],
    promo: {
      seoul: {
        massageCalls: ['นวดก่อนไปไหมคะ ได้เลยทันที!', 'มีนวดเท้า ขึ้นมาเลย~', 'ไหล่ตึงใช่ไหม ดูก็รู้', 'ทำงานดึกมาใช่ไหม ชั่วโมงเดียวหาย', 'มาครั้งแรกวันนี้ลดให้นะ~'],
        massageLines: ['อยู่ชั้นสอง ขึ้นลิฟต์ไปเลย', 'ตอนนี้มีที่ว่าง ไม่ต้องรอ', 'ให้คูปองนะ มาสิบครั้งฟรีหนึ่ง!'],
        massageLook: 'ชุดยูนิฟอร์มของร้านกับใบปลิวคูปองปึกหนึ่ง ชะโงกหน้าจากบันไดหน้าตึกมองคนเดินผ่าน',
        barCalls: ['วันนี้มีอีเวนต์! แวะดื่มก่อน~', 'กับแกล้มฟรี!', 'มีที่ว่าง เข้ามาเลย~', 'ร้านที่สองต้องที่นี่! ร้องเพลงได้ด้วย~', 'แก้วเดียว แค่แก้วเดียว~'],
        barLines: ['มาครั้งแรกใช่ไหม กับแกล้มพื้นฐานฟรี', 'โต๊ะกลุ่มว่างอยู่ เข้ามาทั้งก๊วนเลย!', 'วันนี้วันศุกร์นะ กลับเลยก็น่าเสียดาย'],
        barLook: 'เสื้อสกรีนชื่อร้านกับใบปลิวปึกหนึ่ง ยื่นให้ทุกคนที่เดินผ่านคนละใบ',
      },
      hk: {
        massageCalls: ['นวดเท้า! อยู่ชั้นบน ได้ทันที!', 'เดินมาทั้งวันใช่ไหม พักเท้าหน่อย', 'มีกดจุด~ ขึ้นมาเลย!', 'ไหล่ คอ เท้า — ได้หมด!', 'วันนี้ลดราคา ขึ้นมาเลย!'],
        massageLines: ['ขึ้นบันไดแคบ ๆ ไปชั้นสาม ลิฟต์เสีย', 'รับชาผู่เอ๋อร้อน ๆ สักแก้ว', 'ดูฝ่าเท้าก็รู้ กระเพาะไม่ดีใช่ไหม'],
        massageLook: 'ชุดยูนิฟอร์มของร้านกับใบปลิวรูปจุดฝ่าเท้า ยืนหลบอยู่ปากบันไดแคบ ๆ',
        barCalls: ['แฮปปี้อาวร์! สองแก้วจ่ายแก้วเดียว!', 'คืนนี้มีดนตรีสด~', 'มีที่บนรูฟท็อป ขึ้นมาเลย!', 'มีถ่ายทอดฟุตบอล! เข้ามา~', 'แก้วเดียว แค่แก้วเดียว~'],
        barLines: ['แฮปปี้อาวร์ถึงสามทุ่ม รีบหน่อย!', 'โต๊ะริมหน้าต่างเห็นรถรางผ่าน', 'แก้วแรกเป็นค็อกเทลของร้านนะ'],
        barLook: 'คนเรียกลูกค้าใส่กำไลเรืองแสงเป็นแถว โบกเมนูค็อกเทลเหมือนพัด',
      },
    },
  },
  en: {
    diaryFx: 'Following the red lantern in the diary',
    duskHere: [
      'You open your eyes under a red lantern. Hwanghon has her stall laid out.',
      "The sketch on the diary's last page is right in front of you — Hwanghon's stall.",
      'Through the sand haze, a blood-red blouse. Hwanghon is here.',
    ],
    duskSoon: [
      'Nobody. The diary has this spot circled — in {m} min Hwanghon sets up her stall here.',
      'Only lantern marks on the bare ground. Wait about {m} min and Hwanghon will come.',
      'This is the spot the diary points to. Hwanghon is not here yet — {m} min.',
    ],
    truckCalls: [
      ['Hot dogs! Fresh off the grill!', 'Onions are free!', 'Hot pretzels here!', 'Two dogs and a drink!', 'Line moves fast, step up!'],
      ['Burgers! Double patty!', 'Fries just out of the fryer!', 'Extra cheese on request!', 'Open all night — come hungry!', 'Grill is hot, ready in a minute!'],
      ['Coffee! Iced too!', 'Bagels came in this morning!', 'One large coffee will get you through the afternoon!', 'Loaded with cream cheese!', 'Perfect for drinking on the go!'],
    ],
    promo: {
      seoul: {
        massageCalls: ['Massage before you go? Right away!', 'Foot massage upstairs~', 'Stiff shoulders? I can tell.', 'Working late? One hour fixes it.', 'First-visit discount today~'],
        massageLines: ["Second floor. Take the lift up.", 'A spot is free right now. No waiting.', "Here's a coupon — the tenth visit is on us!"],
        massageLook: 'Shop uniform and a stack of coupon flyers. Leaning out from the stairs at the building entrance, watching the passers-by.',
        barCalls: ["There's an event tonight! Have a drink~", 'Free side dishes!', 'We’ve got seats! Come on in~', 'Second round? Right here! Karaoke too~', 'Just one, only one drink~'],
        barLines: ['First time? The basic snacks are on the house.', 'The group table is free. Bring everyone in!', "It's Friday. Going home now would be a shame."],
        barLook: "A shirt printed with the bar's name and a wad of flyers. Pressing one on everyone who walks by.",
      },
      hk: {
        massageCalls: ["Foot massage! Upstairs, right away!", 'Walked all day? Rest your feet.', 'Acupressure here~ come up!', 'Shoulders, neck, feet — all of it!', 'Discount today, come up!'],
        massageLines: ["Narrow stairs to the third floor. The lift's broken.", 'Have a cup of hot pu-erh.', 'I can tell from your soles. Stomach trouble, right?'],
        massageLook: 'Shop uniform and flyers with a foot-reflexology chart. Standing aside at the mouth of a narrow stairwell.',
        barCalls: ['Happy hour! Two for one!', 'Live music tonight~', 'We’ve got seats on the rooftop! Come on up!', 'Football on the big screen! Come in~', 'Just one, only one drink~'],
        barLines: ['Happy hour ends at nine. Hurry!', 'From the window table you can watch the trams go by.', "Your first one's the house cocktail."],
        barLook: 'A tout with a row of glow bracelets, fanning herself with the cocktail menu.',
      },
    },
  },
};
