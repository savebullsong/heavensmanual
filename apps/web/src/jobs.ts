// 116차 일자리: 구인 공고 · 지원(문자로 합격/탈락) · 한 가게만 · 퇴사 · 하루 8시간(현실 40분) 일하면 16시간(현실 80분) 닫힘 ·
// 노동은 최대 체력의 몇 %를 깎고(비싼 일일수록, 최대 60%), 힘든 일일수록 '피로 누적 구간'(쉬어야만 차는 칸)을 남긴다.
import type { Building } from './zone.ts';
import { kindOf, mainPoi, canWork } from './names.ts';
import type { Lang } from './i18n.ts';
import { roleFor, type Role } from './roles308.ts'; // 308차 자리(직무)

/** 게임 한 시간 = 현실 5분 (일하는 동안) */
export const JOB_HOUR_SEC = 300;
/** 하루 근무 8시간 = 현실 40분 · 끝나면 16시간(현실 80분) 문이 닫힌다 */
export const SHIFT_SEC = 8 * JOB_HOUR_SEC;
export const OFF_MS = 16 * JOB_HOUR_SEC * 1000;
/** 그만둔 가게는 현실 24시간 동안 다시 받아 주지 않는다 */
export const BAN_MS = 24 * 3600e3;
/** 지원하면 아홉에 하나 붙는다 (주사위) — 347차: 예전 셋에 하나의 3분의 1 */
export const PASS_P = 1 / 9;
/** 하루 일을 다 마치지 않고 손을 놓은 지 현실 두 시간이 지나면 새 날로 친다 (쌓인 몫은 그때 준다) */
export const DAY_GAP_MS = 2 * 3600e3;
/**
 * 피로 누적 구간 상한 (일로 쌓이는 것). 보통 하루 일은 5~30% — 몰아서 일하면(연달아 일하기) 그 위로 쌓인다.
 * 70%가 넘으면 몸이 말을 듣지 않아 일을 시작할 수 없고, 90%에 닿으면 하던 일도 손을 놓는다 (자야 풀린다)
 */
export const FATIGUE_CAP = 0.9, FATIGUE_WORK_MAX = 0.7;
/** 연달아 일하기(닫힌 동안 다른 곳에 다시 붙어 일하기): 피로가 두 배로 쌓이고 마치면 30%가 더 얹힌다 */
export const OT_FAT_MUL = 2, OT_END_FAT = 0.3;

export type JobKind = 'office' | 'clinic' | 'massage' | 'repair' | 'bar' | 'hotel' | 'food' | 'cafe' | 'laundry' | 'tailor' | 'beauty' | 'dept' | 'gym' | 'cinema' | 'shop' | 'airport';
/** 업종별 시급(방콕 바트 · 서울 · 홍콩은 시급 배수를 곱한다) · 하루 8시간을 꽉 채웠을 때 쌓이는 피로 누적 구간. 가장 낮은 시급도 최저임금(방콕 ฿50 · 서울 ₩10,320) 위 */
export const JOBS: Record<JobKind, { lo: number; hi: number; fat: number }> = {
  office: { lo: 110, hi: 190, fat: 0.08 },
  clinic: { lo: 75, hi: 120, fat: 0.1 },
  massage: { lo: 70, hi: 140, fat: 0.26 },
  repair: { lo: 65, hi: 110, fat: 0.3 },
  bar: { lo: 60, hi: 110, fat: 0.18 },
  hotel: { lo: 55, hi: 85, fat: 0.16 },
  food: { lo: 52, hi: 70, fat: 0.14 },
  cafe: { lo: 50, hi: 64, fat: 0.1 },
  laundry: { lo: 50, hi: 62, fat: 0.14 },
  tailor: { lo: 54, hi: 80, fat: 0.1 },
  beauty: { lo: 55, hi: 90, fat: 0.1 },
  dept: { lo: 52, hi: 75, fat: 0.08 },
  gym: { lo: 50, hi: 80, fat: 0.2 },
  cinema: { lo: 50, hi: 60, fat: 0.06 },
  shop: { lo: 50, hi: 60, fat: 0.05 },
  /** 122차 공항 지상직: 시급이 가장 높다 · 8시간을 채우면 회사가 왕복 택시비를 내준다 */
  airport: { lo: 170, hi: 260, fat: 0.12 },
};
const KIND_OF: Record<string, JobKind> = {
  bank: 'office', bureau_de_change: 'office', travel_agency: 'office', coworking_space: 'office', office: 'office', insurance: 'office', estate_agent: 'office', company: 'office', lawyer: 'office', notary: 'office',
  dentist: 'clinic', clinic: 'clinic', hospital: 'clinic', /* 308차: 병원도 사람을 구한다 */ pharmacy: 'clinic', chemist: 'clinic', optician: 'clinic', doctors: 'clinic', veterinary: 'clinic',
  massage: 'massage', spa: 'massage',
  hardware: 'repair', car_repair: 'repair', motorcycle_repair: 'repair', bicycle: 'repair', car_wash: 'repair', tyres: 'repair', doityourself: 'repair', electronics: 'repair', mobile_phone: 'repair',
  bar: 'bar', pub: 'bar', nightclub: 'bar', cannabis: 'bar',
  hotel: 'hotel', hostel: 'hotel', guest_house: 'hotel',
  restaurant: 'food', fast_food: 'food', food_court: 'food',
  cafe: 'cafe', bakery: 'cafe', ice_cream: 'cafe',
  laundry: 'laundry', dry_cleaning: 'laundry', tailor: 'tailor',
  hairdresser: 'beauty', beauty: 'beauty', cosmetics: 'beauty',
  mall: 'dept', department_store: 'dept', clothes: 'dept', shoes: 'dept', jewelry: 'dept', watches: 'dept', gift: 'dept', books: 'dept', toys: 'dept', variety_store: 'dept', furniture: 'dept',
  fitness_centre: 'gym', dojo: 'gym',
  cinema: 'cinema', theatre: 'cinema',
};
/** 공고가 붙지 않는 곳: 중요한 시설(광고판 빌딩 · 병원 · 관청) · 종교시설 · 학교 · 우주새 · 집 */
const NO_POST_T = new Set(['place_of_worship', 'school', 'kindergarten', 'library', 'post_office', 'advertising', 'townhall', 'police', 'fire_station', 'embassy', 'courthouse', 'government', 'residence', 'ownedhome', 'home']);
const NO_POST_CAT = new Set(['foodtruck', 'billboard', 'ujusae', 'home', 'estate', 'palace', 'sanct', 'hbank', 'atone', 'rebirth', 'loan', 'terrace', 'attraction']);
export function jobKindOf(b: Building): JobKind {
  return KIND_OF[kindOf(b)] ?? 'shop';
}
/** 공고가 붙을 수 있는 가게인가 */
export function postable(b: Building) {
  if (NO_POST_CAT.has(b.cat) || !canWork(b)) return false;
  const p = mainPoi(b);
  return !!p && !NO_POST_T.has(p.t);
}
function hash(s: string) { let h = 2166136261; for (let k = 0; k < s.length; k++) { h ^= s.charCodeAt(k); h = Math.imul(h, 16777619); } return h >>> 0; }
/** 현실 시간 한 시간마다 바뀌는 공고 번호 */
export const postHour = (now = Date.now()) => Math.floor(now / 3600e3);
export const bKey = (zone: string, b: Building) => `${zone}:${b.i0},${b.j0}`;
export interface Posting { lo: number; hi: number; kind: JobKind; role: Role }
/** 308차: 그 자리의 시급 폭 (업종의 폭 × 자리의 배수 · 가장 낮아도 최저임금 위) */
const payRange = (kind: JobKind, r: Role) => { const J = JOBS[kind], lo = Math.max(50, J.lo * r.pay); return { lo, hi: Math.max(lo + 4, J.hi * r.pay) }; };
/**
 * 이 시각 이 가게에 공고가 붙었나 — 모두가 같은 공고를 본다 (구역 · 건물 자리 · 시각으로 정한다). 붙을 수 있는 가게의 절반쯤.
 * 붙었으면 시급 폭 (방콕 바트 · mul을 곱해 그 도시 셈으로)
 */
export function postingAt(zone: string, b: Building, mul: number, now = Date.now()): Posting | null {
  if (!postable(b)) return null;
  const h = hash(`${bKey(zone, b)}@${postHour(now)}`);
  if (h % 2) return null;
  const kind = jobKindOf(b), role = roleFor(kind, kindOf(b), hash(`${bKey(zone, b)}#${postHour(now)}`)), J = payRange(kind, role);
  const u1 = ((h >>> 8) % 1000) / 1000, u2 = ((h >>> 18) % 1000) / 1000;
  const lo = J.lo + (J.hi - J.lo) * u1 * 0.6;
  const hi = Math.min(J.hi, lo + (J.hi - J.lo) * 0.4 * (0.5 + u2 / 2));
  return { lo: Math.round(lo * mul), hi: Math.max(Math.round(lo * mul) + 1, Math.round(hi * mul)), kind, role };
}
/** 122차 공항 구인 공고 — 도시마다 한 장, 매시 정각에 바뀐다 (붙는 때는 셋에 둘) */
export const airportKey = (city: string) => `airport:${city}`;
export function airportPosting(city: string, mul: number, now = Date.now()): Posting | null {
  const h = hash(`${airportKey(city)}@${postHour(now)}`);
  if (h % 3 === 0) return null;
  const role = roleFor('airport', 'airport', hash(`${airportKey(city)}#${postHour(now)}`)), J = payRange('airport', role);
  const u1 = ((h >>> 8) % 1000) / 1000, u2 = ((h >>> 18) % 1000) / 1000;
  const lo = J.lo + (J.hi - J.lo) * u1 * 0.6;
  const hi = Math.min(J.hi, lo + (J.hi - J.lo) * 0.4 * (0.5 + u2 / 2));
  return { lo: Math.round(lo * mul), hi: Math.max(Math.round(lo * mul) + 1, Math.round(hi * mul)), kind: 'airport', role };
}
/** 308차: 자리마다 몸에 드는 값 — 시급이 아니라 일의 무게로 (의사의 시급이 세 배여도 몸이 세 배로 닳지는 않는다) */
export const roleDrain = (kind: JobKind, r: Role, wageBaht: number) => Math.max(0.08, Math.min(0.6, drainOf(Math.min(JOBS[kind].hi, wageBaht / r.pay)) * r.load));
export const roleFat = (kind: JobKind, r: Role) => JOBS[kind].fat * r.fat;
/** 비싼 일일수록 몸이 많이 닳는다: 하루 8시간을 꽉 채우면 최대 체력의 10%~60% */
export function drainOf(wageBaht: number) {
  return Math.max(0.1, Math.min(0.6, 0.1 + (wageBaht - 45) / 145 * 0.5));
}

// ───────── 문자 (합격 · 탈락 · 퇴사) ─────────
type Lines = Record<Lang, string[]>;
export const PASS_TXT: Lines = {
  ko: [
    '{shop}에서 취업이 허가되었습니다. 바로 근무하실 수 있습니다. (시급 {w})',
    '{shop}에 합격하셨습니다. 시급은 {w}입니다.',
    '{shop}에서 단기근로계약에 성공하셨습니다. 시급 {w}.',
    '[{shop}] 면접 결과 안내: 합격입니다. 오늘부터 나오세요. 시급 {w}.',
    '{shop} 사장입니다. 내일 말고 지금 바로 오세요. 시급은 {w} 드릴게요.',
    '축하합니다. {shop} 채용이 확정되었습니다. 시급 {w}.', // 170차 후속: '출근은 아무 때나'를 뺐다 (근무 안내 문자가 따로 온다)
    '[{shop}] 서류 · 면접 모두 통과했습니다. 근로계약서는 생략합니다. 시급 {w}.',
    '{shop}입니다. 사람이 급해서요. 붙었습니다. 시급 {w}.',
    '[{shop}] 채용 확정 · 시급 {w} · 지각하면 그날은 없던 걸로 합니다.',
    '{shop}에서 연락드립니다. 같이 일하게 되어 반갑습니다. 시급 {w}.',
  ],
  th: [
    '{shop} อนุมัติให้คุณเข้าทำงานแล้ว เริ่มงานได้ทันที (ค่าแรงชั่วโมงละ {w})',
    'คุณผ่านการคัดเลือกที่ {shop} ค่าแรงชั่วโมงละ {w}',
    'ทำสัญญาจ้างระยะสั้นกับ {shop} สำเร็จ ค่าแรงชั่วโมงละ {w}',
    '[{shop}] แจ้งผลสัมภาษณ์: ผ่าน เริ่มงานวันนี้ ชั่วโมงละ {w}',
    'เจ้าของ {shop} พูดนะครับ ไม่ต้องรอพรุ่งนี้ มาได้เลยตอนนี้ ให้ชั่วโมงละ {w} ครับ',
    'ยินดีด้วย {shop} รับคุณเข้าทำงานแล้ว ชั่วโมงละ {w}',
    '[{shop}] ผ่านทั้งเอกสารและสัมภาษณ์ ไม่ต้องเซ็นสัญญา ชั่วโมงละ {w}',
    'จาก {shop} คนขาดพอดี คุณผ่านแล้ว ชั่วโมงละ {w}',
    '[{shop}] รับเข้าทำงาน · ชั่วโมงละ {w} · มาสายวันนั้นถือว่าไม่ได้ทำ',
    '{shop} ติดต่อมาค่ะ ยินดีที่ได้ร่วมงาน ชั่วโมงละ {w}',
  ],
  en: [
    '{shop} has approved your employment. You can start right away. ({w}/hr)',
    "You've been hired at {shop}. Pay is {w} an hour.",
    'Short-term contract with {shop} signed. {w}/hr.',
    '[{shop}] Interview result: passed. Start today. {w}/hr.',
    "{shop} owner here. Don't wait for tomorrow — come now. I'll pay {w} an hour.",
    'Congratulations, {shop} has hired you. {w}/hr.',
    '[{shop}] You passed both the application screening and the interview. We’ll skip the employment contract. {w}/hr.',
    "{shop} here. We're short-handed. You're in. {w}/hr.",
    "[{shop}] Hired · {w}/hr · Show up late and that day doesn't count.",
    "Message from {shop}: glad to have you with us. {w}/hr.",
  ],
};
export const FAIL_TXT: Lines = {
  ko: [
    '{shop}에서 서류 탈락했습니다.',
    '{shop}에서 면접 탈락했습니다.',
    '{shop}은(는) 이미 근로자가 충분합니다.',
    '{shop}은(는) 당신을 원하지 않습니다.',
    '[{shop}] 귀하의 지원에 감사드립니다. 아쉽게도 이번에는 함께하지 못하게 되었습니다.',
    '{shop}입니다. 방금 다른 분이 먼저 오셨어요.',
    '[{shop}] 경력이 부족하여 불합격 처리되었습니다.',
    '[{shop}] 서류에 적힌 이름과 얼굴이 다릅니다. 불합격입니다.',
    '{shop} 사장입니다. 눈빛이 마음에 안 들어요.',
    '[{shop}] 채용이 취소되었습니다. 사유는 안내하지 않습니다.',
    '{shop}입니다. 자리가 났다고 한 건 착오였습니다.',
    '[{shop}] 지원서가 접수되지 않았습니다. 다시 확인해 주세요. (다시 보내도 안 됩니다)',
    '{shop}입니다. 손이 너무 고와서 안 되겠네요.',
    '[{shop}] 불합격. 다음 공고를 기다려 주세요.',
  ],
  th: [
    'คุณไม่ผ่านการคัดเลือกเอกสารที่ {shop}',
    'คุณไม่ผ่านการสัมภาษณ์ที่ {shop}',
    '{shop} มีพนักงานพอแล้ว',
    '{shop} ไม่ต้องการคุณ',
    '[{shop}] ขอบคุณที่สมัคร น่าเสียดายที่ครั้งนี้เรายังไม่สามารถร่วมงานกันได้',
    'จาก {shop} เมื่อกี้มีคนมาก่อนแล้วค่ะ',
    '[{shop}] ประสบการณ์ไม่พอ ไม่ผ่านการคัดเลือก',
    '[{shop}] ชื่อในใบสมัครกับหน้าไม่ตรงกัน ไม่ผ่าน',
    'เจ้าของ {shop} พูดนะครับ ผมไม่ชอบแววตาคุณเลยครับ',
    '[{shop}] ยกเลิกการรับสมัคร ไม่แจ้งเหตุผล',
    'ติดต่อจาก {shop} ค่ะ ที่แจ้งว่ามีตำแหน่งว่างเป็นความเข้าใจผิดค่ะ',
    '[{shop}] ไม่ได้รับใบสมัครของคุณ กรุณาตรวจสอบ (ส่งใหม่ก็ไม่ได้)',
    'ติดต่อจาก {shop} ค่ะ มือคุณเนียนเกินไป เราคงรับเข้าทำงานไม่ได้ค่ะ',
    '[{shop}] ไม่ผ่าน กรุณารอประกาศรอบหน้า',
  ],
  en: [
    'Your application to {shop} didn’t pass the initial screening.',
    'You did not pass the interview at {shop}.',
    '{shop} already has enough workers.',
    '{shop} does not want you.',
    "[{shop}] Thank you for applying. Unfortunately we won't be moving forward this time.",
    '{shop} here. Someone else just got here first.',
    '[{shop}] Not enough experience. Application rejected.',
    "[{shop}] The name on your application doesn't match your face. Rejected.",
    "{shop} owner here. I don't like the look in your eyes.",
    '[{shop}] The opening has been cancelled. No reason will be given.',
    '{shop} here. The vacancy was a mistake.',
    '[{shop}] Your application was not received. Please check. (Resending will not help.)',
    "{shop} here. Your hands are too soft. Won't do.",
    '[{shop}] Rejected. Please wait for the next posting.',
  ],
};
/** 118차: 한 시간(게임)도 채 일하지 않고 그만둘 때 — 둘에 하나는 사장이 투덜거리며 일당을 주지 않는다 (싸움은 없다) */
export const SHORT_TXT: Lines = {
  ko: [
    '한 시간도 안 하고 간다고? 그럼 돈도 없어.',
    '교육만 받고 가는 거잖아. 그게 무슨 일이야. 수업료 낸 셈 쳐.',
    '앞치마 빨래 값도 안 나와. 그냥 가.',
    '와서 커피 한 잔 마시고 간 거지 뭐. 줄 거 없어.',
    '그 시간에 내가 가르친 게 더 많아. 오히려 네가 내야 돼.',
    '장부에 적을 것도 없네. 다음부턴 진득하게 해 봐.',
    '요즘 애들은 참… 됐어, 가 봐.',
    '첫날 그만두면 원래 안 주는 거야. 어디서나 그래.',
  ],
  th: [
    'ยังไม่ถึงชั่วโมงก็จะไปแล้ว? งั้นก็ไม่มีเงินนะ',
    'มาแค่ฝึกงานแล้วก็ไป นั่นไม่ใช่การทำงาน ถือว่าจ่ายค่าเรียนไปแล้วกัน',
    'แค่ค่าซักผ้ากันเปื้อนยังไม่คุ้มเลย ไปเถอะ',
    'มานั่งกินกาแฟแก้วหนึ่งแล้วก็ไป ไม่มีอะไรจะให้หรอก',
    'เวลาแค่นั้นฉันสอนแกไปมากกว่าที่แกทำงานอีก แกต้องจ่ายฉันด้วยซ้ำ',
    'ไม่มีอะไรให้จดลงบัญชีเลย คราวหน้าอดทนหน่อยนะ',
    'เด็กสมัยนี้นี่นะ… ช่างเถอะ ไปได้แล้ว',
    'ลาออกวันแรกก็ไม่ได้เงินอยู่แล้ว ที่ไหนก็เหมือนกัน',
  ],
  en: [
    "Not even an hour and you're leaving? Then there's no pay.",
    "You came for the training and left. That's not work. Call it tuition.",
    "That doesn't even cover washing your apron. Just go.",
    "You came in, had a coffee and left. Nothing to pay.",
    "I taught you more in that time than you worked. If anything, you owe me.",
    "There's nothing to write in the books. Stick it out next time.",
    "Kids these days… forget it. Off you go.",
    "Quit on day one, you don't get paid. Same everywhere.",
  ],
};
/** 퇴사할 때 사장의 말: 고마움 · 붙잡음 · 욕 (돈을 떼먹을 때는 따로) */
export const QUIT_TXT: Record<'thanks' | 'why' | 'curse' | 'stiff', Lines> = {
  thanks: {
    ko: ['그동안 고생 많았어. 남은 돈 여기 있어.', '잘 가. 어디 가서도 잘할 거야.', '아쉽네. 언제든 다시 와… 내일모레쯤.', '수고했어. 몸 챙겨.', '덕분에 가게가 좀 살았어. 고마워.'],
    th: ['ลำบากมามากนะ เงินที่เหลืออยู่นี่', 'ไปดีนะ ไปไหนก็ทำได้ดีแน่', 'น่าเสียดาย กลับมาได้เสมอ… สักมะรืนนี้', 'เหนื่อยหน่อยนะ ดูแลตัวเองด้วย', 'ร้านดีขึ้นเพราะเธอ ขอบใจนะ'],
    en: ["You worked hard. Here's what's left of your pay.", "Take care. You'll do fine wherever you go.", 'Shame. Come back any time… well, the day after tomorrow.', 'Good work. Look after yourself.', 'You kept this place going. Thank you.'],
  },
  why: {
    ko: ['왜? 시급 때문이야? …그래, 가.', '갑자기? 내가 뭐 섭섭하게 했어?', '다른 데 가 봐야 거기서 거기야.', '지금 그만두면 오늘 장사는 누가 해.', '그래, 젊을 때 여기저기 다녀 봐야지.'],
    th: ['ทำไม? เพราะค่าแรงเหรอ …ก็ได้ ไปเถอะ', 'อยู่ ๆ ก็ลาออก? ฉันทำอะไรให้ไม่พอใจเหรอ', 'ไปที่อื่นก็เหมือนกันนั่นแหละ', 'ออกตอนนี้แล้ววันนี้ใครจะขายของ', 'เออ ยังหนุ่มสาวก็ไปลองหลาย ๆ ที่'],
    en: ["Why? The pay? …Fine, go.", 'Just like that? Did I do something?', "Everywhere else is the same, you know.", "If you quit now, who's minding the shop today?", 'Fine. Young people should try a few places.'],
  },
  curse: {
    ko: ['나가. 다시는 얼굴 보이지 마.', '배은망덕한 놈. 가.', '네 대신 일할 사람은 줄을 섰어.', '그 손으로 어디 가서 밥이나 벌어먹겠냐.', '쳇, 처음부터 싹수가 노랬어.'],
    th: ['ออกไป อย่าให้เห็นหน้าอีก', 'ไอ้คนเนรคุณ ไปซะ', 'คนที่จะมาแทนต่อคิวยาวเหยียด', 'มือแบบนั้นไปที่ไหนจะหากินได้', 'ชิ แววไม่ดีมาตั้งแต่แรกแล้ว'],
    en: ["Get out. Don't show your face here again.", 'Ungrateful. Go.', "There's a queue of people to replace you.", "With hands like those you'll never make a living.", 'Tch. I knew from day one.'],
  },
  stiff: {
    ko: ['돈? 무슨 돈. 네가 깬 접시값이랑 퉁쳤어.', '남은 돈은 없어. 수습 기간이었잖아.', '그만두는 사람한테 줄 돈은 없어.', '장부에 네 이름이 없는데?'],
    th: ['เงิน? เงินอะไร หักค่าจานที่แกทำแตกไปแล้ว', 'ไม่มีเงินเหลือหรอก ยังอยู่ในช่วงทดลองงาน', 'ไม่มีเงินให้คนที่ลาออก', 'ในบัญชีไม่มีชื่อแกนี่'],
    en: ["Money? What money. It covers the plates you broke.", "Nothing left. You were on probation.", "No money for quitters.", "Your name isn't in my books."],
  },
};
