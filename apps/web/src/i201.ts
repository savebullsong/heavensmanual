// 201차 글 (한국어 · 태국어 · 영어): 도시별 미스 황 인사 · 계약 뒤 안내와 무료 택시 · 사무실 단골 응대 · 노숙 계절 대사 · 하수구 악어 · 싸움을 피하는 행인
import type { Lang } from './i18n.ts';

type Season = 'winter' | 'spring' | 'summer' | 'autumn' | 'hot' | 'rain' | 'cool';
interface T201 {
  /** 미스 황 첫 마디 — 홍콩 · 파리 · 뉴욕 (서울 · 방콕은 원래 묶음) */
  hello: { hk: string[]; paris: string[]; nyc: string[] };
  /** 계약 직후 CENTRAUM 직원 */
  doneLines: string[]; taxiAsk: string; taxiYes: string; taxiNo: string; taxiGo: string;
  /** 사무실 단골 응대 */
  regularHi: string; opts: [string, string, string, string]; elsewhere: string;
  confirm: { take: string; extend: string; end: string; sell: string; bid: string; buy: string };
  endBack: string; endNoBack: string;
  /** 노숙 계절 대사 (어른 · 아이) */
  rough: Record<Season, string[]>; roughKid: Record<Season, string[]>;
  /** 하수구 흰 악어 — 말을 하지 않는다: 몸짓만 괄호 속 설명으로 (201차 다시) */
  gatorIdle: string[]; gatorFight: string[]; gatorHurt: string[];
  /** 싸움을 피하는 행인 — 필드 보스 · 무기 싸움 */
  panicBoss: string[]; panicArmed: string[];
  /** 게임 상품 진열 창 */
  gForm: { title: string; qty: string; price: string; cur: string; cash: string; note: string; tab: string; go: string; noteHint: string; cashHint: string; stock: string };
  qtyPh: string; qtyBad: string; buyOk2: string; pricePh: string;
  cabFurn: string; furnLine: string; furnBought: string;
  inTab: string; shopNoStaffMenu: string;
  /** 노전 값 · 노전으로 팔린 값 문자 · 노전이 모자람 · 사는 수량 */
  noteFmt: string; soldNote: string; poorNote: string; buyQty: string; pickNone: string; tabNone: string;
}

const KO: T201 = {
  hello: {
    hk: ['어서 오세요. 밖에 습하죠? 안은 조금 나아요.', '코즈웨이베이는 늘 사람이 넘쳐요. 여기 들어오면 숨 좀 돌려요.', '트램 종소리 들리죠? 저 소리가 나면 저녁이 와요.'],
    paris: ['어서 오세요. 파리 가게답게 문이 좀 무겁죠? 그래도 열리긴 해요.', '샹젤리제 바람이 차요. 들어오세요, 여긴 조금 따뜻해요.', '봉주르… 라고 해야 하나요. 아무튼 어서 오세요.'],
    nyc: ['어서 오세요. 바깥 사이렌 소리는 금방 익숙해져요.', '뉴욕은 다들 바빠요. 여기서만큼은 천천히 보세요.', '유니언스퀘어 체스 아저씨들이 또 싸우던데, 보셨어요?'],
  },
  doneLines: ['계약이 완료되었습니다. 임대물은 30일 동안 이용하실 수 있어요.', '계약 연장은 \'건물 관리\' 메뉴에서 하시거나, 이 사무실에 다시 오셔서 문의해 주시면 됩니다.'],
  taxiAsk: '계약하신 건물로 택시를 불러 드릴까요? 무료 서비스입니다.', taxiYes: '불러 주세요', taxiNo: '괜찮아요', taxiGo: 'CENTRAUM 택시로 계약하신 건물 앞까지 왔습니다.',
  regularHi: '안녕하세요, 고객님. 현재 {city}의 {n}번 건물을 임대 중이십니다. 어떤 걸 도와드릴까요?',
  opts: ['계약 관리', '임대 공간 보기', '약도 보기', '계약 안내'],
  elsewhere: '안녕하세요, 고객님. 현재 다른 도시 — {city}의 {n}번 건물을 임대 중이십니다. 어떤 걸 도와드릴까요?',
  confirm: { take: '계약', extend: '연장', end: '끝내기', sell: '매각', bid: '입찰', buy: '사기' },
  endBack: '계약을 끝냈습니다. 남은 기간만큼 깃털 {n}개를 돌려받았습니다.', endNoBack: '계약을 끝냈습니다.',
  rough: {
    winter: ['이 추위에 밖에서 자면 큰일 나요…', '영하라던데, 저 사람 괜찮나.', '핫팩이라도 하나 놓고 갈까.', '신문지로 이 추위를 버틴다고?', '입김이 저렇게 나는데…', '밤새 눈 온대요. 어디라도 들어가요.'],
    spring: ['밤엔 아직 쌀쌀한데.', '꽃 피는 계절에 길바닥이라니.', '황사 심한데 마스크라도 쓰지.'],
    summer: ['이 더위에 길바닥이라니.', '모기한테 다 뜯기겠다.', '물이라도 좀 마셔요.', '아스팔트가 아직 뜨거운데…'],
    autumn: ['바람 차요. 감기 걸려요.', '낙엽 덮고 자는 사람은 처음 보네.', '밤이 길어졌는데, 저기서 밤새는 건가.'],
    hot: ['이 땡볕에… 그늘로라도 가요.', '더위 먹겠다, 저 사람.', '얼음물 하나 사다 줄까.', '시멘트 바닥이 불판이에요.'],
    rain: ['곧 스콜 온대요. 처마 밑으로 가요.', '비 오면 저기 다 잠길 텐데.', '우산도 없이 저러고 자네.', '젖은 상자 위에서 자면 몸 상해요.'],
    cool: ['요즘 밤엔 좀 선선하죠. 그래도 길에서는…', '새벽엔 꽤 쌀쌀해요. 뭐라도 덮어요.'],
  },
  roughKid: {
    winter: ['엄마, 저 아저씨 춥겠다.', '눈사람 되면 어떡해?'], spring: ['아저씨 꽃구경하다 잠들었어?'], summer: ['엄마, 저 사람 더워서 자는 거야?'], autumn: ['낙엽 이불이다!'],
    hot: ['엄마, 바닥 뜨겁지 않아?'], rain: ['비 맞으면 감기 걸리는데…'], cool: ['저 사람 이불 없어?'],
  },
  gatorIdle: ['(악어가 하수구 냄새를 맡는다)', '(악어가 눈만 내놓고 지켜본다)', '(악어가 꼬리를 천천히 끈다)', '(악어가 맨홀 뚜껑 곁에 몸을 붙인다)', '(악어가 쉭 하고 숨을 내뱉는다)'],
  gatorFight: ['(악어가 노려본다)', '(악어가 이빨을 드러낸다)', '(악어가 몸을 낮춘다)', '(악어가 쉭쉭거린다)', '(악어가 꼬리로 바닥을 친다)'],
  gatorHurt: ['(악어의 비늘이 갈라졌다)', '(악어가 숨을 거칠게 몰아쉰다)', '(악어가 하수구 쪽으로 눈을 돌린다)'],
  panicBoss: ['꺄아악! 괴물이다!', '뛰어! 저리 가!', '경찰 불러! 아니, 군대를 불러!', '애들 데리고 도망가!', '저게 뭐야, 저게 뭐냐고!', '살려 주세요!'],
  panicArmed: ['칼이다! 피해!', '무기 들었어, 저리 가!', '싸움 났다, 비켜요!', '어머, 어머! 저쪽으로 가!', '휘말리면 끝이야, 돌아가!', '누가 경찰 좀 불러요!'],
  gForm: { title: '게임 상품 진열', qty: '수량', price: '한 개 값', cur: '받을 돈', cash: '현실 돈', note: '노전', tab: '분류', go: '진열하기', noteHint: '노전으로 팔린 값은 지옥 은행 통장으로 들어옵니다.', cashHint: '현실 돈으로 팔린 값은 이 도시 은행 통장으로 들어옵니다.', stock: '진열하면 보관 우리에서 빠지고, 내리면 남은 수량이 돌아옵니다. 팔리면 수수료 {fee}%를 뗍니다.' },
  qtyPh: '1 ~ {max}', qtyBad: '1부터 {max}까지 적어 주세요.', buyOk2: '사기', pricePh: '예: 1000',
  cabFurn: '가구점',
  furnLine: '건물 관리에서 설치하세요. 판매는 가구점을 이용하세요.', furnBought: '{item} — 샀다 (건물 관리에서 설치)',
  inTab: '보유 인테리어', shopNoStaffMenu: '가게 메뉴',
  noteFmt: '{n}닢', soldNote: '{shop}에서 {item} ×{q}이(가) 팔렸습니다. 수수료 {fee}%를 뺀 {n}이(가) 지옥 은행 통장에 들어왔습니다.', poorNote: '노전이 모자랍니다 (지갑과 지옥 은행을 합쳐 {have}).',
  buyQty: '몇 개를 살까요?', pickNone: '진열할 물건을 먼저 고르세요.', tabNone: '분류 없음',
};

const TH: T201 = {
  hello: {
    hk: ['ยินดีต้อนรับค่ะ ข้างนอกชื้นใช่ไหม ข้างในดีขึ้นหน่อย', 'คอสเวย์เบย์คนแน่นตลอด เข้ามาพักหายใจก่อน', 'ได้ยินเสียงกระดิ่งรถรางไหม ถ้าดังเมื่อไหร่ก็ใกล้ค่ำแล้ว'],
    paris: ['ยินดีต้อนรับ ประตูร้านปารีสหนักหน่อยนะ แต่ก็เปิดได้', 'ลมช็องเซลีเซหนาว เข้ามาก่อน ข้างในอุ่นกว่า', 'บงชูร์… ต้องพูดแบบนี้ไหมนะ ยังไงก็ยินดีต้อนรับ'],
    nyc: ['ยินดีต้อนรับ เสียงไซเรนข้างนอกเดี๋ยวก็ชิน', 'นิวยอร์กใคร ๆ ก็รีบ อยู่ที่นี่ค่อย ๆ ดูได้', 'ลุงหมากรุกที่ยูเนียนสแควร์ทะเลาะกันอีกแล้ว เห็นไหม'],
  },
  doneLines: ['ทำสัญญาเรียบร้อยแล้ว ใช้พื้นที่เช่าได้ 30 วัน', 'ต่อสัญญาได้ที่เมนู \'จัดการอาคาร\' หรือแวะมาที่สำนักงานนี้อีกครั้ง'],
  taxiAsk: 'ให้เรียกแท็กซี่ไปที่อาคารที่เช่าไหมคะ บริการฟรีค่ะ', taxiYes: 'เรียกเลย', taxiNo: 'ไม่เป็นไร', taxiGo: 'แท็กซี่ CENTRAUM พามาถึงหน้าอาคารที่เช่าแล้ว',
  regularHi: 'สวัสดีค่ะคุณลูกค้า ตอนนี้คุณเช่าอาคารหมายเลข {n} ใน{city} อยู่ ให้ช่วยอะไรดีคะ',
  opts: ['จัดการสัญญา', 'ดูพื้นที่เช่า', 'ดูแผนที่', 'เงื่อนไขสัญญา'],
  elsewhere: 'สวัสดีค่ะคุณลูกค้า ตอนนี้คุณเช่าอาคารหมายเลข {n} ใน{city} (อีกเมืองหนึ่ง) ให้ช่วยอะไรดีคะ',
  confirm: { take: 'ทำสัญญา', extend: 'ต่อสัญญา', end: 'ยกเลิก', sell: 'ขาย', bid: 'ประมูล', buy: 'ซื้อ' },
  endBack: 'ยกเลิกสัญญาแล้ว ได้คืนขนนก {n} อันตามวันที่เหลือ', endNoBack: 'ยกเลิกสัญญาแล้ว',
  rough: {
    winter: ['หนาวขนาดนี้ นอนข้างนอกอันตรายนะ…', 'ว่ากันว่าคืนนี้ติดลบ เขาไม่เป็นไรใช่ไหม', 'วางถุงร้อนไว้ให้สักอันดีไหม', 'กระดาษหนังสือพิมพ์กันหนาวได้เหรอ', 'ลมหายใจเป็นไอขนาดนั้นเลย…', 'เขาว่าหิมะจะตกทั้งคืนนะ หาที่หลบเข้าไปข้างในเถอะ'],
    spring: ['กลางคืนยังเย็นอยู่นะ', 'ฤดูดอกไม้บานแต่นอนข้างถนน', 'ฝุ่นทรายหนักขนาดนี้ อย่างน้อยก็น่าจะใส่หน้ากากสักหน่อย'],
    summer: ['ร้อนขนาดนี้ยังนอนข้างถนน', 'ยุงกัดแย่เลย', 'ดื่มน้ำหน่อยนะ', 'พื้นยางมะตอยยังร้อนอยู่เลย…'],
    autumn: ['ลมเย็นแล้ว ระวังเป็นหวัด', 'ห่มใบไม้นอนเลยเหรอ', 'ช่วงนี้กลางคืนยาวขึ้น จะนอนอยู่ตรงนั้นทั้งคืนเลยเหรอ'],
    hot: ['แดดขนาดนี้ ไปหลบร่มก่อน', 'เดี๋ยวก็เป็นลมแดดหรอก', 'ซื้อน้ำเย็นให้สักขวดไหม', 'พื้นปูนร้อนเหมือนกระทะ'],
    rain: ['ฝนจะตกหนักแล้ว ไปหลบใต้ชายคา', 'ฝนตกเดี๋ยวตรงนั้นน้ำท่วม', 'ไม่มีร่มยังนอนอยู่ได้', 'นอนบนกล่องเปียก ๆ แบบนั้นเดี๋ยวก็ไม่สบายหรอก'],
    cool: ['ช่วงนี้กลางคืนเย็นสบาย แต่นอนข้างถนนก็…', 'เช้ามืดหนาวพอสมควร ห่มอะไรหน่อย'],
  },
  roughKid: {
    winter: ['แม่ คุณลุงคนนั้นหนาวแน่เลย', 'ถ้าเขากลายเป็นตุ๊กตาหิมะขึ้นมาล่ะ?'], spring: ['คุณลุงหลับตอนดูดอกไม้เหรอ'], summer: ['แม่ เขาร้อนจนหลับเหรอ'], autumn: ['ผ้าห่มใบไม้!'],
    hot: ['แม่ พื้นไม่ร้อนเหรอ'], rain: ['โดนฝนเดี๋ยวก็ไม่สบาย'], cool: ['เขาไม่มีผ้าห่มเหรอ'],
  },
  gatorIdle: ['(จระเข้ดมกลิ่นท่อระบายน้ำ)', '(จระเข้โผล่แค่ตาเฝ้ามอง)', '(จระเข้ลากหางช้า ๆ)', '(จระเข้แนบตัวข้างฝาท่อ)', '(จระเข้พ่นลมฟู่)'],
  gatorFight: ['(จระเข้จ้องเขม็ง)', '(จระเข้แยกเขี้ยว)', '(จระเข้ย่อตัวต่ำ)', '(จระเข้ขู่ฟู่ ๆ)', '(จระเข้ฟาดหางกับพื้น)'],
  gatorHurt: ['(เกล็ดจระเข้แตก)', '(จระเข้หอบหายใจแรง)', '(จระเข้หันไปมองทางท่อ)'],
  panicBoss: ['กรี๊ด! สัตว์ประหลาด!', 'วิ่ง! หนีไป!', 'เรียกตำรวจ! ไม่สิ เรียกทหาร!', 'พาเด็ก ๆ หนีไป!', 'นั่นมันอะไรน่ะ!', 'ช่วยด้วย!'],
  panicArmed: ['มีด! หลบไป!', 'มีอาวุธ ถอยไป!', 'ตีกันแล้ว หลีกหน่อย!', 'ตายแล้ว ไปทางนั้น!', 'โดนลูกหลงตายแน่ อ้อมไป!', 'ใครก็ได้เรียกตำรวจ!'],
  gForm: { title: 'วางสินค้าในเกม', qty: 'จำนวน', price: 'ราคาต่อชิ้น', cur: 'รับเป็น', cash: 'เงินโลกจริง', note: 'โอบอล', tab: 'หมวด', go: 'วางขาย', noteHint: 'ขายได้เป็นโอบอล เงินเข้าบัญชีธนาคารนรก', cashHint: 'ยอดขายที่เป็นเงินโลกจริงจะเข้าบัญชีธนาคารของคุณในเมืองนี้', stock: 'วางขายแล้วของจะออกจากกรงเก็บของ ถ้าเอาลงจะคืนจำนวนที่เหลือ เมื่อขายได้หักค่าธรรมเนียม {fee}%' },
  qtyPh: '1 ~ {max}', qtyBad: 'ใส่ตั้งแต่ 1 ถึง {max}', buyOk2: 'ซื้อ', pricePh: 'เช่น 1000',
  cabFurn: 'ร้านเฟอร์นิเจอร์',
  furnLine: 'ติดตั้งได้ที่การจัดการอาคาร ขายคืนได้ที่ร้านเฟอร์นิเจอร์', furnBought: '{item} — ซื้อแล้ว (ติดตั้งที่การจัดการอาคาร)',
  inTab: 'ของตกแต่งที่มี', shopNoStaffMenu: 'เมนูร้าน',
  noteFmt: '{n} โอบอล', soldNote: 'ขาย {item} ×{q} ที่ร้าน {shop} แล้ว หักค่าธรรมเนียม {fee}% เหลือ {n} เข้าบัญชีธนาคารนรก', poorNote: 'โอบอลไม่พอ (รวมกระเป๋าและธนาคารนรก {have})',
  buyQty: 'จะซื้อกี่ชิ้น', pickNone: 'เลือกของที่จะวางขายก่อน', tabNone: 'ไม่มีหมวด',
};

const EN: T201 = {
  hello: {
    hk: ['Welcome. Humid out there? It\'s a little better inside.', 'Causeway Bay is always packed. Catch your breath in here.', 'Hear the tram bell? When it rings like that, evening\'s coming.'],
    paris: ['Welcome. The door\'s a bit heavy — very Parisian. It does open, though.', 'That Champs-Élysées wind is cold. Come in, it\'s warmer here.', 'Bonjour… should I say that? Anyway, welcome.'],
    nyc: ['Welcome. You get used to the sirens fast.', 'Everyone in New York is in a hurry. Take your time in here.', 'The chess guys in Union Square are arguing again. Did you see?'],
  },
  doneLines: ['Your lease is complete. The space is yours for 30 days.', 'To extend, use the Buildings menu or come back to this office.'],
  taxiAsk: 'Shall I call you a taxi to your building? It\'s complimentary.', taxiYes: 'Yes, please', taxiNo: 'No, thanks', taxiGo: 'The CENTRAUM taxi dropped you in front of your building.',
  regularHi: 'Hello again. You are currently leasing building no. {n} in {city}. How can I help?',
  opts: ['Manage lease', 'See spaces', 'See the map', 'Lease terms'],
  elsewhere: 'Hello. You already lease a building in another city — no. {n} in {city}. How can I help?',
  confirm: { take: 'Lease', extend: 'Extend', end: 'End', sell: 'Sell', bid: 'Bid', buy: 'Buy' },
  endBack: 'Lease ended. {n} feathers were refunded for the remaining days.', endNoBack: 'Lease ended.',
  rough: {
    winter: ['It’s dangerous to sleep outside in this cold…', 'They said it\'d drop below zero tonight. Is he okay?', 'Should I leave a hand warmer?', 'Newspaper won\'t keep out this cold.', 'You can see every breath they take…', 'They say it’ll snow all night. Please find somewhere indoors.'],
    spring: ['Nights are still chilly.', 'Spring flowers out, and he\'s on the pavement.', 'With all this yellow dust in the air, they could at least wear a mask.'],
    summer: ['In this heat, on the sidewalk?', 'The mosquitoes will eat him alive.', 'At least drink some water.', 'The asphalt’s still hot…'],
    autumn: ['The wind\'s cold — you\'ll catch something.', 'First time I\'ve seen someone sleep under fallen leaves.', 'The nights are getting longer. Are they going to spend the whole night out there?'],
    hot: ['In this sun? Get in the shade.', 'He\'ll get heatstroke.', 'Should I buy him an iced water?', 'That concrete is a hotplate.'],
    rain: ['A storm\'s coming — get under the awning.', 'That spot floods when it rains.', 'No umbrella, and still asleep.', 'You’ll get sick sleeping on that wet cardboard.'],
    cool: ['Nights are cooler these days, but on the street…', 'Dawn gets chilly. Cover up with something.'],
  },
  roughKid: {
    winter: ['Mom, that man must be cold.', 'What if he turns into a snowman?'], spring: ['Did he fall asleep looking at flowers?'], summer: ['Mom, is he sleeping because it\'s hot?'], autumn: ['A leaf blanket!'],
    hot: ['Mom, isn\'t the ground hot?'], rain: ['He\'ll get sick in the rain…'], cool: ['Doesn\'t he have a blanket?'],
  },
  gatorIdle: ['(The gator sniffs at the drain)', '(The gator watches with only its eyes showing)', '(The gator drags its tail slowly)', '(The gator presses against a manhole cover)', '(The gator lets out a hiss)'],
  gatorFight: ['(The gator glares)', '(The gator bares its teeth)', '(The gator crouches low)', '(The gator hisses)', '(The gator slaps its tail on the ground)'],
  gatorHurt: ['(The gator\'s scales crack)', '(The gator breathes hard)', '(The gator eyes the drain)'],
  panicBoss: ['Aaah! A monster!', 'Run! Get away!', 'Call the police! No — call the army!', 'Grab the kids and run!', 'What is that thing?!', 'Help!'],
  panicArmed: ['A knife! Get back!', 'He\'s armed — move!', 'Fight! Out of the way!', 'Oh no, oh no! Go that way!', 'Don\'t get caught in it, go around!', 'Someone call the police!'],
  gForm: { title: 'List a game item', qty: 'Quantity', price: 'Price each', cur: 'Paid in', cash: 'Real-world currency', note: 'Obols', tab: 'Category', go: 'List it', noteHint: 'Sales in obols go to your Hell bank account.', cashHint: 'Proceeds in real-world currency go to your bank account in this city.', stock: 'Listed items leave your storage cage; unlisting returns what\'s left. Sales carry a {fee}% fee.' },
  qtyPh: '1 – {max}', qtyBad: 'Enter between 1 and {max}.', buyOk2: 'Buy', pricePh: 'e.g. 1000',
  cabFurn: 'Furniture store',
  furnLine: 'Install it from Buildings. To sell, use the furniture store.', furnBought: '{item} — bought (install it from Buildings)',
  inTab: 'Owned interior', shopNoStaffMenu: 'Shop menu',
  noteFmt: '{n} obols', soldNote: '{item} ×{q} sold at {shop}. {n} after the {fee}% fee went into your Hell bank account.', poorNote: 'Not enough obols (wallet and Hell bank together: {have}).',
  buyQty: 'How many?', pickNone: 'Pick an item to list first.', tabNone: 'No category',
};

export const X201: Record<Lang, T201> = { ko: KO, th: TH, en: EN };
export type { Season };

/** 201차: 방콕에서만 맞는 말(수쿰빗 · 소이 · 툭툭 · 바트 · 아속 …)을 다른 도시에서 걸러 낸다 — 뉴욕 우주새에서 수쿰빗 이야기를 하던 것 */
const BKK_RE = /수쿰빗|툭툭|아속|(^|[^바])나나|바트|소이|팟타이|쏨땀|BTS|방콕|สุขุมวิท|ตุ๊กตุ๊ก|อโศก|\d\s*บาท|ซอย|ผัดไทย|ส้มตำ|กรุงเทพ|Sukhumvit|tuk-?tuk|Asok|\bNana\b|\bbaht\b|\bsoi\b|pad thai|som tam|Bangkok/i;
export function localLines(lines: readonly string[] | undefined, city: string | undefined): string[] {
  if (!lines) return [];
  if (!city || city === 'bkk') return [...lines];
  return lines.filter((x) => !BKK_RE.test(x));
}
/** 201차: 방콕 거리 이름(수쿰빗)을 그 도시의 거리 이름으로 바꿔 읽는다 — 거를 수 없는 혼잣말(잠들 때의 속엣말)에 */
const STREET: Record<string, [string, string, string]> = { seoul: ['강남', 'คังนัม', 'Gangnam'], hk: ['코즈웨이베이', 'คอสเวย์เบย์', 'Causeway Bay'], paris: ['샹젤리제', 'ช็องเซลีเซ', 'the Champs-Élysées'], nyc: ['맨해튼', 'แมนแฮตตัน', 'Manhattan'] , dubai: ['마리나', 'มารีนา', 'the Marina'], baba: ['바바오요', 'บาบาโฮโย', 'Babahoyo'] };
export function localStreet(line: string, city: string | undefined): string {
  const s = city && city !== 'bkk' ? STREET[city] : null;
  return s ? line.replace(/수쿰빗/g, s[0]).replace(/สุขุมวิท/g, s[1]).replace(/on Sukhumvit/g, `in ${s[2]}`).replace(/Sukhumvit/g, s[2]) : line;
}
