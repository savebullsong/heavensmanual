/**
 * 287차 — 검은 장부회의 인스턴스 의뢰 셋 (277차 인스턴스 엔진을 사람 적으로)
 *   rival  경쟁 사무실 습격 — 1층 창고 사무실 · 2층 두목실 · 끝: 두 층을 모두 쓰러뜨린다 (전멸)
 *   casino 불법 도박장 인수 — 1층 당구장(간판) · 지하 도박장 · 끝: 지하의 지배인과 말한다 (특정 인물과 대화)
 *   loan   사채 사무실 털이 — 1층 접수 창구 · 2층 금고실 · 끝: 금고 앞에 선다 (마지막 지점) → 채무 장부를 보스에게 · 또는 태운다
 * 적은 다른 조직의 사람 — 같은 바닥 사람끼리라 악업은 없다. 들판보다 빽빽하게 (층마다 여덟~열하나).
 * 의뢰 하나에 한 번: 쓰러뜨린 자는 그 의뢰가 끝날 때까지 다시 서지 않는다 (나갔다 와도).
 * 건물은 그 구역의 문 · 간판 없는 빈 건물 하나 — 의뢰를 맡는 동안만 간판과 문이 생긴다.
 */
import { holeFix, holeTiles, holeLand, isHole } from './stair335.ts'; // 335차 내려가는 계단
import type { Lang } from './i18n.ts';
import { finalize, TYPES, type Zone, type Furn, type InteriorInfo } from './zone.ts';
import type { FCtx } from './furn120.ts';

export type MiKind = 'rival' | 'casino' | 'loan';
export const MI_KINDS: MiKind[] = ['rival', 'casino', 'loan'];
/** 층 수 (모두 둘) */
export const MI_FLOORS = 2;

/** 적 — 무기 · 체력 · 차림 (world 가 사람 몸으로 세운다) */
export type MiFoeKey = 'grunt' | 'gunman' | 'bat' | 'bouncer' | 'dealer' | 'bruiser' | 'enforcer' | 'boss' | 'pitboss';
export interface MiFoeDef { hp: number; wp: string | null; look: 'mafia' | 'guard' | 'enforcer' | 'dealer' | 'boss'; speed: number; size?: number }
export const MI_FOES: Record<MiFoeKey, MiFoeDef> = {
  grunt: { hp: 520, wp: 'dagger', look: 'mafia', speed: 1.02 },
  gunman: { hp: 540, wp: 'pistol', look: 'mafia', speed: 1 },
  bat: { hp: 580, wp: 'bat', look: 'enforcer', speed: 1 },
  bouncer: { hp: 660, wp: 'metalbat', look: 'guard', speed: 0.98, size: 1.04 },
  dealer: { hp: 380, wp: 'knife', look: 'dealer', speed: 1.05 },
  bruiser: { hp: 980, wp: 'machete', look: 'enforcer', speed: 0.92, size: 1.08 },
  enforcer: { hp: 1400, wp: 'hatchet', look: 'enforcer', speed: 0.95, size: 1.1 },
  pitboss: { hp: 1250, wp: 'pistol', look: 'boss', speed: 0.95, size: 1.06 },
  boss: { hp: 2300, wp: 'pistol', look: 'boss', speed: 0.95, size: 1.12 },
};
/** 보이면 덤비는 거리 · 한 놈이 맞으면 곁의 몇 칸까지 함께 덤비나 */
export const MI_NOTICE = 4.8, MI_ALERT = 3.6; // 한꺼번에 방 전체가 아니라 무리 하나씩 덤비게 (303차: 5.5 · 5)
/** 303차: 한꺼번에 붙는 수 — 나 혼자면 셋, 데려온 사람 하나마다 둘 더. 나머지는 제 자리에서 지켜보다가 하나가 쓰러지면 이어 덤빈다 (문을 열자마자 일곱이 붙어 열 걸음도 못 가던 것) */
export const MI_PULL = 3, MI_PULL_MATE = 2;
/** 의뢰 값 (방콕 바트 기준 — 계급 · 도시 물가는 다른 의뢰와 같이 곱한다) · 사채 금고 속 돈 (같은 기준) */
export const MI_PAY: Record<MiKind, number> = { rival: 12_500, casino: 11_000, loan: 9_000 }; // 303차 (예전 26,000 · 22,000 · 16,000)
export const MI_VAULT: [number, number] = [2_000, 4_000]; // 303차 (예전 4,000 ~ 9,000)
/** 채무 장부를 태우면: 보수는 반 · 선업 (빚진 사람들이 풀려난다) */
export const MI_BURN_PAY = 0.5;

export interface MiMob { id: string; key: MiFoeKey; i: number; j: number }
interface Plan {
  W: number; H: number; floor: string; wall: string; trim: string; furn: Furn[]; mobs: MiMob[];
  /** 다음 층으로 가는 칸 · 앞 층으로 돌아가는 칸(=문) · 인물이 서는 곳과 말 거는 칸 · 금고 앞 */
  up?: { i: number; j: number }; exit: { i: number; j: number }; npc?: { i: number; j: number }; counter?: { i: number; j: number }; vault?: { i: number; j: number };
}
const plan = (kind: MiKind, floor: number): Plan => holeFix(plan0(kind, floor));
function plan0(kind: MiKind, floor: number): Plan {
  const furn: Furn[] = [];
  const F = (i: number, j: number, w: number, d: number, h: number, k: string, v = 0) => furn.push({ i, j, w, d, h, kind: k, v });
  const M = (pre: string, list: [MiFoeKey, number, number][]): MiMob[] => list.map(([key, i, j], n) => ({ id: `${pre}${n}`, key, i, j }));
  if (kind === 'rival' && floor === 0) {
    // 1층 창고 사무실: 뒤 벽 따라 밀수 궤짝 · 오른쪽 뒤 계단실 · 왼쪽 벽 TV와 소파 · 가운데 화투판(탁자 · 의자) · 장부 책상 · 오른쪽 궤짝 더미 · 정수기 · 스탠드 둘
    const W = 22, H = 14;
    F(1, 1, 2, 1, 30, 'crates'); F(3, 1, 2, 1, 26, 'crates', 1); F(5, 1, 1, 1, 30, 'crates', 2); F(11, 1, 2, 1, 30, 'crates', 3);
    F(16, 1, 4, 2, 96, 'ghstair', 0);
    F(1, 4, 1, 3, 24, 'flattv', 1); F(3, 4, 1, 3, 14, 'homesofa', 1); F(2, 5, 1, 1, 10, 'lowtable');
    F(8, 5, 2, 2, 16, 'table', 7); F(7, 5, 1, 1, 10, 'stool'); F(10, 6, 1, 1, 10, 'stool'); F(8, 7, 1, 1, 10, 'stool');
    F(12, 4, 4, 1, 22, 'ledgerdesk'); F(13, 3, 1, 1, 14, 'chair');
    F(19, 6, 2, 1, 30, 'crates', 4); F(20, 7, 1, 2, 24, 'crates', 5); F(19, 10, 2, 1, 30, 'crates', 6);
    F(6, 9, 6, 3, 1, 'rug', 2);
    F(1, 8, 1, 1, 40, 'cooler'); F(1, 11, 1, 1, 30, 'plant'); F(7, 1, 1, 1, 46, 'lamp'); F(15, 9, 1, 1, 46, 'lamp');
    return { W, H, floor: 'concrete', wall: '#56524c', trim: '#2c2824', furn, up: { i: 18, j: 3 }, exit: { i: 11, j: 12 }, mobs: M('r0', [
      ['grunt', 5, 6], ['gunman', 9, 4], ['grunt', 11, 6], ['bat', 14, 6], ['gunman', 17, 5], ['grunt', 4, 10], ['bat', 9, 10], ['grunt', 13, 9], ['gunman', 18, 9], ['bruiser', 16, 11],
    ]) };
  }
  if (kind === 'rival') {
    // 2층 두목실: 뒤 벽 가운데 두목의 큰 책상 · 왼쪽 뒤 금고와 돈 자루 · 오른쪽 뒤 술 진열장 · 돈다발 탁자 · 붉은 융단 · 왼쪽 벽 가죽 소파 · 스탠드 · 화분 · 앞 가장자리 내려가는 계단
    const W = 20, H = 14;
    F(7, 2, 5, 1, 26, 'bossdesk');
    F(1, 1, 1, 1, 40, 'safe'); F(2, 1, 1, 1, 18, 'coinsacks', 1); F(3, 1, 1, 1, 14, 'coinsacks', 2);
    F(14, 1, 3, 1, 58, 'wineshelf'); F(17, 3, 2, 1, 22, 'notestack');
    F(5, 4, 9, 5, 1, 'rug', 2);
    F(1, 6, 1, 3, 14, 'homesofa', 1); F(2, 7, 1, 1, 10, 'lowtable'); F(1, 4, 1, 1, 30, 'plant');
    F(15, 6, 2, 2, 16, 'table', 3);
    F(5, 1, 1, 1, 46, 'lamp'); F(18, 9, 1, 1, 46, 'lamp'); F(1, 11, 1, 1, 44, 'potpalm'); F(18, 11, 1, 1, 30, 'plant');
    F(9, 11, 3, 2, 1, 'ghstair', 1);
    return { W, H, floor: 'dark', wall: '#3e2a22', trim: '#22140e', furn, exit: { i: 10, j: 12 }, mobs: M('r1', [
      ['boss', 9, 4], ['gunman', 6, 6], ['gunman', 13, 6], ['bruiser', 4, 9], ['grunt', 14, 9], ['grunt', 3, 3], ['bat', 16, 4], ['grunt', 7, 9],
    ]) };
  }
  if (kind === 'casino' && floor === 0) {
    // 1층 당구장(간판): 초록 당구대 셋 · 왼쪽 벽 큐 걸이 · 계산대 · 오른쪽 뒤 지하로 내려가는 계단 · 벽의 네온 · 스탠드 둘 · 앉을 의자
    const W = 22, H = 14;
    F(3, 4, 3, 2, 18, 'pooltable', 0); F(9, 4, 3, 2, 18, 'pooltable', 1); F(3, 8, 3, 2, 18, 'pooltable', 2); F(9, 8, 3, 2, 18, 'pooltable', 3);
    F(1, 3, 1, 3, 56, 'cuerack'); F(1, 8, 1, 2, 56, 'cuerack', 1);
    F(14, 7, 4, 1, 26, 'counter'); F(14, 8, 1, 1, 10, 'stool'); F(16, 8, 1, 1, 10, 'stool');
    F(17, 1, 3, 2, 1, 'ghstair', 1);
    F(14, 1, 2, 1, 40, 'arcadecab', 1); F(6, 1, 1, 1, 46, 'lamp'); F(13, 11, 1, 1, 46, 'lamp'); F(1, 11, 1, 1, 30, 'plant'); F(20, 10, 1, 1, 40, 'cooler');
    return { W, H, floor: 'wood', wall: '#26362e', trim: '#121c16', furn, up: { i: 18, j: 2 }, exit: { i: 11, j: 12 }, mobs: M('c0', [
      ['bouncer', 7, 6], ['bat', 13, 4], ['bat', 7, 10], ['bouncer', 12, 10], ['grunt', 16, 4], ['grunt', 2, 7], ['gunman', 18, 6], ['bat', 16, 11],
    ]) };
  }
  if (kind === 'casino') {
    // 지하 도박장: 뒤 벽 가운데 쇠창살 환전 창구(지배인) · 카드 탁자 셋 · 룰렛 · 왼쪽 벽 슬롯머신 줄 · 붉은 융단 · 오른쪽 뒤 올라가는 계단실 · 샹들리에 같은 스탠드 셋
    const W = 24, H = 16;
    F(9, 2, 5, 1, 40, 'cashcage');
    F(19, 1, 4, 2, 96, 'ghstair', 0);
    for (let q = 0; q < 5; q++) F(1, 3 + q * 2, 1, 1, 46, 'slotmachine', q);
    F(5, 5, 3, 2, 16, 'pokertable', 0); F(15, 5, 3, 2, 16, 'pokertable', 1); F(5, 10, 3, 2, 16, 'pokertable', 2);
    F(14, 10, 3, 2, 18, 'roulette');
    F(9, 5, 5, 8, 1, 'rug', 0);
    F(4, 1, 1, 1, 46, 'lamp'); F(16, 1, 1, 1, 46, 'lamp'); F(21, 13, 1, 1, 46, 'lamp'); F(22, 8, 1, 1, 44, 'potpalm');
    return { W, H, floor: 'casinored', wall: '#3a1418', trim: '#1a0608', furn, exit: { i: 21, j: 3 }, npc: { i: 11, j: 1 }, counter: { i: 11, j: 3 }, mobs: M('c1', [
      ['pitboss', 11, 5], ['dealer', 6, 4], ['dealer', 16, 4], ['dealer', 6, 9], ['dealer', 15, 9], ['bouncer', 3, 7], ['bouncer', 19, 7], ['bouncer', 9, 13], ['gunman', 18, 12], ['bouncer', 3, 12], ['gunman', 12, 8],
    ]) };
  }
  if (floor === 0) {
    // 사채 1층 접수 창구: 뒤 벽 유리 창구(직원 셋 자리) · 번호표 · 기다리는 의자 두 줄 · 왼쪽 벽 '당일 대출' 금리판 · 정수기 · 화분 · 오른쪽 뒤 계단실
    const W = 20, H = 13;
    F(2, 2, 12, 1, 28, 'teller', 1);
    F(16, 1, 3, 2, 96, 'ghstair', 0);
    F(1, 4, 1, 3, 62, 'loanboard'); F(2, 4, 1, 1, 30, 'qticket');
    F(5, 6, 3, 1, 12, 'bench'); F(10, 6, 3, 1, 12, 'bench'); F(5, 8, 3, 1, 12, 'bench'); F(10, 8, 3, 1, 12, 'bench');
    F(1, 9, 1, 1, 40, 'cooler'); F(1, 10, 1, 1, 30, 'plant'); F(18, 9, 1, 1, 44, 'potpalm'); F(14, 4, 1, 1, 46, 'lamp');
    return { W, H, floor: 'cntile', wall: '#5c6068', trim: '#30343a', furn, up: { i: 17, j: 3 }, exit: { i: 10, j: 11 }, mobs: M('l0', [
      ['grunt', 4, 4], ['bat', 9, 4], ['grunt', 13, 4], ['gunman', 16, 5], ['bat', 3, 7], ['grunt', 14, 7], ['bat', 8, 10], ['grunt', 15, 10],
    ]) };
  }
  // 사채 2층 금고실: 뒤 벽 가운데 둥근 금고문 · 왼쪽 벽 채무 장부 서가 · 장부 책상 둘 · 돈다발 탁자 · 금고 · 돈 자루 · 앞 가장자리 내려가는 계단
  const W = 18, H = 14;
  F(6, 0, 4, 1, 100, 'vaultdoor');
  F(1, 2, 1, 1, 30, 'ledgers'); F(1, 3, 1, 1, 30, 'ledgers'); F(1, 4, 1, 1, 30, 'ledgers'); F(1, 7, 1, 1, 30, 'ledgers'); F(1, 8, 1, 1, 30, 'ledgers');
  F(12, 3, 4, 1, 22, 'ledgerdesk'); F(12, 7, 4, 1, 22, 'ledgerdesk');
  F(4, 6, 2, 2, 16, 'table', 4); F(13, 1, 2, 1, 22, 'notestack');
  F(16, 1, 1, 1, 40, 'safe'); F(15, 10, 1, 1, 18, 'coinsacks', 1); F(16, 10, 1, 1, 14, 'coinsacks', 2);
  F(11, 1, 1, 1, 46, 'lamp'); F(4, 1, 1, 1, 46, 'lamp'); F(1, 11, 1, 1, 30, 'plant');
  F(8, 11, 3, 2, 1, 'ghstair', 1);
  return { W, H, floor: 'cntile', wall: '#44484e', trim: '#24272c', furn, exit: { i: 9, j: 12 }, vault: { i: 8, j: 1 }, mobs: M('l1', [
    ['enforcer', 8, 4], ['gunman', 4, 4], ['gunman', 13, 5], ['grunt', 3, 9], ['bat', 7, 8], ['grunt', 12, 9], ['bruiser', 15, 5], ['bat', 10, 6], ['grunt', 6, 10],
  ]) };
}

/** 그 층의 적 (자리는 늘 같다 — 장부의 id와 맞는다) */
export function miMobs(kind: MiKind, floor: number): MiMob[] { return plan(kind, floor).mobs; }
/** 두 층 모두의 적 */
export function miAllMobs(kind: MiKind): MiMob[] { return [0, 1].flatMap((f) => plan(kind, f).mobs); }
/** 들어설 자리: 다음 층으로 올라왔으면 그 층의 '문'(돌아가는 칸) 곁 · 내려왔으면 앞 층의 '다음 층' 칸 곁 */
export function miArrive(kind: MiKind, floor: number, dir: 'up' | 'down'): { i: number; j: number } {
  const p = plan(kind, floor);
  const h = p.furn.find((f) => isHole(f) && f.i === (dir === 'down' && p.up ? p.up : p.exit).i); if (h) return holeLand(h); // 335차: 계단 구멍의 들머리 앞
  if (dir === 'down' && p.up) return { i: p.up.i, j: p.up.j + 1 };
  return p.exit.j >= p.H - 2 ? { i: p.exit.i, j: p.exit.j - 1 } : { i: p.exit.i, j: p.exit.j + 1 };
}

const TI = { walk: TYPES.indexOf('walk'), block: TYPES.indexOf('block'), void: TYPES.indexOf('void') } as const;
/** 한 층의 방 — 1층은 거리로 나가는 문, 2층(지하)은 '문'이 앞 층으로 돌아가는 계단이다 */
export function miFloorZone(kind: MiKind, floor: number, oid: string, name: string, from: { b: number; out: { i: number; j: number } }, killed: Record<string, number>, npcOn: boolean): Zone {
  const p = plan(kind, floor), { W, H } = p;
  const tiles = new Uint8Array(W * H);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) tiles[j * W + i] = i === 0 || j === 0 ? TI.block : i === W - 1 || j === H - 1 ? TI.void : TI.walk;
  for (const f of p.furn) if (f.h > 2) for (let j = Math.max(0, f.j); j < f.j + f.d; j++) for (let i = f.i; i < f.i + f.w; i++) tiles[j * W + i] = TI.block;
  holeTiles(p.furn, tiles, W, TI.walk, TI.block); // 335차
  tiles[p.exit.j * W + p.exit.i] = TI.walk;
  if (p.up) tiles[p.up.j * W + p.up.i] = TI.walk;
  if (p.vault) tiles[p.vault.j * W + p.vault.i] = TI.walk;
  const info: InteriorInfo = {
    kind: 'minst', rest: false, name, floor: p.floor, wall: p.wall, trim: p.trim,
    exit: p.exit, furn: p.furn, from, seats: [],
    clerk: npcOn && p.npc ? p.npc : undefined, counter: npcOn && p.counter ? p.counter : undefined,
    inst: { id: `mi:${kind}:${oid}`, floor, up: p.up, npc: p.npc, vault: p.vault, mobs: p.mobs.filter((m) => !killed[m.id]).map((m) => ({ id: m.id, key: m.key, i: m.i, j: m.j })) },
  } as InteriorInfo;
  return finalize({ id: `in-mi-${kind}-${floor}`, W, H, tiles, buildings: [], props: [], lanes: [], door: p.exit, spawn: miArrive(kind, floor, 'up'), interior: info });
}
/** 인스턴스 아이디 'mi:종류:의뢰' → 종류 */
export function miKindOf(id: string | undefined): MiKind | null { const k = id?.startsWith('mi:') ? id.split(':')[1] : ''; return (MI_KINDS as string[]).includes(k) ? (k as MiKind) : null; }

// ───────── 글 ─────────
type L3 = Record<Lang, string>;
export interface TxMi {
  kind: Record<MiKind, string>;
  fronts: Record<MiKind, string[]>;
  floors: Record<MiKind, [string, string]>;
  enterAsk: Record<MiKind, string>;
  floorIn: Record<MiKind, [string[], string[]]>;
  title: Record<MiFoeKey, string>;
  bark: Record<MiFoeKey, string[]>;
  spot: string[];
  floorClear: string;
  rivalDone: string[]; rivalToast: string;
  mgrName: string; mgrSub: string; mgrWait: string[]; mgrTalk: string[]; mgrSign: string; mgrLater: string; mgrDone: string[]; mgrAfter: string; casinoToast: string;
  vaultAsk: string; vaultBusy: string[]; vaultCrack: string[]; vaultCash: string; ledgerQ: string; ledgerBoss: string; ledgerBurn: string; burnLines: string[]; bossLines: string[]; vaultAfter: string; loanToast: string; loanBurnToast: string;
  sms: Record<MiKind, string[]>; ack: Record<MiKind, string[]>;
  gone: string; plateTail: string;
}
const KO: TxMi = {
  kind: { rival: '경쟁 사무실 습격', casino: '도박장 인수', loan: '사채 사무실 털이' },
  fronts: { rival: ['먹구렁이 상사', '푸른비늘 무역', '검은닻 물산', '흰이빨 해운'], casino: ['흰공 하나 당구장', '초크가루 당구클럽', '여덟 번째 공 당구장'], loan: ['웃는달 캐피탈', '동전지갑 파이낸스', '촛농 대부'] },
  floors: { rival: ['1층 창고 사무실', '2층 두목실'], casino: ['1층 당구장', '지하 도박장'], loan: ['1층 접수 창구', '2층 금고실'] },
  enterAsk: { rival: '{shop}에 들어갈까? 안에는 그쪽 조직이 다 모여 있다. 혼자 들어가면 혼자 나와야 한다.', casino: '{shop}에 들어갈까? 당구장은 간판일 뿐, 진짜 판은 지하에서 돈다.', loan: '{shop}에 들어갈까? 접수 창구 뒤에 계단이 있고, 계단 끝에 금고가 있다.' },
  floorIn: {
    rival: [['궤짝마다 같은 도장이 찍혀 있다. 이 바닥에서 지운 이름들이 저 안에 들었다.', '화투판이 엎어져 있다. 판돈은 아직 바닥에 있다.', '담배 연기가 천장에 낮게 깔려 있다. 방금까지 누가 웃고 있었다.'], ['두목의 책상에서 시가가 아직 타고 있다.', '금고 문이 반쯤 열려 있다. 닫을 틈도 없었던 모양이다.', '창문 블라인드 사이로 거리가 내려다보인다. 여기서 이 구역을 굴렸다.']],
    casino: [['초록 천 위에 공이 멈춰 있다. 아무도 치지 않는다. 다들 아래를 지키는 중이다.', '계산대 밑에 쇠파이프가 줄지어 있다. 당구장에 이렇게 많은 쇠파이프는 필요 없다.', '구석 계단에서 칩 쌓는 소리가 올라온다.'], ['칩이 부딪히는 소리, 누군가의 한숨, 룰렛 공이 도는 소리.', '붉은 융단에 술이 엎질러져 있다. 아무도 닦지 않는다.', '창살 너머에서 지배인이 계산기를 두드리고 있다. 손이 떨린다.']],
    loan: [['벽마다 "당일 대출 · 무직자 환영"이 붙어 있다. 아래쪽에 아주 작은 글씨가 있다.', '번호표가 바닥에 흩어져 있다. 대부분 다시 오지 못한 번호다.', '창구 유리에 손바닥 자국이 많다. 다들 무언가를 빌었다.'], ['장부 냄새. 잉크와 땀과 오래된 종이.', '금고문의 다이얼이 천천히 식고 있다. 아까 누가 돌렸다.', '서가마다 이름이 꽂혀 있다. 이름 하나가 한 집이다.']],
  },
  title: { grunt: '행동대원', gunman: '총잡이', bat: '해결사', bouncer: '문지기', dealer: '딜러', bruiser: '도끼잡이', enforcer: '수금 해결사', pitboss: '판 관리자', boss: '두목' },
  bark: {
    grunt: ['어디서 굴러온 놈이야?', '장부회? 장부째 찢어 주지.', '형님들 부르기 전에 꺼져.', '여기가 어딘 줄 알고 들어와!', '(칼을 고쳐 쥔다)'],
    gunman: ['손 들어. 아니, 들지 마. 쏘는 게 편하니까.', '탄창 하나면 충분해.', '엎드려!', '창문 쪽으로 몰아!'],
    bat: ['한 대면 끝나.', '뼈 맞추는 값은 받는다.', '어이, 이쪽이야!', '(방망이로 바닥을 두드린다)'],
    bouncer: ['회원제다. 넌 회원 아니고.', '영업 끝났습니다. 영원히요.', '뒤로 돌아서 나가.', '여기서부터는 못 지나가.'],
    dealer: ['패 섞는 손으로도 사람은 찌를 수 있어.', '오늘 판은 끝났어요!', '(칩을 쓸어 담고 칼을 꺼낸다)', '하우스는 안 져.'],
    bruiser: ['몇 토막으로 나가고 싶냐.', '(도끼날을 손톱으로 튕긴다)', '덩치만큼 느릴 거라고 생각했지?'],
    enforcer: ['빚진 건 다 받아. 목숨으로라도.', '이자는 오늘부터 붙는다.', '금고 근처엔 아무도 못 와.', '장부에 이름 하나 더 쓰지 뭐.'],
    pitboss: ['판을 깬 값은 비싸.', '지배인님 근처엔 못 가.', '하우스 규칙이다. 들어온 놈은 빈손으로 나간다.'],
    boss: ['장부회가 이제 남의 집 안방까지 들어오나.', '여기까지 온 건 칭찬해 주지. 거기까지다.', '내 구역에서 내 사람을 눕혀?', '나를 눕혀도 이 바닥은 안 바뀐다.'],
  },
  spot: ['저기 있다!', '누구야!', '침입자다!', '문 잠가!', '다 나와!'],
  floorClear: '이 층은 조용해졌다.',
  rivalDone: ['…사무실이 조용해졌다. 두목의 시가만 혼자 타들어 간다.', '오늘부터 이 구역의 장부는 하나다.'],
  rivalToast: '경쟁 사무실 정리 — 의뢰 완료',
  mgrName: '지배인', mgrSub: '판의 돈을 세는 사람',
  mgrWait: ['(창살 너머로 소리친다) 다 덤벼! 저놈 하나 못 막으면 너희 몫도 없어!', '오, 오지 마. 아직 우리 애들이 있어…'],
  mgrTalk: ['(계산기를 내려놓는다) …알았어. 알았다고. 손은 보이는 데 둘게.', '이 판, 내 것도 아니야. 나도 위에다 바치는 사람이었어.', '권리증은 금고에 있어. 이 바닥에선 종이 한 장이면 주인이 바뀌지.', '서명하면 돼? 이름 하나 쓰고 나는 오늘 밤 이 도시를 뜰게.'],
  mgrSign: '권리증에 서명하게 한다', mgrLater: '조금 있다가',
  mgrDone: ['(떨리는 손으로 서명한다) …이제 너희 판이야.', '하우스는 안 진다고? 하우스도 주인이 바뀌면 지더라.'],
  mgrAfter: '(지배인의 자리가 비어 있다. 창살 너머 칩만 반짝인다.)',
  casinoToast: '도박장 권리증 확보 — 의뢰 완료',
  vaultAsk: '금고 다이얼을 돌린다', vaultBusy: ['아직 덤비는 놈이 있다. 다이얼을 돌릴 틈이 없다.', '등 뒤에 칼이 있는데 금고를 열 수는 없다.'],
  vaultCrack: ['(딸깍… 딸깍… 딸깍.)', '(묵직한 문이 숨을 내쉬듯 열린다.)'],
  vaultCash: '금고 속 현금 — {p}',
  ledgerQ: '선반 가득 채무 장부. 이름과 주소와 빚이 적혀 있다. 이걸 어떻게 할까.',
  ledgerBoss: '채무 장부를 보스에게 가져간다', ledgerBurn: '채무 장부를 불태운다 (빚진 사람들이 풀려난다)',
  burnLines: ['(장부가 한 권씩 불에 말린다. 이름들이 재가 되어 날아오른다.)', '보스는 반만 주겠지. 그래도 오늘 밤, 몇 집은 불을 켜고 잘 것이다.'],
  bossLines: ['(장부를 가방에 넣는다. 무게가 이름들만큼 무겁다.)', '이제 이 빚은 장부회가 받는다. 받는 사람이 바뀌었을 뿐이다.'],
  vaultAfter: '(금고는 비어 있다. 다이얼만 아직 따뜻하다.)',
  loanToast: '사채 사무실 털이 — 의뢰 완료', loanBurnToast: '채무 장부를 태웠다 — 의뢰 완료 (보수 절반) · 선업',
  sms: {
    rival: ['{area}의 {shop}. 우리 구역에 자꾸 발을 들인다. 사무실째 정리해. 두목까지. {due} 안에. 보수 {pay}.', '{shop}이(가) 선을 넘었다. {area} 사무실, 1층부터 2층까지 하나도 세워 두지 마. {due}. {pay}.'],
    casino: ['{area}의 {shop}. 간판은 당구장이고 진짜 판은 지하다. 지배인한테서 권리증을 받아 와. {due} 안에. {pay}.', '{shop} 지하 판을 우리 것으로. 문지기는 알아서 하고, 지배인은 살려서 서명시켜. {due}. {pay}.'],
    loan: ['{area}의 {shop}. 남의 구역에서 이자를 뜯는다. 2층 금고를 털고 채무 장부를 가져와. {due} 안에. {pay}.', '{shop} 금고. 돈은 네 몫이 조금, 장부는 우리 몫. {due}. {pay}.'],
  },
  ack: {
    rival: ['좋다. 두목 얼굴은 문자로 보낼 필요 없겠지. 제일 큰 책상 뒤에 있으니까.', '조용히 들어가서 시끄럽게 끝내.'],
    casino: ['지배인은 죽이지 마. 죽은 놈은 서명을 못 해.', '판은 깨지 말고 주인만 바꿔.'],
    loan: ['금고 다이얼은 앞이 다 조용해야 돌아간다. 명심해.', '장부는 꼭 가져와. 돈은 네가 알아서 챙기고.'],
  },
  gone: '(빈 건물이다. 문은 다시 닫혔다.)', plateTail: '',
};
const TH: TxMi = {
  kind: { rival: 'บุกออฟฟิศคู่แข่ง', casino: 'ยึดบ่อนพนัน', loan: 'ปล้นออฟฟิศเงินกู้นอกระบบ' },
  fronts: { rival: ['บริษัทงูสิงดำ', 'เกล็ดครามเทรดดิ้ง', 'สมอดำพาณิชย์', 'เขี้ยวขาวขนส่ง'], casino: ['ลูกขาวลูกเดียวสนุกเกอร์', 'ผงชอล์กสนุกเกอร์คลับ', 'ลูกที่แปดสนุกเกอร์'], loan: ['จันทร์ยิ้มแคปปิตอล', 'กระเป๋าเหรียญไฟแนนซ์', 'น้ำตาเทียนสินเชื่อ'] },
  floors: { rival: ['ออฟฟิศโกดังชั้น 1', 'ห้องหัวหน้าชั้น 2'], casino: ['ห้องสนุกเกอร์ชั้น 1', 'บ่อนใต้ดิน'], loan: ['เคาน์เตอร์ชั้น 1', 'ห้องตู้เซฟชั้น 2'] },
  enterAsk: { rival: 'จะเข้าไปใน {shop} ไหม ข้างในคนของแก๊งนั้นอยู่กันครบ เข้าไปคนเดียวก็ต้องออกมาคนเดียว', casino: 'จะเข้าไปใน {shop} ไหม ห้องสนุกเกอร์เป็นแค่ป้าย วงจริงอยู่ใต้ดิน', loan: 'จะเข้าไปใน {shop} ไหม หลังเคาน์เตอร์มีบันได ปลายบันไดมีตู้เซฟ' },
  floorIn: {
    rival: [['ลังทุกใบประทับตราเดียวกัน ชื่อที่ถูกลบจากวงการอยู่ในนั้น', 'วงไพ่คว่ำอยู่ เงินเดิมพันยังกองอยู่บนพื้น', 'ควันบุหรี่ลอยต่ำใต้เพดาน เมื่อกี้ยังมีคนหัวเราะอยู่เลย'], ['ซิการ์บนโต๊ะหัวหน้ายังติดไฟอยู่', 'ประตูตู้เซฟเปิดค้างครึ่งหนึ่ง คงไม่ทันได้ปิด', 'มองลอดมู่ลี่ลงไปเห็นถนน พวกนี้คุมย่านนี้จากตรงนี้']],
    casino: [['ลูกหยุดนิ่งบนผ้าสีเขียว ไม่มีใครเล่น ทุกคนเฝ้าข้างล่างอยู่', 'ใต้เคาน์เตอร์มีท่อเหล็กเรียงเป็นแถว ห้องสนุกเกอร์ไม่ต้องใช้ท่อเหล็กมากขนาดนี้', 'จากบันไดมุมห้องได้ยินเสียงชิปถูกวางซ้อนขึ้นมา'], ['เสียงชิปกระทบกัน เสียงถอนหายใจของใครบางคน เสียงลูกรูเล็ตต์หมุน', 'เหล้าหกบนพรมแดง ไม่มีใครเช็ด', 'หลังลูกกรง ผู้จัดการกดเครื่องคิดเลขอยู่ มือสั่น']],
    loan: [['ผนังทุกด้านติดป้าย "กู้ด่วนได้ในวัน ไม่มีงานก็กู้ได้" ด้านล่างมีตัวหนังสือเล็กมาก', 'บัตรคิวกระจายบนพื้น ส่วนใหญ่เป็นเลขที่ไม่ได้กลับมาอีก', 'กระจกเคาน์เตอร์มีรอยฝ่ามือเต็มไปหมด ทุกคนมาขอยืมอะไรบางอย่าง'], ['กลิ่นสมุดบัญชี หมึก เหงื่อ และกระดาษเก่า', 'หน้าปัดตู้เซฟค่อย ๆ เย็นลง เมื่อกี้มีคนหมุน', 'ชั้นหนังสือแต่ละชั้นเสียบชื่อคนไว้ ชื่อหนึ่งคือบ้านหนึ่งหลัง']],
  },
  title: { grunt: 'ลูกน้องแนวหน้า', gunman: 'มือปืน', bat: 'คนเคลียร์งาน', bouncer: 'คนเฝ้าประตู', dealer: 'ดีลเลอร์', bruiser: 'มือขวาน', enforcer: 'คนทวงหนี้', pitboss: 'คนคุมวง', boss: 'หัวหน้าแก๊ง' },
  bark: {
    grunt: ['หลงมาจากไหนวะ', 'สมุดดำเหรอ เดี๋ยวฉีกทั้งเล่มเลย', 'ไสหัวไปก่อนที่พี่ ๆ จะมา', 'รู้ไหมว่าที่นี่ที่ไหน', '(กระชับมีดในมือ)'],
    gunman: ['ยกมือขึ้น ไม่ต้องก็ได้ ยิงง่ายกว่า', 'แม็กเดียวก็พอ', 'หมอบลง!', 'ต้อนไปทางหน้าต่าง!'],
    bat: ['ทีเดียวจบ', 'ค่าต่อกระดูกเก็บด้วยนะ', 'เฮ้ ทางนี้!', '(เคาะไม้กับพื้น)'],
    bouncer: ['ที่นี่สำหรับสมาชิก แกไม่ใช่', 'ปิดร้านแล้วครับ ตลอดไป', 'หันหลังแล้วออกไป', 'เลยจากตรงนี้ไปไม่ได้'],
    dealer: ['มือที่สับไพ่ก็แทงคนได้นะ', 'วันนี้ปิดวงแล้วค่ะ!', '(กวาดชิปแล้วชักมีดออกมา)', 'เจ้ามือไม่เคยแพ้'],
    bruiser: ['อยากออกไปกี่ท่อนดี', '(ดีดคมขวานด้วยเล็บ)', 'นึกว่าตัวใหญ่แล้วจะช้าเหรอ'],
    enforcer: ['หนี้เท่าไหร่ก็ทวงคืน ด้วยชีวิตก็ได้', 'ดอกเบี้ยเริ่มนับวันนี้', 'ไม่มีใครเข้าใกล้ตู้เซฟได้', 'เพิ่มชื่ออีกชื่อในบัญชีก็แค่นั้น'],
    pitboss: ['ค่าล้มวงแพงนะ', 'เข้าใกล้ผู้จัดการไม่ได้', 'กฎของบ่อน เข้ามาแล้วออกไปมือเปล่า'],
    boss: ['สมุดดำบุกถึงห้องนอนคนอื่นแล้วเหรอ', 'มาถึงนี่ได้ก็นับถือ แต่จบแค่นี้', 'มาล้มคนของฉันในเขตของฉัน?', 'ล้มฉันได้ วงการนี้ก็ไม่เปลี่ยน'],
  },
  spot: ['อยู่นั่น!', 'ใครน่ะ!', 'มีคนบุก!', 'ล็อกประตู!', 'ออกมาให้หมด!'],
  floorClear: 'ชั้นนี้เงียบแล้ว',
  rivalDone: ['…ออฟฟิศเงียบลง มีแต่ซิการ์ของหัวหน้าที่ยังไหม้อยู่', 'ตั้งแต่วันนี้ ย่านนี้มีสมุดบัญชีเล่มเดียว'],
  rivalToast: 'เคลียร์ออฟฟิศคู่แข่ง — งานสำเร็จ',
  mgrName: 'ผู้จัดการ', mgrSub: 'คนนับเงินของวง',
  mgrWait: ['(ตะโกนจากหลังลูกกรง) รุมมันเข้าไป! กันมันคนเดียวไม่ได้ ส่วนแบ่งพวกแกก็ไม่มี!', 'อะ อย่าเข้ามา ลูกน้องฉันยังอยู่…'],
  mgrTalk: ['(วางเครื่องคิดเลข) …ก็ได้ ก็ได้ ฉันจะวางมือให้เห็น', 'วงนี้ไม่ใช่ของฉันหรอก ฉันก็แค่ส่งส่วยขึ้นไปข้างบน', 'โฉนดอยู่ในตู้เซฟ ในวงการนี้ กระดาษแผ่นเดียวก็เปลี่ยนเจ้าของได้', 'เซ็นก็พอใช่ไหม เขียนชื่อเดียว แล้วคืนนี้ฉันจะหนีออกจากเมืองนี้'],
  mgrSign: 'ให้เขาเซ็นโฉนด', mgrLater: 'เดี๋ยวก่อน',
  mgrDone: ['(เซ็นด้วยมือที่สั่น) …ตอนนี้วงเป็นของพวกแกแล้ว', 'เจ้ามือไม่เคยแพ้เหรอ พอเปลี่ยนเจ้าของ เจ้ามือก็แพ้ได้'],
  mgrAfter: '(ที่นั่งผู้จัดการว่างเปล่า มีแต่ชิปที่วาวอยู่หลังลูกกรง)',
  casinoToast: 'ได้โฉนดบ่อนมาแล้ว — งานสำเร็จ',
  vaultAsk: 'หมุนหน้าปัดตู้เซฟ', vaultBusy: ['ยังมีคนสู้อยู่ ไม่มีจังหวะหมุนหน้าปัด', 'มีมีดอยู่ข้างหลัง จะเปิดตู้เซฟไม่ได้'],
  vaultCrack: ['(กริ๊ก… กริ๊ก… กริ๊ก)', '(ประตูหนักอึ้งเปิดออกเหมือนถอนหายใจ)'],
  vaultCash: 'เงินสดในตู้เซฟ — {p}',
  ledgerQ: 'ชั้นเต็มไปด้วยบัญชีลูกหนี้ มีชื่อ ที่อยู่ และยอดหนี้ จะทำยังไงกับมันดี',
  ledgerBoss: 'เอาบัญชีลูกหนี้ไปให้บอส', ledgerBurn: 'เผาบัญชีลูกหนี้ทิ้ง (ลูกหนี้จะเป็นอิสระ)',
  burnLines: ['(บัญชีม้วนตัวในไฟทีละเล่ม ชื่อคนกลายเป็นเถ้าลอยขึ้นไป)', 'บอสคงให้แค่ครึ่ง แต่คืนนี้ หลายบ้านคงได้เปิดไฟนอน'],
  bossLines: ['(ยัดบัญชีใส่กระเป๋า หนักเท่าน้ำหนักของชื่อพวกนั้น)', 'ต่อจากนี้หนี้พวกนี้สมุดดำจะทวงเอง แค่เปลี่ยนคนทวง'],
  vaultAfter: '(ตู้เซฟว่างเปล่า มีแต่หน้าปัดที่ยังอุ่นอยู่)',
  loanToast: 'ปล้นออฟฟิศเงินกู้ — งานสำเร็จ', loanBurnToast: 'เผาบัญชีลูกหนี้แล้ว — งานสำเร็จ (ค่าจ้างครึ่งเดียว) · ความดี',
  sms: {
    rival: ['{shop} ที่{area} ล้ำเขตเราบ่อยไป เคลียร์ทั้งออฟฟิศ รวมหัวหน้าด้วย ภายใน {due} ค่าจ้าง {pay}', '{shop} ข้ามเส้นแล้ว ออฟฟิศที่{area} ชั้น 1 ถึงชั้น 2 อย่าให้เหลือใครยืน {due} {pay}'],
    casino: ['{shop} ที่{area} ป้ายเป็นห้องสนุกเกอร์ วงจริงอยู่ใต้ดิน เอาโฉนดจากผู้จัดการมา ภายใน {due} {pay}', 'เอาวงใต้ดินของ {shop} มาเป็นของเรา คนเฝ้าประตูจัดการเอง ผู้จัดการต้องรอดไว้เซ็น {due} {pay}'],
    loan: ['{shop} ที่{area} มาเก็บดอกในเขตคนอื่น ปล้นตู้เซฟชั้น 2 แล้วเอาบัญชีลูกหนี้มา ภายใน {due} {pay}', 'ตู้เซฟของ {shop} เงินเป็นส่วนแกนิดหน่อย บัญชีเป็นส่วนเรา {due} {pay}'],
  },
  ack: {
    rival: ['ดี หน้าหัวหน้าไม่ต้องส่งไปหรอก มันอยู่หลังโต๊ะตัวใหญ่ที่สุด', 'เข้าไปเงียบ ๆ แล้วจบให้ดัง'],
    casino: ['อย่าฆ่าผู้จัดการ ศพเซ็นชื่อไม่ได้', 'อย่าล้มวง เปลี่ยนแค่เจ้าของ'],
    loan: ['หน้าปัดตู้เซฟจะหมุนได้ก็ต่อเมื่อข้างหน้าเงียบหมด จำไว้', 'บัญชีต้องเอามาให้ได้ เงินแกก็หยิบไปเอง'],
  },
  gone: '(เป็นตึกว่าง ประตูปิดลงอีกครั้งแล้ว)', plateTail: '',
};
const EN: TxMi = {
  kind: { rival: 'Rival office raid', casino: 'Gambling den takeover', loan: 'Loan shark office heist' },
  fronts: { rival: ['Black Ratsnake Trading', 'Blue Scale Imports', 'Black Anchor Goods', 'White Fang Shipping'], casino: ['One White Ball Billiards', 'Chalk Dust Billiards Club', 'The Eighth Ball Billiards'], loan: ['Laughing Moon Capital', 'Coin Purse Finance', 'Candle Drip Lending'] },
  floors: { rival: ['1F warehouse office', '2F boss’s office'], casino: ['1F pool hall', 'Basement casino'], loan: ['1F front counter', '2F vault room'] },
  enterAsk: { rival: 'Go into {shop}? Their whole crew is inside. Walk in alone, and you walk out alone.', casino: 'Go into {shop}? The pool hall is just the sign. The real table runs downstairs.', loan: 'Go into {shop}? Behind the counter there’s a staircase, and at the top of it, a vault.' },
  floorIn: {
    rival: [['Every crate bears the same stamp. Names this trade erased are packed inside.', 'A card game, flipped over. The pot is still on the floor.', 'Cigarette smoke hangs low under the ceiling. Someone was laughing a moment ago.'], ['A cigar is still burning on the boss’s desk.', 'The safe hangs half open. No time to shut it, apparently.', 'Through the blinds you can see the street. They ran this block from here.']],
    casino: [['A ball sits still on the green felt. Nobody plays. Everyone’s guarding downstairs.', 'Steel pipes lined up under the counter. A pool hall doesn’t need this many pipes.', 'From the corner stairs comes the clack of chips being stacked.'], ['Chips clicking, someone sighing, a roulette ball spinning.', 'Liquor spilled on the red carpet. Nobody wipes it up.', 'Behind the bars the manager punches a calculator. His hands shake.']],
    loan: [['Every wall says “Same-day loans · Jobless welcome.” The fine print is very small.', 'Queue tickets scattered on the floor. Mostly numbers that never came back.', 'Palm prints all over the counter glass. Everyone came to borrow something.'], ['The smell of ledgers. Ink, sweat, and old paper.', 'The vault dial is slowly cooling. Someone was turning it just now.', 'Every shelf holds names. One name, one household.']],
  },
  title: { grunt: 'Soldier', gunman: 'Gunman', bat: 'Fixer', bouncer: 'Doorman', dealer: 'Dealer', bruiser: 'Axe man', enforcer: 'Debt enforcer', pitboss: 'Pit boss', boss: 'Boss' },
  bark: {
    grunt: ['Where’d you crawl in from?', 'The Ledger? I’ll tear the whole book.', 'Get lost before I call the big guys.', 'You know whose place this is?', '(Tightens his grip on the knife)'],
    gunman: ['Hands up. Or don’t. Shooting’s easier.', 'One mag’s plenty.', 'Get down!', 'Push him to the window!'],
    bat: ['One swing and you’re done.', 'Setting bones costs extra.', 'Hey, over here!', '(Taps the bat against the floor)'],
    bouncer: ['Members only. You’re not one.', 'We’re closed. For good.', 'Turn around and walk out.', 'Nobody gets past this point.'],
    dealer: ['Hands that shuffle can stab too.', 'Table’s closed for tonight!', '(Sweeps up the chips and draws a knife)', 'The house never loses.'],
    bruiser: ['How many pieces you want to leave in?', '(Flicks the axe blade with a fingernail)', 'Thought big meant slow?'],
    enforcer: ['A debt gets paid. In blood if it has to.', 'Interest starts today.', 'Nobody gets near the vault.', 'One more name in the book, then.'],
    pitboss: ['Breaking the table costs you.', 'You don’t get near the manager.', 'House rules: whoever walks in walks out empty.'],
    boss: ['So the Ledger barges into other people’s homes now.', 'Getting this far earns you some respect. That’s where it ends.', 'You drop my people on my turf?', 'Drop me and this trade still won’t change.'],
  },
  spot: ['There he is!', 'Who’s that!', 'Intruder!', 'Lock the door!', 'Everybody out here!'],
  floorClear: 'This floor has gone quiet.',
  rivalDone: ['…The office goes quiet. Only the boss’s cigar keeps burning.', 'From today, this block keeps one ledger.'],
  rivalToast: 'Rival office cleared — job done',
  mgrName: 'Manager', mgrSub: 'The one who counts the table’s money',
  mgrWait: ['(Shouting from behind the bars) Get him, all of you! Can’t stop one guy, you get no cut!', 'D-don’t come closer. My boys are still here…'],
  mgrTalk: ['(Puts the calculator down) …Okay. Okay. My hands stay where you can see them.', 'This table isn’t even mine. I just paid up the line.', 'The deed’s in the safe. In this trade, one sheet of paper changes the owner.', 'I just sign, right? One name, and I leave this city tonight.'],
  mgrSign: 'Make him sign the deed', mgrLater: 'In a moment',
  mgrDone: ['(Signs with a shaking hand) …It’s your table now.', 'The house never loses? Change the owner and even the house loses.'],
  mgrAfter: '(The manager’s seat is empty. Only the chips glint behind the bars.)',
  casinoToast: 'Gambling den deed secured — job done',
  vaultAsk: 'Turn the vault dial', vaultBusy: ['Someone’s still fighting. No time to work the dial.', 'Can’t crack a vault with a knife at your back.'],
  vaultCrack: ['(Click… click… click.)', '(The heavy door opens like an exhale.)'],
  vaultCash: 'Cash in the vault — {p}',
  ledgerQ: 'Shelves full of debt ledgers. Names, addresses, amounts owed. What do you do with them?',
  ledgerBoss: 'Take the debt ledgers to the boss', ledgerBurn: 'Burn the debt ledgers (the debtors go free)',
  burnLines: ['(The ledgers curl in the fire one by one. Names rise as ash.)', 'The boss will pay half, at most. Still, tonight a few homes will sleep with the lights on.'],
  bossLines: ['(You stuff the ledgers into a bag. They weigh as much as the names.)', 'Now the Ledger collects these debts. Only the collector changed.'],
  vaultAfter: '(The vault is empty. Only the dial is still warm.)',
  loanToast: 'Loan shark office hit — job done', loanBurnToast: 'Debt ledgers burned — job done (half pay) · good karma',
  sms: {
    rival: ['{shop} in {area}. They keep stepping on our turf. Clear the whole office, boss included. Within {due}. Pay {pay}.', '{shop} crossed the line. The {area} office, 1F to 2F — leave nobody standing. {due}. {pay}.'],
    casino: ['{shop} in {area}. The sign says pool hall; the real table is downstairs. Get the deed from the manager. Within {due}. {pay}.', 'Make the basement table at {shop} ours. Handle the doormen, keep the manager alive to sign. {due}. {pay}.'],
    loan: ['{shop} in {area}. They squeeze interest on someone else’s turf. Hit the 2F vault and bring the debt ledgers. Within {due}. {pay}.', 'The vault at {shop}. A little cash for you, the ledgers for us. {due}. {pay}.'],
  },
  ack: {
    rival: ['Good. No need to text you the boss’s face. He’s behind the biggest desk.', 'Go in quiet, finish loud.'],
    casino: ['Don’t kill the manager. Dead men don’t sign.', 'Don’t break the table. Just change the owner.'],
    loan: ['The vault dial only turns once the room in front of it is quiet. Remember that.', 'Bring the ledgers, whatever happens. The money, take what you like.'],
  },
  gone: '(An empty building. The door has shut again.)', plateTail: '',
};
export const XMI: Record<Lang, TxMi> = { ko: KO, th: TH, en: EN };

// ───────── 287차 가구 ─────────
/** 가구가 h보다 위로 그리는 높이 (캔버스 여유) */
export const EXTRA287: Record<string, number> = { pooltable: 8, cuerack: 6, pokertable: 10, roulette: 14, cashcage: 10, slotmachine: 8, loanboard: 4 };
export function drawFurn287(kind: string, c: FCtx): boolean {
  const { g, P, poly, box, B3, i, j, i1, j1, h, v, night } = c;
  let sd = 31 + v * 97 + i * 13 + j * 41;
  const rr = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  const flat = (x0: number, y0: number, x2: number, y2: number, z: number, col: string, a = 1) => poly([P(x0, y0, z), P(x2, y0, z), P(x2, y2, z), P(x0, y2, z)], col, a);
  const glow = (x: number, y: number, r: number, col: string, a: number) => { g.save(); g.translate(x, y); g.scale(1, 0.5); const gr = g.createRadialGradient(0, 0, 0, 0, 0, r); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = a; g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill(); g.restore(); };
  const chip = (x: number, y: number, z: number, n: number, col: string) => { for (let q = 0; q < n; q++) { const [cx, cy] = P(x, y, z + q * 1.2); g.fillStyle = col; g.beginPath(); g.ellipse(cx, cy, 3, 1.5, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = 'rgba(255,255,255,0.55)'; g.fillRect(Math.round(cx) - 1, Math.round(cy) - 1, 2, 1); } };
  switch (kind) {
    case 'pooltable': {
      // 당구대: 굵은 다리 넷 · 짙은 나무 둘레 · 초록 천 · 여섯 구멍 · 흩어진 공 · 큐 하나 · 위에 늘어진 녹색 갓 등 (밤이면 천에 빛이 고인다)
      for (const [x, y] of [[i + 0.2, j + 0.2], [i1 - 0.35, j + 0.2], [i + 0.2, j1 - 0.35], [i1 - 0.35, j1 - 0.35]]) B3(x, y, x + 0.15, y + 0.15, 0, h - 5, '#2e1c12');
      box(i + 0.05, j + 0.05, i1 - 0.05, j1 - 0.05, h - 5, h, '#5a3420', '#46281a', '#341c12');
      flat(i + 0.22, j + 0.22, i1 - 0.22, j1 - 0.22, h + 0.1, '#1f6a42');
      flat(i + 0.3, j + 0.3, i1 - 0.3, j1 - 0.3, h + 0.15, '#26784c', 0.6);
      for (const [x, y] of [[i + 0.24, j + 0.24], [(i + i1) / 2, j + 0.2], [i1 - 0.24, j + 0.24], [i + 0.24, j1 - 0.24], [(i + i1) / 2, j1 - 0.2], [i1 - 0.24, j1 - 0.24]]) { const [hx, hy] = P(x, y, h + 0.2); g.fillStyle = '#0a0806'; g.beginPath(); g.ellipse(hx, hy, 2.6, 1.4, 0, 0, Math.PI * 2); g.fill(); }
      const cols = ['#f2f0e6', '#e8c82a', '#2a4ab8', '#c8282a', '#6a2a8a', '#e86a1a', '#1a8a3a', '#7a1a1a', '#141414'];
      for (let q = 0; q < 6 + (v % 3); q++) { const [bx, by] = P(i + 0.45 + rr() * (i1 - i - 0.9), j + 0.45 + rr() * (j1 - j - 0.9), h + 1.2); g.fillStyle = cols[(q + v) % cols.length]; g.beginPath(); g.arc(bx, by, 1.8, 0, Math.PI * 2); g.fill(); g.fillStyle = 'rgba(255,255,255,0.7)'; g.fillRect(Math.round(bx) - 1, Math.round(by) - 1, 1, 1); }
      { const [a0, b0] = P(i + 0.3, j1 - 0.5, h + 1.5), [a1, b1] = P(i1 - 0.6, j + 0.7, h + 1.5); g.strokeStyle = '#c8a46a'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(a0, b0); g.lineTo(a1, b1); g.stroke(); g.strokeStyle = '#2a1a10'; g.lineWidth = 2; g.beginPath(); g.moveTo(a0, b0); g.lineTo(a0 + (a1 - a0) * 0.3, b0 + (b1 - b0) * 0.3); g.stroke(); }
      // 갓 등 (사슬 · 초록 갓)
      { const cx = (i + i1) / 2, cy = (j + j1) / 2, [lx, ly] = P(cx, cy, 70), [tx, ty] = P(cx, cy, 98); g.strokeStyle = '#2a2a2a'; g.lineWidth = 1; g.beginPath(); g.moveTo(tx, ty); g.lineTo(lx, ly); g.stroke();
        g.fillStyle = '#1e5a3a'; g.beginPath(); g.moveTo(lx - 14, ly + 4); g.lineTo(lx - 9, ly - 2); g.lineTo(lx + 9, ly - 2); g.lineTo(lx + 14, ly + 4); g.closePath(); g.fill(); g.fillStyle = '#ffe9a8'; g.fillRect(Math.round(lx) - 12, Math.round(ly) + 3, 24, 1);
        const [fx, fy] = P(cx, cy, h); glow(fx, fy, 46, 'rgba(255,236,170,0.9)', night ? 0.34 : 0.2); }
      break;
    }
    case 'cuerack': {
      // 왼쪽 벽 큐 걸이: 나무 판 · 세워 둔 큐 여섯 · 초크 · 위 점수판(v0)
      box(i + 0.02, j + 0.05, i + 0.16, j1 - 0.05, 6, h - 8, '#5a3a22', '#46281a', '#341c12');
      const n = Math.max(3, Math.round((j1 - j) * 3));
      for (let q = 0; q < n; q++) { const y = j + 0.18 + q * ((j1 - j - 0.36) / (n - 1)); const [a0, b0] = P(i + 0.2, y, 4), [a1, b1] = P(i + 0.2, y + 0.04, h - 10); g.strokeStyle = q % 2 ? '#d8b47a' : '#c89a5a'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(a0, b0); g.lineTo(a1, b1); g.stroke(); g.fillStyle = '#2a1a10'; g.fillRect(Math.round(a0) - 1, Math.round(b0) - 10, 2, 10); }
      if (v === 0) { poly([P(i + 0.18, j + 0.1, h - 4), P(i + 0.18, j1 - 0.1, h - 4), P(i + 0.18, j1 - 0.1, h + 6), P(i + 0.18, j + 0.1, h + 6)], '#141414'); for (let q = 0; q < 2; q++) { const [sx, sy] = P(i + 0.19, j + 0.5 + q * 1.1, h + 1); g.fillStyle = '#e8c42a'; g.fillRect(Math.round(sx), Math.round(sy) - 2, 6, 4); } }
      break;
    }
    case 'pokertable': {
      // 포커 탁자: 반달 모양 짙은 나무 둘레 · 초록 천 · 칩 더미 · 펼친 카드 · 딜러 쪽 칩 통 · 위 갓 등
      for (const [x, y] of [[i + 0.35, j + 0.35], [i1 - 0.5, j + 0.35], [(i + i1) / 2 - 0.08, j1 - 0.5]]) B3(x, y, x + 0.16, y + 0.16, 0, h - 4, '#2a1a10');
      const cx = (i + i1) / 2, cy = (j + j1) / 2, rx = (i1 - i) / 2 - 0.05, ry = (j1 - j) / 2 - 0.05;
      const ring = (k: number, z: number) => { const pts: [number, number][] = []; for (let n = 0; n <= 22; n++) { const a = (n / 22) * Math.PI * 2; pts.push(P(cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k, z)); } return pts; };
      poly(ring(1, h - 4), '#341c12'); poly(ring(1, h), '#5a3420'); poly(ring(0.86, h + 0.2), '#1d6440'); poly(ring(0.62, h + 0.25), '#22704a', 0.5);
      // 딜러 칩 통 (뒤)
      box(cx - 0.6, cy - ry * 0.8, cx + 0.6, cy - ry * 0.8 + 0.25, h, h + 2, '#2a2a2a', '#1e1e1e', '#141414');
      for (let q = 0; q < 6; q++) { const [kx, ky] = P(cx - 0.5 + q * 0.2, cy - ry * 0.7, h + 2); g.fillStyle = ['#c8282a', '#2a4ab8', '#1a8a3a', '#141414', '#e8c82a', '#f2f0e6'][q]; g.fillRect(Math.round(kx) - 1, Math.round(ky) - 3, 3, 3); }
      // 칩 더미 · 카드
      const pc = ['#c8282a', '#2a4ab8', '#1a8a3a', '#e8c82a', '#141414'];
      for (let q = 0; q < 4; q++) { const a = Math.PI * (0.15 + q * 0.23); chip(cx + Math.cos(a) * rx * 0.55, cy + Math.sin(a) * ry * 0.55, h + 0.4, 2 + Math.floor(rr() * 4), pc[(q + v) % pc.length]); }
      for (let q = 0; q < 5; q++) { const x = cx - 0.5 + q * 0.22, y = cy + 0.05 + (q % 2) * 0.05; poly([P(x, y, h + 0.5), P(x + 0.16, y, h + 0.5), P(x + 0.16, y + 0.22, h + 0.5), P(x, y + 0.22, h + 0.5)], q === 2 && v % 2 ? '#c8282a' : '#f4f2ec'); }
      { const [fx, fy] = P(cx, cy, h); glow(fx, fy, 50, 'rgba(255,226,160,0.9)', night ? 0.3 : 0.18); }
      break;
    }
    case 'roulette': {
      // 룰렛 탁자: 긴 초록 판(숫자 칸 붉은 · 검은 줄) · 끝의 나무 바퀴(금빛 손잡이, 칸이 도는 듯한 붉은 · 검은 테) · 칩 몇 더미
      for (const [x, y] of [[i + 0.2, j + 0.2], [i1 - 0.35, j + 0.2], [i + 0.2, j1 - 0.35], [i1 - 0.35, j1 - 0.35]]) B3(x, y, x + 0.15, y + 0.15, 0, h - 4, '#2a1a10');
      box(i + 0.05, j + 0.05, i1 - 0.05, j1 - 0.05, h - 4, h, '#5a3420', '#46281a', '#341c12');
      flat(i + 0.18, j + 0.18, i1 - 1.3, j1 - 0.18, h + 0.1, '#1d6440');
      for (let r = 0; r < 3; r++) for (let q = 0; q < 6; q++) { const x = i + 0.25 + q * ((i1 - 1.4 - i - 0.25) / 6), y = j + 0.25 + r * ((j1 - j - 0.5) / 3); flat(x, y, x + 0.2, y + 0.4, h + 0.2, (q + r) % 2 ? '#a8202a' : '#141414'); }
      const wx = i1 - 0.7, wy = (j + j1) / 2, [ux, uy] = P(wx, wy, h + 2);
      g.fillStyle = '#4a2a16'; g.beginPath(); g.ellipse(ux, uy + 2, 18, 9, 0, 0, Math.PI * 2); g.fill();
      for (let q = 0; q < 18; q++) { const a0 = (q / 18) * Math.PI * 2, a1 = ((q + 1) / 18) * Math.PI * 2; g.fillStyle = q === 0 ? '#1a8a3a' : q % 2 ? '#a8202a' : '#141414'; g.beginPath(); g.moveTo(ux, uy); g.lineTo(ux + Math.cos(a0) * 15, uy + Math.sin(a0) * 7.5); g.lineTo(ux + Math.cos(a1) * 15, uy + Math.sin(a1) * 7.5); g.closePath(); g.fill(); }
      g.fillStyle = '#5a3a22'; g.beginPath(); g.ellipse(ux, uy, 7, 3.5, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#d9b44a'; g.fillRect(Math.round(ux) - 1, Math.round(uy) - 7, 2, 7); g.fillRect(Math.round(ux) - 4, Math.round(uy) - 7, 8, 1);
      { const a = rr() * Math.PI * 2; g.fillStyle = '#f4f2ec'; g.beginPath(); g.arc(ux + Math.cos(a) * 12, uy + Math.sin(a) * 6, 1.5, 0, Math.PI * 2); g.fill(); }
      chip(i + 0.6, j + 0.6, h + 0.3, 4, '#2a4ab8'); chip(i + 1.3, j1 - 0.6, h + 0.3, 3, '#e8c82a');
      { const [fx, fy] = P((i + i1) / 2, wy, h); glow(fx, fy, 56, 'rgba(255,220,150,0.9)', night ? 0.3 : 0.18); }
      break;
    }
    case 'cashcage': {
      // 환전 창구: 짙은 나무 아랫단 · 놋쇠 창살 · 가운데 반원 창(칩 내미는 홈) · 창살 안 칩 선반 · 위에 붉은 '현금' 등
      box(i, j + 0.1, i1, j1 - 0.1, 0, 26, '#4a2a18', '#3a2012', '#2a160c');
      box(i - 0.02, j + 0.05, i1 + 0.02, j1 - 0.05, 26, 28, '#8a6a2a', '#6a5020', '#5a4018');
      const yF = j1 - 0.12;
      for (let x = i + 0.1; x <= i1 - 0.08; x += 0.18) poly([P(x, yF, 28), P(x + 0.04, yF, 28), P(x + 0.04, yF, h + 4), P(x, yF, h + 4)], '#c9a23e');
      poly([P(i, yF, h + 2), P(i1, yF, h + 2), P(i1, yF, h + 6), P(i, yF, h + 6)], '#8a6a2a');
      { const cx = (i + i1) / 2; poly([P(cx - 0.45, yF + 0.01, 28), P(cx + 0.45, yF + 0.01, 28), P(cx + 0.45, yF + 0.01, 38), P(cx - 0.45, yF + 0.01, 38)], '#0e0806'); for (let q = 0; q < 5; q++) chip(cx - 0.3 + q * 0.15, yF - 0.3, 28.5, 3 + (q % 3), ['#c8282a', '#2a4ab8', '#1a8a3a', '#e8c82a', '#141414'][q]); }
      { const cx = (i + i1) / 2, [sx, sy] = P(cx, j + 0.12, h + 22); g.fillStyle = '#1a0606'; g.fillRect(Math.round(sx) - 22, Math.round(sy) - 7, 44, 12); g.fillStyle = night ? '#ff4a3a' : '#d8382a'; g.font = '700 9px sans-serif'; g.textAlign = 'center'; g.fillText('$ ♠ ♥ ♦ ♣ $', sx, sy + 2); if (night) glow(sx, sy + 20, 40, 'rgba(255,80,60,0.9)', 0.22); }
      break;
    }
    case 'slotmachine': {
      // 슬롯머신(왼쪽 벽): 검붉은 몸 · 금빛 테 · 세 칸 창(그림) · 빛나는 윗머리 · 손잡이
      box(i + 0.08, j + 0.12, i1 - 0.15, j1 - 0.12, 0, h - 10, '#6a1418', '#4a0c10', '#3a080c');
      box(i + 0.08, j + 0.12, i1 - 0.15, j1 - 0.12, h - 10, h, '#d9b44a', '#a8822a', '#8a6a1e');
      const xF = i1 - 0.15;
      poly([P(xF + 0.01, j + 0.2, 22), P(xF + 0.01, j1 - 0.2, 22), P(xF + 0.01, j1 - 0.2, 32), P(xF + 0.01, j + 0.2, 32)], '#f4f2ec');
      const sym = ['7', '♦', '★', '♣', '◆'];
      for (let q = 0; q < 3; q++) { const [sx, sy] = P(xF + 0.02, j + 0.28 + q * 0.18, 26); g.fillStyle = q === 1 ? '#c8282a' : '#2a2a2a'; g.font = '700 6px sans-serif'; g.textAlign = 'center'; g.fillText(sym[(v + q) % sym.length], sx, sy + 2); }
      poly([P(xF + 0.01, j + 0.2, h - 8), P(xF + 0.01, j1 - 0.2, h - 8), P(xF + 0.01, j1 - 0.2, h - 1), P(xF + 0.01, j + 0.2, h - 1)], v % 2 ? '#ff6a3a' : '#ffd23a');
      { const [lx, ly] = P(xF + 0.05, j1 - 0.15, 30); g.strokeStyle = '#c8c8c8'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(lx, ly); g.lineTo(lx + 3, ly - 10); g.stroke(); g.fillStyle = '#c8282a'; g.beginPath(); g.arc(lx + 3, ly - 11, 2, 0, Math.PI * 2); g.fill(); }
      { const [gx, gy] = P(xF + 0.3, (j + j1) / 2, 0); glow(gx, gy, 26, v % 2 ? 'rgba(255,120,60,0.9)' : 'rgba(255,210,80,0.9)', night ? 0.35 : 0.2); }
      break;
    }
    case 'loanboard': {
      // 왼쪽 벽 금리판: 흰 판 · 붉은 띠 · 큰 숫자와 % · 전화번호 줄 (글은 숫자와 기호만 — 어느 나라 말로도 읽힌다)
      const xW = i + 0.1;
      poly([P(xW, j + 0.05, 14), P(xW, j1 - 0.05, 14), P(xW, j1 - 0.05, h), P(xW, j + 0.05, h)], '#f2efe6');
      poly([P(xW + 0.005, j + 0.05, h - 10), P(xW + 0.005, j1 - 0.05, h - 10), P(xW + 0.005, j1 - 0.05, h), P(xW + 0.005, j + 0.05, h)], '#c8282a');
      const txt = (y: number, z: number, s: string, size: number, col: string) => { const [tx, ty] = P(xW + 0.01, y, z); g.save(); g.translate(tx, ty); g.transform(1, -0.5, 0, 1, 0, 0); g.fillStyle = col; g.font = `800 ${size}px sans-serif`; g.textAlign = 'center'; g.fillText(s, 0, 0); g.restore(); };
      txt((j + j1) / 2, h - 2, '★ 24h ★', 7, '#fff6e0');
      txt((j + j1) / 2, h - 22, '0%', 16, '#c8282a');
      txt((j + j1) / 2, h - 36, '→ 3% / 7d', 7, '#2a2a2a');
      txt((j + j1) / 2, 20, '☎ 1588-0000', 6, '#4a4a4a');
      break;
    }
    default: return false;
  }
  return true;
}

/** 287차 벽: 종류 · 층마다 그 방을 말하는 것 — 경쟁 사무실(회사 명판 · 달력 · 블라인드 창), 당구장(초록 네온 POOL), 도박장(붉은 벽판 · 카드 무늬 네온), 사채(벽시계 · 금고실 경고 줄) */
export function drawMiWalls(c: { g: CanvasRenderingContext2D; P: (x: number, y: number, z: number) => [number, number]; poly: (pts: [number, number][], col: string, a?: number) => void; W: number; H: number; info: InteriorInfo; WALL: number; night: boolean }) {
  const { g, P, poly, W, H, info, WALL, night } = c;
  const I = info.inst as { id: string; floor: number } | undefined;
  const kind = miKindOf(I?.id), fl = I?.floor ?? 0;
  if (!kind) return;
  const onR = (x0: number, x2: number, z0: number, z1: number, col: string, a = 1) => poly([P(x0, 1, z0), P(x2, 1, z0), P(x2, 1, z1), P(x0, 1, z1)], col, a);
  const onL = (y0: number, y2: number, z0: number, z1: number, col: string, a = 1) => poly([P(1, y0, z0), P(1, y2, z0), P(1, y2, z1), P(1, y0, z1)], col, a);
  const glowAt = (x: number, y: number, r: number, col: string, a: number) => { g.save(); g.translate(x, y); g.scale(1, 0.6); const gr = g.createRadialGradient(0, 0, 0, 0, 0, r); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = a; g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill(); g.restore(); };
  const neon = (x: number, z: number, s: string, col: string, size: number) => { const [tx, ty] = P(x, 1.02, z); g.save(); g.translate(tx, ty); g.transform(1, 0.5, 0, 1, 0, 0); g.font = `800 ${size}px sans-serif`; g.textAlign = 'center'; g.shadowColor = col; g.shadowBlur = night ? 10 : 6; g.fillStyle = col; g.fillText(s, 0, 0); g.shadowBlur = 0; g.fillStyle = 'rgba(255,255,255,0.75)'; g.fillText(s, 0, 0); g.restore(); };
  // 허리 띠
  onR(1, W - 1, 30, 32, info.trim); onL(1, H - 1, 30, 32, info.trim);
  if (kind === 'rival') {
    // 블라인드 창 둘 (뒤 벽) · 회사 명판(금빛) · 벽 달력 · 담배 연기 얼룩
    for (const x0 of [8.2, 12.6]) { onR(x0, x0 + 2.4, 46, 82, '#1a1e24'); for (let z = 48; z < 80; z += 3) onR(x0 + 0.05, x0 + 2.35, z, z + 1.4, '#b8b4a8', 0.85); }
    onR(4.4, 6.6, 58, 70, '#3a2a14'); onR(4.5, 6.5, 59, 69, '#c9a23e'); onR(4.7, 6.3, 62, 66, '#5a4018', 0.8);
    onL(2.4, 3.4, 48, 66, '#f2efe6'); onL(2.4, 3.4, 62, 66, '#a8202a');
    for (let q = 0; q < 6; q++) { const x = 2 + q * 3.1, w = 1.4; onR(x, x + w, WALL - 22, WALL - 2, '#0a0806', 0.12); }
    if (fl === 1) { onR(1.2, W - 1.2, 34, 36, '#c9a23e', 0.6); onL(1.2, H - 1.2, 34, 36, '#a8822a', 0.6); } // 두목실: 금빛 몰딩
  } else if (kind === 'casino' && fl === 0) {
    // 당구장: 초록 네온 'POOL' · 맥주 광고 액자 · 큐 걸이 위 칠판 점수판은 가구가 그린다
    onR(5.2, 9.8, 58, 76, '#0c120e'); neon(7.5, 64, 'POOL', '#3aff8a', 16);
    { const [gx, gy] = P(7.5, 1.4, 60); glowAt(gx, gy, 60, 'rgba(60,255,140,0.9)', night ? 0.25 : 0.14); }
    onR(11.4, 13.2, 52, 70, '#3a2a18'); onR(11.5, 13.1, 53, 69, '#d8b040');
    onL(5.2, 7.2, 50, 68, '#3a2a18'); onL(5.3, 7.1, 51, 67, '#a8202a');
  } else if (kind === 'casino') {
    // 지하 도박장: 붉은 벨벳 벽판 · 금빛 몰딩 · 카드 무늬 네온 · 거울 액자
    for (let x = 1.4; x < W - 1.4; x += 2.2) onR(x, x + 1.9, 36, WALL - 12, '#5a1a20', 0.9);
    for (let y = 1.4; y < H - 1.4; y += 2.2) onL(y, y + 1.9, 36, WALL - 12, '#521820', 0.9);
    onR(1, W - 1, WALL - 10, WALL - 8, '#c9a23e'); onL(1, H - 1, WALL - 10, WALL - 8, '#a8822a');
    neon(4.6, 72, '♠ ♥', '#ff4a5a', 13); neon(16.4, 72, '♦ ♣', '#ff4a5a', 13);
    { const [gx, gy] = P(11, 1.6, 60); glowAt(gx, gy, 90, 'rgba(255,70,80,0.9)', night ? 0.2 : 0.12); }
  } else if (fl === 0) {
    // 사채 접수: 벽시계 · 'NO 신용조회' 같은 기호뿐인 안내 · 창구 위 번호 전광판
    { const [cx, cy] = P(15, 1.02, 74); g.fillStyle = '#2a2a2a'; g.beginPath(); g.ellipse(cx, cy, 9, 10, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#f2efe6'; g.beginPath(); g.ellipse(cx, cy, 7.5, 8.5, 0, 0, Math.PI * 2); g.fill(); g.strokeStyle = '#1a1a1a'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx - 2, cy - 5); g.moveTo(cx, cy); g.lineTo(cx + 5, cy + 1); g.stroke(); }
    onR(6.2, 9.8, 60, 70, '#0e0e10'); neon(8, 63, '0127', '#ff5a3a', 9);
    onR(10.6, 12.8, 54, 72, '#f2efe6'); onR(10.6, 12.8, 68, 72, '#2a4ab8');
  } else {
    // 금고실: 금고문 둘레 노랑 검정 경고 줄 · 천장 쪽 감시 카메라 · 쇠 창살 창
    for (let x = 5.4; x < 10.6; x += 0.5) { onR(x, x + 0.25, 4, 8, '#e8c42a'); onR(x + 0.25, x + 0.5, 4, 8, '#141414'); }
    { const [kx, ky] = P(13.5, 1.05, WALL - 16); g.fillStyle = '#2a2a2a'; g.fillRect(Math.round(kx) - 4, Math.round(ky) - 2, 8, 4); g.fillStyle = '#ff2a2a'; g.fillRect(Math.round(kx) + 2, Math.round(ky) - 1, 1, 1); }
    onL(5, 7.4, 46, 74, '#14161a'); for (let y = 5.2; y < 7.3; y += 0.4) onL(y, y + 0.08, 46, 74, '#6a6e74');
  }
}

/** 335차: 맞으면 둘레의 부하를 부르는 조장들 (인스턴스 모두) · 부르는 거리 */
export const MI_CHIEF = new Set(['enforcer', 'pitboss', 'foreman', 'trainer', 'captain', 'mate', 'redpole', 'twin', 'sergeant', 'exec', 'sawman', 'big']);
export const MI_CHIEF_R = 8;
