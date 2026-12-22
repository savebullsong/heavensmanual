/**
 * 253차 문구 — 경호 회사(프라임가드) · 마피아 조직원 빌리기를 메뉴로 · 경호원 셋(비무장 · 호신 · 총기) · 해지 창 ·
 * 현실 피로도(직업 · 단련 · 전투 · 신앙) 그래프
 */
import type { Lang } from './i18n.ts';
import { X257 } from './i257.ts';
import { X247C, type EscK } from './i247c.ts';

export type GuardK = 'guard' | 'gdef' | 'ggun';
export interface Tx253 {
  /** 경호원 이름 (이것만 쓴다) */ tag: Record<GuardK, string>;
  /** 조직원 메뉴 줄 */ maf: { bat: string; gun: string };
  pgTitle: string; mafTitle: string;
  /** {p} */ perDay: string;
  sex: string; male: string; female: string;
  days: string; /** {n} */ dayN: string;
  total: string; go: string;
  note: string; noteDown: string; notePg: string; noteMaf: string; /** 마피아 사무실 말투 */ mafNote: string; mafDown: string;
  full: string; mixPg: string; mixMaf: string;
  /** {p} */ noMoney: string;
  /** {tag} */ hired: string;
  now: string; /** {t} */ left: string;
  endLeft: string; endBtn: string; endAsk: string; endYes: string; close: string;
  /** {tag} */ ended: string;
  /** {tag} */ down: string;
  /** {tag} */ sub: string;
  come: Record<'gdef' | 'ggun', string[]>;
  fight: Record<'gdef' | 'ggun', string[]>;
  idle: Record<'gdef' | 'ggun', string[]>;
  /** 쓰러진 이 대신 온 사람의 첫마디 */ subCome: string[];
  // ── 현실 피로도 ──
  fatTitle: string;
  fat: { job: string; train: string; fight: string; faith: string };
  /** {h} 일한 시간 */ fatJobSub: string;
  /** {t} 새 날까지 (윤회력) */ fatReset: string;
  /** {h} 봉사 시간 */ faithServe: string;
  faithMax: string;
  /** 오늘 봉사를 다 했다 */ serveFull: string;
}

const ko: Tx253 = {
  tag: { guard: '비무장경호원', gdef: '호신 경호원', ggun: '총기경호원' },
  maf: { bat: '조직원 · 배트', gun: '조직원 · 권총' },
  pgTitle: '프라임가드 · 경호 계약',
  mafTitle: '조직원 빌리기',
  perDay: '하루 {p}',
  sex: '성별', male: '남성', female: '여성',
  days: '기간', dayN: '{n}일',
  total: '합계', go: '계약하기',
  note: '계약 중간에 언제든 해지할 수 있지만, 치른 금액은 돌려드리지 않습니다.',
  noteDown: '계약 기간에 쓰러지면 다른 사람이 교대하러 옵니다.',
  notePg: '한 번에 두 명까지 · 마피아 조직원과 함께 쓸 수 없습니다.',
  noteMaf: '한 번에 둘까지 · 경호 회사 사람과 함께 쓸 수 없다.',
  mafNote: '중간에 끊어도 되지만, 낸 돈은 안 돌려준다.',
  mafDown: '애가 쓰러지면 다른 놈을 보낸다. 날짜는 그대로다.',
  full: '이미 두 명이 곁에 있습니다.',
  mixPg: '마피아 조직원이 곁에 있으면 경호원을 붙일 수 없습니다.',
  mixMaf: '경호원을 달고 온 사람한테는 애들 못 빌려준다.',
  noMoney: '{p}이 모자랍니다.',
  hired: '{tag}이 곁에 붙었다.',
  now: '곁에 있는 사람',
  left: '{t} 남음',
  endLeft: '남은 계약', endBtn: '계약 해지',
  endAsk: '해지하면 남은 날의 금액은 돌려받지 못합니다.',
  endYes: '해지', close: '닫기',
  ended: '{tag} 계약을 해지했다.',
  down: '{tag}이 쓰러졌다. 곧 다른 사람이 교대하러 온다.',
  sub: '{tag}이 교대하러 왔다.',
  come: {
    gdef: ['지금부터 붙겠습니다. 진압봉은 마지막에 꺼냅니다.', '반 걸음 뒤에 있겠습니다.', '오늘 동선 들었습니다. 편하게 가시죠.', '거리가 시끄럽네요. 붙어서 가겠습니다.'],
    ggun: ['허가증 확인 끝났습니다. 붙겠습니다.', '총은 마지막 수단입니다. 걱정 마십시오.', '오른쪽은 제가 봅니다.', '사람 많은 데선 제 앞으로 서 주세요.'],
  },
  fight: {
    gdef: ['물러서!', '손님한테서 떨어져!', '여기까지다!', '한 번만 더 다가와 봐!', '손 내려!'],
    ggun: ['총 내려놔!', '엎드려! 지금!', '경고는 한 번뿐이다!', '손님 뒤로!', '움직이면 쏜다!'],
  },
  idle: {
    gdef: ['저 오토바이, 아까도 지나갔습니다.', '골목은 제가 먼저 봅니다.', '이상 없습니다.', '저쪽 무리, 눈 마주치지 마십시오.', '진압봉 손잡이가 닳았네요. 오래 썼습니다.'],
    ggun: ['…', '창가 쪽 사람, 아까부터 보고 있습니다.', '차도 쪽으로는 붙지 마십시오.', '오늘은 조용하면 좋겠습니다.', '탄창 하나 더 챙겨 왔습니다.'],
  },
  subCome: ['앞 사람 대신 왔습니다. 계약은 그대로입니다.', '교대입니다. 이어서 붙겠습니다.', '회사에서 보냈습니다. 앞 사람은 병원에 있습니다.', '늦어서 죄송합니다. 지금부터 제가 맡습니다.'],
  fatTitle: '오늘의 피로',
  fat: { job: '직업', train: '단련', fight: '전투', faith: '신앙 경험치' },
  fatJobSub: '{h} / 8시간',
  fatReset: '새 날까지 {t}',
  faithMax: '최고',
  serveFull: '오늘 봉사는 여덟 시간을 다 채웠다. 윤회력 하루가 지나면 다시 할 수 있다.',
  faithServe: '봉사 {h} / 8시간',
};

const en: Tx253 = {
  tag: { guard: 'Unarmed Bodyguard', gdef: 'Self-Defense Bodyguard', ggun: 'Armed Bodyguard' },
  maf: { bat: 'Crew · Bat', gun: 'Crew · Pistol' },
  pgTitle: 'Prime Guard · Protection contract',
  mafTitle: 'Borrow a crew',
  perDay: '{p} a day',
  sex: 'Sex', male: 'Male', female: 'Female',
  days: 'Days', dayN: '{n} d',
  total: 'Total', go: 'Sign',
  note: 'You can end the contract at any time, but what you paid is not refunded.',
  noteDown: 'If they go down during the contract, someone else comes to take over.',
  notePg: 'Two at a time · cannot be used together with a mafia crew.',
  noteMaf: 'Two at a time · not together with company guards.',
  mafNote: 'Cut it off whenever you like. The money stays with us.',
  mafDown: 'If one of my guys goes down, I’ll send another. The contract still ends on the same day.',
  full: 'Two are already with you.',
  mixPg: 'We can’t assign a guard while a mafia crew is with you.',
  mixMaf: 'You came in with hired guards. No crew for you.',
  noMoney: 'You’re short {p}.',
  hired: '{tag} is now with you.',
  now: 'With you now',
  left: '{t} left',
  endLeft: 'Time left on contract', endBtn: 'End contract',
  endAsk: 'If you end it, the remaining days are not refunded.',
  endYes: 'End it', close: 'Close',
  ended: 'You ended the {tag} contract.',
  down: '{tag} went down. Someone else is coming to take over.',
  sub: '{tag} has come to take over.',
  come: {
    gdef: ['I’ll stay close from now on. The baton’s a last resort.', 'Half a step behind you.', 'I’ve got your route. Go easy.', 'Loud street today. I’ll stay close.'],
    ggun: ['Your permit checks out. I’ll stay close.', 'The gun is the last resort. Don’t worry.', 'I’ve got your right side.', 'In crowds, stay in front of me.'],
  },
  fight: {
    gdef: ['Back off!', 'Step away from my client!', 'That’s far enough!', 'Take one more step!', 'Hands down!'],
    ggun: ['Drop the gun!', 'Down! Now!', 'One warning only!', 'Behind me!', 'Move and I shoot!'],
  },
  idle: {
    gdef: ['That bike went by earlier too.', 'I’ll check the alley first.', 'All clear.', 'That group over there — don’t meet their eyes.', 'The baton grip’s worn. Had it a long time.'],
    ggun: ['…', 'Someone by the window has been watching.', 'Stay off the road side.', 'Let’s hope today stays quiet.', 'Brought a spare magazine.'],
  },
  subCome: ['I’m here instead of the last one. Same contract.', 'Shift change. I’ll take it from here.', 'The company sent me. The last one’s in hospital.', 'Sorry I’m late. I’ve got you now.'],
  fatTitle: 'Today’s fatigue',
  fat: { job: 'Work', train: 'Training', fight: 'Combat', faith: 'Faith XP' },
  fatJobSub: '{h} / 8 h',
  fatReset: '{t} to a new day',
  faithMax: 'Max',
  serveFull: 'You’ve completed all eight hours of volunteer work today. You can volunteer again on the next Samsara day.',
  faithServe: 'Service {h} / 8 h',
};

const th: Tx253 = {
  tag: { guard: 'บอดี้การ์ดไม่มีอาวุธ', gdef: 'บอดี้การ์ดป้องกันตัว', ggun: 'บอดี้การ์ดติดอาวุธปืน' },
  maf: { bat: 'ลูกน้อง · ไม้เบสบอล', gun: 'ลูกน้อง · ปืนพก' },
  pgTitle: 'ไพรม์การ์ด · สัญญาคุ้มกัน',
  mafTitle: 'ยืมลูกน้อง',
  perDay: 'วันละ {p}',
  sex: 'เพศ', male: 'ชาย', female: 'หญิง',
  days: 'ระยะเวลา', dayN: '{n} วัน',
  total: 'รวม', go: 'ทำสัญญา',
  note: 'ยกเลิกสัญญากลางทางได้ทุกเมื่อ แต่ไม่คืนเงินที่จ่ายไปแล้ว',
  noteDown: 'ถ้าล้มระหว่างสัญญา จะมีคนอื่นมาเปลี่ยนกะ',
  notePg: 'ครั้งละไม่เกินสองคน · ใช้พร้อมกับลูกน้องมาเฟียไม่ได้',
  noteMaf: 'ครั้งละไม่เกินสองคน · ใช้พร้อมกับคนของบริษัทรักษาความปลอดภัยไม่ได้',
  mafNote: 'จะเลิกกลางทางก็ได้ แต่เงินที่จ่ายแล้วไม่คืน',
  mafDown: 'ถ้าลูกน้องล้ม ข้าจะส่งคนใหม่ไปแทน วันหมดสัญญายังเท่าเดิม',
  full: 'มีอยู่ข้างตัวสองคนแล้ว',
  mixPg: 'ถ้ามีลูกน้องมาเฟียอยู่ด้วย เราส่งบอดี้การ์ดให้ไม่ได้ค่ะ',
  mixMaf: 'พาบอดี้การ์ดมาด้วยแบบนี้ ไม่ให้ยืมคนหรอก',
  noMoney: 'เงินขาดอีก {p}',
  hired: '{tag} มาอยู่ข้างตัวแล้ว',
  now: 'คนที่อยู่ข้างตัว',
  left: 'เหลือ {t}',
  endLeft: 'สัญญาที่เหลือ', endBtn: 'ยกเลิกสัญญา',
  endAsk: 'ถ้ายกเลิก จะไม่ได้เงินของวันที่เหลือคืน',
  endYes: 'ยกเลิก', close: 'ปิด',
  ended: 'ยกเลิกสัญญา {tag} แล้ว',
  down: '{tag} ล้มลง อีกเดี๋ยวจะมีคนมาเปลี่ยนกะ',
  sub: '{tag} มาเปลี่ยนกะแล้ว',
  come: {
    gdef: ['ตั้งแต่ตอนนี้ผมตามคุ้มกันครับ กระบองเอาไว้ใช้ท้ายสุด', 'ผมอยู่ข้างหลังครึ่งก้าวครับ', 'รู้เส้นทางวันนี้แล้ว เดินสบายๆ ครับ', 'ถนนวันนี้วุ่นวาย ผมจะอยู่ใกล้ ๆครับ'],
    ggun: ['ตรวจใบอนุญาตเรียบร้อย เริ่มคุ้มกันครับ', 'ปืนคือทางสุดท้าย ไม่ต้องห่วงครับ', 'ด้านขวาผมดูให้ครับ', 'ตรงที่คนเยอะ ยืนหน้าผมไว้นะครับ'],
  },
  fight: {
    gdef: ['ถอยไป!', 'ออกห่างจากลูกค้าผม!', 'แค่นั้นพอ!', 'เข้ามาอีกก้าวสิ!', 'เอามือลง!'],
    ggun: ['วางปืนลง!', 'หมอบ! เดี๋ยวนี้!', 'เตือนครั้งเดียว!', 'มาอยู่ข้างหลังผม!', 'ขยับเมื่อไหร่ยิง!'],
  },
  idle: {
    gdef: ['มอเตอร์ไซค์คันนั้น เมื่อกี้ก็ผ่านมารอบหนึ่งแล้วครับ', 'ซอยนั้นผมเข้าไปดูก่อนครับ', 'ไม่มีอะไรผิดปกติครับ', 'กลุ่มทางโน้น อย่าสบตานะครับ', 'ด้ามกระบองสึกแล้ว ใช้มานานครับ'],
    ggun: ['…', 'คนริมหน้าต่างมองมาตั้งแต่เมื่อกี้ครับ', 'อย่าเดินชิดฝั่งถนนนะครับ', 'หวังว่าวันนี้จะเงียบ ๆครับ', 'เอาแม็กกาซีนสำรองมาอีกอันครับ'],
  },
  subCome: ['มาแทนคนก่อนครับ สัญญาเหมือนเดิม', 'เปลี่ยนกะครับ ผมดูแลต่อเอง', 'บริษัทส่งมาครับ คนก่อนอยู่โรงพยาบาล', 'ขอโทษที่มาช้า ต่อจากนี้ผมดูแลเองครับ'],
  fatTitle: 'ความเหนื่อยวันนี้',
  fat: { job: 'งาน', train: 'ฝึกฝน', fight: 'ต่อสู้', faith: 'ค่าประสบการณ์ศรัทธา' },
  fatJobSub: '{h} / 8 ชม.',
  fatReset: 'อีก {t} ขึ้นวันใหม่',
  faithMax: 'สูงสุด',
  serveFull: 'วันนี้คุณทำงานอาสาครบแปดชั่วโมงแล้ว ทำได้อีกครั้งเมื่อขึ้นวันใหม่ตามปฏิทินเวียนเกิด',
  faithServe: 'จิตอาสา {h} / 8 ชม.',
};

export const X253: Record<Lang, Tx253> = { ko, th, en };

/** 경호원(회사)인가 — 조직원(마피아)이 아니면 */
export const isGuardK = (k: EscK): k is GuardK => k === 'guard' || k === 'gdef' || k === 'ggun';
/** 257차: 막기만 하는가 (경호원 셋 · 천사 비서) — 조직원은 내가 치는 자도 함께 친다 */
export const escDefends = (k: EscK) => isGuardK(k) || k === 'angel';
/** 머리 위 이름 · 알림에 쓰는 이름 */
export const escTag = (L: Lang, k: EscK) => (k === 'angel' ? X257[L].angelTag : isGuardK(k) ? X253[L].tag[k] : X247C[L].tag[k]);
/** 붙을 때 · 싸울 때 · 곁에서 한마디 */
export const escSay = (L: Lang, k: EscK, w: 'come' | 'fight' | 'idle'): string[] => (k === 'angel' ? X257[L][w === 'come' ? 'angelCome' : w === 'fight' ? 'angelFight' : 'angelIdle'] : k === 'gdef' || k === 'ggun' ? X253[L][w][k] : X247C[L][w][k]);
/** 남의 화면에 실어 보내는 종류 번호 (옛 판은 3 · 4를 비무장으로 본다) */
export const ESC_CODE: Record<EscK, number> = { guard: 0, bat: 1, gun: 2, gdef: 3, ggun: 4, angel: 5 };
export const escOfCode = (n: number): EscK => (n === 1 ? 'bat' : n === 2 ? 'gun' : n === 3 ? 'gdef' : n === 4 ? 'ggun' : n === 5 ? 'angel' : 'guard');
/** 든 것: 비무장은 맨손 · 호신은 검은 진압봉 · 총기 · 권총 조직원은 권총 · 배트 조직원은 배트 */
export const escWeapon = (k: EscK): string | null => (k === 'gun' || k === 'ggun' ? 'pistol' : k === 'bat' ? 'bat' : k === 'gdef' ? 'pipe' : null);
