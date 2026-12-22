// 198차 글자: 그레테의 삶은 계란 · 노숙하는 사람에게 행인이 건네는 한마디 · 택시 숙소 안내 · 푸드트럭 · 시위대 · 시간을 낭비한 벌레
import type { Lang } from './i18n.ts';

export interface T198 {
  /** 그레테: 삶은 계란 ({p} = 값) */
  greteBuyEgg: string;
  gretePitchEgg: string;
  greteSoldEgg: string[];
  /** 천국에서 삶은 계란을 먹으면 머리 위로 */
  eggBland: string;
  /** 현실에서 길에 누워 자면 지나가던 사람이 한마디: 불쌍해함 · 혐오 · 놀림 · 아이 */
  roughPity: string[];
  roughDisgust: string[];
  roughMock: string[];
  roughKid: string[];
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
    roughPity: ["아이고… 이 추운 데서.", "젊은 사람이 어쩌다가.", "밥은 먹고 다니나 몰라.", "저러다 감기 들겠네.", "누가 좀 도와줘야 할 텐데.", "우리 아들 또래 같은데…", "에휴, 사는 게 다 힘들지.", "(멈춰 서서 한참 내려다본다)", "깨우지 말자. 자게 둬.", "무슨 사연이 있겠지.", "저기 쉼터라도 가 보지.", "신문지 한 장 덮고 자는구나.", "나도 저렇게 될 수 있어. 한 달만 월급 밀려도.", "(지갑을 꺼냈다가 도로 넣는다)", "힘내요. 진짜로.", "오늘 밤은 비 안 온대요. 다행이다.", "저 사람도 누군가의 가족이겠지.", "불쌍해서 못 보겠다.", "(조용히 지나가며 고개를 숙인다)", "잘 자요. 내일은 나아지길.", "따뜻한 거라도 사다 줄까…", "여기 바닥 차가울 텐데."],
    roughDisgust: ["으, 냄새.", "왜 하필 가게 앞에서 자.", "길 막지 말라고 좀.", "(코를 막고 빙 돌아간다)", "저런 사람 때문에 동네 집값 떨어진다.", "구청에 신고해야 되나.", "애들 지나다니는 길인데.", "더러워. 가까이 가지 마.", "일을 해, 일을.", "(눈살을 찌푸리며 발걸음을 재촉한다)", "멀쩡하게 생겨서 왜 저래.", "술 먹고 뻗은 거 아냐?", "가게 장사 다 망치네.", "이 동네도 이제 끝났다.", "보기 싫다, 진짜.", "(일부러 크게 헛기침을 한다)", "저기 경비 안 부르나.", "옮겨 가서 자요, 좀.", "세금으로 저런 사람 다 먹여 살리는 거지.", "치워, 치워.", "아침부터 재수 없게.", "쳐다보지 마. 눈 마주치면 따라와."],
    roughMock: ["거지야? 진짜 거지?", "야, 여기 호텔이냐?", "별 다섯 개짜리 보도블록이네.", "돈 줄까? 농담이야.", "오, 신상 침낭?", "사진 찍어서 올려야지. ㅋㅋ", "인생 잘 살았네.", "여기 자리세 내야 되는 거 알지?", "깡통은 어디 뒀어?", "일어나서 일해, 거지야.", "너 어제 그 거지 아니냐?", "박스 좋은 거 주웠네.", "(킥킥대며 친구를 부른다) 야 이거 봐.", "잠은 잘 오냐?", "이 동네 거지 다 여기 모였네.", "구걸하는 법도 몰라? 컵이라도 놔.", "밤새 별 세다 잤어?", "부럽다, 출근 안 해서.", "공짜 숙박 좋네.", "(동전을 던지는 척만 한다)", "거지 체험 중이야?", "여기 누우면 인생 리셋돼?"],
    roughKid: ["엄마, 저 아저씨 왜 길에서 자?", "저 사람 집 없어?", "쉿, 자고 있잖아.", "나 과자 줘도 돼?", "왜 이불 대신 종이 덮었어?", "아빠, 저 사람 추워 보여.", "(손가락으로 가리키다 엄마한테 손을 잡혀 끌려간다)", "저 사람도 꿈꿔?"],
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
    roughPity: ["โธ่… หนาวขนาดนี้", "ยังหนุ่มอยู่เลย เป็นอะไรไปนะ", "จะได้กินข้าวบ้างไหมเนี่ย", "เดี๋ยวก็ไม่สบายหรอก", "น่าจะมีใครช่วยหน่อย", "อายุพอๆ กับลูกชายฉันเลย…", "เฮ้อ ชีวิตมันลำบากทุกคนแหละ", "(หยุดยืนมองอยู่นาน)", "อย่าปลุกเลย ให้นอนไป", "คงมีเรื่องของเขาแหละ", "ไปที่พักพิงดีกว่านะ", "ห่มหนังสือพิมพ์นอนเลย", "ฉันก็อาจเป็นแบบนี้ได้ ถ้าเงินเดือนดีเลย์สักเดือน", "(ควักกระเป๋าเงินแล้วเก็บคืน)", "สู้ๆ นะ จริงๆ", "คืนนี้ฝนไม่ตก โชคดีไป", "เขาก็คงเป็นครอบครัวของใครสักคน", "น่าสงสารจนดูไม่ได้", "(เดินผ่านเงียบๆ ก้มหน้า)", "หลับฝันดีนะ ขอให้พรุ่งนี้ดีขึ้น", "ซื้ออะไรอุ่นๆ มาให้ดีไหม…", "พื้นตรงนี้คงเย็นน่าดู"],
    roughDisgust: ["แหวะ เหม็น", "ทำไมต้องมานอนหน้าร้านด้วย", "อย่ามาขวางทางสิ", "(ปิดจมูกเดินอ้อม)", "เพราะคนแบบนี้ราคาบ้านแถวนี้ถึงตก", "ต้องแจ้งเขตไหมเนี่ย", "ทางเด็กเดินนะ", "สกปรก อย่าเข้าใกล้", "ไปทำงานสิ ทำงาน", "(ขมวดคิ้วแล้วรีบเดิน)", "หน้าตาก็ดีๆ ทำไมเป็นแบบนี้", "เมาแล้วสลบหรือเปล่า", "ทำร้านเขาเสียหมด", "ย่านนี้ก็จบแล้ว", "ไม่อยากเห็นจริงๆ", "(กระแอมเสียงดังโดยตั้งใจ)", "ไม่เรียก รปภ. หน่อยเหรอ", "ย้ายไปนอนที่อื่นเถอะ", "เอาภาษีเราไปเลี้ยงคนแบบนี้", "ไปๆ", "แต่เช้าเลย ซวยจริง", "อย่ามอง สบตาเดี๋ยวตามมา"],
    roughMock: ["ขอทานเหรอ ขอทานจริงๆ เหรอ", "นี่โรงแรมเหรอ", "ฟุตบาทห้าดาวเลยนะ", "เอาเงินไหม ล้อเล่น", "โอ้ ถุงนอนรุ่นใหม่", "ถ่ายรูปลงโซเชียลดีกว่า 555", "ชีวิตดีจัง", "รู้ใช่ไหมว่าตรงนี้ต้องจ่ายค่าที่", "กระป๋องอยู่ไหนล่ะ", "ลุกไปทำงานไป๊ ไอ้ขอทาน", "แกขอทานคนเมื่อวานใช่ปะ", "ได้กล่องดีมานี่", "(หัวเราะคิกคักเรียกเพื่อน) ดูนี่ดิ", "หลับสบายไหม", "ขอทานทั้งย่านมารวมตรงนี้", "ขอทานยังไม่เป็นเลย วางแก้วสิ", "นับดาวทั้งคืนเหรอ", "อิจฉาว่ะ ไม่ต้องไปทำงาน", "ที่พักฟรีดีจัง", "(ทำท่าโยนเหรียญแต่ไม่โยน)", "ทดลองเป็นขอทานอยู่เหรอ", "นอนตรงนี้แล้วชีวิตรีเซ็ตได้ไหม"],
    roughKid: ["แม่ ลุงคนนั้นทำไมนอนข้างถนน", "เขาไม่มีบ้านเหรอ", "ชู่ว เขาหลับอยู่", "หนูให้ขนมเขาได้ไหม", "ทำไมห่มกระดาษแทนผ้าห่ม", "พ่อ คนนั้นดูหนาวนะ", "(ชี้นิ้วแล้วโดนแม่จูงมือลากไป)", "เขาฝันด้วยไหม"],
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
    roughPity: ["Oh… out here in the cold.", "So young. How did it come to this?", "I hope they've eaten today.", "They'll catch a chill like that.", "Somebody should help.", "Same age as my son, maybe…", "Life's hard on everyone.", "(stops and looks down for a long moment)", "Don't wake them. Let them sleep.", "Everyone's got a story.", "Why not try that shelter over there?", "Sleeping under newspaper.", "That could be me. One late paycheck.", "(takes out a wallet, then puts it back)", "Hang in there. Really.", "No rain tonight, at least.", "Somebody's family, that one.", "I can't even look. It's too sad.", "(walks past quietly, head bowed)", "Sleep well. Hope tomorrow's better.", "Should I get them something warm…", "That ground must be freezing."],
    roughDisgust: ["Ugh. The smell.", "Why right in front of the shop?", "Move, you're blocking the way.", "(holds nose and circles wide)", "People like this tank the property values.", "Should I report this to the district office?", "Kids walk this way, you know.", "Filthy. Don't get close.", "Get a job.", "(frowns and hurries on)", "Looks able-bodied. What's the excuse?", "Passed out drunk, probably.", "Killing business for the whole block.", "This neighbourhood's finished.", "I really don't want to see this.", "(coughs loudly on purpose)", "Isn’t anyone going to call security?", "Go sleep somewhere else.", "And our taxes feed all of them.", "Shoo. Shoo.", "Just my luck. First thing in the morning, too.", "Don't look. Make eye contact and they follow you."],
    roughMock: ["Beggar? A real beggar?", "Hey, is this a hotel?", "Five-star pavement.", "Want some money? Kidding.", "Ooh, new sleeping bag?", "Gonna post this. lol", "Living the dream.", "You know there's rent on this spot, right?", "Where's your tin cup?", "Get up and work, beggar.", "Aren't you the beggar from yesterday?", "Nice box you found.", "(snickers and calls a friend over) Look at this.", "Sleeping okay?", "Every beggar in town ends up here.", "Don't even know how to beg? Put a cup out.", "Counting stars all night?", "Jealous. No commute.", "Free lodging, nice.", "(pretends to toss a coin)", "Trying out life as a beggar?", "Does lying here reset your life?"],
    roughKid: ["Mom, why is that man sleeping on the street?", "Doesn't he have a house?", "Shh, he's sleeping.", "Can I give him my snack?", "Why is he using paper instead of a blanket?", "Dad, he looks cold.", "(points until Mom takes their hand and pulls them away)", "Does he have dreams too?"],
  },
};
