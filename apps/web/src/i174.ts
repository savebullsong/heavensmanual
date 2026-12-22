/**
 * 174차 — 상점 '보유 N개' · 깃털 권속의 태도(공격 · 방어 · 따라만) · 중복 계약 경고 · 계약 만료 ·
 *        더스팅(장비에 파우더 입히기) 구간 · 대장장이 합련(合鍊) · 사과(파리 우주새) · 공항 출국장
 */
import type { Lang } from './i18n.ts';
import type { MercKind } from './feather173.ts';

/** 183차: 미친 · 공격 · 방어 · 맞는 성향 (예전 'follow'는 맞는 성향으로 읽는다) */
export type MercStance = 'mad' | 'atk' | 'def' | 'meek';

export interface T174 {
  /** 상점 줄: 같은 물건을 가지고 있으면 */
  own: string;
  ownG: string;
  // ── 권속 ──
  stanceName: Record<MercStance, string>;
  /** 태도마다 한 줄 설명 (고를 때) */
  stanceSub: Record<MercStance, string>;
  /** 대화 메뉴: 태도 정하기 */
  stanceAsk: string;
  /** 지금 태도 ({s}) */
  stanceNow: string;
  /** 태도를 정하면 권속이 하는 말 */
  stanceLine: Record<MercKind, Record<MercStance, string>>;
  /** 같은 권속을 또 계약하려 할 때 */
  dupWarn: string;
  /** 남은 날 → 늘어난 날 */
  dupDays: string;
  dupGo: string;
  /** 상점: 계약이 끝난 권속 줄 */
  renew: string;
  /** 소지품: 계약이 끝난 권속 */
  expired: string;
  /** 계약이 끝난 권속을 부르려 할 때 */
  expiredCall: string;
  /** 계약이 끝나 곁을 떠날 때 */
  expiredBye: string;
  /** 남의 권속 이름 아래 */
  ownerMerc: string;
  /** 남의 권속을 눌렀을 때 */
  otherMercLook: string;
  // ── 더스팅 ──
  dustTier: [string, string, string, string, string];
  /** 더스팅 단계 표 ({t} = 단계 이름) */
  dustNow: string;
  /** 헤비 더스팅 무기가 강화에 실패해 최대 내구가 줄었다 */
  dustLoss: string;
  // ── 합련 ──
  hapTab: string;
  hapTitle: string;
  hapRule: string;
  hapNone: string;
  hapMax: string;
  hapMat: string;
  hapNoMat: string;
  hapAsk: string;
  hapGo: string;
  hapDone: string;
  hapFull: string;
  // ── 사과 · 공항 ──
  appleEat: string[];
  departGate: string;
  departSub: string;
  // ── 파리의 거리의 적: 아파치 (벨에포크 파리 골목패) ──
  apache: string;
  apacheSub: string;
  apacheLook: string;
  apacheLines: string[];
  apacheTaunt: string[];
  apacheDemand: string[];
  apacheGiveUp: string[];
}

const DUST_KO: T174['dustTier'] = ['라이트 더스팅', '모더레이트 더스팅', '헤비 더스팅', '오버더스팅', '포화'];
const DUST_EN: T174['dustTier'] = ['Light Dusting', 'Moderate Dusting', 'Heavy Dusting', 'Overdusting', 'Saturated'];
const DUST_TH: T174['dustTier'] = ['ไลต์ดัสติ้ง', 'โมเดอเรตดัสติ้ง', 'เฮฟวี่ดัสติ้ง', 'โอเวอร์ดัสติ้ง', 'อิ่มตัว'];

export const X174: Record<Lang, T174> = {
  ko: {
    own: '보유 {n}개',
    ownG: '보유 {n}g',
    stanceName: { mad: '미친 성향', atk: '공격 성향', def: '방어 성향', meek: '맞는 성향' },
    stanceSub: { mad: '당신이 보이는 화면 안을 돌아다니며 스스로 싸워요 (경험치는 당신에게)', atk: '당신이 공격하는 상대를 공격해요 · 저나 당신을 공격하는 상대에게 반격해요', def: '저를 치는 상대에게만 반격해요', meek: '맞기만 하고 반격도 안 해요' },
    stanceAsk: '성향 정하기',
    stanceNow: '지금: {s}',
    stanceLine: {
      gate: { mad: '관문은 닫혔어. 눈에 띄는 건 다 찌른다.', atk: '네가 겨누는 데로 창끝도 간다.', def: '먼저 찌르진 않아. 나한테 손대는 놈만.', meek: '창은 내려 둘게. 맞아도 그냥 걸을게.' },
      ration: { mad: '오늘은 줄 없이 배급이야. 보이는 대로.', atk: '네가 줄 세우는 놈은 나도 세워.', def: '나를 때리는 놈한테만 배급할게.', meek: '채찍 감아 둘게. 맞아도 안 휘둘러.' },
      magwi: { mad: '보이는 건 다 쏠게요. 맞든 안 맞든요.', atk: '당신이 겨누는 쪽으로 쏠게요. 빗나가도 탓하지 마세요.', def: '당신을 건드리는 것만 쏠게요.', meek: '활을 내릴게요. 맞는 건… 익숙해요.' }, acubus: { mad: '보이는 건 전부 베어 볼게요. 말리지 마세요.', atk: '당신의 칼끝이 가리키는 곳으로 갈게요.', def: '저를 해하려는 손만 벨게요.', meek: '칼을 거둘게요. 맞아도 참을게요.' },
    },
    dupWarn: '이미 보유하고 있습니다. 추가로 구매하시면 기간이 연장됩니다.',
    dupDays: '남은 기간 {a}일 → {b}일',
    dupGo: '연장하기',
    renew: '기간 연장하기',
    expired: '기간 만료',
    expiredCall: '{m}와(과)의 계약 기간이 끝났다. 상점에서 기간을 연장하면 다시 부를 수 있다.',
    expiredBye: '계약이 끝났어. 다시 부르고 싶으면 우주새에게 깃털을 맡겨.',
    ownerMerc: '{o}의 권속',
    otherMercLook: '{o}이(가) 깃털로 맺은 권속. 건드리면 주인과 함께 맞선다.',
    dustTier: DUST_KO,
    dustNow: '{t}',
    dustLoss: '{item}의 내구도가 조금 감소했다 — 대장장이의 합련으로 되돌릴 수 있다.',
    hapTab: '합련',
    hapTitle: '합련(合鍊)',
    hapRule: '헤비 더스팅 무기는 강화에 실패할 경우 낮은 확률로, 오버더스팅부터는 모든 장비가 실패할 때마다 절반의 확률로 최대 내구가 1%씩 감소함(한계 없음 — 0%가 되면 박살). 복구를 위해서 동일 장비가 필요함.',
    hapNone: '합련으로 되돌릴 장비가 없다.',
    hapMax: '최대 내구 {p}%',
    hapMat: '동일 장비 {n}개',
    hapNoMat: '동일 장비가 없다. 같은 장비를 하나 더 가져와야 한다.',
    hapAsk: '{item}에 같은 장비 하나({m})를 녹여 붙일까? 최대 내구 {a}% → {b}%.',
    hapGo: '합련',
    hapDone: '쇠가 하나로 엉겼다 — {item}의 최대 내구 {p}%.',
    hapFull: '{item}은(는) 더 되돌릴 것이 없다.',
    appleEat: ['앵무새가 사과를 반으로 쪼개더니 씨까지 골라 먹었다.', '앵무새가 사과 껍질을 길게 벗겨 내고 하얀 속만 쪼아 먹었다.', '사각사각. 앵무새가 사과 한 알을 다 먹고 부리를 닦았다.'],
    departGate: '출국장',
    departSub: '보안 검색 뒤 탑승구로 가는 통로',
    apache: '아파치', apacheSub: '벨에포크 파리의 골목패 · 먼저 덤빈다',
    apacheLook: '챙 납작한 모자를 눈썹까지 비스듬히 눌러썼다. 흰 셔츠 위에 짧은 재킷, 목엔 붉은 스카프를 질끈 맸다. 주머니 속 접이칼 손잡이만 반질반질하다 — 백 년 전 벨빌 골목에서 그대로 걸어 나온 차림이다.',
    apacheLines: ['할아버지의 할아버지도 이 거리에서 칼을 갈았지.', '센강은 다 알아. 말을 안 할 뿐이지.', '이 모자는 유행이 아니야. 제복이지.', '경찰은 우릴 쫓고, 신문은 우릴 팔고, 거리는 우릴 기억해.'],
    apacheTaunt: ['어이, 신사 양반. 이 길은 통행세가 있어.', 'Eh, le pante! 주머니 좀 가볍게 해 주지.', '칼은 접혀 있을 때가 제일 예뻐. 펴 볼까?', '밤의 파리는 우리 거야. 낮도 슬슬 접수 중이고.', '구두 좋네. 사바트 발차기 맛 좀 볼래?'],
    apacheDemand: ['La bourse ou la vie — 지갑이냐, 목숨이냐.', '가진 거 반만. 나머진 네 몫이니 고마워하고.'],
    apacheGiveUp: ['오늘은 운이 좋았군, 신사 양반.', '(모자를 고쳐 쓰고 휘파람을 불며 골목으로 사라진다.)'],
  },
  th: {
    own: 'มี {n} ชิ้น',
    ownG: 'มี {n}g',
    stanceName: { mad: 'สายคลั่ง', atk: 'สายบุก', def: 'สายป้องกัน', meek: 'สายโดนอย่างเดียว' },
    stanceSub: { mad: 'เดินไปมาในหน้าจอที่คุณมองเห็น แล้วสู้เอง (ค่าประสบการณ์เป็นของคุณ)', atk: 'ตีเป้าที่คุณตี · โต้กลับใครที่ตีฉันหรือคุณ', def: 'โต้กลับเฉพาะคนที่ตีฉัน', meek: 'โดนตีอย่างเดียว ไม่โต้กลับ' },
    stanceAsk: 'กำหนดท่าที',
    stanceNow: 'ตอนนี้: {s}',
    stanceLine: {
      gate: { mad: 'ประตูด่านปิดแล้ว ข้าเห็นอะไรก็แทงหมด', atk: 'เจ้าเล็งไปทางไหน ปลายหอกก็ไปทางนั้น', def: 'ข้าไม่แทงก่อน แทงแค่คนที่แตะข้า', meek: 'ข้าจะลดหอกลง โดนตีก็เดินต่อ' },
      ration: { mad: 'วันนี้แจกไม่ต้องต่อแถว เห็นใครก็แจก', atk: 'ใครที่เจ้าจัดแถว ข้าก็จัดด้วย', def: 'ข้าจะแจกให้แค่คนที่ตีข้า', meek: 'ม้วนแส้เก็บแล้ว โดนตีก็ไม่ฟาด' },
      magwi: { mad: 'เห็นอะไรฉันจะยิงให้หมดเลยค่ะ จะโดนหรือไม่โดนก็อีกเรื่องนะคะ', atk: 'คุณเล็งทางไหน ฉันจะยิงทางนั้นค่ะ ถ้าพลาดก็อย่าว่ากันนะคะ', def: 'ฉันจะยิงเฉพาะตัวที่ทำร้ายคุณนะคะ', meek: 'ลดธนูแล้วค่ะ โดนตี… ชินแล้ว' }, acubus: { mad: 'เห็นอะไรฉันจะฟันหมดเลยนะคะ อย่าห้ามนะคะ', atk: 'ปลายดาบของคุณชี้ไปไหน ฉันจะไปที่นั่นค่ะ', def: 'จะฟันเฉพาะมือที่คิดร้ายต่อฉันค่ะ', meek: 'เก็บดาบแล้วค่ะ โดนตีก็จะทนค่ะ' },
    },
    dupWarn: 'มีอยู่แล้ว ถ้าซื้อเพิ่ม ระยะเวลาจะต่อออกไป',
    dupDays: 'เหลือ {a} วัน → {b} วัน',
    dupGo: 'ต่อระยะเวลา',
    renew: 'ต่อระยะเวลา',
    expired: 'หมดสัญญา',
    expiredCall: 'สัญญากับ {m} หมดแล้ว ต่อระยะเวลาที่ร้านแล้วเรียกได้อีก',
    expiredBye: 'สัญญาจบแล้ว ถ้าอยากเรียกอีก ฝากขนนกไว้กับนกจักรวาลนะ',
    ownerMerc: 'บริวารของ {o}',
    otherMercLook: 'บริวารที่ทำสัญญาขนนกกับ {o} ถ้าแตะต้อง จะสู้พร้อมเจ้านาย',
    dustTier: DUST_TH,
    dustNow: '{t}',
    dustLoss: 'ความทนทานของ {item} ลดลงเล็กน้อย — ช่างตีเหล็กหลอมรวมคืนได้',
    hapTab: 'หลอมรวม',
    hapTitle: 'หลอมรวม (合鍊)',
    hapRule: 'เมื่อเสริมพลังล้มเหลว ความทนทานสูงสุดอาจลดลงครั้งละ 1% อาวุธเฮฟวี่ดัสติ้งมีโอกาสเกิดผลนี้ต่ำ ส่วนอุปกรณ์ทุกชนิดตั้งแต่โอเวอร์ดัสติ้งขึ้นไปมีโอกาสครึ่งหนึ่งทุกครั้งที่ล้มเหลว (ลดได้ไม่จำกัด — ถึง 0% จะแตกละเอียด) ต้องใช้อุปกรณ์แบบเดียวกันเพื่อฟื้นฟู',
    hapNone: 'ไม่มีอุปกรณ์ที่ต้องหลอมรวมคืน',
    hapMax: 'ทนทานสูงสุด {p}%',
    hapMat: 'ชนิดเดียวกัน {n} ชิ้น',
    hapNoMat: 'ไม่มีอุปกรณ์ชนิดเดียวกัน ต้องเอามาอีกหนึ่งชิ้น',
    hapAsk: 'หลอมอุปกรณ์แบบเดียวกันหนึ่งชิ้น ({m}) เข้ากับ {item} ไหม? ความทนทานสูงสุด {a}% → {b}%',
    hapGo: 'หลอมรวม',
    hapDone: 'เหล็กหลอมเป็นเนื้อเดียว — {item} ทนทานสูงสุด {p}%',
    hapFull: '{item} ไม่มีความทนทานให้ฟื้นฟูเพิ่มแล้ว',
    appleEat: ['นกแก้วผ่าแอปเปิลครึ่งหนึ่ง แล้วจิกกินจนถึงเมล็ด', 'นกแก้วลอกเปลือกแอปเปิลยาว ๆ แล้วจิกกินแต่เนื้อขาว', 'กร๊วบ ๆ นกแก้วกินแอปเปิลหมดลูกแล้วเช็ดจะงอยปาก'],
    departGate: 'โถงผู้โดยสารขาออก',
    departSub: 'ทางเดินไปประตูขึ้นเครื่องหลังจุดตรวจ',
    apache: 'อาปาเช่', apacheSub: 'แก๊งตรอกปารีสยุคแบลเอปอก · ลงมือก่อน',
    apacheLook: 'หมวกแก๊ปปีกแบนกดเอียงลงถึงคิ้ว เสื้อเชิ้ตขาวกับแจ็กเก็ตตัวสั้น ผูกผ้าพันคอสีแดงแน่นที่คอ ด้ามมีดพับในกระเป๋าขึ้นเงาวับ — เหมือนเดินออกมาจากตรอกเบลล์วิลเมื่อร้อยปีก่อน',
    apacheLines: ['ปู่ของปู่ฉันก็ลับมีดอยู่บนถนนสายนี้', 'แม่น้ำแซนรู้ทุกอย่าง แค่ไม่พูด', 'หมวกใบนี้ไม่ใช่แฟชั่น มันคือเครื่องแบบ', 'ตำรวจไล่เรา หนังสือพิมพ์ขายเรา แต่ถนนจำเรา'],
    apacheTaunt: ['เฮ้ ท่านสุภาพบุรุษ ทางนี้ต้องจ่ายค่าผ่านทาง', 'Eh, le pante! ทำกระเป๋าให้เบาหน่อยสิ', 'มีดสวยที่สุดตอนพับอยู่ จะให้กางไหม?', 'ปารีสยามค่ำคืนเป็นของเรา กลางวันก็กำลังจะเป็น', 'รองเท้าสวยนี่ อยากลองลูกเตะซาวาตไหม?'],
    apacheDemand: ['La bourse ou la vie — กระเป๋าเงินหรือชีวิต', 'ครึ่งเดียวพอ ที่เหลือเป็นของแก ขอบใจซะ'],
    apacheGiveUp: ['วันนี้แกโชคดี ท่านสุภาพบุรุษ', '(จัดหมวกแล้วผิวปากหายเข้าตรอกไป)'],
  },
  en: {
    own: 'Owned {n}',
    ownG: 'Owned {n}g',
    stanceName: { mad: 'Berserk', atk: 'Aggressive', def: 'Defensive', meek: 'Punching bag' },
    stanceSub: { mad: 'Roams the screen you can see and fights on its own (you get the experience)', atk: 'Attacks whatever you attack · strikes back at anyone who hits you or the familiar', def: 'Strikes back only at whoever hits the familiar', meek: 'Takes the hits and never strikes back' },
    stanceAsk: 'Set stance',
    stanceNow: 'Now: {s}',
    stanceLine: {
      gate: { mad: 'The gate’s shut. Anything I see gets the spear.', atk: 'Wherever you aim, the spear goes too.', def: 'I won’t stab first. Only whoever touches me.', meek: 'Spear down. I’ll take the hits and keep walking.' },
      ration: { mad: 'No queue today. Rations for everyone in sight.', atk: 'Whoever you line up, I line up too.', def: 'I only hand out rations to those who hit me.', meek: 'I’ll coil up my whip. Even if they hit me, I won’t use it.' },
      magwi: { mad: 'I\'ll shoot anything I see. Hit or miss.', atk: 'I\'ll shoot where you aim. Don\'t blame me if I miss.', def: 'I\'ll only shoot what touches you.', meek: 'I’ll lower my bow. Getting hit… I\'m used to it.' }, acubus: { mad: 'I’ll cut down everything I see. Please don’t stop me.', atk: 'Wherever your blade points, I’ll go.', def: 'I’ll cut only the hand raised against me.', meek: 'I’ll sheathe my sword. I’ll bear the blows.' },
    },
    dupWarn: 'You already have this one. Buying again extends the contract.',
    dupDays: '{a} days left → {b} days',
    dupGo: 'Extend',
    renew: 'Extend contract',
    expired: 'Expired',
    expiredCall: 'Your contract with {m} has ended. Extend it at the shop to call them again.',
    expiredBye: 'The contract’s over. Leave feathers with the Cosmic Bird if you want me back.',
    ownerMerc: '{o}’s familiar',
    otherMercLook: 'A familiar bound to {o} by feathers. Touch it and it fights back with its master.',
    dustTier: DUST_EN,
    dustNow: '{t}',
    dustLoss: '{item} lost a little durability — a smith’s Fusion can restore it.',
    hapTab: 'Fusion',
    hapTitle: 'Fusion (合鍊)',
    hapRule: 'A failed enhancement can reduce max durability by 1%. The chance is low for Heavy Dusting weapons and 50% per failure for all gear from Overdusting onward (no limit — at 0% the item shatters). Restoration requires an identical piece of gear.',
    hapNone: 'No gear needs Fusion.',
    hapMax: 'Max dur. {p}%',
    hapMat: 'Identical ×{n}',
    hapNoMat: 'No identical gear. Bring one more of the same piece.',
    hapAsk: 'Fuse one identical piece of gear ({m}) into {item}? Max durability {a}% → {b}%.',
    hapGo: 'Fuse',
    hapDone: 'The metal knit into one — {item} max durability {p}%.',
    hapFull: 'Nothing left to restore on {item}.',
    appleEat: ['The parrot split the apple in half and even picked out the seeds to eat.', 'The parrot peeled a long ribbon of skin and pecked at the white flesh.', 'Crunch, crunch. The parrot finished the whole apple and wiped its beak.'],
    departGate: 'Departures',
    departSub: 'The way to the gates, past security',
    apache: 'Apache', apacheSub: 'Belle Époque Paris street gang · strikes first',
    apacheLook: 'A flat cap pulled down slantwise to the eyebrow. A white shirt under a short jacket, a red neckerchief knotted tight at the throat. Only the handle of the clasp knife in his pocket is worn smooth — dressed as if he walked straight out of a Belleville alley a hundred years ago.',
    apacheLines: ['My grandfather’s grandfather sharpened knives on this very street.', 'The Seine knows everything. It just doesn’t talk.', 'This cap isn’t fashion. It’s a uniform.', 'The police chase us, the papers sell us, the street remembers us.'],
    apacheTaunt: ['Hey, monsieur. This street has a toll.', 'Eh, le pante! Let’s lighten those pockets.', 'A knife is prettiest folded. Shall I open it?', 'Paris by night is ours. We’re working on the days.', 'Nice shoes. Care to taste a savate kick?'],
    apacheDemand: ['La bourse ou la vie — your purse or your life.', 'Just half. The rest is yours — say thank you.'],
    apacheGiveUp: ['Lucky day for you, monsieur.', '(He straightens his cap and whistles off into the alley.)'],
  },
};

/** 174차 더스팅 구간: 라이트 1~3 · 모더레이트 4~6 · 헤비 7~9 · 오버 10~12 · 포화 13 이상 (0이면 없음) */
export function dustTierOf(enh: number): number { return enh <= 0 ? -1 : enh <= 3 ? 0 : enh <= 6 ? 1 : enh <= 9 ? 2 : enh <= 12 ? 3 : 4; }
/** 헤비 더스팅 이상 무기가 강화에 실패하면: 10분의 1 확률로 최대 내구 1%p 영구 감소 · 합련 한 번에 12%p 복구 */
export const DUST_LOSS_P = 0.1, DUST_LOSS_PT = 1, HAP_RESTORE = 12, DUST_LOSS_CAP = 100; // 228차 후속: 한계 없이 (예전 95) — 100이면 최대 내구 0% · 박살
