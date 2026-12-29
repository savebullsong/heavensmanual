// 198차 글자: 그레테의 삶은 계란 · 택시 숙소 안내 · 푸드트럭 · 시위대 · 시간을 낭비한 벌레
import type { Lang } from './i18n.ts';

export interface T198 {
  /** 그레테: 삶은 계란 ({p} = 값) */
  greteBuyEgg: string;
  gretePitchEgg: string;
  greteSoldEgg: string[];
  /** 천국에서 삶은 계란을 먹으면 머리 위로 */
  eggBland: string;
  /** 시위대 하나를 치자 무리가 함께 덤빌 때 */
  rally: string[];
  /** 뉴욕 푸드트럭 (0 핫도그 · 1 버거 · 2 커피): 이름 · 아래 줄 · 살펴보기 · 장사꾼 한마디 */
  truck: { name: string; sub: string; look: string; lines: string[] }[];
  /** 숙소 세 등급 (0 고급 · 1 중급 · 2 저렴): 택시 행선지 이름 · 자기 단추 · 무엇이 풀리나 */
  lodgeKinds: string[];
  lodgeSleep: string[];
  lodgePerk: string[];
  /** 자는 동안 (고급 · 저렴 — 중급은 예전 호텔 꿈) */
  dreamLux: string[];
  dreamCheap: string[];
  luxMorning: string;
  cheapMorning: string;
  /** 지친 손님을 태운 택시 기사 */
  cabTired: string[];
}

export const X198: Record<Lang, T198> = {
  ko: {
    greteBuyEgg: '삶은 계란을 산다 · {p}',
    gretePitchEgg: '아침마다 대왕님 상에 올리고 남은 거예요. 소금은 없어요. …껍질은 직접 까세요.',
    greteSoldEgg: ['아직 따뜻해요. 대왕님은 노른자를 안 드시거든요.', '여기선 이것도 귀한 거예요. 천천히 드세요.', '위에서도 먹을 수 있을 거예요. 계란은 계란이니까요.'],
    eggBland: '…맛이 없다.',
    lodgeKinds: ["고급 호텔", "중급 호텔", "저렴한 숙소"],
    lodgeSleep: ["스위트룸에서 잔다 · {p}", "방을 잡고 잔다 · {p}", "싼 방을 잡고 잔다 · {p}"],
    lodgePerk: ["피로가 풀리고 체력이 가득 찬다. 아침 뷔페까지 · 한동안 덜 지친다", "피로가 풀리고 체력이 가득 찬다", "피로는 풀리지만 벽이 얇아 몸은 덜 쉰다"],
    dreamLux: ["베개가 다섯 개다. 어느 걸 베야 할지 모르겠다.", "창밖의 불빛이 다 내 것 같다. 잠깐만.", "이불이 구름처럼 가볍다. 이런 게 사는 거구나.", "룸서비스 메뉴를 읽다가 잠들었다.", "욕조에 물을 받아 놓고 깜빡 졸았다.", "아무 소리도 안 들린다. 이 도시에 이런 곳이 있었나."],
    dreamCheap: ["옆방 텔레비전 소리가 벽을 뚫고 들어온다.", "에어컨이 덜컹거릴 때마다 깬다.", "위층에서 누가 밤새 서성인다.", "시트에서 낯선 세제 냄새가 난다.", "복도에서 누가 싸운다. 문은 잠갔다.", "형광등이 깜빡거리다 꺼졌다. 그래도 잔다.", "창문 틈으로 오토바이 소리가 들어온다."],
    luxMorning: "아침 뷔페까지 든든히 먹었다. 한동안 덜 지칠 것 같다.",
    cheapMorning: "피로는 풀렸는데, 개운하진 않다.",
    cabTired: ["손님, 얼굴이 많이 상했어요. 숙소부터 가실래요?", "눈이 반쯤 감기셨네. 잘 데부터 찾읍시다.", "그렇게 지쳐서 어딜 가요. 호텔 내려 드릴까?", "요 앞에 싼 데도 있고 좋은 데도 있어요. 일단 자고 봐요."],
    truck: [{"name": "핫도그 트럭", "sub": "핫도그 · 베이글 · 음료", "look": "노란 상자 트럭. 차양 밑 창으로 소시지 굽는 김이 새고, 머스터드 통이 줄지어 서 있다.", "lines": ["핫도그 하나 드려요? 양파는 공짜!", "시위가 끝나면 줄이 블록 끝까지 서요.", "이 자리, 십 년째예요. 주차 딱지는 매일 떼고요.", "머스터드? 케첩? 둘 다? 뉴요커네.", "차 안이 사우나예요. 그래도 장사는 해야죠."]}, {"name": "버거 트럭", "sub": "버거 · 감자튀김 · 음료", "look": "검은 차체에 빨간 띠. 창 너머 철판에서 패티가 지글거린다.", "lines": ["감자튀김은 소금 많이? 적게?", "철판 앞은 한여름이에요. 일 년 내내.", "패티는 두 장이 정답이에요.", "밤엔 술 마신 사람들이 줄을 서요.", "기름 냄새는 서비스예요."]}, {"name": "커피 트럭", "sub": "커피 · 베이글 · 케이크", "look": "청록 차체에 크림색 띠. 아침마다 출근하는 사람들이 창 앞에 줄을 선다.", "lines": ["라지? 엑스트라 라지?", "이 동네 사람들은 걸으면서 마셔요. 멈추는 법이 없죠.", "베이글은 오늘 아침에 받아 온 거예요.", "커피 없인 이 도시가 안 돌아가요.", "컵에 이름 써 드릴까요? 철자는 장담 못 해요."]}],
    rally: ["저 사람이 때렸어!", "다 같이 막아!", "폭력 반대! …근데 넌 예외야.", "손대지 마!", "우리 동지를 건드려?", "잡아!", "혼자 왔냐?", "찍어, 다 찍어!", "평화 시위라고 했지!", "물러서지 마!"],
  },
  th: {
    greteBuyEgg: 'ซื้อไข่ต้ม · {p}',
    gretePitchEgg: 'เหลือจากสำรับเช้าของท่านราชาค่ะ ไม่มีเกลือนะคะ …ปอกเปลือกเองนะคะ',
    greteSoldEgg: ['ยังอุ่นอยู่เลยค่ะ ท่านราชาไม่ทานไข่แดง', 'ที่นี่ของแค่นี้ก็หายากนะคะ ค่อยๆ ทานค่ะ', 'ข้างบนก็คงกินได้ค่ะ ไข่ก็คือไข่'],
    eggBland: '…ไม่อร่อย',
    lodgeKinds: ["โรงแรมหรู", "โรงแรมระดับกลาง", "ที่พักราคาถูก"],
    lodgeSleep: ["นอนห้องสวีท · {p}", "เปิดห้องนอน · {p}", "เปิดห้องถูก ๆ นอน · {p}"],
    lodgePerk: ["หายเหนื่อย · พลังชีวิตเต็ม · มีบุฟเฟต์อาหารเช้า · เหนื่อยช้าลงชั่วคราว", "หายเหนื่อย · พลังชีวิตเต็ม", "หายเหนื่อย แต่ผนังบาง ร่างกายพักได้น้อย"],
    dreamLux: ["หมอนมีห้าใบ ไม่รู้จะหนุนใบไหน", "แสงไฟนอกหน้าต่างเหมือนเป็นของเราหมด แค่ชั่วครู่", "ผ้าห่มเบาเหมือนเมฆ นี่สินะชีวิต", "อ่านเมนูรูมเซอร์วิสแล้วหลับไป", "เปิดน้ำใส่อ่างแล้วเผลอหลับ", "เงียบสนิท เมืองนี้มีที่แบบนี้ด้วยเหรอ"],
    dreamCheap: ["เสียงทีวีห้องข้าง ๆ ทะลุผนังเข้ามา", "แอร์ดังกึกทีไรก็ตื่นทีนั้น", "มีคนเดินวนชั้นบนทั้งคืน", "ผ้าปูมีกลิ่นผงซักฟอกแปลก ๆ", "มีคนทะเลาะกันที่ทางเดิน ล็อกประตูแล้ว", "หลอดไฟกะพริบแล้วดับ ก็นอนต่อ", "เสียงมอเตอร์ไซค์ลอดช่องหน้าต่างเข้ามา"],
    luxMorning: "กินบุฟเฟ่ต์เช้าจนอิ่ม ช่วงนี้คงไม่เหนื่อยง่าย",
    cheapMorning: "หายเหนื่อยแล้ว แต่ไม่สดชื่นเท่าไหร่",
    cabTired: ["ลูกค้าหน้าโทรมมากเลย ไปที่พักก่อนไหม", "ตาจะปิดแล้วนะ หาที่นอนก่อนเถอะ", "เหนื่อยขนาดนี้จะไปไหน ให้ส่งโรงแรมไหม", "แถวนี้มีทั้งที่ถูกที่ดี นอนก่อนแล้วค่อยว่ากัน"],
    truck: [{"name": "รถฟู้ดทรัคฮอทด็อก", "sub": "ฮอทด็อก · เบเกิล · เครื่องดื่ม", "look": "รถกล่องสีเหลือง ไอจากไส้กรอกย่างลอยออกมาจากหน้าต่างใต้กันสาด ขวดมัสตาร์ดเรียงเป็นแถว", "lines": ["ฮอทด็อกสักอันไหม หอมใหญ่ฟรี!", "พอม็อบเลิก คิวยาวถึงสุดบล็อกเลย", "จอดตรงนี้มาสิบปีแล้ว ใบสั่งจอดรถโดนทุกวัน", "มัสตาร์ด? ซอสมะเขือเทศ? ทั้งคู่? นิวยอร์กเกอร์ตัวจริง", "ในรถร้อนอย่างกับซาวน่า แต่ก็ต้องขาย"]}, {"name": "รถฟู้ดทรัคเบอร์เกอร์", "sub": "เบอร์เกอร์ · เฟรนช์ฟรายส์ · เครื่องดื่ม", "look": "ตัวรถสีดำคาดแดง หลังหน้าต่างมีเนื้อบดกำลังฉ่าบนกระทะเหล็ก", "lines": ["เฟรนช์ฟรายส์เกลือเยอะหรือน้อย", "หน้ากระทะร้อนเหมือนหน้าร้อนทั้งปี", "เนื้อสองชิ้นถึงจะถูก", "กลางคืนคนเมาต่อคิวกันเพียบ", "กลิ่นน้ำมันแถมฟรี"]}, {"name": "รถฟู้ดทรัคกาแฟ", "sub": "กาแฟ · เบเกิล · เค้ก", "look": "ตัวรถสีเขียวหัวเป็ดคาดครีม ทุกเช้าคนไปทำงานต่อคิวหน้าหน้าต่าง", "lines": ["แก้วใหญ่? ใหญ่พิเศษ?", "คนแถวนี้เดินไปดื่มไป ไม่เคยหยุด", "เบเกิลรับมาเมื่อเช้านี่เอง", "ไม่มีกาแฟ เมืองนี้ไม่หมุน", "เขียนชื่อบนแก้วให้ไหม สะกดผิดไม่รับประกันนะ"]}],
    rally: ["มันตีคนของเรา!", "ช่วยกันกันไว้!", "ต่อต้านความรุนแรง! …แต่แกยกเว้น", "อย่ามาแตะ!", "กล้าแตะพวกเราเหรอ", "จับมัน!", "มาคนเดียวเหรอ", "ถ่ายไว้ ถ่ายไว้ให้หมด!", "บอกแล้วว่าชุมนุมโดยสงบ!", "อย่าถอย!"],
  },
  en: {
    greteBuyEgg: 'Buy a boiled egg · {p}',
    gretePitchEgg: "Left over from His Majesty's breakfast tray. No salt. …You'll have to peel it yourself.",
    greteSoldEgg: ["Still warm. His Majesty doesn't eat the yolks.", 'Even this is precious down here. Eat slowly.', "You should be able to eat it up there too. An egg is an egg."],
    eggBland: '…It tastes of nothing.',
    lodgeKinds: ["Luxury hotel", "Mid-range hotel", "Budget lodging"],
    lodgeSleep: ["Sleep in a suite · {p}", "Take a room · {p}", "Take a cheap room · {p}"],
    lodgePerk: ["Clears all fatigue and fully restores HP · breakfast buffet included · you tire more slowly for a while", "Clears all fatigue and fully restores HP", "Clears fatigue, but the thin walls keep you from getting a full rest"],
    dreamLux: ["Five pillows. No idea which one to use.", "All the lights outside feel like mine. Just for a moment.", "The duvet is light as a cloud. So this is living.", "Fell asleep reading the room-service menu.", "Ran a bath and dozed off.", "Not a sound. This city has a place like this?"],
    dreamCheap: ["The TV next door comes straight through the wall.", "Woke every time the air conditioner rattled.", "Someone paced upstairs all night.", "The sheets smell of a strange detergent.", "Someone's fighting in the hallway. The door's locked.", "The fluorescent light flickered and died. Sleep anyway.", "The sound of motorbikes drifts in through a gap in the window."],
    luxMorning: "A proper breakfast buffet, too. You won't tire as fast for a while.",
    cheapMorning: "The fatigue's gone, but you don't feel fresh.",
    cabTired: ["You look wrecked. Hotel first?", "Your eyes are half shut. Let's find you a bed.", "Where are you headed, looking that tired? Want me to drop you at a hotel?", "There's cheap and there's nice around here. Sleep first, decide later."],
    truck: [{"name": "Hot dog truck", "sub": "Hot dogs · Bagels · Drinks", "look": "A yellow box truck. Steam from grilling sausages leaks out under the awning, a row of mustard bottles at the window.", "lines": ["Hot dog? Onions are free!", "When the protest ends the line goes round the block.", "Ten years on this spot. A parking ticket every single day.", "Mustard? Ketchup? Both? Real New Yorker.", "It's a sauna in here. Still gotta sell."]}, {"name": "Burger truck", "sub": "Burgers · Fries · Drinks", "look": "Black body, red stripe. Through the window, patties sizzle on the flat-top.", "lines": ["Fries, heavy salt or light?", "In front of the grill it's August all year.", "Two patties is the right answer.", "At night the drunks line up.", "The grease smell is on the house."]}, {"name": "Coffee truck", "sub": "Coffee · Bagels · Cake", "look": "Teal body with a cream stripe. Every morning commuters queue at the window.", "lines": ["Large? Extra large?", "Folks here drink while they walk. Nobody stops.", "Bagels came in this morning.", "No coffee, no city.", "Want your name on the cup? No promises on spelling."]}],
    rally: ["He hit one of us!", "Everyone, block him!", "No violence! …Except for you.", "Hands off!", "You touch our people?", "Get him!", "Came alone, huh?", "Film it, film everything!", "We said peaceful protest!", "Hold the line!"],
  },
};
