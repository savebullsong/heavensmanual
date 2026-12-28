/**
 * 294차 — 도시 인스턴스 3: 홍콩 '흑월채(黑月寨)' — 검은 달 성채 골목
 *   코즈웨이베이 뒷골목, 열두 채의 낡은 건물이 서로 기대어 한 덩어리가 된 곳. 지도에는 빈 건물로 찍혀 있다.
 *   가까이 지나가면 마작패 섞는 소리와 기름 냄새가 새어 나온다 (찾는 인스턴스 · 얼음 밑 링 · 사라브 호와 같이).
 *   1층 골목 바닥(어묵 공장 · 무면허 치과 · 정육 도마 · 마작) → 2층 중간층(마작방 · 봉제 공장 · 쪽방) → 3층 옥상(안테나 숲 · 물탱크 · 비둘기 집 · 채주의 양철집).
 *   골목은 칸막이 벽이 미로처럼 막아 좁다 — 앞뒤로 끼이기 쉽다.
 *   옥상의 규칙: 사라진 옛 공항으로 내려가는 비행기가 아직도 이 지붕 위만 스친다. 굉음이 지나가는 몇 초 동안은 놈들도 아무것도 못 듣는다
 *     (보이는 거리 1.3칸 · 곁의 놈을 부르지 못한다) — 몰래 지나가거나 등 뒤를 잡을 틈.
 *   채주 와이를 눕히면 양철집 앞 '보호비 상자'의 열쇠 — 주민들에게 돌려주거나(4분의 1만 남고 선업) · 전부 가진다(악업).
 *   상자는 하루 한 번 (서울 날짜 — 다른 인스턴스와 같이). 쓰러뜨린 자는 성채를 나온 뒤 30분이 지나면 다시 선다 (277차 엔진).
 *   주민은 칠 수 없는 구경꾼 — 싸움이 붙으면 웅크린다 (292차 손님과 같은 몸짓). 층이 오를수록 적이 세다 (291차 instFloorMul).
 */
import { holeFix, holeTiles } from './stair335.ts'; // 335차 내려가는 계단
import type { Lang } from './i18n.ts';
import { finalize, TYPES, type Zone, type Furn, type InteriorInfo } from './zone.ts';
import type { FCtx } from './furn120.ts';

export const WALLED_ID = 'hkWalled';
/** 성채가 숨은 구역 (코즈웨이베이 — 처음 서는 곳에서 먼 빈 건물 하나) */
export const WALLED_ZONE = 'hk-causeway';
/** 층 수 (골목 바닥 · 중간층 · 옥상) */
export const WALLED_FLOORS = 3;
/** 보호비 상자의 현금 (방콕 바트 값 — 홍콩 달러로 보인다) · 그 위 무작위 몫 */
export const WALLED_CASH = 30_000, WALLED_CASH_PLUS = 10_000;
/** 주민들에게 돌려주면 내 몫으로 남는 것 */
export const WALLED_GIVE_KEEP = 0.25;
/** 옥상의 비행기: 다음 비행기까지 (초, 사이 무작위) · 굉음이 귀를 막는 시간 (초) · 그동안 놈들이 보는 거리 */
export const WALLED_PLANE_GAP: [number, number] = [20, 32];
export const WALLED_PLANE_S = 5, WALLED_DEAF_NOTICE = 1.3;

export type WalledFoeKey = 'lookout' | 'runner' | 'cleaver' | 'bruiser' | 'gunman' | 'redpole' | 'twin' | 'chaiju';
export type WalledLook = 'tee' | 'aloha' | 'apron' | 'black' | 'suit' | 'chaiju';
export interface WalledFoeDef { hp: number; wp: string | null; look: WalledLook; speed: number; dmg: [number, number]; rate: number; size?: number }
export const WALLED_FOES: Record<WalledFoeKey, WalledFoeDef> = {
  lookout: { hp: 460, wp: 'knife', look: 'tee', speed: 1.12, dmg: [12, 18], rate: 0.66 },
  runner: { hp: 520, wp: 'pipe', look: 'aloha', speed: 1.06, dmg: [13, 20], rate: 0.8 },
  cleaver: { hp: 640, wp: 'machete', look: 'apron', speed: 1, dmg: [16, 25], rate: 0.86 },
  bruiser: { hp: 760, wp: 'metalbat', look: 'black', speed: 0.98, dmg: [18, 27], rate: 0.9, size: 1.05 },
  gunman: { hp: 700, wp: 'pistol', look: 'black', speed: 1, dmg: [18, 26], rate: 1.3 },
  redpole: { hp: 1250, wp: 'machete', look: 'suit', speed: 1.02, dmg: [22, 32], rate: 0.84, size: 1.06 },
  twin: { hp: 1050, wp: 'machete', look: 'suit', speed: 1.06, dmg: [20, 30], rate: 0.78, size: 1.04 },
  chaiju: { hp: 3200, wp: 'machete', look: 'chaiju', speed: 1, dmg: [30, 44], rate: 0.82, size: 1.12 },
};

export interface WalledMob { id: string; key: WalledFoeKey; i: number; j: number }
interface Plan {
  W: number; H: number; floor: string; wall: string; trim: string; furn: Furn[]; mobs: WalledMob[];
  up?: { i: number; j: number }; exit: { i: number; j: number };
  /** 주민(구경꾼)이 서는 자리 · 보호비 상자 앞 칸 */
  guests: [number, number][]; vault?: { i: number; j: number };
  fromBelow: { i: number; j: number }; fromAbove?: { i: number; j: number };
}
const plan = (floor: number): Plan => holeFix(plan0(floor));
function plan0(floor: number): Plan {
  const furn: Furn[] = [];
  const F = (i: number, j: number, w: number, d: number, h: number, k: string, v = 0) => furn.push({ i, j, w, d, h, kind: k, v });
  const M = (pre: string, list: [WalledFoeKey, number, number][]): WalledMob[] => list.map(([key, i, j], n) => ({ id: `${pre}${n}`, key, i, j }));
  if (floor === 0) {
    // 1층 골목 바닥: 함석 칸막이가 골목을 미로처럼 나눈다 — 왼쪽 뒤 어묵 공장(김 나는 통 셋) · 가운데 뒤 무면허 치과(의자 하나)
    //   왼쪽 앞 정육 도마 · 가운데 앞 마작 탁자 · 오른쪽 뒤 위층으로 오르는 계단 · 오른쪽 앞 작은 사당 · 머리 위 물 새는 파이프
    const W = 26, H = 17;
    F(6, 3, 1, 6, 70, 'hkwall', 0); F(6, 12, 1, 3, 70, 'hkwall', 1);
    F(11, 1, 1, 5, 70, 'hkwall', 2); F(11, 8, 1, 3, 70, 'hkwall', 3);
    F(16, 4, 1, 6, 70, 'hkwall', 4); F(16, 13, 1, 2, 70, 'hkwall', 5);
    F(18, 8, 5, 1, 70, 'hkwall', 6); F(1, 9, 3, 1, 70, 'hkwall', 7);
    F(2, 2, 1, 1, 22, 'hkvat', 0); F(4, 2, 1, 1, 22, 'hkvat', 1); F(2, 5, 1, 1, 22, 'hkvat', 2);
    F(8, 2, 1, 1, 20, 'salonchair'); F(9, 1, 1, 1, 30, 'hkdent');
    F(2, 12, 2, 1, 16, 'hkbutcher');
    F(10, 11, 2, 2, 14, 'hkmahjong', 0);
    F(21, 1, 4, 2, 96, 'ghstair', 0);
    F(24, 12, 1, 1, 26, 'hkshrine');
    F(13, 3, 1, 1, 12, 'crates'); F(19, 11, 1, 1, 12, 'crates'); F(8, 7, 1, 1, 10, 'bucket');
    F(3, 7, 3, 1, 108, 'hkpipes', 0); F(13, 6, 3, 1, 108, 'hkpipes', 1); F(19, 12, 4, 1, 108, 'hkpipes', 2);
    return { W, H, floor: 'hkslab', wall: '#5a5a52', trim: '#3a3a34', furn, up: { i: 22, j: 3 }, exit: { i: 13, j: 15 },
      fromBelow: { i: 13, j: 14 }, fromAbove: { i: 22, j: 5 },
      guests: [[3, 3], [9, 3], [9, 12], [12, 11]],
      // 철문 앞(들어서는 자리)에서 5.5칸 안에는 아무도 없다 — 들어서자마자 싸움이 붙지 않게
      mobs: M('k0', [
        ['lookout', 10, 8], ['lookout', 7, 12], ['runner', 4, 4], ['cleaver', 3, 13], ['runner', 9, 6], ['lookout', 14, 5],
        ['cleaver', 4, 10], ['bruiser', 20, 11], ['runner', 22, 13], ['gunman', 14, 8], ['cleaver', 8, 10],
      ]) };
  }
  if (floor === 1) {
    // 2층 중간층: 왼쪽 봉제 공장(재봉틀 줄) · 가운데 마작방(탁자 셋 · 담배 연기) · 오른쪽 쪽방(2층 침대 둘) · 머리 위 빨래 줄
    //   뒤 왼쪽 골목 바닥으로 내려가는 계단(구멍) · 뒤 오른쪽 옥상으로 오르는 계단
    const W = 24, H = 15;
    F(2, 1, 3, 2, 1, 'ghstair', 1);
    F(19, 1, 4, 2, 96, 'ghstair', 0);
    F(7, 4, 1, 5, 70, 'hkwall', 8); F(7, 11, 1, 3, 70, 'hkwall', 9);
    F(15, 1, 1, 4, 70, 'hkwall', 10); F(15, 7, 1, 4, 70, 'hkwall', 11); F(17, 9, 6, 1, 70, 'hkwall', 12);
    F(2, 6, 1, 1, 22, 'sewing', 0); F(4, 6, 1, 1, 22, 'sewing', 1); F(2, 9, 1, 1, 22, 'sewing', 2); F(4, 9, 1, 1, 22, 'sewing', 3); F(2, 12, 1, 1, 22, 'sewing', 4);
    F(9, 3, 2, 2, 14, 'hkmahjong', 1); F(12, 6, 2, 2, 14, 'hkmahjong', 2); F(9, 10, 2, 2, 14, 'hkmahjong', 3);
    F(20, 6, 2, 1, 40, 'bunk'); F(20, 11, 2, 1, 40, 'bunk');
    F(18, 12, 1, 1, 26, 'fan'); F(13, 12, 1, 1, 26, 'fan');
    F(2, 4, 4, 1, 110, 'hklaundry', 0); F(9, 8, 5, 1, 110, 'hklaundry', 1); F(17, 4, 5, 1, 110, 'hklaundry', 2);
    return { W, H, floor: 'hktile', wall: '#7a8a7a', trim: '#4a5a4a', furn, up: { i: 20, j: 3 }, exit: { i: 3, j: 2 },
      fromBelow: { i: 4, j: 4 }, fromAbove: { i: 20, j: 5 },
      guests: [[3, 7], [3, 10], [11, 4], [13, 5], [11, 11], [21, 8]],
      mobs: M('k1', [
        ['lookout', 6, 10], ['runner', 5, 12], ['cleaver', 10, 7], ['bruiser', 12, 4], ['gunman', 13, 9], ['runner', 10, 13],
        ['cleaver', 11, 12], ['lookout', 14, 10], ['bruiser', 19, 11], ['redpole', 16, 12], ['cleaver', 5, 13], ['runner', 13, 2],
      ]) };
  }
  // 3층 옥상: 타르 칠한 콘크리트 · 안테나 숲(가는 쇠막대가 빽빽) · 물탱크 셋 · 비둘기 집 · 뒤 벽 너머 네온 간판 철골
  //   가운데 오른쪽 채주의 양철집 · 그 앞 보호비 상자 · 가장자리 쇠파이프 난간 · 빨래 줄 · 뒤 왼쪽 중간층으로 내려가는 계단(구멍)
  const W = 26, H = 17;
  F(2, 1, 3, 2, 1, 'ghstair', 1);
  F(8, 1, 5, 1, 120, 'neonframe');
  F(19, 3, 4, 3, 46, 'hkshack');
  F(20, 6, 1, 1, 18, 'hkbox');
  F(2, 6, 2, 2, 40, 'hktank', 0); F(2, 11, 2, 2, 40, 'hktank', 1); F(23, 12, 2, 2, 40, 'hktank', 2);
  F(8, 12, 3, 2, 30, 'hkcoop');
  for (const [i, j, v] of [[6, 4, 0], [9, 5, 1], [7, 8, 2], [12, 4, 3], [13, 9, 4], [10, 9, 5], [15, 6, 6], [16, 11, 7], [5, 10, 8], [18, 13, 9]] as const) F(i, j, 1, 1, 90, 'hkantenna', v);
  F(12, 14, 6, 1, 110, 'hklaundry', 3);
  F(1, 15, 24, 1, 20, 'piperail', 1);
  return { W, H, floor: 'hkroof', wall: '#2a2e3a', trim: '#5a4a3e', furn, exit: { i: 3, j: 2 }, vault: { i: 20, j: 7 },
    fromBelow: { i: 4, j: 4 }, guests: [[10, 14], [5, 13]],
    mobs: M('k2', [
      ['lookout', 10, 7], ['runner', 11, 8], ['cleaver', 14, 5], ['bruiser', 6, 12], ['gunman', 17, 9], ['cleaver', 12, 11],
      ['redpole', 15, 13], ['twin', 18, 7], ['twin', 22, 8], ['chaiju', 20, 9],
    ]) };
}
/** 그 층의 적 — 297차: 위층에서 내려온 자리 코앞(6칸 안)에 서 있던 셋을 옮겼다 (자리는 늘 같다 — 장부의 id와 맞는다) */
export function walledMobs(floor: number): WalledMob[] { return plan(floor).mobs; }
/** 주민(구경꾼) 자리 */
export function walledGuests(floor: number): [number, number][] { return plan(floor).guests; }
export function walledArrive(floor: number, how: 'below' | 'above'): { i: number; j: number } {
  const p = plan(floor);
  return how === 'above' && p.fromAbove ? p.fromAbove : p.fromBelow;
}
export const isWalled = (id: string | undefined) => id === WALLED_ID;

const TI = { walk: TYPES.indexOf('walk'), block: TYPES.indexOf('block'), void: TYPES.indexOf('void') } as const;
/** 머리 위에 매단 것은 길을 막지 않는다 */
const NO_BLOCK = new Set(['hkpipes', 'hklaundry']);
/** 한 층의 방 — 1층의 '문'은 거리로 나가는 철문, 위층의 '문'은 아래층으로 내려가는 계단이다 */
export function walledFloorZone(floor: number, name: string, from: { b: number; out: { i: number; j: number } }, killed: Record<string, number>): Zone {
  const p = plan(floor), { W, H } = p;
  const tiles = new Uint8Array(W * H);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) tiles[j * W + i] = i === 0 || j === 0 ? TI.block : i === W - 1 || j === H - 1 ? TI.void : TI.walk;
  for (const f of p.furn) if (f.h > 2 && !NO_BLOCK.has(f.kind)) for (let j = Math.max(0, f.j); j < f.j + f.d; j++) for (let i = f.i; i < f.i + f.w; i++) tiles[j * W + i] = TI.block;
  holeTiles(p.furn, tiles, W, TI.walk, TI.block); // 335차
  tiles[p.exit.j * W + p.exit.i] = TI.walk;
  if (p.up) tiles[p.up.j * W + p.up.i] = TI.walk;
  if (p.vault) tiles[p.vault.j * W + p.vault.i] = TI.walk;
  const info: InteriorInfo = {
    kind: 'walled', rest: false, name, floor: p.floor, wall: p.wall, trim: p.trim,
    exit: p.exit, furn: p.furn, from, seats: [],
    inst: { id: WALLED_ID, floor, up: p.up, vault: p.vault, mobs: p.mobs.filter((m) => !killed[m.id]).map((m) => ({ id: m.id, key: m.key, i: m.i, j: m.j })) },
  } as InteriorInfo;
  return finalize({ id: `in-walled-${floor}`, W, H, tiles, buildings: [], props: [], lanes: [], door: p.exit, spawn: walledArrive(floor, 'below'), interior: info });
}
/** 시험 · 봇: 한 층의 모든 걸을 칸이 들어선 자리에서 닿는가 (칸막이 미로가 막힌 곳 없이) */
export function walledReachable(floor: number): boolean {
  const z = walledFloorZone(floor, '', { b: -1, out: { i: 0, j: 0 } }, {}), { W, H } = z, start = walledArrive(floor, 'below');
  const seen = new Uint8Array(W * H), q: [number, number][] = [[start.i, start.j]]; seen[start.j * W + start.i] = 1;
  while (q.length) { const [i, j] = q.pop()!; for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= W || b >= H || seen[b * W + a] || z.tiles[b * W + a] !== TI.walk) continue; seen[b * W + a] = 1; q.push([a, b]); } }
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (z.tiles[j * W + i] === TI.walk && !seen[j * W + i]) return false;
  return true;
}

// ───────── 글 ─────────
export interface TxWalled {
  bldg: string; plate: string; floors: [string, string, string];
  find: string[]; findToast: string; locked: string; enterAsk: string;
  floorIn: [string[], string[], string[]];
  title: Record<WalledFoeKey, string>; bark: Record<WalledFoeKey, string[]>; hurt: string[]; spot: string[];
  guestName: string; guestLook: string[]; guestTalk: string[]; guestCower: string[];
  chaijuDown: string;
  plane: string[]; planeHint: string;
  boxLocked: string; boxDone: string; boxAsk: string; boxCash: string; boxQ: string; boxGive: string; boxKeep: string;
  giveLines: string[]; keepLines: string[]; giveToast: string; keepToast: string;
  resetNote: string; floorClear: string;
}
const KO: TxWalled = {
  bldg: '흑월채', plate: '黑月寨',
  floors: ['골목 바닥 · 어묵 공장', '중간층 · 마작방과 봉제 공장', '옥상 · 안테나 숲'],
  find: [
    '(마작패 섞는 소리가 벽 안쪽에서 새어 나온다. 기름 냄새 · 생선 냄새 · 향 냄새가 한꺼번에.)',
    '(건물 열두 채가 서로 기대어 한 덩어리가 됐다. 녹슨 철문 위에 검은 달 하나 — 黑月寨.)',
    '…지도에는 빈 건물이라고 찍혀 있다. 빈 건물에서 이렇게 많은 사람 소리가 날 리 없다.',
  ],
  findToast: '흑월채 — 성채 골목의 철문이 열렸다',
  locked: '녹슨 철문이 굳게 닫혀 있다. 안쪽을 아는 사람이 없다.',
  enterAsk: '흑월채에 들어갈까? 골목이 좁아 앞뒤로 끼이기 쉽다. 이곳 사람들은 보호비를 내고 산다 — 그 돈을 걷는 놈들이 골목마다 있다.',
  floorIn: [
    ['(천장의 파이프에서 물방울이 떨어진다. 똑. 똑. 누구도 고치지 않는다.)', '김 나는 통 속에서 어묵이 떠오른다. 일하는 손들은 고개를 들지 않는다.', '치과 간판에는 면허 번호가 없다. 의자는 아직 따뜻하다.'],
    ['(마작패가 탁자를 긁는 소리 · 재봉틀 소리 · 누군가의 기침. 이 층은 쉬지 않는다.)', '빨래가 머리 위로 낮게 걸려 있다. 옷마다 같은 공장의 상표가 붙어 있다.', '쪽방 문마다 숫자 대신 이름이 적혀 있다. 대부분 지워졌다.'],
    ['(안테나가 숲처럼 빽빽하다. 바람이 불 때마다 쇠막대들이 서로를 긁는다.)', '저 너머 네온이 깜빡인다. 이 지붕은 도시보다 하늘에 더 가깝다.', '…멀리서 낮은 굉음. 이 성채 위로만 아직 비행기가 지나간다고 했다.'],
  ],
  title: { lookout: '망꾼', runner: '심부름꾼', cleaver: '칼잡이', bruiser: '해결사', gunman: '총잡이', redpole: '홍곤(紅棍)', twin: '쌍칼', chaiju: '채주 와이' },
  bark: {
    lookout: ['손님이다! 아니, 손님 아니다!', '(휘파람을 길게 분다)', '여긴 길이 없어. 돌아가.', '누가 문 열어 줬어?'],
    runner: ['이 달 보호비는 냈나?', '(쇠파이프로 함석을 두드린다)', '골목은 우리 거야.', '도망가 봤자 막다른 길이야.'],
    cleaver: ['고기 써는 칼이야. 사람도 썰려.', '도마 위에 올라갈래?', '(칼날을 앞치마에 닦는다)', '뼈째 바르는 게 내 특기지.'],
    bruiser: ['한 방이면 계단까지 굴러간다.', '채주님 쉬시는 중이다.', '(목을 꺾어 소리를 낸다)', '여기선 경찰도 안 들어와.'],
    gunman: ['좁아서 안 빗나가.', '엎드려. 그게 덜 아파.', '(탄창을 털어 넣는다)', '이 골목에선 소리도 안 나가.'],
    redpole: ['홍곤 앞에서 무릎을 안 꿇어?', '형제들, 길 막아!', '이 층에서 나를 넘은 놈은 없다.', '네 이름은 장부에 없다. 곧 생기겠지.'],
    twin: ['칼이 둘이면 길도 둘이지.', '채주님 곁엔 못 가.', '(두 칼을 엇갈려 긁는다)', '왼쪽을 보면 오른쪽이 들어간다.'],
    chaiju: ['이 지붕 아래 사는 사람은 다 내 사람이다.', '보호비는 보호해 주는 값이야. 너한테서도 받지.', '비행기 소리 좋지? 네 비명도 묻힐 거다.', '흑월채는 무너진 적이 없다. 오늘도 아니고.', '이 칼 두 자루로 열두 채를 묶었다. 너 하나쯤이야.', '경찰이 서른 해 동안 못 들어온 곳이다. 넌 어떻게 나갈 셈이냐.'],
  },
  hurt: ['크윽!', '아악!', '이놈이…!', '형제들!'],
  spot: ['저기다!', '누구야!', '들어왔다!', '골목 막아!', '위층에 알려!'],
  guestName: '주민',
  guestLook: ['오래 이 성채에서 산 얼굴이다. 눈이 바깥을 보지 않는다.', '손등에 기름이 튄 자국이 가득하다.', '보호비 영수증 같은 종이를 꼭 쥐고 있다.', '말을 걸기 전부터 고개를 숙이고 있다.'],
  guestTalk: ['…여기선 아무것도 못 봤어요.', '보호비만 내면 조용해요. 조용한 게 좋아요.', '위층 옥상엔 올라가지 마세요. 채주가 있어요.', '비행기가 지나갈 땐 아무도 아무 소리도 못 들어요. 그래서 다들 그때 울어요.', '이 골목에서 태어났어요. 나갈 일이 없었어요.', '마작이요? 그냥 시간이 가니까요.', '어묵 한 통에 하루가 가요. 손가락 끝이 다 데었어요.', '저 치과요? 아프면 가요. 더 아파져서 나오지만.', '옥상에 빨래 널러 갔다가 칼 든 사람이랑 눈이 마주쳤어요. 그 뒤론 안 가요.', '여기 사람들은 이름보다 방 번호로 불려요. 전 4층 7호예요.', '채주가 바뀌어도 보호비는 안 바뀌어요. 늘 같은 날, 같은 봉투.', '밤에 물이 끊기면 다들 옥상 물탱크로 가요. 줄 서는 것도 순서가 있어요.'],
  guestCower: ['(머리를 감싸고 웅크린다)', '제, 제발…', '우린 상관없어요!', '(재봉틀 밑으로 숨는다)', '아이고, 또…'],
  chaijuDown: '채주 와이가 쓰러졌다 — 허리춤에서 녹슨 열쇠 꾸러미가 떨어진다',
  plane: ['…머리 위로 비행기가 스치듯 지나간다. 세상의 소리가 한꺼번에 사라진다.', '(굉음. 안테나가 떨린다. 놈들의 입이 움직이는데 아무 소리도 안 들린다.)', '사라진 공항으로 내려가는 비행기. 이 지붕 위에서만 아직 길을 잃지 않았다.', '(배가 보일 만큼 낮다. 착륙 바퀴의 볼트까지 셀 수 있을 것 같다.)', '…빨래가 한꺼번에 뒤집힌다. 비둘기들이 일제히 날아오른다.', '(그림자가 지붕을 덮는다. 몇 초 동안, 이 성채에서 들리는 건 하늘뿐이다.)'],
  planeHint: '비행기가 지나가는 동안은 놈들도 아무것도 못 듣는다',
  boxLocked: '자물쇠가 셋. 열쇠는 채주의 허리춤에 있다.',
  boxDone: '(상자는 비어 있다. 오늘 걷힌 보호비는 이미 누군가의 손에 갔다.)',
  boxAsk: '보호비 상자를 연다',
  boxCash: '구겨진 지폐가 빽빽하다 — {p}. 이 성채 사람들이 매달 낸 돈이다.',
  boxQ: '봉투마다 이름과 방 번호가 적혀 있다. 이 돈을 어떻게 할까.',
  boxGive: '주민들에게 돌려준다 (4분의 1만 남긴다)', boxKeep: '전부 가진다',
  giveLines: ['(봉투를 이름대로 나눠 계단에 놓는다. 아래층에서 문 여는 소리가 하나둘 난다.)', '누군가 마작 탁자를 두드린다. 박수인지 신호인지 모르겠다. 이번 달은 조용할 것이다.'],
  keepLines: ['(지폐를 가방에 쓸어 담는다. 봉투의 이름들이 바닥에 흩어진다.)', '보호비를 걷는 사람이 바뀌었을 뿐이다. 성채는 아무것도 모르는 척한다.'],
  giveToast: '보호비를 주민들에게 돌려줬다 — {p} 남김', keepToast: '보호비를 전부 가졌다 — {p}',
  resetNote: '성채를 나왔다 — 30분이 지나면 놈들이 다시 골목을 지킨다',
  floorClear: '이 층은 조용해졌다',
};
const TH: TxWalled = {
  bldg: 'ป้อมจันทร์ดำ', plate: '黑月寨',
  floors: ['ชั้นล่างตรอก · โรงงานลูกชิ้นปลา', 'ชั้นกลาง · ห้องไพ่นกกระจอกกับโรงเย็บผ้า', 'ดาดฟ้า · ป่าเสาอากาศ'],
  find: [
    '(เสียงสับไพ่นกกระจอกลอดออกมาจากหลังกำแพง กลิ่นน้ำมัน กลิ่นปลา กลิ่นธูปมาพร้อมกัน)',
    '(ตึกเก่าสิบสองหลังพิงกันจนเป็นก้อนเดียว เหนือประตูเหล็กขึ้นสนิมมีจันทร์ดำดวงหนึ่ง — 黑月寨)',
    '…บนแผนที่ปักว่าเป็นตึกร้าง ตึกร้างไม่มีทางมีเสียงคนมากขนาดนี้',
  ],
  findToast: 'ป้อมจันทร์ดำ — ประตูเหล็กของตรอกในป้อมเปิดแล้ว',
  locked: 'ประตูเหล็กขึ้นสนิมปิดแน่น ไม่มีใครรู้ว่าข้างในเป็นอย่างไร',
  enterAsk: 'จะเข้าป้อมจันทร์ดำไหม ตรอกแคบ ถูกขนาบหน้าหลังได้ง่าย คนที่นี่อยู่ได้เพราะจ่ายค่าคุ้มครอง — และคนเก็บเงินนั้นยืนอยู่ทุกตรอก',
  floorIn: [
    ['(น้ำหยดจากท่อบนเพดาน ติ๋ง ติ๋ง ไม่มีใครซ่อม)', 'ลูกชิ้นปลาลอยขึ้นมาในถังที่มีไอน้ำ มือที่ทำงานไม่เงยหน้าขึ้นเลย', 'ป้ายคลินิกทำฟันไม่มีเลขใบอนุญาต เก้าอี้ยังอุ่นอยู่'],
    ['(เสียงไพ่ครูดโต๊ะ เสียงจักรเย็บผ้า เสียงไอของใครสักคน ชั้นนี้ไม่เคยพัก)', 'ผ้าตากแขวนต่ำเหนือหัว ทุกตัวติดป้ายของโรงงานเดียวกัน', 'ประตูห้องเช่าแต่ละห้องเขียนชื่อแทนเลขห้อง ส่วนใหญ่ถูกลบไปแล้ว'],
    ['(เสาอากาศหนาแน่นเหมือนป่า ลมพัดทีไรแท่งเหล็กก็ขูดกันเอง)', 'นีออนไกลออกไปกะพริบ หลังคานี้ใกล้ฟ้ามากกว่าเมือง', '…เสียงคำรามต่ำ ๆ แต่ไกล เขาว่ายังมีเครื่องบินบินผ่านแค่เหนือป้อมนี้'],
  ],
  title: { lookout: 'คนดูต้นทาง', runner: 'เด็กวิ่งงาน', cleaver: 'มือมีด', bruiser: 'มือเคลียร์', gunman: 'มือปืน', redpole: 'หงกวน (紅棍)', twin: 'ดาบคู่', chaiju: 'เจ้าป้อมไหว' },
  bark: {
    lookout: ['แขกมา! ไม่ใช่ ไม่ใช่แขก!', '(เป่านกหวีดยาว)', 'ตรงนี้ไม่มีทาง กลับไป', 'ใครเปิดประตูให้มัน'],
    runner: ['เดือนนี้จ่ายค่าคุ้มครองหรือยัง', '(เอาท่อเหล็กเคาะสังกะสี)', 'ตรอกนี้ของพวกเรา', 'วิ่งไปก็เจอทางตัน'],
    cleaver: ['มีดหั่นเนื้อ หั่นคนก็ได้', 'อยากขึ้นเขียงไหม', '(เช็ดใบมีดกับผ้ากันเปื้อน)', 'แล่ทั้งกระดูกคือของถนัดข้า'],
    bruiser: ['หมัดเดียวกลิ้งถึงบันได', 'เจ้าป้อมกำลังพักอยู่', '(บิดคอดังกร๊อบ)', 'ที่นี่ตำรวจยังไม่เข้า'],
    gunman: ['ที่แคบ ยิงไม่พลาด', 'หมอบลง เจ็บน้อยกว่า', '(ใส่แม็กกาซีน)', 'ในตรอกนี้เสียงยังออกไปไม่ได้'],
    redpole: ['อยู่ต่อหน้าหงกวนแล้วไม่คุกเข่าเหรอ', 'พี่น้อง ขวางทาง!', 'ยังไม่มีใครข้ามข้าไปในชั้นนี้ได้', 'ชื่อแกไม่มีในบัญชี เดี๋ยวก็มี'],
    twin: ['ดาบสองเล่ม ทางก็สองทาง', 'เข้าใกล้เจ้าป้อมไม่ได้', '(เอาดาบสองเล่มขูดไขว้กัน)', 'มองซ้ายเมื่อไร ขวาก็เข้า'],
    chaiju: ['คนที่อยู่ใต้หลังคานี้คือคนของข้าทั้งหมด', 'ค่าคุ้มครองคือค่าคุ้มครอง จะเก็บจากแกด้วย', 'เสียงเครื่องบินเพราะไหม เสียงร้องของแกก็จะจมไปด้วย', 'ป้อมจันทร์ดำไม่เคยพัง วันนี้ก็ไม่', 'ข้ามัดตึกสิบสองหลังไว้ด้วยดาบสองเล่มนี้ แกคนเดียวจะเท่าไรเชียว', 'ที่นี่ตำรวจเข้าไม่ได้มาสามสิบปี แกจะออกไปยังไง'],
  },
  hurt: ['อึก!', 'อ๊าก!', 'ไอ้นี่…!', 'พี่น้อง!'],
  spot: ['ตรงนั้น!', 'ใครน่ะ!', 'มันเข้ามาแล้ว!', 'ปิดตรอก!', 'บอกข้างบน!'],
  guestName: 'ผู้อยู่อาศัย',
  guestLook: ['หน้าคนที่อยู่ในป้อมนี้มานาน ตาไม่มองออกไปข้างนอก', 'หลังมือมีรอยน้ำมันกระเด็นเต็มไปหมด', 'กำกระดาษที่เหมือนใบเสร็จค่าคุ้มครองไว้แน่น', 'ก้มหน้าตั้งแต่ก่อนจะถูกทัก'],
  guestTalk: ['…ที่นี่ไม่เห็นอะไรทั้งนั้นค่ะ', 'จ่ายค่าคุ้มครองแล้วก็เงียบ เงียบดีแล้ว', 'อย่าขึ้นดาดฟ้านะ เจ้าป้อมอยู่ที่นั่น', 'ตอนเครื่องบินผ่านไม่มีใครได้ยินอะไรเลย ทุกคนเลยร้องไห้ตอนนั้น', 'เกิดในตรอกนี้ ไม่เคยมีเหตุให้ออกไป', 'ไพ่นกกระจอกเหรอ ก็แค่ให้เวลาผ่านไป', 'ลูกชิ้นปลาหนึ่งถังก็หมดไปหนึ่งวัน ปลายนิ้วลวกหมดแล้ว', 'คลินิกฟันนั่นเหรอ ปวดก็ไป แต่ออกมาปวดกว่าเดิม', 'เคยขึ้นไปตากผ้าบนดาดฟ้า สบตากับคนถือมีด หลังจากนั้นไม่ขึ้นอีกเลย', 'คนที่นี่ถูกเรียกด้วยเลขห้องมากกว่าชื่อ ฉันคือชั้น 4 ห้อง 7', 'เจ้าป้อมเปลี่ยนก็จริง แต่ค่าคุ้มครองไม่เคยเปลี่ยน วันเดิม ซองเดิม', 'กลางคืนน้ำไม่ไหลทีไร ทุกคนก็ขึ้นไปที่ถังน้ำบนดาดฟ้า ต่อคิวก็มีลำดับของมัน'],
  guestCower: ['(กอดหัวหมอบลง)', 'ข-ขอร้อง…', 'พวกเราไม่เกี่ยวนะ!', '(มุดลงใต้จักรเย็บผ้า)', 'โอ๊ย อีกแล้ว…'],
  chaijuDown: 'เจ้าป้อมไหวล้มลงแล้ว — พวงกุญแจขึ้นสนิมหล่นจากเอว',
  plane: ['…เครื่องบินเฉียดผ่านเหนือหัว เสียงทั้งโลกหายไปพร้อมกัน', '(เสียงคำราม เสาอากาศสั่น ปากพวกมันขยับแต่ไม่มีเสียง)', 'เครื่องบินที่ร่อนลงสนามบินที่หายไปแล้ว ยังไม่หลงทางก็แต่บนหลังคานี้', '(ต่ำจนเห็นท้องเครื่อง เหมือนจะนับน็อตของล้อได้)', '…ผ้าตากพลิกกลับพร้อมกัน นกพิราบบินขึ้นทั้งฝูง', '(เงาครอบหลังคา ไม่กี่วินาทีนั้น ในป้อมนี้ได้ยินแต่เสียงฟ้า)'],
  planeHint: 'ระหว่างเครื่องบินผ่าน พวกมันก็ไม่ได้ยินอะไรเลย',
  boxLocked: 'แม่กุญแจสามตัว กุญแจอยู่ที่เอวเจ้าป้อม',
  boxDone: '(กล่องว่างเปล่า ค่าคุ้มครองวันนี้ไปอยู่ในมือใครสักคนแล้ว)',
  boxAsk: 'เปิดกล่องค่าคุ้มครอง',
  boxCash: 'ธนบัตรยับ ๆ อัดแน่น — {p} เงินที่คนในป้อมนี้จ่ายทุกเดือน',
  boxQ: 'ทุกซองเขียนชื่อกับเลขห้อง จะทำอย่างไรกับเงินนี้ดี',
  boxGive: 'คืนให้ผู้อยู่อาศัย (เก็บไว้แค่หนึ่งในสี่)', boxKeep: 'เอาไปทั้งหมด',
  giveLines: ['(แบ่งซองตามชื่อวางไว้บนบันได ชั้นล่างมีเสียงเปิดประตูทีละบาน)', 'ใครบางคนเคาะโต๊ะไพ่ จะปรบมือหรือส่งสัญญาณก็ไม่รู้ เดือนนี้คงเงียบสงบ'],
  keepLines: ['(กวาดธนบัตรใส่กระเป๋า ชื่อบนซองกระจายเกลื่อนพื้น)', 'แค่เปลี่ยนคนเก็บค่าคุ้มครองเท่านั้น ป้อมทำเป็นไม่รู้อะไร'],
  giveToast: 'คืนค่าคุ้มครองให้ผู้อยู่อาศัยแล้ว — เหลือ {p}', keepToast: 'เอาค่าคุ้มครองไปทั้งหมด — {p}',
  resetNote: 'ออกจากป้อมแล้ว — อีก 30 นาทีพวกมันจะกลับมาเฝ้าตรอก',
  floorClear: 'ชั้นนี้เงียบลงแล้ว',
};
const EN: TxWalled = {
  bldg: 'Black Moon Enclave', plate: '黑月寨',
  floors: ['Alley floor · Fishball works', 'Middle floor · Mahjong den & sweatshop', 'Rooftop · Antenna forest'],
  find: [
    '(Mahjong tiles shuffling behind the wall. Oil, fish and incense, all at once.)',
    '(Twelve old buildings leaning into one lump. Above a rusted gate, a black moon — 黑月寨.)',
    '…The map calls this an empty building. Empty buildings don\'t sound this crowded.',
  ],
  findToast: 'Black Moon Enclave — the walled alley gate is open',
  locked: 'The rusted gate is shut tight. Nobody knows what\'s inside.',
  enterAsk: 'Go into the Black Moon Enclave? The alleys are narrow — easy to get pinned front and back. People here pay protection to live, and the men who collect it stand in every alley.',
  floorIn: [
    ['(Water drips from the ceiling pipes. Drip. Drip. Nobody fixes it.)', 'Fishballs bob up in steaming vats. The working hands never look up.', 'The dentist\'s sign has no licence number. The chair is still warm.'],
    ['(Tiles scraping tables, sewing machines, someone coughing. This floor never rests.)', 'Laundry hangs low overhead. Every shirt has the same factory label.', 'Each cubicle door has a name instead of a number. Most are rubbed out.'],
    ['(Antennas stand as thick as a forest. Every gust makes the iron rods scrape each other.)', 'Neon blinks beyond. This roof is closer to the sky than to the city.', '…A low roar far off. They say planes still pass over this enclave alone.'],
  ],
  title: { lookout: 'Lookout', runner: 'Runner', cleaver: 'Cleaver', bruiser: 'Fixer', gunman: 'Gunman', redpole: 'Red Pole', twin: 'Twin Blade', chaiju: 'Master Wai' },
  bark: {
    lookout: ['Guest! No — not a guest!', '(A long whistle)', 'No way through here. Turn back.', 'Who opened the gate for him?'],
    runner: ['Paid this month\'s protection?', '(Bangs the tin wall with a pipe)', 'The alley is ours.', 'Run all you want. It\'s a dead end.'],
    cleaver: ['This knife cuts meat. People too.', 'Want a turn on the block?', '(Wipes the blade on his apron)', 'Off the bone is my specialty.'],
    bruiser: ['One punch and you roll down the stairs.', 'The master is resting.', '(Cracks his neck)', 'Even the police don\'t come in here.'],
    gunman: ['Too narrow to miss.', 'Get down. Hurts less.', '(Slaps in a magazine)', 'In this alley, not even sound gets out.'],
    redpole: ['You don\'t kneel before a Red Pole?', 'Brothers, block the way!', 'Nobody gets past me on this floor.', 'Your name isn\'t in the book. It will be soon.'],
    twin: ['Two blades, two ways.', 'You don\'t get near the master.', '(Scrapes the two blades crosswise)', 'Look left and the right comes in.'],
    chaiju: ['Everyone under this roof is mine.', 'Protection is the price of protection. You\'ll pay too.', 'Love the planes? They\'ll drown out your screams.', 'The Black Moon has never fallen. Not today either.', 'I tied twelve buildings together with these two blades. You\'re just one man.', 'The police haven\'t come in here for thirty years. How do you plan to get out?'],
  },
  hurt: ['Ngh!', 'Argh!', 'You…!', 'Brothers!'],
  spot: ['There!', 'Who\'s that!', 'He\'s inside!', 'Seal the alley!', 'Tell upstairs!'],
  guestName: 'Resident',
  guestLook: ['A face that has lived in this enclave a long time. The eyes never look outside.', 'The back of the hands is covered in oil spatter scars.', 'Clutching a slip that looks like a protection receipt.', 'Head already bowed before you say a word.'],
  guestTalk: ['…I didn\'t see anything here.', 'Pay protection and it stays quiet. Quiet is good.', 'Don\'t go up to the roof. The master is there.', 'When a plane passes, nobody can hear anything. So that\'s when everyone cries.', 'I was born in this alley. Never had a reason to leave.', 'Mahjong? It just makes the time pass.', 'One vat of fishballs, one whole day. My fingertips are all burned.', 'That dentist? You go when it hurts. You come out hurting worse.', 'I went up to hang laundry once and locked eyes with a man holding a blade. Never went back.', 'People here go by room number, not name. I\'m 4th floor, number 7.', 'The master changes. The protection money never does. Same day, same envelope.', 'When the water cuts out at night, everyone goes up to the roof tanks. Even the queue has an order.'],
  guestCower: ['(Curls up, hands over head)', 'P-please…', 'We\'re not part of this!', '(Hides under a sewing machine)', 'Oh no, not again…'],
  chaijuDown: 'Master Wai is down — a rusty ring of keys falls from his belt',
  plane: ['…A plane skims overhead. Every sound in the world vanishes at once.', '(A roar. The antennas shake. Their mouths move, but there is no sound.)', 'Planes descending to an airport that no longer exists. Only over this roof have they not lost their way.', '(So low you can see its belly. You could almost count the bolts on the landing gear.)', '…All the laundry flips at once. The pigeons go up together.', '(The shadow covers the roof. For a few seconds the only sound in the enclave is the sky.)'],
  planeHint: 'While a plane passes, they can\'t hear a thing either',
  boxLocked: 'Three padlocks. The keys hang on the master\'s belt.',
  boxDone: '(The box is empty. Today\'s protection money is already in someone\'s hands.)',
  boxAsk: 'Open the protection box',
  boxCash: 'Crumpled notes packed tight — {p}. What the people here pay every month.',
  boxQ: 'Every envelope has a name and a room number. What to do with this money.',
  boxGive: 'Give it back to the residents (keep a quarter)', boxKeep: 'Keep it all',
  giveLines: ['(You sort the envelopes by name and leave them on the stairs. Doors start opening below, one by one.)', 'Someone knocks on a mahjong table. Applause or a signal, you can\'t tell. This month will be quiet.'],
  keepLines: ['(You sweep the notes into your bag. The names on the envelopes scatter across the floor.)', 'Only the collector changed. The enclave pretends to know nothing.'],
  giveToast: 'Gave the protection money back — kept {p}', keepToast: 'Kept all the protection money — {p}',
  resetNote: 'You left the enclave — in 30 minutes they\'ll guard the alleys again',
  floorClear: 'This floor has gone quiet',
};
export const XW: Record<Lang, TxWalled> = { ko: KO, th: TH, en: EN };

// ───────── 그림 ─────────
/** 가구가 h보다 위로 그리는 높이 */
export const EXTRA294: Record<string, number> = { hkwall: 10, hkvat: 26, hkdent: 22, hkshrine: 14, hkantenna: 40, hkshack: 26, hktank: 14, hkcoop: 10, hkmahjong: 6, hklaundry: 6, hkpipes: 6, hkbutcher: 18 };
export function drawFurn294(kind: string, c: FCtx): boolean {
  const { g, P, poly, box, B3, i, j, i1, j1, h, v, night } = c;
  let sd = 53 + v * 131 + i * 23 + j * 41;
  const rr = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  const flat = (x0: number, y0: number, x2: number, y2: number, z: number, col: string, a = 1) => poly([P(x0, y0, z), P(x2, y0, z), P(x2, y2, z), P(x0, y2, z)], col, a);
  const glow = (x: number, y: number, r: number, col: string, a: number) => { g.save(); g.translate(x, y); g.scale(1, 0.5); const gr = g.createRadialGradient(0, 0, 0, 0, 0, r); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = a; g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill(); g.restore(); };
  const line = (a: [number, number], b: [number, number], col: string, w = 1) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); };
  const dot = (p: [number, number], col: string, w = 1, hh = 1) => { g.fillStyle = col; g.fillRect(Math.round(p[0]), Math.round(p[1]), w, hh); };
  /** 앞(j1) 면 · 오른쪽(i1) 면에 붙이는 판 */
  const onF = (x0: number, x2: number, z0: number, z1: number, col: string, a = 1) => poly([P(x0, j1 + 0.01, z0), P(x2, j1 + 0.01, z0), P(x2, j1 + 0.01, z1), P(x0, j1 + 0.01, z1)], col, a);
  const onS = (y0: number, y2: number, z0: number, z1: number, col: string, a = 1) => poly([P(i1 + 0.01, y0, z0), P(i1 + 0.01, y2, z0), P(i1 + 0.01, y2, z1), P(i1 + 0.01, y0, z1)], col, a);
  switch (kind) {
    case 'hkwall': {
      // 골목 칸막이: 아래는 금 간 블록 벽(이끼 · 물 자국) · 위는 녹슨 골함석 · 꼭대기에 엉킨 전선 · 앞면엔 전기 계량기 · 우편함 · 찢긴 전단 · 붉은 한자 낙서(이름 없는 상호)
      const long = i1 - i >= j1 - j;
      box(i + (long ? 0 : 0.2), j + (long ? 0.2 : 0), i1 - (long ? 0 : 0.2), j1 - (long ? 0.2 : 0), 0, 30, '#7a766c', '#6a665c', '#5e5a52');
      box(i + (long ? 0 : 0.25), j + (long ? 0.25 : 0), i1 - (long ? 0 : 0.25), j1 - (long ? 0.25 : 0), 30, h, '#8a5a3a', '#7a4e32', '#6a442c');
      // 골 (세로 줄) · 녹 얼룩
      if (long) { for (let x = i + 0.1; x < i1; x += 0.18) poly([P(x, j1 - 0.24, 31), P(x + 0.05, j1 - 0.24, 31), P(x + 0.05, j1 - 0.24, h - 1), P(x, j1 - 0.24, h - 1)], 'rgba(30,18,10,0.35)'); for (let q = 0; q < 5; q++) { const x = i + rr() * (i1 - i - 0.4); poly([P(x, j1 - 0.24, 34 + rr() * 20), P(x + 0.3, j1 - 0.24, 34 + rr() * 20), P(x + 0.25, j1 - 0.24, 50 + rr() * 16), P(x + 0.02, j1 - 0.24, 50 + rr() * 16)], '#a4683a', 0.5); } }
      else { for (let y = j + 0.1; y < j1; y += 0.18) poly([P(i1 - 0.24, y, 31), P(i1 - 0.24, y + 0.05, 31), P(i1 - 0.24, y + 0.05, h - 1), P(i1 - 0.24, y, h - 1)], 'rgba(30,18,10,0.35)'); for (let q = 0; q < 5; q++) { const y = j + rr() * (j1 - j - 0.4); poly([P(i1 - 0.24, y, 34 + rr() * 20), P(i1 - 0.24, y + 0.3, 34 + rr() * 20), P(i1 - 0.24, y + 0.25, 50 + rr() * 16), P(i1 - 0.24, y + 0.02, 50 + rr() * 16)], '#a4683a', 0.5); } }
      // 블록 줄눈 · 이끼 · 물 자국
      for (let z = 6; z < 30; z += 6) { if (long) poly([P(i, j1 - 0.19, z), P(i1, j1 - 0.19, z), P(i1, j1 - 0.19, z + 0.6), P(i, j1 - 0.19, z + 0.6)], '#5a564e'); else poly([P(i1 - 0.19, j, z), P(i1 - 0.19, j1, z), P(i1 - 0.19, j1, z + 0.6), P(i1 - 0.19, j, z + 0.6)], '#5a564e'); }
      for (let q = 0; q < 3; q++) { const u = rr(); if (long) { const x = i + u * (i1 - i - 0.3); poly([P(x, j1 - 0.18, 0), P(x + 0.35, j1 - 0.18, 0), P(x + 0.2, j1 - 0.18, 6 + rr() * 8), P(x + 0.1, j1 - 0.18, 5)], '#4a5a3a', 0.6); } else { const y = j + u * (j1 - j - 0.3); poly([P(i1 - 0.18, y, 0), P(i1 - 0.18, y + 0.35, 0), P(i1 - 0.18, y + 0.2, 6 + rr() * 8), P(i1 - 0.18, y + 0.1, 5)], '#4a5a3a', 0.6); } }
      // 앞면 살림 (긴 벽만): 전기 계량기 셋 · 우편함 줄 · 전단 · 낙서
      if (long && i1 - i >= 3) {
        const f = (x0: number, x2: number, z0: number, z1: number, col: string, a = 1) => poly([P(x0, j1 - 0.17, z0), P(x2, j1 - 0.17, z0), P(x2, j1 - 0.17, z1), P(x0, j1 - 0.17, z1)], col, a);
        const mx = i + 0.4 + (v % 3) * 0.5;
        for (let q = 0; q < 3; q++) { f(mx + q * 0.32, mx + q * 0.32 + 0.24, 40, 50, '#c8c4b8'); f(mx + q * 0.32 + 0.04, mx + q * 0.32 + 0.2, 45, 48, '#1a1a1a'); dot(P(mx + q * 0.32 + 0.1, j1 - 0.16, 46.5), '#f2d24a'); }
        const bx = i1 - 1.6 - (v % 2) * 0.4;
        for (let r = 0; r < 2; r++) for (let q = 0; q < 4; q++) { f(bx + q * 0.28, bx + q * 0.28 + 0.24, 14 + r * 7, 20 + r * 7, ['#3a5a4a', '#5a3a2a', '#3a4a6a', '#6a5a2a'][(q + r + v) % 4]); f(bx + q * 0.28 + 0.04, bx + q * 0.28 + 0.2, 18 + r * 7, 18.6 + r * 7, '#141414'); }
        for (let q = 0; q < 3; q++) { const x = i + 0.3 + rr() * (i1 - i - 0.8); f(x, x + 0.3, 52 + rr() * 8, 62 + rr() * 4, ['#f2ead4', '#f4d8c8', '#e8e8f0'][q], 0.85); }
        { const x = i + (i1 - i) * (0.35 + (v % 3) * 0.12); const [gx, gy] = P(x, j1 - 0.17, 22); g.save(); g.translate(gx, gy); g.transform(1, 0.5, 0, 1, 0, 0); g.font = '700 8px serif'; g.fillStyle = 'rgba(190,30,30,0.85)'; g.fillText(['還錢', '收數', '小心', '黑月'][v % 4], 0, 0); g.restore(); }
      }
      // 꼭대기 전선 다발
      { const a = long ? P(i, j1 - 0.3, h + 2) : P(i1 - 0.3, j, h + 2), b = long ? P(i1, j1 - 0.3, h + 3) : P(i1 - 0.3, j1, h + 3); for (let q = 0; q < 3; q++) { g.strokeStyle = ['#141414', '#2a2a2a', '#3a2a1a'][q]; g.lineWidth = 1; g.beginPath(); g.moveTo(a[0], a[1] - q * 2); g.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 5 + q * 2, b[0], b[1] - q * 2); g.stroke(); } }
      return true;
    }
    case 'hkvat': {
      // 어묵 통: 찌그러진 알루미늄 솥 · 아래 붉은 가스 불꽃 · 기름 뜬 국물 · 둥둥 뜬 노란 어묵 · 걸쳐 둔 긴 국자 · 피어오르는 김
      const cx = (i + i1) / 2, cy = (j + j1) / 2;
      B3(i + 0.18, j + 0.18, i1 - 0.18, j1 - 0.18, 0, 5, '#2a2a2e');
      { const [fx, fy] = P(cx, cy, 5); glow(fx, fy, 14, 'rgba(255,110,40,0.95)', 0.55); for (let q = 0; q < 8; q++) { const t = (q / 8) * Math.PI * 2; dot([fx + Math.cos(t) * 5, fy + Math.sin(t) * 2.5 - 1], q % 2 ? '#4a8aff' : '#ff8a3a', 1, 2); } }
      for (let z = 6; z < h; z += 1) { const [bx, by] = P(cx, cy, z); g.fillStyle = z % 3 === 0 ? '#a8acb0' : '#bcc0c4'; g.beginPath(); g.ellipse(bx, by, 11, 5.5, 0, 0, Math.PI * 2); g.fill(); }
      { const [tx, ty] = P(cx, cy, h); g.fillStyle = '#d8dcde'; g.beginPath(); g.ellipse(tx, ty, 11, 5.5, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#8a6a32'; g.beginPath(); g.ellipse(tx, ty, 9.5, 4.6, 0, 0, Math.PI * 2); g.fill(); for (let q = 0; q < 9; q++) { const px = tx - 7 + rr() * 14, py = ty - 3 + rr() * 6; g.fillStyle = '#f2d27a'; g.beginPath(); g.ellipse(px, py, 1.6, 1.1, 0, 0, Math.PI * 2); g.fill(); } g.fillStyle = 'rgba(255,230,150,0.35)'; g.fillRect(Math.round(tx) - 5, Math.round(ty) - 1, 4, 1); }
      { const [a0, a1] = [P(cx - 0.1, cy, h + 1), P(cx + 0.45, cy - 0.35, h + 14)]; line(a0, a1, '#8a8e94', 1.5); }
      for (let q = 0; q < 4; q++) { const [sx, sy] = P(cx - 0.2 + q * 0.13, cy, h + 4 + q * 5); g.fillStyle = 'rgba(240,240,240,0.18)'; g.beginPath(); g.ellipse(sx + Math.sin(q + v) * 3, sy, 6 + q * 2, 3 + q, 0, 0, Math.PI * 2); g.fill(); }
      return true;
    }
    case 'hkdent': {
      // 무면허 치과: 낡은 녹색 치과 의자 대신 벽 쪽 기구 선반 — 녹슨 철 선반 · 소독 안 한 기구 쟁반 · 누런 엑스레이 판 · 깜빡이는 원형 등 · 손글씨 '牙' 판
      box(i + 0.1, j + 0.1, i1 - 0.1, j + 0.5, 0, h, '#5a6a66', '#4a5a56', '#3e4e4a');
      for (const z of [10, 20]) flat(i + 0.12, j + 0.12, i1 - 0.12, j + 0.6, z, '#7a8a86');
      for (let q = 0; q < 6; q++) { const [kx, ky] = P(i + 0.2 + q * 0.12, j + 0.4, 20.5); line([kx, ky], [kx + 3, ky - 1], '#c8ccd0', 1); }
      for (let q = 0; q < 3; q++) { const [bx, by] = P(i + 0.25 + q * 0.22, j + 0.35, 10.5); dot([bx, by - 4], ['#c8a85a', '#8ab8c8', '#a85a5a'][q], 2, 4); }
      { const [lx, ly] = P((i + i1) / 2, j + 0.3, h + 12); line(P((i + i1) / 2, j + 0.3, h), [lx, ly], '#3a3a3a', 1); g.fillStyle = '#e8ece8'; g.beginPath(); g.ellipse(lx, ly, 6, 3, 0, 0, Math.PI * 2); g.fill(); glow(lx, ly + 6, 26, 'rgba(230,255,240,0.9)', night ? 0.35 : 0.18); }
      { const [px, py] = P(i + 0.5, j + 0.52, h - 4); g.save(); g.translate(px, py); g.transform(1, 0.5, 0, 1, 0, 0); g.fillStyle = '#f2ecd8'; g.fillRect(-1, -11, 11, 12); g.font = '700 10px serif'; g.fillStyle = '#b81a1a'; g.fillText('牙', 0, -1); g.restore(); }
      return true;
    }
    case 'hkbutcher': {
      // 정육 도마: 두꺼운 나무 둥치 도마(칼자국 · 핏자국) · 위 쇠갈고리 줄에 매단 고기 덩이 · 박혀 있는 식칼 · 바닥의 핏물
      box(i + 0.1, j + 0.15, i1 - 0.1, j1 - 0.15, 0, h - 4, '#6a4a32', '#5a3e2a', '#4a3222');
      box(i + 0.05, j + 0.1, i1 - 0.05, j1 - 0.1, h - 4, h, '#a87a52', '#946a46', '#845e3e');
      for (let q = 0; q < 10; q++) { const [ax, ay] = P(i + 0.2 + rr() * (i1 - i - 0.4), j + 0.2 + rr() * 0.5, h); line([ax, ay], [ax + 3 + rr() * 3, ay + 1], 'rgba(60,30,20,0.5)', 1); }
      for (let q = 0; q < 4; q++) { const [bx, by] = P(i + 0.3 + rr() * (i1 - i - 0.6), j + 0.3 + rr() * 0.4, h); g.fillStyle = 'rgba(120,20,20,0.55)'; g.beginPath(); g.ellipse(bx, by, 2 + rr() * 3, 1 + rr(), 0, 0, Math.PI * 2); g.fill(); }
      { const [kx, ky] = P(i1 - 0.6, (j + j1) / 2, h); g.fillStyle = '#c8ccd0'; g.beginPath(); g.moveTo(kx - 2, ky); g.lineTo(kx + 6, ky - 2); g.lineTo(kx + 6, ky - 9); g.lineTo(kx - 2, ky - 8); g.closePath(); g.fill(); dot([kx - 4, ky - 6], '#2a1a12', 3, 3); }
      const rail = P(i + 0.1, j + 0.1, h + 18), rail2 = P(i1 - 0.1, j + 0.1, h + 18); line(rail, rail2, '#5a5a5e', 2);
      for (let q = 0; q < 3; q++) { const x = i + 0.4 + q * ((i1 - i - 0.6) / 3); const [hx, hy] = P(x, j + 0.1, h + 18); line([hx, hy], [hx, hy + 5], '#8a8a8e', 1); g.fillStyle = q === 1 ? '#c85a4a' : '#b8483a'; g.beginPath(); g.ellipse(hx, hy + 11, 3.5, 6, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#f2e0d0'; g.fillRect(Math.round(hx) - 2, Math.round(hy) + 8, 2, 2); }
      { const [px, py] = P((i + i1) / 2, j1 + 0.1, 0); g.fillStyle = 'rgba(90,14,14,0.4)'; g.beginPath(); g.ellipse(px, py, 10, 3, 0, 0, Math.PI * 2); g.fill(); }
      return true;
    }
    case 'hkmahjong': {
      // 마작 탁자: 초록 융 네모 탁자 · 네 변의 패 줄(상아빛 · 뒷면 초록) · 가운데 버린 패 · 주사위 둘 · 구석 재떨이와 연기 · 둥근 등받이 없는 의자 넷
      const cx = (i + i1) / 2, cy = (j + j1) / 2, R = 0.62;
      for (const [sx, sy] of [[cx, cy - R - 0.32], [cx, cy + R + 0.32], [cx - R - 0.32, cy], [cx + R + 0.32, cy]] as const) { B3(sx - 0.03, sy - 0.03, sx + 0.03, sy + 0.03, 0, 7, '#3a2a1e'); const [tx, ty] = P(sx, sy, 7); g.fillStyle = '#8a2a22'; g.beginPath(); g.ellipse(tx, ty, 5, 2.5, 0, 0, Math.PI * 2); g.fill(); }
      for (const [x, y] of [[cx - R + 0.06, cy - R + 0.06], [cx + R - 0.1, cy - R + 0.06], [cx - R + 0.06, cy + R - 0.1], [cx + R - 0.1, cy + R - 0.1]] as const) B3(x, y, x + 0.04, y + 0.04, 0, h - 2, '#2a1e16');
      box(cx - R, cy - R, cx + R, cy + R, h - 2, h, '#2a6a3e', '#5a3a26', '#4a3020');
      flat(cx - R + 0.04, cy - R + 0.04, cx + R - 0.04, cy + R - 0.04, h + 0.05, '#2e7a46');
      const tile = (x: number, y: number, along: 'i' | 'j', back: boolean) => { const w = along === 'i' ? 0.09 : 0.06, d = along === 'i' ? 0.06 : 0.09; box(x, y, x + w, y + d, h, h + 2.2, back ? '#2a7a4a' : '#f2ead4', back ? '#1e5a36' : '#d8ceb4', back ? '#1a4e2e' : '#cfc4a8'); };
      for (let q = 0; q < 10; q++) { tile(cx - 0.46 + q * 0.095, cy - R + 0.1, 'i', v % 2 === 0); tile(cx - 0.46 + q * 0.095, cy + R - 0.16, 'i', false); }
      for (let q = 0; q < 9; q++) { tile(cx - R + 0.1, cy - 0.42 + q * 0.095, 'j', true); tile(cx + R - 0.16, cy - 0.42 + q * 0.095, 'j', true); }
      for (let q = 0; q < 7; q++) { const [px, py] = P(cx - 0.25 + rr() * 0.5, cy - 0.2 + rr() * 0.4, h + 0.3); g.fillStyle = '#f2ead4'; g.fillRect(Math.round(px), Math.round(py), 3, 2); dot([px + 1, py], ['#c81a1a', '#1a4a8a', '#1a6a2a'][q % 3]); }
      for (const ox of [-0.05, 0.08]) { const [dx, dy] = P(cx + ox, cy + 0.1, h + 0.5); g.fillStyle = '#f6f2ea'; g.fillRect(Math.round(dx), Math.round(dy) - 2, 3, 3); dot([dx + 1, dy - 1], '#c81a1a'); }
      { const [ax, ay] = P(cx + R - 0.2, cy - R + 0.22, h + 0.4); g.fillStyle = '#5a5a5e'; g.beginPath(); g.ellipse(ax, ay, 3, 1.5, 0, 0, Math.PI * 2); g.fill(); for (let q = 0; q < 3; q++) { g.fillStyle = 'rgba(220,220,220,0.16)'; g.beginPath(); g.ellipse(ax + Math.sin(q * 1.7 + v) * 2, ay - 4 - q * 5, 2 + q, 1.5 + q * 0.6, 0, 0, Math.PI * 2); g.fill(); } }
      return true;
    }
    case 'hkshrine': {
      // 골목 사당: 붉은 나무 감실 · 금빛 글자판 · 작은 신상 · 붉은 전구 둘 · 향로에 꽂힌 향 셋(연기) · 귤 접시
      box(i + 0.15, j + 0.15, i1 - 0.15, j1 - 0.15, 0, 10, '#6a1a16', '#5a1612', '#4a120e');
      box(i + 0.2, j + 0.2, i1 - 0.2, j1 - 0.2, 10, h, '#a82a22', '#8a221c', '#741c16');
      onF(i + 0.28, i1 - 0.28, 13, h - 3, '#2a0a08');
      { const [sx, sy] = P((i + i1) / 2, j1 - 0.3, 14); g.fillStyle = '#c9a23e'; g.fillRect(Math.round(sx) - 2, Math.round(sy) - 8, 4, 8); g.fillStyle = '#e2c45a'; g.beginPath(); g.ellipse(sx, sy - 9, 2, 2, 0, 0, Math.PI * 2); g.fill(); }
      onF(i + 0.25, i1 - 0.25, h - 2, h + 2, '#d9b44a');
      for (const ox of [0.3, 0.7]) { const [lx, ly] = P(i + ox, j1 - 0.15, h - 4); dot([lx - 1, ly - 1], '#ff4a3a', 2, 2); glow(lx, ly, 12, 'rgba(255,60,40,0.95)', night ? 0.55 : 0.3); }
      { const [px, py] = P((i + i1) / 2, j1 + 0.05, 10); g.fillStyle = '#8a6a2a'; g.beginPath(); g.ellipse(px, py, 4, 2, 0, 0, Math.PI * 2); g.fill(); for (let q = 0; q < 3; q++) { line([px - 2 + q * 2, py], [px - 2 + q * 2, py - 9], '#c84a2a', 1); dot([px - 2 + q * 2, py - 10], '#ff8a3a'); g.fillStyle = 'rgba(220,220,220,0.15)'; g.beginPath(); g.ellipse(px - 2 + q * 2 + Math.sin(q + v) * 2, py - 16 - q * 3, 2.5, 3.5, 0, 0, Math.PI * 2); g.fill(); } }
      for (let q = 0; q < 3; q++) { const [ox, oy] = P(i + 0.3 + q * 0.12, j1 - 0.05, 10.2); g.fillStyle = '#f28a1a'; g.beginPath(); g.ellipse(ox, oy, 1.8, 1.4, 0, 0, Math.PI * 2); g.fill(); }
      return true;
    }
    case 'hkpipes': {
      // 머리 위 파이프: 굵은 녹슨 수도관 둘 · 가는 전선관 · 이음매 테 · 물방울 (길은 막지 않는다)
      for (const [dy, dz, col, r] of [[0.2, 0, '#6a5a4a', 2.2], [0.5, 4, '#5a6a6e', 1.6], [0.75, -3, '#2a2a2a', 0.8]] as const) {
        const a = P(i, j + dy, h + dz), b = P(i1, j + dy, h + dz); line(a, b, col, r * 2);
        if (r > 1) for (let x = i + 0.6; x < i1; x += 1.1) { const [jx, jy] = P(x, j + dy, h + dz); dot([jx - 1, jy - r - 1], '#3a2e24', 3, r * 2 + 2); }
      }
      for (let q = 0; q < 3; q++) { const x = i + 0.4 + rr() * (i1 - i - 0.8); const [dx, dy] = P(x, j + 0.2, h - 3 - q * 9); g.fillStyle = 'rgba(170,210,240,0.7)'; g.fillRect(Math.round(dx), Math.round(dy), 1, 2); }
      { const [dx, dy] = P(i + (i1 - i) * 0.5, j + 0.2, h - 2); g.fillStyle = '#7a3a22'; g.fillRect(Math.round(dx) - 3, Math.round(dy), 6, 2); }
      return true;
    }
    case 'hklaundry': {
      // 빨래 줄: 양 끝 쇠막대에서 처진 줄 · 집게 · 흰 런닝 · 꽃무늬 셔츠 · 작업복 바지 · 수건 (색 바랜 것들, 바람에 조금 기운다)
      const a = P(i, j + 0.5, h), b = P(i1, j + 0.5, h);
      line(a, P(i, j + 0.5, h - 30), '#3a3a3e', 1); line(b, P(i1, j + 0.5, h - 30), '#3a3a3e', 1);
      g.strokeStyle = '#d8d4cc'; g.lineWidth = 1; g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 6, b[0], b[1]); g.stroke();
      const n = Math.max(3, Math.round((i1 - i) * 1.4));
      for (let q = 0; q < n; q++) {
        const u = (q + 0.5) / n, sag = 6 * 4 * u * (1 - u), [cx, cy] = P(i + (i1 - i) * u, j + 0.5, h); const y = cy + sag;
        const k = (q + v * 3) % 5, col = ['#ecebe4', '#c8402a', '#2a5a8a', '#d8b84a', '#7a8a6a'][(q * 2 + v) % 5];
        g.fillStyle = col;
        if (k === 0) { g.fillRect(Math.round(cx) - 3, Math.round(y), 6, 9); g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(Math.round(cx) - 1, Math.round(y), 2, 3); }
        else if (k === 1) { g.fillRect(Math.round(cx) - 4, Math.round(y), 8, 8); g.fillRect(Math.round(cx) - 6, Math.round(y), 2, 4); g.fillRect(Math.round(cx) + 4, Math.round(y), 2, 4); for (let p2 = 0; p2 < 4; p2++) dot([cx - 3 + rr() * 6, y + 1 + rr() * 6], '#f2e8c8'); }
        else if (k === 2) { g.fillStyle = '#3a4a5a'; g.fillRect(Math.round(cx) - 3, Math.round(y), 3, 12); g.fillRect(Math.round(cx) + 1, Math.round(y), 3, 12); }
        else if (k === 3) { g.fillRect(Math.round(cx) - 3, Math.round(y), 7, 11); g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(Math.round(cx) - 3, Math.round(y) + 8, 7, 1); }
        else { g.fillRect(Math.round(cx) - 2, Math.round(y), 4, 5); }
        dot([cx - 1, y - 1], '#8a8a8e', 2, 2);
      }
      return true;
    }
    case 'hkshack': {
      // 채주의 양철집: 블록 벽 위에 얹은 골함석 지붕(돌로 눌러 둔) · 붉게 칠한 철문 · 문 위 거울 팔괘 · 붉은 등롱 둘 · 창살 창의 노란 불빛 · 지붕 위 위성 접시
      box(i, j, i1, j1, 0, h - 6, '#8a8478', '#7a746a', '#6a645a');
      for (let z = 8; z < h - 6; z += 8) { poly([P(i, j1 + 0.01, z), P(i1, j1 + 0.01, z), P(i1, j1 + 0.01, z + 0.6), P(i, j1 + 0.01, z + 0.6)], '#6a645a'); poly([P(i1 + 0.01, j, z), P(i1 + 0.01, j1, z), P(i1 + 0.01, j1, z + 0.6), P(i1 + 0.01, j, z + 0.6)], '#5e584e'); }
      poly([P(i - 0.2, j - 0.2, h - 6), P(i1 + 0.3, j - 0.2, h - 6), P(i1 + 0.3, j1 + 0.3, h - 2), P(i - 0.2, j1 + 0.3, h - 2)], '#9a5a3a');
      for (let x = i - 0.1; x < i1 + 0.3; x += 0.22) poly([P(x, j - 0.2, h - 5.9), P(x + 0.06, j - 0.2, h - 5.9), P(x + 0.06, j1 + 0.3, h - 1.9), P(x, j1 + 0.3, h - 1.9)], 'rgba(40,20,10,0.3)');
      for (let q = 0; q < 4; q++) { const [sx, sy] = P(i + 0.4 + q * 0.9, j + 0.6 + (q % 2) * 1.2, h - 3); g.fillStyle = '#6a6660'; g.beginPath(); g.ellipse(sx, sy - 2, 3, 2, 0, 0, Math.PI * 2); g.fill(); }
      { const dx = i + (i1 - i) / 2; onF(dx - 0.45, dx + 0.45, 0, 30, '#8a1a16'); onF(dx - 0.4, dx + 0.4, 2, 28, '#a8221c'); for (let z = 6; z < 28; z += 5) onF(dx - 0.4, dx + 0.4, z, z + 0.6, '#6a1210'); const [hx, hy] = P(dx + 0.3, j1 + 0.02, 15); dot([hx, hy], '#d9b44a', 2, 2);
        const [bx, by] = P(dx, j1 + 0.02, 34); g.fillStyle = '#d9b44a'; g.beginPath(); for (let a = 0; a < 8; a++) { const t = (a / 8) * Math.PI * 2; const x = bx + Math.cos(t) * 4, y = by + Math.sin(t) * 4; if (a === 0) g.moveTo(x, y); else g.lineTo(x, y); } g.closePath(); g.fill(); g.fillStyle = '#e8f0f4'; g.beginPath(); g.ellipse(bx, by, 2, 2, 0, 0, Math.PI * 2); g.fill();
        for (const ox of [-0.75, 0.75]) { const [lx, ly] = P(dx + ox, j1 + 0.1, 30); line([lx, ly - 6], [lx, ly - 3], '#2a2a2a', 1); g.fillStyle = '#d82a1e'; g.beginPath(); g.ellipse(lx, ly + 1, 4, 5, 0, 0, Math.PI * 2); g.fill(); dot([lx - 2, ly + 1], '#f2d24a', 4, 1); glow(lx, ly + 1, 18, 'rgba(255,80,50,0.95)', night ? 0.6 : 0.3); } }
      { const wy0 = j + 0.6, wy1 = j + 1.6; onS(wy0, wy1, 16, 30, night ? '#f2c25a' : '#3a3428'); for (let y = wy0 + 0.12; y < wy1; y += 0.18) onS(y, y + 0.04, 16, 30, '#2a2622'); if (night) { const [wx, wy] = P(i1 + 0.02, (wy0 + wy1) / 2, 23); glow(wx, wy, 26, 'rgba(255,200,100,0.9)', 0.35); } }
      { const [ax, ay] = P(i1 - 0.6, j + 0.5, h - 2); line([ax, ay], [ax, ay - 8], '#8a8a8e', 1); g.fillStyle = '#d8dcde'; g.beginPath(); g.ellipse(ax - 3, ay - 12, 6, 7, -0.5, 0, Math.PI * 2); g.fill(); g.fillStyle = '#b8bcc0'; g.beginPath(); g.ellipse(ax - 2, ay - 12, 4, 5, -0.5, 0, Math.PI * 2); g.fill(); }
      return true;
    }
    case 'hkbox': {
      // 보호비 상자: 낡은 녹색 철 궤짝 · 자물쇠 셋(놋쇠) · 뚜껑 틈에 삐져나온 봉투 끝 · 붉은 종이 부적
      box(i + 0.12, j + 0.2, i1 - 0.12, j1 - 0.2, 0, h, '#3a5a46', '#2e4a3a', '#243e30');
      box(i + 0.1, j + 0.18, i1 - 0.1, j1 - 0.18, h, h + 2, '#46684e', '#3a5a42', '#2e4e38');
      for (let q = 0; q < 3; q++) { const [lx, ly] = P(i + 0.3 + q * 0.2, j1 - 0.19, h - 5); g.fillStyle = '#c9a23e'; g.fillRect(Math.round(lx) - 1, Math.round(ly) - 2, 3, 4); g.strokeStyle = '#a8842a'; g.lineWidth = 1; g.beginPath(); g.arc(lx + 0.5, ly - 3, 1.5, Math.PI, 0); g.stroke(); }
      for (let q = 0; q < 3; q++) { const [ex, ey] = P(i + 0.25 + q * 0.22, j + 0.5, h + 2); g.fillStyle = '#efe6cc'; g.fillRect(Math.round(ex), Math.round(ey) - 2, 4, 2); }
      { const [fx, fy] = P(i1 - 0.13, (j + j1) / 2, h - 2); g.fillStyle = '#e8d24a'; g.fillRect(Math.round(fx), Math.round(fy) - 2, 3, 8); dot([fx + 1, fy], '#c81a1a', 1, 4); }
      { const [gx, gy] = P((i + i1) / 2, (j + j1) / 2, h + 4); glow(gx, gy, 14, 'rgba(255,220,120,0.9)', 0.25); }
      return true;
    }
    case 'hktank': {
      // 옥상 물탱크: 녹슨 철 받침다리 넷 · 둥근 회색 통(물 자국 · 녹 줄) · 위 뚜껑 · 옆 사다리 · 아래로 내려가는 파이프
      const cx = (i + i1) / 2, cy = (j + j1) / 2, r = (i1 - i) / 2 - 0.15;
      for (const [x, y] of [[i + 0.3, j + 0.3], [i1 - 0.4, j + 0.3], [i + 0.3, j1 - 0.4], [i1 - 0.4, j1 - 0.4]] as const) B3(x, y, x + 0.1, y + 0.1, 0, 12, '#5a3a2a');
      for (let z = 12; z < h; z += 1) { const [bx, by] = P(cx, cy, z); const k = (z - 12) / (h - 12); g.fillStyle = z % 4 === 0 ? '#8a8e90' : k > 0.85 ? '#a8acae' : '#9a9ea0'; g.beginPath(); g.ellipse(bx, by, r * 22, r * 11, 0, 0, Math.PI * 2); g.fill(); }
      for (let q = 0; q < 4; q++) { const [sx, sy] = P(cx + r * 0.7, cy + r * 0.3 + q * 0.12, h - 4); g.fillStyle = 'rgba(140,70,30,0.5)'; g.fillRect(Math.round(sx) - 6 + q * 3, Math.round(sy), 2, 14); }
      { const [tx, ty] = P(cx, cy, h); g.fillStyle = '#b8bcbe'; g.beginPath(); g.ellipse(tx, ty, r * 22, r * 11, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#6a6e70'; g.beginPath(); g.ellipse(tx, ty - 1, 5, 2.5, 0, 0, Math.PI * 2); g.fill(); }
      { const lx = i1 - 0.05; for (const dy of [0.35, 0.6]) line(P(lx, cy + dy, 2), P(lx, cy + dy, h), '#6a5a4a', 1); for (let z = 6; z < h; z += 5) line(P(lx, cy + 0.35, z), P(lx, cy + 0.6, z), '#6a5a4a', 1); }
      line(P(cx - r * 0.5, cy + r, 14), P(cx - r * 0.5, cy + r + 0.3, 0), '#4a4e52', 2);
      return true;
    }
    case 'hkcoop': {
      // 비둘기 집: 철망 상자 둘 겹 · 나무 틀 · 안의 회색 · 흰 비둘기들 · 바닥의 깃털 · 앞에 물그릇
      box(i + 0.05, j + 0.1, i1 - 0.05, j1 - 0.1, 0, 4, '#5a4a3a', '#4a3e30', '#3e3428');
      for (const [z0, z1] of [[4, 16], [16, h]] as const) {
        box(i + 0.08, j + 0.12, i1 - 0.08, j1 - 0.12, z0, z1, '#4a4038', '#3a3430', '#322c28');
        onF(i + 0.12, i1 - 0.12, z0 + 1, z1 - 1, '#1e1a18');
        for (let x = i + 0.15; x < i1 - 0.1; x += 0.12) poly([P(x, j1 - 0.11, z0 + 1), P(x + 0.015, j1 - 0.11, z0 + 1), P(x + 0.015, j1 - 0.11, z1 - 1), P(x, j1 - 0.11, z1 - 1)], '#8a8e90', 0.6);
        for (let q = 0; q < 4; q++) { const [bx, by] = P(i + 0.3 + rr() * (i1 - i - 0.6), j1 - 0.2, z0 + 2); g.fillStyle = rr() < 0.3 ? '#eeeeea' : '#8a8e96'; g.beginPath(); g.ellipse(bx, by - 2, 2.5, 1.8, 0, 0, Math.PI * 2); g.fill(); dot([bx + 2, by - 4], '#6a7a8a', 2, 2); }
      }
      for (let q = 0; q < 6; q++) { const [fx, fy] = P(i + rr() * (i1 - i), j1 + 0.1 + rr() * 0.4, 0); dot([fx, fy], 'rgba(230,230,230,0.7)', 2, 1); }
      return true;
    }
    case 'hkantenna': {
      // 안테나 숲의 한 그루: 녹슨 쇠기둥 · 가로 막대 서너 단(어떤 건 TV 안테나 빗살 · 어떤 건 부러져 기울었다) · 늘어진 동축선 · 꼭대기 붉은 경고등 (드문드문)
      const cx = (i + i1) / 2, cy = (j + j1) / 2, lean = ((v % 3) - 1) * 0.12, top = h + (v % 4) * 8;
      B3(cx - 0.1, cy - 0.1, cx + 0.1, cy + 0.1, 0, 4, '#4a4a4e');
      line(P(cx, cy, 4), P(cx + lean, cy, top), '#7a6a5a', 2);
      const rungs = 3 + (v % 2);
      for (let q = 0; q < rungs; q++) {
        const z = top - 6 - q * 12, w = 0.5 - q * 0.06 + (v % 2) * 0.1, k = (q + v) % 3;
        const a = P(cx + lean * (z / top) - w, cy + (k === 1 ? 0.2 : 0), z), b = P(cx + lean * (z / top) + w, cy - (k === 1 ? 0.2 : 0), z - (v === 7 && q === 1 ? 6 : 0));
        line(a, b, '#8a7a68', 1);
        if (k !== 2) for (let p2 = 0; p2 < 5; p2++) { const t = p2 / 4; const x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t; line([x, y], [x + 3, y + 2], '#8a7a68', 1); }
      }
      { const [cxx, cyy] = P(cx + lean * 0.6, cy, top * 0.6); const [gx, gy] = P(cx + 0.5, cy + 0.6, 0); g.strokeStyle = '#1a1a1a'; g.lineWidth = 1; g.beginPath(); g.moveTo(cxx, cyy); g.quadraticCurveTo(cxx + 6, (cyy + gy) / 2, gx, gy); g.stroke(); }
      if (v % 3 === 0) { const [lx, ly] = P(cx + lean, cy, top + 1); dot([lx - 1, ly - 1], '#ff3a2a', 2, 2); glow(lx, ly, 12, 'rgba(255,50,40,0.95)', night ? 0.7 : 0.35); }
      return true;
    }
  }
  return false;
}

/** 흑월채의 벽: 1층 얼룩진 블록 벽 · 엉킨 전선과 늘어진 전구 · 낡은 한자 간판 조각 · 철창 창 / 2층 연두 타일 반벽 · 녹 슨 창살 · 형광등 · 벽에 붙은 달력 · 마작 점수판 / 옥상: 벽이 없다 — 뒤로 겹겹이 선 도시의 불빛 · 늘 깜빡이는 네온 · 낮게 깔린 하늘 */
export function drawWalledWalls(c: { g: CanvasRenderingContext2D; P: (x: number, y: number, z: number) => [number, number]; poly: (pts: [number, number][], col: string, a?: number) => void; W: number; H: number; info: InteriorInfo; WALL: number; night: boolean }) {
  const { g, P, poly, W, H, info, WALL, night } = c;
  const I = info.inst as { id: string; floor: number } | undefined;
  if (!isWalled(I?.id)) return;
  const fl = I?.floor ?? 0;
  const onR = (x0: number, x2: number, z0: number, z1: number, col: string, a = 1) => poly([P(x0, 1, z0), P(x2, 1, z0), P(x2, 1, z1), P(x0, 1, z1)], col, a);
  const onL = (y0: number, y2: number, z0: number, z1: number, col: string, a = 1) => poly([P(1, y0, z0), P(1, y2, z0), P(1, y2, z1), P(1, y0, z1)], col, a);
  const glowAt = (x: number, y: number, r: number, col: string, a: number) => { g.save(); g.translate(x, y); g.scale(1, 0.6); const gr = g.createRadialGradient(0, 0, 0, 0, 0, r); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = a; g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill(); g.restore(); };
  let sd = 4243 + fl * 59;
  const rr = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  /** 벽을 따라 늘어진 전선 (처지며 이어진다) · 몇 군데 알전구 */
  const wires = (side: 'R' | 'L', n: number, z: number, bulbs: boolean) => {
    const len = side === 'R' ? W - 2 : H - 2;
    for (let k = 0; k < n; k++) {
      let u = 1;
      g.strokeStyle = ['#141414', '#2a2018', '#1a1a22'][k % 3]; g.lineWidth = 1;
      while (u < len) {
        const u2 = Math.min(len + 1, u + 2 + rr() * 3), a = side === 'R' ? P(u, 1.03, z + k * 3) : P(1.03, u, z + k * 3), b = side === 'R' ? P(u2, 1.03, z + k * 3) : P(1.03, u2, z + k * 3);
        g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 4 + rr() * 5, b[0], b[1]); g.stroke();
        if (bulbs && k === 0 && rr() < 0.55) { const m = side === 'R' ? P((u + u2) / 2, 1.05, z - 5) : P(1.05, (u + u2) / 2, z - 5); g.fillStyle = '#fff0b0'; g.fillRect(Math.round(m[0]) - 1, Math.round(m[1]), 2, 3); glowAt(m[0], m[1] + 2, 22, 'rgba(255,210,120,0.95)', 0.5); }
        u = u2;
      }
    }
  };
  if (fl === 0) {
    // 골목 바닥: 물 먹은 블록 벽 · 아래 이끼 띠 · 물 흘러내린 자국 · 철창 창(안은 어둡다) · 조각난 한자 간판 둘(불 꺼진 것 · 반쯤 켜진 것) · 전선과 알전구
    onR(1, W - 1, 0, WALL - 2, '#5e5a52', 0.55); onL(1, H - 1, 0, WALL - 2, '#56524a', 0.55);
    for (let z = 8; z < WALL - 4; z += 8) { onR(1, W - 1, z, z + 0.7, '#4a463e'); onL(1, H - 1, z, z + 0.7, '#46423a'); }
    onR(1, W - 1, 0, 6, '#3e4a32', 0.6); onL(1, H - 1, 0, 6, '#3a4630', 0.6);
    for (let q = 0; q < 14; q++) { const u = 1.2 + rr() * (W - 3); onR(u, u + 0.12 + rr() * 0.1, 10 + rr() * 30, WALL - 6 - rr() * 20, '#3a362e', 0.35); }
    for (let q = 0; q < 8; q++) { const u = 1.2 + rr() * (H - 3); onL(u, u + 0.12 + rr() * 0.1, 10 + rr() * 30, WALL - 6 - rr() * 20, '#36322a', 0.35); }
    for (const [a, b] of [[3, 5], [13.5, 15.5]] as const) { onR(a, b, 46, 70, '#141618'); for (let u = a + 0.15; u < b; u += 0.3) onR(u, u + 0.06, 46, 70, '#6a5a4a'); onR(a - 0.1, b + 0.1, 44, 46, '#4a3e32'); }
    for (const [a, b] of [[5, 7]] as const) { onL(a, b, 46, 70, '#141618'); for (let u = a + 0.15; u < b; u += 0.3) onL(u, u + 0.06, 46, 70, '#6a5a4a'); }
    const sign = (u: number, side: 'R' | 'L', txt: string, lit: boolean) => {
      const Q = side === 'R' ? onR : onL; Q(u, u + 2.4, 74, 88, '#1a1210'); Q(u + 0.08, u + 2.32, 75, 87, lit ? '#3a0e0c' : '#241a16');
      const [tx, ty] = side === 'R' ? P(u + 1.2, 1.02, 78) : P(1.02, u + 1.2, 78);
      g.save(); g.translate(tx, ty); g.transform(1, side === 'R' ? 0.5 : -0.5, 0, 1, 0, 0); g.font = '800 10px serif'; g.textAlign = 'center';
      if (lit) { g.shadowColor = '#ff4a3a'; g.shadowBlur = 8; g.fillStyle = '#ff6a4a'; } else g.fillStyle = '#5a3a2e';
      g.fillText(txt, 0, 0); g.restore();
    };
    sign(7.5, 'R', '魚蛋', true); sign(17.5, 'R', '跌打', false); sign(10, 'L', '牙科', night || rr() < 0.5);
    wires('R', 3, WALL - 14, true); wires('L', 2, WALL - 12, true);
  } else if (fl === 1) {
    // 중간층: 아래 반은 연두 타일(깨진 것 · 누런 줄눈) · 위는 페인트 벗겨진 흰 벽 · 녹슨 창살 창 셋(밤이면 맞은편 건물 창 불빛) · 형광등 둘 · 벽 달력 · 마작 점수 칠판 · 신발 선반 같은 우편함
    onR(1, W - 1, 0, WALL - 2, '#c8c4b4', 0.5); onL(1, H - 1, 0, WALL - 2, '#bcb8a8', 0.5);
    onR(1, W - 1, 0, 40, '#8aa88a'); onL(1, H - 1, 0, 40, '#809e80');
    for (let u = 1; u < W - 1; u += 0.35) onR(u, u + 0.02, 0, 40, '#c8c09a', 0.6);
    for (let u = 1; u < H - 1; u += 0.35) onL(u, u + 0.02, 0, 40, '#c8c09a', 0.6);
    for (let z = 5; z < 40; z += 5) { onR(1, W - 1, z, z + 0.35, '#c8c09a', 0.6); onL(1, H - 1, z, z + 0.35, '#c8c09a', 0.6); }
    for (let q = 0; q < 7; q++) { const u = 1.5 + rr() * (W - 4), z = 4 + rr() * 30; onR(u, u + 0.35, z, z + 5, '#5a6a5a', 0.7); }
    for (let q = 0; q < 10; q++) { const u = 1.5 + rr() * (W - 4), z = 46 + rr() * 40; onR(u, u + 0.2 + rr() * 0.4, z, z + 3 + rr() * 6, '#8a8878', 0.45); }
    onR(1, W - 1, 40, 42, '#5a6a5a'); onL(1, H - 1, 40, 42, '#566656');
    for (const [a, b] of [[4, 6], [10, 12], [16.5, 18]] as const) {
      onR(a, b, 48, 78, night ? '#141a2a' : '#7a8a9a');
      if (night) for (let q = 0; q < 6; q++) { const [wx, wy] = P(a + 0.2 + rr() * (b - a - 0.4), 1.02, 52 + rr() * 22); g.fillStyle = rr() < 0.7 ? '#ffd88a' : '#9adfff'; g.fillRect(Math.round(wx), Math.round(wy), 2, 2); }
      for (let u = a + 0.12; u < b; u += 0.25) onR(u, u + 0.05, 48, 78, '#5a3a2a');
      onR(a, b, 62, 63, '#5a3a2a'); onR(a - 0.1, b + 0.1, 46, 48, '#9a9888');
    }
    for (const x of [7.5, 14]) { const [lx, ly] = P(x, 1.05, WALL - 8); g.fillStyle = '#f2f6f0'; g.fillRect(Math.round(lx) - 14, Math.round(ly), 28, 2); glowAt(lx, ly + 8, 40, 'rgba(220,255,230,0.95)', 0.32); }
    { onL(3, 4.2, 54, 72, '#f2eee2'); onL(3, 4.2, 68, 72, '#c81a1a'); for (let r2 = 0; r2 < 3; r2++) for (let q = 0; q < 4; q++) { const [cx, cy] = P(1.02, 3.1 + q * 0.28, 64 - r2 * 4); g.fillStyle = '#5a5a5a'; g.fillRect(Math.round(cx), Math.round(cy), 1, 1); } }
    { onL(7, 10, 52, 74, '#1e2a22'); onL(6.9, 10.1, 50, 52, '#6a4a2a'); for (let q = 0; q < 4; q++) { const [cx, cy] = P(1.02, 7.3 + q * 0.7, 68); g.fillStyle = 'rgba(240,240,230,0.8)'; g.fillRect(Math.round(cx), Math.round(cy), 6, 1); for (let r2 = 0; r2 < 3; r2++) { const [nx, ny] = P(1.02, 7.3 + q * 0.7, 63 - r2 * 4); g.fillRect(Math.round(nx), Math.round(ny), 2 + Math.floor(rr() * 4), 1); } } }
    wires('R', 2, WALL - 4, false);
  } else {
    // 옥상: 벽은 없다 — 낮은 하늘 · 겹겹이 선 고층의 창 불빛 · 깜빡이는 네온 간판 · 멀리 공항 쪽으로 내려가는 비행기 불빛 줄 · 낮은 블록 난간
    const sky = night ? ['#0c0e1c', '#161a2e', '#2a1e34'] : ['#6a7a8e', '#8a96a6', '#a8a4a0'];
    for (let k = 0; k < 3; k++) { const z0 = 14 + k * ((WALL - 14) / 3), z1 = 14 + (k + 1) * ((WALL - 14) / 3); onR(1, W - 1, z0, z1 + 1, sky[2 - k]); onL(1, H - 1, z0, z1 + 1, sky[2 - k]); }
    const towers = (side: 'R' | 'L') => {
      const Q = side === 'R' ? onR : onL, len = side === 'R' ? W - 2 : H - 2;
      for (let k = 0; k < len * 1.6; k++) {
        const u = 1 + rr() * (len - 0.5), wd = 0.5 + rr() * 1.1, top = 30 + rr() * (WALL - 40);
        Q(u, Math.min(len + 1, u + wd), 14, top, night ? ['#141824', '#1a1e2c', '#10141e'][k % 3] : ['#5a6270', '#646c7a', '#525a66'][k % 3]);
        const at = (uu: number, z: number) => side === 'R' ? P(uu, 1.02, z) : P(1.02, uu, z);
        for (let q = 0; q < wd * 14; q++) { const [wx, wy] = at(u + 0.05 + rr() * (wd - 0.1), 16 + rr() * (top - 18)); g.fillStyle = night ? (rr() < 0.75 ? '#ffd88a' : '#9adfff') : 'rgba(200,220,240,0.5)'; g.fillRect(Math.round(wx), Math.round(wy), 1, 1); }
        if (rr() < 0.25) { const [tx, ty] = at(u + wd / 2, top + 1); g.fillStyle = '#ff3a2a'; g.fillRect(Math.round(tx), Math.round(ty), 1, 1); }
      }
    };
    towers('R'); towers('L');
    // 네온 간판 (이름 없는 상호 — 한자 두 자씩)
    for (const [u, txt, col] of [[5, '酒家', '#ff4a8a'], [15, '押', '#4affd8'], [20.5, '冰室', '#ffd24a']] as const) {
      const [tx, ty] = P(u, 1.02, 60 + (u % 3) * 6);
      g.save(); g.translate(tx, ty); g.transform(1, 0.5, 0, 1, 0, 0); g.font = '800 13px serif'; g.textAlign = 'center'; g.shadowColor = col; g.shadowBlur = night ? 12 : 4; g.fillStyle = col; g.globalAlpha = night ? 1 : 0.7; g.fillText(txt, 0, 0); g.restore();
    }
    // 멀리 하늘에 내려가는 비행기 불빛 줄 (점점 낮아지는 셋)
    for (let q = 0; q < 3; q++) { const [px, py] = P(3 + q * 2.4, 1.02, WALL - 8 - q * 9); g.fillStyle = q === 0 ? '#ffffff' : '#ff6a5a'; g.fillRect(Math.round(px), Math.round(py), 2, 1); glowAt(px, py, 8, 'rgba(255,255,255,0.9)', night ? 0.5 : 0.2); }
    onR(1, W - 1, 0, 14, '#5a5650'); onL(1, H - 1, 0, 14, '#524e48');
    for (let u = 1.5; u < W - 1; u += 1.2) onR(u, u + 0.04, 2, 12, '#46423c'); for (let u = 1.5; u < H - 1; u += 1.2) onL(u, u + 0.04, 2, 12, '#46423c');
    onR(1, W - 1, 13, 15, '#6a6660'); onL(1, H - 1, 13, 15, '#626058');
  }
}
