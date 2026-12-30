/**
 * 295차 — 도시 인스턴스의 공통 틀 (파리 납골당 · 뉴욕 사설 교도소부터)
 *   277 · 287 · 288 · 292 · 294차는 인스턴스마다 찾기 · 들어서기 · 층 · 장부 · 나오기를 따로 적었다 — 여섯째부터는 여기 하나로.
 *   한 인스턴스 = CiDef 하나 (층 그림 · 적 · 글 · 옷). main 의 ciXxx 가 문 · 층 · 장부를, world 의 ciXxx 가 적을 세운다.
 *   그 인스턴스만의 규칙(촛대 · 탐조등 …)은 '밟는 자리'(marks)와 world 의 제 함수로 붙인다.
 */
import { holeFix, holeTiles } from './stair335.ts'; // 335차 내려가는 계단
import type { Lang } from './i18n.ts';
import type { Look } from './character.ts';
import type { MonsterDef } from './hell.ts';
import { finalize, TYPES, type Zone, type Furn, type InteriorInfo } from './zone.ts';
import type { FCtx } from './furn120.ts';

export interface CiFoeDef {
  hp: number; wp: string | null; look: string; speed: number; dmg: [number, number]; rate: number; size?: number;
  /** 옷 위에 걸치는 것 (모자 따위) */ armor?: string[];
  /** 거리의 어느 무리 몸짓 · 돈으로 (없으면 mafia) */ gang?: 'guard' | 'mafia' | 'enforcer';
  /** 사람이 아닌 것 — 지옥 괴물 몸을 빌린 원혼 (277차와 같이) */ mon?: MonsterDef;
}
export interface CiMob { id: string; key: string; i: number; j: number }
/** 밟으면(r칸 안에 들면) main 의 instMark 로 가는 자리 — 촛대 · 석판 · 해골 · 감방 문 … */
export interface CiMark { id: string; i: number; j: number; r?: number }
export interface CiPlan {
  W: number; H: number; floor: string; wall: string; trim: string; furn: Furn[]; mobs: CiMob[];
  up?: { i: number; j: number }; exit: { i: number; j: number };
  marks?: CiMark[]; guests?: [number, number][];
  /** 문(아래층 계단)으로 들어선 자리 · 다음 층에서 돌아온 자리 */
  fromBelow: { i: number; j: number }; fromAbove?: { i: number; j: number };
}
/** 모든 도시 인스턴스가 갖추는 글 */
export interface CiTx {
  bldg: string; plate: string; floors: string[];
  find: string[]; findToast: string; locked: string; enterAsk: string;
  floorIn: string[][];
  title: Record<string, string>; bark: Record<string, string[]>; hurt: string[]; spot: string[];
  bossDown: string; resetNote: string; floorClear: string;
}
export interface CiDef {
  id: string; kind: string; zone: string; city: 'bkk' | 'seoul' | 'hk' | 'paris' | 'nyc' | 'dubai' | 'baba';
  floors: number; boss: string; poi: string;
  /** 빈 건물이 하나도 없는 구역(파리)에서 문을 닫아도 되는 흔한 가게 갈래 — 간판을 떼어 낸다 */ take?: string[];
  /** 346차 큰 건물에서 고른다 (백화점) · 찾은 뒤에는 문 위에 간판이 걸린다 */ big?: boolean;
  plan(floor: number): CiPlan;
  X: Record<Lang, CiTx>;
  foes: Record<string, CiFoeDef>;
  look(def: CiFoeDef, key: string, seed: number): Look;
  /** 늘 밤인 층 (창이 없는 지하 따위) */ night(floor: number): boolean;
  drawFurn(kind: string, c: FCtx): boolean;
  extra: Record<string, number>;
  drawWalls(c: CiWallCtx): void;
  /** 바닥 색 둘 · 칸마다 덧그리는 무늬 */
  floorsCol: Record<string, [string, string]>;
  drawTile?(floor: string, i: number, j: number, P: CiWallCtx['P'], poly: CiWallCtx['poly']): void;
}
export interface CiWallCtx {
  g: CanvasRenderingContext2D; P: (x: number, y: number, z: number) => [number, number];
  poly: (pts: [number, number][], col: string, a?: number) => void;
  W: number; H: number; info: InteriorInfo; WALL: number; night: boolean;
}

const TI = { walk: TYPES.indexOf('walk'), block: TYPES.indexOf('block'), void: TYPES.indexOf('void') } as const;
/** 머리 위에 매단 것 · 벽에 붙은 것은 길을 막지 않는다 (이름이 'hang'으로 시작) */
const blocks = (f: Furn) => f.kind === 'jlcell' || (f.h > 2 && !f.kind.startsWith('hang')); // 296차 감방: 바닥 그림이지만 철창 안이라 들어갈 수 없다
export function ciArrive(def: CiDef, floor: number, how: 'below' | 'above') { const p = holeFix(def.plan(floor)); return how === 'above' && p.fromAbove ? p.fromAbove : p.fromBelow; }
export function ciFloorZone(def: CiDef, floor: number, name: string, from: { b: number; out: { i: number; j: number } }, killed: Record<string, number>, on: string[] = []): Zone {
  const p = holeFix(def.plan(floor)), { W, H } = p;
  const tiles = new Uint8Array(W * H);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) tiles[j * W + i] = i === 0 || j === 0 ? TI.block : i === W - 1 || j === H - 1 ? TI.void : TI.walk;
  for (const f of p.furn) if (blocks(f)) for (let j = Math.max(0, f.j); j < f.j + f.d; j++) for (let i = f.i; i < f.i + f.w; i++) tiles[j * W + i] = TI.block;
  holeTiles(p.furn, tiles, W, TI.walk, TI.block); // 335차
  tiles[p.exit.j * W + p.exit.i] = TI.walk;
  if (p.up) tiles[p.up.j * W + p.up.i] = TI.walk;
  const info: InteriorInfo = {
    kind: def.kind, rest: false, name, floor: p.floor, wall: p.wall, trim: p.trim, exit: p.exit, furn: p.furn, from, seats: [],
    inst: { id: def.id, floor, up: p.up, marks: p.marks, on, mobs: p.mobs.filter((m) => !killed[m.id]).map((m) => ({ ...m })) },
  } as InteriorInfo;
  return finalize({ id: `in-${def.kind}-${floor}`, W, H, tiles, buildings: [], props: [], lanes: [], door: p.exit, spawn: p.fromBelow, interior: info });
}
/** 시험 · 봇: 모든 걸을 칸이 들어선 자리에서 닿는가 · 막힌 칸에 선 적 · 들어서는 두 자리에서 near칸 안의 적 */
export function ciCheck(def: CiDef, floor: number, near = 5.5): { reach: boolean; blocked: string[]; close: string[] } {
  const p = holeFix(def.plan(floor)), z = ciFloorZone(def, floor, '', { b: -1, out: { i: 0, j: 0 } }, {}), { W, H } = z, st = p.fromBelow;
  const seen = new Uint8Array(W * H), q: [number, number][] = [[st.i, st.j]]; seen[st.j * W + st.i] = 1;
  while (q.length) { const [i, j] = q.pop()!; for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= W || b >= H || seen[b * W + a] || z.tiles[b * W + a] !== TI.walk) continue; seen[b * W + a] = 1; q.push([a, b]); } }
  let reach = true;
  for (let k = 0; k < W * H; k++) if (z.tiles[k] === TI.walk && !seen[k]) reach = false;
  const spots: [string, number, number][] = [...p.mobs.map((m) => [m.id, m.i, m.j] as [string, number, number]), ...(p.guests ?? []).map(([i, j], k) => [`g${k}`, i, j] as [string, number, number])];
  const blocked = spots.filter(([, i, j]) => z.tiles[j * W + i] !== TI.walk).map((s) => s.join(':'));
  const arr = [p.fromBelow, ...(p.fromAbove ? [p.fromAbove] : [])];
  const close = p.mobs.filter((m) => arr.some((a) => Math.hypot(a.i - m.i, a.j - m.j) <= (def.foes[m.key]?.mon ? near + 0.6 : near))).map((m) => `${m.id}:${m.i}:${m.j}`);
  return { reach, blocked, close };
}
