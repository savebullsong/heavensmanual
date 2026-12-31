// 122차 환생 특성: 현실의 직업 겸 능력 하나를 지니고 태어난다.
// 천국에서 환생하면 고르고 · 지옥에서 환생하면 주사위(파샤르에게 노전을 바치면 고를 수 있다) · 그 밖(경계 · 귀신 · 사산)은 주사위.
// 죽어서 천국 · 지옥에 가도 그대로 남고, 다시 태어날 때만 바뀐다. 영격 창에 적힌다.
import type { Lang } from './i18n.ts';

export type TraitKey =
  | 'fighter' | 'excel' | 'parttime' | 'elite' | 'surplus' | 'obese' | 'klepto' | 'mafia'
  | 'sashimi' | 'archer' | 'soldier' | 'kendo' | 'sadist' | 'poledancer' | 'builder'
  | 'excon' | 'investor' | 'debtor' | 'provoker' | 'devil' | 'vegetarian' | 'eco' | 'pacifist' | 'philanthropist' | 'saint'
  | 'sprinter' | 'nurse' | 'interpreter' | 'cabbie' | 'cosmictrash' | 'doctor';

type T3 = Record<Lang, string>;
export interface TraitDef {
  key: TraitKey;
  /** 좋은 쪽 · 나쁜 쪽 · 둘 다 (고르기 창의 빛깔) */
  tone: 'good' | 'bad' | 'mix';
  /** 고르기 창의 묶음 */
  group: 'work' | 'fight' | 'life' | 'soul';
  name: T3;
  desc: T3;
  /** 환생할 때 타고나는 체력의 폭 (없으면 901~999) */
  hp?: [number, number];
}

export const TRAITS: TraitDef[] = [
  // ── 일 · 돈
  { key: 'excel', tone: 'good', group: 'work',
    name: { ko: '엑셀 가능', th: 'ใช้ Excel คล่อง', en: 'Excel Literate' },
    desc: { ko: '사무직(은행 · 사무실 · 여행사 · 공항) 급여 +30%. 취업은 여전히 주사위다.', th: 'งานออฟฟิศ (ธนาคาร · สำนักงาน · บริษัททัวร์ · สนามบิน) ค่าแรง +30% แต่การรับเข้าทำงานยังต้องลุ้นเหมือนเดิม', en: 'Office jobs (banks, offices, travel agencies and airports) pay +30%. Getting hired still depends on a roll of the dice.' } },
  { key: 'parttime', tone: 'good', group: 'work',
    name: { ko: '당일 근무 가능', th: 'พร้อมเริ่มงานวันนี้', en: 'Same-Day Shifts' },
    desc: { ko: '파트타임(편의점 · 카페 · 식당 · 극장 · 세탁소 · 매장) 급여 +30%.', th: 'งานพาร์ตไทม์ (ร้านสะดวกซื้อ · คาเฟ่ · ร้านอาหาร · โรงหนัง · ร้านซักรีด · ร้านค้า) ค่าแรง +30%', en: 'Part-time work (convenience stores, cafés, restaurants, cinemas, laundries, shops) pays +30%.' } },
  { key: 'elite', tone: 'mix', group: 'work', hp: [901, 930],
    name: { ko: '고임금 엘리트', th: 'หัวกะทิเงินเดือนสูง', en: 'High-Paid Elite' },
    desc: { ko: '모든 급여 +50%. 대신 방어 −2, 타고난 체력 930 이하.', th: 'ค่าแรงทุกงาน +50% แต่ป้องกัน −2 และพลังชีวิตแต่กำเนิดไม่เกิน 930', en: 'All wages +50%, but defense −2 and starting HP capped at 930.' } },
  { key: 'surplus', tone: 'bad', group: 'work', hp: [901, 920],
    name: { ko: '잉여 인간', th: 'มนุษย์ส่วนเกิน', en: 'Surplus Human' },
    desc: { ko: '취업 확률 1/30, 급여 −50%, 타고난 체력 920 이하.', th: 'โอกาสได้งาน 1 ใน 30 ค่าแรง −50% พลังชีวิตแต่กำเนิดไม่เกิน 920', en: 'Chance of getting hired: 1 in 30. Wages −50%, starting HP capped at 920.' } },
  { key: 'investor', tone: 'mix', group: 'work',
    name: { ko: '전업 투자자', th: 'นักลงทุนเต็มเวลา', en: 'Full-Time Investor' },
    desc: { ko: '하루(당신의 날짜)마다 은행 잔고가 −10%~+10% 출렁인다. 은행 투자 상품의 수익 · 손실도 1.5배.', th: 'ทุกวัน (ตามวันที่ของคุณ) ยอดเงินในธนาคารแกว่ง −10% ถึง +10% และกำไร · ขาดทุนจากการลงทุนในธนาคารคูณ 1.5', en: 'Each day (by your local date), your bank balance fluctuates between −10% and +10%. Gains and losses on bank investments ×1.5.' } },
  { key: 'debtor', tone: 'bad', group: 'work',
    name: { ko: '빚쟁이', th: 'คนติดหนี้', en: 'Debtor' },
    desc: { ko: '하루(당신의 날짜)마다 은행 잔고의 1%가 빚 갚는 데 빠져나간다.', th: 'ทุกวัน (ตามวันที่ของคุณ) เงิน 1% ในบัญชีธนาคารถูกหักไปใช้หนี้', en: 'Each day (by your local date), 1% of your bank balance goes toward repaying your debts.' } },
  { key: 'philanthropist', tone: 'mix', group: 'soul',
    name: { ko: '자선사업가', th: 'นักการกุศล', en: 'Philanthropist' },
    desc: { ko: '하루(당신의 날짜)마다 은행 잔고의 10%를 저절로 기부한다. 기부한 만큼 선업 (은행이 있는 도시의 기부 값마다 0.1 — 이번 생의 악업부터 지운다).', th: 'ทุกวัน (ตามวันที่ของคุณ) ระบบจะบริจาค 10% ของยอดเงินในบัญชีโดยอัตโนมัติ คุณจะได้ความดีตามยอดบริจาค (0.1 ต่อหน่วยบริจาคของเมืองที่ธนาคารตั้งอยู่ — หักล้างความชั่วในชาตินี้ก่อน)', en: 'Each day (by your local date), 10% of your bank balance is donated automatically. You earn good karma for what you give (0.1 per donation unit in your bank\u2019s city \u2014 any Evil from this life is erased first).' } },
  { key: 'interpreter', tone: 'good', group: 'work',
    name: { ko: '통역사', th: 'ล่าม', en: 'Interpreter' },
    desc: { ko: '외국 도시에서 일해도 취업 허가 수수료를 떼이지 않는다.', th: 'ทำงานในเมืองต่างประเทศได้โดยไม่ถูกหักค่าใบอนุญาตทำงาน', en: 'No work-permit cut from your wages in foreign cities.' } },
  { key: 'nurse', tone: 'good', group: 'work',
    name: { ko: '간호조무사', th: 'ผู้ช่วยพยาบาล', en: 'Nurse Aide' },
    desc: { ko: '회복 물건(음식 · 약)의 회복량 +30%. 병원 · 약국 급여 +30%. 간호사 자리는 내면 바로 붙는다.', th: 'ของฟื้นฟู (อาหาร · ยา) ฟื้นพลังเพิ่ม +30% ค่าแรงโรงพยาบาล · ร้านขายยา +30% สมัครตำแหน่งพยาบาลแล้วได้งานทันที', en: 'Healing from food and medicine +30%. Clinic and pharmacy wages +30%. Nursing positions hire you on the spot.' } },
  // 124차 의사: 병원 · 치과 · 약국 공고는 내면 바로 붙고, 그곳 급여가 두 배
  { key: 'doctor', tone: 'good', group: 'work',
    name: { ko: '의사', th: 'แพทย์', en: 'Doctor' },
    desc: { ko: '다시 태어나 보니 의사 면허가 있다. 의사 · 치과의사 · 수의사 · 약사 자리에 지원할 수 있고, 내면 바로 붙는다. 시급은 보통 자리의 세 배가 넘는다.', th: 'คุณเกิดใหม่พร้อมใบอนุญาตประกอบวิชาชีพแพทย์ สมัครตำแหน่งแพทย์ ทันตแพทย์ สัตวแพทย์ และเภสัชกรได้ และได้งานทันที ค่าแรงมากกว่าตำแหน่งทั่วไปสามเท่า', en: 'You’re reborn with a medical license. You can apply for doctor, dentist, vet and pharmacist positions, and you’re hired on the spot. They pay over three times the ordinary rate.' } },
  { key: 'cabbie', tone: 'good', group: 'work',
    name: { ko: '택시 기사', th: 'คนขับแท็กซี่', en: 'Cab Driver' },
    desc: { ko: '아는 기사들이라 택시비가 절반.', th: 'คนขับรู้จักกันหมด ค่าแท็กซี่ครึ่งราคา', en: 'You know the drivers, so you pay half fare for taxis.' } },
  // ── 싸움
  { key: 'fighter', tone: 'good', group: 'fight',
    name: { ko: '격투선수 지망생', th: 'ผู้ใฝ่ฝันจะเป็นนักสู้', en: 'Aspiring Fighter' },
    desc: { ko: '맨손으로 싸우면 발차기가 섞인다. 주먹 공격력 +2, 방어 +1.', th: 'สู้มือเปล่าจะมีเตะผสม พลังโจมตีหมัด +2 ป้องกัน +1', en: 'You sometimes kick when fighting bare-handed. Punch attack +2, defense +1.' } },
  { key: 'sashimi', tone: 'good', group: 'fight',
    name: { ko: '횟집 요리사', th: 'เชฟร้านปลาดิบ', en: 'Sashimi Chef' },
    desc: { ko: '한손검 · 단검 · 식칼 공격력 +1.', th: 'ดาบมือเดียว · มีดสั้น · มีดทำครัว พลังโจมตี +1', en: 'One-handed swords, daggers and kitchen knives +1 attack.' } },
  { key: 'archer', tone: 'good', group: 'fight',
    name: { ko: '양궁 선수', th: 'นักกีฬายิงธนู', en: 'Archer' },
    desc: { ko: '활 공격력 +2.', th: 'ธนู พลังโจมตี +2', en: 'Bows +2 attack.' } },
  { key: 'soldier', tone: 'good', group: 'fight',
    name: { ko: '군인', th: 'ทหาร', en: 'Soldier' },
    desc: { ko: '총(권총 · 저격총 · 화승총) 공격력 +2. 화염방사기는 아니다.', th: 'ปืน (ปืนพก · ปืนซุ่มยิง · ปืนคาบชุด) พลังโจมตี +2 ไม่รวมเครื่องพ่นไฟ', en: 'Guns (pistols, sniper rifles and matchlocks) +2 attack. Excludes flamethrowers.' } },
  { key: 'kendo', tone: 'good', group: 'fight',
    name: { ko: '검도 선수', th: 'นักกีฬาเคนโด้', en: 'Kendo Athlete' },
    desc: { ko: '양손검 · 일본도 공격력 +1.', th: 'ดาบสองมือ · ดาบญี่ปุ่น พลังโจมตี +1', en: 'Two-handed swords and katanas +1 attack.' } },
  { key: 'sadist', tone: 'mix', group: 'fight',
    name: { ko: '사디스트', th: 'ซาดิสต์', en: 'Sadist' },
    desc: { ko: '채찍 공격력 +2.', th: 'แส้ พลังโจมตี +2', en: 'Whips +2 attack.' } },
  { key: 'poledancer', tone: 'good', group: 'fight',
    name: { ko: '폴댄서', th: 'นักเต้นโพล', en: 'Pole Dancer' },
    desc: { ko: '창 공격력 +1.', th: 'หอก พลังโจมตี +1', en: 'Spears +1 attack.' } },
  { key: 'builder', tone: 'good', group: 'fight',
    name: { ko: '건설노동자', th: 'กรรมกรก่อสร้าง', en: 'Construction Worker' },
    desc: { ko: '둔기(망치 · 오함마 · 쇠파이프 · 쇠지렛대 · 삽 · 곡괭이) 공격력 +1.', th: 'อาวุธทื่อ (ค้อน · ค้อนปอนด์ · ท่อเหล็ก · ชะแลง · พลั่ว · อีเต้อ) พลังโจมตี +1', en: 'Blunt tools (hammers, sledges, pipes, crowbars, shovels, picks) +1 attack.' } },
  { key: 'sprinter', tone: 'good', group: 'fight',
    name: { ko: '육상 선수', th: 'นักวิ่ง', en: 'Sprinter' },
    desc: { ko: '걸음이 8% 빠르다.', th: 'เดินเร็วขึ้น 8%', en: 'You move 8% faster.' } },
  { key: 'pacifist', tone: 'bad', group: 'fight',
    name: { ko: '비폭력운동가', th: 'นักเคลื่อนไหวสันติวิธี', en: 'Nonviolent Activist' },
    desc: { ko: '현실에서는 누구에게도 손을 들 수 없다. (천국 · 지옥에서는 싸운다)', th: 'ในโลกจริงทำร้ายใครไม่ได้เลย (ในสวรรค์ · นรกสู้ได้)', en: "You can't raise a hand against anyone in the real world. (You still fight in heaven and hell.)" } },
  // ── 살아가는 법
  { key: 'obese', tone: 'mix', group: 'life', hp: [999, 999],
    name: { ko: '비만 인간', th: 'คนอ้วน', en: 'Obese' },
    desc: { ko: '타고난 체력 999. 대신 1시간마다 음식 5개와 물 5개를 먹는다.', th: 'พลังชีวิตแต่กำเนิด 999 แต่ทุก 1 ชั่วโมงกินอาหาร 5 ชิ้นและน้ำ 5 ขวด', en: 'Starting HP 999, but every hour you consume 5 portions of food and 5 units of water.' } }, // 153차
  { key: 'vegetarian', tone: 'bad', group: 'life',
    name: { ko: '채식주의자', th: 'มังสวิรัติ', en: 'Vegetarian' },
    desc: { ko: '어느 세계에서든 고기 · 생선이 든 음식은 먹지 않는다.', th: 'ไม่ว่าโลกไหนก็ไม่กินอาหารที่มีเนื้อสัตว์ · ปลา', en: "In every world, you won't eat anything with meat or fish." } },
  { key: 'eco', tone: 'bad', group: 'life',
    name: { ko: '환경운동가', th: 'นักอนุรักษ์สิ่งแวดล้อม', en: 'Environmentalist' },
    desc: { ko: '택시와 비행기를 타지 않는다.', th: 'ไม่ขึ้นแท็กซี่และเครื่องบิน', en: "You won't take taxis or planes." } },
  { key: 'klepto', tone: 'mix', group: 'life',
    name: { ko: '도벽', th: 'มือไว', en: 'Kleptomaniac' },
    desc: { ko: '소매치기 성공률 20%(보통 10%). 가게에서 훔칠 때도 성공률 1.1배.', th: 'ล้วงกระเป๋าสำเร็จ 20% (ปกติ 10%) ขโมยของในร้านโอกาสสำเร็จคูณ 1.1', en: 'Pickpocketing succeeds 20% of the time (normally 10%). Shoplifting odds ×1.1.' } },
  { key: 'mafia', tone: 'mix', group: 'life',
    name: { ko: '마피아 조직원', th: 'สมาชิกมาเฟีย', en: 'Mafia Member' },
    desc: { ko: '현실의 범죄자들(불량배 · 강도 · 마피아 · 소매치기)이 먼저 덤비지 않는다.', th: 'อาชญากรในโลกจริง (นักเลง · โจร · มาเฟีย · นักล้วงกระเป๋า) จะไม่หาเรื่องคุณก่อน', en: "In the real world, criminals (thugs, robbers, mafia members and pickpockets) won’t attack you first." } },
  { key: 'excon', tone: 'bad', group: 'life',
    name: { ko: '전과자', th: 'คนมีประวัติอาชญากรรม', en: 'Ex-Convict' },
    desc: { ko: '어떤 죄든 짓는 순간 대식자가 곧장 온다.', th: 'ทำผิดอะไรก็ตาม ผู้กลืนกินจะมาทันที', en: 'Commit any crime and a Devourer comes at once.' } },
  { key: 'provoker', tone: 'bad', group: 'life',
    name: { ko: '구타 유발자', th: 'หน้าชวนหาเรื่อง', en: 'Punchable Face' },
    desc: { ko: '지나가던 사람(현실 행인 · 지옥 영혼)이 가끔 욕을 하며 먼저 덤빈다. 맞서 싸워도 죄가 아니다.', th: 'คนเดินผ่าน (คนในโลกจริง · วิญญาณในนรก) บางทีด่าแล้วเข้ามาทำร้ายก่อน สู้กลับไม่นับเป็นบาป', en: 'Passers-by (people on the street, souls in hell) sometimes curse and swing first. Fighting back is no crime.' } },
  { key: 'devil', tone: 'mix', group: 'soul',
    name: { ko: '인간의 탈을 쓴 악마', th: 'ปีศาจในคราบมนุษย์', en: 'Devil in Human Skin' },
    desc: { ko: '죄를 지어도 대식자가 오지 않는다. 대신 취업도 은행도 쓸 수 없다.', th: 'ทำผิดแค่ไหนผู้กลืนกินก็ไม่มา แต่สมัครงานและใช้ธนาคารไม่ได้', en: 'No Devourer ever comes for your crimes, but no one will hire you and no bank will serve you.' } },
  { key: 'saint', tone: 'mix', group: 'soul',
    name: { ko: '성인', th: 'นักบุญ', en: 'Saint' },
    desc: { ko: '선업이 두 배로 쌓인다. 현실에서는 먼저 손을 들 수 없다(맞서 싸우는 것은 된다).', th: 'สะสมความดีได้เป็นสองเท่า ในโลกจริงห้ามลงมือก่อน (ต่อสู้กลับได้)', en: 'You earn good karma twice as fast. In the real world, you can fight back but you can’t strike first.' } },
  // 123차 우주의 쓰레기: 죽으면 반드시 지옥 (천국 · 경계로 가지 않는다) · 지옥에서 100번 넘게 쓰러져야(스스로 목숨을 끊은 것 빼고) 환생 상담을 받아 준다
  { key: 'cosmictrash', tone: 'bad', group: 'soul',
    name: { ko: '우주의 쓰레기', th: 'ขยะแห่งจักรวาล', en: 'Cosmic Garbage' },
    desc: { ko: '죽으면 반드시 지옥에 간다. 천국에는 갈 수 없다. 지옥에서 100번은 쓰러져야(스스로 목숨을 끊은 것은 빼고) 환생할 수 있다.', th: 'ตายแล้วต้องไปนรกเสมอ ไปสวรรค์ไม่ได้ ต้องล้มในนรกให้ครบ 100 ครั้ง (ไม่นับการปลิดชีพตัวเอง) จึงจะเกิดใหม่ได้', en: 'When you die you always go to Hell, never Heaven. You can only be reborn after falling 100 times in Hell (taking your own life does not count).' } },
];

const BY = new Map(TRAITS.map((d) => [d.key, d]));
export const traitDef = (k: string | undefined | null): TraitDef | undefined => (k ? BY.get(k as TraitKey) : undefined);
export const isTrait = (k: unknown): k is TraitKey => typeof k === 'string' && BY.has(k as TraitKey);
/** 주사위: 모든 특성이 같은 확률 */
export function rollTrait(rnd = Math.random): TraitKey { return TRAITS[Math.floor(rnd() * TRAITS.length) % TRAITS.length].key; }
/** 지옥 환생관에게 특성을 사는 값 (노전): 악업 1~10 = 40만 · 11~20 = 60만 · 그 뒤 10마다 20만씩 */
/** 257차 지옥(파샤르)에서 다음 생의 특성을 고르는 값 — 등급마다 (해로움 10만 · 양날 100만 · 이로움 500만 닢) · 바치지 않으면 주사위 */
export const HELL_TRAIT_PRICE = { bad: 100_000, mix: 1_000_000, good: 5_000_000 } as const;
export const hellTraitPrice = (k: string | undefined) => HELL_TRAIT_PRICE[traitDef(k)?.tone ?? 'mix'];
/** 122차 예전 값 (악업 10마다 오르던 한 값) — 257차부터 쓰지 않는다 */
export function traitPrice(evil: number) {
  const tier = Math.max(1, Math.ceil(Math.max(0, evil) / 10 - 1e-9));
  return 400_000 + 200_000 * (tier - 1);
}
/** 타고나는 체력의 폭 */
export function bornHpRange(k: string | undefined): [number, number] { return traitDef(k)?.hp ?? [901, 999]; }
/** 폭 안에서 한 번 굴린다 */
export function rollBornHpIn([lo, hi]: [number, number], rnd = Math.random) { return lo + Math.floor(rnd() * (hi - lo + 1)); }

// ───────── 일자리
const OFFICE = new Set(['office', 'airport']);
const PART = new Set(['cafe', 'shop', 'food', 'cinema', 'laundry', 'dept']);
/** 업종 · 특성으로 시급 배수 */
export function wageMul(k: string | undefined, kind: string) {
  if (k === 'elite') return 1.5;
  if (k === 'surplus') return 0.5;
  if (k === 'excel' && OFFICE.has(kind)) return 1.3;
  if (k === 'parttime' && PART.has(kind)) return 1.3;
  if (k === 'nurse' && kind === 'clinic') return 1.3;
  if (k === 'doctor' && kind === 'clinic') return 2; // 124차
  return 1;
}
/** 합격 확률 (주사위) */
export function hireP(k: string | undefined, base: number, kind?: string) { return k === 'surplus' ? 1 / 30 /* 347차: 예전 열에 하나 */ : k === 'devil' ? 0 : k === 'doctor' && kind === 'clinic' ? 1 : base; } // 124차 의사: 병원 · 치과 · 약국은 바로

// ───────── 싸움
/** 무기 묶음 번호(items.ts itemGroup) · 그림 키 · 총인가 · 맨손인가 → 공격력 덤 */
export function atkBonus(k: string | undefined, w: { group: number; sprite: string; gun: boolean } | null) {
  if (!k) return 0;
  if (!w) return k === 'fighter' ? 2 : 0;
  const g = w.group, sp = w.sprite;
  switch (k) {
    case 'sashimi': return g === 10 || g === 11 ? 1 : 0;
    case 'archer': return g === 17 ? 2 : 0;
    case 'soldier': return w.gun ? 2 : 0;
    case 'kendo': return g === 13 || sp === 'katana' ? 1 : 0;
    case 'sadist': return g === 16 ? 2 : 0;
    case 'poledancer': return g === 15 ? 1 : 0;
    case 'builder': return g === 12 || g === 14 || BLUNT_TOOLS.has(sp) ? 1 : 0;
  }
  return 0;
}
const BLUNT_TOOLS = new Set(['pipe', 'crowbar', 'shovel', 'hammer', 'pickaxe', 'sledge', 'maul']);
export function defBonus(k: string | undefined) { return k === 'fighter' ? 1 : k === 'elite' ? -2 : 0; }

// ───────── 먹을 것
/** 고기 · 생선 · 해물이 든 음식 (채식주의자는 먹지 않는다) — 달걀 · 우유는 먹는다 */
export const MEAT = new Set([
  'bulgogichips', 'noodle', 'ricebox', 'padthai', 'khaoman', 'noodlesoup', 'hjerky', 'hskewer', 'hstew',
  'pizza', 'pasta', 'burger', 'steak', 'sandwich', 'ramen', 'sushi', 'bibimbap', 'kimchistew', 'tteok', 'biryani', 'friedrice', 'dimsum', 'pho', 'banhmi', 'taco', 'burrito', 'kebab',
  'friedchicken', 'tomyum', 'grilledfish', 'somtam', 'bamee', 'gimbap', 'ramyeon', 'jjajang', 'gukbap', 'samgyeop', 'naengmyeon', 'jjamppong', 'sundae', 'samgak',
  'wonton', 'charsiu', 'cartnoodle', 'congee', 'fishball',
  'croquemonsieur', 'onionsoup', 'steakfrites', 'quiche', 'jambonbeurre', // 164차 파리
]);
export const isMeat = (key: string) => MEAT.has(key.replace(/^sm:/, ''));

// ───────── 소매치기
export const PICK_BASE = 0.1, PICK_KLEPTO = 0.2;
/** 123차 우주의 쓰레기: 지옥에서 이만큼 쓰러져야 환생 */
export const TRASH_DEATHS = 100;
export const pickChance = (k: string | undefined) => (k === 'klepto' ? PICK_KLEPTO : PICK_BASE);
/** 가게에서 훔치기: 도벽은 원래 확률의 1.1배 */
export const stealMul = (k: string | undefined) => (k === 'klepto' ? 1.1 : 1);

// ───────── 글 (특성에 딸린 말 — 다른 사전은 건드리지 않는다)
export const TX: Record<Lang, {
  row: string; tip: string; chooseTitle: string; chooseSub: string; chooseHell: string; chooseOk: string; choosePick: string; chooseBuy: string; chooseCancel: string; poor: string;
  random: string; chosen: string; bought: string; boughtKeep: string; newLife: string; groups: Record<TraitDef['group'], string>; tones: Record<TraitDef['tone'], string>;
  perk: string; perkHave: string; adminLbl: string; adminSet: string; hpRange: string;
  vegNo: string; vegHungry: string; ecoCab: string; ecoFly: string; pacifist: string; saint: string; devilJob: string; devilBank: string;
  obeseAte: string; obeseShort: string; invest: string; investDown: string; debt: string; give: string; giveCap: string;
  pickBtn: string; pickFar: string; pickOk: string; pickOkHell: string; pickFail: string; pickFailHell: string; pickDone: string; pickPeer: string; pickPeerOk: string; pickPeerNone: string; pickVictim: string; pickVictimTry: string; obol: string; pickCool: string; pickNoHere: string;
  provoke: string[]; pickShout: string[]; pickShoutHell: string[];
  airportOpt: string; airportWork: string; airportHiPost: string; airportHiMine: string; airportFare: string; airportSub: string;
}> = {
  ko: {
    row: '특성', tip: '환생할 때 정해져 다음 환생까지 남는다 (천국 · 지옥에서도)',
    chooseTitle: '다음 생의 특성', chooseSub: '현실에서 무엇을 하며 살았는가 — 하나를 고른다. 다시 태어날 때까지 바뀌지 않는다.',
    chooseHell: '파샤르가 장부를 펼친다. 노전 {p}을 바치면 다음 생의 특성을 고를 수 있다. (악업 {e})',
    chooseOk: '이 특성으로 · {t}', choosePick: '하나를 고르세요', chooseBuy: '노전 {p} 바치기 · {t}', chooseCancel: '그만두기', poor: '노전이 모자랍니다. {p}닢은 있어야 합니다.',
    random: '다음 생의 특성은 주사위가 정합니다. 무엇을 하며 살게 될지는 태어나 봐야 압니다.', chosen: '다음 생의 특성 — {t}. 장부에 그렇게 적었습니다.', bought: '값은 받았습니다. 다음 생의 특성 — {t}. 장부에 적었습니다.', boughtKeep: '이미 장부에 적혀 있습니다 — {t}. 한 번 적은 것은 지우지 않습니다.',
    newLife: '이번 생의 특성 · {t}',
    groups: { work: '일 · 돈', fight: '싸움', life: '살아가는 법', soul: '영혼' },
    tones: { good: '이로움', bad: '해로움', mix: '양날' },
    perk: '다음 생의 특성 고르기 · 노전 {p}', perkHave: '다음 생의 특성 · {t} (샀음)',
    adminLbl: '특성 (시험)', adminSet: '특성을 바꿨다 · {t}', hpRange: '타고난 체력 {lo}~{hi}',
    vegNo: '채식주의자다. 고기 · 생선이 든 {item}은(는) 먹지 않는다.', vegHungry: '먹을 수 있는 음식(채식)이 없다.',
    ecoCab: '환경운동가다. 택시는 타지 않는다 — 걸어서 간다.', ecoFly: '환경운동가다. 비행기는 타지 않는다.',
    pacifist: '비폭력운동가다. 현실에서는 손을 들 수 없다.', saint: '성인은 먼저 손을 들지 않는다. (상대가 먼저 덤비면 맞선다)',
    devilJob: '아무도 당신을 쓰려 하지 않는다. (인간의 탈을 쓴 악마)', devilBank: '창구 직원이 눈을 마주치지 못한다. 거래를 거절당했다. (인간의 탈을 쓴 악마)',
    obeseAte: '끼니 — 음식 {n}개를 먹어 치웠다.', obeseShort: '끼니 — 음식이 {n}개뿐이었다. 배가 덜 찼다 (굶주림 {p}%).',
    invest: '전업 투자 · 하루 사이 은행 잔고 {p} (지금 {n})', investDown: '전업 투자 · 하루 사이 은행 잔고 {p} (지금 {n})', debt: '빚 상환 · 은행 잔고에서 빠져나갔다 · {n}',
    give: '자선 · 은행 잔고에서 저절로 기부했다 · {n}', giveCap: '자선 · 은행 잔고에서 저절로 기부했다 · {n} (선업은 하루 한도까지)',
    pickBtn: '소매치기', pickFar: '조금 더 가까이 가야 한다.', pickOk: '슬쩍 · {item}', pickOkHell: '슬쩍 · 노전 {n}닢',
    pickFail: '손이 걸렸다! 행인이 소리친다.', pickFailHell: '손이 걸렸다! 영혼이 비명을 지른다.', pickDone: '이 사람의 주머니는 이미 비었다.',
    pickPeer: '{name}의 주머니를 노린다…', pickPeerOk: '{name}의 주머니에서 슬쩍 · {item}', pickPeerNone: '{name}의 주머니는 비어 있었다.',
    pickVictim: '{name}에게 주머니를 털렸다 · −{item} (맞서 싸워도 정당방위)', pickVictimTry: '{name}이(가) 내 주머니에 손을 넣다가 들켰다. (맞서 싸워도 정당방위)', obol: '노전 {n}닢', pickCool: '방금 손을 댔다. 조금 뒤에.', pickNoHere: '여기서는 소매치기를 할 수 없다.',
    provoke: ['뭘 봐?', '얼굴이 마음에 안 들어.', '너 오늘 운 없다.', '어디서 많이 맞아 본 얼굴인데.', '그 표정 뭐냐고.', '한 대만 맞자.', '눈 깔아라.', '아까부터 거슬렸어.'],
    pickShout: ['도둑이야!', '내 지갑!', '저 사람 잡아요!', '손 치워!'], pickShoutHell: ['도둑이다! 경비병!', '내 노전!', '이 손버릇 나쁜 영혼아!'],
    airportHiPost: '어서 오세요. 표를 찾으세요? 마침 지상직도 한 사람 구하는 중이에요.', airportHiMine: '오늘 근무 들어오세요? 유니폼은 뒤에 걸려 있어요.', airportOpt: '✈ 공항 구인 공고 · 시급 {lo}~{hi}', airportWork: '출근하기 · 시급 {w}', airportFare: '8시간을 채웠다. 회사가 왕복 택시비를 내주었다 · {n}', airportSub: '공항 지상직',
  },
  th: {
    row: 'คุณสมบัติ', tip: 'กำหนดตอนเกิดใหม่และติดตัวไปจนเกิดใหม่ครั้งหน้า (แม้ในสวรรค์ · นรก)',
    chooseTitle: 'คุณสมบัติชาติหน้า', chooseSub: 'ในโลกจริงคุณเคยทำอะไร — เลือกหนึ่งอย่าง ไม่เปลี่ยนจนกว่าจะเกิดใหม่',
    chooseHell: 'ปาชาร์เปิดสมุดบัญชี ถวายโอบอล {p} เพื่อเลือกคุณสมบัติชาติหน้าได้ (ความชั่ว {e})',
    chooseOk: 'เลือกอันนี้ · {t}', choosePick: 'เลือกหนึ่งอย่าง', chooseBuy: 'ถวายโอบอล {p} · {t}', chooseCancel: 'ยกเลิก', poor: 'โอบอลไม่พอ ต้องมีอย่างน้อย {p} โอบอล',
    random: 'ลูกเต๋าจะเป็นผู้ตัดสินคุณสมบัติชาติหน้าครับ จะได้ใช้ชีวิตแบบไหน ต้องเกิดก่อนถึงจะรู้ครับ', chosen: 'คุณสมบัติชาติหน้า — {t} จดลงสมุดบัญชีเรียบร้อยแล้วครับ', bought: 'ได้รับเงินแล้วครับ คุณสมบัติชาติหน้า — {t} จดลงสมุดบัญชีเรียบร้อยแล้วครับ', boughtKeep: 'จดไว้ในสมุดบัญชีแล้วครับ — {t} อะไรที่จดลงไปแล้ว เราจะไม่ลบครับ',
    newLife: 'คุณสมบัติชาตินี้ · {t}',
    groups: { work: 'งาน · เงิน', fight: 'การต่อสู้', life: 'การใช้ชีวิต', soul: 'วิญญาณ' },
    tones: { good: 'ดี', bad: 'เสีย', mix: 'สองคม' },
    perk: 'เลือกคุณสมบัติชาติหน้า · โอบอล {p}', perkHave: 'คุณสมบัติชาติหน้า · {t} (ซื้อแล้ว)',
    adminLbl: 'คุณสมบัติ (ทดสอบ)', adminSet: 'เปลี่ยนคุณสมบัติแล้ว · {t}', hpRange: 'พลังชีวิตแต่กำเนิด {lo}~{hi}',
    vegNo: 'คุณเป็นมังสวิรัติ ไม่กิน {item} ที่มีเนื้อสัตว์ · ปลา', vegHungry: 'ไม่มีอาหารมังสวิรัติให้กิน',
    ecoCab: 'คุณเป็นนักอนุรักษ์ ไม่ขึ้นแท็กซี่ — เดินไปเอง', ecoFly: 'คุณเป็นนักอนุรักษ์ ไม่ขึ้นเครื่องบิน',
    pacifist: 'คุณเป็นนักเคลื่อนไหวสันติวิธี ในโลกจริงลงมือไม่ได้', saint: 'นักบุญไม่ลงมือก่อน (ถ้าอีกฝ่ายเริ่มก่อนก็สู้กลับได้)',
    devilJob: 'ไม่มีใครอยากจ้างคุณ (ปีศาจในคราบมนุษย์)', devilBank: 'พนักงานไม่กล้าสบตา ปฏิเสธการทำธุรกรรม (ปีศาจในคราบมนุษย์)',
    obeseAte: 'มื้อนี้ — กินอาหารไป {n} ชิ้น', obeseShort: 'มื้อนี้ — มีอาหารแค่ {n} ชิ้น ยังไม่อิ่ม (หิว {p}%)',
    invest: 'ลงทุนเต็มเวลา · ยอดเงินในบัญชีเปลี่ยนไปในหนึ่งวัน {p} (ตอนนี้ {n})', investDown: 'ลงทุนเต็มเวลา · ยอดเงินในบัญชีเปลี่ยนไปในหนึ่งวัน {p} (ตอนนี้ {n})', debt: 'ใช้หนี้ · หักจากบัญชีธนาคาร · {n}',
    give: 'การกุศล · บริจาคจากบัญชีธนาคารโดยอัตโนมัติ · {n}', giveCap: 'การกุศล · บริจาคจากบัญชีธนาคารโดยอัตโนมัติ · {n} (ได้ความดีไม่เกินขีดจำกัดรายวัน)',
    pickBtn: 'ล้วงกระเป๋า', pickFar: 'ต้องเข้าไปใกล้อีกหน่อย', pickOk: 'ล้วงได้ · {item}', pickOkHell: 'ล้วงได้ · {n} โอบอล',
    pickFail: 'ถูกจับได้คาหนังคาเขา! คนเดินผ่านตะโกนลั่น', pickFailHell: 'ถูกจับได้คาหนังคาเขา! วิญญาณกรีดร้อง', pickDone: 'กระเป๋าคนนี้ว่างแล้ว',
    pickPeer: 'กำลังเล็งกระเป๋าของ {name}…', pickPeerOk: 'ล้วงกระเป๋า {name} ได้ · {item}', pickPeerNone: 'กระเป๋าของ {name} ว่างเปล่า',
    pickVictim: 'โดน {name} ล้วงกระเป๋า · −{item} (สู้กลับได้ถือว่าป้องกันตัว)', pickVictimTry: '{name} แอบล้วงกระเป๋าคุณแต่โดนจับได้ (สู้กลับได้ถือว่าป้องกันตัว)', obol: '{n} โอบอล', pickCool: 'เพิ่งลงมือไป รอสักครู่', pickNoHere: 'ที่นี่ล้วงกระเป๋าไม่ได้',
    provoke: ['มองอะไร?', 'หน้าแกกวนตีนว่ะ', 'วันนี้แกซวยแล้ว', 'หน้าแบบนี้โดนต่อยมาเยอะสิท่า', 'ทำหน้าแบบนั้นทำไม', 'ขอต่อยสักทีเถอะ', 'หลบตาไป', 'ขวางหูขวางตามาตั้งนานแล้ว'],
    pickShout: ['ขโมย!', 'กระเป๋าฉัน!', 'ช่วยจับคนนั้นที!', 'เอามือออกไป!'], pickShoutHell: ['ขโมย! ทหารยาม!', 'โอบอลของข้า!', 'วิญญาณมือบอน!'],
    airportHiPost: 'สวัสดีค่ะ หาตั๋วอยู่หรือเปล่าคะ พอดีเรากำลังรับพนักงานภาคพื้นอยู่หนึ่งคน', airportHiMine: 'วันนี้เข้างานไหมคะ ชุดยูนิฟอร์มแขวนอยู่ข้างหลัง', airportOpt: '✈ ประกาศรับสมัครที่สนามบิน · ชั่วโมงละ {lo}~{hi}', airportWork: 'เข้างาน · ชั่วโมงละ {w}', airportFare: 'ทำครบ 8 ชั่วโมง บริษัทจ่ายค่าแท็กซี่ไปกลับให้ · {n}', airportSub: 'พนักงานภาคพื้นสนามบิน',
  },
  en: {
    row: 'Trait', tip: 'Set at rebirth and kept until the next one (even in heaven and hell)',
    chooseTitle: 'Trait for your next life', chooseSub: 'What did you do in the real world? Pick one. It stays until you are born again.',
    chooseHell: 'Pashar opens the ledger. Offer {p} obols and you may choose your next trait. (Evil {e})',
    chooseOk: 'Choose · {t}', choosePick: 'Pick one', chooseBuy: 'Offer {p} obols · {t}', chooseCancel: 'Never mind', poor: 'Not enough obols. You need at least {p}.',
    random: 'The dice will decide your trait for the next life. You’ll find out what you’ll do for a living when you’re born.', chosen: 'Your next trait — {t}. It is in the ledger.', bought: 'Payment received. Your next trait — {t}. It is in the ledger.', boughtKeep: 'It is already in the ledger — {t}. What is written stays written.',
    newLife: 'This life’s trait · {t}',
    groups: { work: 'Work · money', fight: 'Fighting', life: 'Way of life', soul: 'Soul' },
    tones: { good: 'Boon', bad: 'Burden', mix: 'Double-edged' },
    perk: 'Choose next trait · {p} obols', perkHave: 'Next trait · {t} (bought)',
    adminLbl: 'Trait (test)', adminSet: 'Trait changed · {t}', hpRange: 'Starting HP {lo}–{hi}',
    vegNo: "You're vegetarian. You won't eat {item} — it has meat or fish.", vegHungry: 'Nothing vegetarian to eat.',
    ecoCab: "You're an environmentalist. No taxis — you walk.", ecoFly: "You're an environmentalist. No planes.",
    pacifist: "You’re a nonviolent activist. You can’t attack anyone in the real world.", saint: 'A saint never strikes first. (If they come at you, you can fight back.)',
    devilJob: 'Nobody wants to hire you. (Devil in Human Skin)', devilBank: "The teller can't meet your eyes. Service refused. (Devil in Human Skin)",
    obeseAte: 'Mealtime — you polished off {n} portions of food.', obeseShort: 'Mealtime — you only had {n} portions of food. Still hungry (hunger {p}%).',
    invest: 'Full-time investing · bank balance {p} (now {n})', investDown: 'Full-time investing · bank balance {p} (now {n})', debt: 'Debt payment · taken from your bank account · {n}',
    give: 'Charity · auto-donated from your bank account · {n}', giveCap: 'Charity · automatically donated {n} from your bank account (good karma up to the daily limit)',
    pickBtn: 'Pickpocket', pickFar: 'Get a little closer.', pickOk: 'Lifted · {item}', pickOkHell: 'Lifted · {n} obols',
    pickFail: 'Caught red-handed! The passer-by shouts.', pickFailHell: 'Caught red-handed! The soul shrieks.', pickDone: 'Their pockets are already empty.',
    pickPeer: 'Going for {name}’s pocket…', pickPeerOk: 'Lifted {item} from {name}.', pickPeerNone: '{name}’s pockets were empty.',
    pickVictim: '{name} picked your pocket · −{item} (fighting back is self-defense)', pickVictimTry: '{name} reached into your pocket and got caught. (Fighting back is self-defense)', obol: '{n} obols', pickCool: 'You just tried. Wait a moment.', pickNoHere: "You can't pick pockets here.",
    provoke: ['What are you looking at?', "I don't like your face.", 'Bad day for you.', 'That face has been punched before.', "What's with that look?", 'Just one punch.', 'Eyes down.', "You've been bugging me."],
    pickShout: ['Thief!', 'My wallet!', 'Stop them!', 'Hands off!'], pickShoutHell: ['Thief! Guards!', 'My obols!', 'Sticky-fingered soul!'],
    airportHiPost: 'Welcome. Looking for a ticket? We’re also hiring one more person for our ground crew.', airportHiMine: 'Coming in for your shift today? Your uniform is hanging in the back.', airportOpt: '✈ Airport job posting · {lo}–{hi}/hr', airportWork: 'Start shift · {w}/hr', airportFare: 'You worked the full 8 hours. The company paid your round-trip taxi fare · {n}', airportSub: 'Airport ground staff',
  },
};
