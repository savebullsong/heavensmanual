/**
 * 296차 — 도시 인스턴스 5: 뉴욕 사설 교도소 '그레이필드 보관소'
 *   매디슨의 개인 창고 임대 건물. 주황색 셔터가 줄지어 있지만, 안에 보관하는 것은 물건이 아니다 — 갚지 못한 사람을 갚을 때까지 가둬 두고, 가둔 값을 다시 빚에 얹는 회사.
 *   1층 접수 · 면회실 → 2층 감방동(감방 여섯) → 3층 소장실 · 통제실.
 *   규칙 1 — 탐조등: 바닥을 훑는 불빛에 잠깐이라도 서면 경보. 가까운 교도관이 모두 돌아보고 기동반 셋이 내려온다 (층마다 세 번까지). 층의 통제 단말에 다가서면 그 층의 탐조등이 꺼진다.
 *   규칙 2 — 감방: 문마다 서류가 걸려 있다. 여섯 가운데 넷은 억울하게(또는 빚 때문에) 갇힌 이, 둘은 정말 위험한 자 (날마다 다르다). 말은 둘 다 그럴듯하다 — 서류를 읽어야 안다.
 *     억울한 이는 풀어 주면 끝까지 함께 싸운다 (쓰러져도 죽지 않는다). 위험한 자는 풀어 준 사람부터 찌른다.
 *   끝 — 소장을 눕히고 책상의 석방 명부에 서명한다: 풀어 준 사람 수만큼 모금 봉투 · 넷을 모두 가려내고 위험한 자를 하나도 풀지 않았으면 선업 0.2. 아니면 소장의 금고를 챙긴다(악업). 하루 한 번.
 */
import type { Lang } from './i18n.ts';
import type { Look } from './character.ts';
import type { Furn } from './zone.ts';
import type { FCtx } from './furn120.ts';
import type { CiDef, CiFoeDef, CiMark, CiMob, CiPlan, CiTx, CiWallCtx } from './cityinst.ts';

export const JAIL_ID = 'nycJail';
export const JAIL_ZONE = 'nyc-madison';
/** 감방 수 · 그중 억울한 이 */
export const JAIL_CELLS = 6, JAIL_GOOD = 4;
/** 석방 명부: 억울한 이 한 사람 몫 (방콕 바트 값) · 위험한 자를 풀었을 때 빠지는 몫 · 넷 모두 맞혔을 때 덤 · 소장의 금고 */
export const JAIL_PER = 5_000, JAIL_BAD = 3_000, JAIL_ALL = 4_000, JAIL_SAFE = 33_000;
/** 탐조등: 불빛 반지름(칸) · 이만큼 서 있으면 걸린다(초) · 다음 경보까지(초) · 한 층에서 부르는 기동반의 횟수 · 한 번에 몇 */
export const JAIL_LIGHT_R = 1.35, JAIL_SPOT_S = 0.35, JAIL_ALARM_CD = 22, JAIL_WAVES = 3, JAIL_WAVE_N = 3;
/** 풀려난 이의 체력 */
export const INMATE_HP = 720;

export const JAIL_FOES: Record<string, CiFoeDef> = {
  clerk: { hp: 450, wp: 'knife', look: 'clerk', speed: 1.08, dmg: [12, 18], rate: 0.7 },
  guard: { hp: 640, wp: 'pipe', look: 'guard', speed: 1, dmg: [15, 23], rate: 0.8, armor: ['cap'], gang: 'guard' },
  gunner: { hp: 660, wp: 'pistol', look: 'guard', speed: 1, dmg: [18, 26], rate: 1.3, armor: ['cap'], gang: 'guard' },
  collector: { hp: 700, wp: 'metalbat', look: 'suit', speed: 1.04, dmg: [17, 26], rate: 0.86 },
  sergeant: { hp: 1250, wp: 'metalbat', look: 'serge', speed: 1, dmg: [22, 32], rate: 0.84, size: 1.07, armor: ['cap'], gang: 'guard' },
  riot: { hp: 620, wp: 'metalbat', look: 'riot', speed: 1.1, dmg: [16, 24], rate: 0.82, size: 1.05, armor: ['helmet'], gang: 'guard' },
  warden: { hp: 3800, wp: 'goldbat', look: 'warden', speed: 1.02, dmg: [34, 48], rate: 0.84, size: 1.12 },
  shiv: { hp: 980, wp: 'dagger', look: 'inmate', speed: 1.22, dmg: [22, 32], rate: 0.6 },
};
/** 탐조등이 도는 길 (층마다 · 칸) — 길을 따라 오가고, 끝에서 잠깐 멈춘다 */
export interface JailLight { path: [number, number][]; speed: number; phase: number }
export const JAIL_LIGHTS: JailLight[][] = [
  [{ path: [[8, 6], [18, 6], [18, 11], [8, 11]], speed: 1.9, phase: 0 }, { path: [[23, 12], [23, 7], [19, 7], [19, 12]], speed: 1.5, phase: 5 }],
  [{ path: [[4, 5], [18, 5]], speed: 2.1, phase: 0 }, { path: [[24, 13], [8, 13]], speed: 2.2, phase: 6 }, { path: [[11, 7], [20, 7], [20, 11], [11, 11]], speed: 1.8, phase: 3 }],
  [{ path: [[7, 5], [19, 5], [19, 12], [7, 12]], speed: 2.1, phase: 0 }],
];
/** 그 시각의 불빛 자리: 되돌아오는 고리 (꼭짓점마다 0.8초 멈춤) */
export function jailLightAt(l: JailLight, time: number): [number, number] {
  const n = l.path.length, seg: number[] = []; let total = 0;
  for (let k = 0; k < n; k++) { const a = l.path[k], b = l.path[(k + 1) % n], s = Math.hypot(b[0] - a[0], b[1] - a[1]) / l.speed + 0.8; seg.push(s); total += s; }
  let t = (time + l.phase) % total;
  for (let k = 0; k < n; k++) { if (t <= seg[k]) { const a = l.path[k], b = l.path[(k + 1) % n], u = Math.min(1, t / (seg[k] - 0.8)); return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; } t -= seg[k]; }
  return l.path[0];
}

/** 감방 k의 자리 (뒤 벽 앞 세 칸씩) */
export const jailCell = (k: number) => ({ i: 2 + k * 3, j: 1, w: 3, d: 2 });

function plan(floor: number): CiPlan {
  const furn: Furn[] = [], marks: CiMark[] = [];
  const F = (i: number, j: number, w: number, d: number, h: number, k: string, v = 0) => furn.push({ i, j, w, d, h, kind: k, v });
  const M = (pre: string, list: [string, number, number][]): CiMob[] => list.map(([key, i, j], n) => ({ id: `${pre}${n}`, key, i, j }));
  if (floor === 0) {
    // 1층 접수 · 면회실: 뒤 벽 주황 셔터(간판의 창고) · 방탄유리 접수대와 통제 단말 · 금속 탐지문 · 면회 칸막이 줄(유리 · 수화기) · 소지품 보관함 · 엑스선 벨트 · 붙박이 걸상
    const W = 26, H = 15;
    F(3, 3, 5, 1, 30, 'jlintake'); F(8, 3, 1, 1, 34, 'jlpanel', 0);
    F(21, 1, 4, 2, 96, 'jlstair', 0);
    F(11, 5, 7, 1, 44, 'jlbooth');
    F(1, 6, 1, 5, 58, 'jllock');
    F(15, 9, 3, 1, 20, 'jlbelt');
    F(4, 12, 3, 1, 12, 'jlbench', 0); F(18, 13, 3, 1, 12, 'jlbench', 1); F(6, 7, 3, 1, 12, 'jlbench', 2);
    F(24, 9, 1, 2, 40, 'jlvend');
    marks.push({ id: 'x0', i: 8.5, j: 4.7, r: 1.2 });
    return { W, H, floor: 'jlvinyl', wall: '#9aa0a2', trim: '#d8762a', furn, marks, up: { i: 22, j: 3 }, exit: { i: 12, j: 13 },
      fromBelow: { i: 12, j: 12 }, fromAbove: { i: 22, j: 5 },
      mobs: M('j0', [
        ['clerk', 4, 5], ['clerk', 6, 5], ['guard', 9, 6], ['collector', 12, 3], ['collector', 16, 3], ['gunner', 15, 7], ['guard', 18, 10],
        ['guard', 3, 8], ['sergeant', 6, 9], ['collector', 3, 11], ['guard', 21, 11], ['gunner', 23, 12],
      ]) };
  }
  if (floor === 1) {
    // 2층 감방동: 뒤 벽 따라 감방 여섯(철창은 world 가 그린다) · 가운데 감시 초소와 통제 단말 · 붙박이 식탁 넷 · 오른쪽 뒤 위층 계단 · 왼쪽 앞 내려가는 계단
    const W = 28, H = 16;
    for (let k = 0; k < JAIL_CELLS; k++) { const c = jailCell(k); F(c.i, c.j, c.w, c.d, 2, 'jlcell', k); marks.push({ id: `g${k}`, i: c.i + 1.5, j: c.j + c.d + 0.6, r: 0.95 }); }
    F(23, 1, 4, 2, 96, 'jlstair', 0);
    F(1, 12, 3, 2, 1, 'jlstair', 1);
    F(13, 8, 4, 2, 24, 'jlpost'); F(17, 8, 1, 1, 34, 'jlpanel', 1);
    F(6, 9, 2, 2, 14, 'jltable', 0); F(21, 9, 2, 2, 14, 'jltable', 1); F(9, 12, 2, 2, 14, 'jltable', 2); F(18, 12, 2, 2, 14, 'jltable', 3);
    marks.push({ id: 'x1', i: 17.5, j: 9.8, r: 1.2 });
    return { W, H, floor: 'jlepoxy', wall: '#8e9698', trim: '#3a4248', furn, marks, up: { i: 24, j: 3 }, exit: { i: 2, j: 13 },
      fromBelow: { i: 4, j: 13 }, fromAbove: { i: 24, j: 5 },
      mobs: M('j1', [
        ['guard', 5, 5], ['guard', 9, 5], ['gunner', 12, 6], ['guard', 15, 5], ['sergeant', 15, 7], ['guard', 17, 6], ['collector', 18, 10], ['gunner', 12, 10],
        ['guard', 9, 8], ['collector', 11, 14], ['guard', 15, 13], ['guard', 17, 14], ['gunner', 22, 13], ['guard', 25, 12], ['guard', 5, 7],
      ]) };
  }
  // 3층 소장실 · 통제실: 뒤 벽 화면 벽(감방마다 하나) · 서류 캐비닛 줄(빚마다 하나) · 가운데 붉은 융단과 큰 책상(석방 명부) · 건물 모형 · 금고 · 가죽 소파
  const W = 24, H = 15;
  F(2, 1, 3, 2, 1, 'jlstair', 1);
  F(7, 1, 7, 1, 62, 'jlmon'); F(15, 1, 6, 1, 52, 'jlcab');
  F(10, 5, 8, 7, 1, 'jlrug'); F(12, 7, 4, 2, 22, 'jlwdesk');
  F(21, 1, 2, 1, 34, 'jlsafe'); F(20, 9, 2, 2, 26, 'jlmodel');
  F(5, 10, 3, 1, 20, 'jlsofa', 0); F(7, 6, 1, 1, 34, 'jlpanel', 2);
  marks.push({ id: 'x2', i: 7.5, j: 7.6, r: 1.1 }, { id: 'ledger', i: 14, j: 9.7, r: 1.2 });
  return { W, H, floor: 'jlwood', wall: '#4a3a30', trim: '#c9a23e', furn, marks, exit: { i: 3, j: 2 },
    fromBelow: { i: 4, j: 4 },
    mobs: M('j2', [
      ['warden', 14, 6], ['sergeant', 11, 7], ['collector', 17, 7], ['guard', 10, 4], ['gunner', 16, 4], ['guard', 19, 5], ['collector', 11, 11], ['guard', 14, 12],
      ['gunner', 18, 12], ['guard', 8, 12], ['guard', 21, 6], ['collector', 20, 13],
    ]) };
}

// ───────── 감방의 서류 ─────────
type L3 = Record<Lang, string>;
const L = (ko: string, th: string, en: string): L3 => ({ ko, th, en });
/** 억울한 이(good) · 위험한 자 — 서류는 사실만 적혀 있고, 말은 둘 다 그럴듯하다 */
export interface Inmate { good: boolean; sex: 'm' | 'f'; name: L3; file: L3; say: L3 }
export const INMATES: Inmate[] = [
  { good: true, sex: 'f', name: L('노라', 'โนรา', 'Nora'), file: L('[서류] 청구 사유: 병원비 412달러 미납. 구치료 하루 90달러 가산. 구치 211일째. 현재 청구액 19,402달러.', '[แฟ้ม] เหตุแห่งการเรียกเก็บ: ค้างค่าโรงพยาบาล 412 ดอลลาร์ บวกค่ากักตัววันละ 90 ดอลลาร์ กักมาแล้ว 211 วัน ยอดปัจจุบัน 19,402 ดอลลาร์', '[File] Claim: unpaid hospital bill, $412. Custody fee added at $90 a day. Day 211. Current balance: $19,402.'), say: L('…말 걸지 마세요. 말하면 상담료가 붙어요.', '…อย่าคุยกับฉันเลย คุยแล้วเขาคิดค่าปรึกษา', '…Please don\'t talk to me. They bill for conversation.') },
  { good: true, sex: 'm', name: L('월터', 'วอลเตอร์', 'Walter'), file: L('[서류] 청구 사유: 공원 벤치에서 취침 — 시설물 무단 점유. 과태료 미납. 특이 사항: 벤치 값을 물어내겠다고 여러 차례 말함.', '[แฟ้ม] เหตุแห่งการเรียกเก็บ: นอนบนม้านั่งในสวนสาธารณะ ถือเป็นการครอบครองทรัพย์สินโดยไม่ได้รับอนุญาต ค้างค่าปรับ หมายเหตุ: พูดหลายครั้งว่าจะจ่ายค่าม้านั่งให้', '[File] Claim: slept on a park bench — unauthorized occupancy. Fine unpaid. Note: has repeatedly offered to pay for the bench.'), say: L('나야 뭐, 여긴 비는 안 새. 저쪽 젊은이부터 봐 줘.', 'ฉันน่ะไม่เป็นไร ที่นี่ฝนไม่รั่ว ไปดูเด็กหนุ่มทางโน้นก่อนเถอะ', 'Me? It doesn\'t leak in here. See to the young ones first.') },
  { good: true, sex: 'm', name: L('데이비', 'เดวี', 'Davey'), file: L('[서류] 청구 사유: 개표구를 뛰어넘음 (요금 2.90달러). 재판 날짜: 미정. 연기 세 번 — 사유: 담당자 휴가, 담당자 휴가, 담당자 휴가.', '[แฟ้ม] เหตุแห่งการเรียกเก็บ: กระโดดข้ามประตูตรวจตั๋ว (ค่าโดยสาร 2.90 ดอลลาร์) วันขึ้นศาล: ยังไม่กำหนด เลื่อนสามครั้ง — เหตุผล: เจ้าหน้าที่ลาพัก ลาพัก และลาพัก', '[File] Claim: jumped a turnstile ($2.90). Hearing date: to be set. Postponed three times — reason: officer on leave, officer on leave, officer on leave.'), say: L('뭘 쳐다봐요. 열 거면 열고, 아니면 가요.', 'มองอะไร จะเปิดก็เปิด ไม่เปิดก็ไป', 'What are you staring at? Open it or keep walking.') },
  { good: true, sex: 'f', name: L('그레타', 'เกรตา', 'Greta'), file: L('[서류] 청구 사유: (비어 있음). 이전 직책: 그레이필드 회계 담당. 비고: 외부 통화 금지. 종이와 펜 지급 금지.', '[แฟ้ม] เหตุแห่งการเรียกเก็บ: (เว้นว่าง) ตำแหน่งเดิม: ฝ่ายบัญชีของเกรย์ฟิลด์ หมายเหตุ: ห้ามโทรออกข้างนอก ห้ามให้กระดาษและปากกา', '[File] Claim: (left blank). Former position: Greyfield accounting. Remarks: no outside calls. No paper or pens.'), say: L('숫자는 다 외웠어. 여기서 나가면 받아 적을 사람이 필요해.', 'จำตัวเลขได้หมดแล้ว ถ้าออกไปได้ต้องมีคนช่วยจด', 'I memorized the numbers. When I get out I\'ll need someone to write them down.') },
  { good: true, sex: 'm', name: L('콜', 'โคล', 'Cole'), file: L('[서류] 청구 사유: 채무 불이행. 신원 확인: 생년월일 불일치, 지문 불일치, 사진 불일치. 이의 신청 14회 — 처리 결과: 접수됨.', '[แฟ้ม] เหตุแห่งการเรียกเก็บ: ผิดนัดชำระหนี้ การยืนยันตัวตน: วันเกิดไม่ตรง ลายนิ้วมือไม่ตรง รูปถ่ายไม่ตรง ยื่นคัดค้าน 14 ครั้ง — ผล: รับเรื่องแล้ว', '[File] Claim: loan default. Identity check: birth date mismatch, fingerprint mismatch, photo mismatch. Appeals: 14 — outcome: received.'), say: L('내 이름이 콜인 건 맞아요. 그 콜이 아니라서 그렇지.', 'ชื่อโคลน่ะใช่ แต่ไม่ใช่โคลคนนั้น', 'My name is Cole, sure. Just not that Cole.') },
  { good: true, sex: 'f', name: L('오팔', 'โอปอล', 'Opal'), file: L('[서류] 청구 사유: 월세 두 달 연체. 면회 신청 31건 — 승인 0건. 신청인란의 글씨: 크레용.', '[แฟ้ม] เหตุแห่งการเรียกเก็บ: ค้างค่าเช่าสองเดือน คำขอเยี่ยม 31 ครั้ง — อนุมัติ 0 ครั้ง ลายมือในช่องผู้ขอ: สีเทียน', '[File] Claim: two months\' rent. Visit requests: 31 — approved: 0. Handwriting on the forms: crayon.'), say: L('밖이 지금 몇 시예요? 학교 끝날 시간인가 해서.', 'ข้างนอกตอนนี้กี่โมงแล้วคะ แค่อยากรู้ว่าโรงเรียนเลิกหรือยัง', 'What time is it outside? I was wondering if school\'s out.') },
  { good: false, sex: 'm', name: L('리스', 'รีซ', 'Reese'), file: L('[서류] 폭행 17건. 옆방 수감자 둘 입원. 도구: 칫솔. 본인 진술: “장난이었다.” 피해자 진술: 아직 말을 하지 못함.', '[แฟ้ม] ทำร้ายร่างกาย 17 คดี ผู้ต้องขังห้องข้าง ๆ เข้าโรงพยาบาลสองคน เครื่องมือ: แปรงสีฟัน คำให้การ: “แค่ล้อเล่น” คำให้การผู้เสียหาย: ยังพูดไม่ได้', '[File] Assault, 17 counts. Two neighbors hospitalized. Tool: a toothbrush. His statement: "It was a joke." Victims\' statement: not yet able to speak.'), say: L('드디어 좋은 사람이 왔네. 난 정말 아무것도 안 했어, 친구.', 'ในที่สุดก็มีคนดีมาสักที ฉันไม่ได้ทำอะไรเลยจริง ๆ นะเพื่อน', 'Finally, a kind face. I didn\'t do a thing, friend. Honest.') },
  { good: false, sex: 'm', name: L('브랜트', 'แบรนต์', 'Brandt'), file: L('[서류] 구치료 선납 24개월. 입금자: 본인. 사유란: “밖에서 나를 찾는 가족이 여럿이다. 그들의 가족이 아니라, 그들이 잃은 가족 때문에.”', '[แฟ้ม] จ่ายค่ากักตัวล่วงหน้า 24 เดือน ผู้จ่าย: เจ้าตัว เหตุผล: “ข้างนอกมีหลายครอบครัวตามหาฉัน เพราะคนในครอบครัวที่พวกเขาเสียไป”', '[File] Custody prepaid, 24 months. Payer: himself. Reason given: "Several families are looking for me outside. On account of the ones they lost."'), say: L('돈 때문에 들어왔지. 다들 그렇잖아? 문만 좀 열어 줘.', 'เข้ามาเพราะเรื่องเงินน่ะ ใคร ๆ ก็เป็นไม่ใช่เหรอ ช่วยเปิดประตูที', 'I\'m in over money. Who isn\'t? Just get the door for me.') },
  { good: false, sex: 'm', name: L('사일러스', 'ไซลัส', 'Silas'), file: L('[서류] 노인 열한 명의 예금을 “대신 찾아 드림”. 진술서 11장 첨부, 그중 4장은 유족이 작성. 반성문 11장 — 모두 같은 글씨, 같은 문장.', '[แฟ้ม] “ช่วยถอนเงินฝากแทน” ผู้สูงอายุสิบเอ็ดคน แนบคำให้การ 11 ฉบับ ในนั้น 4 ฉบับเขียนโดยครอบครัวผู้ตาย หนังสือสำนึกผิด 11 ฉบับ — ลายมือเดียวกัน ประโยคเดียวกัน', '[File] "Helped" eleven elderly people withdraw their savings. 11 statements attached, 4 of them written by next of kin. 11 letters of remorse — same hand, same sentence.'), say: L('어르신 모시고 살았어요. 그분들이 절 기다리실 텐데.', 'ผมดูแลผู้เฒ่าผู้แก่มาตลอด ป่านนี้คงรอผมอยู่', 'I looked after old folks. They must be wondering where I am.') },
  { good: false, sex: 'f', name: L('킷', 'คิต', 'Kit'), file: L('[서류] 방화 세 번. 세 번 모두 최초 신고자가 본인. 소지품 목록: 성냥, 성냥, 성냥, 어린이 소방 교육 수료증.', '[แฟ้ม] วางเพลิงสามครั้ง ผู้แจ้งเหตุคนแรกทั้งสามครั้งคือเจ้าตัว รายการของที่พกมา: ไม้ขีด ไม้ขีด ไม้ขีด และใบประกาศอบรมดับเพลิงสำหรับเด็ก', '[File] Arson, three times. First to report all three: herself. Belongings: matches, matches, matches, a children\'s fire-safety certificate.'), say: L('난 신고한 죄밖에 없어. 신고한 사람을 가두다니, 말이 돼?', 'ฉันผิดแค่ที่แจ้งเหตุ ขังคนแจ้งเหตุเนี่ยนะ มีเหตุผลที่ไหน', 'All I did was call it in. They lock up the one who calls? Does that make sense to you?') },
];
/** 오늘의 감방 여섯 (INMATES 의 번호) */
export function jailRoster(rnd: () => number = Math.random): number[] {
  const mix = (a: number[]) => { for (let k = a.length - 1; k > 0; k--) { const q = Math.floor(rnd() * (k + 1)); [a[k], a[q]] = [a[q], a[k]]; } return a; };
  const g = mix(INMATES.map((x, k) => (x.good ? k : -1)).filter((k) => k >= 0)).slice(0, JAIL_GOOD), b = mix(INMATES.map((x, k) => (x.good ? -1 : k)).filter((k) => k >= 0)).slice(0, JAIL_CELLS - JAIL_GOOD);
  return mix([...g, ...b]);
}

// ───────── 글 ─────────
export interface TxJail extends CiTx {
  lightHint: string; alarm: string[]; wave: string[]; lightOff: string;
  cellName: string; open: string; leave: string; opened: string;
  freed: string[]; freedToast: string; shivs: string[]; shivToast: string; inmateFight: string[]; inmateIdle: string[]; inmateDown: string[]; inmateIn: string[]; inmateLook: string;
  wardenUp: string; doneToday: string; deskOpen: string; deskSum: string; sign: string; safe: string; later: string;
  signLines: string[]; safeLines: string[]; signToast: string; safeToast: string; signNone: string;
}
const KO: TxJail = {
  bldg: '그레이필드 보관소', plate: 'GREYFIELD STORAGE', floors: ['1층 접수 · 면회실', '2층 감방동', '3층 소장실'],
  find: [
    '(개인 창고 임대 건물. 주황색 셔터가 줄지어 있다. 그런데 셔터 안쪽에서 누가 벽을 두드린다. 세 번, 쉬고, 세 번.)',
    '(간판에는 “무엇이든 안전하게 보관해 드립니다”. 입구에 면회 시간표가 붙어 있다.)',
    '…창고에 면회 시간이 왜 필요하지.',
  ],
  findToast: '그레이필드 보관소 — 셔터 옆 직원용 문을 찾았다',
  locked: '개인 창고 임대 건물이다. 직원용 문은 굳게 닫혀 있다.',
  enterAsk: '그레이필드 보관소에 들어갈까? 창고 간판을 단 사설 교도소다. 바닥을 훑는 탐조등에 걸리면 기동반이 내려온다. 감방에는 억울하게 갇힌 사람도, 갇혀 마땅한 사람도 있다.',
  floorIn: [
    ['(접수대 위 안내문: “퇴소 절차 안내 — 1. 청구액 완납.” 2번은 없다.)', '면회 칸마다 수화기가 두 개씩. 한쪽 수화기의 줄은 전부 잘려 있다.', '번호표 기계가 돌아간다. 지금 부르는 번호는 0041. 손에 쥔 사람은 8,216번.'],
    ['(여섯 개의 철창. 문마다 서류가 한 장씩 꽂혀 있다.)', '식탁도 걸상도 바닥에 박혀 있다. 움직이는 것은 불빛뿐이다.', '누군가 낮은 소리로 노래를 부르다, 불빛이 지나가면 멈춘다.'],
    ['(캐비닛마다 이름 대신 금액이 적혀 있다.)', '벽 가득 화면이 켜져 있다. 감방 하나에 화면 하나, 그 밑에 오늘 올라간 이자.', '두꺼운 융단이 발소리를 삼킨다. 이 방에서만 창밖이 보인다.'],
  ],
  title: { clerk: '접수원', guard: '교도관', gunner: '감시원', collector: '추심원', sergeant: '당직 반장', riot: '기동반', warden: '소장 홀든 그레이', shiv: '풀려난 자' },
  bark: {
    clerk: ['번호표 뽑으셨어요?', '예약 없이는 못 들어오십니다. 못 나가시기도 하고요.', '이 서류에 서명부터 하세요. 읽지는 마시고요.', '(도장을 거꾸로 쥔다)'],
    guard: ['면회 시간 끝났어.', '번호 대. 이름 말고 번호.', '여기선 때린 값도 네 앞으로 달아 둬.', '손 보이게 들어. 양손 다.', '(열쇠 꾸러미를 흔든다)'],
    gunner: ['거기 서. 경고는 한 번이야.', '빗나가도 청구서는 나간다.', '바닥에 엎드려. 바닥 쓰는 값은 빼 주지.', '(귀에 꽂은 무전기를 누른다)'],
    collector: ['원금은 못 봐줘도 이자는 더 붙여 줄 수 있어.', '너, 우리 장부에 있는 얼굴 같은데.', '빚은 늙지 않아. 사람만 늙지.', '갚을 능력이 없으면 갚을 시간을 드립니다. 아주 많이.'],
    sergeant: ['점호! 하나가 많다!', '밤새 조용했는데 네가 망쳤어.', '이 층에서는 내가 법이고 간식이야.', '규칙 하나. 규칙은 내가 정한다.'],
    riot: ['기동반 진입!', '방패 없이도 충분해.', '넘어뜨리고, 묶고, 청구한다.', '비켜서, 다 비켜서!'],
    warden: ['나는 사람을 가두지 않아. 보관할 뿐이지.', '한 사람당 하루 구십 달러. 이 도시에서 제일 비싼 방이야.', '네가 연 문마다 손해가 얼만지 아나?', '법원은 열두 달이 걸려. 나는 십이 분이면 돼.', '이 방망이는 우수 기업상 부상이었어. 아직 한 번도 진 적이 없지.'],
    shiv: ['문 열어 준 값이야.', '착한 사람은 등을 잘 보여 주더라.', '서류를 읽었어야지.', '(소매에서 무언가 번뜩인다)'],
  },
  hurt: ['컥!', '지원 요청!', '산재 처리… 되나…', '으윽!'],
  spot: ['저 사람 번호표 없어!', '외부인이다!', '문 잠가!', '거기, 멈춰!'],
  bossDown: '소장 홀든 그레이가 쓰러졌다 — 책상 위에 석방 명부가 펼쳐져 있다',
  resetNote: '보관소를 나왔다 — 30분이 지나면 교대 근무자들이 다시 선다',
  floorClear: '이 층은 조용해졌다', floorLeft: '이 층에 {n} 남았다',
  lightHint: '탐조등에 걸리면 기동반이 내려온다 — 통제 단말로 끌 수 있다',
  alarm: ['경보 — 탐조등에 걸렸다', '경보 — 불빛이 나를 잡았다'], wave: ['기동반 진입!', '계단에서 군화 소리가 난다!'],
  lightOff: '통제 단말을 껐다 — 이 층의 탐조등이 꺼진다',
  cellName: '감방 {n}호', open: '문을 연다', leave: '그냥 둔다', opened: '(비어 있는 감방. 서류만 남아 바람에 흔들린다.)',
  freed: ['고마워요. 싸울 줄은 모르지만, 의자는 던질 수 있어요.', '진짜 열렸네. …좋아요, 같이 가요.', '이 문이 안쪽에서도 열리는 줄 알았어요. 아니었군요.', '저 불빛부터 어떻게 좀 해 줘요. 아홉 달을 저 밑에서 잤어요.'],
  freedToast: '{name} — 함께 싸운다', shivs: ['문 열어 줘서 고마워. 이건 답례.', '서류를 끝까지 읽었어야지, 친구.'], shivToast: '{name} — 갇혀 마땅한 자였다',
  inmateFight: ['이건 상담료다!', '이자까지 돌려주마!', '의자 받아라!', '번호 말고 이름으로 불러!'], inmateIdle: ['바깥 공기 냄새가 벌써 나는 것 같아요.', '앞장서요. 뒤는 우리가 볼게요.', '오늘이 며칠이에요?', '나가면 제일 먼저 커피부터 마실 거예요.'],
  inmateDown: ['난 괜찮으니… 먼저 가요…', '여기서 잠깐만 앉아 있을게요…'], inmateIn: ['(철창을 톡톡 두드린다)', '거기 누구예요?', '…불빛 조심해요.', '이 문, 밖에서만 열려요.'], inmateLook: '주황색 옷에 번호가 박혀 있다. 가슴의 이름표 자리는 비어 있다.',
  wardenUp: '책상 서랍마다 자물쇠가 걸려 있다. 소장이 두 눈을 뜨고 있는 동안은 열 수 없다.',
  doneToday: '(석방 명부에 오늘 날짜가 적혀 있다. 잉크가 아직 덜 말랐다.)',
  deskOpen: '석방 명부가 펼쳐져 있다. 서명란은 비어 있다. 소장의 만년필은 아직 따뜻하다.',
  deskSum: '내가 문을 열어 준 사람 {n}명. 이 명부에 서명하면 그 사람들의 빚은 여기서 끝난다.',
  sign: '석방 명부에 서명한다', safe: '소장의 금고만 챙긴다', later: '조금 더 둘러본다',
  signLines: ['(이름을 하나씩 적는다. 번호가 아니라 이름으로.)', '(아래층에서 문 열리는 소리가 난다. 누군가 웃고, 누군가 운다. 구분은 잘 되지 않는다.)'],
  safeLines: ['(금고 안의 지폐는 빳빳하다. 명부는 그대로 덮어 둔다.)', '(화면 속 감방 불이 하나씩 꺼진다. 점호 시간이다.)'],
  signToast: '풀려난 사람들이 모은 봉투 — {p}', safeToast: '소장의 금고를 챙겼다 — {p}', signNone: '서명할 이름이 하나도 없다. 감방 문을 연 적이 없다.',
};
const TH: TxJail = {
  bldg: 'โกดังเกรย์ฟิลด์', plate: 'GREYFIELD STORAGE', floors: ['ชั้น 1 รับตัว · ห้องเยี่ยม', 'ชั้น 2 แดนขัง', 'ชั้น 3 ห้องพัศดี'],
  find: [
    '(ตึกให้เช่าห้องเก็บของ ประตูม้วนสีส้มเรียงเป็นแถว แต่มีใครเคาะผนังจากข้างใน สามครั้ง หยุด แล้วก็สามครั้ง)',
    '(ป้ายเขียนว่า “เก็บรักษาทุกอย่างอย่างปลอดภัย” แต่ที่ทางเข้ามีตารางเวลาเยี่ยมติดอยู่)',
    '…โกดังจะมีเวลาเยี่ยมไปทำไม',
  ],
  findToast: 'โกดังเกรย์ฟิลด์ — พบประตูพนักงานข้างประตูม้วน',
  locked: 'ตึกให้เช่าห้องเก็บของ ประตูพนักงานปิดสนิท',
  enterAsk: 'จะเข้าไปในโกดังเกรย์ฟิลด์ไหม มันคือคุกเอกชนที่ติดป้ายโกดัง ถ้าโดนไฟฉายส่องพื้นจับได้ หน่วยปราบจลาจลจะลงมา ในห้องขังมีทั้งคนที่ถูกขังอย่างไม่เป็นธรรม และคนที่สมควรถูกขัง',
  floorIn: [
    ['(ประกาศบนเคาน์เตอร์: “ขั้นตอนการออก — 1. ชำระยอดทั้งหมด” ไม่มีข้อ 2)', 'ช่องเยี่ยมมีหูโทรศัพท์ช่องละสองอัน สายของฝั่งหนึ่งถูกตัดหมดทุกช่อง', 'เครื่องกดบัตรคิวยังทำงาน ตอนนี้เรียกเลข 0041 คนที่นั่งอยู่ถือเลข 8,216'],
    ['(ลูกกรงหกห้อง ทุกประตูเสียบแฟ้มไว้หนึ่งแผ่น)', 'ทั้งโต๊ะทั้งเก้าอี้ยึดติดกับพื้น สิ่งที่ขยับมีแต่แสงไฟ', 'มีคนร้องเพลงเบา ๆ พอไฟส่องผ่านก็หยุด'],
    ['(ตู้เอกสารทุกตู้เขียนจำนวนเงินแทนชื่อ)', 'จอเต็มผนัง ห้องขังละหนึ่งจอ ใต้จอคือดอกเบี้ยที่ขึ้นวันนี้', 'พรมหนากลืนเสียงฝีเท้า มีแค่ห้องนี้ที่มองเห็นข้างนอก'],
  ],
  title: { clerk: 'พนักงานรับเรื่อง', guard: 'ผู้คุม', gunner: 'พลเฝ้าระวัง', collector: 'คนทวงหนี้', sergeant: 'หัวหน้าเวร', riot: 'หน่วยปราบจลาจล', warden: 'พัศดีโฮลเดน เกรย์', shiv: 'คนที่ถูกปล่อย' },
  bark: {
    clerk: ['กดบัตรคิวหรือยังคะ', 'ไม่นัดไว้เข้าไม่ได้ค่ะ ออกก็ไม่ได้เหมือนกัน', 'เซ็นเอกสารนี้ก่อน ไม่ต้องอ่านนะคะ', '(จับตรายางกลับหัว)'],
    guard: ['หมดเวลาเยี่ยมแล้ว', 'บอกเลขมา ไม่ใช่ชื่อ เลข', 'ที่นี่ค่าตีก็ลงบัญชีแกนะ', 'ยกมือให้เห็น ทั้งสองข้าง', '(เขย่าพวงกุญแจ)'],
    gunner: ['หยุดตรงนั้น เตือนครั้งเดียว', 'ยิงพลาดก็ส่งบิลอยู่ดี', 'หมอบลงกับพื้น ค่าใช้พื้นจะลดให้', '(กดวิทยุที่หู)'],
    collector: ['เงินต้นลดไม่ได้ แต่ดอกเบี้ยเพิ่มให้ได้', 'หน้าแกคุ้น ๆ เหมือนอยู่ในบัญชีเรา', 'หนี้ไม่แก่หรอก มีแต่คนที่แก่', 'ถ้าไม่มีปัญญาจ่าย เรามีเวลาให้จ่าย เยอะมากด้วย'],
    sergeant: ['เช็กยอด! เกินมาหนึ่ง!', 'เงียบมาทั้งคืน แกทำพังหมด', 'ชั้นนี้ฉันคือกฎหมาย', 'กฎข้อหนึ่ง ฉันเป็นคนตั้งกฎ'],
    riot: ['หน่วยปราบจลาจลเข้าพื้นที่!', 'ไม่มีโล่ก็เอาอยู่', 'ล้ม มัด แล้วส่งบิล', 'หลบไป หลบไปให้หมด!'],
    warden: ['ฉันไม่ได้ขังคน แค่เก็บรักษาไว้', 'คนละเก้าสิบดอลลาร์ต่อวัน ห้องที่แพงที่สุดในเมืองนี้', 'รู้ไหมว่าประตูที่แกเปิดแต่ละบานขาดทุนเท่าไร', 'ศาลใช้เวลาสิบสองเดือน ฉันใช้สิบสองนาที', 'ไม้เบสบอลอันนี้ได้มาพร้อมรางวัลบริษัทดีเด่น ยังไม่เคยแพ้เลย'],
    shiv: ['นี่ค่าเปิดประตู', 'คนใจดีชอบหันหลังให้นะ', 'น่าจะอ่านแฟ้มก่อน', '(มีอะไรวาววับออกมาจากแขนเสื้อ)'],
  },
  hurt: ['อั่ก!', 'ขอกำลังเสริม!', 'เบิกค่ารักษา… ได้ไหม…', 'โอ๊ย!'],
  spot: ['คนนั้นไม่มีบัตรคิว!', 'คนนอก!', 'ล็อกประตู!', 'หยุดตรงนั้น!'],
  bossDown: 'พัศดีโฮลเดน เกรย์ล้มลงแล้ว — บนโต๊ะมีบัญชีปล่อยตัวเปิดอยู่',
  resetNote: 'ออกจากโกดังแล้ว — อีก 30 นาทีเวรผลัดใหม่จะกลับมายืนประจำที่',
  floorClear: 'ชั้นนี้เงียบลงแล้ว', floorLeft: 'ชั้นนี้เหลืออีก {n}',
  lightHint: 'ถ้าโดนไฟส่องจับได้ หน่วยปราบจลาจลจะลงมา — ปิดได้ที่แผงควบคุม',
  alarm: ['สัญญาณเตือน — โดนไฟส่องจับได้', 'สัญญาณเตือน — แสงไฟจับตัวฉันแล้ว'], wave: ['หน่วยปราบจลาจลเข้าพื้นที่!', 'มีเสียงรองเท้าบูตจากบันได!'],
  lightOff: 'ปิดแผงควบคุมแล้ว — ไฟส่องของชั้นนี้ดับลง',
  cellName: 'ห้องขัง {n}', open: 'เปิดประตู', leave: 'ปล่อยไว้อย่างนั้น', opened: '(ห้องขังว่างเปล่า เหลือแต่แฟ้มแกว่งไปตามลม)',
  freed: ['ขอบคุณนะ สู้ไม่เป็นหรอก แต่ขว้างเก้าอี้เป็น', 'เปิดจริงด้วย …เอาสิ ไปด้วยกัน', 'นึกว่าประตูนี้เปิดจากข้างในได้ ที่แท้ไม่ใช่', 'จัดการไฟนั่นก่อนเถอะ นอนอยู่ใต้มันมาเก้าเดือน'],
  freedToast: '{name} — ร่วมสู้ด้วย', shivs: ['ขอบใจที่เปิดประตู นี่ของตอบแทน', 'น่าจะอ่านแฟ้มให้จบนะเพื่อน'], shivToast: '{name} — คนนี้สมควรถูกขัง',
  inmateFight: ['นี่ค่าปรึกษา!', 'คืนให้พร้อมดอกเบี้ย!', 'รับเก้าอี้ไป!', 'เรียกชื่อ อย่าเรียกเลข!'], inmateIdle: ['เหมือนได้กลิ่นอากาศข้างนอกแล้ว', 'นำไปเลย ข้างหลังพวกเราดูให้', 'วันนี้วันที่เท่าไรแล้ว', 'ออกไปได้จะกินกาแฟก่อนเลย'],
  inmateDown: ['ฉันไม่เป็นไร… ไปก่อนเลย…', 'ขอนั่งตรงนี้แป๊บหนึ่ง…'], inmateIn: ['(เคาะลูกกรงเบา ๆ)', 'ใครอยู่ตรงนั้น', '…ระวังไฟนะ', 'ประตูนี้เปิดได้แค่จากข้างนอก'], inmateLook: 'ชุดสีส้มมีหมายเลขพิมพ์อยู่ ช่องป้ายชื่อบนอกว่างเปล่า',
  wardenUp: 'ลิ้นชักโต๊ะล็อกทุกชั้น ตราบใดที่พัศดียังลืมตาอยู่ก็เปิดไม่ได้',
  doneToday: '(บัญชีปล่อยตัวลงวันที่วันนี้ไว้แล้ว หมึกยังไม่แห้งดี)',
  deskOpen: 'บัญชีปล่อยตัวเปิดอยู่ ช่องลงชื่อยังว่าง ปากกาหมึกซึมของพัศดียังอุ่น',
  deskSum: 'คนที่ฉันเปิดประตูให้ {n} คน ถ้าลงชื่อในบัญชีนี้ หนี้ของพวกเขาจะจบลงตรงนี้',
  sign: 'ลงชื่อในบัญชีปล่อยตัว', safe: 'เอาแค่ตู้เซฟของพัศดี', later: 'ขอดูต่ออีกหน่อย',
  signLines: ['(เขียนชื่อทีละคน ไม่ใช่เลข แต่เป็นชื่อ)', '(มีเสียงประตูเปิดจากชั้นล่าง บางคนหัวเราะ บางคนร้องไห้ แยกไม่ค่อยออก)'],
  safeLines: ['(ธนบัตรในเซฟยังกรอบใหม่ ปิดบัญชีไว้อย่างเดิม)', '(ไฟห้องขังในจอดับลงทีละห้อง ถึงเวลาเช็กยอดแล้ว)'],
  signToast: 'ซองที่คนถูกปล่อยช่วยกันรวบรวม — {p}', safeToast: 'เอาเงินในเซฟของพัศดีไปแล้ว — {p}', signNone: 'ไม่มีชื่อให้ลงเลย ยังไม่เคยเปิดประตูห้องขังสักบาน',
};
const EN: TxJail = {
  bldg: 'Greyfield Storage', plate: 'GREYFIELD STORAGE', floors: ['1F Intake & visits', '2F Cell block', '3F Warden\'s office'],
  find: [
    '(A self-storage building, rows of orange shutters. But someone is knocking from inside one. Three times, a pause, three times.)',
    '(The sign says "We keep anything safe." There is a visiting schedule taped by the entrance.)',
    '…Why would a warehouse need visiting hours?',
  ],
  findToast: 'Greyfield Storage — you found the staff door beside the shutters',
  locked: 'A self-storage building. The staff door is shut tight.',
  enterAsk: 'Go into Greyfield Storage? It is a private prison behind a warehouse sign. If a searchlight catches you, the riot squad comes down. Some in the cells were locked up unjustly. Some belong there.',
  floorIn: [
    ['(A notice on the counter: "How to leave — 1. Pay the full balance." There is no 2.)', 'Every visiting booth has two handsets. On one side all the cords are cut.', 'The ticket machine is still running. Now serving 0041. The person waiting holds 8,216.'],
    ['(Six barred doors. A file is clipped to each.)', 'The tables and stools are bolted down. Only the lights move.', 'Someone hums a song, and stops whenever the light goes by.'],
    ['(The cabinets are labeled with amounts instead of names.)', 'A wall of screens. One cell to a screen, and under each, today\'s interest.', 'The thick carpet swallows your steps. This is the only room with a view.'],
  ],
  title: { clerk: 'Intake clerk', guard: 'Guard', gunner: 'Watchman', collector: 'Collector', sergeant: 'Shift sergeant', riot: 'Riot squad', warden: 'Warden Holden Grey', shiv: 'The released' },
  bark: {
    clerk: ['Did you take a number?', 'No entry without an appointment. No exit either.', 'Sign this first. Please don\'t read it.', '(Grips the rubber stamp upside down)'],
    guard: ['Visiting hours are over.', 'Your number. Not your name, your number.', 'In here we bill you for the beating too.', 'Hands where I can see them. Both.', '(Shakes the key ring)'],
    gunner: ['Stop right there. You get one warning.', 'Even if I miss, the invoice goes out.', 'On the floor. I\'ll waive the floor fee.', '(Presses the radio in his ear)'],
    collector: ['I can\'t cut the principal, but I can add interest.', 'You look like someone in our books.', 'Debt never gets old. Only people do.', 'If you can\'t pay, we give you time. Lots of it.'],
    sergeant: ['Head count! One too many!', 'Quiet all night, and you had to ruin it.', 'On this floor I\'m the law.', 'Rule one. I make the rules.'],
    riot: ['Riot squad, moving in!', 'Don\'t even need the shield.', 'Knock down, tie up, bill.', 'Clear the way, clear the way!'],
    warden: ['I don\'t lock people up. I keep them.', 'Ninety dollars a head, a day. The priciest rooms in the city.', 'Do you know what each door you opened costs me?', 'A court takes twelve months. I take twelve minutes.', 'This bat came with a business award. It has never lost.'],
    shiv: ['This is for the door.', 'Kind people are so quick to turn their backs.', 'You should have read the file.', '(Something glints in the sleeve)'],
  },
  hurt: ['Ghk!', 'Requesting backup!', 'Is this… covered…', 'Argh!'],
  spot: ['That one has no ticket!', 'Outsider!', 'Lock the doors!', 'You there, stop!'],
  bossDown: 'Warden Holden Grey is down — the release register lies open on the desk',
  resetNote: 'You left the warehouse — in 30 minutes the next shift takes its posts',
  floorClear: 'This floor has gone quiet', floorLeft: '{n} left on this floor',
  lightHint: 'If a searchlight catches you, the riot squad comes down — a control terminal can shut it off',
  alarm: ['Alarm — a searchlight caught you', 'Alarm — the light has you'], wave: ['Riot squad, moving in!', 'Boots on the stairs!'],
  lightOff: 'Control terminal off — the searchlights on this floor go dark',
  cellName: 'Cell {n}', open: 'Open the door', leave: 'Leave it shut', opened: '(An empty cell. Only the file is left, swaying in the draft.)',
  freed: ['Thank you. I can\'t fight, but I can throw a chair.', 'It really opened. …All right, I\'m with you.', 'I always thought this door opened from the inside. It didn\'t.', 'Do something about that light first. I slept under it for nine months.'],
  freedToast: '{name} — fighting at your side', shivs: ['Thanks for the door. Here\'s your tip.', 'Should have read to the end of the file, friend.'], shivToast: '{name} — belonged in there',
  inmateFight: ['Here\'s your consultation fee!', 'Paid back with interest!', 'Catch this chair!', 'Call me by my name, not my number!'], inmateIdle: ['I can almost smell the outside already.', 'Lead on. We\'ll watch your back.', 'What day is it today?', 'First thing I\'ll do out there is get a coffee.'],
  inmateDown: ['I\'m fine… go on ahead…', 'I\'ll just sit here a moment…'], inmateIn: ['(Taps on the bars)', 'Who\'s there?', '…Watch out for the light.', 'This door only opens from outside.'], inmateLook: 'A number is stenciled on the orange clothes. The space for a name tag is empty.',
  wardenUp: 'Every drawer is locked. Not while the warden still has his eyes open.',
  doneToday: '(The release register carries today\'s date. The ink is not quite dry.)',
  deskOpen: 'The release register lies open. The signature line is blank. The warden\'s fountain pen is still warm.',
  deskSum: 'People you opened a door for: {n}. Sign this register and what they owe ends here.',
  sign: 'Sign the release register', safe: 'Just take the warden\'s safe', later: 'Look around a little more',
  signLines: ['(You write them down one by one. Names, not numbers.)', '(Doors open downstairs. Someone laughs, someone cries. It is hard to tell which is which.)'],
  safeLines: ['(The notes in the safe are crisp. You close the register as it was.)', '(On the screens the cell lights go out one by one. Head count.)'],
  signToast: 'An envelope from the people you freed — {p}', safeToast: 'You took the warden\'s safe — {p}', signNone: 'There is no name to sign for. You never opened a cell.',
};
export const XJ: Record<Lang, TxJail> = { ko: KO, th: TH, en: EN };

// ───────── 옷 ─────────
const SKINS = ['#e6c0a0', '#c99470', '#6e4a34'];
export function inmateLook(sex: 'm' | 'f', seed: number): Look {
  const sk = seed % 3, skin = SKINS[sk];
  return { sex, build: 1, skin: sk, hair: sex === 'f' ? 3 : [0, 1, 5][seed % 3], hairColor: seed % 3, top: 0, bottom: 0, outfit: 'casual', cols: { 1: skin, 10: skin, 2: ['#1a1412', '#5a3a22', '#8a8a86'][seed % 3], 3: '#e07a2a', 9: '#e07a2a', 4: '#d06e22', 5: '#e8e4dc' } } as Look;
}
function look(def: CiFoeDef, key: string, seed: number): Look {
  const sk = seed % 3, skin = SKINS[sk];
  const base = { sex: (key === 'clerk' && seed % 2 ? 'f' : 'm') as 'm' | 'f', build: (seed % 2 + 1) as 1 | 2, skin: sk, hair: key === 'clerk' && seed % 2 ? 3 : [0, 1, 5][seed % 3], hairColor: seed % 2, top: 0, bottom: 0, outfit: 'casual' as const };
  const C = (top: string, bottom: string, shoes = '#121214') => ({ ...base, cols: { 1: skin, 10: skin, 2: ['#1a1412', '#4a3222'][seed % 2], 3: top, 9: top, 4: bottom, 5: shoes } }) as Look;
  const suit = (jacket: string, pants: string, shirt: string, tie: string, gold = '#c0c4c8') => ({ sex: 'm', build: 1, skin: sk, hair: 0, hairColor: 0, top: 0, bottom: 0, outfit: 'mafia', cols: { 3: jacket, 4: pants, 5: '#0e0c0c', 10: shirt, 12: tie, 14: gold, 15: '#0a0808' } }) as Look;
  if (def.look === 'warden') return { ...suit('#5a5e66', '#4a4e56', '#f2f0ea', '#d8762a', '#e2c45a'), build: 2 }; // 회색 정장 · 주황 넥타이(회사 색)
  if (def.look === 'suit') return suit('#3a3e46', '#2a2e36', '#e8eaec', '#d8762a');
  if (def.look === 'inmate') return inmateLook('m', seed);
  if (def.look === 'serge') return C('#2a3a5a', '#1a2438');
  if (def.look === 'riot') return C('#1a1e24', '#16181c', '#0a0a0c');
  if (def.look === 'clerk') return C('#e8e4dc', '#3a3e46');
  return C('#4a5a72', '#2a3240'); // 교도관: 청회색 셔츠 · 남색 바지
}

// ───────── 그림 ─────────
const EXTRA: Record<string, number> = { jlcell: 76, jlintake: 26, jlpanel: 10, jlbooth: 6, jllock: 6, jlbelt: 22, jlvend: 6, jlstair: 26, jlpost: 40, jltable: 6, jlmon: 8, jlcab: 6, jlwdesk: 26, jlsafe: 6, jlmodel: 16, jlsofa: 10, jlrug: 2, jlbench: 4 };
function drawFurn(kind: string, c: FCtx): boolean {
  if (!kind.startsWith('jl')) return false;
  const { g, P, poly, box, B3, i, j, i1, j1, h, v, night } = c;
  let sd = 71 + v * 127 + i * 31 + j * 47;
  const rr = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  const flat = (x0: number, y0: number, x2: number, y2: number, z: number, col: string, a = 1) => poly([P(x0, y0, z), P(x2, y0, z), P(x2, y2, z), P(x0, y2, z)], col, a);
  const glow = (x: number, y: number, r: number, col: string, a: number) => { g.save(); g.translate(x, y); g.scale(1, 0.5); const gr = g.createRadialGradient(0, 0, 0, 0, 0, r); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = a; g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill(); g.restore(); };
  const line = (a: [number, number], b: [number, number], col: string, w = 1) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); };
  const dot = (p: [number, number], col: string, w = 1, hh = 1) => { g.fillStyle = col; g.fillRect(Math.round(p[0]), Math.round(p[1]), w, hh); };
  const onF = (x0: number, x2: number, z0: number, z1: number, col: string, a = 1, y = j1 + 0.01) => poly([P(x0, y, z0), P(x2, y, z0), P(x2, y, z1), P(x0, y, z1)], col, a);
  const onS = (y0: number, y2: number, z0: number, z1: number, col: string, a = 1) => poly([P(i1 + 0.01, y0, z0), P(i1 + 0.01, y2, z0), P(i1 + 0.01, y2, z1), P(i1 + 0.01, y0, z1)], col, a);
  const cx = (i + i1) / 2, cy = (j + j1) / 2;
  switch (kind) {
    case 'jlcell': {
      // 감방 안쪽: 때 묻은 바닥 · 뒤 벽(긁은 날짜 표시 · 작은 창살 창) · 양옆 칸막이 벽 · 접이 침상과 얇은 담요 · 쇠 변기 — 앞 철창은 world 가 따로 그린다
      const H = 74; flat(i, j, i1, j1, 0.3, '#6a6e70'); flat(i + 0.1, j + 0.1, i1 - 0.1, j1 - 0.05, 0.4, '#747a7c'); for (let q = 0; q < 5; q++) { const x = i + 0.3 + rr() * 2.3, y = j + 0.4 + rr() * 1.4; flat(x, y, x + 0.3, y + 0.14, 0.5, '#5a5e60', 0.5); }
      onF(i, i1, 0, H, '#a2a8a6', 1, j + 0.06); onF(i, i1, 0, 26, '#8a928e', 1, j + 0.065); onF(i, i1, 26, 27.5, '#5a6260', 1, j + 0.07);
      { const y = j + 0.08; onF(i + 1.15, i + 1.85, 48, 64, '#1a2028', 1, y); onF(i + 1.2, i + 1.8, 49, 63, night ? '#24324a' : '#a8c4d8', 1, y + 0.005); for (let x = i + 1.28; x < i + 1.8; x += 0.13) onF(x, x + 0.03, 48, 64, '#3a4044', 1, y + 0.01); }
      for (let q = 0; q < 9 + (v * 5) % 14; q++) { const x = i + 2.05 + (q % 7) * 0.09, z = 52 - Math.floor(q / 7) * 6; line(P(x, j + 0.1, z), P(x, j + 0.1, z - 4), '#5a6260', 1); if (q % 7 === 4) line(P(x - 0.38, j + 0.1, z - 4), P(x + 0.04, j + 0.1, z), '#5a6260', 1); }
      { const x0 = i + 0.12, x2 = i + 0.62, y0 = j + 0.3, y2 = j1 - 0.25; box(x0, y0, x2, y2, 8, 11, '#8a9094', '#6a7074', '#5a6064'); box(x0 + 0.03, y0 + 0.04, x2 - 0.03, y2 - 0.04, 11, 14, '#c8c4b4', '#b0ac9c', '#a09c8c'); box(x0 + 0.03, y0 + 0.7, x2 - 0.01, y2 - 0.02, 14, 15.5, ['#6a7a8a', '#8a6a5a', '#6a7a5a'][v % 3], '#5a6472', '#4a5462'); box(x0 + 0.06, y0 + 0.08, x2 - 0.06, y0 + 0.4, 14, 17, '#e8e4d8', '#d0ccc0', '#c0bcb0'); }
      box(i1 - 0.55, j + 0.2, i1 - 0.2, j + 0.55, 0, 10, '#c0c6ca', '#a0a6aa', '#8a9094'); { const [x, y] = P(i1 - 0.37, j + 0.38, 10); g.fillStyle = '#4a5054'; g.beginPath(); g.ellipse(x, y, 5, 2.5, 0, 0, Math.PI * 2); g.fill(); }
      for (const x of v === 0 ? [i, i1 - 0.08] : [i1 - 0.08]) { poly([P(x + 0.08, j, 0), P(x + 0.08, j1, 0), P(x + 0.08, j1, H), P(x + 0.08, j, H)], '#7e8684'); poly([P(x, j, H), P(x + 0.08, j, H), P(x + 0.08, j1, H), P(x, j1, H)], '#b4bab8'); onF(x, x + 0.08, 0, H, '#949c9a', 1, j1); }
      { const [x, y] = P(cx, j + 0.9, 66); glow(x, y + 20, 44, 'rgba(230,240,255,0.8)', 0.16); }
      return true;
    }
    case 'jlintake': {
      // 접수대: 회색 철판 카운터 · 두꺼운 방탄유리(반사 사선 · 말구멍) · 번호표 전광판 0041 · 서류 더미 · 주황 회사 띠
      box(i, j + 0.1, i1, j1 - 0.05, 0, h - 8, '#8a9296', '#727a7e', '#5e6669'); onF(i, i1, 8, 11, '#d8762a', 1, j1 - 0.04);
      box(i - 0.04, j + 0.06, i1 + 0.04, j1, h - 8, h - 6, '#c8cccc', '#a8acac', '#949898');
      for (let q = 0; q < 5; q++) { const x = i + 0.3 + q * 0.95; box(x, j + 0.3, x + 0.3, j + 0.55, h - 6, h - 4 + (q % 3), '#f0ece0', '#d8d4c8', '#c8c4b8'); }
      onF(i + 0.05, i1 - 0.05, h - 6, h + 24, 'rgba(180,220,225,0.26)', 1, j1 - 0.2); for (let x = i + 0.6; x < i1 - 0.4; x += 1.2) onF(x, x + 0.14, h - 5, h + 23, 'rgba(255,255,255,0.20)', 1, j1 - 0.19); onF(i, i1, h + 23, h + 26, '#5a6266', 1, j1 - 0.19); for (const x of [i, i + 1.65, i + 3.3, i1 - 0.08]) onF(x, x + 0.08, h - 6, h + 26, '#5a6266', 1, j1 - 0.185);
      { const [x, y] = P(cx, j1 - 0.17, h + 14); g.fillStyle = '#101214'; g.fillRect(Math.round(x) - 14, Math.round(y) - 6, 28, 11); g.save(); g.translate(x, y + 3); g.font = '700 9px monospace'; g.textAlign = 'center'; g.fillStyle = '#ff5a3a'; g.fillText('0041', 0, 0); g.restore(); glow(x, y, 26, 'rgba(255,90,58,0.8)', 0.3); }
      for (const x of [i + 0.85, i + 2.5, i + 4.15]) { const [a, b] = P(x, j1 - 0.17, h + 2); for (let q = 0; q < 6; q++) dot([a + Math.cos(q) * 3, b + Math.sin(q) * 3], '#3a4246'); }
      return true;
    }
    case 'jlpanel': {
      // 통제 단말: 기울어진 콘솔 · 초록 화면(탐조등의 길) · 빨간 큰 단추 · 스위치 줄
      box(i + 0.15, j + 0.2, i1 - 0.15, j1 - 0.15, 0, h - 10, '#4a5258', '#3a4248', '#2e363c');
      poly([P(i + 0.12, j1 - 0.12, h - 10), P(i1 - 0.12, j1 - 0.12, h - 10), P(i1 - 0.12, j + 0.35, h + 4), P(i + 0.12, j + 0.35, h + 4)], '#2a3036'); poly([P(i + 0.2, j1 - 0.2, h - 7.5), P(i1 - 0.2, j1 - 0.2, h - 7.5), P(i1 - 0.2, j + 0.45, h + 2), P(i + 0.2, j + 0.45, h + 2)], '#0c2a1a');
      { const a = P(i + 0.3, j + 0.6, h - 2), b = P(i1 - 0.35, j + 0.55, h - 1); line(a, b, '#4aff9a', 1); const [x, y] = P(cx, cy, h - 1); g.fillStyle = '#4aff9a'; g.fillRect(Math.round(x) - 2, Math.round(y) - 1, 3, 2); glow(x, y, 30, 'rgba(80,255,160,0.9)', night ? 0.5 : 0.3); }
      { const [x, y] = P(i1 - 0.3, j1 - 0.1, h - 11); g.fillStyle = '#e03a2a'; g.beginPath(); g.ellipse(x, y, 3, 2, 0, 0, Math.PI * 2); g.fill(); glow(x, y, 12, 'rgba(255,60,40,0.9)', 0.4); }
      return true;
    }
    case 'jlbooth': {
      // 면회 칸막이: 긴 선반 · 두꺼운 유리(손자국) · 칸을 나누는 판 · 칸마다 수화기 둘(한쪽 줄은 잘렸다) · 붙박이 둥근 걸상
      box(i, j + 0.3, i1, j1 - 0.1, 0, 20, '#8a9296', '#727a7e', '#5e6669'); box(i - 0.02, j + 0.2, i1 + 0.02, j1, 20, 22, '#b4babc', '#969c9e', '#848a8c');
      onF(i, i1, 22, h, 'rgba(190,225,230,0.28)', 1, cy); for (let x = i + 0.4; x < i1; x += 0.9) onF(x, x + 0.1, 23, h - 1, 'rgba(255,255,255,0.18)', 1, cy + 0.005); onF(i, i1, h - 1, h + 2, '#5a6266', 1, cy + 0.01);
      const n = Math.max(1, Math.round((i1 - i) / 1.4)), w = (i1 - i) / n;
      for (let q = 0; q <= n; q++) { const x = Math.min(i1 - 0.06, i + q * w); poly([P(x + 0.06, j + 0.25, 22), P(x + 0.06, j1 + 0.02, 22), P(x + 0.06, j1 + 0.02, h - 6), P(x + 0.06, j + 0.25, h)], '#7e868a'); onF(x, x + 0.06, 22, h - 6, '#9aa2a6', 1, j1 + 0.02); }
      for (let q = 0; q < n; q++) { const x = i + (q + 0.75) * w, [a, b] = P(x, j1 - 0.1, 31); g.fillStyle = '#141618'; g.fillRect(Math.round(a) - 1, Math.round(b) - 5, 3, 9); g.fillRect(Math.round(a) - 2, Math.round(b) - 6, 5, 2); g.fillRect(Math.round(a) - 2, Math.round(b) + 3, 5, 2); g.strokeStyle = '#141618'; g.lineWidth = 1; g.beginPath(); g.moveTo(a, b + 5); g.quadraticCurveTo(a - 5, b + 11, q % 2 ? a - 3 : a - 9, b + (q % 2 ? 8 : 12)); g.stroke();
        { const [hx, hy] = P(i + (q + 0.4) * w, cy + 0.02, 30); g.fillStyle = 'rgba(240,250,255,0.22)'; g.beginPath(); g.ellipse(hx, hy, 3, 4, 0, 0, Math.PI * 2); g.fill(); for (let f = 0; f < 4; f++) g.fillRect(Math.round(hx) - 3 + f * 2, Math.round(hy) - 7, 1, 4); } }
      return true;
    }
    case 'jllock': {
      // 소지품 보관함: 회청색 철제 칸 · 번호 · 몇 칸은 열린 채 안에 신발 · 아이 그림 한 장
      box(i, j, i1 - 0.25, j1, 0, h, '#7a8a94', '#66767f', '#56666f'); const X = i1 - 0.24;
      for (let r = 0; r < 4; r++) for (let q = 0; q < (j1 - j) * 2; q++) { const y0 = j + q * 0.5 + 0.03, y2 = y0 + 0.44, z0 = 3 + r * 13.5, z1 = z0 + 12, op = (q * 5 + r * 3) % 11 === 0; poly([P(X, y0, z0), P(X, y2, z0), P(X, y2, z1), P(X, y0, z1)], op ? '#1e262c' : (q + r) % 2 ? '#8494a0' : '#7c8c98'); if (op) { const [x, y] = P(X, (y0 + y2) / 2, z0 + 2); g.fillStyle = '#8a5a3a'; g.fillRect(Math.round(x) - 3, Math.round(y) - 3, 6, 3); } else { const [x, y] = P(X, y2 - 0.1, z0 + 6); dot([x, y], '#2a3238', 1, 3); const [a, b] = P(X, y0 + 0.14, z1 - 3); dot([a, b], '#e8ecee', 3, 1); } }
      { const [x, y] = P(X, j + 1.7, 40); g.fillStyle = '#f6f2e4'; g.fillRect(Math.round(x) - 3, Math.round(y) - 5, 8, 9); g.fillStyle = '#e8702a'; g.fillRect(Math.round(x) - 1, Math.round(y) - 3, 2, 2); g.fillStyle = '#3a8a4a'; g.fillRect(Math.round(x) - 2, Math.round(y) + 1, 6, 1); }
      return true;
    }
    case 'jlbelt': {
      // 엑스선 벨트: 회색 몸통 · 검은 고무 띠 · 가운데 상자(납 커튼) · 화면(가방 속 — 틀니 · 동전) · 회색 바구니
      box(i, j + 0.15, i1, j1 - 0.15, 0, h - 6, '#8e979b', '#767f83', '#626b6f'); flat(i + 0.04, j + 0.24, i1 - 0.04, j1 - 0.24, h - 5.5, '#1c1e20'); for (let x = i + 0.1; x < i1; x += 0.2) line(P(x, j + 0.24, h - 5), P(x, j1 - 0.24, h - 5), '#33373a', 1);
      box(i + 0.95, j + 0.08, i1 - 0.95, j1 - 0.08, h - 6, h + 14, '#aab2b6', '#8e979b', '#7a8387'); for (let q = 0; q < 5; q++) { const y = j + 0.2 + q * 0.13; poly([P(i1 - 0.94, y, h - 5), P(i1 - 0.94, y + 0.1, h - 5), P(i1 - 0.94, y + 0.1, h + 6), P(i1 - 0.94, y, h + 6)], q % 2 ? '#24282b' : '#2e3337'); }
      { const [x, y] = P(cx, j1 - 0.07, h + 5); g.fillStyle = '#0c1a2a'; g.fillRect(Math.round(x) - 8, Math.round(y) - 5, 16, 10); g.fillStyle = '#4ad0ff'; g.fillRect(Math.round(x) - 5, Math.round(y) - 2, 5, 3); g.fillStyle = '#ff9a4a'; g.fillRect(Math.round(x) + 1, Math.round(y), 4, 2); glow(x, y, 24, 'rgba(80,190,255,0.9)', 0.35); }
      box(i + 0.15, j + 0.3, i + 0.7, j1 - 0.3, h - 5, h - 1, '#c0c4c4', '#a4a8a8', '#929696'); { const [x, y] = P(i + 0.42, cy, h - 1); dot([x - 2, y - 1], '#e2c45a', 3, 2); dot([x + 2, y], '#e8e4dc', 2, 1); }
      return true;
    }
    case 'jlbench': {
      // 바닥에 박힌 걸상 줄: 구멍 뚫린 철판 · 다리 둘 · 한쪽에 두고 간 것 (번호표 · 종이컵 · 곰 인형)
      for (const x of [i + 0.3, i1 - 0.4]) box(x, j + 0.35, x + 0.1, j1 - 0.35, 0, h - 2, '#5a6266', '#4a5256', '#3e464a'); box(i + 0.05, j + 0.2, i1 - 0.05, j1 - 0.2, h - 2, h, '#9aa4a8', '#7e888c', '#6c767a');
      for (let x = i + 0.2; x < i1 - 0.1; x += 0.17) for (const y of [j + 0.34, j + 0.5, j + 0.66]) dot(P(x, y, h), '#5e686c');
      { const [x, y] = P(i + 0.7, cy, h); if (v === 0) { g.fillStyle = '#8a5a34'; g.beginPath(); g.ellipse(x, y - 4, 3, 4, 0, 0, Math.PI * 2); g.fill(); g.beginPath(); g.ellipse(x, y - 9, 3, 2.6, 0, 0, Math.PI * 2); g.fill(); g.fillRect(Math.round(x) - 3, Math.round(y) - 12, 2, 2); g.fillRect(Math.round(x) + 2, Math.round(y) - 12, 2, 2); dot([x - 1, y - 9], '#141210'); dot([x + 1, y - 9], '#141210'); } else if (v === 1) { g.fillStyle = '#f2efe6'; g.fillRect(Math.round(x) - 2, Math.round(y) - 6, 4, 6); g.fillStyle = '#d8762a'; g.fillRect(Math.round(x) - 2, Math.round(y) - 4, 4, 1); } else { g.fillStyle = '#f2efe6'; g.fillRect(Math.round(x) - 3, Math.round(y) - 1, 6, 3); dot([x - 1, y], '#3a3a3a', 3, 1); } }
      return true;
    }
    case 'jlvend': {
      // 자판기: 한 봉지 38달러 · 어두운 유리 안의 봉지 줄 · 주황 회사 띠
      box(i + 0.05, j + 0.05, i1 - 0.1, j1 - 0.05, 0, h, '#5a6268', '#4a5258', '#3e464c'); const X = i1 - 0.09, S = (y0: number, y2: number, z0: number, z1: number, col: string, a = 1) => poly([P(X, y0, z0), P(X, y2, z0), P(X, y2, z1), P(X, y0, z1)], col, a);
      S(j + 0.15, j1 - 0.6, 8, h - 4, '#12181e'); for (let r = 0; r < 4; r++) for (let q = 0; q < 6; q++) S(j + 0.2 + q * 0.18, j + 0.32 + q * 0.18, 10 + r * 6.5, 14 + r * 6.5, ['#e07a2a', '#c8a23e', '#3a8ab0', '#a83a3a'][(q + r) % 4]); S(j1 - 0.5, j1 - 0.15, 14, 26, '#1a2026'); S(j1 - 0.46, j1 - 0.2, 20, 25, '#ff5a3a'); S(j + 0.05, j1 - 0.05, h - 3, h, '#d8762a'); { const [x, y] = P(X, cy, h / 2); glow(x, y, 30, 'rgba(200,225,255,0.8)', 0.25); }
      return true;
    }
    case 'jlstair': {
      if (v === 1) { // 내려가는 철계단: 구멍 · 격자 디딤판 여섯 · 노란 난간 · 아래의 찬 불빛
        flat(i, j, i1, j1, 0.2, '#0c0e10'); for (let s = 0; s < 6; s++) { const y0 = j + 0.12 + s * 0.31, z = -3 - s * 7, k = 1 - s * 0.13; const col = `rgb(${Math.round(120 * k)},${Math.round(130 * k)},${Math.round(136 * k)})`; poly([P(i + 0.25, y0, z), P(i1 - 0.25, y0, z), P(i1 - 0.25, y0 + 0.28, z), P(i + 0.25, y0 + 0.28, z)], col); for (let x = i + 0.35; x < i1 - 0.3; x += 0.16) line(P(x, y0 + 0.03, z), P(x, y0 + 0.25, z), 'rgba(10,14,18,0.5)', 1); }
        for (const x of [i + 0.1, i1 - 0.1]) { for (const y of [j + 0.1, cy, j1 - 0.1]) B3(x - 0.03, y - 0.03, x + 0.03, y + 0.03, 0, 28, '#d8b02a'); line(P(x, j + 0.1, 28), P(x, j1 - 0.1, 28), '#e8c03a', 2); line(P(x, j + 0.1, 15), P(x, j1 - 0.1, 15), '#b8922a', 1); } line(P(i + 0.1, j + 0.1, 28), P(i1 - 0.1, j + 0.1, 28), '#e8c03a', 2);
        return true; }
      // 올라가는 철계단실: 창살 옆벽 · 디딤판 여덟 · 노란 난간 · 붉은 경보등 · 층 표시 띠
      onF(i, i1, 0, h, '#59626a', 1, j + 0.05); onF(i, i1, h - 14, h - 10, '#d8762a', 1, j + 0.055);
      { const n = 8, dep = (j1 - j - 0.1) / n; for (let s = n - 1; s >= 0; s--) { const y2 = j1 - s * dep, y0 = y2 - dep; box(i + 0.2, y0, i1 - 0.2, y2, (s + 1) * 9.5 - 3, (s + 1) * 9.5, '#98a2a8', '#5e686e', '#4e585e'); for (let x = i + 0.35; x < i1 - 0.25; x += 0.2) line(P(x, y0 + 0.02, (s + 1) * 9.5 + 0.2), P(x, y2 - 0.02, (s + 1) * 9.5 + 0.2), '#6a747a', 1); } }
      for (const x of [i + 0.12, i1 - 0.12]) { line(P(x, j1 - 0.05, 30), P(x, j + 0.2, 98), '#e8c03a', 2.5); line(P(x, j1 - 0.05, 18), P(x, j + 0.2, 86), '#b8922a', 1.5); for (let s = 0; s < 4; s++) { const u = s / 3, y = j1 - 0.05 - u * (j1 - j - 0.25); line(P(x, y, 4 + u * 68), P(x, y, 30 + u * 68), '#c89e2a', 1.5); } }
      { const [x, y] = P(cx, j + 0.1, h - 4); g.fillStyle = '#ff4a3a'; g.beginPath(); g.ellipse(x, y, 4, 3, 0, 0, Math.PI * 2); g.fill(); glow(x, y + 4, 40, 'rgba(255,60,40,0.9)', night ? 0.5 : 0.3); }
      return true;
    }
    case 'jlpost': {
      // 감시 초소: 여덟 뼘 높이 카운터 · 유리 · 모니터 셋(감방의 파란 화면) · 열쇠판 · 식은 커피
      box(i, j, i1, j1, 0, h - 4, '#6a747a', '#566068', '#464f57'); onF(i, i1, 7, 10, '#d8762a'); onS(j, j1, 7, 10, '#b8621e'); box(i - 0.04, j - 0.04, i1 + 0.04, j1 + 0.04, h - 4, h, '#aeb6ba', '#8e979b', '#7c8589');
      for (let q = 0; q < 3; q++) { const x = i + 0.35 + q * 1.15; box(x, j + 0.5, x + 0.8, j + 0.7, h, h + 15, '#22272b', '#1a1e22', '#14181b'); onF(x + 0.05, x + 0.75, h + 2, h + 13, '#123048', 1, j + 0.705); for (let r = 0; r < 3; r++) line(P(x + 0.12, j + 0.71, h + 4 + r * 3), P(x + 0.6, j + 0.71, h + 4 + r * 3), 'rgba(110,200,255,0.55)', 1); const [a, b] = P(x + 0.4, j + 0.72, h + 7); glow(a, b, 26, 'rgba(80,170,255,0.9)', 0.35); }
      { const [x, y] = P(i1 - 0.4, j1 - 0.4, h); g.fillStyle = '#e8e4dc'; g.fillRect(Math.round(x) - 2, Math.round(y) - 5, 5, 5); g.fillStyle = '#3a2418'; g.fillRect(Math.round(x) - 1, Math.round(y) - 5, 3, 1); } for (let q = 0; q < 8; q++) { const [x, y] = P(i + 0.4 + q * 0.14, j1 + 0.02, 17); dot([x, y], '#e2c45a', 1, 3); }
      return true;
    }
    case 'jltable': {
      // 붙박이 식탁: 네모 철판 · 네 방향 둥근 걸상(팔로 이어졌다) · 식판 둘 · 바닥 볼트
      const z = h; for (const [sx, sy] of [[cx - 0.85, cy], [cx + 0.85, cy], [cx, cy - 0.85], [cx, cy + 0.85]] as const) { line(P(cx, cy, 5), P(sx, sy, 7), '#5a646a', 2); const [x, y] = P(sx, sy, 8); g.fillStyle = '#5a2e14'; g.beginPath(); g.ellipse(x, y + 2, 7, 3.6, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#b8642a'; g.beginPath(); g.ellipse(x, y, 7, 3.6, 0, 0, Math.PI * 2); g.fill(); }
      B3(cx - 0.08, cy - 0.08, cx + 0.08, cy + 0.08, 0, z - 2, '#4a545a'); box(cx - 0.55, cy - 0.55, cx + 0.55, cy + 0.55, z - 2, z, '#a4aeb4', '#7e888e', '#6c767c');
      for (const [tx, ty] of [[cx - 0.3, cy - 0.1], [cx + 0.18, cy + 0.2]] as const) { if (rr() < 0.3) continue; flat(tx - 0.2, ty - 0.14, tx + 0.2, ty + 0.14, z + 0.5, '#c8a878'); const [x, y] = P(tx, ty, z + 1); dot([x - 4, y - 1], '#e8dcb0', 3, 2); dot([x + 1, y - 1], '#8a5a3a', 3, 2); dot([x - 1, y + 1], '#5a8a4a', 2, 1); }
      return true;
    }
    case 'jlmon': {
      // 화면 벽: 검은 틀에 화면 열둘 — 감방(누운 사람) · 복도 · 숫자(오늘의 이자) · 붉게 깜빡이는 하나 · 아래 조작대
      box(i, j, i1, j + 0.35, 0, h, '#22262a', '#1a1e22', '#14181b'); const cols = 6, rows = 2, w = (i1 - i - 0.3) / cols;
      for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) { const x = i + 0.15 + q * w, z0 = 26 + r * 17; const kindN = (q * 3 + r * 5) % 4; onF(x + 0.04, x + w - 0.04, z0, z0 + 14, ['#0e2a40', '#10261c', '#2a1410', '#0e2030'][kindN], 1, j + 0.36); const at = (u: number, z: number) => P(x + 0.04 + u * (w - 0.08), j + 0.365, z0 + z); if (kindN === 0) { line(at(0.2, 4), at(0.7, 4), '#7ac0e8', 2); dot(at(0.18, 6), '#7ac0e8', 2, 2); for (let b = 0; b < 5; b++) line(at(0.1 + b * 0.2, 1), at(0.1 + b * 0.2, 13), 'rgba(120,190,230,0.35)', 1); } else if (kindN === 1) { for (let b = 0; b < 4; b++) line(at(0.12, 3 + b * 2.6), at(0.4 + rr() * 0.5, 3 + b * 2.6), '#5aff9a', 1); } else if (kindN === 2) { line(at(0.1, 3), at(0.35, 6), '#ff7a4a', 1); line(at(0.35, 6), at(0.6, 5), '#ff7a4a', 1); line(at(0.6, 5), at(0.9, 12), '#ff7a4a', 1); } else { line(at(0.5, 2), at(0.2, 12), '#6a9ac0', 1); line(at(0.5, 2), at(0.8, 12), '#6a9ac0', 1); } }
      box(i + 0.1, j + 0.35, i1 - 0.1, j1 - 0.05, 0, 18, '#4a5258', '#3a4248', '#2e363c'); for (let q = 0; q < 26; q++) dot(P(i + 0.3 + rr() * (i1 - i - 0.6), j + 0.5 + rr() * 0.35, 18.5), ['#ff5a3a', '#4aff9a', '#ffd24a', '#6ac8ff'][q % 4], 2, 1);
      { const [x, y] = P(cx, j + 0.5, 40); glow(x, y, 90, 'rgba(90,170,240,0.8)', night ? 0.32 : 0.18); }
      return true;
    }
    case 'jlcab': {
      // 서류 캐비닛 줄: 짙은 초록 철 서랍 넷씩 · 이름 대신 금액이 적힌 카드 · 하나는 열려 종이가 넘친다
      const n = Math.round((i1 - i) / 0.75), w = (i1 - i) / n; for (let q = 0; q < n; q++) { const x = i + q * w; box(x + 0.02, j + 0.02, x + w - 0.02, j1 - 0.25, 0, h, '#4a5a50', '#3c4c42', '#304036'); for (let r = 0; r < 4; r++) { const z0 = 2 + r * 12.4, op = q === 4 && r === 2; if (op) { box(x + 0.05, j1 - 0.25, x + w - 0.05, j1 + 0.08, z0, z0 + 10, '#e8e0c8', '#46564c', '#3a4a40'); for (let k = 0; k < 6; k++) dot(P(x + 0.1 + k * 0.09, j1 - 0.1, z0 + 11), '#f6f0dc', 3, 2); } else { onF(x + 0.06, x + w - 0.06, z0, z0 + 11, '#445449', 1, j1 - 0.24); onF(x + w * 0.3, x + w * 0.7, z0 + 6, z0 + 9, '#e8e0c8', 1, j1 - 0.235); onF(x + w * 0.42, x + w * 0.58, z0 + 2.5, z0 + 3.8, '#c9a23e', 1, j1 - 0.235); } } }
      return true;
    }
    case 'jlrug': {
      flat(i, j, i1, j1, 0.4, '#5a1a1e'); flat(i + 0.2, j + 0.2, i1 - 0.2, j1 - 0.2, 0.5, '#c9a23e'); flat(i + 0.28, j + 0.28, i1 - 0.28, j1 - 0.28, 0.6, '#6e2226'); for (let q = 0; q < 24; q++) { const x = i + 0.7 + (q % 6) * ((i1 - i - 1.4) / 5), y = j + 0.7 + Math.floor(q / 6) * ((j1 - j - 1.4) / 3); const [a, b] = P(x, y, 0.7); poly([[a, b - 3], [a + 5, b], [a, b + 3], [a - 5, b]], '#8a3a2e'); }
      return true;
    }
    case 'jlwdesk': {
      // 소장의 책상: 마호가니 큰 상판 · 앞판 금테 · 펼친 석방 명부(붉은 끈) · 만년필 · 명패 · 초록 갓 등 · 야구공 받침(비어 있는 방망이 자리)
      box(i + 0.1, j + 0.15, i1 - 0.1, j1 - 0.1, 0, h - 3, '#5a2e1e', '#4a2416', '#3a1a10'); onF(i + 0.4, i1 - 0.4, 4, h - 7, '#c9a23e', 1, j1 - 0.09); onF(i + 0.46, i1 - 0.46, 5, h - 8, '#54291a', 1, j1 - 0.085); box(i, j + 0.05, i1, j1, h - 3, h, '#7a3e26', '#5e2e1c', '#4e2416');
      flat(cx - 0.5, cy - 0.1, cx, cy + 0.5, h + 0.6, '#f4ecd4'); flat(cx, cy - 0.1, cx + 0.5, cy + 0.5, h + 0.6, '#ece2c6'); line(P(cx, cy - 0.1, h + 0.8), P(cx, cy + 0.5, h + 0.8), '#b89a6a', 1); for (let q = 0; q < 5; q++) { line(P(cx - 0.42, cy + 0.02 + q * 0.09, h + 0.8), P(cx - 0.1, cy + 0.02 + q * 0.09, h + 0.8), '#6a5a44', 0.7); line(P(cx + 0.08, cy + 0.02 + q * 0.09, h + 0.8), P(cx + 0.4, cy + 0.02 + q * 0.09, h + 0.8), '#6a5a44', 0.7); } line(P(cx + 0.35, cy + 0.45, h + 1), P(cx + 0.7, cy + 0.2, h + 2), '#101010', 2); dot(P(cx + 0.7, cy + 0.2, h + 2), '#e2c45a', 2, 2);
      { const [x, y] = P(i + 0.6, cy - 0.2, h); line([x, y], [x, y - 14], '#c9a23e', 2); g.fillStyle = '#1e6a4a'; g.beginPath(); g.ellipse(x, y - 16, 10, 5, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#2e8a62'; g.fillRect(Math.round(x) - 7, Math.round(y) - 19, 14, 2); glow(x, y - 8, 44, 'rgba(255,235,170,0.95)', night ? 0.6 : 0.35); }
      { const a = P(i1 - 1.15, j1 - 0.2, h); g.fillStyle = '#c9a23e'; g.fillRect(Math.round(a[0]) - 8, Math.round(a[1]) - 5, 18, 5); g.fillStyle = '#3a1a10'; g.fillRect(Math.round(a[0]) - 5, Math.round(a[1]) - 3, 12, 1); }
      return true;
    }
    case 'jlsafe': {
      box(i, j, i1, j1, 0, h, '#3e464c', '#30383e', '#262e33'); onF(i + 0.12, i1 - 0.12, 4, h - 4, '#4a545b', 1, j1 + 0.005); { const [x, y] = P(cx - 0.2, j1 + 0.01, h / 2); g.strokeStyle = '#c9cfd3'; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y, 6, 6, 0, 0, Math.PI * 2); g.stroke(); for (let q = 0; q < 3; q++) { const t = (q / 3) * Math.PI; line([x - Math.cos(t) * 6, y - Math.sin(t) * 6], [x + Math.cos(t) * 6, y + Math.sin(t) * 6], '#c9cfd3', 1.5); } dot([x + 13, y - 4], '#d8762a', 4, 6); }
      return true;
    }
    case 'jlmodel': {
      // 새 지점 모형: 받침 상자 · 작은 회색 건물 넷과 주황 셔터 · 유리 덮개 · '확장 예정' 작은 깃발들
      box(i + 0.1, j + 0.1, i1 - 0.1, j1 - 0.1, 0, h - 8, '#5a2e1e', '#4a2416', '#3a1a10'); box(i + 0.05, j + 0.05, i1 - 0.05, j1 - 0.05, h - 8, h - 6, '#6a8a5a', '#5e2e1c', '#4e2416');
      for (const [x, y, w, d, t] of [[i + 0.3, j + 0.3, 0.6, 0.5, 12], [i + 1.1, j + 0.35, 0.5, 0.6, 17], [i + 0.35, j + 1.1, 0.7, 0.45, 9], [i + 1.2, j + 1.2, 0.45, 0.4, 13]] as const) { box(x, y, x + w, y + d, h - 6, h - 6 + t, '#c0c6c8', '#a2a8aa', '#8e9496'); for (let q = 0; q < 3; q++) poly([P(x + 0.06 + q * (w / 3), y + d + 0.005, h - 6), P(x + w / 3 - 0.02 + q * (w / 3), y + d + 0.005, h - 6), P(x + w / 3 - 0.02 + q * (w / 3), y + d + 0.005, h - 2), P(x + 0.06 + q * (w / 3), y + d + 0.005, h - 2)], '#e07a2a'); const [a, b] = P(x + w / 2, y + d / 2, h - 6 + t); line([a, b], [a, b - 6], '#8a8a8a', 1); g.fillStyle = '#e03a2a'; g.fillRect(Math.round(a), Math.round(b) - 6, 4, 2); }
      return true;
    }
    case 'jlsofa': {
      box(i + 0.05, j + 0.1, i1 - 0.05, j1 - 0.05, 0, 9, '#4a2a1e', '#3c2016', '#30180f'); box(i + 0.1, j + 0.3, i1 - 0.1, j1 - 0.08, 9, 12, '#6a3c2a', '#54301f', '#462617'); box(i + 0.05, j + 0.08, i1 - 0.05, j + 0.34, 9, h + 4, '#5e3424', '#4c2a1c', '#3e2015'); box(i + 0.05, j + 0.1, i + 0.28, j1 - 0.05, 9, h - 3, '#5e3424', '#4c2a1c', '#3e2015'); box(i1 - 0.28, j + 0.1, i1 - 0.05, j1 - 0.05, 9, h - 3, '#5e3424', '#4c2a1c', '#3e2015'); for (let x = i + 0.5; x < i1 - 0.3; x += 0.35) dot(P(x, j + 0.35, h - 2), '#2a140c', 2, 1);
      return true;
    }
  }
  return false;
}

/** 벽: 1층 콘크리트 블록 · 주황 셔터 줄(번호) · 안내판 · 키 재는 눈금 / 2층 두 단 페인트 벽 · 위 난간 통로 그림자 · 층 번호 · 환기구 / 3층 나무 판벽 · 금테 · 도시가 보이는 창 둘 · 상패 */
function drawWalls(c: CiWallCtx) {
  const { g, P, poly, W, H, info, WALL, night } = c, fl = info.inst?.floor ?? 0;
  const onR = (x0: number, x2: number, z0: number, z1: number, col: string, a = 1) => poly([P(x0, 1, z0), P(x2, 1, z0), P(x2, 1, z1), P(x0, 1, z1)], col, a);
  const onL = (y0: number, y2: number, z0: number, z1: number, col: string, a = 1) => poly([P(1, y0, z0), P(1, y2, z0), P(1, y2, z1), P(1, y0, z1)], col, a);
  const glowAt = (x: number, y: number, r: number, col: string, a: number) => { g.save(); g.translate(x, y); g.scale(1, 0.6); const gr = g.createRadialGradient(0, 0, 0, 0, 0, r); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = a; g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill(); g.restore(); };
  let sd = 5209 + fl * 83; const rr = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  const txt = (side: 'R' | 'L', u: number, z: number, s: string, px: number, col: string, wt = 800) => { const [x, y] = side === 'R' ? P(u, 1.02, z) : P(1.02, u, z); g.save(); g.translate(x, y); g.transform(1, side === 'R' ? 0.5 : -0.5, 0, 1, 0, 0); g.font = `${wt} ${px}px 'Arial Narrow', Arial, sans-serif`; g.textAlign = 'center'; g.fillStyle = col; g.fillText(s, 0, 0); g.restore(); };
  const tube = (side: 'R' | 'L', u: number) => { const [x, y] = side === 'R' ? P(u, 1.06, WALL - 7) : P(1.06, u, WALL - 7); g.fillStyle = '#f4faf6'; g.fillRect(Math.round(x) - 14, Math.round(y), 28, 2); glowAt(x, y + 8, 42, 'rgba(225,245,255,0.95)', 0.3); };
  const block = (side: 'R' | 'L', z0: number, z1: number, a: string, b: string, m: string) => { const Q = side === 'R' ? onR : onL, len = (side === 'R' ? W : H) - 1; Q(1, len, z0, z1, m); let r = 0; for (let z = z0; z < z1; z += 8, r++) for (let u = 1 - (r % 2) * 0.4; u < len; u += 0.8) Q(Math.max(1, u + 0.02), Math.min(len, u + 0.78), z + 0.5, Math.min(z1, z + 7.6), rr() < 0.5 ? a : b); };
  if (fl === 0) {
    block('R', 0, WALL - 2, '#a6acae', '#9ea4a6', '#868c8e'); block('L', 0, WALL - 2, '#989ea0', '#909698', '#7a8082');
    onR(1, W - 1, 0, 20, '#6a7276', 0.75); onL(1, H - 1, 0, 20, '#626a6e', 0.75); onR(1, W - 1, 20, 23, '#d8762a'); onL(1, H - 1, 20, 23, '#c0661e');
    for (const [k, u] of [9.4, 12, 14.6, 17.2].entries()) { onR(u, u + 2.2, 0, 66, '#7a4218'); onR(u + 0.08, u + 2.12, 0, 64, '#e07a2a'); for (let z = 4; z < 64; z += 4.5) onR(u + 0.08, u + 2.12, z, z + 1, '#b85e1a'); txt('R', u + 1.1, 68, `B-${41 + k * 7}`, 8, '#2a2e30'); onR(u + 0.95, u + 1.25, 5, 8, '#3a3e40'); }
    onR(2.2, 8, 62, 80, '#f0ede2'); onR(2.2, 8, 77, 80, '#d8762a'); txt('R', 5.1, 67, 'WE KEEP ANYTHING SAFE', 7, '#2a2e30');
    for (let z = 30; z < 86; z += 6) { onL(3.4, z % 12 === 6 ? 5.6 : 5, z, z + 0.8, '#2a2e30'); } onL(3.2, 5.8, 28, 88, 'rgba(255,255,255,0.18)'); txt('L', 11, 58, 'VISITS 0 / DAY', 8, '#3a4246');
    for (const u of [5, 11, 18]) tube('R', u); for (const u of [5, 10]) tube('L', u);
  } else if (fl === 1) {
    block('R', 0, WALL - 2, '#aab2b0', '#a2aaa8', '#8a9290'); block('L', 0, WALL - 2, '#9ca4a2', '#949c9a', '#7e8684');
    onR(1, W - 1, 0, 30, '#5a727a', 0.85); onL(1, H - 1, 0, 30, '#52686f', 0.85); onR(1, W - 1, 30, 32, '#3a4a50'); onL(1, H - 1, 30, 32, '#36464c');
    // 위 통로 난간 (두 번째 단의 그림자)
    onR(1, W - 1, 80, 83, '#4a545a'); onL(1, H - 1, 80, 83, '#434d53'); for (let u = 1.3; u < W - 1; u += 0.45) onR(u, u + 0.05, 83, 96, '#5a646a'); for (let u = 1.3; u < H - 1; u += 0.45) onL(u, u + 0.05, 83, 96, '#525c62'); onR(1, W - 1, 95, 97, '#d8b02a'); onL(1, H - 1, 95, 97, '#c09c24');
    for (let k = 0; k < JAIL_CELLS; k++) txt('R', jailCell(k).i + 2.55, 76, String(k + 1).padStart(2, '0'), 9, '#2a3236');
    txt('L', 7.5, 50, 'BLOCK  B', 16, 'rgba(255,255,255,0.75)'); onL(10.4, 12.2, 56, 68, '#2e363a'); for (let z = 57; z < 68; z += 2.4) onL(10.5, 12.1, z, z + 1, '#5a646a');
    onR(20.6, 22.4, 46, 64, '#f0ede2'); onR(20.6, 22.4, 61, 64, '#d8762a'); for (let r = 0; r < 4; r++) onR(20.8, 21.6 + rr() * 0.6, 56 - r * 3, 57 - r * 3, '#5a6266');
    for (const u of [4, 10, 16, 21.5]) tube('R', u); for (const u of [4, 10]) tube('L', u);
  } else {
    onR(1, W - 1, 0, WALL - 2, '#5a3e2e'); onL(1, H - 1, 0, WALL - 2, '#4e3426');
    for (let u = 1; u < W - 1.6; u += 1.6) { const e = Math.min(u + 1.5, W - 1.1); onR(u + 0.1, e, 8, 44, '#4a3022'); onR(u + 0.18, e - 0.08, 11, 41, '#63452f'); } for (let u = 1; u < H - 1.6; u += 1.6) { const e = Math.min(u + 1.5, H - 1.1); onL(u + 0.1, e, 8, 44, '#40281c'); onL(u + 0.18, e - 0.08, 11, 41, '#563a28'); }
    onR(1, W - 1, 46, 48.5, '#c9a23e'); onL(1, H - 1, 46, 48.5, '#b08c30'); onR(1, W - 1, 90, 92, '#c9a23e'); onL(1, H - 1, 90, 92, '#b08c30'); onR(1, W - 1, 0, 6, '#2e1c12'); onL(1, H - 1, 0, 6, '#28180f');
    for (const [a, b] of [[4.6, 7.4], [9.4, 12.2]] as const) { // 이 방에서만 보이는 바깥
      onL(a, b, 50, 86, '#c9a23e'); onL(a + 0.12, b - 0.12, 52, 84, night ? '#10182c' : '#9cc0dc'); for (let q = 0; q < 9; q++) { const u = a + 0.2 + rr() * (b - a - 0.7), t = 58 + rr() * 20; onL(u, Math.min(b - 0.14, u + 0.25 + rr() * 0.2), 52, t, night ? '#1c2640' : '#7a98b0'); for (let k = 0; k < 7; k++) { const [x, y] = P(1.02, u + 0.04 + rr() * 0.2, 54 + rr() * (t - 55)); g.fillStyle = night ? (rr() < 0.7 ? '#ffd88a' : '#9adfff') : 'rgba(230,240,250,0.7)'; g.fillRect(Math.round(x), Math.round(y), 1, 1); } } onL((a + b) / 2 - 0.05, (a + b) / 2 + 0.05, 50, 86, '#c9a23e');
    }
    for (const u of [5.6, 14.5]) { const [x, y] = P(u, 1.05, 70); g.fillStyle = '#c9a23e'; g.fillRect(Math.round(x) - 2, Math.round(y) - 3, 5, 6); g.fillStyle = '#fff0c0'; g.fillRect(Math.round(x) - 3, Math.round(y) - 9, 7, 6); glowAt(x, y - 5, 50, 'rgba(255,215,140,0.95)', 0.5); }
    onR(21.2, 22.6, 54, 74, '#c9a23e'); onR(21.3, 22.5, 55.5, 72.5, '#f2ead2'); { const [x, y] = P(21.9, 1.03, 64); g.fillStyle = '#c9a23e'; g.beginPath(); g.arc(x, y, 4, 0, Math.PI * 2); g.fill(); }
  }
}
function drawTile(floor: string, i: number, j: number, P: CiWallCtx['P'], poly: CiWallCtx['poly']) {
  const hsh = (i * 73 + j * 151) % 31, f = (x0: number, y0: number, x2: number, y2: number, col: string, a = 1) => poly([P(i + x0, j + y0, 0), P(i + x2, j + y0, 0), P(i + x2, j + y2, 0), P(i + x0, j + y2, 0)], col, a);
  if (floor === 'jlvinyl') { f(0, 0, 1, 0.025, '#8a9092'); f(0, 0, 0.025, 1, '#8a9092'); if (hsh === 3) f(0.2, 0.4, 0.8, 0.44, '#6a7072', 0.6); if (hsh % 8 === 5) f(0.15, 0.15, 0.4, 0.22, '#ffffff', 0.35); if (j === 10 && i >= 9 && i <= 14) f(0, 0.42, 1, 0.58, '#e8c03a', 0.9); }
  else if (floor === 'jlepoxy') { if (j === 3) f(0, 0.86, 1, 0.98, '#e8c03a', 0.95); if (i % 4 === 0) f(0, 0, 0.03, 1, '#6e787a'); if (j % 4 === 0) f(0, 0, 1, 0.03, '#6e787a'); if (hsh === 9) f(0.2, 0.2, 0.75, 0.6, '#ffffff', 0.12); if (hsh === 21) { f(0.35, 0.35, 0.65, 0.65, '#4a5254'); f(0.4, 0.42, 0.6, 0.46, '#7a8486'); f(0.4, 0.54, 0.6, 0.58, '#7a8486'); } }
  else if (floor === 'jlwood') { for (let k = 1; k < 4; k++) f(0, k / 4, 1, k / 4 + 0.02, '#2e1c12'); const o = ((j * 3 + i) % 4) / 4; f(o, 0, o + 0.02, 0.25, '#2e1c12'); if (hsh % 9 === 4) f(0.1, 0.32, 0.6, 0.36, '#8a5e40', 0.6); }
}

export const JAIL: CiDef = {
  id: JAIL_ID, kind: 'jail', zone: JAIL_ZONE, city: 'nyc', floors: 3, boss: 'warden', poi: 'jailgate',
  plan, X: XJ, foes: JAIL_FOES, look, night: (fl) => fl !== 2, drawFurn, extra: EXTRA, drawWalls,
  floorsCol: { jlvinyl: ['#a8aeae', '#9ea4a4'], jlepoxy: ['#828c8e', '#7c8688'], jlwood: ['#6a4630', '#624029'] }, drawTile,
};
