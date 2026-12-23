/**
 * 277차 — 현실의 인스턴스 던전 엔진 · 첫 번째 상설 인스턴스: 서울 '명월빌딩' (유령 빌딩)
 *
 * 인스턴스 = 거리의 문 하나 뒤에 이어진 여러 층. 층마다 방 하나(interior.ts instFloorZone)이고 계단으로 오르내린다.
 *   · 혼자 들어간다 (방 안은 혼자 — 권속 · 경호원은 함께).
 *   · 쓰러뜨린 원혼은 층마다 장부에 남는다 — 건물 밖으로 나가 INST_RESET_MS(30분) 넘게 지나면 모두 다시 선다 ("그 밤은 되풀이된다").
 *   · 끝: 3층의 원혼을 모두 흩은 뒤 막내 사원 서윤과 말하면 '퇴근 도장' — 선업 0.2(soulRest) · 돈 (하루 한 번).
 *   · 발견: 지도에 이름도 문도 없다. 가까이 지나가면 3층 창에 누군가 서 있다 — 그때부터 문이 열린다.
 * 원혼은 지옥의 망령 몸(hell.ts MONSTERS의 ghost)을 빌려 색 · 이름 · 세기만 바꾼다 — 지옥 괴물 목록(서버도 쓰는)은 건드리지 않는다.
 * 사람이 아닌 것이라 쓰러뜨려도 악업은 없다 (경험치와 그 도시의 돈 조금).
 */
import type { Lang } from './i18n.ts';
import { MONSTERS, type MonsterDef } from './hell.ts';

export type InstId = 'seoulGhost';
/** 건물 밖으로 나가 이만큼 지나면 원혼이 모두 다시 선다 */
export const INST_RESET_MS = 30 * 60_000;
/** 층 수 (1층 로비 · 2층 사무실 · 3층 기록실) */
export const GHOST_FLOORS = 3;

type L3 = Record<Lang, string>;
const L = (ko: string, th: string, en: string): L3 => ({ ko, th, en });

/** 원혼 — 바탕 망령의 몸을 빌린다 */
function ghost(key: string, base: string, name: L3, hp: number, dmg: [number, number], extra: Partial<MonsterDef> = {}): MonsterDef {
  const b = MONSTERS[base];
  return { ...b, key, name, hp, dmg, notes: [0, 0], ghost: true, meek: false, swarm: undefined, ...extra, cols: { ...(b.cols ?? {}), ...(extra.cols ?? {}) } };
}
/** 277차 명월빌딩의 원혼 */
export const GHOSTS: Record<string, MonsterDef> = {
  ghShadow: ghost('ghShadow', 'ashen', L('로비의 그림자', 'เงาในล็อบบี้', 'Lobby shade'), 420, [10, 16], { speed: 1.05, notice: 6 }),
  ghGuard: ghost('ghGuard', 'loopwraith', L('되풀이하는 경비', 'ยามที่วนซ้ำ', 'Looping night guard'), 760, [14, 22], {
    title: L('순찰 시각은 늘 02:10', 'เวลาตรวจตราคือ 02:10 เสมอ', 'Rounds always at 02:10'),
    cols: { 3: '#2a3448', 4: '#1e2638', 12: '#e8dcb0', 9: '#c8e0ff', 7: '#c8a850', 14: '#8a7a40' }, speed: 0.9, notice: 7 }),
  ghPaper: ghost('ghPaper', 'paperwraith', L('서류 망령', 'วิญญาณเอกสาร', 'File wraith'), 820, [15, 23], { speed: 0.95, notice: 7 }),
  ghWorker: ghost('ghWorker', 'loopwraith', L('야근하던 원혼', 'วิญญาณคนทำงานดึก', 'Overtime wraith'), 940, [17, 26], {
    title: L('아직 퇴근 전', 'ยังไม่ได้เลิกงาน', 'Not clocked out yet'),
    cols: { 3: '#4a4e58', 4: '#3a3e48', 12: '#f2e8c8', 9: '#c8e0ff', 7: '#d8a850', 14: '#a8904a' }, speed: 0.95, notice: 8 }),
  ghManager: ghost('ghManager', 'loopwraith', L('불탄 부장', 'ผู้จัดการที่ถูกไฟคลอก', 'The burnt manager'), 3400, [26, 38], {
    title: L('3층 기록실 책임자', 'หัวหน้าห้องเก็บเอกสารชั้น 3', 'Head of the 3F archive'),
    cols: { 3: '#2a1a16', 4: '#1a100c', 12: '#ffb070', 9: '#ff8a4a', 7: '#ff6a2a', 14: '#c84a1a', 6: '#ffd0a0' }, scale: 1.22, speed: 0.85, notice: 9, glow: '#ff8a4a' }),
};

/** 층에 서는 원혼 (id는 그 층에서 하나 · 장부에 남는 이름) */
export interface InstMob { id: string; key: keyof typeof GHOSTS; i: number; j: number }

export interface Tx277 {
  bldg: string; floor: [string, string, string]; enterAsk: string;
  find: string[]; findToast: string; locked: string;
  up: string; down: string;
  /** 층에 들어설 때 혼잣말 (층마다 여럿) */
  floorIn: [string[], string[], string[]];
  /** 원혼의 혼잣말 (말풍선) */
  bark: Record<keyof typeof GHOSTS, string[]>;
  npcName: string; npcSub: string;
  npcWait: string[]; npcTalk: string[]; npcStamp: string; npcLeave: string; npcBye: string[]; npcGone: string;
  reward: string; rewardDone: string; resetNote: string;
  /** 거리의 이름표 (찾은 뒤) */
  plate: string;
}

export const X277: Record<Lang, Tx277> = {
  ko: {
    bldg: '명월빌딩', floor: ['1층 로비', '2층 사무실', '3층 기록실'], enterAsk: '명월빌딩 안으로 들어갈까? 안은 어둡고, 혼자다.',
    find: ['…3층 창에 누군가 서 있었다. 다시 보니 아무도 없다.', '빈 건물인데, 위층에서 형광등이 한 번 깜빡였다.', '유리문에 손자국이 안쪽에서 찍혀 있다. 문이 조금 열려 있다.'],
    findToast: '명월빌딩 — 문이 열려 있다', locked: '문이 잠겨 있다. 안에서 누가 문고리를 붙잡고 있는 것처럼.',
    up: '계단 ↑ {f}', down: '계단 ↓ {f}',
    floorIn: [
      ['먼지 냄새. 그리고 탄 냄새가 아직 남아 있다.', '로비 시계가 02:10에 멈춰 있다.', '우편함마다 1996년 12월 고지서가 꽂혀 있다.'],
      ['칸막이마다 켜지지 않는 모니터. 그런데 키보드 소리가 난다.', '누군가 정수기 물을 받는 소리. 돌아보면 아무도 없다.', '야근 기록부가 펼쳐져 있다. 마지막 줄이 비어 있다.'],
      ['벽이 까맣게 그을렸다. 불은 여기서 시작됐다.', '서류 타는 냄새가 지금 막 난 것처럼 진하다.', '책상 하나에만 스탠드가 켜져 있다.'],
    ],
    bark: {
      ghShadow: ['…누구세요', '여긴 출입 금지예요…', '(발소리가 겹쳐 들린다)'],
      ghGuard: ['순찰 중입니다. 신분증.', '02시 10분, 이상 없음… 이상 없음…', '불 끄고 퇴근하세요. 불… 불…'],
      ghPaper: ['결재가 안 났어', '(종이가 바스락거리며 일어선다)', '서류 다시 올려'],
      ghWorker: ['이것만 끝내고 갈게', '부장님이 아직 안 가셨어', '오늘도 막차 놓쳤네…'],
      ghManager: ['아무도 못 나간다. 끝날 때까지.', '기록은 내가 지킨다.', '누가 불을 냈어!'],
    },
    npcName: '서윤', npcSub: '막내 사원 · 1996년 12월 입사',
    npcWait: ['…아직이에요. 부장님이 계시면 아무도 못 가요.', '(책상 밑에서 무릎을 끌어안고 떨고 있다) 아직 소리가 나요…'],
    npcTalk: ['다 가셨어요? …정말요?', '저 그날 처음으로 야근했어요. 기록 정리 다 하면 보내 준다고 해서.', '퇴근 도장을 못 찍었어요. 도장을 안 찍으면 퇴근이 아니래요.', '대신 찍어 주실래요? 여기, 제 출근부요.'],
    npcStamp: '출근부에 퇴근 도장을 찍어 준다', npcLeave: '조금 있다가', npcBye: ['…이제 가도 되는 거죠.', '고마워요. 다음엔 낮에 일하고 싶어요.'],
    npcGone: '(책상 위 스탠드만 켜져 있다. 출근부에 도장이 선명하다.)',
    reward: '서윤을 보냈다 — {p} · 선업', rewardDone: '오늘은 이미 서윤을 보냈다. 원혼들은 그 밤을 다시 되풀이할 뿐이다.',
    resetNote: '건물 밖에서 30분이 지나면 원혼들은 그 밤으로 돌아간다.',
    plate: '명월빌딩 (폐건물)',
  },
  th: {
    bldg: 'อาคารมยองวอล', floor: ['ล็อบบี้ชั้น 1', 'ออฟฟิศชั้น 2', 'ห้องเก็บเอกสารชั้น 3'], enterAsk: 'จะเข้าไปในอาคารมยองวอลไหม ข้างในมืด และต้องไปคนเดียว',
    find: ['…มีใครยืนอยู่ที่หน้าต่างชั้น 3 มองอีกทีก็ไม่มีใคร', 'ตึกร้างแท้ ๆ แต่ไฟนีออนชั้นบนกะพริบขึ้นหนึ่งครั้ง', 'ประตูกระจกมีรอยมือจากด้านใน ประตูแง้มอยู่นิดหนึ่ง'],
    findToast: 'อาคารมยองวอล — ประตูเปิดอยู่', locked: 'ประตูล็อก เหมือนมีใครจับลูกบิดไว้จากข้างใน',
    up: 'บันได ↑ {f}', down: 'บันได ↓ {f}',
    floorIn: [
      ['กลิ่นฝุ่น และกลิ่นไหม้ที่ยังไม่จางไป', 'นาฬิกาในล็อบบี้หยุดอยู่ที่ 02:10', 'ตู้จดหมายทุกช่องมีใบแจ้งหนี้ธันวาคม 1996 เสียบอยู่'],
      ['จอในทุกคอกไม่ติด แต่มีเสียงคีย์บอร์ด', 'เสียงกดน้ำจากตู้น้ำ หันไปก็ไม่มีใคร', 'สมุดลงเวลางานดึกเปิดค้างไว้ บรรทัดสุดท้ายยังว่าง'],
      ['ผนังดำเกรียมไปหมด ไฟเริ่มที่นี่', 'กลิ่นกระดาษไหม้ชัดเหมือนเพิ่งเกิด', 'มีโคมไฟตั้งโต๊ะเปิดอยู่บนโต๊ะเดียว'],
    ],
    bark: {
      ghShadow: ['…ใครน่ะ', 'ที่นี่ห้ามเข้านะ…', '(เสียงฝีเท้าซ้อนกัน)'],
      ghGuard: ['กำลังตรวจตราครับ บัตรประจำตัวด้วย', '02:10 ไม่มีอะไรผิดปกติ… ไม่มี…', 'ปิดไฟแล้วกลับบ้านได้ ไฟ… ไฟ…'],
      ghPaper: ['ยังไม่ได้อนุมัติ', '(กระดาษลุกขึ้นยืนดังกรอบแกรบ)', 'ส่งเอกสารใหม่'],
      ghWorker: ['ขอทำอันนี้ให้เสร็จก่อน', 'หัวหน้ายังไม่กลับเลย', 'วันนี้ก็พลาดรถเที่ยวสุดท้ายอีกแล้ว…'],
      ghManager: ['ไม่มีใครได้ออกไป จนกว่าจะเสร็จ', 'บันทึกพวกนี้ฉันจะเฝ้าเอง', 'ใครเป็นคนจุดไฟ!'],
    },
    npcName: 'ซอยุน', npcSub: 'พนักงานใหม่ล่าสุด · เข้างานธันวาคม 1996',
    npcWait: ['…ยังไม่ได้ค่ะ ถ้าหัวหน้ายังอยู่ ไม่มีใครกลับได้', '(กอดเข่าตัวสั่นอยู่ใต้โต๊ะ) ยังได้ยินเสียงอยู่เลยค่ะ…'],
    npcTalk: ['ทุกคนไปหมดแล้วเหรอคะ …จริงเหรอ', 'วันนั้นเป็นครั้งแรกที่ฉันอยู่ทำงานดึกค่ะ เขาบอกว่าจัดเอกสารเสร็จแล้วจะให้กลับ', 'ฉันยังไม่ได้ประทับตราเลิกงานเลยค่ะ ถ้าไม่ประทับก็ไม่นับว่าเลิกงาน', 'ช่วยประทับให้ได้ไหมคะ นี่ค่ะ สมุดลงเวลาของฉัน'],
    npcStamp: 'ประทับตราเลิกงานในสมุดลงเวลาให้', npcLeave: 'เดี๋ยวก่อน', npcBye: ['…ตอนนี้ไปได้แล้วใช่ไหมคะ', 'ขอบคุณนะคะ ชาติหน้าอยากทำงานกลางวันบ้าง'],
    npcGone: '(มีแต่โคมไฟบนโต๊ะที่ยังเปิดอยู่ ตราเลิกงานในสมุดชัดเจน)',
    reward: 'ส่งซอยุนไปแล้ว — {p} · ความดี', rewardDone: 'วันนี้ส่งซอยุนไปแล้ว พวกวิญญาณก็แค่วนกลับไปคืนนั้นอีกครั้ง',
    resetNote: 'ถ้าอยู่นอกอาคารเกิน 30 นาที พวกวิญญาณจะกลับไปสู่คืนนั้น',
    plate: 'อาคารมยองวอล (ตึกร้าง)',
  },
  en: {
    bldg: 'Myeongwol Building', floor: ['1F lobby', '2F office', '3F archive'], enterAsk: 'Go inside the Myeongwol Building? It’s dark in there, and you’ll be alone.',
    find: ['…Someone was standing at a third-floor window. Look again — no one.', 'An empty building, yet a fluorescent light upstairs flickered once.', 'Handprints on the glass door — from the inside. The door is ajar.'],
    findToast: 'Myeongwol Building — the door is open', locked: 'Locked. As if someone inside were holding the handle.',
    up: 'Stairs ↑ {f}', down: 'Stairs ↓ {f}',
    floorIn: [
      ['Dust. And the smell of burning, still here.', 'The lobby clock stopped at 02:10.', 'Every mailbox holds a bill from December 1996.'],
      ['Dead monitors in every cubicle. Yet you hear typing.', 'Someone filling a cup at the water cooler. Turn around — no one.', 'The overtime log lies open. The last line is blank.'],
      ['The walls are charred black. The fire started here.', 'The smell of burning paper is thick, as if it just happened.', 'Only one desk lamp is still on.'],
    ],
    bark: {
      ghShadow: ['…Who’s there', 'No one’s allowed in here…', '(Footsteps, doubled)'],
      ghGuard: ['On patrol. ID, please.', '02:10, all clear… all clear…', 'Lights off, go home. Lights… fire…'],
      ghPaper: ['Not approved', '(The paper rises with a rustle)', 'Resubmit it'],
      ghWorker: ['Just let me finish this', 'The manager hasn’t left yet', 'Missed the last train again…'],
      ghManager: ['Nobody leaves. Not till it’s done.', 'I guard the records.', 'Who started the fire!'],
    },
    npcName: 'Seo-yun', npcSub: 'Newest hire · joined December 1996',
    npcWait: ['…Not yet. While the manager’s here, nobody can leave.', '(Hugging her knees under the desk, shaking) I can still hear them…'],
    npcTalk: ['Is everyone gone? …Really?', 'That was my first night of overtime. They said I could go once the records were sorted.', 'I never stamped out. If you don’t stamp out, you haven’t left.', 'Would you stamp it for me? Here — my time card.'],
    npcStamp: 'Stamp her time card: clocked out', npcLeave: 'In a moment', npcBye: ['…I can go now, can’t I.', 'Thank you. Next time I’d like a day job.'],
    npcGone: '(Only the desk lamp is still on. The stamp on the time card is clear.)',
    reward: 'Seo-yun is at rest — {p} · good karma', rewardDone: 'You already set Seo-yun free today. The rest only relive that night.',
    resetNote: 'After 30 minutes outside, the ghosts return to that night.',
    plate: 'Myeongwol Building (abandoned)',
  },
};

/** 인스턴스 장부 (state.inst[id]) */
export interface InstSave { found?: number; killed?: Record<string, number>; leftAt?: number; doneDay?: string; clears?: number; /** 288차 마지막으로 들어선 때 */ inAt?: number }
/** 들어설 때: 밖에서 30분 넘게 지났으면 원혼이 모두 다시 선다.
 *  288차: 안에서 쓰러져(문으로 나오지 않아) 나간 때가 적히지 않았으면 마지막으로 들어선 때부터 센다 — 예전엔 쓰러뜨린 장부가 영영 남았다 */
export function instEnterReset(s: InstSave, now = Date.now()): boolean {
  const t0 = s.inAt ?? s.leftAt; // 문으로 나오면 inAt 을 지운다 (instLeave) — 남아 있으면 안에서 쓰러진 것
  const reset = !!(t0 && now - t0 > INST_RESET_MS && s.killed && Object.keys(s.killed).length);
  if (reset) s.killed = {};
  s.inAt = now;
  return reset;
}
/** 288차: 문으로 거리에 나왔다 — 나간 때를 적고 들어선 때는 지운다 */
export function instLeave(s: InstSave, now = Date.now()) { s.leftAt = now; delete s.inAt; }
/** 그 층의 원혼이 모두 흩어졌나 */
export function floorClear(mobs: InstMob[], s: InstSave): boolean { return mobs.every((m) => !!s.killed?.[m.id]); }
/** 하루 한 번 (현실 날짜 — 서울 시각) */
export function instDay(now = Date.now()): string { return new Date(now + 9 * 3600e3).toISOString().slice(0, 10); }
