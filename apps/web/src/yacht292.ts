/**
 * 292차 — 도시 인스턴스 2: 두바이 불법 카지노 '사라브 호' (사라브 = 신기루)
 *   두바이 마리나 9번 선석에 묶인 흰 초호화 요트. 낮엔 빈 배처럼 보이지만 밤마다 갑판 아래에서 판이 열린다.
 *   선착장 곁 빈 건물 하나가 '9번 선석' 승선 게이트다 — 가까이 지나가면 물 위로 음악과 웃음이 번진다 (찾는 인스턴스 · 얼음 밑 링과 같이).
 *   1층 승선 라운지(선미 갑판 · 바 · 자쿠지) → 2층 카지노 살롱(룰렛 · 바카라 · 포커 · 슬롯 · 환전 창구) → 3층 스카이 라운지 · 선교(선주 사이러스 · 금고).
 *   규칙: 선주를 눕혀야 금고의 지문 패드가 꺼진다. 금고를 열면 배 전체에 경보 — 100초 안에 1층 게이트(문)로 내려가 배에서 내려야 한다.
 *     그동안 경비정 대원이 계단 · 게이트로 올라온다. 못 내리면(시간이 다 되면) 난간을 넘어 바다로 — 젖은 지폐 절반만 남는다.
 *   금고는 하루 한 번 (서울 날짜 — 다른 인스턴스와 같이). 쓰러뜨린 자는 배에서 내린 뒤 30분이 지나면 다시 선다 (277차 엔진).
 *   손님(도박꾼)은 칠 수 없는 구경꾼 — 싸움이 붙으면 웅크린다. 같은 바닥 사람끼리라 악업은 없다 (경험치와 그 사람들의 주머니 돈).
 *   층이 오를수록 적이 세다 (291차 instFloorMul · 우두머리는 그대로).
 */
import { holeFix, holeTiles } from './stair335.ts'; // 335차 내려가는 계단
import type { Lang } from './i18n.ts';
import { finalize, TYPES, type Zone, type Furn, type InteriorInfo } from './zone.ts';
import type { FCtx } from './furn120.ts';

export const YACHT_ID = 'dxbYacht';
/** 요트가 묶인 구역 (두바이 마리나 — 물가의 빈 건물 하나가 9번 선석 게이트) */
export const YACHT_ZONE = 'dubai-marina';
/** 층 수 (1층 승선 라운지 · 2층 카지노 살롱 · 3층 스카이 라운지 · 선교) */
export const YACHT_FLOORS = 3;
/** 금고의 현금 (방콕 바트 값 — 두바이 디르함으로 보인다) · 그 위 무작위 몫 */
export const YACHT_CASH = 24_000, YACHT_CASH_PLUS = 6_000; // 303차: 두바이 의뢰 값의 위쪽(฿30,000)을 넘지 않게 (예전 36,000 + 12,000)
/** 금고를 연 뒤 배에서 내려야 하는 시간 (초) · 증원이 올라오는 간격 (초) */
export const YACHT_ESCAPE_S = 100, YACHT_REINF_S = 14;
/** 바다로 뛰어들면 남는 몫 */
export const YACHT_JUMP_KEEP = 0.5;

export type YachtFoeKey = 'deckhand' | 'steward' | 'security' | 'croupier' | 'pitboss' | 'bodyguard' | 'gunguard' | 'mate' | 'captain' | 'owner' | 'marine';
export type YachtLook = 'crew' | 'steward' | 'black' | 'croupier' | 'suit' | 'officer' | 'captain' | 'owner' | 'marine';
export interface YachtFoeDef { hp: number; wp: string | null; look: YachtLook; speed: number; dmg: [number, number]; rate: number; size?: number; cap?: boolean }
export const YACHT_FOES: Record<YachtFoeKey, YachtFoeDef> = {
  deckhand: { hp: 560, wp: 'crowbar', look: 'crew', speed: 1.04, dmg: [14, 21], rate: 0.82 },
  steward: { hp: 500, wp: 'knife', look: 'steward', speed: 1.08, dmg: [13, 20], rate: 0.7 },
  security: { hp: 680, wp: 'metalbat', look: 'black', speed: 1, dmg: [16, 24], rate: 0.84 },
  croupier: { hp: 480, wp: 'dagger', look: 'croupier', speed: 1.1, dmg: [12, 19], rate: 0.66 },
  pitboss: { hp: 1300, wp: 'pistol', look: 'suit', speed: 0.96, dmg: [22, 32], rate: 1.25, size: 1.05 },
  bodyguard: { hp: 900, wp: 'machete', look: 'suit', speed: 1.02, dmg: [20, 30], rate: 0.84, size: 1.06 },
  gunguard: { hp: 860, wp: 'pistol', look: 'suit', speed: 1, dmg: [20, 28], rate: 1.3, size: 1.05 },
  mate: { hp: 1100, wp: 'machete', look: 'officer', speed: 1.02, dmg: [20, 30], rate: 0.82, size: 1.04, cap: true },
  captain: { hp: 1500, wp: 'pistol', look: 'captain', speed: 0.96, dmg: [24, 34], rate: 1.2, size: 1.06, cap: true },
  owner: { hp: 3400, wp: 'pistol', look: 'owner', speed: 0.94, dmg: [30, 44], rate: 1.1, size: 1.12 },
  marine: { hp: 760, wp: 'pistol', look: 'marine', speed: 1.12, dmg: [18, 26], rate: 1.3, cap: true },
};
/** 보이면 덤비는 거리 · 한 놈이 맞으면 곁의 몇 칸까지 (287 · 288차와 같이 — 무리 하나씩) */
export const YACHT_NOTICE = 5.5, YACHT_ALERT = 5;

export interface YachtMob { id: string; key: YachtFoeKey; i: number; j: number }
interface Plan {
  W: number; H: number; floor: string; wall: string; trim: string; furn: Furn[]; mobs: YachtMob[];
  up?: { i: number; j: number }; exit: { i: number; j: number };
  /** 손님(구경꾼)이 서는 자리와 보는 쪽 · 금고 앞 칸 */
  guests: [number, number][]; vault?: { i: number; j: number };
  /** 아래층에서 올라왔을 때 · 위층에서 내려왔을 때 서는 자리 */
  fromBelow: { i: number; j: number }; fromAbove?: { i: number; j: number };
}
const plan = (floor: number): Plan => holeFix(plan0(floor));
function plan0(floor: number): Plan {
  const furn: Furn[] = [];
  const F = (i: number, j: number, w: number, d: number, h: number, k: string, v = 0) => furn.push({ i, j, w, d, h, kind: k, v });
  const M = (pre: string, list: [YachtFoeKey, number, number][]): YachtMob[] => list.map(([key, i, j], n) => ({ id: `${pre}${n}`, key, i, j }));
  if (floor === 0) {
    // 1층 승선 라운지(선미 갑판): 뒤 왼쪽 바(병 진열 · 등 없는 의자) · 가운데 뒤 자쿠지(푸른 물빛) · 뒤 오른쪽 살롱으로 오르는 계단
    //   왼쪽 흰 소파 둘 · 오른쪽 선베드 셋 · 샴페인 얼음 통 · 작은 원탁 · 앞 가운데 승선 게이트(문) 양옆 차단봉 · 야자 화분 둘
    const W = 24, H = 15;
    F(2, 1, 6, 1, 22, 'bar');
    F(9, 2, 4, 3, 10, 'yjacuzzi');
    F(19, 1, 4, 2, 96, 'ghstair', 0);
    F(2, 6, 3, 1, 14, 'ysofa'); F(2, 9, 3, 1, 14, 'ysofa');
    F(15, 7, 1, 2, 8, 'lounger'); F(17, 7, 1, 2, 8, 'lounger'); F(19, 7, 1, 2, 8, 'lounger');
    F(8, 7, 1, 1, 18, 'ychamp');
    F(13, 10, 1, 1, 14, 'bistro');
    F(10, 12, 1, 1, 16, 'stanchion', 1); F(14, 12, 1, 1, 16, 'stanchion', 1);
    F(1, 12, 1, 1, 30, 'potpalm'); F(22, 5, 1, 1, 30, 'potpalm');
    return { W, H, floor: 'teak', wall: '#eef0ee', trim: '#8a5a32', furn, up: { i: 20, j: 3 }, exit: { i: 12, j: 13 },
      fromBelow: { i: 12, j: 11 }, fromAbove: { i: 20, j: 5 },
      guests: [[3, 3], [5, 3], [16, 10], [7, 8]],
      mobs: M('y0', [
        ['security', 11, 11], ['security', 13, 11], ['deckhand', 4, 4], ['steward', 7, 3], ['deckhand', 13, 6], ['steward', 6, 11],
        ['deckhand', 18, 10], ['security', 21, 6], ['steward', 16, 4], ['security', 20, 11], ['steward', 9, 9],
      ]) };
  }
  if (floor === 1) {
    // 2층 카지노 살롱: 짙은 남색 융단 · 샹들리에 둘 · 룰렛 둘 · 포커 둘 · 바카라 하나 · 왼쪽 벽 슬롯 넷 · 뒤 가운데 환전 창구 · 앞 오른쪽 바
    //   뒤 왼쪽 갑판으로 내려가는 계단(구멍) · 뒤 오른쪽 스카이 라운지로 오르는 계단
    const W = 26, H = 17;
    F(2, 1, 3, 2, 1, 'ghstair', 1);
    F(21, 1, 4, 2, 96, 'ghstair', 0);
    F(10, 1, 4, 1, 30, 'cashcage');
    F(1, 5, 1, 1, 26, 'slotmachine', 0); F(1, 7, 1, 1, 26, 'slotmachine', 1); F(1, 9, 1, 1, 26, 'slotmachine', 2); F(1, 11, 1, 1, 26, 'slotmachine', 3);
    F(5, 5, 3, 2, 14, 'roulette'); F(5, 10, 3, 2, 14, 'roulette');
    F(11, 5, 3, 2, 12, 'pokertable'); F(11, 10, 3, 2, 12, 'pokertable');
    F(17, 7, 3, 2, 12, 'ybaccarat');
    F(17, 13, 6, 1, 22, 'bar');
    F(8, 8, 1, 1, 118, 'ychand', 0); F(16, 8, 1, 1, 118, 'ychand', 1);
    F(24, 6, 1, 1, 30, 'potpalm'); F(24, 10, 1, 1, 30, 'potpalm');
    return { W, H, floor: 'ycarpet', wall: '#1c2238', trim: '#c9a23e', furn, up: { i: 22, j: 3 }, exit: { i: 3, j: 2 },
      fromBelow: { i: 4, j: 4 }, fromAbove: { i: 22, j: 5 },
      guests: [[5, 8], [7, 4], [10, 7], [14, 7], [12, 12], [18, 10], [20, 8], [19, 12]],
      mobs: M('y1', [
        ['croupier', 6, 7], ['croupier', 6, 12], ['croupier', 12, 7], ['croupier', 18, 6], ['security', 4, 14], ['security', 15, 3],
        ['security', 22, 11], ['bodyguard', 9, 13], ['gunguard', 21, 6], ['pitboss', 12, 3], ['steward', 16, 12], ['security', 3, 7],
      ]) };
  }
  // 3층 스카이 라운지 · 선교: 뒤 벽 가득 선교 조타대(타륜 · 레이더 · 해도 화면 · 스로틀) · 뒤 오른쪽 벽에 박힌 선주의 금고
  //   왼쪽 흰 소파 · 융단 · 오른쪽 선주의 책상 · 배 모형 · 샴페인 · 야자 · 뒤 왼쪽 살롱으로 내려가는 계단(구멍)
  const W = 24, H = 15;
  F(2, 1, 3, 2, 1, 'ghstair', 1);
  F(8, 1, 8, 2, 30, 'yhelm');
  F(20, 1, 2, 1, 44, 'ysafe');
  F(3, 8, 3, 1, 14, 'ysofa'); F(7, 8, 5, 3, 1, 'rug');
  F(16, 6, 3, 2, 20, 'bossdesk');
  F(21, 9, 1, 1, 34, 'shipmodel');
  F(11, 12, 1, 1, 14, 'bistro'); F(12, 12, 1, 1, 18, 'ychamp');
  F(22, 12, 1, 1, 30, 'potpalm'); F(1, 12, 1, 1, 30, 'potpalm');
  return { W, H, floor: 'ywhite', wall: '#f2f2ee', trim: '#6a4a2a', furn, exit: { i: 3, j: 2 }, vault: { i: 20, j: 2 },
    fromBelow: { i: 4, j: 4 }, guests: [],
    mobs: M('y2', [
      ['gunguard', 6, 4], ['bodyguard', 9, 6], ['bodyguard', 14, 4], ['gunguard', 19, 4], ['security', 4, 11], ['security', 14, 11],
      ['mate', 12, 4], ['captain', 10, 3], ['security', 20, 11], ['owner', 17, 9],
    ]) };
}
/** 그 층의 적 (자리는 늘 같다 — 장부의 id와 맞는다) */
export function yachtMobs(floor: number): YachtMob[] { return plan(floor).mobs; }
/** 손님(구경꾼) 자리 */
export function yachtGuests(floor: number): [number, number][] { return plan(floor).guests; }
/** 들어설 자리: 게이트로 올랐으면 게이트 안쪽 · 아래층에서 올라왔으면 내려가는 계단 앞 · 위층에서 내려왔으면 오르는 계단 앞 */
export function yachtArrive(floor: number, how: 'below' | 'above'): { i: number; j: number } {
  const p = plan(floor);
  return how === 'above' && p.fromAbove ? p.fromAbove : p.fromBelow;
}
/** 경보 중 증원이 올라오는 자리 (그 층의 계단 · 게이트 곁) */
export function yachtReinfAt(floor: number): { i: number; j: number }[] {
  const p = plan(floor), out = [p.fromBelow];
  if (p.fromAbove) out.push(p.fromAbove);
  return out;
}
/** 인스턴스 아이디 → 사라브 호인가 */
export const isYacht = (id: string | undefined) => id === YACHT_ID;

const TI = { walk: TYPES.indexOf('walk'), block: TYPES.indexOf('block'), void: TYPES.indexOf('void') } as const;
/** 천장에 매단 것 · 바닥에 깐 것은 길을 막지 않는다 */
const NO_BLOCK = new Set(['ychand', 'rug']);
/** 한 층의 방 — 1층은 부두로 내려가는 승선 게이트, 위층의 '문'은 아래층으로 내려가는 계단이다 */
export function yachtFloorZone(floor: number, name: string, from: { b: number; out: { i: number; j: number } }, killed: Record<string, number>): Zone {
  const p = plan(floor), { W, H } = p;
  const tiles = new Uint8Array(W * H);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) tiles[j * W + i] = i === 0 || j === 0 ? TI.block : i === W - 1 || j === H - 1 ? TI.void : TI.walk;
  for (const f of p.furn) if (f.h > 2 && !NO_BLOCK.has(f.kind)) for (let j = Math.max(0, f.j); j < f.j + f.d; j++) for (let i = f.i; i < f.i + f.w; i++) tiles[j * W + i] = TI.block;
  holeTiles(p.furn, tiles, W, TI.walk, TI.block); // 335차
  tiles[p.exit.j * W + p.exit.i] = TI.walk;
  if (p.up) tiles[p.up.j * W + p.up.i] = TI.walk;
  if (p.vault) tiles[p.vault.j * W + p.vault.i] = TI.walk;
  const info: InteriorInfo = {
    kind: 'yacht', rest: false, name, floor: p.floor, wall: p.wall, trim: p.trim,
    exit: p.exit, furn: p.furn, from, seats: [],
    inst: { id: YACHT_ID, floor, up: p.up, vault: p.vault, mobs: p.mobs.filter((m) => !killed[m.id]).map((m) => ({ id: m.id, key: m.key, i: m.i, j: m.j })) },
  } as InteriorInfo;
  return finalize({ id: `in-yacht-${floor}`, W, H, tiles, buildings: [], props: [], lanes: [], door: p.exit, spawn: yachtArrive(floor, 'below'), interior: info });
}

// ───────── 글 ─────────
export interface TxYacht {
  bldg: string; plate: string; floors: [string, string, string];
  find: string[]; findToast: string; locked: string; enterAsk: string;
  floorIn: [string[], string[], string[]];
  title: Record<YachtFoeKey, string>;
  bark: Record<YachtFoeKey, string[]>;
  hurt: string[]; spot: string[];
  guestName: string; guestLook: string[]; guestTalk: string[]; guestCower: string[];
  ownerDown: string; vaultLocked: string; vaultAsk: string; vaultYes: string; vaultNo: string; vaultOpen: string; vaultDone: string;
  alarm: string; alarmGo: string; reinf: string[]; winToast: string; jump: string[]; jumpToast: string;
  resetNote: string; floorClear: string;
  /** 경보 표의 금고 돈 줄 · 경보 중 쓰러졌을 때 */
  lootLine: string; deadLoot: string;
}
const KO: TxYacht = {
  bldg: '사라브 호', plate: 'BERTH 9 · AL SARAB',
  floors: ['승선 라운지', '카지노 살롱', '스카이 라운지 · 선교'],
  find: [
    '(물 위로 낮은 베이스 소리와 웃음이 번진다. 9번 선석의 흰 배 — 갑판 아래 불빛이 꺼지지 않는다.)',
    '(마리나 끝에 흰 요트 한 척. 선미의 금빛 글자 — 사라브, 신기루.)',
    '…선석 게이트가 반쯤 열려 있다. 칩이 쌓였다 무너지는 소리가 물 위를 건너온다.',
  ],
  findToast: '9번 선석 — 요트 사라브 호에 오를 수 있다',
  locked: '선석 게이트가 잠겨 있다. 이 배를 아는 사람이 아직 없다.',
  enterAsk: '사라브 호에 오른다. 초대받은 손님이 아니니 갑판에서부터 막아설 것이다. 오를까?',
  floorIn: [
    ['(선미 갑판. 자쿠지의 푸른 물빛, 샴페인 잔 부딪는 소리.)', '(티크 갑판이 발밑에서 아주 조금 흔들린다.)', '안쪽 계단 위가 카지노 살롱이다.'],
    ['(두꺼운 융단, 샹들리에, 룰렛 공이 도는 소리.)', '(누군가 칩 한 무더기를 밀어 넣고, 아무도 숨을 쉬지 않는다.)', '판이 클수록 곁에 선 경호원이 많다.'],
    ['(통유리 너머 검은 바다. 계기판 불빛이 선교를 푸르게 물들인다.)', '(선주의 향수 냄새 — 오드 향, 그리고 화약.)', '선주의 금고는 선교 오른쪽 벽에 박혀 있다.'],
  ],
  title: { deckhand: '갑판원', steward: '승무원', security: '선내 경비', croupier: '딜러', pitboss: '플로어 매니저', bodyguard: '경호원', gunguard: '경호원', mate: '일등 항해사', captain: '선장', owner: '선주 사이러스', marine: '경비정 대원' },
  bark: {
    deckhand: ['밧줄 정리하다 말았는데, 귀찮게.', '이 배에서 떨어지면 아무도 안 건져 줘.', '갑판 닦은 거 밟지 마.', '선장님이 보시기 전에 끝내자.'],
    steward: ['손님 명단에 없으시네요.', '음료는 무료예요. 나가는 건 아니고요.', '(쟁반을 내려놓고 칼을 꺼낸다.)', '오늘 밤은 팁이 두둑할 줄 알았는데.'],
    security: ['게이트로 올라온 놈이 너야?', '여긴 사유지야. 바다 위의.', '무전 들어간다 — 갑판에 하나.', '조용히 내려가면 다치진 않아.'],
    croupier: ['판은 아직 안 끝났습니다.', '하우스는 언제나 이깁니다.', '레드… 아니, 피.', '칩을 내려놓으세요. 천천히.'],
    pitboss: ['이 살롱에서 소란은 내가 정리해.', '손님들 놀라게 하지 마. 조용히 끝내자.', '판 하나 날아가면 네 몸으로 갚는다.', '경호원, 테이블 막아.'],
    bodyguard: ['선생님 근처엔 못 와.', '한 걸음만 더.', '(재킷 단추를 푼다.)', '오늘 밤은 길겠군.'],
    gunguard: ['손 보이게 들어.', '갑판까지 못 내려가.', '(이어폰에 손을 댄다.) 확인했다.', '여기선 총소리도 음악에 묻혀.'],
    mate: ['선교는 승무원 외 출입 금지다.', '항로 바꿀 일 없게 해.', '바다 한가운데선 내가 법이야.', '닻 올릴 준비해!'],
    captain: ['내 배에서 무슨 짓이야.', '이 배는 이 마리나에서 가장 비싼 배다.', '선주님께 먼저 가려면 나부터 넘어.', '해경은 오지 않아. 우리가 돈을 내거든.'],
    owner: ['신기루를 쫓아왔나? 다들 그렇게 빠져 죽지.', '내 금고엔 너 같은 놈 백 명 값이 들어 있어.', '샴페인이 식는군.', '이 배는 바다가 아니라 돈 위에 떠 있지.'],
    marine: ['경비정 도착! 선미 봉쇄!', '금고 연 놈 어디 있어!', '아무도 배에서 못 내린다!', '갑판 위로, 빨리!'],
  },
  hurt: ['윽!', '크…', '이 자식…', '으악!', '컥!'],
  spot: ['손님이 아니야 — 막아!', '게이트로 누가 올라왔다!', '명단에 없는 얼굴이야!', '경비! 이쪽!'],
  guestName: '손님',
  guestLook: [
    '금 시계가 손목에서 미끄러진다. 칩을 쥔 손가락이 떨리지 않는다.',
    '흰 린넨 셔츠에 맨발. 이 배에서 신발을 신은 사람은 경호원뿐이다.',
    '선글라스를 밤에도 벗지 않는다. 앞에 쌓인 칩이 위태롭게 높다.',
    '드레스 자락에 샴페인 얼룩. 아무도 신경 쓰지 않는다.',
  ],
  guestTalk: [
    '블랙에 다 걸었어. 인생은 한 번이잖아.',
    '선주가 오늘은 기분이 좋대. 판돈 한도를 올렸어.',
    '지난주엔 누가 바다에 빠졌대. 아무도 모르는 척하더라.',
    '여기 딜러들, 손이 너무 빨라. 그래서 좋아.',
    '세금? 이 배는 바다 위야. 법도 물에 젖어.',
    '사이러스 씨 금고엔 서류가 더 많대. 돈보다 무서운 서류.',
    '자쿠지 물이 따뜻해. 밤바다는 차가운데.',
    '오늘은 운이 오는 날이야. 느낌이 와.',
  ],
  guestCower: ['(테이블 밑으로 숨는다.)', '나, 나는 그냥 손님이에요!', '칩, 칩은 다 가져가요…', '보험 들어 놨나 모르겠네…', '(샴페인 잔을 든 채 굳어 버린다.)'],
  ownerDown: '선주가 쓰러졌다 — 금고의 지문 패드가 꺼졌다',
  vaultLocked: '(금고 다이얼 위에 지문 패드가 붉게 빛난다. 선주가 서 있는 한 열리지 않는다.)',
  vaultAsk: '선주의 금고다. 열면 배 전체에 경보가 울린다 — {s}초 안에 1층 게이트로 내려가 배에서 내려야 한다. 열까?',
  vaultYes: '연다', vaultNo: '그만둔다',
  vaultOpen: '금고 안 — 현금 {p}. 경보가 울린다. {s}초!',
  vaultDone: '(금고 문이 열린 채다. 오늘은 이미 털린 금고다.)',
  alarm: '경보 · {s}초', alarmGo: '1층 게이트로',
  reinf: ['경비정에서 올라왔다! 선미로!', '배를 봉쇄해! 아무도 못 내린다!', '금고가 열렸다 — 그놈 잡아!', '계단 막아! 위로 하나 간다!'],
  winToast: '사라브 호에서 내렸다 — 현금 {p}',
  jump: ['(시간이 없다. 난간을 넘어 검은 바다로 뛰어든다.)', '(물이 차다. 지폐가 반쯤 흩어져 떠간다.)'],
  jumpToast: '바다로 뛰어들었다 — 젖은 지폐 {p}만 남았다',
  resetNote: '배에서 내린 지 30분이 지나면 선원들이 다시 자리를 잡는다.',
  floorClear: '이 층은 조용해졌다',
  lootLine: '품속의 돈 {p}',
  deadLoot: '쓰러졌다 — 품속의 돈은 경비정 대원들이 도로 쓸어 담았다',
};
const TH: TxYacht = {
  bldg: 'เรือซาราบ', plate: 'BERTH 9 · AL SARAB',
  floors: ['เลานจ์ขึ้นเรือ', 'ซาลอนคาสิโน', 'สกายเลานจ์ · สะพานเดินเรือ'],
  find: [
    '(เสียงเบสต่ำ ๆ กับเสียงหัวเราะลอยข้ามน้ำมา เรือสีขาวที่ท่า 9 — ไฟใต้ดาดฟ้าไม่เคยดับ)',
    '(เรือยอชต์สีขาวลำหนึ่งที่ปลายมารีน่า ตัวอักษรสีทองท้ายเรือ — ซาราบ ภาพลวงตา)',
    '…ประตูท่าเรือเปิดอยู่ครึ่งหนึ่ง เสียงชิปที่ซ้อนแล้วล้มลอยข้ามผิวน้ำมา',
  ],
  findToast: 'ท่า 9 — ขึ้นเรือยอชต์ซาราบได้',
  locked: 'ประตูท่าเรือล็อกอยู่ ยังไม่มีใครรู้จักเรือลำนี้',
  enterAsk: 'จะขึ้นเรือซาราบ ไม่ได้เป็นแขกที่ถูกเชิญ เขาจะขวางตั้งแต่บนดาดฟ้า ขึ้นไหม?',
  floorIn: [
    ['(ดาดฟ้าท้ายเรือ แสงน้ำสีฟ้าจากจากุซซี่ เสียงแก้วแชมเปญกระทบกัน)', '(ดาดฟ้าไม้สักโยกเบา ๆ ใต้ฝ่าเท้า)', 'บันไดด้านในขึ้นไปคือซาลอนคาสิโน'],
    ['(พรมหนา โคมระย้า เสียงลูกรูเล็ตต์หมุน)', '(มีคนดันชิปกองใหญ่เข้าไป แล้วไม่มีใครหายใจ)', 'ยิ่งวงใหญ่ บอดี้การ์ดข้าง ๆ ยิ่งเยอะ'],
    ['(ทะเลดำหลังกระจกบานใหญ่ แสงหน้าปัดย้อมสะพานเดินเรือเป็นสีฟ้า)', '(กลิ่นน้ำหอมของเจ้าของเรือ — กลิ่นอูด และดินปืน)', 'ตู้เซฟของเจ้าของเรือฝังอยู่ในผนังด้านขวาของสะพานเดินเรือ'],
  ],
  title: { deckhand: 'ลูกเรือดาดฟ้า', steward: 'สจ๊วต', security: 'รปภ.บนเรือ', croupier: 'ดีลเลอร์', pitboss: 'ผู้จัดการพื้นที่', bodyguard: 'บอดี้การ์ด', gunguard: 'บอดี้การ์ด', mate: 'ต้นเรือ', captain: 'กัปตัน', owner: 'ไซรัส เจ้าของเรือ', marine: 'เจ้าหน้าที่เรือตรวจการณ์' },
  bark: {
    deckhand: ['กำลังม้วนเชือกอยู่แท้ ๆ น่ารำคาญ', 'ตกจากเรือลำนี้ไม่มีใครช่วยหรอก', 'อย่าเหยียบดาดฟ้าที่เพิ่งขัด', 'จัดการให้เสร็จก่อนกัปตันเห็น'],
    steward: ['ไม่มีชื่อในรายชื่อแขกนะคะ', 'เครื่องดื่มฟรี แต่ทางออกไม่ฟรี', '(วางถาดแล้วชักมีดออกมา)', 'นึกว่าคืนนี้ทิปจะดี'],
    security: ['แกใช่ไหมที่ขึ้นมาทางประตู', 'ที่นี่เป็นที่ส่วนบุคคล บนทะเล', 'แจ้งวิทยุ — บนดาดฟ้าหนึ่งคน', 'ลงไปเงียบ ๆ จะไม่เจ็บ'],
    croupier: ['เกมยังไม่จบครับ', 'เจ้ามือชนะเสมอ', 'แดง… ไม่สิ เลือด', 'วางชิปลงครับ ช้า ๆ'],
    pitboss: ['ความวุ่นวายในซาลอนนี้ ผมจัดการเอง', 'อย่าทำให้แขกตกใจ จบเงียบ ๆ', 'ถ้าวงพังสักวง แกชดใช้ด้วยตัวเอง', 'บอดี้การ์ด กันโต๊ะไว้'],
    bodyguard: ['เข้าใกล้ท่านไม่ได้', 'อีกก้าวเดียว', '(ปลดกระดุมแจ็กเก็ต)', 'คืนนี้คงยาว'],
    gunguard: ['ยกมือให้เห็น', 'ไม่ได้ลงถึงดาดฟ้าหรอก', '(แตะหูฟัง) รับทราบ', 'ที่นี่เสียงปืนก็จมไปกับเพลง'],
    mate: ['สะพานเดินเรือ ห้ามคนนอกลูกเรือ', 'อย่าให้ต้องเปลี่ยนเส้นทาง', 'กลางทะเล ผมคือกฎหมาย', 'เตรียมถอนสมอ!'],
    captain: ['ทำอะไรบนเรือของผม', 'เรือลำนี้แพงที่สุดในมารีน่า', 'จะไปหาเจ้าของเรือ ต้องผ่านผมก่อน', 'ยามฝั่งไม่มาหรอก เราจ่ายเงิน'],
    owner: ['ตามภาพลวงตามาหรือ ทุกคนจมน้ำตายแบบนั้น', 'ในเซฟของผมมีค่าตัวคนอย่างแกร้อยคน', 'แชมเปญเย็นชืดแล้ว', 'เรือลำนี้ไม่ได้ลอยบนทะเล แต่ลอยบนเงิน'],
    marine: ['เรือตรวจการณ์มาถึงแล้ว! ปิดท้ายเรือ!', 'ใครเปิดเซฟ!', 'ห้ามใครลงจากเรือ!', 'ขึ้นดาดฟ้า เร็ว!'],
  },
  hurt: ['อึก!', 'อ๊ะ…', 'ไอ้…', 'โอ๊ย!', 'แค่ก!'],
  spot: ['ไม่ใช่แขก — ขวางไว้!', 'มีคนขึ้นมาทางประตู!', 'หน้าไม่มีในรายชื่อ!', 'รปภ.! ทางนี้!'],
  guestName: 'แขก',
  guestLook: [
    'นาฬิกาทองลื่นไปมาบนข้อมือ นิ้วที่ถือชิปไม่สั่นเลย',
    'เสื้อลินินสีขาว เท้าเปล่า บนเรือนี้มีแค่บอดี้การ์ดที่ใส่รองเท้า',
    'ไม่ถอดแว่นกันแดดแม้กลางคืน ชิปตรงหน้าซ้อนสูงจนน่าหวาดเสียว',
    'ชายกระโปรงมีคราบแชมเปญ ไม่มีใครสนใจ',
  ],
  guestTalk: [
    'ลงดำหมดหน้าตัก ชีวิตมีครั้งเดียว',
    'ได้ยินว่าวันนี้เจ้าของเรืออารมณ์ดี ขยายวงเงินเดิมพันแล้ว',
    'อาทิตย์ก่อนมีคนตกทะเล ทุกคนทำเป็นไม่รู้',
    'ดีลเลอร์ที่นี่มือไวมาก เพราะงั้นถึงชอบ',
    'ภาษีเหรอ เรืออยู่บนทะเล กฎหมายก็เปียกน้ำ',
    'ว่ากันว่าในเซฟของคุณไซรัสมีเอกสารมากกว่าเงิน เอกสารที่น่ากลัวกว่าเงิน',
    'น้ำในจากุซซี่อุ่นดี ทะเลกลางคืนหนาวจะตาย',
    'วันนี้ดวงมา รู้สึกได้',
  ],
  guestCower: ['(มุดลงใต้โต๊ะ)', 'ฉะ ฉันเป็นแค่แขกนะ!', 'ชิป เอาชิปไปหมดเลย…', 'ไม่รู้ว่าทำประกันไว้หรือเปล่า…', '(แข็งทื่อทั้งที่ถือแก้วแชมเปญ)'],
  ownerDown: 'เจ้าของเรือล้มลงแล้ว — แผงสแกนลายนิ้วมือของเซฟดับแล้ว',
  vaultLocked: '(แผงสแกนลายนิ้วมือบนหน้าปัดเซฟเรืองแสงสีแดง ตราบใดที่เจ้าของเรือยังยืนอยู่ มันจะไม่เปิด)',
  vaultAsk: 'เซฟของเจ้าของเรือ ถ้าเปิด สัญญาณเตือนจะดังทั้งลำ — ต้องลงไปที่ประตูชั้น 1 แล้วลงจากเรือภายใน {s} วินาที เปิดไหม?',
  vaultYes: 'เปิด', vaultNo: 'ไม่เอาแล้ว',
  vaultOpen: 'ในเซฟ — เงินสด {p} สัญญาณเตือนดังแล้ว {s} วินาที!',
  vaultDone: '(ประตูเซฟเปิดค้างอยู่ วันนี้ถูกปล้นไปแล้ว)',
  alarm: 'สัญญาณเตือน · {s} วินาที', alarmGo: 'ไปที่ประตูชั้น 1',
  reinf: ['ขึ้นมาจากเรือตรวจการณ์แล้ว! ไปท้ายเรือ!', 'ปิดเรือ! ห้ามใครลง!', 'เซฟถูกเปิด — จับมันไว้!', 'กันบันได! มีคนขึ้นไปข้างบน!'],
  winToast: 'ลงจากเรือซาราบแล้ว — เงินสด {p}',
  jump: ['(ไม่มีเวลาแล้ว ข้ามราวกระโดดลงทะเลดำ)', '(น้ำเย็นจัด ธนบัตรครึ่งหนึ่งกระจายลอยไป)'],
  jumpToast: 'กระโดดลงทะเลแล้ว — เหลือธนบัตรเปียกแค่ {p}',
  resetNote: 'ลงจากเรือแล้วครบ 30 นาที ลูกเรือจะกลับเข้าประจำที่',
  floorClear: 'ชั้นนี้เงียบลงแล้ว',
  lootLine: 'เงินในอกเสื้อ {p}',
  deadLoot: 'ล้มลงแล้ว — เงินในอกเสื้อถูกหน่วยเรือตรวจการณ์กวาดคืนไปหมด',
};
const EN: TxYacht = {
  bldg: 'The Al Sarab', plate: 'BERTH 9 · AL SARAB',
  floors: ['Boarding lounge', 'Casino salon', 'Sky lounge · Bridge'],
  find: [
    '(A low bassline and laughter spread across the water. The white boat at Berth 9 — the lights below deck never go out.)',
    '(A white yacht at the end of the marina. Gold letters on the stern — Al Sarab, the mirage.)',
    '…The berth gate stands half open. The clatter of chips stacking and falling carries over the water.',
  ],
  findToast: 'Berth 9 — you can board the yacht Al Sarab',
  locked: 'The berth gate is locked. Nobody knows about this boat yet.',
  enterAsk: 'Board the Al Sarab? You weren’t invited — they’ll stop you from the deck up. Go aboard?',
  floorIn: [
    ['(The aft deck. Blue light from the jacuzzi, champagne glasses clinking.)', '(The teak deck sways ever so slightly underfoot.)', 'The casino salon is up the inner stairs.'],
    ['(Thick carpet, chandeliers, the whirr of a roulette ball.)', '(Someone pushes in a stack of chips, and nobody breathes.)', 'The bigger the table, the more bodyguards stand beside it.'],
    ['(Black sea beyond the glass. The instrument glow turns the bridge blue.)', '(The owner’s scent — oud, and gunpowder.)', 'The owner’s safe is set into the right wall of the bridge.'],
  ],
  title: { deckhand: 'Deckhand', steward: 'Steward', security: 'Ship security', croupier: 'Croupier', pitboss: 'Floor manager', bodyguard: 'Bodyguard', gunguard: 'Bodyguard', mate: 'First mate', captain: 'Captain', owner: 'Cyrus, the owner', marine: 'Patrol-boat crew' },
  bark: {
    deckhand: ['I was halfway through coiling the lines.', 'Fall off this boat and nobody fishes you out.', 'Don’t step on the deck I just scrubbed.', 'Let’s finish before the captain sees.'],
    steward: ['You’re not on the guest list.', 'Drinks are free. Leaving isn’t.', '(Sets down the tray and draws a knife.)', 'I thought the tips would be good tonight.'],
    security: ['You came up the gate?', 'Private property. On the water.', 'Radioing in — one on deck.', 'Walk down quietly and you won’t get hurt.'],
    croupier: ['The game isn’t over.', 'The house always wins.', 'Red… no. Blood.', 'Put the chips down. Slowly.'],
    pitboss: ['Trouble in this salon is mine to clean up.', 'Don’t scare the guests. Let’s end it quietly.', 'Wreck one table and you pay with your body.', 'Guards, cover the tables.'],
    bodyguard: ['You don’t get near the boss.', 'One more step.', '(Unbuttons the jacket.)', 'Long night.'],
    gunguard: ['Hands where I can see them.', 'You won’t make it to the deck.', '(Touches the earpiece.) Confirmed.', 'Out here, gunshots drown in the music.'],
    mate: ['The bridge is crew only.', 'Don’t make me change course.', 'Out at sea, I’m the law.', 'Ready the anchor!'],
    captain: ['What are you doing on my ship?', 'This is the priciest boat in the marina.', 'You want the owner, you go through me.', 'The coast guard won’t come. We pay them.'],
    owner: ['Chasing a mirage? They all drown that way.', 'My safe holds the price of a hundred of you.', 'The champagne’s getting warm.', 'This boat doesn’t float on water. It floats on money.'],
    marine: ['Patrol boat alongside! Seal the stern!', 'Who opened the safe?!', 'Nobody leaves this boat!', 'Up on deck, move!'],
  },
  hurt: ['Ugh!', 'Kh…', 'You…', 'Argh!', 'Gack!'],
  spot: ['Not a guest — stop them!', 'Someone came up the gate!', 'That face isn’t on the list!', 'Security! Over here!'],
  guestName: 'Guest',
  guestLook: [
    'A gold watch slides on the wrist. The fingers holding the chips don’t tremble at all.',
    'White linen shirt, bare feet. On this boat only the bodyguards wear shoes.',
    'Sunglasses even at night. The chip stack in front of them is perilously tall.',
    'A champagne stain on the hem of the dress. Nobody cares.',
  ],
  guestTalk: [
    'All in on black. You only live once.',
    'They say the owner’s in a good mood tonight. He raised the table limits.',
    'Someone went overboard last week. Everyone pretended not to notice.',
    'The croupiers here have fast hands. That’s why I like it.',
    'Taxes? This boat’s on the water. The law gets wet too.',
    'They say Mr. Cyrus keeps more papers than cash in that safe. Papers scarier than money.',
    'The jacuzzi’s warm. The sea at night is freezing.',
    'Tonight’s my lucky night. I can feel it.',
  ],
  guestCower: ['(Ducks under the table.)', 'I-I’m just a guest!', 'Take the chips, take them all…', 'I hope my insurance covers this…', '(Freezes, champagne glass still raised.)'],
  ownerDown: 'The owner is down — the safe’s fingerprint pad has gone dark',
  vaultLocked: '(A fingerprint pad glows red above the safe’s dial. It won’t open while the owner is standing.)',
  vaultAsk: 'The owner’s safe. Open it and the whole ship goes into alarm — you’ll have {s} seconds to get down to the 1F gate and off the boat. Open it?',
  vaultYes: 'Open it', vaultNo: 'Leave it',
  vaultOpen: 'Inside the safe — {p} in cash. The alarm is blaring. {s} seconds!',
  vaultDone: '(The safe door hangs open. It’s already been robbed today.)',
  alarm: 'ALARM · {s}s', alarmGo: 'To the 1F gate',
  reinf: ['Up from the patrol boat! To the stern!', 'Seal the ship! Nobody gets off!', 'The safe’s open — get them!', 'Block the stairs! One’s heading up!'],
  winToast: 'Off the Al Sarab — {p} in cash',
  jump: ['(No time. Over the rail and into the black sea.)', '(The water is cold. Half the bills scatter and float away.)'],
  jumpToast: 'You jumped overboard — only {p} in wet bills left',
  resetNote: 'Thirty minutes after you leave the boat, the crew will take their places again.',
  floorClear: 'This deck has gone quiet',
  lootLine: 'Cash in your coat: {p}',
  deadLoot: 'You went down — the patrol crew scooped the cash right back',
};
export const XY: Record<Lang, TxYacht> = { ko: KO, th: TH, en: EN };

// ───────── 가구 · 벽 그림 ─────────
export const EXTRA292: Record<string, number> = { yjacuzzi: 8, ybaccarat: 8, ychand: 4, yhelm: 26, ysafe: 6, ychamp: 16, ysofa: 8 };
export function drawFurn292(kind: string, c: FCtx): boolean {
  const { g, P, poly, box, B3, i, j, i1, j1, h, v, night } = c;
  let sd = 71 + v * 97 + i * 19 + j * 37;
  const rr = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  const flat = (x0: number, y0: number, x2: number, y2: number, z: number, col: string, a = 1) => poly([P(x0, y0, z), P(x2, y0, z), P(x2, y2, z), P(x0, y2, z)], col, a);
  const glow = (x: number, y: number, r: number, col: string, a: number) => { g.save(); g.translate(x, y); g.scale(1, 0.5); const gr = g.createRadialGradient(0, 0, 0, 0, 0, r); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = a; g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill(); g.restore(); };
  const line = (a: [number, number], b: [number, number], col: string, w = 1) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); };
  switch (kind) {
    case 'yjacuzzi': {
      // 자쿠지: 흰 유리섬유 테두리 · 티크 계단 둘레 · 물속 푸른 조명 (밤엔 번진다) · 거품 · 가장자리 샴페인 잔 둘 · 접어 둔 흰 수건
      box(i, j, i1, j1, 0, h, '#f4f6f6', '#dfe4e6', '#cdd4d8');
      flat(i + 0.25, j + 0.25, i1 - 0.25, j1 - 0.25, h - 0.5, '#1a7ab8');
      flat(i + 0.45, j + 0.45, i1 - 0.45, j1 - 0.45, h - 0.4, '#3ab0e8', 0.85);
      for (let q = 0; q < 26; q++) { const [bx, by] = P(i + 0.4 + rr() * (i1 - i - 0.8), j + 0.4 + rr() * (j1 - j - 0.8), h - 0.3); g.fillStyle = q % 3 ? 'rgba(255,255,255,0.75)' : 'rgba(200,240,255,0.9)'; g.fillRect(Math.round(bx), Math.round(by), q % 4 ? 1 : 2, 1); }
      { const [cx, cy] = P((i + i1) / 2, (j + j1) / 2, h); glow(cx, cy, night ? 70 : 44, 'rgba(80,190,255,0.9)', night ? 0.5 : 0.25); }
      box(i - 0.25, j1, i1 + 0.25, j1 + 0.35, 0, 3, '#a8743e', '#8a5e30', '#76502a');
      for (const x of [i + 0.35, i1 - 0.5]) { const [gx, gy] = P(x, j + 0.12, h); g.fillStyle = 'rgba(240,250,255,0.85)'; g.fillRect(Math.round(gx), Math.round(gy) - 6, 2, 5); g.fillStyle = '#f2d68a'; g.fillRect(Math.round(gx), Math.round(gy) - 5, 2, 2); }
      box(i1 - 0.9, j1 - 0.22, i1 - 0.35, j1 - 0.05, h, h + 2, '#ffffff', '#e8ecee', '#dde2e4');
      return true;
    }
    case 'ybaccarat': {
      // 바카라 테이블: 콩팥 모양 초록 융 (금빛 테 · 칸 숫자) · 딜러 쪽 칩 받침(붉고 검은 칩 줄) · 카드 슈 · 앞쪽 손님 자리 표시
      box(i + 0.1, j + 0.15, i1 - 0.1, j1 - 0.1, 0, h - 3, '#2a1a14', '#22140f', '#1a0f0b');
      const cx = (i + i1) / 2, cy = (j + j1) / 2 + 0.1;
      const ring = (rx: number, ry: number, z: number, col: string) => { g.fillStyle = col; g.beginPath(); for (let a = 0; a <= 24; a++) { const t = Math.PI + (a / 24) * Math.PI; const [x, y] = P(cx + Math.cos(t) * rx, cy - 0.2 - Math.sin(t) * ry, z); if (a === 0) g.moveTo(x, y); else g.lineTo(x, y); } for (let a = 24; a >= 0; a--) { const t = Math.PI + (a / 24) * Math.PI; const [x, y] = P(cx + Math.cos(t) * rx, cy - 0.2 + 0.25 * Math.sin(-t) * ry * 0.2, z); g.lineTo(x, y); } g.closePath(); g.fill(); };
      ring((i1 - i) / 2, (j1 - j) / 2 + 0.1, h - 1, '#c9a23e');
      ring((i1 - i) / 2 - 0.12, (j1 - j) / 2 - 0.02, h - 0.6, '#1e6a3e');
      for (let s = 0; s < 5; s++) { const t = Math.PI * (1.15 + s * 0.17); const [x, y] = P(cx + Math.cos(t) * ((i1 - i) / 2 - 0.45), cy - 0.2 - Math.sin(t) * ((j1 - j) / 2 - 0.4), h - 0.5); g.strokeStyle = 'rgba(240,220,150,0.8)'; g.lineWidth = 1; g.beginPath(); g.ellipse(x, y, 4, 2, 0, 0, Math.PI * 2); g.stroke(); }
      box(cx - 0.6, j + 0.2, cx + 0.6, j + 0.45, h - 0.6, h + 1, '#3a2a22', '#2a1e18', '#22180f');
      for (let q = 0; q < 6; q++) { const [kx, ky] = P(cx - 0.5 + q * 0.2, j + 0.32, h + 1); g.fillStyle = ['#c8302e', '#141414', '#2a5ab8', '#e8e0c8', '#c8302e', '#2a8a4a'][q]; g.fillRect(Math.round(kx), Math.round(ky) - 3, 2, 3); }
      box(i + 0.35, j + 0.25, i + 0.75, j + 0.5, h - 0.6, h + 3, '#1a1a1a', '#141414', '#0e0e0e');
      for (let q = 0; q < 3; q++) { const [px, py] = P(cx - 0.4 + q * 0.4, cy + 0.1, h - 0.4); g.fillStyle = '#f6f4ee'; g.fillRect(Math.round(px) - 2, Math.round(py) - 1, 4, 3); g.fillStyle = q === 1 ? '#c8302e' : '#141414'; g.fillRect(Math.round(px) - 1, Math.round(py), 1, 1); }
      return true;
    }
    case 'ychand': {
      // 샹들리에: 천장 사슬 · 금빛 둥근 틀 세 겹 · 늘어진 크리스털 방울 · 촛불 전구 · 바닥까지 번지는 빛 (길은 막지 않는다)
      const cx = (i + i1) / 2, cy = (j + j1) / 2;
      { const [tx, ty] = P(cx, cy, h + 30); const [bx, by] = P(cx, cy, h); line([tx, ty], [bx, by], '#8a6a2a', 1); }
      for (const [r, z] of [[0.9, h], [0.62, h + 6], [0.34, h + 12]] as const) {
        g.strokeStyle = '#d9b44a'; g.lineWidth = 2; g.beginPath();
        for (let a = 0; a <= 32; a++) { const t = (a / 32) * Math.PI * 2; const [x, y] = P(cx + Math.cos(t) * r, cy + Math.sin(t) * r, z); if (a === 0) g.moveTo(x, y); else g.lineTo(x, y); }
        g.stroke();
        for (let a = 0; a < 10; a++) { const t = (a / 10) * Math.PI * 2 + r; const [x, y] = P(cx + Math.cos(t) * r, cy + Math.sin(t) * r, z); g.fillStyle = 'rgba(230,245,255,0.9)'; g.fillRect(Math.round(x), Math.round(y) + 1, 1, 4); g.fillStyle = '#fff6d0'; g.fillRect(Math.round(x), Math.round(y) - 2, 1, 2); }
      }
      { const [x, y] = P(cx, cy, h + 4); glow(x, y, 60, 'rgba(255,230,170,0.95)', night ? 0.55 : 0.3); }
      { const [x, y] = P(cx, cy, 0); glow(x, y, 80, 'rgba(255,220,150,0.8)', night ? 0.22 : 0.1); }
      return true;
    }
    case 'yhelm': {
      // 선교 조타대: 뒤 벽 가득 짙은 판 · 레이더(초록 원 · 돌아가는 줄) · 해도 화면(푸른 바다 · 노란 항로) · 계기 화면 줄 · 스로틀 두 개 · 가운데 나무 타륜 · 선장 의자
      box(i, j, i1, j1, 0, h, '#2a3038', '#22282e', '#1a1e24');
      flat(i + 0.05, j + 0.05, i1 - 0.05, j1 - 0.05, h + 0.2, '#14181c');
      const scr = (x0: number, x2: number, col: string, z0 = h + 2, z1 = h + 16) => { poly([P(x0, j + 0.35, z0), P(x2, j + 0.35, z0), P(x2, j + 0.2, z1), P(x0, j + 0.2, z1)], '#0c0e12'); poly([P(x0 + 0.06, j + 0.34, z0 + 1.5), P(x2 - 0.06, j + 0.34, z0 + 1.5), P(x2 - 0.06, j + 0.21, z1 - 1.5), P(x0 + 0.06, j + 0.21, z1 - 1.5)], col); };
      scr(i + 0.3, i + 2.2, '#0e3a22'); scr(i + 2.5, i + 4.6, '#0e2a4a'); scr(i1 - 2.4, i1 - 0.3, '#0e2a4a');
      { const [rx, ry] = P(i + 1.25, j + 0.28, h + 9); g.strokeStyle = '#4aff8a'; g.lineWidth = 1; for (const r of [2, 4, 6]) { g.beginPath(); g.ellipse(rx, ry, r, r * 0.9, 0, 0, Math.PI * 2); g.stroke(); } g.beginPath(); g.moveTo(rx, ry); g.lineTo(rx + 5, ry - 3); g.stroke(); g.fillStyle = '#c8ff4a'; g.fillRect(Math.round(rx) + 2, Math.round(ry) + 2, 1, 1); g.fillRect(Math.round(rx) - 4, Math.round(ry) - 1, 1, 1); glow(rx, ry, 18, 'rgba(80,255,140,0.9)', night ? 0.45 : 0.2); }
      { const [mx, my] = P(i + 3.55, j + 0.28, h + 9); g.strokeStyle = '#f2d24a'; g.lineWidth = 1; g.beginPath(); g.moveTo(mx - 6, my + 3); g.lineTo(mx - 1, my - 1); g.lineTo(mx + 5, my - 3); g.stroke(); g.fillStyle = '#d8e8f0'; g.fillRect(Math.round(mx) - 7, Math.round(my) - 4, 4, 2); glow(mx, my, 18, 'rgba(90,170,255,0.9)', night ? 0.4 : 0.18); }
      for (let q = 0; q < 5; q++) { const [kx, ky] = P(i1 - 2.2 + q * 0.4, j + 0.28, h + 6 + (q % 2) * 4); g.fillStyle = ['#4ad8ff', '#f2d24a', '#4aff8a', '#ff6a4a', '#4ad8ff'][q]; g.fillRect(Math.round(kx), Math.round(ky), 3, 1); }
      for (let q = 0; q < 14; q++) { const [kx, ky] = P(i + 0.4 + q * ((i1 - i - 0.8) / 14), j1 - 0.3, h + 0.4); g.fillStyle = q % 3 ? '#3a4a5a' : ['#ff4a3a', '#4aff8a', '#f2d24a'][q % 3 === 0 ? (q / 3) % 3 : 0]; g.fillRect(Math.round(kx), Math.round(ky), 2, 1); }
      for (const x of [i1 - 3, i1 - 2.7]) { B3(x, j1 - 0.6, x + 0.1, j1 - 0.5, h, h + 7, '#8a8e94'); const [tx, ty] = P(x + 0.05, j1 - 0.55, h + 7); g.fillStyle = '#c8302e'; g.fillRect(Math.round(tx) - 1, Math.round(ty) - 1, 3, 2); }
      { const wx = (i + i1) / 2, wy = j1 + 0.05; const [cx, cy] = P(wx, wy, h + 8); B3(wx - 0.05, wy - 0.15, wx + 0.05, wy - 0.05, h - 4, h + 8, '#3a2a1e'); g.strokeStyle = '#8a5a2e'; g.lineWidth = 2; g.beginPath(); g.ellipse(cx, cy, 8, 8, 0, 0, Math.PI * 2); g.stroke(); for (let a = 0; a < 8; a++) { const t = (a / 8) * Math.PI * 2; line([cx, cy], [cx + Math.cos(t) * 11, cy + Math.sin(t) * 11], '#a8743e', 1); g.fillStyle = '#c9a23e'; g.fillRect(Math.round(cx + Math.cos(t) * 11) - 1, Math.round(cy + Math.sin(t) * 11) - 1, 2, 2); } g.fillStyle = '#d9b44a'; g.fillRect(Math.round(cx) - 1, Math.round(cy) - 1, 3, 3); }
      { const sx = (i + i1) / 2 + 1.3, sy = j1 + 0.55; B3(sx - 0.04, sy - 0.04, sx + 0.04, sy + 0.04, 0, 12, '#2a2a2e'); box(sx - 0.3, sy - 0.3, sx + 0.3, sy + 0.3, 12, 15, '#f2efe6', '#dcd6c8', '#ccc4b4'); box(sx - 0.3, sy - 0.35, sx + 0.3, sy - 0.22, 15, 28, '#f2efe6', '#dcd6c8', '#ccc4b4'); }
      return true;
    }
    case 'ysofa': {
      // 흰 가죽 소파: 티크 받침 · 두툼한 흰 방석 둘 · 뒤 등받이 · 양 팔걸이 · 남색 쿠션 둘 · 한쪽에 걸친 모래빛 담요
      const long = i1 - i >= j1 - j;
      box(i + 0.06, j + 0.1, i1 - 0.06, j1 - 0.06, 0, 3, '#8a5a32', '#76502a', '#6a4626');
      box(i + 0.08, j + 0.1, i1 - 0.08, j1 - 0.08, 3, 9, '#f4f2ec', '#e2ded4', '#d4cfc4');
      if (long) { const mid = (i + i1) / 2; poly([P(mid - 0.01, j + 0.34, 9.1), P(mid + 0.01, j + 0.34, 9.1), P(mid + 0.01, j1 - 0.1, 9.1), P(mid - 0.01, j1 - 0.1, 9.1)], '#cfc9bc'); }
      if (long) box(i + 0.08, j + 0.08, i1 - 0.08, j + 0.34, 9, h + 6, '#f8f6f0', '#e6e2d8', '#d8d2c6');
      else box(i + 0.08, j + 0.08, i + 0.34, j1 - 0.08, 9, h + 6, '#f8f6f0', '#e6e2d8', '#d8d2c6');
      if (long) { box(i + 0.08, j + 0.3, i + 0.3, j1 - 0.08, 9, h - 1, '#f6f4ee', '#e4e0d6', '#d6d0c4'); box(i1 - 0.3, j + 0.3, i1 - 0.08, j1 - 0.08, 9, h - 1, '#f6f4ee', '#e4e0d6', '#d6d0c4'); }
      else { box(i + 0.3, j + 0.08, i1 - 0.08, j + 0.3, 9, h - 1, '#f6f4ee', '#e4e0d6', '#d6d0c4'); box(i + 0.3, j1 - 0.3, i1 - 0.08, j1 - 0.08, 9, h - 1, '#f6f4ee', '#e4e0d6', '#d6d0c4'); }
      const pil = long ? [[i + 0.55, j + 0.36], [i1 - 0.85, j + 0.36]] : [[i + 0.36, j + 0.55], [i + 0.36, j1 - 0.85]];
      for (const [px, py] of pil) box(px, py, px + 0.3, py + 0.14, 9, 16, '#22305a', '#1a264a', '#141e3c');
      if (long) { box(i1 - 0.62, j + 0.36, i1 - 0.34, j1 - 0.1, 9, 10.2, '#c8b48a', '#b4a078', '#a8946c'); poly([P(i1 - 0.62, j1 - 0.1, 9), P(i1 - 0.34, j1 - 0.1, 9), P(i1 - 0.34, j1 - 0.06, 2), P(i1 - 0.62, j1 - 0.06, 2)], '#b8a47a'); }
      return true;
    }
    case 'ychamp': {
      // 샴페인 받침: 가는 은빛 다리 · 얼음 가득한 은 통 · 금박 목의 초록 병 둘 · 곁의 플루트 잔 셋 (하나는 반쯤 찼다)
      const cx = (i + i1) / 2, cy = (j + j1) / 2;
      { const [fx, fy] = P(cx, cy, 0); g.fillStyle = 'rgba(0,0,0,0.2)'; g.beginPath(); g.ellipse(fx, fy, 9, 4, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#b8bcc2'; g.beginPath(); g.ellipse(fx, fy, 5, 2.4, 0, 0, Math.PI * 2); g.fill(); }
      B3(cx - 0.03, cy - 0.03, cx + 0.03, cy + 0.03, 0, h - 6, '#c8ccd2');
      for (let z = h - 6; z < h; z += 1) { const [bx, by] = P(cx, cy, z); const r = 6 + (z - h + 6) * 0.35; g.fillStyle = z % 2 ? '#d6dade' : '#e6eaee'; g.beginPath(); g.ellipse(bx, by, r, r * 0.5, 0, 0, Math.PI * 2); g.fill(); }
      { const [tx, ty] = P(cx, cy, h); g.fillStyle = '#9aa2aa'; g.beginPath(); g.ellipse(tx, ty, 8, 4, 0, 0, Math.PI * 2); g.fill(); for (let q = 0; q < 9; q++) { g.fillStyle = q % 2 ? '#f2fbff' : '#cfe8f4'; g.fillRect(Math.round(tx - 6 + rr() * 11), Math.round(ty - 2 + rr() * 3), 2, 1); } }
      for (const [ox, lean] of [[-0.12, -1], [0.14, 1]] as const) { const [bx, by] = P(cx + ox, cy, h); g.fillStyle = '#16402a'; g.fillRect(Math.round(bx) - 1 + lean, Math.round(by) - 9, 3, 9); g.fillStyle = '#d9b44a'; g.fillRect(Math.round(bx) - 1 + lean * 2, Math.round(by) - 13, 2, 5); g.fillStyle = '#f4e8c0'; g.fillRect(Math.round(bx) - 1 + lean, Math.round(by) - 6, 3, 2); }
      for (let q = 0; q < 3; q++) { const [gx, gy] = P(i1 - 0.1, j + 0.25 + q * 0.22, 0); g.fillStyle = 'rgba(235,245,255,0.8)'; g.fillRect(Math.round(gx), Math.round(gy) - 9, 2, 6); g.fillRect(Math.round(gx), Math.round(gy) - 3, 1, 3); if (q !== 1) { g.fillStyle = 'rgba(242,214,138,0.9)'; g.fillRect(Math.round(gx), Math.round(gy) - 7, 2, 3); } }
      if (night) { const [tx, ty] = P(cx, cy, h + 4); glow(tx, ty, 16, 'rgba(255,240,200,0.9)', 0.25); }
      return true;
    }
    case 'ysafe': {
      // 선주의 금고: 벽에 박힌 짙은 강철 문 · 금빛 다이얼 · 손잡이 바퀴 · 지문 패드(붉게 — 선주가 쓰러지면 꺼진다 · 그건 방 그림이 아니라 말로) · 둘레 호두나무 판
      box(i - 0.1, j, i1 + 0.1, j1, 0, h + 4, '#5a3a22', '#4a2e1a', '#3a2414');
      box(i + 0.1, j + 0.6, i1 - 0.1, j1 + 0.02, 4, h, '#3a3e44', '#2e3238', '#24282e');
      poly([P(i + 0.18, j1 + 0.03, 6), P(i1 - 0.18, j1 + 0.03, 6), P(i1 - 0.18, j1 + 0.03, h - 2), P(i + 0.18, j1 + 0.03, h - 2)], '#4a5058');
      { const [dx, dy] = P(i + 0.65, j1 + 0.04, h / 2 + 4); g.fillStyle = '#d9b44a'; g.beginPath(); g.ellipse(dx, dy, 5, 5, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#8a6a22'; g.beginPath(); g.ellipse(dx, dy, 2.5, 2.5, 0, 0, Math.PI * 2); g.fill(); for (let a = 0; a < 12; a++) { const t = (a / 12) * Math.PI * 2; g.fillStyle = '#f6e08a'; g.fillRect(Math.round(dx + Math.cos(t) * 4), Math.round(dy + Math.sin(t) * 4), 1, 1); } }
      { const [hx, hy] = P(i1 - 0.55, j1 + 0.04, h / 2 + 2); g.strokeStyle = '#c0c4c8'; g.lineWidth = 2; g.beginPath(); g.ellipse(hx, hy, 6, 6, 0, 0, Math.PI * 2); g.stroke(); for (let a = 0; a < 3; a++) { const t = (a / 3) * Math.PI * 2 + 0.3; line([hx, hy], [hx + Math.cos(t) * 6, hy + Math.sin(t) * 6], '#c0c4c8', 2); } }
      { const [px, py] = P((i + i1) / 2, j1 + 0.04, h - 6); g.fillStyle = '#1a0a0a'; g.fillRect(Math.round(px) - 3, Math.round(py) - 2, 6, 4); g.fillStyle = '#ff3a2a'; g.fillRect(Math.round(px) - 2, Math.round(py) - 1, 4, 2); glow(px, py, 10, 'rgba(255,60,40,0.9)', night ? 0.6 : 0.3); }
      return true;
    }
  }
  return false;
}

/** 292차 사라브 호의 벽: 1층 흰 상부 구조 · 긴 통유리(밤 마리나의 탑 불빛) · 티크 띠 · 바닥선 푸른 LED · 구명환 / 2층 남색 벽 · 금 몰딩 · 거울 판 · 아라비아 문양 · 금빛 벽등 / 3층 선교의 통유리(검은 바다 · 별 · 먼 불빛) */
export function drawYachtWalls(c: { g: CanvasRenderingContext2D; P: (x: number, y: number, z: number) => [number, number]; poly: (pts: [number, number][], col: string, a?: number) => void; W: number; H: number; info: InteriorInfo; WALL: number; night: boolean }) {
  const { g, P, poly, W, H, info, WALL } = c;
  const I = info.inst as { id: string; floor: number } | undefined;
  if (!isYacht(I?.id)) return;
  const fl = I?.floor ?? 0;
  const onR = (x0: number, x2: number, z0: number, z1: number, col: string, a = 1) => poly([P(x0, 1, z0), P(x2, 1, z0), P(x2, 1, z1), P(x0, 1, z1)], col, a);
  const onL = (y0: number, y2: number, z0: number, z1: number, col: string, a = 1) => poly([P(1, y0, z0), P(1, y2, z0), P(1, y2, z1), P(1, y0, z1)], col, a);
  const glowAt = (x: number, y: number, r: number, col: string, a: number) => { g.save(); g.translate(x, y); g.scale(1, 0.6); const gr = g.createRadialGradient(0, 0, 0, 0, 0, r); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = a; g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill(); g.restore(); };
  let sd = 991 + fl * 77;
  const rr = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  /** 통유리 한 칸: 짙은 유리 · 밤 하늘 · (도시면) 탑들의 불 켜진 창 · (바다면) 별 · 먼 배 불빛 · 유리 반사 사선 */
  const pane = (side: 'R' | 'L', u0: number, u1: number, z0: number, z1: number, city: boolean) => {
    const Q = side === 'R' ? onR : onL;
    Q(u0, u1, z0, z1, '#0c1424'); Q(u0, u1, z0, (z0 + z1) / 2, '#101c30', 0.8);
    const at = (u: number, z: number) => side === 'R' ? P(u, 1.01, z) : P(1.01, u, z);
    if (city) {
      for (let k = 0; k < Math.round((u1 - u0) * 2.4); k++) {
        const u = u0 + 0.1 + rr() * (u1 - u0 - 0.3), top = z0 + 6 + rr() * (z1 - z0 - 10), wd = 0.18 + rr() * 0.22;
        Q(u, Math.min(u1 - 0.05, u + wd), z0 + 1, top, '#16203a');
        for (let q = 0; q < 10; q++) { const [wx, wy] = at(u + 0.04 + rr() * (wd - 0.06), z0 + 3 + rr() * (top - z0 - 4)); g.fillStyle = rr() < 0.7 ? '#ffd88a' : '#8ad8ff'; g.fillRect(Math.round(wx), Math.round(wy), 1, 1); }
        if (rr() < 0.3) { const [tx, ty] = at(u + wd / 2, top + 1); g.fillStyle = '#ff3a2a'; g.fillRect(Math.round(tx), Math.round(ty), 1, 1); }
      }
    } else {
      for (let q = 0; q < Math.round((u1 - u0) * 6); q++) { const [sx, sy] = at(u0 + rr() * (u1 - u0), (z0 + z1) / 2 + rr() * (z1 - z0) / 2); g.fillStyle = rr() < 0.8 ? 'rgba(255,255,255,0.8)' : '#ffe8a8'; g.fillRect(Math.round(sx), Math.round(sy), 1, 1); }
      Q(u0, u1, z0, z0 + 5, '#0a1a2a');
      for (let q = 0; q < 3; q++) { const [bx, by] = at(u0 + 0.3 + rr() * (u1 - u0 - 0.6), z0 + 6); g.fillStyle = '#ffd88a'; g.fillRect(Math.round(bx), Math.round(by), 2, 1); }
    }
    for (let u = u0 + 0.4; u < u1 - 0.2; u += 1.6) Q(u, u + 0.16, z0 + 2, z1 - 2, 'rgba(255,255,255,0.07)');
  };
  if (fl === 0) {
    // 1층: 흰 상부 구조 · 뒤 벽 긴 통유리(마리나의 탑들) · 티크 띠 둘 · 바닥선 푸른 LED · 왼쪽 벽 구명환 둘 · 'AL SARAB' 금빛 글자
    onR(1, W - 1, 0, WALL - 2, '#f2f4f2', 0.5); onL(1, H - 1, 0, WALL - 2, '#e6eae8', 0.5);
    pane('R', 8.4, 18.4, 36, 84, true); onR(8.2, 18.6, 84, 88, '#e8ecea'); onR(8.2, 18.6, 32, 36, '#e8ecea');
    pane('L', 4.2, 12.6, 40, 82, true); onL(4, 12.8, 82, 86, '#dfe4e2'); onL(4, 12.8, 36, 40, '#dfe4e2');
    onR(1, W - 1, 28, 30, '#8a5a32'); onL(1, H - 1, 28, 30, '#8a5a32'); onR(1, W - 1, 92, 94, '#8a5a32'); onL(1, H - 1, 92, 94, '#8a5a32');
    for (let x = 1.2; x < W - 1; x += 0.5) { const [lx, ly] = P(x, 1.05, 3); glowAt(lx, ly, 10, 'rgba(70,170,255,0.9)', 0.35); }
    for (let y = 1.2; y < H - 1; y += 0.5) { const [lx, ly] = P(1.05, y, 3); glowAt(lx, ly, 10, 'rgba(70,170,255,0.9)', 0.35); }
    for (const y of [2.6, 13.6]) { const [bx, by] = P(1.04, y, 60); g.strokeStyle = '#e8502e'; g.lineWidth = 4; g.beginPath(); g.ellipse(bx, by, 7, 8, 0, 0, Math.PI * 2); g.stroke(); g.strokeStyle = '#f6f6f2'; g.lineWidth = 4; g.setLineDash([3, 5]); g.beginPath(); g.ellipse(bx, by, 7, 8, 0, 0, Math.PI * 2); g.stroke(); g.setLineDash([]); }
    { const [tx, ty] = P(13.4, 1.02, 100); g.save(); g.translate(tx, ty); g.transform(1, 0.5, 0, 1, 0, 0); g.font = '800 11px serif'; g.textAlign = 'center'; g.shadowColor = '#ffd76a'; g.shadowBlur = 8; g.fillStyle = '#d9b44a'; g.fillText('AL SARAB', 0, 0); g.restore(); }
  } else if (fl === 1) {
    // 2층: 남색 비단 벽 · 금 몰딩 · 거울 판(샹들리에가 비친다) · 아라비아 별 문양 띠 · 금빛 벽등 · 뒤 벽 가운데 바다 쪽 둥근 창 셋
    onR(1, W - 1, 0, WALL - 2, '#141a2e', 0.55); onL(1, H - 1, 0, WALL - 2, '#10162a', 0.55);
    onR(1, W - 1, 30, 32, '#c9a23e'); onL(1, H - 1, 30, 32, '#c9a23e'); onR(1, W - 1, 96, 98, '#c9a23e'); onL(1, H - 1, 96, 98, '#c9a23e');
    for (const [a, b] of [[4.5, 8.5], [15, 19.5]] as const) { onR(a, b, 40, 88, '#2a3448'); onR(a + 0.1, b - 0.1, 42, 86, '#3a4a66', 0.7); onR(a + 0.5, a + 0.8, 44, 84, 'rgba(255,255,255,0.12)'); { const [mx, my] = P((a + b) / 2, 1.02, 70); glowAt(mx, my, 20, 'rgba(255,230,170,0.9)', 0.25); } }
    for (const y of [5, 9, 13]) { onL(y - 1.2, y + 1.2, 42, 86, '#2a3448'); onL(y - 1.1, y + 1.1, 44, 84, '#3a4a66', 0.7); }
    for (let x = 1.4; x < W - 1; x += 0.7) { const [sx, sy] = P(x, 1.02, 92); g.fillStyle = '#d9b44a'; g.fillRect(Math.round(sx) - 1, Math.round(sy), 3, 1); g.fillRect(Math.round(sx), Math.round(sy) - 1, 1, 3); }
    for (let y = 1.4; y < H - 1; y += 0.7) { const [sx, sy] = P(1.02, y, 92); g.fillStyle = '#d9b44a'; g.fillRect(Math.round(sx) - 1, Math.round(sy), 3, 1); g.fillRect(Math.round(sx), Math.round(sy) - 1, 1, 3); }
    for (const x of [10.6, 12, 13.4]) { const [ox, oy] = P(x, 1.02, 64); g.fillStyle = '#c9a23e'; g.beginPath(); g.ellipse(ox, oy, 7, 7, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#0c1424'; g.beginPath(); g.ellipse(ox, oy, 5.5, 5.5, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#ffd88a'; g.fillRect(Math.round(ox) - 2, Math.round(oy) + 1, 1, 1); g.fillRect(Math.round(ox) + 1, Math.round(oy) - 2, 1, 1); }
    for (const x of [3, 10, 20]) { const [lx, ly] = P(x, 1.04, 74); g.fillStyle = '#d9b44a'; g.fillRect(Math.round(lx) - 2, Math.round(ly) - 4, 4, 6); glowAt(lx, ly - 2, 22, 'rgba(255,220,150,0.95)', 0.45); }
    for (const y of [3, 11]) { const [lx, ly] = P(1.04, y, 74); g.fillStyle = '#d9b44a'; g.fillRect(Math.round(lx) - 2, Math.round(ly) - 4, 4, 6); glowAt(lx, ly - 2, 22, 'rgba(255,220,150,0.95)', 0.45); }
  } else {
    // 3층 선교: 흰 벽 · 뒤 벽과 왼쪽 벽 가득 비스듬한 통유리(검은 바다 · 별 · 먼 배 불빛) · 유리 사이 흰 기둥 · 천장 띠 푸른 간접등
    onR(1, W - 1, 0, WALL - 2, '#f4f4f0', 0.5); onL(1, H - 1, 0, WALL - 2, '#eaeae6', 0.5);
    pane('R', 2.2, W - 1.6, 40, 92, false); pane('L', 3.4, H - 1.4, 40, 92, false);
    for (let x = 2.2; x < W - 1.5; x += 3.4) onR(x - 0.08, x + 0.08, 36, 96, '#f6f6f2');
    for (let y = 3.4; y < H - 1.3; y += 3.4) onL(y - 0.08, y + 0.08, 36, 96, '#f6f6f2');
    onR(1, W - 1, 92, 96, '#e2e2de'); onL(1, H - 1, 92, 96, '#d8d8d4'); onR(1, W - 1, 34, 40, '#e2e2de'); onL(1, H - 1, 34, 40, '#d8d8d4');
    for (let x = 1.4; x < W - 1; x += 0.6) { const [lx, ly] = P(x, 1.04, 97); glowAt(lx, ly, 9, 'rgba(90,180,255,0.9)', 0.3); }
  }
}
