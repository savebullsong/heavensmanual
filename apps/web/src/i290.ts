/**
 * 290차 — 도시의 정의(영웅): 말 걸기 · 살펴보기 · 거리의 범죄자를 막는다
 *   · 이름이 맑을 때 영웅은 적이 아니다 (칼 표시 없음) — 말을 걸면 제 차림 · 거리 이야기를 한다
 *   · 거리의 불량배 · 강도 · 마피아가 가까이 오면 먼저 막아선다 (사람을 노리는 자부터) — 이기면 한마디
 *   · 이름은 차림의 별명뿐 (신분을 밝히는 말은 하지 않는다 · 실존 인물 · 조직 · 상표 없음)
 */
import type { Lang } from './i18n.ts';
import type { JusCity } from './i234.ts';

export interface Tx290 {
  /** 이름이 맑을 때 말을 걸면 */
  jusTalk: Record<JusCity, string[]>;
  /** 거리의 범죄자에게 막아서며 */
  jusThug: Record<JusCity, string[]>;
  /** 범죄자를 쓰러뜨린 뒤 */
  jusWin: Record<JusCity, string[]>;
  /** 살펴보기 */
  jusLook: Record<JusCity, string>;
}

const KO: Tx290 = {
  jusTalk: {
    bkk: [
      '오후 공연은 네 시야. 크라비 도는 거 보고 싶으면 그때 와.',
      '이 바지? 무대 의상이야. 빨래는 일주일에 한 번.',
      '(칼등을 손바닥에 탁탁 두드린다.) 이건 무대용. 허리에 찬 건… 아니고.',
      '관광객은 사진을 찍고, 소매치기는 그 관광객을 찍지. 나는 둘 다 봐.',
      '쏘이 안쪽은 밤에 들어가지 마. 거기선 박수 대신 칼이 나와.',
      '땀 냄새 나지? 공연 두 번 뛰고 왔어.',
      '빨간 바지인 이유? 뭐가 묻어도 티가 안 나거든.',
      '이름은 안 알려 줘. 무대에선 그냥 "붉은 바지"야.',
      '네 이름 빛, 맑네. 그럼 우린 칼 맞댈 일 없어.',
    ],
    seoul: [
      '교대식은 정오와 오후 두 시요. 북소리가 나면 길을 비켜 주시오.',
      '이 철릭은 생각보다 덥소. 여름엔 땀이 등줄기를 타고 내리오.',
      '전립 끈 빛깔이 다르면 조가 다른 것이오. 붉은 조, 푸른 조.',
      '사진은 찍어도 좋소. 다만 칼집에는 손대지 마시오.',
      '이 칼은 날을 세우지 않았소. …대부분은.',
      '지나가는 이의 이름 빛을 살피는 것도 문지기의 일이오. 그대의 빛은 맑구려.',
      '밤이 되면 이 거리가 달라지오. 골목 깊이 들어가지 마시오.',
      '손님들이 자꾸 웃어 보라 하오. 수문장은 웃지 않소. …속으로는 웃소.',
      '교대할 사람이 늦으면 내가 한 시간 더 서 있는 것이오. 오늘이 그런 날이오.',
    ],
    hk: [
      '촬영장 대기 중이야. 감독이 부르기 전까진 여기 서 있어.',
      '이 장삼, 와이어 액션용이라 등에 고리가 달려 있어. 만지진 마.',
      '버드나무 잎처럼 가볍게 — 사부가 맨날 하던 말이야.',
      '대역 생활 십 년이면 넘어지는 건 잘해. 일어나는 건 더 잘하고.',
      '이 골목, 밤엔 영화보다 거칠어. 컷도 없고.',
      '(유엽도를 칼집째 어깨에 걸친다.) 진짜 칼이냐고? 비밀.',
      '딤섬 집 줄이 길면 맛있다는 뜻이야. 이 거리의 법칙이지.',
      '네 이름 빛, 깨끗하네. 그럼 우린 볼일 없어.',
    ],
    paris: [
      '어제 축제 행렬에 섰소. 갑옷을 벗을 기운이 없어 그대로 나왔소.',
      '투구 안은 생각보다 조용하오. 거리의 소리가 멀리서 들리오.',
      '이 판금 코트는 무겁지 않소. …정말이오.',
      '큰길 쪽엔 불탄 차가 많소. 그쪽은 다른 기사가 지키고, 나는 이 골목을 지키오.',
      '빵집 주인이 아침마다 크루아상을 하나 주오. 투구를 벗어야 먹을 수 있소.',
      '(투구 안에서 낮게 웃는 소리가 난다.)',
      '말을 타면 더 그럴듯할 텐데, 시청에서 허락을 안 해 주오.',
      '그대의 이름은 맑구려. 검을 뽑을 일은 없겠소.',
    ],
    dubai: [
      '사막 사파리는 오후 세 시 출발이야. 모래 언덕에서 차가 미끄러질 때가 제일 재밌지.',
      '칸두라는 흰색이 제일이야. 해를 튕겨 내거든.',
      '이 칸자르? 할아버지 거야. 칼집이 칼보다 비싸.',
      '낙타는 성질이 있어. 사람도 그렇지만.',
      '밤에 마리나 쪽 요트 불빛 봤어? 그 안에서 무슨 일이 벌어지는지는 아무도 몰라.',
      '(구트라 끝을 어깨 너머로 넘긴다.)',
      '금시장 근처에선 장신구 조심해. 손 빠른 놈들이 있어.',
      '네 이름, 모래처럼 깨끗해. 커피나 한잔하고 가.',
    ],
  },
  jusThug: {
    bkk: ['거기, 칼 내려놔. 무대 밖에서 휘두르는 건 반칙이야.', '(크라비를 비스듬히 들고 사이를 막아선다.) 상대는 나야.', '그 사람 놔둬. 관객 건드리면 공연 중단이야.', '골목에서 그러면 안 되지.'],
    seoul: ['멈추시오! 그 손 내리시오.', '이 길에서 행패는 용서 못 하오.', '(칼집째 들어 가로막는다.) 상대는 나요.', '그 사람을 놓으시오. 지금.'],
    hk: ['거기까지. 그 사람한테서 떨어져.', '액션은 내가 할게.', '(장삼 소매를 걷어 올린다.) 상대 잘못 골랐어.', '촬영도 아닌데 그렇게 휘두르면 다쳐.'],
    paris: ['멈추시오, 무뢰한! 그 사람에게서 물러서시오.', '검을 뽑으시오. 상대는 나요.', '(팔뚝 갑옷을 들어 앞을 막는다.)', '이 거리에서 행패는 용납하지 않소.'],
    dubai: ['거기 서. 그 사람 놔둬.', '사막에선 손님을 지켜. 여기서도 마찬가지야.', '(칸자르를 반쯤 뽑아 햇빛에 비춘다.) 상대는 나야.', '모래 위에선 넘어지기 쉬워. 조심해.'],
  },
  jusWin: {
    bkk: ['앙코르는 없어.', '(크라비를 털고 허리에 다시 찬다.) 다친 데 없어?', '박수는 됐어. 경찰 오기 전에 가.'],
    seoul: ['이 길은 지켜졌소.', '(숨을 고르고 전립을 바로 쓴다.) 다친 데는 없소?', '다시는 이 문 앞에서 그러지 마시오.'],
    hk: ['컷. 오케이.', '한 번에 갔네. 다친 데 없지?', '사부가 봤으면 칭찬했을 거야.'],
    paris: ['정의는 오늘도 서 있소.', '(검을 거두고 투구를 고쳐 쓴다.) 괜찮소?', '…투구가 덥군. 다들 무사하오?'],
    dubai: ['모래가 가라앉았군.', '(칸자르를 칼집에 밀어 넣는다.) 괜찮아?', '물 한 모금 마셔. 놀랐을 거야.'],
  },
  jusLook: {
    bkk: '붉은 무대 바지에 흰 윗옷. 허리에 찬 크라비 손잡이가 손때로 반들거린다.',
    seoul: '철릭 자락이 무릎 아래까지 내려오고 전립 끈이 바람에 흔들린다. 칼집을 쥔 손등에 굳은살이 박였다.',
    hk: '검은 장삼 소매가 손등을 덮는다. 걸음에 소리가 없다.',
    paris: '축제용이라기엔 너무 잘 손질된 판금. 투구 눈구멍 너머로 시선이 거리를 훑는다.',
    dubai: '눈부시게 흰 칸두라에 붉은 체크 구트라. 허리의 칸자르 칼집에 은실이 감겼다.',
  },
};

const TH: Tx290 = {
  jusTalk: {
    bkk: [
      'รอบบ่ายเริ่มสี่โมง อยากดูกระบี่หมุนก็มาตอนนั้น',
      'กางเกงนี่เหรอ ชุดแสดงน่ะ ซักอาทิตย์ละครั้ง',
      '(เคาะสันกระบี่กับฝ่ามือเบา ๆ) อันนี้ของประกอบฉาก ส่วนที่เหน็บเอวน่ะ… ไม่ใช่',
      'นักท่องเที่ยวถ่ายรูป พวกล้วงกระเป๋าก็จ้องนักท่องเที่ยว ข้าดูทั้งสองฝั่ง',
      'กลางคืนอย่าเข้าไปลึกในซอย ในนั้นไม่มีเสียงปรบมือ มีแต่มีด',
      'ได้กลิ่นเหงื่อใช่ไหม เพิ่งเล่นมาสองรอบ',
      'ทำไมต้องกางเกงแดงน่ะเหรอ เปื้อนอะไรก็ไม่เห็น',
      'ชื่อจริงไม่บอกหรอก บนเวทีเรียกแค่ "กางเกงแดง"',
      'สีชื่อเจ้าใสดี งั้นเราไม่ต้องปะดาบกัน',
    ],
    seoul: [
      'พิธีเปลี่ยนเวรตอนเที่ยงกับบ่ายสองโมง ได้ยินเสียงกลองแล้วช่วยหลีกทางด้วย',
      'ชอลลิกนี่ร้อนกว่าที่คิด หน้าร้อนเหงื่อไหลลงกลางหลัง',
      'สีสายรัดหมวกต่างกันก็คือคนละชุด ชุดแดง ชุดน้ำเงิน',
      'ถ่ายรูปได้ แต่อย่าแตะฝักดาบ',
      'ดาบนี้ไม่ได้ลับคม …ส่วนใหญ่น่ะ',
      'ดูสีชื่อของผู้คนที่ผ่านไปมาก็เป็นหน้าที่ของคนเฝ้าประตู สีของท่านใสดี',
      'พอตกค่ำถนนนี้จะเปลี่ยนไป อย่าเข้าซอยลึก',
      'แขกชอบบอกให้ยิ้ม ทหารเฝ้าประตูไม่ยิ้ม …แต่ยิ้มอยู่ในใจ',
      'ถ้าคนเปลี่ยนเวรมาสาย ข้าก็ต้องยืนอีกชั่วโมง วันนี้เป็นวันแบบนั้น',
    ],
    hk: [
      'รอเข้ากองถ่ายอยู่ ยืนตรงนี้จนกว่าผู้กำกับจะเรียก',
      'เสื้อคลุมตัวนี้ใช้ฉากสลิง หลังมีห่วงติดอยู่ อย่าจับนะ',
      'เบา ๆ เหมือนใบหลิว — ประโยคที่อาจารย์พูดทุกวัน',
      'เป็นตัวแสดงแทนมาสิบปี ล้มน่ะเก่ง ลุกเก่งกว่า',
      'ซอยนี้กลางคืนโหดกว่าในหนัง แล้วก็ไม่มีใครสั่งคัต',
      '(พาดดาบใบหลิวทั้งฝักไว้บนไหล่) ดาบจริงไหมน่ะเหรอ ความลับ',
      'ร้านติ่มซำคิวยาวแปลว่าอร่อย กฎของถนนนี้',
      'สีชื่อเจ้าสะอาดดี งั้นเราไม่มีธุระกัน',
    ],
    paris: [
      'เมื่อวานเดินในขบวนเทศกาล ไม่มีแรงถอดเกราะเลยออกมาทั้งอย่างนี้',
      'ในหมวกเงียบกว่าที่คิด เสียงถนนได้ยินอยู่ไกล ๆ',
      'เสื้อเกราะแผ่นนี้ไม่หนัก …จริง ๆ นะ',
      'ฝั่งถนนใหญ่มีรถถูกเผาเยอะ ตรงนั้นมีอัศวินอีกคนเฝ้า ข้าเฝ้าซอยนี้',
      'เจ้าของร้านขนมปังให้ครัวซองต์ทุกเช้า ต้องถอดหมวกก่อนถึงจะกินได้',
      '(มีเสียงหัวเราะต่ำ ๆ ดังจากในหมวก)',
      'ถ้าได้ขี่ม้าคงดูดีกว่านี้ แต่ศาลาว่าการไม่อนุญาต',
      'ชื่อของท่านใสดี คงไม่ต้องชักดาบ',
    ],
    dubai: [
      'ซาฟารีทะเลทรายออกบ่ายสามโมง ตอนรถไถลลงเนินทรายสนุกที่สุด',
      'กันดูราต้องสีขาว มันสะท้อนแดด',
      'คันจาร์นี่เหรอ ของปู่ ฝักแพงกว่าตัวมีด',
      'อูฐมีอารมณ์นะ คนก็เหมือนกัน',
      'กลางคืนเห็นไฟเรือยอชต์แถวมารีน่าไหม ข้างในเกิดอะไรขึ้นไม่มีใครรู้',
      '(ตวัดชายกุตรอข้ามไหล่)',
      'แถวตลาดทองระวังเครื่องประดับ มีพวกมือไวอยู่',
      'ชื่อเจ้าสะอาดเหมือนทราย แวะกินกาแฟก่อนสิ',
    ],
  },
  jusThug: {
    bkk: ['ตรงนั้น วางมีดลง นอกเวทีห้ามฟาดมั่ว', '(ยกกระบี่เฉียงขวางไว้) คู่ต่อสู้คือข้า', 'ปล่อยเขาไป แตะคนดูเมื่อไหร่การแสดงจบ', 'ในซอยทำแบบนั้นไม่ได้'],
    seoul: ['หยุด! ลดมือลง', 'บนถนนนี้ อาละวาดไม่ได้', '(ยกดาบทั้งฝักขึ้นขวาง) คู่ต่อสู้คือข้า', 'ปล่อยคนนั้น เดี๋ยวนี้'],
    hk: ['พอแค่นั้น ถอยห่างจากเขา', 'ฉากแอ็กชันข้าเล่นเอง', '(พับแขนเสื้อคลุมขึ้น) เลือกคู่ผิดแล้ว', 'ไม่ได้ถ่ายหนังนะ ฟาดแบบนั้นเจ็บจริง'],
    paris: ['หยุด อันธพาล! ถอยห่างจากผู้นั้น', 'ชักดาบ คู่ต่อสู้คือข้า', '(ยกเกราะแขนขึ้นกันด้านหน้า)', 'ถนนนี้ไม่ยอมให้อาละวาด'],
    dubai: ['หยุดตรงนั้น ปล่อยเขาไป', 'ในทะเลทรายเราปกป้องแขก ที่นี่ก็เหมือนกัน', '(ชักคันจาร์ออกครึ่งหนึ่ง แสงแดดวาบ) คู่ต่อสู้คือข้า', 'บนทรายล้มง่ายนะ ระวังหน่อย'],
  },
  jusWin: {
    bkk: ['ไม่มีอังกอร์', '(สะบัดกระบี่แล้วเหน็บเอว) เจ็บตรงไหนไหม', 'ไม่ต้องปรบมือ ไปก่อนตำรวจมา'],
    seoul: ['ถนนนี้ปลอดภัยแล้ว', '(ปรับลมหายใจ จัดหมวกให้ตรง) บาดเจ็บไหม', 'อย่าทำแบบนี้หน้าประตูนี้อีก'],
    hk: ['คัต โอเค', 'เทคเดียวผ่าน ไม่เจ็บใช่ไหม', 'ถ้าอาจารย์เห็นคงชม'],
    paris: ['ความยุติธรรมยังยืนอยู่วันนี้', '(เก็บดาบ จัดหมวกให้เข้าที่) ไม่เป็นไรนะ', '…ในหมวกร้อน ทุกคนปลอดภัยไหม'],
    dubai: ['ทรายสงบแล้ว', '(สอดคันจาร์คืนฝัก) ไม่เป็นไรนะ', 'จิบน้ำหน่อย คงตกใจ'],
  },
  jusLook: {
    bkk: 'กางเกงแดงชุดแสดงกับเสื้อขาว ด้ามกระบี่ที่เหน็บเอวลื่นมันเพราะรอยมือ',
    seoul: 'ชายชอลลิกยาวเลยเข่า สายรัดหมวกพลิ้วตามลม หลังมือที่กำฝักดาบมีหนังด้าน',
    hk: 'แขนเสื้อคลุมดำยาวคลุมหลังมือ เดินไม่มีเสียง',
    paris: 'เกราะแผ่นที่ดูแลดีเกินกว่าจะเป็นของเทศกาล สายตาหลังช่องหมวกกวาดมองถนน',
    dubai: 'กันดูราขาวจัดกับกุตรอลายตารางแดง ฝักคันจาร์ที่เอวพันด้วยด้ายเงิน',
  },
};

const EN: Tx290 = {
  jusTalk: {
    bkk: [
      'Afternoon show\u2019s at four. Come then if you want to see the krabi spin.',
      'These trousers? Stage costume. Washed once a week.',
      '(He taps the flat of the blade against his palm.) This one\u2019s a prop. The one at my hip\u2026 isn\u2019t.',
      'Tourists take photos. Pickpockets take tourists. I watch both.',
      'Don\u2019t go deep into the soi at night. No applause in there \u2014 just knives.',
      'Smell the sweat? Two shows back to back.',
      'Why red? Nothing shows on red.',
      'No names. On stage I\u2019m just \u201cRed Trousers\u201d.',
      'Your name\u2019s clear. So we won\u2019t be crossing blades.',
    ],
    seoul: [
      'The changing of the guard is at noon and two. When the drum sounds, clear the way.',
      'This cheollik robe is hotter than it looks. In summer, sweat runs down my spine.',
      'Different hat-string colours mean different watches. Red watch, blue watch.',
      'Photos are fine. Just don\u2019t touch the scabbard.',
      'This blade isn\u2019t sharpened. \u2026Mostly.',
      'Reading the colour of passers-by\u2019s names is part of a gatekeeper\u2019s work. Yours is clear.',
      'This street changes after dark. Stay out of the deep alleys.',
      'Visitors keep asking me to smile. Gatekeepers don\u2019t smile. \u2026Inside, we do.',
      'If my relief is late, I stand another hour. Today is one of those days.',
    ],
    hk: [
      'On standby for the shoot. I stay here till the director calls.',
      'This robe\u2019s for wire work \u2014 there\u2019s a hook on the back. Don\u2019t touch.',
      'Light, like a willow leaf \u2014 my master said it every day.',
      'Ten years as a stunt double and you\u2019re good at falling. Better at getting up.',
      'This lane\u2019s rougher than any film at night. And nobody calls cut.',
      '(He rests the sheathed willow-leaf sabre on his shoulder.) Real? That\u2019s a secret.',
      'A long queue at a dim sum place means it\u2019s good. Law of this street.',
      'Your name\u2019s clean. Then we\u2019ve got no business.',
    ],
    paris: [
      'I marched in the festival parade yesterday. Too tired to take the armour off, so here I am.',
      'It\u2019s quieter inside the helm than you\u2019d think. The street sounds far away.',
      'This plate coat isn\u2019t heavy. \u2026Truly.',
      'Plenty of burnt-out cars on the boulevard. Another knight watches that way; I watch this lane.',
      'The baker gives me a croissant every morning. I have to take the helm off to eat it.',
      '(A low laugh echoes inside the helm.)',
      'It would look grander on horseback, but the city hall won\u2019t allow it.',
      'Your name is clear. No need to draw steel.',
    ],
    dubai: [
      'Desert safari leaves at three. Best part\u2019s when the car slides down a dune.',
      'A kandura should be white. It throws the sun back.',
      'This khanjar? My grandfather\u2019s. The sheath is worth more than the blade.',
      'Camels have a temper. So do people.',
      'Seen the yacht lights over at the marina at night? Nobody knows what goes on in there.',
      '(He flips the end of his ghutra over his shoulder.)',
      'Watch your jewellery near the gold market. Some quick hands around.',
      'Your name\u2019s clean as sand. Stay for a coffee.',
    ],
  },
  jusThug: {
    bkk: ['You there \u2014 drop the knife. No swinging off-stage.', '(He raises the krabi at a slant and steps between.) I\u2019m your opponent.', 'Leave them be. Touch the audience and the show stops.', 'Not in this soi.'],
    seoul: ['Halt! Lower that hand.', 'No brawling on this road.', '(He blocks with the sheathed sword.) Your opponent is me.', 'Let that person go. Now.'],
    hk: ['That\u2019s enough. Step away from them.', 'I\u2019ll do the action.', '(He rolls up his robe sleeves.) Wrong opponent.', 'This isn\u2019t a shoot. Swing like that and someone gets hurt.'],
    paris: ['Halt, ruffian! Step away from them.', 'Draw. Your opponent is me.', '(An armoured forearm comes up to guard.)', 'No thuggery on this street.'],
    dubai: ['Stop there. Let them go.', 'In the desert we protect our guests. Same here.', '(Half the khanjar flashes in the sun.) I\u2019m your opponent.', 'Easy to fall on sand. Careful.'],
  },
  jusWin: {
    bkk: ['No encore.', '(He flicks the krabi and sheathes it.) You hurt?', 'Skip the applause. Go before the police come.'],
    seoul: ['The road is kept.', '(He catches his breath and straightens his hat.) Are you hurt?', 'Never again in front of this gate.'],
    hk: ['Cut. That\u2019s a take.', 'One take. You okay?', 'My master would\u2019ve approved.'],
    paris: ['Justice still stands today.', '(The sword is sheathed, the helm set right.) Are you well?', '\u2026Hot in here. Everyone safe?'],
    dubai: ['The sand has settled.', '(The khanjar slides home.) You okay?', 'Have some water. You must be shaken.'],
  },
  jusLook: {
    bkk: 'Red stage trousers and a white shirt. The krabi hilt at the hip is polished smooth by use.',
    seoul: 'The cheollik hem falls below the knee; the hat strings stir in the wind. The hand on the scabbard is calloused.',
    hk: 'Black robe sleeves cover the backs of the hands. The footsteps make no sound.',
    paris: 'Plate too well kept for a festival costume. Behind the eye slits, a gaze sweeps the street.',
    dubai: 'A dazzling white kandura and a red-check ghutra. Silver thread winds round the khanjar sheath.',
  },
};
export const X290: Record<Lang, Tx290> = { ko: KO, th: TH, en: EN };
