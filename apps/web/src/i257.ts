/**
 * 257차 문구 — 권속: 주인이 자리를 비우면 지키겠다는 말 · 수면 메시지 · (아래로 이어짐: 경호원 · 환생 쇼핑 · 환생관)
 */
import type { Lang } from './i18n.ts';
import type { MercKind } from './feather173.ts';

export interface Tx257 {
  /** 주인이 자리를 비운 동안 권속이 가끔 (남의 화면에도) — 권속마다 말투 */
  famGuard: Record<MercKind, string[]>;
  /** 수면 메시지에 더하는 것 */
  sleep: string[];
  /** 경호원 · 조직원에게 말을 걸면 — 한마디 (종류마다) · 창의 줄 이름 */
  escSay: Record<'guard' | 'gdef' | 'ggun' | 'bat' | 'gun', string[]>;
  escFee: string; escHp: string; escPay: string; escPayAuto: string; escPayDays: string; escSure: string;
  /** 환생 쇼핑 (선업으로 다음 생에 지니고 가는 것) */
  perk: Record<'miracle' | 'contacts' | 'hotel' | 'speed' | 'notary' | 'healthy' | 'hp' | 'charm' | 'angel', { name: string; desc: string }>;
  shopTitle: string; /** {n} */ shopSub: string; /** {n} */ shopLeft: string; /** {a} */ shopGrant: string; shopOk: string; /** {n} */ shopCost: string; /** {n} */ shopHave: string; shopMax: string;
  angelSexAsk: string; angelM: string; angelF: string;
  /** 환생관의 말 */
  /** {g} {n} */ faithLine: string; statsLine: string; shopIntro: string; shopPoor: string; /** {list} */ shopBought: string; shopSkip: string;
  /** {d} {c} */ cashback: string; /** {a} */ cashbackToast: string; /** {c} */ carryCash: string;
  /** {g} {a} */ grant: string; grantNone: string;
  /** {list} */ bornWith: string; perkRow: string;
  angelTag: string; angelCome: string[]; angelFight: string[]; angelIdle: string[]; angelDown: string; angelBack: string; angelSay: string[];
  angelWork: string; angelWorkV: string; angelGuard: string; angelGuardV: string; angelStay: string; angelStayV: string;
  /** {n} */ miracleUsed: string; realSaved: string;
  /** {t} */ hotelDirect: string; hotelSleepAsk: string; hotelSleepGo: string; hotelWake: string[]; hotelOut: string;
  /** 지옥 특성 값 (파샤르) — {g} {m} {b} */ hellTierNote: string; hellTierRange: string;
}

const ko: Tx257 = {
  famGuard: {
    gate: [
      '주인은 잠깐 자리를 비웠어. 그동안 이 자리는 관문이야.',
      '한 발짝이라도 들이면 통행세는 창끝으로 받을게.',
      '깨우지 마. 내가 서 있잖아.',
      '돌아올 때까지 여기서 한 걸음도 안 물러나.',
      '주인의 짐에 손대 봐. 관문지기가 어떻게 막는지 보여 줄게.',
    ],
    ration: [
      '주인은 잠깐 나갔어. 그 사이 배급은 내가 나눠 줘. 아픈 쪽으로.',
      '빈자리라고 얕보지 마. 채찍은 남아 있거든.',
      '줄 서. 주인이 올 때까지는 내가 줄 맨 앞이야.',
      '건드리면 두 배로 갚아 줄게. 이자는 안 받아.',
      '심심하네. 누가 덤벼 주면 좋을 텐데.',
    ],
    acubus: [
      '주인이 잠깐 자리를 비웠어요. 그동안은 제가 지킬게요.',
      '조용히 지나가 주세요. 여기서 누가 쉬고 있어요.',
      '다치게 두지 않을게요. 돌아올 때까지요.',
      '날개를 펴 두었어요. 이 자리 위로는 아무것도 못 와요.',
      '기다리는 건 익숙해요. 천국에서도 오래 기다렸거든요.',
    ],
    magwi: [
      '주인은 잠깐 비웠어요. 저는 여기서 겨누고 있을게요.',
      '이 자리 다섯 걸음 안은 제 과녁이에요.',
      '화살은 넉넉해요. 돌아올 때까지는요.',
      '움직이지 마세요. 저도 쏘고 싶지 않거든요.',
      '빈자리를 노리는 그림자가 셋. 하나씩 세고 있어요.',
    ],
  },
  sleep: [
    '가까이 있는데 보고 싶어도 볼 수가 없네.',
    '널 안고 있는데 너는 느끼지도 못해.',
    '나는 어디론가 날아갈 거야. 그러면 너가 행복해질까.',
    '나는 여러 차례 죽은 듯한 기분이야. 잠드는 건 사실 일시적인 죽음 아닐까. 꿈은 오류투성이다.',
    '너가 고열에 시달릴 때 나는 일부러 너와 같은 고통을 느끼고 싶었어.',
    '모든 인연을 지우고 싶다.',
    '잠들 때가 가장 행복하지만 꿈을 꾸지 않았으면 좋겠어.',
    '나는 경계에서 살고 있고 꿈을 먹는다.',
    '나는 우주의 구원자가 될 거야.',
    '나는 우주의 쓰레기라고 불린다. 아무도 나를 사랑하지 않는다.',
    '나는 이 우주 최초의 돌연변이다.',
    '살기 위해 최선을 다했을 뿐이야.',
  ],
  escSay: {
    guard: ['맨손이지만 몸으로 막는 건 자신 있습니다.', '앞쪽은 제가 봅니다. 편하게 걸으십시오.', '수상한 사람이 다가오면 먼저 말씀드리겠습니다.', '오늘은 조용하네요. 그게 제일 좋습니다.'],
    gdef: ['진압봉은 마지막에 꺼냅니다. 아직은 아닙니다.', '반 걸음 뒤에 있습니다. 부르시면 바로.', '이 거리는 골목이 많습니다. 안쪽으로는 들어가지 마시죠.', '피곤해 보이십니다. 쉬실 땐 제가 문 앞에 서겠습니다.'],
    ggun: ['총은 맨 나중입니다. 그 전에 끝내겠습니다.', '오른쪽 지붕까지 봤습니다. 깨끗합니다.', '사람 많은 데선 제 앞으로 서 주십시오.', '탄은 넉넉합니다. 쓸 일이 없길 바랍니다.'],
    bat: ['뭐. 누구 손봐 줄 사람 있어?', '형님이 잘 모시라 했어. 그러니까 시키는 대로 해.', '배트는 말보다 빨라. 그건 알지?', '돈값은 해. 걱정 마.'],
    gun: ['쏘라면 쏘고, 말라면 말고.', '경찰 보이면 먼저 말해 줘. 나도 피곤한 건 싫어.', '형님 돈 받았으니까 끝까지는 있어 줄게.', '총 얘긴 밖에서 하지 마. 귀가 많아.'],
  },
  escFee: '일당', escHp: '몸 상태', escPay: '치르는 법', escPayAuto: '날마다 지갑에서', escPayDays: '미리 치름', escSure: '정말 해지',
  perk: {
    miracle: { name: '부활의 기적권', desc: '현실에서 쓰러지면 한 번, 그 자리에서 다시 일어난다. 스스로 목숨을 끊었거나 굶주림 · 물 · 병으로 떠난 때는 듣지 않는다.' },
    contacts: { name: '전생의 연락처', desc: '지난 생의 전화번호와 문자를 그대로 지닌 채 태어난다. 흐릿한 기억이 휴대전화만은 비껴간다.' },
    hotel: { name: '특급호텔 장기 투숙권', desc: '윤회력 1년 동안, 어느 도시든 특급호텔에 들어서면 프런트를 지나 곧장 내 객실로. 잠은 공짜다.' },
    speed: { name: '가벼운 걸음', desc: '이번 생 내내 걷고 달리는 빠르기 +2%.' },
    notary: { name: '하늘의 공증서', desc: '현실 통장에 붙는 윤회 상속세(하계국 5%)를 면제받는다. 나라의 상속세는 그대로.' },
    healthy: { name: '튼튼한 몸', desc: '윤회력 1년 동안 감기 · 더위먹음 · 과로에 걸리지 않는다.' },
    hp: { name: '단단한 몸', desc: '타고난 생명력 +100.' },
    charm: { name: '치명적인 매력', desc: '치명타율이 10%에서 시작한다.' },
    angel: { name: '천사 비서', desc: '천사가 사람의 모습으로 내려와 비서가 된다. 함께 일하면 일당 2배 · 곁을 지키되 먼저 치지 않는다 · 쓰러지면 윤회력 하루 뒤 돌아온다. 내가 죽을 때까지 곁에 있다.' },
  },
  shopTitle: '선업으로 꾸리는 다음 생', shopSub: '쓰지 않은 선업은 5점마다 1달러씩 환생 지원금이 됩니다. (지금 선업 {n})',
  shopLeft: '남은 선업 {n}', shopGrant: '지원금 {a}', shopOk: '이대로 정하기', shopCost: '선업 {n}', shopHave: '{n}장', shopMax: '다 골랐다',
  angelSexAsk: '어떤 모습의 천사를 보낼까요?', angelM: '남천사', angelF: '여천사',
  faithLine: '지난 생의 선업이 {g}이니, 다음 몸은 신앙 {n} 눈금에서 시작합니다. 치명타가 조금 날카로워지고, 위험할 때 빛의 막이 한 대를 막아 주고, 죽을 고비를 넘기거나 다시 일어서기도 하지요.',
  statsLine: '천국에서 내려가는 몸은 힘 · 민첩 · 생명력이 모두 6 이상, 타고난 체력은 950 이상으로 빚어 보냅니다.',
  shopIntro: '내려가기 전에, 선업으로 다음 생을 조금 덜 춥게 꾸밀 수 있습니다. 쓰지 않은 선업은 지원금이 되고요.',
  shopPoor: '선업이 100에 못 미쳐 고를 것이 없네요. 남은 선업은 지원금으로 드리겠습니다.',
  shopBought: '{list}. 다음 생에 지니고 가도록 적어 두겠습니다.',
  shopSkip: '아무것도 고르지 않으셨군요. 선업은 모두 지원금으로 드리겠습니다.',
  cashback: '지난 생에 기부하신 {d} 가운데 10%, {c}를 기부 캐시백으로 돌려드립니다. 내려준 손은 빈손으로 두지 않는 게 이곳의 규칙이라서요.',
  cashbackToast: '기부 캐시백 {a} — 손에 쥐고 태어났다',
  carryCash: '기부 캐시백 {c}.',
  grant: '남은 선업 {g}. 5점마다 1달러씩, 환생 지원금 {a} — 내려가는 도시의 돈으로 쥐여 보냅니다.',
  grantNone: '지원금으로 바꿀 선업은 남지 않았습니다.',
  bornWith: '지니고 태어난 것 · {list}', perkRow: '지니고 태어난 것',
  angelTag: '천사 비서',
  angelCome: ['내려왔습니다. 오늘부터 당신의 비서입니다.', '날개는 접어 두었습니다. 일정은 제가 챙기겠습니다.', '구름 위에서 서류 정리를 하던 솜씨, 여기서 쓰겠습니다.', '정장이 아직 어색하네요. 곧 익숙해질 겁니다.'],
  angelFight: ['물러서 주세요. 먼저 손을 댄 건 저쪽입니다.', '이건 제가 막겠습니다.', '날개는 접었어도 힘은 그대로입니다.', '다치게 두지 않습니다. 그게 계약이니까요.'],
  angelIdle: ['오늘 일하시면 일당은 두 배가 될 겁니다.', '구름 위가 그립진 않아요. 여기도 나름 바쁘니까요.', '넥타이 매는 법은 사흘 걸려 배웠습니다.', '사람들이 바쁘게 걷는 이유를 조금 알 것 같습니다.', '쉬실 때는 제가 깨어 있겠습니다.', '이 도시는 소음이 기도처럼 쉬지 않네요.'],
  angelDown: '천사 비서가 쓰러졌다. 윤회력 하루 뒤 다시 내려온다.',
  angelBack: '천사 비서가 다시 내려왔다.',
  angelSay: ['오늘 일정은 다 머릿속에 있습니다.', '부르셨습니까. 저는 늘 반 걸음 뒤에 있습니다.', '아래는 생각보다 시끄럽고, 생각보다 따뜻하네요.', '당신이 다시 올라오는 날까지 곁에 있겠습니다.'],
  angelWork: '함께 일하면', angelWorkV: '일당 2배', angelGuard: '경호', angelGuardV: '먼저 치지 않음', angelStay: '곁에 머무는 때', angelStayV: '내가 죽을 때까지',
  miracleUsed: '부활의 기적권이 타올랐다. 다시 일어선다. (남은 기적권 {n})',
  realSaved: '죽을 고비에서 신앙이 붙들었다',
  hotelDirect: '프런트를 지나 곧장 객실로 올라왔다. (투숙권 {t} 남음)',
  hotelSleepAsk: '바람에 커튼이 흔들린다. 시트에서 햇볕 냄새가 난다. 잘까?', hotelSleepGo: '잔다',
  hotelWake: ['커튼 사이로 도시가 깨어난다. 몸이 가볍다.', '룸서비스 쟁반이 문 앞에 놓여 있었다. 커피가 아직 따뜻하다.', '창밖의 강이 반짝인다. 오래간만에 깊이 잤다.'],
  hotelOut: '특급호텔 투숙권이 끝났다. 이제 프런트에서 방을 잡아야 한다.',
  hellTierNote: '파샤르가 장부를 펼친다. 해로운 특성은 노전 {b}, 양날의 특성은 {m}, 이로운 특성은 {g}. 바치지 않으면 주사위가 정한다.',
  hellTierRange: '100,000~5,000,000',
};

const th: Tx257 = {
  famGuard: {
    gate: [
      'เจ้านายไม่อยู่สักพัก ระหว่างนี้ตรงนี้คือด่าน',
      'ก้าวเข้ามาสักก้าว ค่าผ่านทางฉันเก็บด้วยปลายหอก',
      'อย่าปลุกนะ ฉันยืนอยู่ตรงนี้แล้ว',
      'จนกว่าจะกลับมา ฉันไม่ถอยสักก้าว',
      'ลองแตะของของเจ้านายดูสิ จะได้เห็นว่าผู้เฝ้าด่านกั้นยังไง',
    ],
    ration: [
      'เจ้านายออกไปแป๊บ ระหว่างนี้ฉันแจกปันส่วนเอง ฝั่งที่เจ็บ',
      'อย่าดูถูกที่ว่างนะ แส้ยังอยู่',
      'เข้าแถวสิ จนกว่าเจ้านายจะกลับ ฉันคือหัวแถว',
      'แตะเมื่อไหร่ จ่ายคืนสองเท่า ไม่คิดดอก',
      'เบื่อจัง มีใครมาท้าสักคนก็ดี',
    ],
    acubus: [
      'เจ้านายไม่อยู่สักพักค่ะ ระหว่างนี้ฉันจะเฝ้าให้',
      'เดินผ่านเงียบ ๆ นะคะ มีคนพักอยู่ตรงนี้',
      'ฉันจะไม่ให้ใครทำร้ายค่ะ จนกว่าจะกลับมา',
      'กางปีกไว้แล้วค่ะ เหนือที่ตรงนี้ไม่มีอะไรผ่านได้',
      'ฉันชินกับการรอค่ะ บนสวรรค์ก็รอมานาน',
    ],
    magwi: [
      'เจ้านายไม่อยู่สักพักค่ะ ฉันจะเล็งรออยู่ตรงนี้',
      'ห้าก้าวรอบที่นี่คือเป้าของฉัน',
      'ลูกธนูยังพอค่ะ จนกว่าจะกลับมา',
      'อย่าขยับนะคะ ฉันเองก็ไม่อยากยิง',
      'มีเงาจ้องที่ว่างอยู่สาม ฉันนับทีละตัวอยู่',
    ],
  },
  sleep: [
    'อยู่ใกล้กันแท้ ๆ อยากเห็นหน้าก็มองไม่เห็น',
    'กอดเธออยู่ แต่เธอไม่รู้สึกเลย',
    'ฉันจะบินไปที่ไหนสักแห่ง แล้วเธอจะมีความสุขขึ้นไหม',
    'ฉันรู้สึกเหมือนตายมาหลายครั้ง การหลับอาจเป็นความตายชั่วคราว ความฝันเต็มไปด้วยข้อผิดพลาด',
    'ตอนที่เธอไข้ขึ้นสูง ฉันตั้งใจอยากเจ็บแบบเดียวกับเธอ',
    'อยากลบทุกสายสัมพันธ์ทิ้ง',
    'ตอนหลับคือตอนที่มีความสุขที่สุด แต่อยากให้ไม่ฝัน',
    'ฉันอยู่ที่รอยต่อ และกินความฝันเป็นอาหาร',
    'ฉันจะเป็นผู้กอบกู้จักรวาล',
    'ฉันถูกเรียกว่าขยะของจักรวาล ไม่มีใครรักฉัน',
    'ฉันคือการกลายพันธุ์ครั้งแรกของจักรวาลนี้',
    'ฉันแค่พยายามเต็มที่เพื่อมีชีวิตอยู่',
  ],
  escSay: {
    guard: ['มือเปล่าก็จริง แต่เรื่องเอาตัวบังผมมั่นใจครับ', 'ข้างหน้าผมดูเอง เดินสบาย ๆ ครับ', 'ถ้ามีคนน่าสงสัยเข้ามา ผมจะบอกก่อนครับ', 'วันนี้เงียบดีครับ แบบนี้ดีที่สุด'],
    gdef: ['กระบองจะหยิบเป็นอย่างสุดท้ายครับ ตอนนี้ยังไม่ถึง', 'ผมอยู่ข้างหลังครึ่งก้าว เรียกได้ทันทีครับ', 'ย่านนี้ซอยเยอะ อย่าเข้าไปลึกเลยครับ', 'ดูเหนื่อยนะครับ ตอนพักผมจะยืนเฝ้าหน้าประตูให้'],
    ggun: ['ปืนเป็นทางสุดท้ายครับ ผมจะจบก่อนถึงตอนนั้น', 'ดูไปถึงหลังคาฝั่งขวาแล้ว ปลอดภัยครับ', 'ที่คนเยอะ ขอให้ยืนหน้าผมครับ', 'กระสุนพอครับ หวังว่าจะไม่ต้องใช้'],
    bat: ['ว่าไง มีใครให้จัดการไหม', 'พี่ใหญ่สั่งให้ดูแลดี ๆ งั้นทำตามที่บอกนะ', 'ไม้เบสบอลเร็วกว่าคำพูด รู้ใช่ไหม', 'จ่ายมาแล้วก็ทำให้คุ้ม ไม่ต้องห่วง'],
    gun: ['สั่งยิงก็ยิง สั่งหยุดก็หยุด', 'เห็นตำรวจบอกก่อนนะ ฉันก็ไม่อยากวุ่นวาย', 'รับเงินพี่ใหญ่มาแล้ว อยู่ให้จนจบ', 'อย่าพูดเรื่องปืนข้างนอก หูเยอะ'],
  },
  escFee: 'ค่าจ้างรายวัน', escHp: 'สภาพร่างกาย', escPay: 'วิธีจ่าย', escPayAuto: 'จ่ายจากกระเป๋าทุกวัน', escPayDays: 'จ่ายล่วงหน้าแล้ว', escSure: 'ยืนยันยกเลิก',
  perk: {
    miracle: { name: 'บัตรปาฏิหาริย์คืนชีพ', desc: 'ล้มลงในโลกจริงได้ครั้งหนึ่ง แล้วลุกขึ้นใหม่ตรงนั้นเลย ใช้ไม่ได้ถ้าจบชีวิตตัวเอง อดอาหาร จมน้ำ หรือป่วยตาย' },
    contacts: { name: 'เบอร์ติดต่อจากชาติก่อน', desc: 'เกิดมาพร้อมเบอร์โทรและข้อความจากชาติก่อน ความทรงจำเลือนลางยกเว้นโทรศัพท์ไว้' },
    hotel: { name: 'บัตรพักโรงแรมหรูระยะยาว', desc: 'หนึ่งปีในวัฏจักร เข้าโรงแรมหรูเมืองไหนก็ได้ ผ่านเคาน์เตอร์ขึ้นห้องตัวเองทันที นอนฟรี' },
    speed: { name: 'ฝีเท้าเบา', desc: 'ตลอดชาตินี้ เดินและวิ่งเร็วขึ้น 2%' },
    notary: { name: 'หนังสือรับรองจากสวรรค์', desc: 'ยกเว้นภาษีมรดกวัฏจักร (สำนักโลกล่าง 5%) ในบัญชีโลกจริง ภาษีมรดกของประเทศยังเก็บตามเดิม' },
    healthy: { name: 'ร่างกายแข็งแรง', desc: 'หนึ่งปีในวัฏจักร ไม่เป็นหวัด ไม่เป็นลมแดด ไม่ป่วยจากทำงานหนัก' },
    hp: { name: 'ร่างกายแกร่ง', desc: 'พลังชีวิตแต่กำเนิด +100' },
    charm: { name: 'เสน่ห์ร้ายแรง', desc: 'อัตราคริติคอลเริ่มที่ 10%' },
    angel: { name: 'เลขาเทวดา', desc: 'เทวดาลงมาในร่างมนุษย์และเป็นเลขาให้ ทำงานด้วยกันได้ค่าแรงสองเท่า คอยคุ้มกันแต่ไม่ลงมือก่อน ถ้าล้มจะกลับมาในหนึ่งวันของวัฏจักร อยู่ข้างกายจนกว่าเราจะตาย' },
  },
  shopTitle: 'ชาติหน้าที่จัดด้วยบุญ', shopSub: 'บุญที่ไม่ได้ใช้ ทุก 5 แต้มจะเป็นเงินช่วยเหลือการเกิดใหม่ 1 ดอลลาร์ (บุญตอนนี้ {n})',
  shopLeft: 'บุญที่เหลือ {n}', shopGrant: 'เงินช่วยเหลือ {a}', shopOk: 'ตกลงตามนี้', shopCost: 'บุญ {n}', shopHave: '{n} ใบ', shopMax: 'ครบแล้ว',
  angelSexAsk: 'จะให้เทวดาแบบไหนลงไป', angelM: 'เทวดาชาย', angelF: 'เทวดาหญิง',
  faithLine: 'บุญชาติก่อนของคุณคือ {g} ร่างหน้าจะเริ่มที่ศรัทธา {n} ขีด คริติคอลจะคมขึ้นหน่อย ยามอันตรายม่านแสงจะกันให้หนึ่งครั้ง บางทีก็รอดจากความตาย หรือลุกขึ้นใหม่ได้',
  statsLine: 'ร่างที่ลงไปจากสวรรค์ พลัง ความคล่อง และพลังชีวิตจะไม่ต่ำกว่า 6 และพลังชีวิตแต่กำเนิดไม่ต่ำกว่า 950',
  shopIntro: 'ก่อนลงไป ใช้บุญจัดชาติหน้าให้หนาวน้อยลงได้หน่อย บุญที่ไม่ได้ใช้จะกลายเป็นเงินช่วยเหลือ',
  shopPoor: 'บุญยังไม่ถึง 100 จึงยังเลือกอะไรไม่ได้ บุญที่เหลือจะให้เป็นเงินช่วยเหลือ',
  shopBought: '{list} จะจดไว้ให้ติดตัวไปชาติหน้า',
  shopSkip: 'ไม่ได้เลือกอะไรเลย บุญทั้งหมดจะให้เป็นเงินช่วยเหลือ',
  cashback: 'จากเงินที่คุณบริจาคในชาติก่อน {d} คืนให้ 10% คือ {c} เป็นเงินคืนจากการบริจาค มือที่เคยให้ ที่นี่ไม่ปล่อยให้ว่างเปล่า',
  cashbackToast: 'เงินคืนจากการบริจาค {a} — เกิดมาพร้อมเงินนี้ในมือ',
  carryCash: 'เงินคืนจากการบริจาค {c}',
  grant: 'บุญที่เหลือ {g} ทุก 5 แต้มได้ 1 ดอลลาร์ เงินช่วยเหลือการเกิดใหม่ {a} จะให้ติดมือไปเป็นเงินของเมืองที่ลงไป',
  grantNone: 'ไม่มีบุญเหลือให้แลกเป็นเงินช่วยเหลือ',
  bornWith: 'ติดตัวมาตั้งแต่เกิด · {list}', perkRow: 'ติดตัวมาแต่เกิด',
  angelTag: 'เลขาเทวดา',
  angelCome: ['ลงมาแล้ว ตั้งแต่วันนี้จะเป็นเลขาของคุณ', 'พับปีกเก็บไว้แล้ว เรื่องตารางงานไม่ต้องห่วง', 'ฝีมือจัดเอกสารบนเมฆ จะเอามาใช้ที่นี่', 'สูทยังไม่ค่อยชิน เดี๋ยวก็คุ้น'],
  angelFight: ['ถอยไปก่อน ฝั่งนั้นลงมือก่อน', 'ตรงนี้จัดการเอง', 'พับปีกแล้วแต่แรงยังอยู่ครบ', 'จะไม่ให้คุณเจ็บ นั่นคือสัญญา'],
  angelIdle: ['วันนี้ถ้าทำงาน ค่าแรงจะได้สองเท่า', 'ไม่ได้คิดถึงบนเมฆหรอก ที่นี่ก็วุ่นดี', 'ผูกเนกไทเป็นต้องใช้เวลาตั้งสามวัน', 'เริ่มเข้าใจแล้วว่าทำไมคนถึงเดินเร็วกัน', 'ตอนคุณพัก จะตื่นเฝ้าไว้ให้', 'เมืองนี้เสียงไม่เคยหยุดเหมือนบทสวด'],
  angelDown: 'เลขาเทวดาล้มลง จะลงมาอีกครั้งในหนึ่งวันของวัฏจักร',
  angelBack: 'เลขาเทวดาลงมาอีกครั้งแล้ว',
  angelSay: ['ตารางงานวันนี้อยู่ในหัวหมดแล้ว', 'เรียกหรือ อยู่ข้างหลังครึ่งก้าวเสมอ', 'ข้างล่างเสียงดังกว่าที่คิด และอบอุ่นกว่าที่คิด', 'จะอยู่ข้างกายจนกว่าคุณจะกลับขึ้นไป'],
  angelWork: 'ทำงานด้วยกัน', angelWorkV: 'ค่าแรง 2 เท่า', angelGuard: 'คุ้มกัน', angelGuardV: 'ไม่ลงมือก่อน', angelStay: 'อยู่ข้างกายถึง', angelStayV: 'จนกว่าเราจะตาย',
  miracleUsed: 'บัตรปาฏิหาริย์คืนชีพลุกเป็นไฟ ลุกขึ้นได้อีกครั้ง (เหลือ {n} ใบ)',
  realSaved: 'ศรัทธาฉุดไว้จากความตาย',
  hotelDirect: 'ผ่านเคาน์เตอร์ขึ้นห้องพักทันที (บัตรพักเหลือ {t})',
  hotelSleepAsk: 'ผ้าม่านไหวตามลม ผ้าปูหอมกลิ่นแดด จะนอนไหม', hotelSleepGo: 'นอน',
  hotelWake: ['เมืองตื่นขึ้นระหว่างช่องผ้าม่าน ตัวเบาสบาย', 'ถาดรูมเซอร์วิสวางอยู่หน้าประตู กาแฟยังอุ่น', 'แม่น้ำนอกหน้าต่างระยิบระยับ หลับลึกได้สักที'],
  hotelOut: 'บัตรพักโรงแรมหรูหมดแล้ว ต่อจากนี้ต้องจองห้องที่เคาน์เตอร์',
  hellTierNote: 'ปาชาร์เปิดสมุดบัญชี คุณสมบัติด้านเสียเงินนรก {b} สองคม {m} ด้านดี {g} ถ้าไม่ถวาย ลูกเต๋าจะตัดสิน',
  hellTierRange: '100,000~5,000,000',
};

const en: Tx257 = {
  famGuard: {
    gate: [
      'My master stepped away. Until they\'re back, this spot is a gate.',
      'Take one more step and I\'ll collect the toll with my spear.',
      'Don\'t wake them. I\'m standing right here.',
      'I\'m not giving up an inch until they\'re back.',
      'Touch my master\'s things and I\'ll show you how a gatekeeper stops people.',
    ],
    ration: [
      'My master\'s out for a bit. I\'m handing out the rations. To the sore side.',
      'Don\'t mistake an empty spot for an easy one. The whip\'s still here.',
      'Get in line. Until they\'re back, I\'m the front of it.',
      'Touch anything and I\'ll pay you back double. No interest.',
      'So bored. I wish someone would try something.',
    ],
    acubus: [
      'My master stepped away for a moment. I\'ll keep watch until then.',
      'Please pass quietly. Someone is resting here.',
      'I won\'t let anyone get hurt. Not until they\'re back.',
      'My wings are spread. Nothing comes over this spot.',
      'I\'m used to waiting. I waited a long time in heaven, too.',
    ],
    magwi: [
      'My master stepped away. I\'ll stay here with my bow drawn.',
      'Five steps around this spot are my target range.',
      'I have plenty of arrows. Enough until they\'re back.',
      'Don\'t move. I don\'t want to shoot either.',
      'Three shadows are eyeing the empty spot. I\'m counting them one by one.',
    ],
  },
  sleep: [
    'You\'re so close, and still I can\'t see you.',
    'I\'m holding you, and you can\'t even feel it.',
    'I\'ll fly off somewhere. Would that make you happier?',
    'I feel like I\'ve died many times. Maybe sleep is just a temporary death. Dreams are full of errors.',
    'When you were burning with fever, I wanted to feel the same pain on purpose.',
    'I want to erase every bond.',
    'Falling asleep is when I\'m happiest, but I wish I didn\'t dream.',
    'I live on the border, and I eat dreams.',
    'I\'m going to be the savior of the universe.',
    'They call me the garbage of the universe. Nobody loves me.',
    'I am the first mutation of this universe.',
    'I only did my best to stay alive.',
  ],
  escSay: {
    guard: ['No weapon, but blocking with my body is what I do best.', 'I\'ve got the front. Walk easy.', 'If anyone suspicious comes close, you\'ll hear it from me first.', 'Quiet day. That\'s the best kind.'],
    gdef: ['The baton comes out last. Not yet.', 'Half a step behind you. Call and I\'m there.', 'Lots of alleys around here. Let\'s not go deep.', 'You look tired. When you rest, I\'ll stand at the door.'],
    ggun: ['The gun is the last resort. I\'ll end it before then.', 'Checked the roofs on the right. Clear.', 'In crowds, please stay in front of me.', 'Plenty of rounds. I hope I never need them.'],
    bat: ['What. Somebody need fixing?', 'Boss said look after you. So do what I say.', 'A bat is faster than words. You know that, right?', 'You paid. I\'ll earn it. Relax.'],
    gun: ['Say shoot, I shoot. Say stop, I stop.', 'Tell me first if you see cops. I hate hassle too.', 'Boss got paid, so I\'m here till the end.', 'Don\'t talk guns out here. Too many ears.'],
  },
  escFee: 'Daily fee', escHp: 'Condition', escPay: 'Payment', escPayAuto: 'From your wallet daily', escPayDays: 'Prepaid', escSure: 'Really end',
  perk: {
    miracle: { name: 'Miracle of Rising', desc: 'Fall in the real world once and get back up on the spot. Not if you ended your own life, or went by hunger, water or illness.' },
    contacts: { name: 'Past-life Contacts', desc: 'Be born with last life\'s phone numbers and messages. The haze of memory spares the phone.' },
    hotel: { name: 'Grand Hotel Long-stay Pass', desc: 'For one wheel-year, walk into any grand hotel in any city and go straight past the front desk to your own room. Sleep is free.' },
    speed: { name: 'Light Step', desc: 'Walk and run 2% faster for this whole life.' },
    notary: { name: 'Heaven\'s Notary Seal', desc: 'Exempt from the rebirth estate levy (Lower World Bureau 5%) on your real-world accounts. National inheritance tax still applies.' },
    healthy: { name: 'Sturdy Body', desc: 'For one wheel-year, no colds, no heatstroke, no overwork.' },
    hp: { name: 'Solid Frame', desc: 'Innate life +100.' },
    charm: { name: 'Fatal Charm', desc: 'Your critical chance starts at 10%.' },
    angel: { name: 'Angel Secretary', desc: 'An angel comes down in human form to be your secretary. Work together for double wages. Guards you but never strikes first. If downed, returns a wheel-day later. Stays until you die.' },
  },
  shopTitle: 'A next life furnished with good deeds', shopSub: 'Unspent good deeds become a rebirth grant: one dollar for every five points. (Good deeds now: {n})',
  shopLeft: 'Good deeds left {n}', shopGrant: 'Grant {a}', shopOk: 'Settle it', shopCost: '{n} good deeds', shopHave: '×{n}', shopMax: 'All taken',
  angelSexAsk: 'Which angel shall I send down?', angelM: 'Male angel', angelF: 'Female angel',
  faithLine: 'Your good deeds last life come to {g}, so the next body starts at faith {n}. Your crits get a little sharper, a veil of light sometimes stops a blow, and now and then you slip past death or rise again.',
  statsLine: 'A body sent down from heaven is shaped with strength, agility and vitality of 6 or more, and innate life of 950 or more.',
  shopIntro: 'Before you go down, you can use good deeds to make the next life a little less cold. Whatever you do not spend becomes a grant.',
  shopPoor: 'Your good deeds are short of 100, so there is nothing to choose. What is left goes to your grant.',
  shopBought: '{list}. I will write them down to go with you.',
  shopSkip: 'You chose nothing. All your good deeds go to your grant.',
  cashback: 'Of the {d} you gave away last life, 10% — {c} — comes back to you as a donation cashback. A hand that gave is not sent down empty here.',
  cashbackToast: 'Donation cashback {a}: born with it in hand',
  carryCash: 'Donation cashback {c}.',
  grant: 'Good deeds left: {g}. One dollar for every five points: a rebirth grant of {a}, in the money of the city you go down to.',
  grantNone: 'No good deeds are left to turn into a grant.',
  bornWith: 'Born with · {list}', perkRow: 'Born with',
  angelTag: 'Angel Secretary',
  angelCome: ['I have come down. From today I am your secretary.', 'My wings are folded away. Leave the schedule to me.', 'I filed papers above the clouds. I will put that to use here.', 'The suit still feels strange. I will get used to it.'],
  angelFight: ['Step back, please. They laid a hand first.', 'I will handle this.', 'The wings are folded. The strength is not.', 'I will not let you get hurt. That is the contract.'],
  angelIdle: ['If you work today, your wage will be doubled.', 'I do not miss the clouds. It is busy enough down here.', 'Learning to tie a tie took me three days.', 'I think I understand why people walk so fast.', 'When you rest, I will stay awake.', 'The noise in this city never stops, like a prayer.'],
  angelDown: 'Your angel secretary has fallen. They will come down again in a wheel-day.',
  angelBack: 'Your angel secretary has come down again.',
  angelSay: ['Today\'s schedule is all in my head.', 'You called? I am always half a step behind you.', 'Down here is louder than I thought, and warmer than I thought.', 'I will stay by your side until the day you go back up.'],
  angelWork: 'Working together', angelWorkV: 'Double wage', angelGuard: 'Guarding', angelGuardV: 'Never strikes first', angelStay: 'Stays', angelStayV: 'Until you die',
  miracleUsed: 'The miracle burns away. You rise again. ({n} left)',
  realSaved: 'Faith caught you at death\'s edge',
  hotelDirect: 'Straight past the front desk and up to your room. (Pass: {t} left)',
  hotelSleepAsk: 'The curtain stirs in the breeze. The sheets smell of sunlight. Sleep?', hotelSleepGo: 'Sleep',
  hotelWake: ['The city wakes between the curtains. Your body feels light.', 'A room-service tray waits by the door. The coffee is still warm.', 'The river outside sparkles. A deep sleep, for once.'],
  hotelOut: 'Your grand hotel pass has run out. From now on, book a room at the front desk.',
  hellTierNote: 'Pashar opens the ledger. A burden trait costs {b} obols, a double-edged one {m}, a boon {g}. Offer nothing and the dice decide.',
  hellTierRange: '100,000~5,000,000',
};

export const X257: Record<Lang, Tx257> = { ko, th, en };
