/**
 * 346차 — 도시 인스턴스 7: 방콕 '다우쁘라답 백화점' (문 닫은 지 스물일곱 해, 1층이 물에 잠긴 백화점)
 *   얼음공장이 일요일에만 열리는 이야기가 되었으므로, 방콕에서 되풀이해 사냥할 곳을 새로 낸다.
 *   지붕이 뜯긴 뒤 우기마다 빗물이 고였고, 모기를 잡으려고 누가 풀어 놓은 물고기가 불어났다. 지금은 가짜 명품을 꿰매는 패거리가 쓴다.
 *   1층 잠긴 중앙 홀 → 2층 여성복 매장(짝퉁 공방) → 3층 창고 · 지배인실.
 *   규칙 1 — 물: 끊긴 전선이 물에 잠겨 있다. 여덟 숨마다 물이 파랗게 번쩍이고, 그때 물 안에 있으면 누구든(놈들도) 감전된다. 층마다 배전반을 모두 내리면 멎는다.
 *   규칙 2 — 마네킹: 2층 · 3층의 마네킹 가운데 몇은 사람이다. 곁을 지나가면 움직인다.
 *   규칙 3 — 지배인: 아직도 폐점 방송을 한다. 체력이 반으로 줄면 배전반을 도로 올리고, 물이 더 자주 번쩍인다.
 *   끝 — 3층 '분실물 보관함': 27년 치 분실물. 주인에게 돌려보내면 선업과 사례금, 팔아 치우면 악업. 하루 한 번.
 */
import type { Lang } from './i18n.ts';
import type { Look } from './character.ts';
import type { Furn } from './zone.ts';
import type { FCtx } from './furn120.ts';
import type { CiDef, CiFoeDef, CiMark, CiMob, CiPlan, CiTx, CiWallCtx } from './cityinst.ts';

export const MALL_ID = 'bkkMall';
export const MALL_ZONE = 'bkk-phromphong';
/** 분실물: 돌려보낼 때의 사례금 · 팔아 치운 값 (방콕 바트) */
export const MALL_GIVE = 15_000, MALL_KEEP = 24_000;
/** 전기 오른 물: 다음까지(초) · 지배인이 반쯤 다친 뒤 · 번쩍이기까지(초) · 나에게 · 놈들에게 (최대 체력의 몫) */
export const SHOCK_CD = 8, SHOCK_FAST = 5, SHOCK_WARN = 1.4, SHOCK_ME: [number, number] = [70, 105], SHOCK_FOE = 0.32;

export const MALL_FOES: Record<string, CiFoeDef> = {
  guard: { hp: 600, wp: 'pipe', look: 'guard', speed: 1.02, dmg: [15, 22], rate: 0.8, armor: ['cap#1c2a4a'], gang: 'guard' },
  sewer: { hp: 560, wp: 'knife', look: 'sewer', speed: 1.14, dmg: [15, 22], rate: 0.62 },
  packer: { hp: 680, wp: 'crowbar', look: 'packer', speed: 1, dmg: [18, 26], rate: 0.84, size: 1.05 },
  fisher: { hp: 640, wp: 'spear', look: 'fisher', speed: 1.02, dmg: [18, 26], rate: 0.95 },
  dealer: { hp: 600, wp: 'pistol', look: 'dealer', speed: 1.02, dmg: [18, 26], rate: 1.3 },
  poser: { hp: 720, wp: 'machete', look: 'poser', speed: 1.2, dmg: [21, 30], rate: 0.68 },
  bouncer: { hp: 900, wp: 'sledge', look: 'bouncer', speed: 0.94, dmg: [24, 34], rate: 1.08, size: 1.1, gang: 'enforcer' },
  manager: { hp: 5000, wp: 'umbrella', look: 'manager', speed: 1.1, dmg: [34, 48], rate: 0.8, size: 1.04 },
};
/** 층마다 물이 고인 자리 [i0, j0, i1, j1) · 그 위에 놓인 나무 깔판 (밟으면 젖지 않는다) */
export const MALL_WATER: [number, number, number, number][][] = [[[9, 5, 22, 13], [3, 12, 9, 15]], [[15, 9, 23, 14]], [[3, 9, 11, 14]]];
export const MALL_PALLET: [number, number, number, number][][] = [[[13, 5, 15, 13], [15, 8, 22, 9]], [[18, 9, 19, 14]], [[6, 9, 7, 14]]];
export const mallWet = (fl: number, x: number, y: number) => (MALL_WATER[fl] ?? []).some(([a, b, c, d]) => x >= a && x < c && y >= b && y < d) && !(MALL_PALLET[fl] ?? []).some(([a, b, c, d]) => x >= a && x < c && y >= b && y < d);
/** 층마다 배전반 [i, j] (벽 앞 칸) */
export const MALL_SW: [number, number][][] = [[[2, 5], [25, 3]], [[2, 9], [24, 3]], [[2, 6], [13, 3]]];

/** 마네킹 행세꾼이 서는 자리 */
const POSERS: [number, number][][] = [[], [[15, 5], [13, 15], [23, 15]], [[14, 9], [20, 10]]];
function plan(floor: number): CiPlan {
  const furn: Furn[] = [], marks: CiMark[] = [];
  const F = (i: number, j: number, w: number, d: number, h: number, k: string, v = 0) => furn.push({ i, j, w, d, h, kind: k, v });
  const M = (pre: string, list: [string, number, number][]): CiMob[] => list.map(([key, i, j], n) => ({ id: `${pre}${n}`, key, i, j }));
  for (const [a, b, c, d] of MALL_WATER[floor]) F(a, b, c - a, d - b, 1, 'wmwater', floor);
  for (const [a, b, c, d] of MALL_PALLET[floor]) F(a, b, c - a, d - b, 1, 'wmpallet', floor);
  for (const [i, j] of POSERS[floor]) F(i, j, 1, 1, 1, 'wmplinth'); // 마네킹인 척하는 사람들의 단
  MALL_SW[floor].forEach(([i, j], n) => { F(i === 2 ? 1 : i, i === 2 ? j : j - 2, 1, 1, 56, 'wmpanel', i === 2 ? 1 : 0); marks.push({ id: `c${floor}${n}`, i: i + 0.5, j: j + 0.5, r: 1.25 }); });
  if (floor === 0) {
    // 1층 잠긴 중앙 홀: 뒤 벽 멈춘 에스컬레이터(덩굴) · 별 시계탑 · 물속 화장품 진열대 둘 · 물에서 자란 나무 · 그물과 통 · 안내 데스크 · 회전 진열대
    const W = 28, H = 18;
    F(15, 1, 3, 2, 96, 'ghstair', 0); F(5, 1, 7, 2, 74, 'wmescal'); F(19, 1, 3, 2, 92, 'wmclock');
    F(10, 6, 2, 1, 26, 'wmperfume', 0); F(18, 10, 2, 1, 26, 'wmperfume', 1); F(16, 6, 1, 1, 60, 'wmtree', 0); F(20, 6, 1, 1, 34, 'wmkiosk', 0); F(10, 10, 1, 1, 34, 'wmkiosk', 1);
    F(23, 8, 1, 2, 28, 'wmnet'); F(23, 13, 2, 2, 24, 'wmtank', 0); F(12, 15, 3, 1, 26, 'wminfo'); F(1, 8, 1, 2, 60, 'wmmann', 0); F(25, 11, 1, 1, 60, 'wmmann', 1); F(6, 7, 1, 1, 20, 'wmbox', 0);
    return { W, H, floor: 'wmmarble', wall: '#b8b09c', trim: '#5a5042', furn, marks, up: { i: 16, j: 3 }, exit: { i: 17, j: 16 },
      fromBelow: { i: 17, j: 15 }, fromAbove: { i: 16, j: 4 },
      mobs: M('m0', [['guard', 10, 3], ['fisher', 12, 8], ['fisher', 21, 11], ['guard', 23, 5], ['packer', 25, 6], ['guard', 4, 10], ['fisher', 7, 13], ['packer', 5, 5], ['dealer', 9, 4], ['guard', 24, 11], ['fisher', 14, 10], ['sewer', 3, 7], ['packer', 11, 13]]) };
  }
  if (floor === 1) {
    // 2층 여성복 매장이던 짝퉁 공방: 재봉틀 두 줄 · 가짜 가방이 걸린 진열 벽 · 가죽 두루마리 · 계산대 · 탈의실 커튼 · 마네킹 단 여럿(몇은 사람)
    const W = 28, H = 18;
    F(20, 1, 3, 2, 96, 'ghstair', 0); F(2, 1, 3, 2, 1, 'ghstair', 1);
    F(7, 1, 6, 1, 66, 'wmbags'); F(14, 1, 4, 1, 60, 'wmfit');
    for (let r = 0; r < 2; r++) for (let q = 0; q < 2; q++) F(6 + q * 5, 6 + r * 4, 3, 1, 24, 'wmsew', r * 2 + q);
    F(1, 12, 1, 3, 30, 'wmbolt'); F(24, 7, 2, 1, 28, 'wmtill'); F(16, 15, 2, 1, 20, 'wmbox', 1); F(4, 15, 2, 1, 20, 'wmbox', 2);
    F(10, 14, 1, 1, 60, 'wmmann', 2); F(18, 6, 1, 1, 60, 'wmmann', 3); F(25, 12, 1, 1, 60, 'wmmann', 4); F(5, 4, 1, 1, 60, 'wmmann', 5);
    return { W, H, floor: 'wmcarpet', wall: '#c9b7a8', trim: '#6a4a52', furn, marks, up: { i: 21, j: 3 }, exit: { i: 2, j: 2 },
      fromBelow: { i: 3, j: 4 }, fromAbove: { i: 21, j: 5 },
      mobs: M('m1', [['sewer', 7, 8], ['sewer', 12, 8], ['sewer', 7, 12], ['sewer', 12, 12], ['guard', 10, 4], ['packer', 14, 10], ['dealer', 25, 9], ['poser', 15, 5], ['poser', 13, 15], ['poser', 23, 15], ['guard', 15, 3], ['bouncer', 17, 9], ['fisher', 17, 12], ['dealer', 9, 10], ['packer', 21, 12]]) };
  }
  // 3층 창고 · 지배인실: 뒤 벽 가짜 상자 선반 · 수조 셋 · 새는 천장 밑 물 · 지배인의 책상(방송 마이크 · 꺼진 화면들) · 분실물 보관함 · 붉은 깔개
  const W = 27, H = 17;
  F(2, 1, 3, 2, 1, 'ghstair', 1); F(7, 1, 5, 1, 72, 'wmshelf', 0); F(17, 1, 4, 1, 62, 'wmlost'); F(22, 1, 4, 1, 72, 'wmshelf', 1);
  F(16, 6, 4, 2, 1, 'wmrug'); F(17, 6, 3, 1, 26, 'wmdesk'); F(1, 10, 1, 3, 34, 'wmtank', 1); F(4, 15, 3, 1, 34, 'wmtank', 2);
  F(13, 13, 2, 1, 20, 'wmbox', 3); F(23, 12, 2, 2, 20, 'wmbox', 4); F(12, 8, 1, 1, 60, 'wmmann', 6); F(22, 8, 1, 1, 60, 'wmmann', 7);
  marks.push({ id: 'lost', i: 19, j: 2.7, r: 1.2 });
  return { W, H, floor: 'wmconc', wall: '#8f9288', trim: '#3a3e3a', furn, marks, exit: { i: 2, j: 2 },
    fromBelow: { i: 3, j: 4 },
    mobs: M('m2', [['manager', 18, 5], ['bouncer', 14, 5], ['bouncer', 22, 5], ['dealer', 12, 5], ['packer', 9, 6], ['fisher', 8, 11], ['fisher', 4, 13], ['guard', 12, 11], ['poser', 14, 9], ['poser', 20, 10], ['packer', 16, 12], ['dealer', 20, 14], ['guard', 10, 15], ['sewer', 17, 15], ['packer', 24, 10]]) };
}

// ───────── 글 ─────────
export interface TxMall extends CiTx {
  swOff: string[]; swAll: string; swNone: string; shockWarn: string; shockHint: string; pose: string[]; half: string[]; pa: string[];
  lostName: string; managerUp: string; doneToday: string; open: string; rows: string; mine: string; give: string; sell: string; later: string;
  giveLines: string[]; sellLines: string[]; giveToast: string; sellToast: string;
}
const KO: TxMall = {
  bldg: '다우쁘라답 백화점', plate: '다우쁘라답 백화점',
  floors: ['1층 잠긴 중앙 홀', '2층 여성복 매장', '3층 창고 · 지배인실'],
  find: ['(셔터 틈에서 물소리가 난다. 물고기가 튀는 소리다. 건물 안에서.)', '(먼지 낀 진열창 안에서 마네킹이 겨울 외투를 입고 있다. 27년째 겨울이다.)', '…에스컬레이터 도는 소리가 났다. 전기도 안 들어올 텐데.'],
  findToast: '다우쁘라답 백화점 — 문 닫은 지 스물일곱 해, 안에 불이 켜져 있다',
  locked: '(셔터가 내려져 있다. 붙어 있는 종이는 “금일 폐점”. 날짜는 1999년이다.)',
  enterAsk: '다우쁘라답 백화점에 들어갈까? 1층은 물에 잠겼고, 물에는 끊긴 전선이 닿아 있다. 배전반을 내리면 물이 잠잠해진다. 3층까지.',
  floorIn: [
    ['(물이 정강이까지 찬 홀. 잉어만 한 물고기가 향수 진열대 사이를 돈다.)', '별 모양 시계가 9시 58분에 멈춰 있다. 폐점 2분 전이다.', '(물이 가끔 파랗게 떤다. 물고기들은 그때마다 깔판 밑으로 숨는다. 배운 것이다.)'],
    ['(재봉틀 소리가 뚝 끊긴다. 바늘에는 아직 실이 꿰여 있다.)', '가방마다 이름이 조금씩 틀렸다. 한 글자씩만.', '마네킹이 너무 많다. 그중 하나가 땀을 흘리고 있다.'],
    ['(스피커에서 먼지 낀 음악이 흐른다. “고객 여러분, 즐거운 쇼핑 되셨습니까.”)', '벽 한 면이 전부 분실물이다. 우산 하나가 이름표를 달고 27년을 기다렸다.', '지배인의 제복은 다려져 있다. 이 건물에서 마른 것은 그것뿐이다.'],
  ],
  title: { guard: '백화점 경비원', sewer: '재봉사', packer: '포장 일꾼', fisher: '작살잡이', dealer: '짝퉁 장사꾼', poser: '마네킹 행세꾼', bouncer: '하역장 덩치', manager: '지배인 솜싹' },
  bark: {
    guard: ['영업 끝났습니다. 27년 전에요.', '젖은 신발로 카펫 밟지 마.', '분실물은 3층입니다. 목숨도 거기서 찾으시고.', '(호루라기를 분다. 물이 나온다)'],
    sewer: ['한 땀에 1바트야. 너는 몇 땀 나오려나.', '로고를 거꾸로 달았네. 네 탓이야.', '치수 재 줄게. 누워 봐.', '바늘은 많아. 실이 모자라지.'],
    packer: ['진품 상자에 넣으면 진품이야.', '이건 깨지는 물건이라고 적혀 있네. 너도.', '트럭 오기 전에 치워야 해.', '(쇠지레로 상자를 탁탁 친다)'],
    fisher: ['고기 놀라잖아. 가만있어.', '이 물에서는 월척만 나와. 가끔 구두도 나오고.', '번쩍하기 전에 나와. 알려 줬다.', '작살은 한 번에 하나만 꿰거든.'],
    dealer: ['정품이야. 정품이 되기 직전이야.', '환불은 총알로만 해 줘.', '영수증 필요해? 배에다 써 줄게.', '한 글자 틀린 게 더 희귀한 거야.'],
    poser: ['(움직이지 않는다)', '올해 유행은 칼이야.', '진열품에 손대셨네.', '다리가 저려서 짜증 나던 참이었어.'],
    bouncer: ['여긴 직원용이야.', '카트에 실어 줄까, 자루에 담아 줄까.', '물건 떨어뜨리면 내 일당에서 까여.', '(망치 자루에 침을 뱉는다)'],
    manager: ['고객님, 저희 매장은 고객님을 끝까지 모십니다.', '불편 사항은 1번 창구로. 1번 창구는 물속에 있습니다.', '10시 폐점입니다. 아직 9시 58분이고요.', '미소가 부족하십니다, 고객님.', '교환은 가능합니다. 이와 이로.'],
  },
  hurt: ['윽!', '물에 빠뜨리지 마!', '젠장, 젖었잖아!', '바늘이 살에 박혔어!', '으악, 찌릿해!'],
  spot: ['손님이다!', '셔터 누가 올렸어!', '도둑이야! 진짜 도둑!', '진열품 건드린다!', '물속으로 몰아!'],
  bossDown: '지배인 솜싹이 쓰러졌다 — 별 시계가 9시 59분으로 넘어갔다',
  resetNote: '얼마 뒤면 패거리가 다시 모일 것이다', floorClear: '재봉틀도 물도 조용해졌다',
  swOff: ['(배전반을 내렸다. 물이 한 번 떨고 잠잠해진다.)', '(손잡이를 내리자 어딘가에서 물고기가 뛴다.)', '(퓨즈에서 탄내가 난다. 하나 내렸다.)'],
  swAll: '이 층의 배전반을 모두 내렸다 — 물이 잠잠하다', swNone: '배전반이 도로 올라갔다', shockWarn: '물이 파랗게 떨린다 — 나와!', shockHint: '물이 번쩍일 때는 깔판이나 마른 바닥으로. 놈들도 감전된다. 벽의 배전반을 모두 내리면 멎는다.',
  pose: ['(마네킹이 눈을 깜박였다)', '하루 종일 서 있었다고!', '손님, 만지시면 사셔야 합니다.', '들켰네. 땀 때문이지?'],
  half: ['폐점 방송 드리겠습니다. 모든 전등을 켜 주십시오.', '고객님, 저희는 전기를 아끼지 않습니다!'],
  pa: ['(방송) 고객 여러분께 알려 드립니다. 물에 들어가지 마십시오. 저희가 넣어 드립니다.', '(방송) 미아를 보호하고 있습니다. 아직도 보호하고 있습니다.', '(방송) 1층 향수 매장에서 시향 행사 중입니다. 숨을 참아 주십시오.', '(방송) 곧 폐점입니다. 출구는 없습니다.'],
  lostName: '분실물 보관함', managerUp: '지배인이 보관함 열쇠를 쥐고 있다. 먼저 그를 상대해야 한다.', doneToday: '오늘은 더 꺼낼 것이 없다. 이름표만 남았다.',
  open: '(칸마다 이름표. 우산, 보청기, 왼쪽 구두, 졸업 반지, 포장도 안 뜯은 아기 신발.)', rows: '(장부가 붙어 있다. 잃어버린 날 · 이름 · 연락처. 절반은 전화번호가 여섯 자리다.)', mine: '(맨 아래 서랍에는 현금 봉투가 들어 있다. 겉에 적힌 글씨: “찾아가지 않은 거스름돈”.)',
  give: '장부대로 주인에게 보낸다', sell: '통째로 팔아 치운다', later: '덮어 둔다',
  giveLines: ['(우체국에 상자 마흔한 개를 부쳤다. 직원이 두 번 세었다.)', '(사흘 뒤에 올 답장 하나를 먼저 받은 기분이다. 보청기의 주인은 아직 살아 있다.)', '(거스름돈 봉투는 “보내 주신 분께”로 되어 있었다. 누가 그렇게 적어 두었다.)'],
  sellLines: ['(골동품상은 이름표를 하나씩 떼어 냈다. 떼어 낸 이름표는 바닥에 쌓였다.)', '(졸업 반지가 제일 비쌌다. 안쪽에 새긴 글씨는 갈아 내면 된다고 했다.)'],
  giveToast: '분실물을 주인들에게 돌려보냈다 — 사례금 {p}', sellToast: '분실물을 팔아 치웠다 — {p}',
};
const TH: TxMall = {
  bldg: 'ห้างดาวประดับ', plate: 'ห้างดาวประดับ',
  floors: ['ชั้น 1 โถงกลางใต้น้ำ', 'ชั้น 2 แผนกเสื้อผ้าสตรี', 'ชั้น 3 คลังสินค้า · ห้องผู้จัดการ'],
  find: ['(มีเสียงน้ำลอดออกมาจากช่องประตูม้วน เสียงปลาสะบัดหาง ข้างในตึก)', '(หลังกระจกฝุ่นเขรอะ หุ่นโชว์ใส่เสื้อโค้ตกันหนาว หนาวมายี่สิบเจ็ดปีแล้ว)', '…ได้ยินเสียงบันไดเลื่อน ทั้งที่ไม่น่าจะมีไฟ'],
  findToast: 'ห้างดาวประดับ — ปิดมายี่สิบเจ็ดปี แต่ข้างในเปิดไฟอยู่',
  locked: '(ประตูม้วนปิดอยู่ กระดาษที่แปะไว้เขียนว่า “วันนี้ปิดทำการ” ลงวันที่ปี 2542)',
  enterAsk: 'จะเข้าไปในห้างดาวประดับไหม? ชั้น 1 จมน้ำ และมีสายไฟขาดแช่อยู่ ถ้าสับคัตเอาต์ลงให้หมดน้ำจะสงบ มีถึงชั้น 3',
  floorIn: [
    ['(น้ำท่วมถึงหน้าแข้ง ปลาตัวเท่าปลาคาร์ปว่ายวนอยู่ระหว่างตู้น้ำหอม)', 'นาฬิการูปดาวหยุดอยู่ที่ 9 นาฬิกา 58 นาที อีกสองนาทีห้างปิด', '(บางครั้งน้ำก็สั่นเป็นสีฟ้า ทุกครั้งปลาจะมุดใต้แผ่นไม้ พวกมันเรียนรู้แล้ว)'],
    ['(เสียงจักรเย็บผ้าหยุดกึก ด้ายยังร้อยอยู่ในเข็ม)', 'กระเป๋าทุกใบชื่อผิดนิดหน่อย ผิดใบละตัวอักษรเดียว', 'หุ่นเยอะเกินไป มีตัวหนึ่งเหงื่อออก'],
    ['(ลำโพงเปิดเพลงเก่าฝุ่นจับ “คุณลูกค้าที่เคารพ ช้อปสนุกไหมคะ”)', 'ผนังทั้งด้านเป็นของหาย ร่มคันหนึ่งติดป้ายชื่อรอมายี่สิบเจ็ดปี', 'ชุดผู้จัดการรีดเรียบกริบ เป็นของแห้งอย่างเดียวในตึกนี้'],
  ],
  title: { guard: 'รปภ.ห้าง', sewer: 'ช่างเย็บ', packer: 'คนแพ็กของ', fisher: 'มือฉมวก', dealer: 'พ่อค้าของปลอม', poser: 'คนปลอมเป็นหุ่น', bouncer: 'จับกังลานขนของ', manager: 'ผู้จัดการสมศักดิ์' },
  bark: {
    guard: ['ห้างปิดแล้วครับ ปิดไปยี่สิบเจ็ดปีก่อน', 'อย่าเอารองเท้าเปียกเหยียบพรม', 'ของหายอยู่ชั้น 3 ครับ ชีวิตก็ไปตามหาที่นั่นนะ', '(เป่านกหวีด มีน้ำพุ่งออกมา)'],
    sewer: ['เข็มละบาท ตัวแกจะได้กี่เข็มนะ', 'ติดโลโก้กลับหัวเลย เพราะแกนั่นแหละ', 'มาวัดตัวหน่อย นอนลงสิ', 'เข็มมีเยอะ ขาดแต่ด้าย'],
    packer: ['ใส่กล่องแท้มันก็คือของแท้', 'กล่องนี้เขียนว่าระวังแตก แกก็เหมือนกัน', 'ต้องเก็บให้เสร็จก่อนรถมา', '(เอาชะแลงเคาะกล่อง)'],
    fisher: ['ปลาตกใจหมด อยู่นิ่งๆ', 'น้ำนี้ได้แต่ตัวใหญ่ บางทีก็ได้รองเท้า', 'ขึ้นมาก่อนน้ำจะแวบ บอกแล้วนะ', 'ฉมวกแทงได้ทีละตัว'],
    dealer: ['ของแท้ครับ อีกนิดเดียวก็แท้แล้ว', 'คืนเงินได้ คืนเป็นลูกปืน', 'เอาใบเสร็จไหม เดี๋ยวเขียนไว้บนท้องให้', 'ผิดหนึ่งตัวอักษรน่ะ หายากกว่านะ'],
    poser: ['(ไม่ขยับ)', 'ปีนี้เขาฮิตมีดกัน', 'จับของโชว์แล้วนะ', 'กำลังหงุดหงิดเลย ขาชา'],
    bouncer: ['ตรงนี้สำหรับพนักงาน', 'จะขึ้นรถเข็นหรือลงกระสอบ', 'ทำของตก เขาหักค่าแรงข้า', '(ถ่มน้ำลายใส่ด้ามค้อน)'],
    manager: ['คุณลูกค้าครับ ห้างเราดูแลลูกค้าจนถึงที่สุด', 'ร้องเรียนที่ช่องหนึ่งครับ ช่องหนึ่งอยู่ใต้น้ำ', 'ห้างปิดสี่ทุ่ม ตอนนี้เพิ่งสามทุ่มห้าสิบแปด', 'คุณลูกค้ายิ้มน้อยไปนะครับ', 'เปลี่ยนคืนได้ครับ ฟันต่อฟัน'],
  },
  hurt: ['โอ๊ย!', 'อย่าผลักลงน้ำ!', 'บ้าเอ๊ย เปียกหมด!', 'เข็มตำเนื้อ!', 'จ๊าก ไฟดูด!'],
  spot: ['ลูกค้ามา!', 'ใครเปิดประตูม้วน!', 'ขโมย! ขโมยตัวจริง!', 'มันจับของโชว์!', 'ต้อนลงน้ำ!'],
  bossDown: 'ผู้จัดการสมศักดิ์ล้มแล้ว — นาฬิการูปดาวเดินไปที่ 9 นาฬิกา 59 นาที',
  resetNote: 'อีกสักพักพวกมันก็จะกลับมารวมตัวกัน', floorClear: 'ทั้งจักรเย็บผ้าทั้งน้ำเงียบลงแล้ว',
  swOff: ['(สับคัตเอาต์ลง น้ำสั่นหนึ่งครั้งแล้วนิ่ง)', '(พอดึงคันโยกลง ปลาก็กระโดดที่ไหนสักแห่ง)', '(ฟิวส์มีกลิ่นไหม้ ลงไปหนึ่งแล้ว)'],
  swAll: 'สับคัตเอาต์ของชั้นนี้ลงหมดแล้ว — น้ำสงบ', swNone: 'คัตเอาต์ถูกสับขึ้นอีกแล้ว', shockWarn: 'น้ำสั่นเป็นสีฟ้า — ออกมา!', shockHint: 'ตอนน้ำแวบให้ขึ้นแผ่นไม้หรือพื้นแห้ง พวกมันก็โดนไฟดูดเหมือนกัน สับคัตเอาต์บนผนังลงให้หมดก็จะหยุด',
  pose: ['(หุ่นกะพริบตา)', 'ยืนมาทั้งวันแล้วนะโว้ย!', 'จับแล้วต้องซื้อนะคะคุณลูกค้า', 'จับได้สินะ เพราะเหงื่อใช่ไหม'],
  half: ['ขอประกาศปิดห้าง กรุณาเปิดไฟทุกดวง', 'คุณลูกค้าครับ ห้างเราไม่เคยประหยัดไฟ!'],
  pa: ['(ประกาศ) เรียนคุณลูกค้า กรุณาอย่าลงน้ำ เดี๋ยวเราพาลงเอง', '(ประกาศ) เราดูแลเด็กหลงอยู่ค่ะ จนถึงตอนนี้ก็ยังดูแลอยู่', '(ประกาศ) แผนกน้ำหอมชั้น 1 มีกิจกรรมทดลองกลิ่น กรุณากลั้นหายใจ', '(ประกาศ) ห้างใกล้ปิดแล้ว ไม่มีทางออก'],
  lostName: 'ตู้ของหาย', managerUp: 'ผู้จัดการกำกุญแจตู้อยู่ ต้องจัดการเขาก่อน', doneToday: 'วันนี้ไม่มีอะไรให้หยิบแล้ว เหลือแต่ป้ายชื่อ',
  open: '(ทุกช่องมีป้ายชื่อ ร่ม เครื่องช่วยฟัง รองเท้าข้างซ้าย แหวนรุ่น รองเท้าเด็กทารกที่ยังไม่แกะห่อ)', rows: '(มีสมุดบันทึกติดอยู่ วันที่หาย · ชื่อ · เบอร์ติดต่อ ครึ่งหนึ่งเบอร์ยังมีแค่หกหลัก)', mine: '(ลิ้นชักล่างสุดมีซองเงินสด หน้าซองเขียนว่า “เงินทอนที่ไม่มีใครมารับ”)',
  give: 'ส่งคืนเจ้าของตามสมุด', sell: 'ขายเหมาทั้งหมด', later: 'ปิดไว้ก่อน',
  giveLines: ['(ส่งกล่องที่ไปรษณีย์สี่สิบเอ็ดใบ พนักงานนับสองรอบ)', '(รู้สึกเหมือนได้คำตอบที่จะมาถึงอีกสามวันล่วงหน้า เจ้าของเครื่องช่วยฟังยังมีชีวิตอยู่)', '(ซองเงินทอนจ่าหน้าถึง “ผู้ที่ช่วยส่งคืน” มีใครสักคนเขียนไว้อย่างนั้น)'],
  sellLines: ['(พ่อค้าของเก่าแกะป้ายชื่อออกทีละใบ ป้ายที่แกะแล้วกองอยู่บนพื้น)', '(แหวนรุ่นได้ราคาดีที่สุด ตัวหนังสือข้างในขัดออกก็หาย เขาว่าอย่างนั้น)'],
  giveToast: 'ส่งของหายคืนเจ้าของแล้ว — ค่าตอบแทน {p}', sellToast: 'ขายของหายไปหมดแล้ว — {p}',
};
const EN: TxMall = {
  bldg: 'Dao Pradap Department Store', plate: 'DAO PRADAP DEPARTMENT STORE',
  floors: ['1F Drowned Atrium', '2F Ladies’ Wear', '3F Stockroom · Manager’s Office'],
  find: ['(Water behind the shutter. A fish slaps its tail. Inside the building.)', '(Behind the dusty glass a mannequin wears a winter coat. It has been winter for twenty-seven years.)', '…That was an escalator. There shouldn’t be any power.'],
  findToast: 'Dao Pradap Department Store — closed twenty-seven years, and the lights are on',
  locked: '(The shutter is down. The notice says “Closed today”. It’s dated 1999.)',
  enterAsk: 'Go into the Dao Pradap Department Store? The first floor is flooded and a cut cable lies in the water. Pull every breaker and the water goes quiet. Three floors.',
  floorIn: [
    ['(Shin-deep water. Fish the size of carp circle between the perfume counters.)', 'The star-shaped clock stopped at 9:58. Two minutes to closing.', '(Now and then the water shivers blue. Each time the fish duck under the pallets. They’ve learned.)'],
    ['(The sewing machines stop dead. The needles are still threaded.)', 'Every bag has the name slightly wrong. One letter each.', 'Too many mannequins. One of them is sweating.'],
    ['(Dusty music from the speakers. “Dear customers, have you enjoyed your shopping?”)', 'One whole wall is lost property. An umbrella has waited twenty-seven years with its name tag on.', 'The manager’s uniform is pressed. It’s the only dry thing in the building.'],
  ],
  title: { guard: 'Store guard', sewer: 'Seamster', packer: 'Packer', fisher: 'Spearfisher', dealer: 'Knock-off dealer', poser: 'Fake mannequin', bouncer: 'Loading-dock bruiser', manager: 'Manager Somsak' },
  bark: {
    guard: ['We’re closed. As of twenty-seven years ago.', 'No wet shoes on the carpet.', 'Lost property’s on three. Look for your life there too.', '(Blows the whistle. Water comes out)'],
    sewer: ['One baht a stitch. How many will you take?', 'Now the logo’s upside down. That’s on you.', 'Let me measure you. Lie down.', 'Plenty of needles. It’s thread we’re short of.'],
    packer: ['Put it in a real box and it’s real.', 'Says here “fragile”. So are you.', 'Got to clear this before the truck comes.', '(Taps a crate with the crowbar)'],
    fisher: ['You’re scaring the fish. Hold still.', 'Only big ones in this water. Sometimes a shoe.', 'Get out before it flashes. I did warn you.', 'A spear only takes one at a time.'],
    dealer: ['It’s genuine. It’s about to be genuine.', 'Refunds in bullets only.', 'Need a receipt? I’ll write it on your belly.', 'One letter wrong makes it rarer.'],
    poser: ['(Doesn’t move)', 'Knives are in this year.', 'You touched the display.', 'My legs were asleep and I was already annoyed.'],
    bouncer: ['Staff only.', 'On the trolley or in a sack?', 'If I drop stock they dock my pay.', '(Spits on the hammer’s handle)'],
    manager: ['Dear customer, this store looks after you to the very end.', 'Complaints at window one. Window one is under water.', 'We close at ten. It is still nine fifty-eight.', 'You’re not smiling enough, dear customer.', 'Exchanges are possible. A tooth for a tooth.'],
  },
  hurt: ['Agh!', 'Not in the water!', 'Damn it, I’m soaked!', 'The needle’s in my arm!', 'Aah, it bites!'],
  spot: ['A customer!', 'Who opened the shutter!', 'Thief! A real one!', 'They’re touching the display!', 'Drive them into the water!'],
  bossDown: 'Manager Somsak is down — the star clock ticks over to 9:59',
  resetNote: 'Give it a while and the gang will be back', floorClear: 'The machines and the water have gone quiet',
  swOff: ['(You pull the breaker. The water shivers once and settles.)', '(The handle drops and somewhere a fish jumps.)', '(The fuse smells burnt. One down.)'],
  swAll: 'Every breaker on this floor is down — the water is quiet', swNone: 'The breakers are back up', shockWarn: 'The water shivers blue — get out!', shockHint: 'When the water flashes, stand on a pallet or dry floor. It shocks them too. Pull every breaker on the walls and it stops.',
  pose: ['(The mannequin blinked)', 'I’ve been standing here all day!', 'You touch it, you buy it, dear customer.', 'Caught me. It was the sweat, wasn’t it?'],
  half: ['This is our closing announcement. All lights on, please.', 'Dear customer, we never save on electricity!'],
  pa: ['(PA) Dear customers, please stay out of the water. We will put you in ourselves.', '(PA) We are looking after a lost child. We are still looking after them.', '(PA) Fragrance sampling now on at the first-floor perfume counter. Please hold your breath.', '(PA) We will be closing shortly. There is no exit.'],
  lostName: 'Lost property', managerUp: 'The manager has the key to the cabinet. He has to be dealt with first.', doneToday: 'Nothing more to take out today. Only the name tags are left.',
  open: '(A name tag on every slot. An umbrella, a hearing aid, a left shoe, a class ring, baby shoes still in their wrapping.)', rows: '(A ledger hangs beside it. Date lost, name, contact. Half the phone numbers have only six digits.)', mine: '(In the bottom drawer there’s an envelope of cash. On the front: “Change nobody came back for”.)',
  give: 'Send it all back, by the ledger', sell: 'Sell the lot', later: 'Leave it closed',
  giveLines: ['(You mailed forty-one boxes. The clerk counted them twice.)', '(It feels like getting an answer that won’t arrive for three days. The owner of the hearing aid is still alive.)', '(The envelope of change was addressed “To whoever sends these back”. Somebody had written it just like that.)'],
  sellLines: ['(The antiques dealer pulled off the tags one by one. They piled up on the floor.)', '(The class ring fetched the most. The writing inside can be ground off, he said.)'],
  giveToast: 'You sent the lost things home — {p} in thanks', sellToast: 'You sold off the lost property — {p}',
};
export const XMALL: Record<Lang, TxMall> = { ko: KO, th: TH, en: EN };

// ───────── 옷 ─────────
const SKINS = ['#c89a74', '#a87450', '#8a5a3c'];
function look(def: CiFoeDef, key: string, seed: number): Look {
  const sk = seed % 3, skin = SKINS[sk], hc = ['#15100e', '#241a16'][seed % 2];
  const C = (top: string, bottom: string, shoe = '#1a1614', o: 'casual' | 'casualL' | 'casualS' | 'padding' = 'casual', sex: 'm' | 'f' = 'm') => ({ sex, build: 1 + (seed % 2), skin: 1, hair: sex === 'f' ? 2 + (seed % 2) : [5, 0, 1][seed % 3], hairColor: 0, top: 0, bottom: 0, outfit: o, cols: { 1: skin, 10: skin, 2: hc, 3: top, 9: top, 4: bottom, 5: shoe } }) as Look;
  switch (def.look) {
    case 'manager': return { sex: 'm', build: 1, skin: 1, hair: 0, hairColor: 0, top: 0, bottom: 0, outfit: 'mafia', cols: { 1: '#d0a888', 3: '#6a1e2a', 4: '#1c1a20', 5: '#0e0c0c', 10: '#f8f4e8', 12: '#c9a23e', 14: '#e2c45a', 15: '#0a0808' } } as Look; // 자주색 제복 · 금빛 넥타이
    case 'guard': return C('#2a3a5a', '#1c2434', '#0e0c10', 'casualL');
    case 'sewer': return C(['#d8a8b8', '#a8c8b8', '#e8dcc0'][seed % 3], '#3a3a4a', '#4a3a30', 'casualS', seed % 3 ? 'f' : 'm');
    case 'packer': return C(['#8a6a3a', '#5a6a4a'][seed % 2], '#2e2a26', '#2a1e14');
    case 'fisher': return C('#3a7a8a', '#23302e', '#1a2624', 'casualS');
    case 'dealer': return C(['#c9a23e', '#7a2a5a', '#1c1c22'][seed % 3], '#1a1a1e', '#e8e4da', 'casualL');
    case 'poser': return C(['#e8e2d4', '#c8302e', '#2a4a8a'][seed % 3], ['#1c1c22', '#e8e2d4'][seed % 2], '#1a1614', 'padding', seed % 2 ? 'f' : 'm'); // 진열창의 겨울 외투
    default: return C('#4a4038', '#2a2622', '#1a1410');
  }
}

// ───────── 그림 ─────────
const EXTRA: Record<string, number> = { wmwater: 8, wmpallet: 6, wmescal: 30, wmclock: 26, wmperfume: 26, wmtree: 44, wmkiosk: 14, wmnet: 20, wmtank: 14, wminfo: 26, wmmann: 14, wmplinth: 4, wmbox: 26, wmbags: 12, wmfit: 8, wmsew: 30, wmbolt: 22, wmtill: 22, wmshelf: 14, wmlost: 14, wmrug: 4, wmdesk: 34, wmpanel: 10 };
function drawFurn(kind: string, c: FCtx): boolean {
  if (!kind.startsWith('wm')) return false;
  const { g, P, poly, box, B3, i, j, i1, j1, h, v, night } = c;
  let sd = 71 + v * 137 + i * 41 + j * 59;
  const rr = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  const flat = (x0: number, y0: number, x2: number, y2: number, z: number, col: string, a = 1) => poly([P(x0, y0, z), P(x2, y0, z), P(x2, y2, z), P(x0, y2, z)], col, a);
  const glow = (x: number, y: number, r: number, col: string, a: number) => { g.save(); g.translate(x, y); g.scale(1, 0.5); const gr = g.createRadialGradient(0, 0, 0, 0, 0, r); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = a; g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill(); g.restore(); };
  const line = (a: [number, number], b: [number, number], col: string, w = 1) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); };
  const oval = (x: number, y: number, rx: number, ry: number, col: string, rot = 0) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); g.fill(); };
  const onF = (x0: number, x2: number, z0: number, z1: number, col: string, a = 1, y = j1 + 0.01) => poly([P(x0, y, z0), P(x2, y, z0), P(x2, y, z1), P(x0, y, z1)], col, a);
  const onS = (y0: number, y2: number, z0: number, z1: number, col: string, a = 1, x = i1 + 0.01) => poly([P(x, y0, z0), P(x, y2, z0), P(x, y2, z1), P(x, y0, z1)], col, a);
  const cx = (i + i1) / 2, cy = (j + j1) / 2;
  /** 가짜 가방 하나 (끈 · 덮개 · 금장) */
  const bag = (x: number, y: number, s: number, col: string) => { g.strokeStyle = '#3a2a1e'; g.lineWidth = 1.2; g.beginPath(); g.arc(x, y - 5 * s, 3.4 * s, Math.PI, 0); g.stroke(); g.fillStyle = col; g.beginPath(); g.moveTo(x - 6 * s, y - 5 * s); g.lineTo(x + 6 * s, y - 5 * s); g.lineTo(x + 7 * s, y + 4 * s); g.lineTo(x - 7 * s, y + 4 * s); g.closePath(); g.fill(); g.fillStyle = 'rgba(0,0,0,0.2)'; g.fillRect(x - 6.4 * s, y - 1 * s, 12.8 * s, 1); g.fillStyle = '#e2c45a'; g.fillRect(x - 1, y - 2, 2, 2); g.fillStyle = 'rgba(255,255,255,0.22)'; g.fillRect(x - 5 * s, y - 4 * s, 2, 5 * s); };
  const BAGC = ['#8a5a34', '#c8b08a', '#1c1c22', '#b8262a', '#2a5a4a', '#e8dcc8', '#6a3a5a'];
  switch (kind) {
    case 'wmwater': {
      // 고인 물: 가장자리 물때 · 두 겹 물빛 · 바닥 타일이 비친다 · 물고기 · 연잎 · 떠다니는 슬리퍼와 전단지 · 끊긴 전선
      flat(i - 0.12, j - 0.12, i1 + 0.12, j1 + 0.12, 0.2, '#6a6250', 0.5);
      flat(i, j, i1, j1, 0.4, '#2e5a5a', 0.86); flat(i + 0.2, j + 0.2, i1 - 0.2, j1 - 0.2, 0.5, '#3a7070', 0.6);
      for (let x = i; x < i1; x++) for (let y = j; y < j1; y++) if ((x + y) % 2 === 0) flat(x + 0.04, y + 0.04, x + 0.96, y + 0.96, 0.55, '#4e8684', 0.16);
      const A = (i1 - i) * (j1 - j);
      for (let q = 0; q < A * 0.5; q++) { const [x, y] = P(i + 0.4 + rr() * (i1 - i - 0.8), j + 0.4 + rr() * (j1 - j - 0.8), 0.6); line([x - 5 - rr() * 5, y], [x + 5 + rr() * 5, y + rr()], 'rgba(200,236,232,0.22)', 1); }
      for (let q = 0; q < Math.max(3, A / 9); q++) { const [x, y] = P(i + 0.7 + rr() * (i1 - i - 1.4), j + 0.7 + rr() * (j1 - j - 1.4), 0.6), d = rr() < 0.5 ? 1 : -1, col = ['#e8843a', '#f2f0e6', '#c8302e', '#3a4a4e'][Math.floor(rr() * 4)]; oval(x + 1, y + 2.5, 6, 1.8, 'rgba(0,0,0,0.25)'); oval(x, y, 6, 2.2, col, 0.2 * d); g.fillStyle = col; g.beginPath(); g.moveTo(x - 5 * d, y); g.lineTo(x - 9 * d, y - 2.6); g.lineTo(x - 9 * d, y + 2.4); g.fill(); oval(x + 1.4 * d, y - 0.4, 2, 0.9, 'rgba(255,255,255,0.45)'); }
      for (let q = 0; q < A / 14; q++) { const [x, y] = P(i + 0.6 + rr() * (i1 - i - 1.2), j + 0.6 + rr() * (j1 - j - 1.2), 0.7); oval(x, y, 6 + rr() * 3, 3 + rr(), '#4e8a4a'); line([x, y], [x + 5, y - 1], '#2e5a34', 1); if (rr() < 0.35) { oval(x, y - 3, 2.6, 2, '#f0b8cc'); oval(x, y - 3.4, 1.2, 1, '#fff2b0'); } }
      { const [x, y] = P(i + 1.6 + rr() * 2, j1 - 1.2, 0.8); oval(x, y, 5, 2, '#c8562a', 0.4); line([x - 2, y - 1], [x + 2, y - 1], '#1a1a1e', 1); }
      { const [x, y] = P(i1 - 1.4, j + 1.1, 0.8); g.save(); g.translate(x, y); g.transform(1, 0.5, -1, 0.5, 0, 0); g.fillStyle = '#e8e0cc'; g.fillRect(-5, -3, 10, 6); g.fillStyle = '#b8262a'; g.fillRect(-4, -2, 8, 1.6); g.restore(); }
      g.strokeStyle = '#1a1614'; g.lineWidth = 1.6; g.beginPath(); { const [x, y] = P(i1 - 0.3, j + 0.3, 4), [x2, y2] = P(i1 - 2.2, j + 1.6, 0.6); g.moveTo(x, y); g.quadraticCurveTo(x - 8, y + 16, x2, y2); g.stroke(); g.fillStyle = '#c87a3a'; g.fillRect(x2 - 2, y2 - 1, 3, 2); }
      return true;
    }
    case 'wmpallet': {
      // 나무 깔판 줄 (물 위의 마른 길)
      const lx = i1 - i > j1 - j, n = Math.round((lx ? i1 - i : j1 - j) / 1);
      for (let q = 0; q < n; q++) { const x0 = lx ? i + q : i, y0 = lx ? j : j + q, x2 = lx ? x0 + 0.94 : i1, y2 = lx ? j1 : y0 + 0.94, dz = (q % 3) * 0.4; flat(x0 + 0.05, y0 + 0.08, x2 + 0.05, y2 + 0.08, 0, 'rgba(0,0,0,0.3)'); for (let k = 0; k < 5; k++) { const a = k / 5; if (lx) flat(x0, y0 + a * (y2 - y0) + 0.02, x2, y0 + (a + 0.17) * (y2 - y0), 2.6 + dz, k % 2 ? '#a8824e' : '#b8925c'); else flat(x0 + a * (x2 - x0) + 0.02, y0, x0 + (a + 0.17) * (x2 - x0), y2, 2.6 + dz, k % 2 ? '#a8824e' : '#b8925c'); } }
      return true;
    }
    case 'wmescal': {
      // 멈춘 에스컬레이터 두 줄: 이 빠진 발판 · 유리 난간(금) · 검은 손잡이 · 위에서 늘어진 덩굴 · '고장' 팻말
      for (let r = 0; r < 2; r++) { const y0 = j + 0.1 + r * 0.9, y2 = y0 + 0.78, n = 12; for (let q = 0; q < n; q++) { const x0 = i + 0.3 + q * ((i1 - i - 0.6) / n), x2 = x0 + (i1 - i - 0.6) / n, z = 4 + q * ((h - 10) / n); box(x0, y0, x2, y2, 0, z, q % 5 === 3 ? '#4a4038' : '#8a9094', '#5a6064', '#4a5054'); line(P(x0 + 0.02, y2, z), P(x2, y2, z), '#e2c45a', 1); }
        const a = P(i + 0.3, y2, 16), b = P(i1 - 0.3, y2, h + 6); g.fillStyle = 'rgba(170,205,210,0.26)'; g.beginPath(); g.moveTo(...P(i + 0.3, y2, 4)); g.lineTo(...P(i1 - 0.3, y2, h - 6)); g.lineTo(...b); g.lineTo(...a); g.closePath(); g.fill(); line(a, b, '#1a1a1e', 3); line([a[0], a[1] - 1], [b[0], b[1] - 1], '#4a4e54', 1); }
      { const [x, y] = P(i + 2.6, j1 - 0.1, 26); line([x, y], [x + 6, y - 8], 'rgba(255,255,255,0.6)', 1); line([x + 3, y - 4], [x + 9, y - 2], 'rgba(255,255,255,0.5)', 1); }
      for (let q = 0; q < 9; q++) { const [x, y] = P(i1 - 0.6 - rr() * 3.6, j + 0.2 + rr() * 1.4, h + 4 - rr() * 14), L = 14 + rr() * 24; g.strokeStyle = '#3e6a34'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 4, y + L * 0.5, x - 1 + rr() * 4, y + L); g.stroke(); for (let k = 1; k < 5; k++) oval(x + (k % 2 ? 3 : -2), y + (L * k) / 5, 2.6, 1.6, k % 2 ? '#5a9a48' : '#4a8440', 0.5); }
      { const [x, y] = P(i + 0.2, j1 - 0.3, 0); g.fillStyle = '#f0c83a'; g.beginPath(); g.moveTo(x - 7, y); g.lineTo(x + 7, y); g.lineTo(x + 4, y - 18); g.lineTo(x - 4, y - 18); g.fill(); g.fillStyle = '#1a1a1e'; g.fillRect(x - 3, y - 14, 6, 1.6); g.fillRect(x - 3, y - 10, 6, 1.6); }
      return true;
    }
    case 'wmclock': {
      // 별 시계탑: 대리석 기둥 · 큰 금빛 별 · 9시 58분에 멈춘 바늘 · 꺼진 전구
      box(i + 0.5, j + 0.3, i1 - 0.5, j1 - 0.3, 0, 16, '#e0d8c4', '#bcb29a', '#a49a84'); box(i + 0.9, j + 0.55, i1 - 0.9, j1 - 0.55, 16, 46, '#d2c8b0', '#b0a68e', '#988e78');
      const [x, y] = P(cx, cy, h - 18); glow(x, y + 30, 70, 'rgba(255,220,120,0.9)', night ? 0.35 : 0.2);
      for (const [R, col] of [[34, '#8a6a22'], [31, '#d8b04a'], [25, '#f0d88a']] as const) { g.fillStyle = col; g.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + (k * Math.PI) / 5, r = k % 2 ? R * 0.52 : R; g[k ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r, y + Math.sin(a) * r); } g.closePath(); g.fill(); }
      oval(x, y, 13, 13, '#f8f2e0'); g.strokeStyle = '#8a6a22'; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, 13, 0, 7); g.stroke(); for (let k = 0; k < 12; k++) { const a = (k * Math.PI) / 6; g.fillStyle = '#2a2420'; g.fillRect(x + Math.cos(a) * 10.6 - 0.8, y + Math.sin(a) * 10.6 - 0.8, 1.6, 1.6); }
      line([x, y], [x - 6.4, y - 3.4], '#1a1614', 2.2); line([x, y], [x - 1.9, y - 9.6], '#1a1614', 1.6); oval(x, y, 1.6, 1.6, '#b8262a');
      for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + (k * 2 * Math.PI) / 5; oval(x + Math.cos(a) * 28, y + Math.sin(a) * 28, 2, 2, k === 1 ? '#fff4c0' : '#7a6a4a'); }
      return true;
    }
    case 'wmperfume': {
      // 물에 잠긴 향수 진열대: 유리 상자 · 금테 · 병 여섯 · 넘어진 병 · 물때 줄
      box(i + 0.06, j + 0.1, i1 - 0.06, j1 - 0.1, 0, h - 9, '#e8e0d0', '#c2b8a4', '#aca28e'); onF(i + 0.06, i1 - 0.06, 0, 7, '#5a6a58', 0.55, j1 - 0.09); onS(j + 0.1, j1 - 0.1, 0, 7, '#4e5e4e', 0.55, i1 - 0.05); onF(i + 0.06, i1 - 0.06, h - 11, h - 9.6, '#c9a23e', 1, j1 - 0.088);
      for (let q = 0; q < 7; q++) { const [x, y] = P(i + 0.25 + q * 0.25, j + 0.45 + (q % 2) * 0.14, h - 9), col = ['#e8b0c0', '#a8d0e0', '#e2c45a', '#c8e0b8', '#d8a0d8', '#f0d8b0', '#b8c0e8'][q]; if (q === 4) { oval(x, y - 2, 4, 2, col, 0.3); continue; } g.fillStyle = col; g.fillRect(x - 2.4, y - 8, 5, 8); g.fillStyle = 'rgba(255,255,255,0.6)'; g.fillRect(x - 1.6, y - 7, 1, 5); g.fillStyle = '#c9a23e'; g.fillRect(x - 1.2, y - 11, 2.4, 3); }
      g.save(); g.globalAlpha = 0.3; box(i + 0.1, j + 0.14, i1 - 0.1, j1 - 0.14, h - 9, h + 5, '#dff0f2', '#b8d4d8', '#a4c2c8'); g.restore(); line(P(i + 0.3, j1 - 0.13, h - 6), P(i + 0.7, j1 - 0.13, h + 3), 'rgba(255,255,255,0.7)', 1);
      return true;
    }
    case 'wmtree': {
      // 바닥을 뚫고 자란 나무: 뿌리가 타일을 들어 올렸다 · 두 갈래 줄기 · 잎 뭉치 · 걸린 풍선 줄
      const [x, y] = P(cx, cy, 0); for (let k = 0; k < 7; k++) { const a = k * 0.9; line([x, y - 3], [x + Math.cos(a) * 20, y + Math.sin(a) * 9], '#5a4430', 3 - (k % 3) * 0.6); }
      g.strokeStyle = '#6a5038'; g.lineCap = 'round'; for (const [dx, dy, w] of [[-4, -52, 6], [9, -60, 5]] as const) { g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x - dx * 0.4, y + dy * 0.5, x + dx, y + dy); g.stroke(); } g.lineCap = 'butt';
      for (let q = 0; q < 30; q++) { const a = rr() * 6.28, r = Math.sqrt(rr()), px = x + 2 + Math.cos(a) * r * 27, py = y - 68 + Math.sin(a) * r * 19; oval(px, py, 6 + rr() * 5, 4 + rr() * 3, ['#3e6e36', '#4e8a42', '#5e9e4c', '#355e30'][q % 4], rr()); }
      line([x + 12, y - 58], [x + 15, y - 30], '#e8e4da', 1); oval(x + 15, y - 27, 4, 5, '#c8302e'); oval(x + 13.6, y - 29, 1.2, 1.6, 'rgba(255,255,255,0.6)');
      return true;
    }
    case 'wmkiosk': {
      // 회전 진열대: 색 바랜 선글라스 · 엽서
      box(i + 0.25, j + 0.25, i1 - 0.25, j1 - 0.25, 0, 5, '#6a6e74', '#50545a', '#43474d'); B3(cx - 0.04, cy - 0.04, cx + 0.04, cy + 0.04, 5, h + 6, '#9aa0a6'); for (let r = 0; r < 4; r++) for (let q = 0; q < 4; q++) { const [x, y] = P(i + 0.2 + q * 0.2, j1 - 0.24, 9 + r * 8); if (v) { g.fillStyle = ['#7ab0c8', '#e8c87a', '#c88a7a', '#8ab88a'][(q + r) % 4]; g.fillRect(x - 3, y - 6, 6, 5); g.fillStyle = 'rgba(255,255,255,0.4)'; g.fillRect(x - 3, y - 6, 6, 1); } else { oval(x - 2, y - 3, 2, 1.6, '#1a1a1e'); oval(x + 2.4, y - 3, 2, 1.6, '#1a1a1e'); line([x - 2, y - 4], [x + 2, y - 4], ['#c9a23e', '#c8302e'][r % 2], 1); } }
      return true;
    }
    case 'wmnet': {
      // 그물 걸이와 통: 작살 · 그물 · 물고기가 든 스티로폼 상자
      line(P(i + 0.2, j + 0.2, 0), P(i + 0.2, j + 0.2, h + 14), '#6a4a2e', 2); line(P(i + 0.2, j1 - 0.2, 0), P(i + 0.2, j1 - 0.2, h + 14), '#6a4a2e', 2); line(P(i + 0.2, j + 0.2, h + 12), P(i + 0.2, j1 - 0.2, h + 12), '#6a4a2e', 2);
      for (let q = 0; q < 9; q++) { const y = j + 0.2 + q * 0.2; line(P(i + 0.2, y, h + 12), P(i + 0.3, y + 0.1, 8), 'rgba(200,220,210,0.55)', 1); } for (let z = 10; z < h + 12; z += 5) line(P(i + 0.24, j + 0.2, z), P(i + 0.24, j1 - 0.2, z - 1), 'rgba(200,220,210,0.45)', 1);
      box(i + 0.4, j + 0.9, i1 - 0.02, j1 - 0.2, 0, 10, '#f2f4f2', '#d2d6d4', '#bcc0be'); for (let q = 0; q < 4; q++) { const [x, y] = P(i + 0.6 + rr() * 0.24, j + 1.05 + q * 0.17, 11); oval(x, y, 5, 1.8, ['#8aa0a8', '#e8843a', '#a8b8bc', '#5a6a70'][q], 0.4); }
      return true;
    }
    case 'wmtank': {
      // 수조: 쇠틀 · 초록 물 · 열대어 · 물풀 · 공기방울 · 위의 푸른 등
      box(i + 0.06, j + 0.06, i1 - 0.06, j1 - 0.06, 0, 9, '#3a3e44', '#2c3036', '#22262b'); const z0 = 9, z1 = h - 3; box(i + 0.08, j + 0.08, i1 - 0.08, j1 - 0.08, z0, z1, '#5ab0b0', '#2e7a80', '#26686e');
      const len = i1 - i, dep = j1 - j; for (let q = 0; q < 10; q++) { const s = q % 2 && dep >= 1.5, [x, y] = s ? P(i1 - 0.07, j + 0.3 + rr() * (dep - 0.6), z0 + 3 + rr() * (z1 - z0 - 6)) : P(i + 0.3 + rr() * (len - 0.6), j1 - 0.07, z0 + 3 + rr() * (z1 - z0 - 6)), col = ['#ffb03a', '#ff6a4a', '#f4f0e0', '#7ad0ff', '#ffe06a'][q % 5]; oval(x, y, 3.4, 1.8, col); g.fillStyle = col; g.beginPath(); g.moveTo(x - 3, y); g.lineTo(x - 6, y - 2); g.lineTo(x - 6, y + 2); g.fill(); }
      for (let q = 0; q < 6; q++) { const [x, y] = P(i + 0.25 + rr() * (len - 0.5), j1 - 0.068, z0 + 1); g.strokeStyle = '#6aba5a'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 3, y - 6, x - 1, y - 12); g.stroke(); }
      box(i + 0.06, j + 0.06, i1 - 0.06, j1 - 0.06, z1, h, '#4a4e54', '#383c42', '#2c3036'); const [gx, gy] = P(cx, j1, z1 - 4); glow(gx, gy, 46, 'rgba(120,230,240,0.9)', night ? 0.4 : 0.22); line(P(i + 0.2, j1 - 0.06, z0 + 3), P(i + 0.2, j1 - 0.06, z1 - 3), 'rgba(255,255,255,0.5)', 1.4);
      return true;
    }
    case 'wminfo': {
      // 안내 데스크: 둥근 앞판 · 별 문장 · 빛바랜 층별 안내판 · 종 · 물에 부푼 안내 책자
      box(i, j + 0.1, i1, j1 - 0.05, 0, h - 2, '#c9a88a', '#8a4a52', '#743c44'); onF(i, i1, h - 5, h - 3.4, '#c9a23e', 1, j1 - 0.04); { const [x, y] = P(cx, j1 - 0.04, 12); g.fillStyle = '#e2c45a'; g.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + (k * Math.PI) / 5, r = k % 2 ? 3 : 6.4; g[k ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r, y + Math.sin(a) * r); } g.closePath(); g.fill(); }
      { const [x, y] = P(i + 0.7, j + 0.5, h - 2); g.fillStyle = '#5a4a3a'; g.fillRect(x - 12, y - 25, 24, 23); g.fillStyle = '#efe6d0'; g.fillRect(x - 10.5, y - 23.5, 21, 20); for (let q = 0; q < 4; q++) { g.fillStyle = ['#c8302e', '#d8803a', '#3a7a5a', '#2a5ab8'][q]; g.fillRect(x - 9, y - 21.5 + q * 4.6, 3, 3); g.fillStyle = 'rgba(40,30,24,0.5)'; g.fillRect(x - 4.5, y - 20.6 + q * 4.6, 6 + rr() * 6, 1.4); } }
      { const [x, y] = P(i1 - 0.6, j + 0.5, h - 2); oval(x, y, 4.6, 2.2, '#8a6a2a'); oval(x, y - 2.4, 3.6, 2.8, '#e2c45a'); } { const [x, y] = P(cx + 0.3, j + 0.55, h - 2); g.fillStyle = '#d8ccb0'; g.fillRect(x - 6, y - 3, 11, 4); g.fillStyle = '#e8dcc0'; g.fillRect(x - 5, y - 5, 10, 2.4); }
      return true;
    }
    case 'wmmann': {
      // 마네킹: 낮은 단 · 얼굴 없는 흰 몸 · 겨울 외투(색은 번호마다) · 목도리 · 어떤 것은 팔 하나가 없다
      box(i + 0.14, cy - 0.36, i1 - 0.14, cy + 0.36, 0, 5, '#e8e0d0', '#c2b8a4', '#aca28e'); const n = j1 - j > 1.5 ? 2 : 1;
      for (let q = 0; q < n; q++) { const [x, y] = P(cx, n > 1 ? j + 0.55 + q * 0.95 : cy, 5), col = ['#8a2a34', '#2a4a6a', '#c8b08a', '#3a5a44', '#6a3a5a', '#e8e2d4', '#4a4a52', '#a8623a'][(v + q * 3) % 8], sk = '#efe8dc';
        if (n > 1) { box(i + 0.14, j + 0.2 + q * 0.95, i1 - 0.14, j + 0.92 + q * 0.95, 0, 5, '#e8e0d0', '#c2b8a4', '#aca28e'); }
        g.fillStyle = '#cfc6b6'; g.fillRect(x - 4, y - 15, 3, 15); g.fillRect(x + 1, y - 15, 3, 15); g.fillStyle = col; g.beginPath(); g.moveTo(x - 7, y - 36); g.lineTo(x + 7, y - 36); g.lineTo(x + 9, y - 11); g.lineTo(x - 9, y - 11); g.fill(); g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillRect(x - 0.6, y - 35, 1.4, 24); g.fillStyle = 'rgba(255,255,255,0.16)'; g.fillRect(x - 6, y - 34, 2.4, 20);
        g.fillStyle = col; if ((v + q) % 3 !== 1) { g.save(); g.translate(x - 7, y - 34); g.rotate(0.35); g.fillRect(-3, 0, 4, 17); g.restore(); } g.save(); g.translate(x + 7, y - 34); g.rotate(-0.5); g.fillRect(-1, 0, 4, 16); g.restore(); oval(x + 14.4, y - 19, 2, 2.4, sk);
        oval(x, y - 37, 6.4, 2.8, ['#e8dcc0', '#c8302e', '#2a2a30'][(v + q) % 3]); oval(x, y - 45, 4.4, 5.6, sk); oval(x - 1.4, y - 46.6, 1.4, 2.2, 'rgba(255,255,255,0.6)'); oval(x + 1.6, y - 43.6, 2, 2.4, 'rgba(150,130,110,0.28)'); }
      return true;
    }
    case 'wmplinth': { flat(i + 0.12, j + 0.12, i1 - 0.12, j1 - 0.12, 0, 'rgba(0,0,0,0.25)'); box(i + 0.14, j + 0.14, i1 - 0.14, j1 - 0.14, 0, 1.6, '#e8e0d0', '#c2b8a4', '#aca28e'); return true; }
    case 'wmbox': {
      // 상자 더미: 골판지 · 테이프 · 가짜 명품 상자(리본) · 파손주의
      const n = Math.max(1, Math.round((i1 - i) * (j1 - j))); for (let q = 0; q < n; q++) { const x = i + (q % Math.round(i1 - i)), y = j + Math.floor(q / Math.round(i1 - i)), hh = 14 + ((q + v) % 3) * 4; box(x + 0.06, y + 0.08, x + 0.92, y + 0.92, 0, hh, '#c69a62', '#a47c4a', '#8a683c'); poly([P(x + 0.44, y + 0.08, hh + 0.1), P(x + 0.54, y + 0.08, hh + 0.1), P(x + 0.54, y + 0.92, hh + 0.1), P(x + 0.44, y + 0.92, hh + 0.1)], '#e0c890'); poly([P(x + 0.2, y + 0.925, 4), P(x + 0.42, y + 0.925, 4), P(x + 0.42, y + 0.925, 9), P(x + 0.2, y + 0.925, 9)], '#b8262a'); if ((q + v) % 2 === 0) { box(x + 0.2, y + 0.22, x + 0.74, y + 0.7, hh, hh + 9, '#e8843a', '#c86a28', '#aa561e'); poly([P(x + 0.43, y + 0.22, hh + 9.2), P(x + 0.51, y + 0.22, hh + 9.2), P(x + 0.51, y + 0.7, hh + 9.2), P(x + 0.43, y + 0.7, hh + 9.2)], '#3a2418'); } }
      return true;
    }
    case 'wmbags': {
      // 뒤 벽 가짜 가방 진열장: 검은 틀 · 금 선반 세 줄 · 칸마다 비추는 등 · 가방 열여덟
      box(i, j, i1, j + 0.62, 0, h, '#3a2e2a', '#2a201e', '#201816'); for (let r = 0; r < 3; r++) { const z0 = 5 + r * 20; onF(i + 0.12, i1 - 0.12, z0, z0 + 17, '#4a3a34', 1, j + 0.63); onF(i + 0.12, i1 - 0.12, z0, z0 + 1.6, '#c9a23e', 1, j + 0.635); for (let q = 0; q < 6; q++) { const [x, y] = P(i + 0.5 + q * ((i1 - i - 1) / 5), j + 0.7, z0 + 5); glow(x, y - 4, 13, 'rgba(255,226,170,0.9)', 0.3); bag(x, y - 1, 0.95, BAGC[(q * 2 + r * 3) % 7]); } }
      return true;
    }
    case 'wmfit': {
      // 탈의실 셋: 붉은 커튼(하나는 발이 보인다) · 거울 · 번호
      box(i, j, i1, j + 0.7, h - 4, h, '#7a5a4a', '#5e4438', '#4c362c'); const n = 3, w = (i1 - i) / n; for (let q = 0; q < n; q++) { const x0 = i + q * w + 0.06, x2 = i + (q + 1) * w - 0.06; onF(x0, x2, 0, h - 4, '#2a201e', 1, j + 0.55); for (let k = 0; k < 7; k++) { const a = x0 + (k / 7) * (x2 - x0); onF(a, a + (x2 - x0) / 7, q === 1 ? 9 : 2, h - 4, k % 2 ? '#8a2430' : '#a22e3c', 1, j + 0.68); } if (q === 1) { const [x, y] = P((x0 + x2) / 2, j + 0.7, 1); oval(x - 4, y, 3.4, 1.7, '#c89a74', 0.3); oval(x + 4, y + 2, 3.4, 1.7, '#c89a74', 0.3); } }
      return true;
    }
    case 'wmsew': {
      // 재봉대: 나무 상판 · 재봉틀 둘(바늘 · 실패) · 갓등 · 꿰매다 만 가방 · 가죽 조각 · 바퀴 의자
      for (const x of [i + 0.2, i1 - 0.2]) for (const y of [j + 0.2, j1 - 0.2]) B3(x - 0.05, y - 0.05, x + 0.05, y + 0.05, 0, h - 3, '#3a3e44'); box(i, j + 0.06, i1, j1 - 0.06, h - 3, h, '#c8a878', '#9e8054', '#866a44');
      for (let q = 0; q < 2; q++) { const x = i + 0.55 + q * 1.5, y = j + 0.42; B3(x, y - 0.1, x + 0.62, y + 0.14, h, h + 2.4, '#e4e8ea'); B3(x + 0.46, y - 0.08, x + 0.62, y + 0.12, h + 2, h + 12, '#d2d8dc'); B3(x + 0.04, y - 0.06, x + 0.62, y + 0.1, h + 10, h + 15, '#f0f4f6'); { const [a, b] = P(x + 0.1, y + 0.1, h + 10); line([a, b], [a, b + 7], '#8a9298', 1.2); } { const [a, b] = P(x + 0.4, y, h + 15); g.fillStyle = ['#b8262a', '#2a5ab8', '#e2c45a', '#3a7a5a'][(v + q) % 4]; g.fillRect(a - 2, b - 6, 4, 6); } { const [a, b] = P(x + 0.14, y + 0.24, h + 1); bag(a - 6, b - 2, 0.8, BAGC[(v * 2 + q * 3) % 7]); } }
      for (let q = 0; q < 6; q++) { const [x, y] = P(i + 0.3 + rr() * (i1 - i - 0.6), j + 0.7 + rr() * 0.14, h + 0.3); g.fillStyle = BAGC[Math.floor(rr() * 7)]; g.fillRect(x - 2, y - 1, 4 + rr() * 3, 2); }
      { const [x, y] = P(cx, j + 0.2, h + 30); line([x, y - 40], [x, y], '#1a1a1e', 1); g.fillStyle = '#2e5a4a'; g.beginPath(); g.moveTo(x - 8, y + 5); g.lineTo(x - 3, y - 2); g.lineTo(x + 3, y - 2); g.lineTo(x + 8, y + 5); g.fill(); g.fillStyle = '#fff2c0'; g.fillRect(x - 6, y + 4, 12, 2); glow(x, y + 26, 44, 'rgba(255,236,180,0.95)', night ? 0.45 : 0.28); }
      return true;
    }
    case 'wmbolt': {
      // 가죽 · 안감 두루마리 더미
      for (let r = 0; r < 3; r++) for (let q = 0; q < 5 - r; q++) { const y = j + 0.3 + r * 0.26 + q * 0.54, z = 6 + r * 11, [x, yy] = P(i1 - 0.12, y, z), col = ['#8a5a34', '#c8b08a', '#1c1c22', '#b8262a', '#4a6a5a', '#e0d4bc'][(q + r * 2) % 6], [x2, y2] = P(i + 0.1, y, z); g.strokeStyle = col; g.lineWidth = 11; g.beginPath(); g.moveTo(x2, y2); g.lineTo(x, yy); g.stroke(); oval(x, yy, 4, 5.6, col, -0.4); oval(x, yy, 4, 5.6, 'rgba(0,0,0,0.18)', -0.4); oval(x, yy, 1.5, 2.2, '#efe6d4', -0.4); }
      return true;
    }
    case 'wmtill': {
      // 계산대: 분홍 상판 · 옛 금전 등록기 · 쇼핑백 · 행거의 할인표
      box(i, j + 0.08, i1, j1 - 0.06, 0, h - 2, '#e8c0c0', '#b88a90', '#a0747a'); onF(i, i1, h - 6, h - 4, '#f4e8d8', 1, j1 - 0.05); B3(i + 0.3, j + 0.3, i + 0.95, j + 0.7, h - 2, h + 7, '#d8d0bc'); B3(i + 0.38, j + 0.28, i + 0.86, j + 0.4, h + 7, h + 12, '#4a5a4a'); { const [x, y] = P(i + 0.62, j + 0.72, h + 3); for (let q = 0; q < 8; q++) { g.fillStyle = q === 7 ? '#c8302e' : '#5a5448'; g.fillRect(x - 6 + (q % 4) * 3.2, y - 3 + Math.floor(q / 4) * 3, 2, 1.8); } }
      for (let q = 0; q < 2; q++) { const [x, y] = P(i1 - 0.55 + q * 0.22, j + 0.45, h - 2); g.fillStyle = q ? '#e2c45a' : '#6a2a3a'; g.fillRect(x - 5, y - 13, 9, 13); g.strokeStyle = '#2a2420'; g.lineWidth = 1; g.beginPath(); g.arc(x - 0.5, y - 13, 2.6, Math.PI, 0); g.stroke(); }
      return true;
    }
    case 'wmshelf': {
      // 창고 선반: 쇠기둥 · 네 단 · 주황 상자 · 신발 상자 · 시계 상자 · 물이 샌 자국
      for (const x of [i + 0.06, i1 - 0.06]) B3(x - 0.05, j + 0.08, x + 0.05, j + 0.18, 0, h, '#5a626a'); for (let r = 0; r < 4; r++) { const z = 3 + r * 17; box(i, j + 0.06, i1, j + 0.74, z, z + 2, '#8a929a', '#6a727a', '#5a626a'); let x = i + 0.14; while (x < i1 - 0.4) { const w = 0.34 + rr() * 0.4, hh = 6 + rr() * 8, col = [['#e8843a', '#c86a28', '#aa561e'], ['#c69a62', '#a47c4a', '#8a683c'], ['#2a5a4a', '#1e463a', '#17382e'], ['#f0ece2', '#d0cabc', '#b8b2a4'], ['#1c1c22', '#141418', '#0e0e12']][Math.floor(rr() * 5)]; if (x + w > i1 - 0.1) break; if (rr() < 0.88) box(x, j + 0.14, x + w, j + 0.68, z + 2, z + 2 + hh, col[0], col[1], col[2]); x += w + 0.04; } } for (const x of [i + 0.06, i1 - 0.06]) B3(x - 0.05, j + 0.66, x + 0.05, j + 0.76, 0, h, '#7a828a');
      return true;
    }
    case 'wmlost': {
      // 분실물 보관함: 칸칸 나무 서랍장 · 이름표 · 우산 · 보청기 · 왼쪽 구두 · 곰 인형 · 아기 신발 · 위의 불 켜진 글판
      box(i, j, i1, j + 0.7, 0, h, '#7a5a3a', '#5e4228', '#4c341e'); const n = 7, w = (i1 - i - 0.2) / n; for (let r = 0; r < 4; r++) for (let q = 0; q < n; q++) { const x0 = i + 0.1 + q * w + 0.03, x2 = x0 + w - 0.06, z = 4 + r * 13; onF(x0, x2, z, z + 11, '#2a1c12', 1, j + 0.71); const [x, y] = P((x0 + x2) / 2, j + 0.74, z + 1), k = (q * 5 + r * 3) % 8;
        if (k === 0) { line([x - 4, y - 2], [x + 4, y - 9], '#2a4a8a', 2.4); line([x + 4, y - 9], [x + 5, y - 11], '#8a6a3a', 1.4); } else if (k === 1) { oval(x, y - 2, 4.4, 2, '#1c1c22', 0.2); oval(x + 1.6, y - 4, 2.4, 2, '#1c1c22'); } else if (k === 2) { oval(x, y - 3, 3, 3.2, '#a8763e'); oval(x, y - 7, 2.4, 2.2, '#b8864a'); oval(x - 2, y - 9, 0.9, 0.9, '#8a5a2e'); oval(x + 2, y - 9, 0.9, 0.9, '#8a5a2e'); } else if (k === 3) { oval(x - 1.6, y - 2, 2, 1.3, '#f0b8cc'); oval(x + 2, y - 1.4, 2, 1.3, '#f0b8cc'); } else if (k === 4) { g.strokeStyle = '#e2c45a'; g.lineWidth = 1.2; g.beginPath(); g.arc(x, y - 3, 2, 0, 7); g.stroke(); oval(x, y - 5, 1, 1, '#c8302e'); } else if (k === 5) bag(x, y - 3, 0.55, '#6a3a5a'); else if (k === 6) { g.fillStyle = '#5a7a8a'; g.fillRect(x - 3, y - 6, 6, 6); }
        const [lx, ly] = P((x0 + x2) / 2, j + 0.745, z + 10); g.fillStyle = '#f4ecd8'; g.fillRect(lx - 3, ly - 1.4, 6, 2.6); }
      { const [x, y] = P(cx, j + 0.3, h + 8); glow(x, y + 6, 50, 'rgba(255,224,150,0.9)', night ? 0.5 : 0.3); } B3(i + 0.8, j + 0.2, i1 - 0.8, j + 0.42, h, h + 9, '#f0d88a'); onF(i + 0.95, i1 - 0.95, h + 2.6, h + 6.4, '#7a2a34', 1, j + 0.43);
      return true;
    }
    case 'wmrug': { flat(i, j, i1, j1, 0.4, '#7a2230'); flat(i + 0.12, j + 0.12, i1 - 0.12, j1 - 0.12, 0.5, '#c9a23e'); flat(i + 0.18, j + 0.18, i1 - 0.18, j1 - 0.18, 0.6, '#8a2838'); return true; }
    case 'wmdesk': {
      // 지배인의 책상: 짙은 나무 · 방송 마이크 · 꺼진 화면 셋(하나만 켜져 있다) · 전화 · 명패 · 다려 놓은 장갑
      box(i, j + 0.06, i1, j1 - 0.04, 0, h - 3, '#5a3626', '#42261a', '#351d13'); box(i - 0.04, j + 0.02, i1 + 0.04, j1, h - 3, h, '#7a4c36', '#5a3626', '#46281c'); onF(i + 0.2, i1 - 0.2, 4, h - 7, '#4c2c1e', 1, j1 - 0.03); { const [x, y] = P(cx, j1 - 0.028, 13); g.fillStyle = '#d8b04a'; g.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + (k * Math.PI) / 5, r = k % 2 ? 2.8 : 6; g[k ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r, y + Math.sin(a) * r); } g.closePath(); g.fill(); }
      for (let q = 0; q < 3; q++) { const x = i + 1.5 + q * 0.46; B3(x, j + 0.14, x + 0.4, j + 0.36, h, h + 14, '#c8c0ac'); poly([P(x + 0.04, j + 0.365, h + 3), P(x + 0.36, j + 0.365, h + 3), P(x + 0.36, j + 0.365, h + 12), P(x + 0.04, j + 0.365, h + 12)], q === 1 ? '#7ac8a0' : '#1c2624'); if (q === 1) { const [a, b] = P(x + 0.2, j + 0.4, h + 7); glow(a, b, 20, 'rgba(140,240,190,0.9)', 0.4); } }
      { const [x, y] = P(i + 0.5, j + 0.55, h); oval(x, y, 5, 2.4, '#2a2a30'); line([x, y - 1], [x + 4, y - 14], '#8a929a', 1.8); oval(x + 5, y - 16, 3.2, 3.6, '#3a3e44'); oval(x + 4.4, y - 17, 1.2, 1.4, 'rgba(255,255,255,0.4)'); g.fillStyle = '#ff4a3a'; g.fillRect(x - 3, y - 3, 2, 2); } { const [x, y] = P(i + 1.05, j + 0.7, h); g.fillStyle = '#c9a23e'; g.fillRect(x - 6, y - 4, 12, 4); g.fillStyle = '#4a2c1e'; g.fillRect(x - 4, y - 2.8, 8, 1.4); }
      return true;
    }
    case 'wmpanel': {
      // 배전반: 회색 쇠상자 · 노란 경고 · 큰 손잡이 (내리면 화면이 덧그린다 — world mallTick) · 굵은 전선
      if (v) { const F2 = (y: number, z: number) => P(i + 0.12, y, z); poly([F2(j + 0.12, h - 28), F2(j + 0.9, h - 28), F2(j + 0.9, h), F2(j + 0.12, h)], '#8a929a'); poly([F2(j + 0.18, h - 26), F2(j + 0.84, h - 26), F2(j + 0.84, h - 2), F2(j + 0.18, h - 2)], '#a8b0b6'); const [x, y] = F2(j + 0.5, h - 8); g.fillStyle = '#f0c83a'; g.beginPath(); g.moveTo(x, y - 5); g.lineTo(x + 5, y + 3); g.lineTo(x - 5, y + 3); g.fill(); g.fillStyle = '#1a1a1e'; g.fillRect(x - 0.6, y - 2, 1.4, 3); line(F2(j + 0.5, h - 28), F2(j + 0.4, 0), '#1a1a1e', 3); line(F2(j + 0.5, h), F2(j + 0.6, h + 24), '#1a1a1e', 3); }
      else { const F2 = (x: number, z: number) => P(x, j + 0.12, z); poly([F2(i + 0.12, h - 28), F2(i + 0.9, h - 28), F2(i + 0.9, h), F2(i + 0.12, h)], '#98a0a8'); poly([F2(i + 0.18, h - 26), F2(i + 0.84, h - 26), F2(i + 0.84, h - 2), F2(i + 0.18, h - 2)], '#b8c0c6'); const [x, y] = F2(i + 0.5, h - 8); g.fillStyle = '#f0c83a'; g.beginPath(); g.moveTo(x, y - 5); g.lineTo(x + 5, y + 3); g.lineTo(x - 5, y + 3); g.fill(); g.fillStyle = '#1a1a1e'; g.fillRect(x - 0.6, y - 2, 1.4, 3); line(F2(i + 0.5, h - 28), F2(i + 0.6, 0), '#1a1a1e', 3); line(F2(i + 0.5, h), F2(i + 0.4, h + 24), '#1a1a1e', 3); }
      return true;
    }
  }
  return false;
}
function drawWalls(c: CiWallCtx) {
  const { g, P, poly, W, H, info, WALL, night } = c, fl = info.inst?.floor ?? 0;
  let sd = 911 + fl * 77; const rr = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  const onR = (x0: number, x2: number, z0: number, z1: number, col: string, a = 1) => poly([P(x0, 1, z0), P(x2, 1, z0), P(x2, 1, z1), P(x0, 1, z1)], col, a);
  const onL = (y0: number, y2: number, z0: number, z1: number, col: string, a = 1) => poly([P(1, y0, z0), P(1, y2, z0), P(1, y2, z1), P(1, y0, z1)], col, a);
  const both = (z0: number, z1: number, cr: string, cl: string) => { onR(1, W - 1, z0, z1, cr); onL(1, H - 1, z0, z1, cl); };
  const glowAt = (x: number, y: number, r: number, col: string, a: number) => { g.save(); g.translate(x, y); g.scale(1, 0.6); const gr = g.createRadialGradient(0, 0, 0, 0, 0, r); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = a; g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill(); g.restore(); };
  const txt = (side: 'R' | 'L', u: number, z: number, s: string, size: number, col: string, gl?: string) => { const [x, y] = side === 'R' ? P(u, 1.02, z) : P(1.02, u, z); g.save(); g.translate(x, y); g.transform(1, side === 'R' ? 0.5 : -0.5, 0, 1, 0, 0); g.font = `800 ${size}px 'Noto Sans Thai', sans-serif`; g.textAlign = 'center'; if (gl) { g.shadowColor = gl; g.shadowBlur = night ? 10 : 6; } g.fillStyle = col; g.fillText(s, 0, 0); g.restore(); };
  /** 물때와 금 · 덩굴 · 벽등 */
  const stain = (n: number) => { for (let q = 0; q < n; q++) { const R = rr() < 0.6, len = (R ? W : H) - 3, u = 1.4 + rr() * len, z = WALL - 6 - rr() * 14, L = 14 + rr() * 38, w = 0.12 + rr() * 0.3; (R ? onR : onL)(u, u + w, z - L, z, '#6a6a4a', 0.2); } };
  const vine = (side: 'R' | 'L', u: number, L: number) => { const [x, y] = side === 'R' ? P(u, 1.04, WALL - 2) : P(1.04, u, WALL - 2); g.strokeStyle = '#3e6a34'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 5, y + L / 2, x - 2, y + L); g.stroke(); for (let k = 1; k < 8; k++) { g.fillStyle = k % 2 ? '#5a9a48' : '#4a8440'; g.beginPath(); g.ellipse(x + (k % 2 ? 3 : -2), y + (L * k) / 8, 3, 1.8, 0.5, 0, 7); g.fill(); } };
  const lamp = (side: 'R' | 'L', u: number, z: number, on = true) => { const [x, y] = side === 'R' ? P(u, 1.05, z) : P(1.05, u, z); if (on) glowAt(x, y, 40, 'rgba(255,226,160,0.95)', night ? 0.5 : 0.3); g.fillStyle = '#8a6a2a'; g.fillRect(x - 3, y, 6, 4); g.fillStyle = on ? '#fff0c0' : '#6a6456'; g.beginPath(); g.arc(x, y - 3, 4.4, 0, 7); g.fill(); };
  const star = (side: 'R' | 'L', u: number, z: number, r: number, col: string) => { const [x, y] = side === 'R' ? P(u, 1.03, z) : P(1.03, u, z); g.fillStyle = col; g.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + (k * Math.PI) / 5, q = k % 2 ? r * 0.45 : r; g[k ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q + (side === 'R' ? 0.5 : -0.5) * Math.cos(a) * q); } g.closePath(); g.fill(); };
  if (fl === 0) {
    both(0, 18, '#7a6e5a', '#6a5e4c'); both(18, 20, '#c9a23e', '#b08c34'); for (let u = 1; u < W - 1; u += 3) onR(u, u + 0.12, 20, WALL - 2, '#a49a84', 0.8); for (let u = 1; u < H - 1; u += 3) onL(u, u + 0.12, 20, WALL - 2, '#958b76', 0.8); both(0, 9, '#4e5e4a', '#445240'); // 물이 찼던 자국
    onR(22.4, 26.4, 58, 86, '#2a3a5a'); onR(22.5, 26.3, 59, 85, '#34486e'); txt('R', 24.4, 69, 'ดาวประดับ', 12, '#ffe6a0', '#ffcf6a'); star('R', 24.4, 83, 5, '#ffd86a');
    onL(9.6, 13.4, 40, 80, '#d8ccb0'); onL(9.8, 13.2, 42, 78, '#8a3a44'); onL(10.2, 12.8, 46, 66, '#c8a088', 0.7); txt('L', 11.5, 71, 'SALE 70%', 9, '#fff2d0'); // 색 바랜 큰 광고
    onL(3, 7.4, 44, 78, '#5a5042'); onL(3.15, 7.25, 46, 76, night ? '#101828' : '#a8c8c4'); for (const u of [4.4, 5.8]) onL(u, u + 0.12, 46, 76, '#5a5042'); { const [x, y] = P(1.02, 5.2, 60); glowAt(x + 40, y + 60, 90, 'rgba(180,230,220,0.9)', night ? 0.08 : 0.18); }
    stain(14); for (const u of [2.2, 13.6, 18.3, 26.6]) vine('R', u, 24 + rr() * 26); for (const u of [8.4, 14.6]) vine('L', u, 26 + rr() * 20); lamp('R', 13.2, 62); lamp('L', 8.2, 60, false); lamp('L', 15.4, 60);
  } else if (fl === 1) {
    both(0, 24, '#8a5a66', '#784c58'); both(24, 26, '#e0c890', '#c8b07a'); for (let u = 1.2; u < W - 1; u += 1.1) onR(u, u + 0.5, 28, WALL - 6, '#d2c2b4', 0.8); for (let u = 1.2; u < H - 1; u += 1.1) onL(u, u + 0.5, 28, WALL - 6, '#bcab9e', 0.8); both(WALL - 6, WALL - 4, '#e0c890', '#c8b07a');
    onR(8.4, 11.6, 74, 88, '#3a2430'); txt('R', 10, 77, 'BOUTIQUE', 9, '#f0d8a0', '#e0a8b8'); onR(23.6, 26.6, 42, 82, '#c9a23e'); onR(23.75, 26.45, 44, 80, '#a8b8bc'); onR(24, 24.5, 46, 78, 'rgba(255,255,255,0.5)');
    onL(4.6, 8.2, 40, 80, '#efe6d4'); onL(4.75, 8.05, 42, 78, '#c88a9a'); onL(5.4, 7.4, 44, 72, '#e8c8b0', 0.8); txt('L', 6.4, 73, 'FALL 1999', 8, '#fff6e4'); onL(12.4, 16, 46, 74, '#4a3a40'); for (let q = 0; q < 5; q++) onL(12.7 + q * 0.64, 13.1 + q * 0.64, 50, 70, ['#c8302e', '#e2c45a', '#2a5a4a', '#1c1c22', '#8a5a34'][q]); // 실패 판
    stain(9); vine('R', 19.4, 26); lamp('R', 13.6, 70); lamp('R', 19.6, 66); lamp('L', 9.6, 64); lamp('L', 11.6, 64, false);
  } else {
    for (let u = 1; u < W - 1; u += 2.2) onR(u, u + 0.06, 0, WALL - 2, '#7a7d74', 0.8); for (let u = 1; u < H - 1; u += 2.2) onL(u, u + 0.06, 0, WALL - 2, '#6e7168', 0.8); both(30, 33, '#d8a83a', '#b88c2e'); both(0, 6, '#5a5e58', '#50544e');
    onR(13.6, 16.4, 60, 86, '#3a3e44'); onR(13.8, 16.2, 62, 84, '#1c2226'); txt('R', 15, 70, '9:58', 14, '#ff6a4a', '#ff4a2a'); // 디지털 시계
    onL(2.6, 5.2, 46, 74, '#efe6d0'); for (let q = 0; q < 5; q++) onL(2.8, 3.4 + rr() * 1.5, 66 - q * 4, 67.4 - q * 4, '#5a5448', 0.8); star('L', 4.7, 70, 4, '#c9a23e'); onL(9.2, 14.6, 78, 84, '#8a949a'); for (let q = 0; q < 5; q++) onL(9.6 + q, 9.9 + q, 68, 78, '#6a7278'); // 배관
    stain(16); for (let q = 0; q < 5; q++) { const [x, y] = P(1.03, 9.8 + q * 0.9, 66 - rr() * 8); g.fillStyle = 'rgba(160,220,230,0.7)'; g.fillRect(x, y, 1.6, 6); } lamp('R', 6.2, 66); lamp('R', 21.4, 70); lamp('L', 7.4, 62);
  }
}
function drawTile(floor: string, i: number, j: number, P: CiWallCtx['P'], poly: CiWallCtx['poly']) {
  const hsh = (i * 73 + j * 151) % 31, f = (x0: number, y0: number, x2: number, y2: number, col: string, a = 1) => poly([P(i + x0, j + y0, 0), P(i + x2, j + y0, 0), P(i + x2, j + y2, 0), P(i + x0, j + y2, 0)], col, a);
  if (floor === 'wmmarble') { f(0, 0, 1, 0.025, '#a49a84'); f(0, 0, 0.025, 1, '#a49a84'); if ((i + j) % 4 === 0) { f(0.36, 0.36, 0.64, 0.64, '#8a4a52', 0.75); f(0.44, 0.44, 0.56, 0.56, '#d8b04a', 0.9); } if (hsh % 6 === 1) f(0.1, 0.6, 0.6, 0.64, '#8a8270', 0.6); if (hsh === 9) f(0.2, 0.1, 0.8, 0.5, '#5a7058', 0.35); if (hsh === 17) f(0.5, 0.3, 0.95, 0.8, '#7a7260', 0.5); }
  else if (floor === 'wmcarpet') { if ((i * 2 + j) % 5 === 0) { f(0.4, 0.4, 0.6, 0.6, '#c9a08a', 0.5); } if (hsh === 3) f(0.1, 0.2, 0.9, 0.75, '#4e3640', 0.4); if (hsh % 9 === 5) { f(0.3, 0.55, 0.38, 0.6, '#e2c45a', 0.9); f(0.6, 0.2, 0.72, 0.24, '#b8262a', 0.8); } }
  else if (floor === 'wmconc') { if (i % 3 === 0) f(0, 0, 0.03, 1, '#6a6c64'); if (j % 3 === 0) f(0, 0, 1, 0.03, '#6a6c64'); if (hsh % 7 === 2) f(0.15, 0.4, 0.7, 0.45, '#5e6058', 0.7); if (hsh === 12) f(0.1, 0.1, 0.9, 0.8, '#5a605a', 0.45); if (j === 15 || i === 25) f(0.1, 0.1, 0.9, 0.2, '#d8a83a', 0.55); }
}
export const MALL: CiDef = {
  id: MALL_ID, kind: 'mall346', zone: MALL_ZONE, city: 'bkk', floors: 3, boss: 'manager', poi: 'mallgate', big: true,
  plan, X: XMALL, foes: MALL_FOES, look, night: (fl) => fl === 2, drawFurn, extra: EXTRA, drawWalls,
  floorsCol: { wmmarble: ['#cfc6b0', '#c3b9a2'], wmcarpet: ['#6e4e58', '#684a54'], wmconc: ['#8a8c84', '#84867e'] }, drawTile,
};
