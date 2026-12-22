// 195차 글자: 휴대폰 실내 '방 전체' 단추 · 매디슨스퀘어 공원 개 놀이터 · 개 산책 도우미 (줄 엉킴 · 줄 풀린 개)
import type { Lang } from './i18n.ts';

export interface T195 {
  /** 휴대폰 실내: 누르고 있는 동안 방 전체 */
  roomBtn: string;
  names: { pro: string; owner: string };
  subs: { pro: string; owner: string; run: string; leash: string; loose: string; follow: string };
  /** 개 이름 (세 언어가 같은 순서) */
  dogNames: string[];
  /** 산책 도우미가 걸으며 하는 말 ({dog} = 데리고 있는 개 하나) */
  proSay: string[];
  /** 산책 도우미에게 말을 걸었을 때 */
  proTalk: string[];
  proLook: string;
  /** 줄이 엉켰을 때 혼잣말 */
  tangleSay: string[];
  /** 엉킨 줄을 함께 풀어 주었을 때 (사례와 함께) */
  tangleThanks: string[];
  /** 혼자 풀었을 때 */
  tangleSelf: string[];
  /** 개가 목줄을 빠져나가 달아났을 때 외치는 말 */
  lostShout: string[];
  /** 그때 말을 걸면 */
  lostTalk: string;
  /** 데려다주었을 때 (사례와 함께) */
  lostBack: string[];
  /** 개가 혼자 돌아왔을 때 */
  lostSelf: string[];
  /** 놀이터 개 · 산책하는 개의 소리와 몸짓 */
  dogBark: string[];
  /** 개를 살펴보았을 때 ({dog}) */
  dogLook: string[];
  /** 개에게 말을 걸었을 때 */
  dogTalk: string[];
  /** 줄 풀린 개 */
  looseBark: string[];
  /** 줄 풀린 개가 나를 따라오기 시작할 때 */
  followStart: string[];
  /** 견주가 놀이터에서 하는 말 ({dog} = 그 사람의 개) */
  ownerSay: string[];
  /** 견주에게 말을 걸었을 때 */
  ownerTalk: string[];
  ownerLook: string[];
}

const ko: T195 = {
  roomBtn: '전체 보기',
  names: { pro: '개 산책 도우미', owner: '견주' },
  subs: { pro: '개 여러 마리의 줄을 한 손에 쥐었다', owner: '개 놀이터에 나온 사람', run: '놀이터의 개', leash: '산책 중인 개', loose: '줄이 풀린 개', follow: '나를 따라오는 개' },
  dogNames: ['비스킷', '루나', '맥스', '벨라', '찰리', '쿠퍼', '데이지', '피클', '와플', '올리브', '버스터', '윈스턴', '로지', '베일리', '도넛'],
  proSay: [
    '{dog}, 그건 피자 아니야. 뱉어.',
    '왼쪽, 왼쪽! 다 같이 왼쪽!',
    '여섯 마리면 봉투도 여섯 장. 오늘은 다섯 장 챙겼다. 망했다.',
    '이 동네 개들은 나보다 일정이 빡빡해. 수영 강습 다니는 애도 있어.',
    '{dog}, 다람쥐는 너 안 좋아해. 진짜로.',
    '줄 당기지 마. 우리 다 같은 쪽으로 가고 있잖아.',
    '펜트하우스 개도 소화전 앞에선 다 똑같지.',
    '{dog}! 남의 커피에 코 박지 마!',
    '하루 스무 블록. 다리가 개들보다 먼저 늙는다.',
    '주인들은 사진을 원해. 자, 웃어—{dog}, 혀 좀 넣고.',
    '한 바퀴만 더 돌자. 오늘 다들 기운이 넘치네.',
    '얘는 간식 하루 두 개. 주인이 봉지에 남은 걸 세어 봐.',
    '다람쥐 보이면 줄 꽉 잡아야 돼. 셋이 한꺼번에 튀거든.',
    '눈 오는 날엔 신발을 신겨. 네 발에 신기는 데만 이십 분.',
    '{dog}, 거기 앉지 마. 거긴 어제 누가 토한 자리야.',
    '비 오는 날 젖은 개 여섯 마리를 태운 엘리베이터 냄새, 상상해 봤어?',
  ],
  proTalk: [
    '개 산책 십이 년째. 이 동네 문지기들 이름은 다 몰라도 개 이름은 다 알아.',
    '여섯 마리가 한계야. 일곱 마리째부터는 개가 날 산책시키거든.',
    '줄을 손목에 감으면 안 돼. 다람쥐 한 마리에 어깨 빠진 사람 봤어.',
    '제일 비싼 개가 제일 말을 안 들어. 법칙이야.',
    '비 오는 날도 와. 개들은 날씨를 몰라. 아니, 알아도 상관 안 해.',
    '주인들은 날 몰라도 개들은 내 발소리를 먼저 알아. 문 앞에서 벌써 울어.',
    '시간당 받냐고? 개 한 마리당이야. 그래서 여섯 마리.',
    '겨울엔 소금 뿌린 길은 피해. 발바닥이 다 갈라지거든.',
  ],
  proLook: '허리에 비닐봉투 두루마리와 간식 주머니를 찼다. 줄 여럿을 한 손에 감아쥔 손이 굳은살투성이다.',
  tangleSay: [
    '아, 또 엉켰다. {dog}가 다른 애 둘레를 세 바퀴 돌았어.',
    '다들 앉아! 앉으라고! …아무도 안 앉네.',
    '줄 여섯 개가 하나가 됐어. 이건 거의 예술이야.',
    '움직이지 마, 움직이면 더 꼬여.',
    '{dog}, 네가 범인인 거 다 알아.',
    '누가 손 하나만 빌려줘요…',
  ],
  tangleThanks: [
    '됐다! 손 하나 더 있으니까 금방이네. 이거, 커피값이라도.',
    '고마워요. 다음에 이 공원에서 마주치면 {dog}가 먼저 알아볼 거예요. 이건 받아 둬요.',
    '살았다. 저번엔 혼자 풀다가 십오 분 걸렸어요. 작은 성의예요.',
    '개 키워 봤죠? 잡는 손이 다르네. 고마워요, 이거.',
  ],
  tangleSelf: ['휴, 겨우 풀었다. 다들 줄 서. 출발.', '풀렸다! {dog}, 넌 오늘 간식 반 개.', '다음부턴 줄 색깔을 다 다르게 할 거야.'],
  lostShout: ['{dog}! {dog}! 이리 와!', '누가 저 개 좀 잡아 줘요! 이름은 {dog}예요!', '{dog}, 간식! 간식 있다니까!', '목줄이 쑥 빠졌어… 주인한테 뭐라고 하지.', '{dog}! 찻길 쪽으로 가지 마!', '저 녀석 잡아 주면 사례할게요!'],
  lostTalk: '{dog}가 목줄을 빠져나가 도망쳤어요! 저쪽으로 갔어요. 데려와 주면 꼭 사례할게요.',
  lostBack: ['{dog}! 이 녀석… 정말 고마워요. 이건 진심이에요, 받아요.', '세상에, 데려왔네요. 주인한테 말 안 해도 되겠다. 고마워요!', '{dog}, 너 오늘 간식 없어. …아니, 있어. 고마워요, 정말.'],
  lostSelf: ['{dog}! 혼자 돌아왔네… 심장 떨어지는 줄 알았다.', '돌아왔다. 다음엔 목줄 한 칸 더 조일게. 약속.'],
  dogBark: ['멍!', '왈왈!', '(엉덩이 냄새를 맡는다)', '(공을 물고 신나게 달린다)', '(땅을 판다)', '(제자리에서 빙글빙글 돈다)', '(물그릇에 코를 박는다)', '(다른 개와 엉켜 뒹군다)', '끼잉…', '(기지개를 쭉 켠다)', '(꼬리가 보이지 않을 만큼 흔든다)', '(철책 너머 다람쥐를 노려본다)'],
  dogLook: ['{dog}. 목걸이 이름표가 걸을 때마다 달랑거린다.', '{dog}. 발톱을 갓 깎았는지 걸음이 조심스럽다.', '{dog}. 귀 한쪽만 서 있다. 원래 그런 모양이다.', '{dog}. 털이 막 미용한 듯 반질반질하다.', '{dog}. 혀를 반쯤 내밀고 세상을 다 가진 얼굴이다.', '{dog}. 꼬리 끝 털만 하얗다.'],
  dogTalk: ['(손 냄새를 맡더니 꼬리를 흔든다)', '(배를 보이며 벌렁 눕는다)', '(앞발을 내민다. 악수인가 보다)', '(간식이 없는 걸 알고 실망한 눈치다)', '(손을 핥는다)', '(고개를 갸웃한다)'],
  looseBark: ['왈!', '(냄새를 쫓아 지그재그로 달린다)', '(잡힐 듯 말 듯 거리를 둔다)', '(소화전 앞에서 멈춘다)', '(뒤를 돌아보며 꼬리를 흔든다)'],
  followStart: ['(코를 킁킁대더니 졸졸 따라온다)', '(신나서 내 다리 둘레를 한 바퀴 돌고 따라온다)'],
  ownerSay: [
    '{dog}! 그건 네 공 아니야!',
    '얘가 원래 사회성이 좋은데 오늘은 좀 예민하네요.',
    '여기도 서열이 있어요. 저기 제일 작은 애가 대장이에요.',
    '아침 일곱 시가 제일 붐벼요. 출근 전 개들의 조회 시간.',
    '이 동네 사람 이름은 몰라도 개 이름은 다 알아요.',
    '저 집 개는 생일 파티를 해요. 케이크도 있어요, 진짜로.',
    '공 열 번 던지면 나는 지치고 쟤는 이제 시작이에요.',
    '{dog}, 진흙은 안 돼! 오늘 목욕 예약 없어!',
    '개 놀이터엔 규칙이 있어요. 장난감은 같이, 싸움은 금지, 주인은 휴대폰 금지… 마지막 건 아무도 안 지켜요.',
    '{dog}, 그 개 엉덩이는 이제 충분히 알잖아.',
    '겨울엔 저 물그릇이 얼어요. 누가 아침마다 깨 놓더라고요.',
    '여기서 만나서 결혼한 커플도 있어요. 개들이 먼저 친해졌대요.',
  ],
  ownerTalk: [
    '제 개요? 저기 {dog}. 구조된 애예요. 처음엔 사람 손만 봐도 떨었어요.',
    '이 동네에 개 놀이터가 생기고 나서야 이웃이 생겼어요.',
    '개 키우세요? 키우면 하루가 개 시간으로 돌아가요. 그게 나쁘지 않아요.',
    '여길 소형견 쪽, 대형견 쪽으로 나누자는 말이 해마다 나와요. 해마다 흐지부지.',
    '우리 {dog}는 저 물그릇에서만 물을 마셔요. 집에선 안 마셔요. 왜인지 몰라요.',
    '아침에 여기 안 오면 하루가 시작이 안 돼요. 저도, 쟤도.',
  ],
  ownerLook: ['목에 개 그림이 그려진 머플러를 둘렀다. 주머니가 간식으로 불룩하다.', '한 손엔 커피, 한 손엔 침 범벅이 된 공.', '외투 소매에 개털이 잔뜩 붙어 있다. 신경 쓰는 눈치가 아니다.'],
};

const th: T195 = {
  roomBtn: 'ดูทั้งหมด',
  names: { pro: 'คนรับจ้างพาหมาเดิน', owner: 'เจ้าของหมา' },
  subs: { pro: 'กำสายจูงหมาหลายตัวไว้ในมือเดียว', owner: 'คนที่พาหมามาสนาม', run: 'หมาในสนาม', leash: 'หมาที่กำลังเดินเล่น', loose: 'หมาที่หลุดสาย', follow: 'หมาที่เดินตามฉัน' },
  dogNames: ['บิสกิต', 'ลูน่า', 'แม็กซ์', 'เบลล่า', 'ชาร์ลี', 'คูเปอร์', 'เดซี่', 'พิกเคิล', 'วาฟเฟิล', 'โอลีฟ', 'บัสเตอร์', 'วินสตัน', 'โรซี่', 'เบลีย์', 'โดนัท'],
  proSay: [
    '{dog} นั่นไม่ใช่พิซซ่า คายออกมา',
    'ซ้าย ซ้าย! ไปทางซ้ายพร้อมกัน!',
    'หกตัวก็ต้องมีถุงหกใบ วันนี้พกมาห้าใบ จบเห่',
    'หมาย่านนี้ตารางแน่นกว่าฉันอีก บางตัวมีเรียนว่ายน้ำด้วย',
    '{dog} กระรอกมันไม่ได้ชอบแกหรอก จริง ๆ นะ',
    'อย่าดึงสาย เรากำลังไปทางเดียวกันอยู่แล้ว',
    'หมาเพนต์เฮาส์พอเจอหัวดับเพลิงก็เหมือนกันหมดแหละ',
    '{dog}! อย่าเอาจมูกไปจุ่มกาแฟคนอื่น!',
    'วันละยี่สิบบล็อก ขาฉันจะแก่ก่อนหมาพวกนี้',
    'เจ้าของอยากได้รูป ยิ้มหน่อย—{dog} เก็บลิ้นด้วย',
    'อีกรอบเดียวนะ วันนี้ทุกตัวพลังเหลือเฟือ',
    'ตัวนี้ได้ขนมวันละสองชิ้น เจ้าของนับขนมที่เหลือในถุงด้วย',
    'เห็นกระรอกเมื่อไหร่ต้องจับสายแน่น ๆ สามตัวพุ่งพร้อมกัน',
    'วันหิมะตกต้องใส่รองเท้าให้ สี่ขาใช้เวลายี่สิบนาที',
    '{dog} อย่านั่งตรงนั้น เมื่อวานมีคนอ้วกไว้',
    'ลองนึกกลิ่นลิฟต์ที่มีหมาเปียกฝนหกตัวดูสิ',
  ],
  proTalk: [
    'พาหมาเดินมาสิบสองปีแล้ว ชื่อยามตึกแถวนี้จำไม่ได้หรอก แต่ชื่อหมาจำได้หมด',
    'หกตัวคือขีดจำกัด ตัวที่เจ็ดเมื่อไหร่ หมาจะพาฉันเดินแทน',
    'ห้ามพันสายไว้ที่ข้อมือ เคยเห็นคนไหล่หลุดเพราะกระรอกตัวเดียว',
    'หมาที่แพงที่สุดคือตัวที่ดื้อที่สุด เป็นกฎธรรมชาติ',
    'ฝนตกก็มา หมาไม่รู้จักสภาพอากาศ หรือรู้แต่ไม่สน',
    'เจ้าของอาจจำหน้าฉันไม่ได้ แต่หมาจำเสียงเท้าฉันได้ก่อน ร้องตั้งแต่หน้าประตู',
    'คิดรายชั่วโมงเหรอ คิดต่อตัวต่างหาก เลยต้องหกตัว',
    'หน้าหนาวเลี่ยงทางที่โรยเกลือ อุ้งเท้าแตกหมด',
  ],
  proLook: 'ที่เอวห้อยม้วนถุงพลาสติกกับกระเป๋าขนม มือที่กำสายจูงหลายเส้นไว้ด้วยกันด้านไปทั้งมือ',
  tangleSay: [
    'เอาอีกแล้ว พันกันอีกแล้ว {dog} วิ่งวนรอบตัวอื่นไปสามรอบ',
    'นั่ง! ทุกตัวนั่ง! …ไม่มีใครนั่งสักตัว',
    'สายหกเส้นกลายเป็นเส้นเดียว นี่มันงานศิลปะชัด ๆ',
    'อย่าขยับ ขยับแล้วยิ่งพัน',
    '{dog} รู้นะว่าแกเป็นตัวการ',
    'ใครก็ได้มาช่วยหน่อย…',
  ],
  tangleThanks: [
    'เสร็จแล้ว! มีมือเพิ่มอีกข้างก็เร็วเลย นี่ เอาไปเป็นค่ากาแฟนะ',
    'ขอบคุณนะ ครั้งหน้าเจอกันในสวน {dog} จะจำได้ก่อนเลย รับไว้เถอะ',
    'รอดแล้ว ครั้งก่อนแกะคนเดียวสิบห้านาที น้ำใจเล็ก ๆ น้อย ๆ นะ',
    'เคยเลี้ยงหมาใช่ไหม จับเป็นเลย ขอบคุณนะ นี่สำหรับคุณ',
  ],
  tangleSelf: ['เฮ้อ แกะออกจนได้ เข้าแถว ออกเดิน', 'หลุดแล้ว! {dog} วันนี้ได้ขนมครึ่งชิ้นพอ', 'คราวหน้าจะใช้สายคนละสีให้หมดเลย'],
  lostShout: ['{dog}! {dog}! มานี่!', 'ช่วยจับหมาตัวนั้นที! ชื่อ {dog}!', '{dog} ขนม! มีขนมนะ!', 'ปลอกคอหลุดออกไปเลย… จะบอกเจ้าของว่ายังไงดี', '{dog}! อย่าไปทางถนน!', 'ใครจับมันได้ ฉันมีรางวัลให้!'],
  lostTalk: '{dog} หลุดปลอกคอวิ่งหนีไปแล้ว! ไปทางโน้น ถ้าพากลับมาได้ จะตอบแทนแน่นอน',
  lostBack: ['{dog}! เจ้าตัวดี… ขอบคุณจริง ๆ นี่จากใจเลย รับไว้นะ', 'ตายแล้ว พากลับมาได้ ไม่ต้องบอกเจ้าของแล้ว ขอบคุณมาก!', '{dog} วันนี้ไม่มีขนม …เอ้ย มีก็ได้ ขอบคุณจริง ๆ'],
  lostSelf: ['{dog}! กลับมาเองเลย… ใจหายใจคว่ำหมด', 'กลับมาแล้ว คราวหน้าจะรัดปลอกคอให้แน่นขึ้นอีกรู สัญญา'],
  dogBark: ['โฮ่ง!', 'บ๊อก ๆ!', '(ดมก้นตัวอื่น)', '(คาบลูกบอลวิ่งอย่างดีใจ)', '(ขุดดิน)', '(หมุนตัวเป็นวงกลม)', '(จุ่มจมูกลงชามน้ำ)', '(กลิ้งเล่นกับหมาตัวอื่น)', 'งี้ด…', '(บิดขี้เกียจยาว ๆ)', '(ส่ายหางจนมองไม่เห็นหาง)', '(จ้องกระรอกนอกรั้ว)'],
  dogLook: ['{dog} ป้ายชื่อที่ปลอกคอแกว่งไปมาทุกก้าว', '{dog} เพิ่งตัดเล็บมามั้ง เดินระวังตัวเชียว', '{dog} หูตั้งอยู่ข้างเดียว เป็นทรงแบบนั้นมาแต่แรก', '{dog} ขนเงาวับเหมือนเพิ่งออกจากร้านตัดขน', '{dog} แลบลิ้นครึ่งหนึ่ง หน้าเหมือนได้ครองโลก', '{dog} ขนปลายหางขาวอยู่แค่ตรงนั้น'],
  dogTalk: ['(ดมมือแล้วส่ายหาง)', '(นอนหงายโชว์พุง)', '(ยื่นขาหน้ามา คงจะขอจับมือ)', '(รู้ว่าไม่มีขนมเลยทำหน้าผิดหวัง)', '(เลียมือ)', '(เอียงคอ)'],
  looseBark: ['โฮ่ง!', '(วิ่งซิกแซกตามกลิ่น)', '(วิ่งห่างออกไปแค่เอื้อม จวนจะจับได้อยู่แล้วเชียว)', '(หยุดตรงหน้าหัวดับเพลิง)', '(หันมามองแล้วส่ายหาง)'],
  followStart: ['(ดมฟุดฟิดแล้วเดินตามต้อย ๆ)', '(ดีใจวิ่งวนรอบขาหนึ่งรอบแล้วเดินตาม)'],
  ownerSay: [
    '{dog}! นั่นไม่ใช่ลูกบอลของแก!',
    'ปกติมันเข้ากับตัวอื่นง่ายนะ วันนี้หงุดหงิดนิดหน่อย',
    'ที่นี่ก็มีลำดับชั้นนะ ตัวเล็กสุดตรงโน้นคือหัวหน้า',
    'เจ็ดโมงเช้าคนเยอะสุด เป็นเวลาเข้าแถวตอนเช้าของหมาก่อนเจ้าของไปทำงาน',
    'ชื่อคนแถวนี้ไม่รู้หรอก แต่ชื่อหมารู้หมด',
    'หมาบ้านนั้นจัดปาร์ตี้วันเกิดด้วย มีเค้กจริง ๆ นะ',
    'โยนบอลสิบครั้ง ฉันหมดแรง มันเพิ่งเริ่ม',
    '{dog} ห้ามลงโคลน! วันนี้ไม่ได้จองอาบน้ำไว้!',
    'สนามหมามีกฎนะ ของเล่นต้องแบ่งกัน ห้ามกัดกัน เจ้าของห้ามเล่นมือถือ… ข้อสุดท้ายไม่มีใครทำตาม',
    '{dog} ก้นหมาตัวนั้นแกรู้จักดีพอแล้วมั้ง',
    'หน้าหนาวน้ำในชามนั่นจะแข็ง มีใครสักคนมาทุบน้ำแข็งให้ทุกเช้า',
    'มีคู่ที่เจอกันที่นี่แล้วแต่งงานกันด้วย หมาสนิทกันก่อน',
  ],
  ownerTalk: [
    'หมาฉันเหรอ {dog} ตรงโน้น เป็นหมาที่ช่วยมา ตอนแรกเห็นมือคนก็สั่นแล้ว',
    'พอมีสนามหมาแถวนี้ ฉันถึงได้มีเพื่อนบ้าน',
    'เลี้ยงหมาไหม พอเลี้ยงแล้ววันหนึ่งจะหมุนตามเวลาของหมา แต่ก็ไม่เลวนะ',
    'ทุกปีมีคนเสนอให้แยกโซนหมาเล็กหมาใหญ่ ทุกปีก็เงียบหายไป',
    '{dog} ของฉันกินน้ำแค่จากชามนั้น ที่บ้านไม่กิน ไม่รู้ทำไม',
    'เช้าไหนไม่ได้มาที่นี่ วันนั้นไม่เริ่มสักที ทั้งฉันทั้งมัน',
  ],
  ownerLook: ['พันผ้าพันคอลายหมา กระเป๋าตุงไปด้วยขนม', 'มือหนึ่งถือกาแฟ อีกมือถือลูกบอลเปียกน้ำลาย', 'แขนเสื้อโค้ทมีขนหมาติดเต็มไปหมด ดูไม่สนใจเลย'],
};

const en: T195 = {
  roomBtn: 'View all',
  names: { pro: 'Dog walker', owner: 'Dog owner' },
  subs: { pro: 'Holding a fistful of leashes', owner: 'Out at the dog run', run: 'Dog at the run', leash: 'Out for a walk', loose: 'Off the leash', follow: 'Following you' },
  dogNames: ['Biscuit', 'Luna', 'Max', 'Bella', 'Charlie', 'Cooper', 'Daisy', 'Pickle', 'Waffles', 'Olive', 'Buster', 'Winston', 'Rosie', 'Bailey', 'Donut'],
  proSay: [
    '{dog}, that is not pizza. Drop it.',
    'Left, left! Everybody left!',
    'Six dogs, six bags. I brought five today. Pray for me.',
    'Dogs around here have busier schedules than I do. One of them takes swim lessons.',
    '{dog}, the squirrel doesn\'t like you. It really doesn\'t.',
    'Stop pulling. We\'re all going the same way.',
    'Penthouse dog or not, everybody\'s the same at a fire hydrant.',
    '{dog}! Get your nose out of that man\'s coffee!',
    'Twenty blocks a day. My knees will retire before these guys do.',
    'The owners want photos. Smile—{dog}, tongue in, please.',
    'One more lap. Everybody\'s got extra juice today.',
    'This one gets two treats a day. The owner counts what\'s left in the bag.',
    'See a squirrel, hold tight. Three of them launch at once.',
    'Snow days, they wear boots. Twenty minutes just to get four paws in.',
    '{dog}, don\'t sit there. Somebody threw up there yesterday.',
    'Can you imagine the smell of an elevator with six wet dogs in it on a rainy day?',
  ],
  proTalk: [
    'Twelve years walking dogs. I don\'t know the doormen\'s names, but I know every dog\'s.',
    'Six is my limit. From the seventh dog on, the dogs walk me.',
    'Never wrap the leash around your wrist. Saw a guy dislocate a shoulder over one squirrel.',
    'The most expensive dog is always the worst listener. It\'s a law of nature.',
    'I come in the rain too. Dogs don\'t know about weather. Or they know and don\'t care.',
    'The owners forget my face, but the dogs know my footsteps. They\'re crying at the door before I knock.',
    'Paid by the hour? Paid by the dog. Hence six.',
    'In winter, stay off the salted sidewalks. It cracks their paws.',
  ],
  proLook: 'A roll of poop bags and a treat pouch hang from the belt. The hand gripping all those leashes is covered in calluses.',
  tangleSay: [
    'Oh, tangled again. {dog} just did three laps around somebody.',
    'Sit! Everybody sit! …Nobody\'s sitting.',
    'Six leashes just became one. It\'s honestly kind of art.',
    'Don\'t move. Moving makes it worse.',
    '{dog}, I know it was you.',
    'Could somebody lend me a hand…',
  ],
  tangleThanks: [
    'Done! An extra pair of hands makes all the difference. Here—coffee\'s on me.',
    'Thanks. Next time you\'re in the park, {dog} will recognize you first. Take this.',
    'Lifesaver. Last time I untangled them alone it took fifteen minutes. Small thank-you.',
    'You\'ve had dogs, haven\'t you? You hold them right. Thanks—here.',
  ],
  tangleSelf: ['Phew, finally. Line up, everybody. Moving out.', 'Free! {dog}, you get half a treat today.', 'Next time every leash gets its own color.'],
  lostShout: ['{dog}! {dog}! Come here!', 'Somebody grab that dog! The name\'s {dog}!', '{dog}, treats! I have treats!', 'Slipped right out of the collar… what do I tell the owner.', '{dog}! Not toward the street!', 'Catch that one and I\'ll make it worth your while!'],
  lostTalk: '{dog} slipped the collar and bolted! Went that way. Bring the little runaway back and I\'ll make it worth your while.',
  lostBack: ['{dog}! You little… Thank you, truly. This is from the heart—take it.', 'You brought them back. Now I don\'t have to tell the owner. Thank you!', '{dog}, no treats for you today. …Fine, one. Thank you, really.'],
  lostSelf: ['{dog}! Came back on your own… my heart nearly stopped.', 'Back. Next time I tighten the collar a notch. Promise.'],
  dogBark: ['Woof!', 'Arf arf!', '(sniffs another dog\'s rear)', '(tears around with a ball in its mouth)', '(digs a hole)', '(spins in a circle)', '(plunges its nose into the water bowl)', '(rolls around with another dog)', 'Whine…', '(a long, luxurious stretch)', '(wags so hard the tail disappears)', '(glares at a squirrel past the fence)'],
  dogLook: ['{dog}. The name tag jingles with every step.', '{dog}. Nails freshly trimmed, judging by the careful steps.', '{dog}. One ear up, one down. Always been that way.', '{dog}. Coat gleaming like it just left the groomer.', '{dog}. Tongue half out, the face of someone who owns the world.', '{dog}. Only the tip of the tail is white.'],
  dogTalk: ['(sniffs your hand, then wags)', '(flops over to show its belly)', '(offers a paw—a handshake, apparently)', '(realizes you have no treats; visibly disappointed)', '(licks your hand)', '(tilts its head)'],
  looseBark: ['Woof!', '(zigzags after a scent)', '(stays just out of reach)', '(stops dead at a fire hydrant)', '(looks back at you and wags)'],
  followStart: ['(sniffs, then trots along behind you)', '(does a happy lap around your legs and follows)'],
  ownerSay: [
    '{dog}! That is not your ball!',
    'Usually so social. A little touchy today.',
    'There\'s a pecking order here too. The tiny one over there runs the place.',
    'Seven a.m. is rush hour. Morning roll call for the dogs before everyone goes to work.',
    'I don\'t know anyone\'s name around here, but I know every dog\'s.',
    'That dog has birthday parties. With cake. I\'m not kidding.',
    'Ten throws and I\'m done. That one\'s just getting started.',
    '{dog}, no mud! There\'s no bath booked today!',
    'Dog run rules: share the toys, no fighting, no phones for owners… nobody follows the last one.',
    '{dog}, you know that dog\'s rear well enough by now.',
    'In winter the water bowl freezes. Somebody comes and breaks the ice every morning.',
    'A couple met here and got married. The dogs became friends first.',
  ],
  ownerTalk: [
    'Mine? {dog}, over there. A rescue. Used to shake at the sight of a hand.',
    'I didn\'t have neighbors until this dog run opened.',
    'Got a dog? Once you do, your day runs on dog time. It\'s not bad.',
    'Every year someone proposes splitting it into small-dog and big-dog sides. Every year it fizzles.',
    'My {dog} only drinks from that bowl. Won\'t touch water at home. No idea why.',
    'If we don\'t come here in the morning, the day never starts. For either of us.',
  ],
  ownerLook: ['A scarf printed with little dogs. Pockets bulging with treats.', 'Coffee in one hand, a slobbery ball in the other.', 'Dog hair all over the coat sleeves. Doesn\'t seem to care.'],
};

export const X195: Record<Lang, T195> = { ko, th, en };
