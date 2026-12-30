/**
 * 288차 → 346차 — 방콕 '얼음 밑 링' (지하 격투장): 되풀이하는 사냥터에서 '일요일마다 열리는 이야기'로 다시 만들었다.
 *   수쿰빗 22~33 골목 안쪽, 문 · 간판 없는 낡은 건물 하나가 사실은 얼음공장 '옌짜이'다. 가까이 지나가면 바닥 밑에서 함성이 새어 나온다 — 그때부터 문이 생긴다.
 *   경기는 윤회력 일요일에만 (그 밖의 날은 철문이 닫혀 있다 · 관리자만 아무 때나).
 *   1층 얼음공장: 몸수색 — 무기는 모두 맡긴다 (나갈 때 돌려받는다 · 권투 글러브와 밧줄 권갑은 지닌다). 경호원 · 조직원도 맨손.
 *   지하 1층 연습장: 오늘의 출전 선수 하나와 연습생들 → 다 눕히면 지하 2층의 선수가 소식을 듣고 뛰어 올라온다.
 *   지하 2층 선수 대기실: 세컨드와 캠프 사람들.
 *   지하 3층 링: 계단을 내려서면 총 든 마피아 여덟이 에워싼다. "오늘 선수가 다 누웠으니 네가 뛰어라." 거절하면 거기서 끝.
 *     내기: 지갑의 돈 전부. '다섯 판을 다 이긴다' 또는 'N라운드에 죽는다' (맞히면 죽은 뒤 방콕 통장으로).
 *     진행자가 선수가 바뀐 것을 알리고, 한 사람씩 다섯 판. 쓰러진 사람은 숨이 멎을 때까지 찬다(사커킥) — 내가 쓰러져도 같다. 경호원은 줄 밖에서 본다 · 소비품은 쓸 수 있다.
 *     다 이기면 대전료 + 역배당. 관중이 환호하고 마피아가 길을 연다. 이긴 주에는 다시 뛸 수 없다.
 *   흐름은 main.ts pit… , 몸과 장면은 world.ts pit… , 새 글은 i346p.ts.
 */
import { holeFix, holeTiles, holeLand, isHole } from './stair335.ts'; // 335차 내려가는 계단
import type { Lang } from './i18n.ts';
import { finalize, TYPES, type Zone, type Furn, type InteriorInfo } from './zone.ts';
import type { FCtx } from './furn120.ts';

export const PIT_ID = 'bkkPit';
/** 얼음공장이 서는 구역 (수쿰빗 22~33 — 끌롱떠이 쪽으로 가는 골목) */
export const PIT_ZONE = 'bkk-soi20-33';
/** 층 수 (1층 얼음공장 · 지하 1층 연습장 · 지하 2층 대기실 · 지하 3층 링) */
export const PIT_FLOORS = 4;
/** 링이 있는 층 */
export const PIT_RING = 3;
/** 대전료 (바트) */
export const PIT_PURSE = 12_000;
/** 하우스 금고에서 한 번에 나가는 돈의 끝 (바트 — 건 돈을 돌려주는 것은 빼고) */
export const PIT_HOUSE = 200_000;
/** 판 사이 쉬는 동안 얼음물: 최대 체력의 이만큼 · 쉬는 시간 */
export const PIT_BREAK_HEAL = 0.12, PIT_BREAK_MS = 6_500;
/** 쓰러진 사람을 숨이 멎을 때까지 차는 수 · 이 초 안에 차지 않으면 일어난다 */
export const PIT_STOMP = 4, PIT_STOMP_CHAMP = 6, PIT_STOMP_WAIT = 9;
/** 다섯 판을 다 이기는 쪽의 배당: 다 찬 몸이면 4배 · 다칠수록 높다 (7배까지) */
export function pitOdds(hpFrac: number): number { return Math.round((4 + 3 * (1 - Math.max(0, Math.min(1, hpFrac)))) * 10) / 10; }
/** N라운드에 죽는 쪽의 배당 */
export const PIT_DIE_ODDS = [1.2, 1.5, 2, 2.8, 4.5];
/** 맞혔을 때 받는 돈 (건 돈 + 딴 돈 — 하우스 금고까지) */
export const pitPay = (stake: number, odds: number) => stake + Math.min(PIT_HOUSE, Math.round(stake * (odds - 1)));

/** 적 — 무기 · 체력 · 한 대 · 공격 간격 · 차림 */
export type PitFoeKey = 'lookout' | 'iceman' | 'shoveler' | 'pickman' | 'foreman' | 'nakmuay' | 'sparring' | 'bookie' | 'tout' | 'bouncer' | 'trainer' | 'campboy' | 'cornerman' | 'rookie' | 'veteran' | 'clincher' | 'champ' | 'star1' | 'star2' | 'boxer' | 'gunman';
export type PitLook = 'worker' | 'foreman' | 'muay' | 'bookie' | 'guard' | 'tout' | 'kru' | 'gun';
export interface PitFoeDef { hp: number; wp: string | null; look: PitLook; speed: number; dmg: [number, number]; rate: number; size?: number; kicks?: boolean; /** 무에타이 트렁크 빛 */ trunks?: string }
export const PIT_FOES: Record<PitFoeKey, PitFoeDef> = {
  // 346차: 모두 맨손이다 (몸수색은 이쪽 사람에게도 같다) — 무기를 맡긴 사람이 주먹으로 눕힐 수 있는 몸
  lookout: { hp: 380, wp: null, look: 'tout', speed: 1.04, dmg: [11, 17], rate: 0.8 },
  iceman: { hp: 420, wp: null, look: 'worker', speed: 0.96, dmg: [12, 18], rate: 0.86 },
  shoveler: { hp: 400, wp: null, look: 'worker', speed: 0.98, dmg: [12, 17], rate: 0.84 },
  pickman: { hp: 340, wp: null, look: 'worker', speed: 1.1, dmg: [10, 15], rate: 0.7 },
  foreman: { hp: 700, wp: null, look: 'foreman', speed: 0.94, dmg: [15, 22], rate: 0.84, size: 1.08 },
  nakmuay: { hp: 400, wp: null, look: 'muay', speed: 1.14, dmg: [12, 18], rate: 0.66, kicks: true, trunks: '#1e3c8a' },
  sparring: { hp: 460, wp: null, look: 'muay', speed: 1.1, dmg: [13, 20], rate: 0.66, kicks: true, trunks: '#a8262a' },
  bookie: { hp: 320, wp: null, look: 'bookie', speed: 1.04, dmg: [9, 14], rate: 0.8 },
  tout: { hp: 340, wp: null, look: 'tout', speed: 1.08, dmg: [10, 15], rate: 0.78 },
  bouncer: { hp: 520, wp: null, look: 'guard', speed: 0.98, dmg: [14, 20], rate: 0.86, size: 1.05 },
  trainer: { hp: 760, wp: null, look: 'kru', speed: 1.06, dmg: [18, 26], rate: 0.64, kicks: true, size: 1.04, trunks: '#141414' },
  campboy: { hp: 440, wp: null, look: 'muay', speed: 1.14, dmg: [13, 19], rate: 0.64, kicks: true, trunks: '#c8302e' },
  cornerman: { hp: 480, wp: null, look: 'tout', speed: 1, dmg: [13, 19], rate: 0.84, size: 1.04 },
  // 오늘의 출전 선수 둘
  star1: { hp: 850, wp: null, look: 'muay', speed: 1.16, dmg: [16, 24], rate: 0.6, kicks: true, size: 1.05, trunks: '#e0a020' },
  star2: { hp: 900, wp: null, look: 'muay', speed: 1.22, dmg: [17, 25], rate: 0.58, kicks: true, size: 1.05, trunks: '#d84a8a' },
  // 링 위의 다섯
  rookie: { hp: 800, wp: null, look: 'muay', speed: 1.18, dmg: [14, 21], rate: 0.6, kicks: true, trunks: '#2a7ad8' },
  boxer: { hp: 900, wp: null, look: 'muay', speed: 1.2, dmg: [12, 18], rate: 0.42, size: 1.04, trunks: '#e8e4da' },
  clincher: { hp: 1050, wp: null, look: 'muay', speed: 1.08, dmg: [15, 23], rate: 0.62, kicks: true, size: 1.08, trunks: '#6a2a8a' },
  veteran: { hp: 1200, wp: null, look: 'muay', speed: 1.12, dmg: [17, 25], rate: 0.58, kicks: true, size: 1.06, trunks: '#1a6a3a' },
  champ: { hp: 1700, wp: null, look: 'muay', speed: 1.24, dmg: [21, 31], rate: 0.54, kicks: true, size: 1.12, trunks: '#c9a23e' },
  // 총 든 마피아 — 거절한 사람에게
  gunman: { hp: 1400, wp: 'pistol', look: 'gun', speed: 1.1, dmg: [90, 130], rate: 1.1, size: 1.02 },
};
/** 보이면 덤비는 거리 · 한 놈이 맞으면 곁의 몇 칸까지 (287차와 같이 — 무리 하나씩) */
export const PIT_NOTICE = 5.5, PIT_ALERT = 5;

export interface PitMob { id: string; key: PitFoeKey; i: number; j: number }
interface Plan {
  W: number; H: number; floor: string; wall: string; trim: string; furn: Furn[]; mobs: PitMob[];
  up?: { i: number; j: number }; exit: { i: number; j: number }; npc?: { i: number; j: number }; counter?: { i: number; j: number };
  /** 링 위 칸 (관중이 바라보는 곳) · 관중이 서는 자리 */
  ring?: { i0: number; j0: number; i1: number; j1: number }; fans?: [number, number][];
}
const plan = (floor: number): Plan => holeFix(plan0(floor));
function plan0(floor: number): Plan {
  const furn: Furn[] = [];
  const F = (i: number, j: number, w: number, d: number, h: number, k: string, v = 0) => furn.push({ i, j, w, d, h, kind: k, v });
  const M = (pre: string, list: [PitFoeKey, number, number][]): PitMob[] => list.map(([key, i, j], n) => ({ id: `${pre}${n}`, key, i, j }));
  if (floor === 0) {
    // 1층 얼음공장: 뒤 벽 따라 소금물 탱크(나무 뚜껑 · 끌어 올린 얼음 통 · 쇠사슬 도르래) · 얼음 덩이 더미 · 오른쪽 뒤 지하로 내려가는 계단(비닐 발 뒤)
    //   가운데 얼음 분쇄기 · 왼쪽 벽 왕겨 더미(얼음을 묻어 두는) · 얼음 수레 · 바닥 저울 · 앞 오른쪽 왕겨 더미 둘
    const W = 24, H = 15;
    F(2, 1, 9, 2, 10, 'icetank');
    F(12, 1, 2, 1, 34, 'iceblocks', 0); F(14, 1, 1, 1, 26, 'iceblocks', 1);
    F(19, 1, 3, 2, 1, 'ghstair', 1);
    F(16, 5, 2, 2, 40, 'icecrusher');
    F(1, 5, 2, 3, 18, 'huskpile', 0); F(21, 8, 2, 3, 16, 'huskpile', 1);
    F(8, 7, 2, 1, 20, 'icecart');
    F(12, 9, 2, 1, 22, 'iceblocks', 2);
    F(5, 11, 1, 1, 26, 'icescale');
    F(1, 11, 1, 1, 30, 'icebucket', 1);
    // 346차: 1층에는 싸울 사람이 없다 — 문 안의 문지기 둘이 몸을 뒤지고, 인부들은 얼음만 나른다 (PIT_STAFF)
    return { W, H, floor: 'wetconc', wall: '#8a9298', trim: '#3e464c', furn, up: { i: 20, j: 2 }, exit: { i: 12, j: 13 }, mobs: [] };
  }
  if (floor === 1) {
    // 지하 1층 연습장: 뒤 왼쪽 링으로 내려가는 계단 · 뒤 오른쪽 1층으로 올라가는 계단실 · 뒤 벽 배당 칠판 · 샌드백 셋 · 파란 매트(킥 미트 · 줄넘기)
    //   타이어 · 판돈 창구(지폐 · 표 · 선풍기) · 아령 걸이 · 얼음물 양동이 · 앞 벤치 둘
    const W = 24, H = 16;
    F(2, 1, 3, 2, 1, 'ghstair', 1);
    F(19, 1, 4, 2, 96, 'ghstair', 0);
    F(9, 1, 5, 1, 64, 'oddsboard');
    F(6, 4, 1, 1, 70, 'heavybag', 0); F(9, 4, 1, 1, 70, 'heavybag', 1); F(6, 8, 1, 1, 70, 'heavybag', 2);
    F(12, 5, 5, 5, 1, 'muaymat');
    F(18, 7, 1, 1, 14, 'tirestack');
    F(14, 11, 3, 1, 22, 'betdesk');
    F(22, 9, 1, 2, 22, 'dumbrack');
    F(18, 12, 1, 1, 18, 'icebucket', 0);
    F(4, 13, 3, 1, 12, 'bench'); F(9, 13, 3, 1, 12, 'bench');
    return { W, H, floor: 'rubber', wall: '#6a5a4a', trim: '#2e241c', furn, up: { i: 3, j: 2 }, exit: { i: 20, j: 3 }, mobs: M('p1', [
      ['star1', 9, 6], ['nakmuay', 7, 6], ['nakmuay', 5, 10], ['sparring', 13, 6], ['sparring', 15, 8],
      ['bookie', 15, 13], ['tout', 11, 11], ['nakmuay', 8, 9], ['trainer', 14, 3], ['bookie', 7, 11],
    ]) };
  }
  if (floor === 2) {
    // 지하 2층 선수 대기실 (346차): 왼쪽 뒤 링으로 내려가는 계단 · 뒤 벽 사물함 줄(하나가 열려 있다) · 전구 거울(립스틱 글씨) · 냉장고 · 오늘의 대진표 · 왼쪽 벽 글러브 걸이 · 마사지 침대 둘(땀 밴 수건 · 기름병) · 붕대와 글러브가 놓인 긴 의자 둘 · 계체 저울 · 피 묻은 수건 바구니 · 샌드백
    const W = 22, H = 14;
    F(2, 1, 3, 2, 1, 'ghstair', 1);
    F(17, 1, 4, 2, 96, 'ghstair', 0);
    F(6, 1, 5, 1, 60, 'plock'); F(11, 1, 3, 1, 62, 'pmirror'); F(14, 1, 1, 1, 50, 'fridge'); F(15, 1, 1, 1, 52, 'pcard');
    F(1, 5, 1, 4, 58, 'pgloves');
    F(6, 5, 2, 1, 22, 'pbed', 0); F(6, 8, 2, 1, 22, 'pbed', 1);
    F(11, 6, 4, 1, 12, 'pxbench', 0); F(11, 9, 4, 1, 12, 'pxbench', 1);
    F(17, 7, 1, 1, 46, 'pscale'); F(9, 11, 1, 1, 18, 'pbasket'); F(17, 11, 1, 1, 70, 'heavybag', 1);
    F(1, 11, 1, 1, 18, 'icebucket', 0); F(19, 9, 1, 1, 18, 'icebucket', 1);
    return { W, H, floor: 'rubber', wall: '#5a6660', trim: '#262e2a', furn, up: { i: 3, j: 2 }, exit: { i: 18, j: 3 }, mobs: M('p2', [
      ['cornerman', 13, 5], ['campboy', 10, 7], ['campboy', 11, 4], ['cornerman', 6, 7], ['campboy', 5, 10], ['trainer', 4, 5], ['campboy', 14, 11], ['cornerman', 8, 11], ['bouncer', 3, 5],
    ]) };
  }
  // 지하 3층 링: 가운데 링(파란 캔버스 · 붉은/파란 코너 · 눈꽃 문양 · 위에 조명틀) · 기둥 넷 · 346차 네 면의 줄이 저마다 제 자리에 서서 길을 막는다
  //   (예전엔 뒤 두 줄을 바닥 그림에 그려 사람이 밟으면 바닥의 선처럼 보였고, 앞 두 줄은 그냥 지나갔다)
  //   왼쪽 벽 · 뒤 벽 나무 관중석 · 뒤 오른쪽 쩨홍의 책상(돈 상자 · 종) · 그 옆 위로 올라가는 계단실 · 코너 의자 둘
  const W = 30, H = 22, R = 10, i0 = 9, j0 = 6;
  F(1, 4, 2, 14, 20, 'bleacher', 0); F(4, 1, 13, 2, 22, 'bleacher', 1);
  F(25, 1, 4, 2, 96, 'ghstair', 0);
  F(20, 2, 3, 1, 24, 'promodesk');
  F(i0, j0, R, R, 1, 'pitring'); F(i0, j0, R, R, 3, 'ringlight');
  F(i0, j0, R, 1, 34, 'ringrope', 2); F(i0, j0, 1, R, 34, 'ringrope', 3);
  F(i0, j0, 1, 1, 44, 'ringpost', 0); F(i0 + R - 1, j0, 1, 1, 44, 'ringpost', 1); F(i0, j0 + R - 1, 1, 1, 44, 'ringpost', 2); F(i0 + R - 1, j0 + R - 1, 1, 1, 44, 'ringpost', 3);
  F(i0, j0 + R - 1, R, 1, 34, 'ringrope', 0); F(i0 + R - 1, j0, 1, R, 34, 'ringrope', 1);
  F(8, 5, 1, 1, 16, 'cornerstool', 0); F(19, 16, 1, 1, 16, 'cornerstool', 1);
  F(27, 14, 1, 1, 18, 'icebucket', 0);
  return { W, H, floor: 'pitdark', wall: '#3a3032', trim: '#181214', furn, exit: { i: 26, j: 3 }, npc: { i: 21, j: 1 }, counter: { i: 21, j: 3 },
    ring: { i0, j0, i1: i0 + R, j1: j0 + R },
    fans: [[4, 5], [5, 7], [4, 9], [5, 11], [4, 13], [5, 15], [4, 17], [7, 9], [7, 13], [6, 3], [9, 3], [11, 4], [13, 3], [15, 4], [17, 3], [8, 18], [10, 19], [12, 18], [14, 19], [16, 18], [18, 19], [20, 18], [22, 8], [23, 10], [22, 12], [23, 14], [22, 16]],
    mobs: [] };
}

/** 346차 1층의 사람들 (싸우지 않는다): 문 안 양쪽의 문지기 둘이 몸을 뒤진다 · 하나는 지하로 내려가는 계단 앞 · 인부 셋은 얼음을 나른다 */
export const PIT_STAFF: { k: 'guard' | 'worker'; i: number; j: number }[] = [{ k: 'guard', i: 10, j: 12 }, { k: 'guard', i: 14, j: 12 }, { k: 'guard', i: 17, j: 3 }, { k: 'worker', i: 6, j: 5 }, { k: 'worker', i: 10, j: 5 }, { k: 'worker', i: 5, j: 9 }];
/** 총 든 마피아가 링이 도는 동안 서는 자리 */
export const PIT_GUNS: [number, number][] = [[8, 17], [21, 5], [21, 17], [8, 4], [25, 7], [27, 9], [25, 19], [6, 19]];
/** 링 안에 서는 자리: 나(붉은 코너) · 상대(파란 코너) · 진행자(가운데) · 링 밖 내 식구들이 서는 자리 */
export const PIT_ME: [number, number] = [11, 13], PIT_FOE_AT: [number, number] = [16, 8], PIT_MC: [number, number] = [14, 11], PIT_MATES: [number, number][] = [[7, 15], [7, 11], [7, 16], [8, 19], [11, 17], [13, 17]];

/** 링 위의 다섯 판 — 한 사람씩 (아이디 'R' — 층 장부에 남지 않는다) */
export const PIT_ROUNDS: PitMob[] = (['rookie', 'boxer', 'clincher', 'veteran', 'champ'] as PitFoeKey[]).map((key, n) => ({ id: `R${n + 1}`, key, i: PIT_FOE_AT[0], j: PIT_FOE_AT[1] }));
/** 지하 2층에서 뛰어 올라오는 둘째 출전 선수 */
export const PIT_STAR2: PitMob = { id: 'p1star2', key: 'star2', i: 3, j: 4 };
/** 그 층의 적 (자리는 늘 같다 — 장부의 id와 맞는다) */
export function pitMobs(floor: number): PitMob[] { return plan(floor).mobs; }
/** 관중 자리 (링 층) */
export function pitFans(floor: number): [number, number][] { return plan(floor).fans ?? []; }
/** 들어설 자리: 다음 층으로 내려왔으면 그 층의 계단(돌아가는 칸) 곁 · 다시 올라왔으면 그 층의 '다음 층' 칸 곁 */
export function pitArrive(floor: number, dir: 'up' | 'down'): { i: number; j: number } {
  const p = plan(floor);
  const h = p.furn.find((f) => isHole(f) && f.i === (dir === 'down' && p.up ? p.up : p.exit).i); if (h) return holeLand(h); // 335차: 계단 구멍의 들머리 앞
  if (dir === 'down' && p.up) return { i: p.up.i, j: p.up.j + 1 };
  return p.exit.j >= p.H - 2 ? { i: p.exit.i, j: p.exit.j - 1 } : { i: p.exit.i, j: p.exit.j + 1 };
}
/** 인스턴스 아이디 → 얼음 밑 링인가 */
export const isPit = (id: string | undefined) => id === PIT_ID;

const TI = { walk: TYPES.indexOf('walk'), block: TYPES.indexOf('block'), void: TYPES.indexOf('void') } as const;
/** 바닥에 깐 것 · 위에 매단 것은 길을 막지 않는다 */
const NO_BLOCK = new Set(['ringlight']);
/** 한 층의 방 — 1층은 거리로 나가는 문, 지하는 '문'이 위층으로 돌아가는 계단이다 */
export function pitFloorZone(floor: number, name: string, from: { b: number; out: { i: number; j: number } }, killed: Record<string, number>, npcOn: boolean): Zone {
  const p = plan(floor), { W, H } = p;
  const tiles = new Uint8Array(W * H);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) tiles[j * W + i] = i === 0 || j === 0 ? TI.block : i === W - 1 || j === H - 1 ? TI.void : TI.walk;
  for (const f of p.furn) if (f.h > 2 && !NO_BLOCK.has(f.kind)) for (let j = Math.max(0, f.j); j < f.j + f.d; j++) for (let i = f.i; i < f.i + f.w; i++) tiles[j * W + i] = TI.block;
  holeTiles(p.furn, tiles, W, TI.walk, TI.block); // 335차
  tiles[p.exit.j * W + p.exit.i] = TI.walk;
  if (p.up) tiles[p.up.j * W + p.up.i] = TI.walk;
  const info: InteriorInfo = {
    kind: 'pit', rest: false, name, floor: p.floor, wall: p.wall, trim: p.trim,
    exit: p.exit, furn: p.furn, from, seats: [], loc: 'th',
    clerk: npcOn && p.npc ? p.npc : undefined, counter: npcOn && p.counter ? p.counter : undefined,
    inst: { id: PIT_ID, floor, up: p.up, npc: p.npc, mobs: p.mobs.filter((m) => !killed[m.id]).map((m) => ({ id: m.id, key: m.key, i: m.i, j: m.j })) },
  } as InteriorInfo;
  return finalize({ id: `in-pit-${floor}`, W, H, tiles, buildings: [], props: [], lanes: [], door: p.exit, spawn: pitArrive(floor, 'up'), interior: info });
}

// ───────── 글 ─────────
export interface TxPit {
  bldg: string; plate: string; ring: string; floors: [string, string, string, string];
  find: string[]; findToast: string; locked: string;
  floorIn: [string[], string[], string[], string[]];
  title: Record<PitFoeKey, string>;
  bark: Record<PitFoeKey, string[]>;
  spot: string[]; hurt: string[];
  floorClear: string; resetNote: string;
  champName: string;
  promoName: string; promoSub: string;
  breakToast: string; breakLines: string[];
  fanName: string; fanLook: string[]; fanTalk: string[]; cheer: string[]; roar: string[];
  wins: string;
}
const KO: TxPit = {
  bldg: '옌짜이 얼음공장', plate: '옌짜이 얼음공장', ring: '얼음 밑 링',
  floors: ['1층 얼음공장', '지하 1층 연습장', '지하 2층 선수 대기실', '지하 3층 링'],
  find: ['얼음공장 바닥 밑에서 함성이 새어 올라온다. 얼음 깨는 소리치고는 너무 사람 같다.', '발밑이 쿵, 쿵 울린다. 누가 아래층에서 사람을 샌드백처럼 치고 있다.', '셔터 틈으로 찬 김과 함께 종소리가 새어 나온다. 땡 — 그리고 수십 명의 고함.'],
  findToast: '옌짜이 얼음공장 — 지하에서 판이 열리고 있다',
  locked: '셔터가 내려져 있다. 얼음공장일 뿐이다… 아직은.',
  floorIn: [
    ['찬 김이 발목을 감는다. 얼음 냄새 밑에 땀 냄새가 섞여 있다.', '왕겨 더미 속에서 얼음 모서리가 반짝인다. 그 옆에 누가 피운 담배꽁초도.', '얼음을 사러 온 손님은 한 명도 없다. 다들 아래를 지키는 얼굴이다.', '탱크 뚜껑 밑에서 얼음이 우는 소리가 난다. 끼익, 하고 금이 가는 소리.'],
    ['샌드백이 아직 흔들린다. 방금 누가 정강이로 찼다.', '칠판에 붉은 코너, 파란 코너. 숫자가 분필 가루째 흘러내린다.', '얼음물 양동이에 붕대가 둥둥 떠 있다. 피는 이미 옅어졌다.', '연습장 벽에 낡은 포스터. 얼굴이 다 지워진 챔피언들.'],
    ['사물함 문이 하나 열려 있다. 안쪽에 아이 사진과 진통제.', '마사지 기름 냄새가 코를 찌른다. 침대 위 수건에 사람 모양으로 땀이 배어 있다.', '거울에 누가 립스틱으로 적어 놓았다. "오늘만."', '아래에서 함성이 올라온다. 바닥이 심장처럼 뛴다.'],
    ['링 위 조명만 하얗다. 나머지는 담배 연기와 사람 그림자.', '관중석이 한 박자 늦게 웃는다. 다들 나에게 돈을 걸까, 반대로 걸까 재고 있다.', '피리 소리가 어디선가 가늘게 시작된다. 아직 아무도 링에 오르지 않았다.', '링 바닥의 눈꽃 문양 위에 마른 핏자국이 별처럼 흩어져 있다.'],
  ],
  title: {
    star1: '출전 선수 쌈란', star2: '출전 선수 녹', boxer: '복서 뎃', gunman: '총 든 마피아',
    lookout: '망꾼', iceman: '얼음 인부', shoveler: '왕겨 삽꾼', pickman: '얼음송곳잡이', foreman: '공장 반장',
    nakmuay: '연습생', sparring: '스파링 파트너', bookie: '판돈꾼', tout: '삐끼', bouncer: '문지기', trainer: '크루',
    campboy: '캠프 막내', cornerman: '세컨드', rookie: '신인 파이터', veteran: '노장 파이터', clincher: '빠금 장인', champ: '챔피언 끄라이손',
  },
  bark: {
    star1: ['구경은 표 사고 위에서 해.', '오늘 저녁에 링에 서는 사람이야, 나. 비켜.', '몸 풀 상대가 필요했는데 잘됐네.', '(글러브 없는 주먹을 턱 앞에 올린다)', '네 이름은 포스터에 없던데.'],
    star2: ['쌈란을 네가 눕혔어?', '계단 뛰어 올라오니까 몸이 다 풀렸네.', '오늘 우리 둘이 받을 돈이었어!', '형을 건드리면 나도 있는 거야.', '(숨도 고르지 않고 달려든다)'],
    boxer: ['발은 안 써. 필요가 없거든.', '왼손을 봐. 보일 때는 늦지만.', '벨트 아래는 안 때려. 배웠으니까.', '(글러브를 맞부딪친다)'],
    gunman: ['손 내려.', '움직이면 표값은 못 돌려줘.', '사장님 말씀 끝날 때까지 가만있어.', '(총구를 까딱인다)'],
    lookout: ['얼음 사러 왔어? 그럼 저쪽 문이지.', '야, 아래 손님 아니래!', '표 없으면 여기서 끝이야.', '(손바닥으로 셔터를 두드린다)'],
    iceman: ['이 손으로 얼음만 깨는 줄 알지?', '한 덩이에 이십 킬로야. 너는 몇 킬로냐?', '찬물 맞고 정신 차려!', '(젖은 소매를 걷어 올린다)'],
    shoveler: ['왕겨 속에 파묻어 줄까?', '삽질은 내가 제일 잘해.', '얼음도 사람도 묻어 두면 오래 가.'],
    pickman: ['얼음 만지던 손이야. 차갑지?', '쉬익— 빠르지?', '(빈손을 허리에 문질러 닦는다)'],
    foreman: ['내 공장에서 소란 피우지 마라.', '오늘 출하는 끝났어. 너도 출하해 주지.', '반장 허락 없이는 아래로 못 내려가.', '(주먹으로 손바닥을 툭툭 친다)'],
    nakmuay: ['훅! 훅!', '크루가 보고 있어. 멋있게 쓰러져 줘.', '정강이 단련한 지 삼 년이야.', '(제자리에서 가볍게 뛴다)'],
    sparring: ['스파링은 장갑 끼고 하는 건데.', '오늘은 장갑 없이 가자.', '무릎! 무릎!', '내 차례 기다렸어.'],
    bookie: ['배당은 내가 정해.', '네 목에 얼마 걸렸는지 알아?', '현금만 받아. 이빨도 받고.', '(지폐 다발로 부채질한다)'],
    tout: ['형, 좋은 자리 있는데.', '공짜 구경은 없어.', '앞줄은 피가 튀어. 그래서 비싸.'],
    bouncer: ['초대장 보여 줘.', '여긴 회원만 내려가.', '뒤로 돌아. 한 번만 말한다.', '(손가락 마디를 하나씩 꺾는다)'],
    trainer: ['자세가 엉망이군. 가르쳐 주지.', '와이크루는 했나? 안 했으면 다치는 거야.', '내 제자들을 눕혔어? …제법이야.', '팔꿈치는 이렇게 쓰는 거다.'],
    campboy: ['끄라이손 형님 근처엔 못 가!', '캠프 밥 먹은 값은 해야지.', '형님 몸 풀 시간이야, 방해하지 마!'],
    cornerman: ['물 양동이 엎은 놈이 너야?', '세컨드도 주먹은 있다.', '형님 수건은 내가 던져. 네 건 안 던져 줘.'],
    rookie: ['데뷔전이야! 봐 줘!', '오늘 이기면 이름이 생겨.', '엄마, 보고 있어?', '(몽콘을 고쳐 쓴다)'],
    veteran: ['링에서 서른 해. 너 같은 애 많이 봤어.', '관중은 피를 좋아하지. 내 피는 이제 안 나와.', '천천히 가자. 금방 끝나.'],
    clincher: ['붙잡히면 끝이야.', '목 잡고 무릎 열 번. 셀 수 있지?', '(두 팔을 벌리고 다가온다)'],
    champ: ['(와이크루를 마치고 링 줄에 이마를 댄다) …시작하자.', '얼음은 녹아도 나는 안 녹아.', '쩨홍이 너한테 걸었대? 아니면 나한테?', '여기 서른두 번 섰고, 서른두 번 걸어 내려갔다.', '잘 봐. 이게 정강이다.'],
  },
  spot: ['누구야!', '표 없는 놈이다!', '아래 알려!', '셔터 내려!', '잡아!'],
  hurt: ['윽!', '그게 다야?', '코피 정도로 안 쓰러져.', '크루가 보고 있는데…', '아직 안 끝났어!', '(입안의 피를 뱉는다)', '다리… 다리가 안 들려.', '이 바닥은 맞으면서 배우는 거야.'],
  floorClear: '이 층은 조용해졌다.',
  resetNote: '밖에서 30분이 지나면 얼음공장은 다시 사람으로 찬다.',
  champName: '끄라이손',
  promoName: '쩨홍', promoSub: '링의 주인 · 판돈을 쥔 여자',
  breakToast: '쉬는 시간 — 얼음물 한 바가지 (체력 조금)',
  breakLines: ['(누가 등 뒤에서 얼음물을 끼얹는다. 정신이 번쩍 든다.)', '(코너 의자에 앉을 틈도 없다. 숨을 세 번 고른다.)', '(입안의 피를 뱉는다. 다음 판이다.)'],
  fanName: '관중',
  fanLook: ['땀에 젖은 셔츠 · 손에 쥔 구겨진 표. 눈은 링에서 떨어지지 않는다.', '목에 수건, 손에 지폐. 이긴 쪽이 누구든 소리를 지를 사람이다.', '맨발에 고무 슬리퍼. 링 줄보다 판돈꾼 쪽을 더 자주 본다.'],
  fanTalk: ['오늘은 누구한테 걸까. 지는 쪽이 늘 내 쪽이야.', '끄라이손 정강이 봤어? 바나나 나무를 꺾는대.', '저 사람 진짜 위에서부터 다 눕히고 왔대.', '쉿, 쩨홍이 쳐다본다.', '지난주엔 집세를 걸었어. 이번 주엔 오토바이.', '피리 소리 들으면 심장이 같이 뛰어.'],
  cheer: ['오—이!', '무릎! 무릎!', '쳐! 쳐!', '거기서 끝내!', '일어나! 일어나!', '쩨홍, 배당 바꿔!', '정강이! 정강이!', '와아아아!', '끄라이손! 끄라이손!', '아직이야, 아직!'],
  roar: ['와아아아아—!', '(지폐가 링 위로 날린다)', '말도 안 돼!', '새 챔피언이다!'],
  wins: '이 링에서 이긴 밤: {n}',
};
const TH: TxPit = {
  bldg: 'โรงน้ำแข็งเย็นใจ', plate: 'โรงน้ำแข็งเย็นใจ', ring: 'เวทีใต้น้ำแข็ง',
  floors: ['โรงน้ำแข็ง ชั้น 1', 'ห้องซ้อม ชั้นใต้ดิน 1', 'ห้องพักนักมวย ชั้นใต้ดิน 2', 'เวที ชั้นใต้ดิน 3'],
  find: ['มีเสียงเชียร์ลอดขึ้นมาจากใต้พื้นโรงน้ำแข็ง เสียงทุบน้ำแข็งไม่น่าจะเหมือนเสียงคนขนาดนี้', 'พื้นใต้เท้าสะเทือนตึก ตึก มีใครสักคนชั้นล่างกำลังเตะคนเหมือนเตะกระสอบทราย', 'ไอเย็นลอดออกมาตามร่องประตูเหล็ก พร้อมเสียงระฆัง แก๊ง — แล้วก็เสียงตะโกนเป็นสิบ'],
  findToast: 'โรงน้ำแข็งเย็นใจ — ข้างใต้กำลังเปิดบ่อน',
  locked: 'ประตูเหล็กปิดอยู่ ก็แค่โรงน้ำแข็ง… ตอนนี้นะ',
  floorIn: [
    ['ไอเย็นพันข้อเท้า ใต้กลิ่นน้ำแข็งมีกลิ่นเหงื่อปนอยู่', 'มุมน้ำแข็งโผล่วาวออกมาจากกองแกลบ ข้าง ๆ มีก้นบุหรี่ของใครสักคน', 'ไม่มีลูกค้ามาซื้อน้ำแข็งสักคน ทุกหน้าคือคนเฝ้าข้างล่าง', 'ใต้ฝาบ่อเกลือมีเสียงน้ำแข็งร้อง เอี๊ยด เสียงมันกำลังร้าว'],
    ['กระสอบทรายยังแกว่งอยู่ เมื่อกี้มีคนเพิ่งเตะด้วยหน้าแข้ง', 'บนกระดานเขียนมุมแดง มุมน้ำเงิน ตัวเลขไหลลงมากับฝุ่นชอล์ก', 'ผ้าพันมือลอยอยู่ในถังน้ำแข็ง เลือดจางไปแล้ว', 'โปสเตอร์เก่าบนผนังห้องซ้อม หน้าแชมป์ถูกลบจนเลือนหมด'],
    ['ล็อกเกอร์ใบหนึ่งเปิดค้างอยู่ ข้างในมีรูปเด็กกับยาแก้ปวด', 'กลิ่นน้ำมันมวยแสบจมูก ผ้าขนหนูบนเตียงมีรอยเหงื่อเป็นรูปคน', 'มีคนเอาลิปสติกเขียนไว้บนกระจกว่า "แค่วันนี้"', 'เสียงเชียร์ดังขึ้นมาจากข้างล่าง พื้นเต้นเหมือนหัวใจ'],
    ['มีแต่ไฟบนเวทีที่ขาวจ้า ที่เหลือคือควันบุหรี่กับเงาคน', 'อัฒจันทร์หัวเราะช้าไปจังหวะหนึ่ง ทุกคนกำลังชั่งใจว่าจะแทงข้างเราหรือข้างตรงข้าม', 'เสียงปี่ชวาเริ่มขึ้นแผ่ว ๆ ที่ไหนสักแห่ง ยังไม่มีใครขึ้นเวทีเลย', 'คราบเลือดแห้งกระจายเหมือนดาวบนลายเกล็ดหิมะกลางเวที'],
  ],
  title: {
    star1: 'นักมวยคู่เอก สำราญ', star2: 'นักมวยคู่เอก นก', boxer: 'นักชก เด็ด', gunman: 'มาเฟียถือปืน',
    lookout: 'คนดูต้นทาง', iceman: 'คนงานโรงน้ำแข็ง', shoveler: 'คนตักแกลบ', pickman: 'มือเหล็กแหลม', foreman: 'หัวหน้าคนงาน',
    nakmuay: 'นักมวยฝึกหัด', sparring: 'คู่ซ้อม', bookie: 'เซียนพนัน', tout: 'คนเชียร์แขก', bouncer: 'การ์ด', trainer: 'ครูมวย',
    campboy: 'เด็กค่าย', cornerman: 'พี่เลี้ยง', rookie: 'นักมวยหน้าใหม่', veteran: 'นักมวยรุ่นเก๋า', clincher: 'มือปล้ำ', champ: 'แชมป์ไกรสร',
  },
  bark: {
    star1: ['จะดูก็ไปซื้อตั๋วข้างบน', 'คืนนี้ข้าขึ้นเวที หลบไป', 'กำลังหาคนวอร์มพอดี', '(ยกหมัดเปล่าขึ้นมาหน้าคาง)', 'ไม่เห็นมีชื่อแกบนโปสเตอร์นี่'],
    star2: ['แกเหรอที่ล้มพี่สำราญ', 'วิ่งขึ้นบันไดมา ตัวอุ่นพอดีเลย', 'นั่นมันเงินของเราสองคนวันนี้!', 'แตะพี่ข้า ก็ต้องเจอข้า', '(พุ่งเข้ามาโดยไม่พักหายใจ)'],
    boxer: ['ข้าไม่ใช้เท้า ไม่จำเป็น', 'ดูหมัดซ้ายให้ดี ถ้าเห็นก็สายไปแล้ว', 'ใต้เข็มขัดข้าไม่ชก ข้าเรียนมา', '(กระแทกนวมเข้าหากัน)'],
    gunman: ['เอามือลง', 'ขยับเมื่อไหร่ ค่าตั๋วไม่คืนนะ', 'อยู่นิ่งๆ จนกว่าเจ๊จะพูดจบ', '(กระดิกปากกระบอกปืน)'],
    lookout: ['มาซื้อน้ำแข็งเหรอ? งั้นประตูโน้น', 'เฮ้ย คนนี้ไม่ใช่แขกข้างล่าง!', 'ไม่มีตั๋วก็จบแค่นี้', '(เอาชะแลงเคาะประตูเหล็ก)'],
    iceman: ['คิดว่าค้อนนี้ทุบแค่น้ำแข็งเหรอ?', 'ก้อนละยี่สิบกิโล แล้วแกล่ะกี่กิโล?', 'โดนน้ำเย็นแล้วตื่นซะ!', '(พาดค้อนไว้บนบ่า)'],
    shoveler: ['จะให้ฝังในกองแกลบไหม?', 'เรื่องตักนี่ข้าเก่งสุด', 'น้ำแข็งกับคน ฝังไว้แล้วอยู่ได้นาน'],
    pickman: ['เหล็กแหลมไม่ได้แทงแค่น้ำแข็งนะ', 'ฟิ้ว— เร็วไหมล่ะ?', '(หมุนเหล็กแหลมไปมาระหว่างนิ้ว)'],
    foreman: ['อย่ามาก่อเรื่องในโรงของข้า', 'วันนี้ส่งของหมดแล้ว เดี๋ยวส่งแกด้วย', 'ไม่มีหัวหน้าอนุญาต ลงไปข้างล่างไม่ได้', '(เอาประแจเคาะฝ่ามือ)'],
    nakmuay: ['ฮึ่ย! ฮึ่ย!', 'ครูดูอยู่ ล้มให้สวย ๆ หน่อย', 'แข้งข้าฝึกมาสามปีแล้ว', '(กระโดดเบา ๆ อยู่กับที่)'],
    sparring: ['ซ้อมเขาใส่นวมกันนะ', 'วันนี้ไม่ใส่นวม', 'เข่า! เข่า!', 'รอตาข้ามานานแล้ว'],
    bookie: ['ราคาต่อรองข้าเป็นคนตั้ง', 'รู้ไหมหัวแกมีคนแทงไว้เท่าไหร่?', 'รับแต่เงินสด รับฟันด้วย', '(เอาปึกแบงก์พัดตัวเอง)'],
    tout: ['พี่ ที่นั่งดี ๆ มีนะ', 'ไม่มีดูฟรี', 'แถวหน้าเลือดกระเด็น เลยแพง'],
    bouncer: ['ขอดูบัตรเชิญ', 'ข้างล่างเฉพาะสมาชิก', 'หันหลังกลับไป พูดครั้งเดียว', '(ตีไม้เบสบอลลงฝ่ามือ)'],
    trainer: ['ท่าทางเละเทะ เดี๋ยวสอนให้', 'ไหว้ครูหรือยัง? ไม่ไหว้ก็เจ็บตัว', 'ล้มลูกศิษย์ข้าได้หมดเลยเหรอ? …ไม่เลว', 'ศอกเขาใช้อย่างนี้'],
    campboy: ['อย่าเข้าใกล้พี่ไกรสร!', 'กินข้าวค่ายแล้วต้องตอบแทน', 'พี่เขากำลังวอร์ม อย่ามากวน!'],
    cornerman: ['แกใช่ไหมที่เตะถังน้ำคว่ำ?', 'พี่เลี้ยงก็มีหมัดนะ', 'ผ้าของพี่เขาข้าเป็นคนโยน ของแกข้าไม่โยนให้หรอก'],
    rookie: ['ไฟต์แรกนะ! ดูด้วย!', 'ชนะวันนี้ก็มีชื่อแล้ว', 'แม่ ดูอยู่ไหม?', '(จัดมงคลบนหัว)'],
    veteran: ['อยู่บนเวทีมาสามสิบปี เห็นเด็กอย่างแกมาเยอะ', 'คนดูชอบเลือด เลือดข้าไม่ออกแล้ว', 'ค่อย ๆ ไป เดี๋ยวก็จบ'],
    clincher: ['โดนจับเมื่อไหร่ก็จบ', 'จับคอแล้วเข่าสิบที นับเป็นไหม?', '(กางแขนเดินเข้ามา)'],
    champ: ['(ไหว้ครูเสร็จ แล้วแนบหน้าผากกับเชือกเวที) …เริ่มกันเถอะ', 'น้ำแข็งละลาย แต่ข้าไม่ละลาย', 'เจ๊หงส์แทงข้างแกเหรอ? หรือข้างข้า?', 'ขึ้นเวทีนี้สามสิบสองครั้ง เดินลงไปเองสามสิบสองครั้ง', 'ดูให้ดี นี่แหละหน้าแข้ง'],
  },
  spot: ['ใครน่ะ!', 'ไม่มีตั๋ว!', 'บอกข้างล่าง!', 'ปิดประตู!', 'จับมัน!'],
  hurt: ['อึก!', 'แค่นี้เหรอ?', 'เลือดกำเดาแค่นี้ไม่ล้มหรอก', 'ครูดูอยู่นะ…', 'ยังไม่จบ!', '(ถุยเลือดในปาก)', 'ขา… ยกขาไม่ขึ้น', 'ที่นี่เขาเรียนกันด้วยการโดนต่อย'],
  floorClear: 'ชั้นนี้เงียบแล้ว',
  resetNote: 'อยู่ข้างนอกเกิน 30 นาที โรงน้ำแข็งจะกลับมาเต็มไปด้วยคนอีก',
  champName: 'ไกรสร',
  promoName: 'เจ๊หงส์', promoSub: 'เจ้าของเวที · คนถือเงินเดิมพัน',
  breakToast: 'พักยก — น้ำแข็งหนึ่งขัน (ฟื้นพลังนิดหน่อย)',
  breakLines: ['(มีคนสาดน้ำแข็งใส่หลัง ตื่นเต็มตา)', '(ไม่มีเวลานั่งเก้าอี้มุม หายใจลึก ๆ สามที)', '(ถุยเลือดในปากทิ้ง ยกต่อไป)'],
  fanName: 'คนดู',
  fanLook: ['เสื้อชุ่มเหงื่อ มือกำตั๋วยับ ๆ ตาไม่ละจากเวที', 'ผ้าขนหนูพาดคอ มือกำแบงก์ ใครชนะก็จะตะโกนอยู่ดี', 'เท้าเปล่ากับรองเท้าแตะยาง มองทางเซียนพนันบ่อยกว่าเวที'],
  fanTalk: ['วันนี้จะแทงใครดี ข้างที่ข้าแทงแพ้ทุกที', 'เห็นแข้งไกรสรไหม? ว่ากันว่าเตะต้นกล้วยหัก', 'ได้ยินว่าคนนั้นล้มมาตั้งแต่ข้างบนเลยนะ', 'ชู่ เจ๊หงส์มองมา', 'อาทิตย์ก่อนแทงค่าเช่าบ้าน อาทิตย์นี้แทงมอไซค์', 'ได้ยินเสียงปี่ทีไรหัวใจเต้นตาม'],
  cheer: ['โอ้—เอ้!', 'เข่า! เข่า!', 'ตีเลย! ตีเลย!', 'จบตรงนั้นเลย!', 'ลุก! ลุก!', 'เจ๊ เปลี่ยนราคา!', 'แข้ง! แข้ง!', 'เฮ้ยยยย!', 'ไกรสร! ไกรสร!', 'ยัง ยังไม่จบ!'],
  roar: ['เฮ้ยยยยยย—!', '(แบงก์ปลิวขึ้นเวที)', 'เป็นไปไม่ได้!', 'แชมป์ใหม่!'],
  wins: 'คืนที่ชนะบนเวทีนี้: {n}',
};
const EN: TxPit = {
  bldg: 'Yen Jai Ice Works', plate: 'Yen Jai Ice Works', ring: 'The Ring Under the Ice',
  floors: ['Ice Works · ground floor', 'Training hall · B1', 'Fighters’ room · B2', 'The Ring · B3'],
  find: ['A roar seeps up from under the ice-works floor. Too human to be ice cracking.', 'The ground thuds under your feet. Someone downstairs is kicking a person like a heavy bag.', 'Cold mist leaks under the shutter, and with it a bell. Ding — then a few dozen voices shouting.'],
  findToast: 'Yen Jai Ice Works — something is open downstairs',
  locked: 'The shutter is down. Just an ice works… for now.',
  floorIn: [
    ['Cold mist curls round your ankles. Under the smell of ice, the smell of sweat.', 'An ice corner glints out of the rice-husk pile. Beside it, somebody’s cigarette butt.', 'Not one customer here for ice. Every face is guarding the floor below.', 'Under the tank lids the ice whines. A long creak — it’s cracking.'],
    ['The heavy bag is still swinging. Someone just kicked it with a shin.', 'Red corner, blue corner on the board. The numbers run down in chalk dust.', 'Hand wraps float in the ice bucket. The blood has already gone pale.', 'Old posters on the gym wall. Champions with their faces rubbed away.'],
    ['One locker hangs open. Inside, a child’s photo and painkillers.', 'Liniment stings the nose. The towel on the table holds the sweat-shape of a man.', 'Someone wrote on the mirror in lipstick: “Just today.”', 'A roar rises from below. The floor beats like a heart.'],
    ['Only the ring lights are white. The rest is cigarette smoke and silhouettes.', 'The stands laugh half a beat late. Everyone is weighing whether to bet on you or against you.', 'Somewhere a reed pipe starts up, thin. Nobody has climbed into the ring yet.', 'Dried blood is scattered like stars over the snowflake on the canvas.'],
  ],
  title: {
    star1: 'Samran, tonight’s fighter', star2: 'Nok, tonight’s fighter', boxer: 'Det the boxer', gunman: 'Armed mafioso',
    lookout: 'Lookout', iceman: 'Ice hauler', shoveler: 'Husk shoveler', pickman: 'Ice-pick man', foreman: 'Foreman',
    nakmuay: 'Trainee fighter', sparring: 'Sparring partner', bookie: 'Bookie', tout: 'Tout', bouncer: 'Bouncer', trainer: 'Kru',
    campboy: 'Camp boy', cornerman: 'Cornerman', rookie: 'Rookie fighter', veteran: 'Veteran fighter', clincher: 'Clinch specialist', champ: 'Champion Kraisorn',
  },
  bark: {
    star1: ['Want to watch? Buy a ticket upstairs.', 'I’m in the ring tonight. Move.', 'I needed someone to warm up on.', '(Raises bare fists to the chin)', 'Funny, I didn’t see your name on the poster.'],
    star2: ['You put Samran down?', 'Ran up the stairs. I’m warm now.', 'That was our purse tonight, his and mine!', 'Touch him and you get me too.', '(Charges without catching a breath)'],
    boxer: ['I don’t kick. Never needed to.', 'Watch the left. If you see it, it’s late.', 'Never below the belt. I was taught.', '(Knocks the gloves together)'],
    gunman: ['Hands down.', 'Move, and there’s no refund on the ticket.', 'Stay still till the boss is done talking.', '(Flicks the muzzle)'],
    lookout: ['Here for ice? That door, then.', 'Hey — this one’s not a guest!', 'No ticket, no further.', '(Rattles the shutter with a crowbar)'],
    iceman: ['Think this hammer only breaks ice?', 'Twenty kilos a block. How many are you?', 'Cold water — wake up!', '(Rests the hammer on his shoulder)'],
    shoveler: ['Want to be buried in the husk?', 'Nobody shovels like me.', 'Ice and people both keep longer buried.'],
    pickman: ['An ice pick goes into more than ice.', 'Fssst — fast, huh?', '(Spins the pick between his fingers)'],
    foreman: ['No trouble in my works.', 'Today’s delivery is done. You’re next.', 'Nobody goes down without the foreman’s say.', '(Taps the wrench against his palm)'],
    nakmuay: ['Hup! Hup!', 'Kru’s watching. Go down pretty.', 'Three years hardening these shins.', '(Bounces lightly in place)'],
    sparring: ['Sparring is supposed to be with gloves.', 'No gloves tonight.', 'Knee! Knee!', 'Been waiting for my turn.'],
    bookie: ['I set the odds.', 'Know how much is riding on your head?', 'Cash only. Teeth accepted.', '(Fans himself with a wad of notes)'],
    tout: ['Brother, I’ve got good seats.', 'No free looks.', 'Front row gets blood on it. That’s why it costs.'],
    bouncer: ['Invitation, please.', 'Members only downstairs.', 'Turn around. I say it once.', '(Smacks the bat into his palm)'],
    trainer: ['Your stance is a mess. Let me fix it.', 'Did you do your wai kru? If not, you get hurt.', 'You put down all my students? …Not bad.', 'This is how you use an elbow.'],
    campboy: ['Stay away from Kraisorn!', 'Gotta earn the camp rice.', 'He’s warming up — back off!'],
    cornerman: ['You the one who kicked over the water bucket?', 'Cornermen have fists too.', 'I throw the towel for him. Not for you.'],
    rookie: ['My debut! Watch me!', 'Win tonight and I get a name.', 'Mum, are you watching?', '(Straightens his mongkhon)'],
    veteran: ['Thirty years in the ring. I’ve seen plenty like you.', 'The crowd loves blood. Mine stopped coming years ago.', 'Let’s go slow. It’ll be quick.'],
    clincher: ['Once I grab you, it’s over.', 'Neck tie and ten knees. Can you count?', '(Comes in with arms wide)'],
    champ: ['(Finishes the wai kru and rests his forehead on the ropes) …Let’s begin.', 'Ice melts. I don’t.', 'Did Jae Hong bet on you? Or on me?', 'Thirty-two times in this ring. Thirty-two times I walked out.', 'Watch closely. This is a shin.'],
  },
  spot: ['Who’s that!', 'No ticket!', 'Tell downstairs!', 'Drop the shutter!', 'Get him!'],
  hurt: ['Ugh!', 'That all you got?', 'A nosebleed won’t drop me.', 'Kru’s watching…', 'Not done yet!', '(Spits blood)', 'My leg… can’t lift it.', 'Down here you learn by getting hit.'],
  floorClear: 'This floor has gone quiet.',
  resetNote: 'After 30 minutes outside, the ice works fills with people again.',
  champName: 'Kraisorn',
  promoName: 'Jae Hong', promoSub: 'Owner of the ring · holder of the purse',
  breakToast: 'Break — a bowl of ice water (a little HP)',
  breakLines: ['(Someone dumps ice water down your back. You snap awake.)', '(No time to sit on the stool. Three deep breaths.)', '(You spit the blood out. Next round.)'],
  fanName: 'Spectator',
  fanLook: ['Sweat-soaked shirt, a crumpled ticket in hand. Eyes never leave the ring.', 'Towel round the neck, notes in the fist. Will scream whoever wins.', 'Bare feet in rubber flip-flops. Watches the bookie more than the ropes.'],
  fanTalk: ['Who to back tonight. My side always loses.', 'Seen Kraisorn’s shin? They say it snaps banana trees.', 'Heard that one put everyone down from the top floor.', 'Shh — Jae Hong is looking.', 'Last week I bet the rent. This week, the motorbike.', 'When the pipe plays, my heart plays along.'],
  cheer: ['Oh—eh!', 'Knee! Knee!', 'Hit him! Hit him!', 'Finish it there!', 'Get up! Get up!', 'Jae Hong, change the odds!', 'Shin! Shin!', 'Whoaaa!', 'Kraisorn! Kraisorn!', 'Not yet, not yet!'],
  roar: ['Whoaaaaaa—!', '(Banknotes fly into the ring)', 'No way!', 'A new champion!'],
  wins: 'Nights won in this ring: {n}',
};
export const XP: Record<Lang, TxPit> = { ko: KO, th: TH, en: EN };

// ───────── 가구 ─────────
export const EXTRA288: Record<string, number> = { icetank: 92, iceblocks: 6, icecrusher: 14, huskpile: 6, icecart: 10, icescale: 8, heavybag: 40, muaymat: 6, tirestack: 4, oddsboard: 6, betdesk: 18, dumbrack: 6, icebucket: 6, bleacher: 30, promodesk: 26, pitring: 6, ringlight: 216, ringpost: 6, ringrope: 4, cornerstool: 10, plock: 12, pmirror: 8, pcard: 6, pgloves: 6, pbed: 12, pxbench: 12, pscale: 6, pbasket: 10 };
export function drawFurn288(kind: string, c: FCtx): boolean {
  const { g, P, poly, box, B3, i, j, i1, j1, h, v, night } = c;
  let sd = 53 + v * 101 + i * 17 + j * 43;
  const rr = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  const flat = (x0: number, y0: number, x2: number, y2: number, z: number, col: string, a = 1) => poly([P(x0, y0, z), P(x2, y0, z), P(x2, y2, z), P(x0, y2, z)], col, a);
  const glow = (x: number, y: number, r: number, col: string, a: number) => { g.save(); g.translate(x, y); g.scale(1, 0.5); const gr = g.createRadialGradient(0, 0, 0, 0, 0, r); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = a; g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill(); g.restore(); };
  const line = (a: [number, number], b: [number, number], col: string, w = 1) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); };
  /** 투명한 얼음 덩이 하나 (서리 · 하이라이트 · 안의 흰 줄) */
  const ice = (x0: number, y0: number, x2: number, y2: number, z0: number, z1: number) => {
    box(x0, y0, x2, y2, z0, z1, '#e4f4fa', '#b8dcea', '#9ccadc');
    flat(x0 + 0.06, y0 + 0.06, x2 - 0.06, y2 - 0.06, z1 + 0.05, '#ffffff', 0.35);
    line(P(x0 + 0.15, y2, z0 + 2), P(x0 + 0.15, y2, z1 - 2), 'rgba(255,255,255,0.55)');
    line(P(x2, y0 + 0.2, (z0 + z1) / 2), P(x2, y2 - 0.2, (z0 + z1) / 2 + 1), 'rgba(255,255,255,0.4)');
  };
  switch (kind) {
    case 'icetank': {
      // 소금물 얼음 탱크: 콘크리트 테두리 · 나무 뚜껑 줄 (몇은 열려 얼음 통 머리가 보인다) · 서리 김 · 위로 도르래 레일과 쇠사슬 · 끌어 올린 얼음 통
      box(i, j, i1, j1, 0, h, '#7a8086', '#646a70', '#52585e');
      const n = Math.round(i1 - i) * 2;
      for (let q = 0; q < n; q++) {
        const x0 = i + 0.08 + q * ((i1 - i - 0.16) / n), x2 = x0 + (i1 - i - 0.16) / n - 0.05;
        const open = (q * 7 + v) % 5 === 2;
        if (open) { flat(x0, j + 0.1, x2, j1 - 0.1, h - 0.5, '#2a3a44'); for (let r = 0; r < 2; r++) flat(x0 + 0.04, j + 0.2 + r * 0.8, x2 - 0.04, j + 0.8 + r * 0.8, h + 1, '#d8f0fa'); }
        else { flat(x0, j + 0.08, x2, j1 - 0.08, h + 0.5, q % 2 ? '#8a6a46' : '#7e603e'); line(P(x0 + 0.05, (j + j1) / 2, h + 1), P(x2 - 0.05, (j + j1) / 2, h + 1), '#5a4026'); }
      }
      { const [mx, my] = P((i + i1) / 2, j1 - 0.3, h + 4); glow(mx, my, 70, 'rgba(200,236,255,0.9)', 0.18); }
      // 도르래 레일 · 쇠사슬 · 끌어 올린 얼음 통
      box(i, j + 0.45, i1, j + 0.58, 88, 92, '#4a4e52', '#3a3e42', '#2e3236');
      const cx = i + 5.6, cy = j + 0.5;
      B3(cx - 0.18, cy - 0.06, cx + 0.18, cy + 0.08, 80, 88, '#3a3e42');
      for (let z = 46; z < 80; z += 3) { const [lx, ly] = P(cx, cy + 0.02, z); g.strokeStyle = z % 6 ? '#8a8e92' : '#6a6e72'; g.lineWidth = 1; g.strokeRect(Math.round(lx) - 1, Math.round(ly) - 2, 2, 3); }
      box(cx - 0.3, cy - 0.2, cx + 0.3, cy + 0.25, 22, 46, '#cfe6ee', '#a8c8d4', '#8eb4c2');
      for (let q = 0; q < 4; q++) { const [dx, dy] = P(cx - 0.2 + q * 0.13, cy + 0.25, 21 - q * 3); g.fillStyle = 'rgba(200,236,255,0.8)'; g.fillRect(Math.round(dx), Math.round(dy), 1, 2); } // 물방울
      return true;
    }
    case 'iceblocks': {
      // 얼음 덩이 더미 (v2 = 바닥 위 젖은 마대 위에 눕힌 둘)
      if (v === 2) { flat(i + 0.05, j + 0.05, i1 - 0.05, j1 - 0.05, 0.5, '#8a7a5a'); for (let q = 0; q < 2; q++) ice(i + 0.15 + q * 0.9, j + 0.15, i + 0.95 + q * 0.9, j1 - 0.15, 1, 11); flat(i - 0.2, j1 - 0.1, i1 + 0.2, j1 + 0.4, 0.2, '#6a8898', 0.35); return true; }
      const rows = Math.max(1, Math.round(h / 11));
      for (let r = 0; r < rows; r++) for (let q = 0; q < Math.round(i1 - i); q++) { const off = r % 2 ? 0.12 : 0; ice(i + 0.06 + q + off, j + 0.1, i + 0.92 + q + off - (r % 2 ? 0.12 : 0), j1 - 0.1, r * 11, r * 11 + 10); }
      flat(i - 0.1, j1, i1 + 0.1, j1 + 0.35, 0.2, '#6a8898', 0.35);
      return true;
    }
    case 'icecrusher': {
      // 얼음 분쇄기: 녹색 칠 철제 몸 · 위 깔때기 · 옆 모터와 벨트 · 앞 배출구 아래 간 얼음 무더기 · 젖은 바닥
      flat(i - 0.3, j1 - 0.2, i1 + 0.4, j1 + 0.5, 0.2, '#5a7888', 0.3);
      box(i + 0.15, j + 0.15, i1 - 0.15, j1 - 0.15, 0, 24, '#4e7a5a', '#3e664a', '#30543a');
      for (const [x, y] of [[i + 0.2, j1 - 0.25], [i1 - 0.25, j1 - 0.25]]) { const [rx, ry] = P(x, y, 14); g.fillStyle = '#8a4a2a'; g.fillRect(Math.round(rx), Math.round(ry), 3, 2); } // 녹
      poly([P(i + 0.05, j + 0.05, h), P(i1 - 0.05, j + 0.05, h), P(i1 - 0.4, j1 - 0.4, 26), P(i + 0.4, j1 - 0.4, 26)], '#5a8a68');
      poly([P(i + 0.05, j + 0.05, h), P(i + 0.4, j1 - 0.4, 26), P(i + 0.4, j1 - 0.4, 24), P(i + 0.05, j + 0.05, h - 2)], '#3e664a');
      flat(i + 0.25, j + 0.25, i1 - 0.25, j1 - 0.25, h - 1, '#1e2a24');
      ice(i + 0.5, j + 0.45, i + 1.2, j + 0.9, h - 6, h + 4);
      box(i1 - 0.2, j + 0.4, i1 + 0.2, j + 1.0, 8, 20, '#5a5e62', '#46494c', '#383b3e');
      line(P(i1 + 0.05, j + 0.7, 20), P(i1 - 0.3, j + 0.6, 30), '#1a1a1a', 2);
      box(i + 0.6, j1 - 0.15, i + 1.4, j1 + 0.15, 10, 16, '#5a8a68', '#3e664a', '#30543a');
      for (let q = 0; q < 26; q++) { const [px, py] = P(i + 0.55 + rr() * 0.9, j1 + 0.15 + rr() * 0.45, rr() * 5); g.fillStyle = rr() < 0.5 ? '#f4fbff' : '#cfe6f2'; g.fillRect(Math.round(px), Math.round(py), 2, 1); }
      return true;
    }
    case 'huskpile': {
      // 왕겨 더미: 금갈색 무더기(얼음을 묻어 두는) · 알갱이 · v0 얼음 모서리가 비죽 · v1 삽이 꽂혀 있다
      const cx = (i + i1) / 2, cy = (j + j1) / 2, rx = (i1 - i) / 2, ry = (j1 - j) / 2;
      for (let L = 0; L < 6; L++) { const k = 1 - L / 6, z = (h * L) / 6; const pts: [number, number][] = []; for (let n = 0; n < 18; n++) { const a = (n / 18) * Math.PI * 2, wob = 0.92 + rr() * 0.12; pts.push(P(cx + Math.cos(a) * rx * k * wob, cy + Math.sin(a) * ry * k * wob, z)); } poly(pts, L % 2 ? '#b8904a' : '#c49c54'); }
      for (let q = 0; q < 60; q++) { const a = rr() * Math.PI * 2, k = rr(); const [px, py] = P(cx + Math.cos(a) * rx * k * 0.9, cy + Math.sin(a) * ry * k * 0.9, h * (1 - k) * 0.95); g.fillStyle = rr() < 0.5 ? '#e2c27a' : '#8a6a32'; g.fillRect(Math.round(px), Math.round(py), 1, 1); }
      if (v === 0) ice(cx - 0.1, cy - 0.5, cx + 0.5, cy - 0.05, h * 0.4, h * 0.4 + 9);
      else { line(P(cx + 0.2, cy, h * 0.7), P(cx + 0.35, cy - 0.15, h + 22), '#8a6a42', 2); poly([P(cx + 0.1, cy + 0.05, h * 0.7), P(cx + 0.32, cy - 0.05, h * 0.7), P(cx + 0.3, cy - 0.05, h * 0.4), P(cx + 0.12, cy + 0.05, h * 0.4)], '#6a6e72'); }
      return true;
    }
    case 'icecart': {
      // 나무 손수레: 바퀴 둘 · 젖은 마대 · 얼음 덩이 셋 · 손잡이 · 떨어지는 물
      box(i + 0.05, j + 0.15, i1 - 0.05, j1 - 0.15, 7, 10, '#8a6440', '#6e4e30', '#5a3e24');
      for (const x of [i + 0.35, i1 - 0.35]) { const [wx, wy] = P(x, j1 - 0.1, 5); g.fillStyle = '#2a2420'; g.beginPath(); g.ellipse(wx, wy, 5, 6, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#6a5a4a'; g.beginPath(); g.ellipse(wx, wy, 1.5, 2, 0, 0, Math.PI * 2); g.fill(); }
      flat(i + 0.1, j + 0.2, i1 - 0.1, j1 - 0.2, 10.5, '#9a8a62');
      ice(i + 0.15, j + 0.25, i + 0.95, j1 - 0.25, 11, 19); ice(i + 1.0, j + 0.25, i1 - 0.15, j1 - 0.25, 11, 19); ice(i + 0.55, j + 0.3, i + 1.4, j1 - 0.3, 19, 26);
      line(P(i - 0.05, j + 0.3, 10), P(i - 0.45, j + 0.35, 18), '#6e4e30', 2); line(P(i - 0.05, j1 - 0.3, 10), P(i - 0.45, j1 - 0.25, 18), '#6e4e30', 2);
      flat(i + 0.2, j1, i1 - 0.2, j1 + 0.3, 0.2, '#6a8898', 0.35);
      return true;
    }
    case 'icescale': {
      // 바닥 저울: 붉은 무쇠 받침 · 둥근 눈금판 · 올려 둔 얼음 한 덩이
      box(i + 0.1, j + 0.2, i1 - 0.1, j1 - 0.1, 0, 5, '#8a2a24', '#6e201c', '#581a16');
      B3(i + 0.42, j + 0.25, i + 0.58, j + 0.38, 5, 22, '#6e201c');
      { const [dx, dy] = P(i + 0.5, j + 0.3, 26); g.fillStyle = '#2a1a16'; g.beginPath(); g.ellipse(dx, dy, 6, 6, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#f2ead6'; g.beginPath(); g.ellipse(dx, dy, 4.8, 4.8, 0, 0, Math.PI * 2); g.fill(); line([dx, dy], [dx + 3, dy - 2], '#a8202a'); }
      ice(i + 0.2, j + 0.45, i1 - 0.2, j1 - 0.2, 5, 14);
      return true;
    }
    case 'icebucket': {
      // 쇠 양동이: 얼음물 · 스펀지(v0) 또는 바가지(v1) · 젖은 둘레
      const cx = (i + i1) / 2, cy = (j + j1) / 2;
      flat(i, j1 - 0.2, i1, j1 + 0.3, 0.2, '#5a7888', 0.3);
      for (let z = 0; z < h; z += 2) { const [bx, by] = P(cx, cy, z); g.fillStyle = z % 4 ? '#8a9096' : '#9aa0a6'; g.beginPath(); g.ellipse(bx, by, 7 + z * 0.08, 3.5 + z * 0.04, 0, 0, Math.PI * 2); g.fill(); }
      { const [bx, by] = P(cx, cy, h); g.fillStyle = '#5a7a8a'; g.beginPath(); g.ellipse(bx, by, 8.2, 4, 0, 0, Math.PI * 2); g.fill(); for (let q = 0; q < 5; q++) { g.fillStyle = '#e8f6ff'; g.fillRect(Math.round(bx - 5 + rr() * 9), Math.round(by - 2 + rr() * 3), 2, 2); } }
      { const [sx, sy] = P(cx + 0.15, cy, h + 1); g.fillStyle = v === 0 ? '#e8c84a' : '#c8402a'; g.fillRect(Math.round(sx) - 2, Math.round(sy) - 2, v === 0 ? 5 : 6, 3); }
      return true;
    }
    case 'heavybag': {
      // 샌드백: 천장에서 내려온 쇠사슬 · 굵은 가죽 통(붉은 · 검정 · 파랑) · 은색 테이프 띠 · 바닥의 닳은 자국
      const cx = (i + i1) / 2, cy = (j + j1) / 2, col = ['#a8262a', '#1e1e22', '#1e3c8a'][v % 3];
      { const [fx, fy] = P(cx, cy, 0); g.fillStyle = 'rgba(0,0,0,0.22)'; g.beginPath(); g.ellipse(fx, fy, 11, 5, 0, 0, Math.PI * 2); g.fill(); }
      for (let z = 62; z < h + 36; z += 3) { const [lx, ly] = P(cx, cy, z); g.strokeStyle = '#7a7e82'; g.lineWidth = 1; g.strokeRect(Math.round(lx) - 1, Math.round(ly) - 2, 2, 3); }
      for (let z = 14; z < 62; z += 1) { const [bx, by] = P(cx, cy, z); const sh = z < 16 || z > 59 ? 5.5 : 6.5; g.fillStyle = mixC(col, z % 14 < 2 ? '#c8c8cc' : col); g.fillRect(Math.round(bx - sh), Math.round(by), Math.round(sh * 2), 1); g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(Math.round(bx - sh + 2), Math.round(by), 2, 1); g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(Math.round(bx + sh - 3), Math.round(by), 3, 1); }
      { const [tx, ty] = P(cx, cy, 62); g.fillStyle = '#2a2a2e'; g.beginPath(); g.ellipse(tx, ty, 6, 3, 0, 0, Math.PI * 2); g.fill(); }
      return true;
    }
    case 'muaymat': {
      // 파란 폼 매트: 이음새 · 닳은 자리 · 킥 미트 둘 · 감아 둔 줄넘기 · 땀자국
      for (let q = 0; q < Math.round(i1 - i); q++) for (let r = 0; r < Math.round(j1 - j); r++) flat(i + q + 0.02, j + r + 0.02, i + q + 0.98, j + r + 0.98, 1, (q + r) % 2 ? '#2a4a8a' : '#2e5094');
      for (let q = 0; q < 4; q++) { const [wx, wy] = P(i + 1 + rr() * (i1 - i - 2), j + 1 + rr() * (j1 - j - 2), 1.2); g.fillStyle = 'rgba(140,170,220,0.22)'; g.beginPath(); g.ellipse(wx, wy, 7 + rr() * 6, 3 + rr() * 2, 0, 0, Math.PI * 2); g.fill(); }
      box(i + 0.4, j1 - 0.8, i + 1.0, j1 - 0.4, 1, 6, '#c8302e', '#a8262a', '#8a1e22'); box(i + 1.2, j1 - 0.7, i + 1.8, j1 - 0.35, 1, 6, '#1e1e22', '#141416', '#0a0a0c');
      { const [rx, ry] = P(i1 - 0.8, j + 0.7, 1.5); g.strokeStyle = '#e8c84a'; g.lineWidth = 1; for (let q = 0; q < 3; q++) { g.beginPath(); g.ellipse(rx + q, ry, 6 - q, 3 - q * 0.5, 0, 0, Math.PI * 2); g.stroke(); } }
      return true;
    }
    case 'tirestack': {
      // 트럭 타이어 둘 (뛰어오르기 연습)
      for (let q = 0; q < 2; q++) { const [tx, ty] = P((i + i1) / 2, (j + j1) / 2, q * 6); g.fillStyle = '#1a1a1c'; g.beginPath(); g.ellipse(tx, ty - 3, 13, 6.5, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#2a2a2e'; g.fillRect(Math.round(tx - 13), Math.round(ty - 3), 26, 4); g.fillStyle = '#0a0a0c'; g.beginPath(); g.ellipse(tx, ty - 3, 6, 3, 0, 0, Math.PI * 2); g.fill(); }
      return true;
    }
    case 'oddsboard': {
      // 뒤 벽 배당 칠판: 나무 테 · 붉은/파란 코너 두 칸 · 분필 숫자(눈속임 글씨) · 걸린 분필 통
      const y = j + 0.06;
      poly([P(i, y, 22), P(i1, y, 22), P(i1, y, h), P(i, y, h)], '#5a3a22');
      poly([P(i + 0.1, y + 0.01, 25), P(i1 - 0.1, y + 0.01, 25), P(i1 - 0.1, y + 0.01, h - 3), P(i + 0.1, y + 0.01, h - 3)], '#23302a');
      const mid = (i + i1) / 2;
      poly([P(i + 0.2, y + 0.02, h - 10), P(mid - 0.1, y + 0.02, h - 10), P(mid - 0.1, y + 0.02, h - 6), P(i + 0.2, y + 0.02, h - 6)], '#c8302e');
      poly([P(mid + 0.1, y + 0.02, h - 10), P(i1 - 0.2, y + 0.02, h - 10), P(i1 - 0.2, y + 0.02, h - 6), P(mid + 0.1, y + 0.02, h - 6)], '#2a5ab8');
      for (let r = 0; r < 5; r++) for (const x0 of [i + 0.3, mid + 0.2]) { const z = h - 16 - r * 7; const w = 0.6 + rr() * 1.2; line(P(x0, y + 0.02, z), P(x0 + w, y + 0.02, z), 'rgba(236,236,228,0.8)'); line(P(x0 + 1.6, y + 0.02, z), P(x0 + 1.6 + 0.3, y + 0.02, z + 2), 'rgba(236,236,228,0.8)'); }
      poly([P(i + 0.4, y + 0.08, 20), P(i1 - 0.4, y + 0.08, 20), P(i1 - 0.4, y + 0.08, 22), P(i + 0.4, y + 0.08, 22)], '#6a4a2e');
      for (let q = 0; q < 3; q++) { const [cx, cy] = P(i + 0.8 + q * 0.4, y + 0.1, 22.5); g.fillStyle = '#f2f0ea'; g.fillRect(Math.round(cx), Math.round(cy) - 1, 3, 1); }
      return true;
    }
    case 'betdesk': {
      // 판돈 창구: 낡은 나무 카운터 · 지폐 다발(밤색 · 보라 · 붉은) · 표 꽂이 · 계산기 · 작은 선풍기
      box(i + 0.05, j + 0.1, i1 - 0.05, j1 - 0.1, 0, h, '#6a4a30', '#563a24', '#44301c');
      poly([P(i + 0.05, j1 - 0.1, 4), P(i1 - 0.05, j1 - 0.1, 4), P(i1 - 0.05, j1 - 0.1, h - 3), P(i + 0.05, j1 - 0.1, h - 3)], '#4e3420');
      const notes = ['#8a6a4e', '#7a4a8a', '#c84a3a', '#8a6a4e', '#3a7a4a'];
      for (let q = 0; q < 5; q++) { const x = i + 0.3 + q * 0.5; for (let s = 0; s < 3 + (q % 3); s++) box(x, j + 0.3, x + 0.36, j + 0.55, h + s, h + s + 1, notes[q], mixC(notes[q], '#000000'), mixC(notes[q], '#000000')); }
      box(i1 - 0.6, j + 0.25, i1 - 0.25, j + 0.5, h, h + 2, '#2a2a2e', '#1a1a1e', '#141416');
      for (let q = 0; q < 6; q++) { const [tx, ty] = P(i + 0.3 + q * 0.18, j + 0.75, h + 6); g.fillStyle = q % 2 ? '#f2e8c8' : '#e8d8a8'; g.fillRect(Math.round(tx), Math.round(ty), 2, 4); }
      { const [fx, fy] = P(i1 - 0.35, j + 0.75, h + 9); g.fillStyle = '#3a6aa8'; g.beginPath(); g.ellipse(fx, fy, 5, 5, 0, 0, Math.PI * 2); g.fill(); g.strokeStyle = '#f2f2f2'; g.lineWidth = 1; g.beginPath(); g.moveTo(fx - 4, fy); g.lineTo(fx + 4, fy); g.moveTo(fx, fy - 4); g.lineTo(fx, fy + 4); g.stroke(); g.fillStyle = '#2a2a2e'; g.fillRect(Math.round(fx) - 1, Math.round(fy) + 5, 2, 4); }
      return true;
    }
    case 'dumbrack': {
      // 녹슨 아령 걸이 (두 단)
      box(i + 0.15, j + 0.1, i1 - 0.15, j1 - 0.1, 0, h, '#3a3a3e', '#2a2a2e', '#202024');
      for (let s = 0; s < 2; s++) for (let q = 0; q < 4; q++) { const y = j + 0.25 + q * ((j1 - j - 0.5) / 3); const [ax, ay] = P(i + 0.5, y, 8 + s * 10); g.fillStyle = s ? '#5a4a3a' : '#4a4a4e'; g.fillRect(Math.round(ax) - 4, Math.round(ay) - 2, 3, 4); g.fillRect(Math.round(ax) + 1, Math.round(ay) - 2, 3, 4); g.fillStyle = '#8a8a8e'; g.fillRect(Math.round(ax) - 1, Math.round(ay), 2, 1); }
      return true;
    }
    case 'plock': {
      // 346차 선수 대기실 뒤 벽 사물함: 칸마다 문 · 통풍 구멍 · 번호표 · 우그러진 자국 · 셋째 칸이 열려 있다 (아이 사진 · 약병 · 걸린 셔츠)
      const n = Math.round((i1 - i) / 0.7), w = (i1 - i) / n, y0 = j + 0.1, y1 = j + 0.78, tones = ['#7c8a92', '#74828a', '#84929a'];
      box(i, y0, i1, y1, 0, h, '#98a6ae', '#6a7880', '#56646c');
      for (let q = 0; q < n; q++) {
        const x0 = i + q * w + 0.03, x2 = i + (q + 1) * w - 0.03, open = q === 2, f = (x: number, z: number) => P(x, y1 + 0.01, z);
        if (open) {
          poly([f(x0, 3), f(x2, 3), f(x2, h - 3), f(x0, h - 3)], '#1c2226');
          poly([f(x0 + 0.08, 20), f(x2 - 0.08, 20), f(x2 - 0.08, 22), f(x0 + 0.08, 22)], '#5a666e');
          poly([f(x0 + 0.12, 24), f(x0 + 0.34, 24), f(x0 + 0.34, 32), f(x0 + 0.12, 32)], '#e8d8b8'); poly([f(x0 + 0.17, 26), f(x0 + 0.29, 26), f(x0 + 0.29, 30), f(x0 + 0.17, 30)], '#8a5a3a');
          poly([f(x0 + 0.42, 22), f(x0 + 0.5, 22), f(x0 + 0.5, 27), f(x0 + 0.42, 27)], '#e8843a');
          poly([f(x0 + 0.12, 36), f(x2 - 0.12, 36), f(x2 - 0.14, 50), f(x0 + 0.14, 50)], '#a8323a');
          poly([P(x0, y1, 3), P(x0 - 0.05, y1 + 0.55, 3), P(x0 - 0.05, y1 + 0.55, h - 3), P(x0, y1, h - 3)], '#8c9aa2'); // 열린 문
          continue;
        }
        poly([f(x0, 3), f(x2, 3), f(x2, h - 3), f(x0, h - 3)], tones[q % 3]);
        for (let s = 0; s < 3; s++) line(f(x0 + 0.14, h - 10 - s * 3), f(x2 - 0.14, h - 10 - s * 3), 'rgba(20,28,32,0.6)');
        poly([f(x0 + 0.2, h - 24), f(x2 - 0.2, h - 24), f(x2 - 0.2, h - 20), f(x0 + 0.2, h - 20)], '#e8e0c8');
        poly([f(x2 - 0.12, 26), f(x2 - 0.06, 26), f(x2 - 0.06, 32), f(x2 - 0.12, 32)], '#2a3236');
        if (rr() < 0.45) { const [dx, dy] = f((x0 + x2) / 2 + (rr() - 0.5) * 0.2, 12 + rr() * 10); g.fillStyle = 'rgba(20,28,32,0.28)'; g.beginPath(); g.ellipse(dx, dy, 4, 3, 0.4, 0, 7); g.fill(); }
        line(f(x0, 3), f(x0, h - 3), 'rgba(255,255,255,0.18)');
      }
      // 위에 얹힌 가방 둘
      box(i + 0.4, y0 + 0.1, i + 1.3, y1 - 0.1, h, h + 9, '#2a4a8a', '#1e3870', '#162a58'); line(P(i + 0.6, y1 - 0.1, h + 5), P(i + 1.1, y1 - 0.1, h + 5), '#e8e4da');
      box(i + 2.6, y0 + 0.15, i + 3.3, y1 - 0.15, h, h + 7, '#3a3a3e', '#2a2a2e', '#1e1e22');
      return true;
    }
    case 'pmirror': {
      // 전구를 두른 큰 거울 · 립스틱 글씨 · 선반의 병과 솜
      const y = j + 0.1, F2 = (x: number, z: number) => P(x, y + 0.02, z);
      poly([F2(i + 0.05, 18), F2(i1 - 0.05, 18), F2(i1 - 0.05, h), F2(i + 0.05, h)], '#4a3a2c');
      const gm = g.createLinearGradient(...F2(i, h), ...F2(i1, 18)); gm.addColorStop(0, '#a8bcc4'); gm.addColorStop(0.5, '#7a929c'); gm.addColorStop(1, '#5c727c');
      g.fillStyle = gm; g.beginPath(); [F2(i + 0.2, 22), F2(i1 - 0.2, 22), F2(i1 - 0.2, h - 5), F2(i + 0.2, h - 5)].forEach(([x, z], q) => (q ? g.lineTo(x, z) : g.moveTo(x, z))); g.fill();
      line(F2(i + 0.5, h - 8), F2(i + 1, 26), 'rgba(255,255,255,0.4)', 2);
      for (let q = 0; q < 3; q++) { const [tx, ty] = F2(i + 1.3 + q * 0.42, h - 18 - (q % 2) * 2); g.strokeStyle = '#d8405a'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(tx - 4, ty - 2); g.quadraticCurveTo(tx, ty - 7, tx + 3, ty); g.quadraticCurveTo(tx, ty + 4, tx + 5, ty + 5); g.stroke(); }
      for (let q = 0; q < 6; q++) for (const z of [20, h - 2.5]) { const [bx, by] = F2(i + 0.3 + q * ((i1 - i - 0.6) / 5), z); if (z > 30) glow(bx, by, 10, 'rgba(255,232,170,0.95)', night ? 0.5 : 0.35); g.fillStyle = q === 4 && z > 30 ? '#6a5a4a' : '#fff0c0'; g.beginPath(); g.arc(bx, by, 2.2, 0, 7); g.fill(); }
      box(i + 0.1, j + 0.12, i1 - 0.1, j + 0.62, 14, 17, '#6a4a32', '#523622', '#3e2818');
      for (const [dx, col, hh] of [[0.4, '#d8b03a', 9], [0.7, '#4a8a5a', 7], [1.0, '#e8e4da', 5], [1.9, '#c8562a', 8], [2.3, '#e8e4da', 6]] as [number, string, number][]) B3(i + dx, j + 0.28, i + dx + 0.14, j + 0.42, 17, 17 + hh, col);
      return true;
    }
    case 'pcard': {
      // 오늘의 대진표: 이젤에 세운 판 · 다섯 이름 · 맨 위 붉은 띠 (둘은 줄을 그어 지웠다)
      const y = j + 0.42, F2 = (x: number, z: number) => P(x, y, z);
      line(P(i + 0.15, y + 0.3, 0), P(i + 0.3, y, h), '#5a3a22', 2); line(P(i + 0.85, y + 0.3, 0), P(i + 0.7, y, h), '#5a3a22', 2);
      poly([F2(i + 0.06, 14), F2(i + 0.94, 14), F2(i + 0.94, h - 3), F2(i + 0.06, h - 3)], '#f0e6cc');
      poly([F2(i + 0.06, h - 11), F2(i + 0.94, h - 11), F2(i + 0.94, h - 3), F2(i + 0.06, h - 3)], '#b8262a');
      line(F2(i + 0.2, h - 7), F2(i + 0.8, h - 7), '#f4e8c8', 2);
      for (let q = 0; q < 5; q++) { const z = h - 16 - q * 5; line(F2(i + 0.16, z), F2(i + 0.46 + rr() * 0.3, z), '#2a2420', 2); if (q < 2) line(F2(i + 0.12, z - 1), F2(i + 0.86, z + 2), '#c8302e', 1.5); }
      return true;
    }
    case 'pgloves': {
      // 왼쪽 벽 글러브 걸이: 나무 판 두 줄 · 못마다 한 켤레 (붉은 · 파란 · 검은 · 흰) · 밧줄 권갑 둘 · 아래 매달린 줄넘기
      const x = i + 0.08, F2 = (y: number, z: number) => P(x, y, z), cols = ['#b8262a', '#1e3ca8', '#1c1c22', '#e8e4da', '#b8262a', '#c9a23e', '#1e3ca8'];
      for (const z of [h - 4, h - 26]) poly([F2(j + 0.05, z - 3), F2(j1 - 0.05, z - 3), F2(j1 - 0.05, z + 2), F2(j + 0.05, z + 2)], '#6a4a2e');
      for (let r = 0; r < 2; r++) for (let q = 0; q < 6; q++) {
        const y = j + 0.4 + q * ((j1 - j - 0.8) / 5), [px, py] = P(x + 0.12, y, h - 5 - r * 22), rope = (q + r * 2) % 5 === 3, c0 = rope ? '#d8c39a' : cols[(q + r * 3) % 7];
        g.strokeStyle = '#e8e0cc'; g.lineWidth = 1; g.beginPath(); g.moveTo(px - 3, py + 6); g.lineTo(px, py); g.lineTo(px + 3, py + 6); g.stroke();
        for (const s of [-1, 1]) { g.fillStyle = c0; g.beginPath(); g.ellipse(px + s * 3.2, py + 11, 3.6, rope ? 5 : 5.4, s * 0.15, 0, 7); g.fill(); g.fillStyle = rope ? '#8a7048' : '#ece8de'; if (rope) for (let k = 0; k < 3; k++) g.fillRect(Math.round(px + s * 3.2) - 3, Math.round(py) + 8 + k * 3, 6, 1); else g.fillRect(Math.round(px + s * 3.2) - 2, Math.round(py) + 5, 4, 3); g.fillStyle = 'rgba(255,255,255,0.28)'; g.fillRect(Math.round(px + s * 3.2) - 2, Math.round(py) + 9, 1, 3); }
      }
      return true;
    }
    case 'pbed': {
      // 마사지 침대: 쇠다리 · 갈라진 비닐 위에 붙인 테이프 · 사람 모양으로 땀이 밴 수건 · 발치의 기름병 둘
      for (const [x, y] of [[i + 0.15, j + 0.2], [i1 - 0.15, j + 0.2], [i + 0.15, j1 - 0.2], [i1 - 0.15, j1 - 0.2]] as const) B3(x - 0.04, y - 0.04, x + 0.04, y + 0.04, 0, h - 7, '#8a9096');
      line(P(i + 0.15, j1 - 0.2, 5), P(i1 - 0.15, j1 - 0.2, 5), '#6a7076', 2);
      const vin = v ? ['#7a3a2e', '#5e2a20', '#4a1f18'] : ['#2f6a5e', '#235048', '#1a3e38'];
      box(i + 0.04, j + 0.08, i1 - 0.04, j1 - 0.08, h - 7, h, vin[0], vin[1], vin[2]);
      flat(i + 0.2, j + 0.18, i1 - 0.35, j1 - 0.18, h + 0.3, '#f0ece0'); // 수건
      { const [cx, cy] = P((i + i1) / 2 - 0.1, (j + j1) / 2, h + 0.5); g.save(); g.translate(cx, cy); g.transform(1, 0.5, -1, 0.5, 0, 0); g.fillStyle = 'rgba(150,130,90,0.34)'; g.beginPath(); g.ellipse(-8, 0, 3.4, 3.4, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(2, 0, 8, 4.6, 0, 0, 7); g.fill(); g.fillRect(8, -3.6, 9, 2.6); g.fillRect(8, 1, 9, 2.6); g.restore(); }
      line(P(i + 0.3, j1 - 0.09, h - 3), P(i + 0.55, j1 - 0.09, h - 5), '#c8ccd0', 2);
      B3(i1 - 0.28, j + 0.25, i1 - 0.16, j + 0.37, h, h + 8, '#d8b03a'); B3(i1 - 0.28, j + 0.52, i1 - 0.16, j + 0.64, h, h + 6, '#4a8a5a');
      return true;
    }
    case 'pxbench': {
      // 나무 살 긴 의자: 감아 둔 붕대 세 뭉치 · 글러브 한 켤레 · 물병 · 밑의 슬리퍼
      for (const x of [i + 0.4, i1 - 0.4]) box(x - 0.08, j + 0.2, x + 0.08, j1 - 0.2, 0, h - 3, '#4a4e54', '#383c42', '#2a2e34');
      for (let q = 0; q < 3; q++) box(i + 0.08, j + 0.16 + q * 0.24, i1 - 0.08, j + 0.34 + q * 0.24, h - 3, h, '#a8763e', '#855a2c', '#6a4620');
      const at = v ? 0.9 : 1.7;
      for (let q = 0; q < 3; q++) { const [x, y] = P(i + at + q * 0.28, j + 0.5, h + 3); g.fillStyle = ['#ece6d6', '#c8302e', '#ece6d6'][q]; g.beginPath(); g.ellipse(x, y, 3.6, 3, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 0.8; g.beginPath(); g.arc(x, y, 1.6, 0, 7); g.stroke(); }
      { const [x, y] = P(i + (v ? 2.7 : 0.7), j + 0.5, h + 3); for (const s of [-1, 1]) { g.fillStyle = v ? '#1e3ca8' : '#b8262a'; g.beginPath(); g.ellipse(x + s * 4, y - s, 4.6, 4, 0, 0, 7); g.fill(); g.fillStyle = '#ece8de'; g.fillRect(Math.round(x + s * 4) - 2, Math.round(y - s) + 2, 4, 2); } }
      B3(i1 - 0.7, j + 0.42, i1 - 0.58, j + 0.54, h, h + 9, '#9ad0e8');
      { const [x, y] = P(i + 1.2, j1 + 0.02, 0); g.fillStyle = '#2a2a2e'; g.beginPath(); g.ellipse(x, y, 4, 1.8, 0.4, 0, 7); g.ellipse(x + 7, y + 3, 4, 1.8, 0.4, 0, 7); g.fill(); }
      return true;
    }
    case 'pscale': {
      // 계체 저울: 발판 · 기둥 · 눈금 가로대와 추 · 눈금판
      box(i + 0.12, j + 0.12, i + 0.88, j + 0.88, 0, 4, '#3a4046', '#2a2e34', '#1e2228'); flat(i + 0.2, j + 0.2, i + 0.8, j + 0.8, 4.1, '#5a6068');
      B3(i + 0.2, j + 0.2, i + 0.3, j + 0.3, 4, h, '#c8ccd0');
      line(P(i + 0.05, j + 0.25, h - 2), P(i + 0.95, j + 0.25, h - 2), '#d8dce0', 3); line(P(i + 0.05, j + 0.25, h - 6), P(i + 0.95, j + 0.25, h - 6), '#a8acb0', 2);
      B3(i + 0.62, j + 0.2, i + 0.72, j + 0.3, h - 5, h, '#2a2a2e');
      return true;
    }
    case 'pbasket': {
      // 피 묻은 수건이 넘치는 철망 바구니
      box(i + 0.16, j + 0.16, i + 0.84, j + 0.84, 0, h - 5, 'rgba(90,96,102,0.85)', 'rgba(70,76,82,0.8)', 'rgba(56,62,68,0.8)');
      for (let q = 1; q < 4; q++) { line(P(i + 0.16, j + 0.84, q * 3.4), P(i + 0.84, j + 0.84, q * 3.4), 'rgba(210,214,218,0.5)'); line(P(i + 0.84, j + 0.16, q * 3.4), P(i + 0.84, j + 0.84, q * 3.4), 'rgba(210,214,218,0.35)'); }
      for (let q = 0; q < 6; q++) { const [x, y] = P(i + 0.28 + rr() * 0.44, j + 0.28 + rr() * 0.44, h - 5 + rr() * 5); g.fillStyle = q % 3 === 1 ? '#b86a62' : '#f0ece0'; g.beginPath(); g.ellipse(x, y, 5.5, 3.2, rr() * 2, 0, 7); g.fill(); g.strokeStyle = 'rgba(0,0,0,0.12)'; g.lineWidth = 1; g.stroke(); if (q % 2) { g.fillStyle = 'rgba(140,24,24,0.6)'; g.beginPath(); g.ellipse(x + 1, y, 2, 1.2, 0, 0, 7); g.fill(); } }
      return true;
    }
    case 'bleacher': {
      // 나무 관중석 두 단 · 앉은 사람 그림자 · 구겨진 표 · 고무 슬리퍼 · 종이컵
      const alongJ = v === 0; // 0 왼쪽 벽 (j로 길다) · 1 뒤 벽 (i로 길다)
      const hi = h, lo = Math.round(h / 2);
      if (alongJ) { box(i, j, i + 1, j1, 0, hi, '#7a5a3a', '#624628', '#4e381e'); box(i + 1, j, i1, j1, 0, lo, '#8a6a44', '#6e522e', '#5a4224'); }
      else { box(i, j, i1, j + 1, 0, hi, '#7a5a3a', '#624628', '#4e381e'); box(i, j + 1, i1, j1, 0, lo, '#8a6a44', '#6e522e', '#5a4224'); }
      const n = Math.round(alongJ ? j1 - j : i1 - i);
      for (let q = 0; q < n; q++) for (const tier of [0, 1]) {
        if (rr() < 0.35) continue;
        const x = alongJ ? i + 0.5 + tier : i + q + 0.5, y = alongJ ? j + q + 0.5 : j + 0.5 + tier, z = tier ? lo : hi;
        const [sx, sy] = P(x, y, z); const shirt = ['#3a3a44', '#5a2a2a', '#2a3a5a', '#4a4a3a', '#6a5a4a', '#2a2a2e'][Math.floor(rr() * 6)];
        g.fillStyle = shirt; g.fillRect(Math.round(sx) - 4, Math.round(sy) - 10, 8, 9); g.fillStyle = '#2a1e1a'; g.beginPath(); g.ellipse(sx, sy - 13, 3.2, 3.4, 0, 0, Math.PI * 2); g.fill();
        if (rr() < 0.3) { g.fillStyle = '#e8e2d2'; g.fillRect(Math.round(sx) + 4, Math.round(sy) - 9, 2, 3); } // 흔드는 표
      }
      for (let q = 0; q < 5; q++) { const [px, py] = P(alongJ ? i + 1.2 + rr() * 0.7 : i + rr() * (i1 - i), alongJ ? j + rr() * (j1 - j) : j + 1.2 + rr() * 0.7, lo + 0.5); g.fillStyle = ['#f2ead6', '#e8e2d2', '#3a8a5a', '#c8302e', '#2a5ab8'][q]; g.fillRect(Math.round(px), Math.round(py), q < 2 ? 3 : 2, 2); }
      return true;
    }
    case 'promodesk': {
      // 쩨홍의 책상: 짙은 붉은 나무 · 금빛 돈 상자 · 지폐 다발 · 붉은 장부 · 복 고양이 · 놋쇠 종(받침 · 망치)
      box(i + 0.05, j + 0.1, i1 - 0.05, j1 - 0.1, 0, h, '#5a1a18', '#481412', '#380e0c');
      poly([P(i + 0.05, j1 - 0.1, 4), P(i1 - 0.05, j1 - 0.1, 4), P(i1 - 0.05, j1 - 0.1, h - 3), P(i + 0.05, j1 - 0.1, h - 3)], '#6a2a1e');
      for (const x of [i + 0.4, i1 - 0.6]) poly([P(x, j1 - 0.09, 8), P(x + 0.2, j1 - 0.09, 8), P(x + 0.2, j1 - 0.09, h - 6), P(x, j1 - 0.09, h - 6)], '#c9a23e', 0.7);
      box(i + 0.25, j + 0.25, i + 0.95, j + 0.7, h, h + 8, '#d9b44a', '#b8902a', '#9a7a22');
      for (let s = 0; s < 4; s++) box(i + 1.1, j + 0.3, i + 1.5, j + 0.6, h + s * 1.2, h + s * 1.2 + 1, '#8a6a4e', '#6e523a', '#5a422e');
      box(i + 1.6, j + 0.3, i + 2.0, j + 0.65, h, h + 2, '#a8202a', '#8a1a22', '#6e141a');
      { const [cx, cy] = P(i1 - 0.4, j + 0.45, h); g.fillStyle = '#f2ece0'; g.beginPath(); g.ellipse(cx, cy - 5, 3.5, 4, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#c8302e'; g.fillRect(Math.round(cx) - 2, Math.round(cy) - 3, 4, 1); g.fillStyle = '#f2ece0'; g.fillRect(Math.round(cx) + 2, Math.round(cy) - 11, 2, 4); }
      // 놋쇠 종
      { const bx = i + 0.6, by = j + 0.25; B3(bx - 0.04, by - 0.04, bx + 0.04, by + 0.04, h + 8, h + 22, '#5a3a22'); const [kx, ky] = P(bx, by, h + 22); g.fillStyle = '#c9a23e'; g.beginPath(); g.moveTo(kx - 5, ky + 6); g.quadraticCurveTo(kx - 5, ky - 3, kx, ky - 4); g.quadraticCurveTo(kx + 5, ky - 3, kx + 5, ky + 6); g.closePath(); g.fill(); g.fillStyle = '#f2d878'; g.fillRect(Math.round(kx) - 3, Math.round(ky) - 2, 1, 5); glow(kx, ky, 14, 'rgba(255,220,120,0.9)', night ? 0.3 : 0.15); }
      return true;
    }
    case 'pitring': {
      // 링 (288차 — 'ring'은 이미 있는 가구 이름 · 조명틀은 ringlight): 바닥 앞치마(남색 · 흰 줄) · 파란 캔버스 · 붉은/파란 코너 삼각 · 가운데 눈꽃 문양 · 마른 핏자국 (줄은 네 면 모두 따로 선다)
      //   위: 사각 조명틀 · 갓 넷 · 캔버스에 고이는 흰 빛
      flat(i - 0.25, j - 0.25, i1 + 0.25, j1 + 0.25, 0.3, '#1a1e2e');
      poly([P(i - 0.25, j1 + 0.25, 0), P(i1 + 0.25, j1 + 0.25, 0), P(i1 + 0.25, j1 + 0.25, 3), P(i - 0.25, j1 + 0.25, 3)], '#1e2a4a');
      poly([P(i1 + 0.25, j - 0.25, 0), P(i1 + 0.25, j1 + 0.25, 0), P(i1 + 0.25, j1 + 0.25, 3), P(i1 + 0.25, j - 0.25, 3)], '#16203a');
      flat(i, j, i1, j1, 3, '#2a4a9a');
      flat(i + 0.1, j + 0.1, i1 - 0.1, j1 - 0.1, 3.05, '#3256a8', 0.55);
      poly([P(i, j, 3.1), P(i + 1.6, j, 3.1), P(i, j + 1.6, 3.1)], '#b8262a');
      poly([P(i1, j1, 3.1), P(i1 - 1.6, j1, 3.1), P(i1, j1 - 1.6, 3.1)], '#1e3ca8');
      // 눈꽃
      { const cx = (i + i1) / 2, cy = (j + j1) / 2; for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2, x2 = cx + Math.cos(a) * 1.4, y2 = cy + Math.sin(a) * 1.4; line(P(cx, cy, 3.2), P(x2, y2, 3.2), 'rgba(236,244,255,0.55)', 2); const xm = cx + Math.cos(a) * 0.9, ym = cy + Math.sin(a) * 0.9; for (const s of [-1, 1]) line(P(xm, ym, 3.2), P(xm + Math.cos(a + s * 0.8) * 0.35, ym + Math.sin(a + s * 0.8) * 0.35, 3.2), 'rgba(236,244,255,0.5)', 1.5); } }
      for (let q = 0; q < 7; q++) { const [bx, by] = P(i + 1 + rr() * (i1 - i - 2), j + 1 + rr() * (j1 - j - 2), 3.3); g.fillStyle = 'rgba(90,20,24,0.55)'; g.beginPath(); g.ellipse(bx, by, 1.5 + rr() * 2.5, 1 + rr(), 0, 0, Math.PI * 2); g.fill(); }
      { const [gx, gy] = P((i + i1) / 2, (j + j1) / 2, 3); glow(gx, gy, 150, 'rgba(255,250,230,0.95)', night ? 0.32 : 0.22); }
      return true;
    }
    case 'ringlight': {
      // 288차 링 위 조명 트러스 (천장에 매단 것 — 뒤 관중석보다 앞에 그려지게 따로): 링 가운데 위 작은 사각 틀(두 겹) · 위로 올라가는 쇠줄 넷 · 모서리 갓 넷(따뜻한 빛)
      const z0 = 150, cx = (i + i1) / 2, cy = (j + j1) / 2, r = 1.5;
      const fr: [number, number][] = [[cx - r, cy - r], [cx + r, cy - r], [cx + r, cy + r], [cx - r, cy + r]];
      for (const [x, y] of fr) line(P(x, y, z0 + 4), P(x, y, z0 + 60), 'rgba(30,30,34,0.8)', 1);
      for (let k = 0; k < 4; k++) { const a = fr[k], b = fr[(k + 1) % 4]; for (const dz of [0, 6]) line(P(a[0], a[1], z0 + dz), P(b[0], b[1], z0 + dz), '#2a2a2e', 2); for (let q = 1; q < 6; q++) { const u = q / 6; line(P(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, z0), P(a[0] + (b[0] - a[0]) * (u + 0.08), a[1] + (b[1] - a[1]) * (u + 0.08), z0 + 6), '#3a3a3e', 1); } }
      for (const [x, y] of fr) {
        const [lx, ly] = P(x, y, z0 - 2);
        g.fillStyle = '#1e1e22'; g.beginPath(); g.moveTo(lx - 7, ly + 5); g.lineTo(lx - 4, ly - 3); g.lineTo(lx + 4, ly - 3); g.lineTo(lx + 7, ly + 5); g.closePath(); g.fill();
        g.fillStyle = '#fff4d0'; g.fillRect(Math.round(lx) - 6, Math.round(ly) + 4, 12, 2);
        glow(lx, ly + 6, 22, 'rgba(255,244,210,0.95)', 0.55);
      }
      return true;
    }
    case 'ringpost': {
      // 링 기둥: 은빛 쇠기둥 · 코너 패드(v0 붉은 · v3 파란 · 나머지 흰)
      const cx = (i + i1) / 2, cy = (j + j1) / 2, pad = v === 0 ? '#c8302e' : v === 3 ? '#2a5ab8' : '#e8e6e0';
      B3(cx - 0.08, cy - 0.08, cx + 0.08, cy + 0.08, 0, h, '#a8acb2');
      box(cx - 0.17, cy - 0.17, cx + 0.17, cy + 0.17, 10, h - 4, pad, mixC(pad, '#000000'), mixC(pad, '#000000'));
      for (const z of [14, 23, 32]) B3(cx - 0.2, cy - 0.2, cx + 0.2, cy + 0.2, z - 1, z + 1, '#2a2a2e');
      return true;
    }
    case 'ringrope': {
      // 줄 세 가닥 (v0 앞 · v1 오른쪽 · v2 뒤 · v3 왼쪽 — 346차: 네 면이 저마다 제 자리에 선다) · 줄 사이를 묶는 짧은 끈
      const cols = ['#c8302e', '#f2f0ea', '#2a5ab8'], wide = v === 0 || v === 2;
      const a0: [number, number] = [i + 0.5, j + 0.5], b0: [number, number] = wide ? [i1 - 0.5, j + 0.5] : [i + 0.5, j1 - 0.5];
      for (const u of [0.33, 0.67]) { const x = a0[0] + (b0[0] - a0[0]) * u, y = a0[1] + (b0[1] - a0[1]) * u; line(P(x, y, 13), P(x, y, 32), 'rgba(236,232,220,0.55)', 1); }
      cols.forEach((cl, k) => { const z = 14 + k * 9; const a = P(a0[0], a0[1], z), b = P(b0[0], b0[1], z), m = P((a0[0] + b0[0]) / 2, (a0[1] + b0[1]) / 2, z - 1.5); g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 2; g.beginPath(); g.moveTo(a[0], a[1] + 1); g.quadraticCurveTo(m[0], m[1] + 1, b[0], b[1] + 1); g.stroke(); g.strokeStyle = cl; g.lineWidth = 2; g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo(m[0], m[1], b[0], b[1]); g.stroke(); });
      return true;
    }
    case 'cornerstool': {
      // 코너 의자 · 양동이 · 걸친 수건 (v0 붉은 코너 · v1 파란 코너)
      const col = v === 0 ? '#c8302e' : '#2a5ab8';
      box(i + 0.25, j + 0.25, i + 0.75, j + 0.75, 0, 10, '#d8d4cc', '#b8b4ac', '#9a968e');
      box(i + 0.2, j + 0.2, i + 0.8, j + 0.8, 10, 12, col, mixC(col, '#000000'), mixC(col, '#000000'));
      poly([P(i + 0.75, j + 0.3, 12), P(i + 0.75, j + 0.7, 12), P(i + 0.78, j + 0.7, 4), P(i + 0.78, j + 0.3, 4)], '#f2f0ea');
      { const [bx, by] = P(i + 0.2, j1 - 0.1, 0); g.fillStyle = '#8a9096'; g.fillRect(Math.round(bx) - 4, Math.round(by) - 7, 8, 7); g.fillStyle = '#5a7a8a'; g.beginPath(); g.ellipse(bx, by - 7, 4, 2, 0, 0, Math.PI * 2); g.fill(); }
      return true;
    }
  }
  return false;
}
/** 두 빛의 가운데 (어두운 면) — 짧게 */
function mixC(a: string, b: string): string {
  const p = (s: string) => [1, 3, 5].map((k) => parseInt(s.slice(k, k + 2), 16));
  const x = p(a), y = p(b === a ? '#000000' : b), m = b === a ? 0.12 : 0.28;
  return '#' + x.map((c, k) => Math.round(c * (1 - m) + y[k] * m).toString(16).padStart(2, '0')).join('');
}

/** 288차 얼음 밑 링의 벽: 1층 골함석 · 얼음 간판 · 전구 줄 / 지하 1층 페인트 벽 · 낡은 포스터 · 걸어 둔 몽콘 · 사당 / 지하 2층 현수막 · 줄 전구 · 사당 */
export function drawPitWalls(c: { g: CanvasRenderingContext2D; P: (x: number, y: number, z: number) => [number, number]; poly: (pts: [number, number][], col: string, a?: number) => void; W: number; H: number; info: InteriorInfo; WALL: number; night: boolean }) {
  const { g, P, poly, W, H, info, WALL, night } = c;
  const I = info.inst as { id: string; floor: number } | undefined;
  if (!isPit(I?.id)) return;
  const fl = I?.floor ?? 0;
  const onR = (x0: number, x2: number, z0: number, z1: number, col: string, a = 1) => poly([P(x0, 1, z0), P(x2, 1, z0), P(x2, 1, z1), P(x0, 1, z1)], col, a);
  const onL = (y0: number, y2: number, z0: number, z1: number, col: string, a = 1) => poly([P(1, y0, z0), P(1, y2, z0), P(1, y2, z1), P(1, y0, z1)], col, a);
  const glowAt = (x: number, y: number, r: number, col: string, a: number) => { g.save(); g.translate(x, y); g.scale(1, 0.6); const gr = g.createRadialGradient(0, 0, 0, 0, 0, r); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = a; g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill(); g.restore(); };
  /** 뒤 벽(R) · 왼쪽 벽(L)에 쓴 글 (벽면을 따라 기울인다) */
  const wtext = (side: 'R' | 'L', u: number, z: number, s: string, col: string, size: number, glowCol?: string) => {
    const [tx, ty] = side === 'R' ? P(u, 1.02, z) : P(1.02, u, z);
    g.save(); g.translate(tx, ty); g.transform(1, side === 'R' ? 0.5 : -0.5, 0, 1, 0, 0);
    g.font = `800 ${size}px sans-serif`; g.textAlign = 'center';
    if (glowCol) { g.shadowColor = glowCol; g.shadowBlur = night ? 10 : 6; }
    g.fillStyle = col; g.fillText(s, 0, 0); g.restore();
  };
  /** 천장에 매단 알전구 하나 */
  const bulb = (x: number, y: number, z: number) => { const [bx, by] = P(x, y, z); g.strokeStyle = '#1a1a1a'; g.lineWidth = 1; g.beginPath(); g.moveTo(bx, by - 18); g.lineTo(bx, by - 3); g.stroke(); g.fillStyle = '#fff2c0'; g.beginPath(); g.ellipse(bx, by, 2.5, 3, 0, 0, Math.PI * 2); g.fill(); glowAt(bx, by, 36, 'rgba(255,230,160,0.9)', night ? 0.4 : 0.22); };
  /** 사당 선반: 붉은 천 · 금빛 상 · 재스민 화환 · 붉은 음료 두 병 · 향 연기 */
  const shrine = (side: 'R' | 'L', u: number, z: number) => {
    const at = (du: number, dz: number) => side === 'R' ? P(u + du, 1.04, z + dz) : P(1.04, u + du, z + dz);
    const quad = (u0: number, u1: number, z0: number, z1: number, col: string) => poly([at(u0, z0), at(u1, z0), at(u1, z1), at(u0, z1)], col);
    quad(-0.7, 0.7, -2, 0, '#6a3a1e'); quad(-0.6, 0.6, 0, 14, '#a8202a'); quad(-0.2, 0.2, 2, 12, '#d9b44a');
    for (let k = 0; k < 7; k++) { const [fx, fy] = at(-0.55 + k * 0.18, 13 - Math.abs(k - 3) * 1.5); g.fillStyle = k % 2 ? '#f6f2e2' : '#e8b84a'; g.fillRect(Math.round(fx), Math.round(fy), 2, 2); }
    for (const du of [-0.45, 0.45]) { const [rx, ry] = at(du, 1); g.fillStyle = '#d02a2a'; g.fillRect(Math.round(rx) - 1, Math.round(ry) - 7, 3, 7); g.fillStyle = '#f2f2f2'; g.fillRect(Math.round(rx), Math.round(ry) - 9, 1, 2); }
    { const [sx, sy] = at(0.05, 16); g.strokeStyle = 'rgba(220,220,220,0.35)'; g.lineWidth = 1; g.beginPath(); g.moveTo(sx, sy); g.bezierCurveTo(sx + 3, sy - 6, sx - 3, sy - 10, sx + 1, sy - 16); g.stroke(); }
    const [gx, gy] = at(0, 8); glowAt(gx, gy, 26, 'rgba(255,90,60,0.9)', night ? 0.3 : 0.16);
  };
  onR(1, W - 1, 30, 32, info.trim); onL(1, H - 1, 30, 32, info.trim);
  if (fl === 0) {
    // 1층: 골함석 벽 (세로 골 · 녹물 자국) · 흰 판에 파란 글씨 '얼음' · 벽 달력 · 계단 쪽 '출입 금지' · 사당 · 천장 알전구 셋
    for (let x = 1.1; x < W - 1; x += 0.36) onR(x, x + 0.12, 34, WALL - 4, '#a2aab0', 0.5);
    for (let y = 1.1; y < H - 1; y += 0.36) onL(y, y + 0.12, 34, WALL - 4, '#949ca2', 0.5);
    for (const x of [3.2, 9.6, 15.1]) onR(x, x + 0.3, 40, WALL - 10, '#8a5a3a', 0.25);
    onR(11.6, 16.4, 62, 80, '#f2f2ec'); wtext('R', 14, 76, 'น้ำแข็ง', '#1e4aa8', 14); onR(11.6, 16.4, 62, 64, '#1e4aa8');
    onL(9.2, 10.4, 50, 68, '#f2efe6'); onL(9.2, 10.4, 64, 68, '#c8302e');
    onR(18.8, 21.4, 58, 68, '#c8302e'); wtext('R', 20.1, 65.5, 'ห้ามเข้า', '#ffffff', 8);
    shrine('L', 3.4, 62);
    for (const x of [6, 12.5, 18]) bulb(x, 6, 98);
  } else if (fl === 1 || fl === 2) {
    // 지하 1층 · 2층: 바랜 노랑 페인트 벽 · 낡은 시합 포스터 넷(얼굴이 지워진 챔피언) · 왼쪽 벽 걸어 둔 몽콘 셋 · 금연 표지 위 담배 얼룩 · 사당 · 알전구
    onR(1, W - 1, 34, WALL - 4, '#8a7a4a', 0.35); onL(1, H - 1, 34, WALL - 4, '#7e6e44', 0.35);
    for (const [x, col] of [[15.2, '#c8302e'], [17.1, '#2a5ab8'], [5.4, '#d9b44a']] as const) { onR(x, x + 1.5, 46, 74, '#e8e0c8'); onR(x + 0.1, x + 1.4, 62, 72, col); onR(x + 0.5, x + 1.0, 48, 60, '#3a2a22', 0.35); onR(x + 0.1, x + 1.4, 48, 50, '#2a2a2a', 0.6); }
    wtext('R', 6.15, 70, 'มวย', '#ffffff', 9);
    for (const y of [5.4, 7.2, 9.0]) { const [mx, my] = P(1.06, y, 66); g.strokeStyle = '#1a1a1a'; g.lineWidth = 1; g.beginPath(); g.moveTo(mx, my - 6); g.lineTo(mx, my - 2); g.stroke(); g.strokeStyle = '#e2c45a'; g.lineWidth = 2; g.beginPath(); g.ellipse(mx, my + 3, 6, 4, 0, 0, Math.PI * 2); g.stroke(); g.fillStyle = '#c8302e'; g.fillRect(Math.round(mx) - 1, Math.round(my) + 5, 2, 6); }
    onL(11.6, 13.2, 56, 66, '#f2f0ea'); { const [cx, cy] = P(1.03, 12.4, 61); g.strokeStyle = '#c8302e'; g.lineWidth = 2; g.beginPath(); g.ellipse(cx, cy, 4, 5, 0, 0, Math.PI * 2); g.stroke(); g.beginPath(); g.moveTo(cx - 3, cy - 3); g.lineTo(cx + 3, cy + 3); g.stroke(); }
    onL(11.2, 13.6, 66, WALL - 8, '#2a2420', 0.12);
    shrine('L', 3.2, 70);
    for (const x of [8, 15]) bulb(x, 8, 96);
  } else {
    // 지하 2층: 짙은 벽 · 뒤 벽 천 현수막 '얼음 밑 링' · 쩨홍 자리 위 배당 칠판 · 줄 전구 · 왼쪽 벽 사당 · 벽 쪽 그림자
    onR(1, W - 1, 34, WALL - 4, '#1a1416', 0.4); onL(1, H - 1, 34, WALL - 4, '#161012', 0.4);
    onR(5.2, 13.6, 72, 90, '#6a1418'); onR(5.2, 13.6, 72, 74, '#d9b44a'); onR(5.2, 13.6, 88, 90, '#d9b44a');
    wtext('R', 9.4, 85.5, 'เวทีใต้น้ำแข็ง', '#f6ead0', 12, '#ffcf6a');
    onR(15.6, 19.4, 50, 70, '#5a3a22'); onR(15.75, 19.25, 52, 68, '#23302a');
    for (let r = 0; r < 3; r++) { onR(15.95, 17.3, 63 - r * 5, 64 - r * 5, 'rgba(236,236,228,0.8)'); onR(17.7, 19.0, 63 - r * 5, 64 - r * 5, 'rgba(236,236,228,0.8)'); }
    onR(15.95, 17.4, 66, 67.5, '#c8302e'); onR(17.6, 19.05, 66, 67.5, '#2a5ab8');
    for (let x = 1.6; x < W - 1.5; x += 0.9) { const [bx, by] = P(x, 1.2, WALL - 6 - Math.sin(x) * 2); g.fillStyle = ['#ff6a4a', '#ffd84a', '#7affb0', '#6ab8ff'][Math.floor(x) % 4]; g.fillRect(Math.round(bx) - 1, Math.round(by) - 1, 2, 2); glowAt(bx, by, 8, 'rgba(255,220,160,0.9)', night ? 0.35 : 0.2); }
    for (let y = 1.6; y < H - 1.5; y += 0.9) { const [bx, by] = P(1.2, y, WALL - 6 - Math.cos(y) * 2); g.fillStyle = ['#ffd84a', '#ff6a4a', '#6ab8ff', '#7affb0'][Math.floor(y) % 4]; g.fillRect(Math.round(bx) - 1, Math.round(by) - 1, 2, 2); glowAt(bx, by, 8, 'rgba(255,220,160,0.9)', night ? 0.35 : 0.2); }
    shrine('L', 15.6, 60);
  }
}
