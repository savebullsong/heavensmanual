/**
 * 311차 — 도시 인스턴스 6: 바바오요 '산타마리아 장례식장' (Funeraria Santa María)
 *   이 도시에서 가장 장사가 잘되는 집. 간판은 늘 켜져 있고 문은 열려 있다 — 카르텔이 '미리 결제한' 장례를 치러 주는 곳.
 *   1층 꽃집 · 접수처 · 관 전시장 → 2층 빈소 · 추모식장 → 3층 조직원 전용 연회장 → (관 승강기) 지하 1층 냉장실 · 작업실 → 지하 2층 비밀 재판소.
 *   규칙 1 — 관: 날마다 관 몇 개는 비어 있지 않다. 뚜껑이 들썩이는 관 곁을 지나면 칼잡이가 튀어나온다. 빈 관엔 이름표만 있다.
 *   규칙 2 — 장의사 로메로: 삽으로 바닥을 찍어 내 발밑에 무덤을 판다. 검은 구덩이가 벌어지기 전에 비켜서야 한다. 체력이 반으로 줄면 관에서 집행인 둘이 일어난다.
 *   끝 — 재판석의 '선불 장부': 아직 살아 있는 사람들의 장례가 미리 결제되어 있다. 명단을 태우면 선업 0.2와 유가족이 될 뻔한 이들의 봉투, 선불금을 챙기면 악업. 하루 한 번.
 */
import type { Lang } from './i18n.ts';
import type { Look } from './character.ts';
import type { Furn } from './zone.ts';
import type { FCtx } from './furn120.ts';
import type { CiDef, CiFoeDef, CiMark, CiMob, CiPlan, CiTx, CiWallCtx } from './cityinst.ts';
import { ROMERO_LOOK } from './sprites.ts';

export const FUN_ID = 'ecFuneral';
export const FUN_ZONE = 'baba-centro';
/** 장부의 끝: 봉투 · 선불금 (방콕 바트 값) */
export const FUN_GIVE = 24_000, FUN_KEEP = 38_000;
/** 로메로의 무덤: 다음까지(초) · 벌어지기까지(초) · 반지름(칸) · 한 대 */
export const GRAVE_CD = 7.5, GRAVE_WARN = 1.35, GRAVE_R = 1.25, GRAVE_DMG: [number, number] = [150, 210];

export const FUN_FOES: Record<string, CiFoeDef> = {
  guard: { hp: 680, wp: 'pipe', look: 'guard', speed: 1.02, dmg: [16, 24], rate: 0.8, armor: ['cap#1a1a22'], gang: 'guard' },
  warden: { hp: 660, wp: 'pistol', look: 'guard', speed: 1, dmg: [19, 27], rate: 1.3, armor: ['cap#1a1a22'], gang: 'guard' },
  soldier: { hp: 700, wp: 'pistol', look: 'soldier', speed: 1.02, dmg: [20, 28], rate: 1.25 },
  gunner: { hp: 720, wp: 'smg', look: 'soldier', speed: 1, dmg: [9, 14], rate: 0.42 },
  blade: { hp: 740, wp: 'machete', look: 'blade', speed: 1.18, dmg: [21, 31], rate: 0.68 },
  exec: { hp: 980, wp: 'fireaxe', look: 'exec', speed: 1, dmg: [25, 36], rate: 1.05, size: 1.1, gang: 'enforcer' },
  romero: { hp: 5400, wp: 'shovel', look: 'romero', speed: 1.08, dmg: [38, 54], rate: 0.95, size: 1.08 },
};
/** 층마다 관의 자리 [i, j] (칸 가운데) — 날마다 이 가운데 몇이 '비어 있지 않다' */
export const FUN_COFFINS: [number, number][][] = [
  [[17.5, 6.4], [20.5, 6.4], [23.5, 6.4], [17.5, 11.4], [20.5, 11.4]],
  [[4.5, 5.4], [11.5, 5.4], [18.5, 5.4]],
  [],
  [[4.5, 9.4], [8.5, 9.4]],
  [],
];
/** 오늘 관에 숨은 칼잡이 (층:번호) — 하루 동안 모두에게 같다 */
export function funAmbush(day: string, fl: number, n: number): boolean { let h = 2166136261; for (const c of `${day}|${fl}|${n}`) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 15; return (FUN_V0[fl] + n) % 3 !== 0 && ((h >>> 0) % 100) < 70; } // 윗뚜껑이 열려 있는 관(셋 중 하나)에는 숨을 수 없다
/** 층마다 첫 관의 그림 번호 · 관의 나무 (뚜껑이 들썩일 때 같은 빛깔로) */
export const FUN_V0 = [0, 5, 0, 9, 0];
export const funWood = (fl: number, n: number) => WOOD[((FUN_V0[fl] + n) * 2 + 1) % 5];
/** 관의 가운데 */
export const funAt = (c: [number, number]): [number, number] => [Math.floor(c[0]), Math.floor(c[1]) - 0.5];

function plan(floor: number): CiPlan {
  const furn: Furn[] = [], marks: CiMark[] = [];
  const F = (i: number, j: number, w: number, d: number, h: number, k: string, v = 0) => furn.push({ i, j, w, d, h, kind: k, v });
  const M = (pre: string, list: [string, number, number][]): CiMob[] => list.map(([key, i, j], n) => ({ id: `${pre}${n}`, key, i, j }));
  FUN_COFFINS[floor].forEach(([i, j], k) => marks.push({ id: `k${k}`, i: Math.floor(i), j: Math.floor(j) + 0.6, r: 1.45 }));
  if (floor === 0) {
    // 1층: 왼쪽 꽃집(양동이 · 화환 틀 · 리본 작업대) · 가운데 대리석 접수대와 요금표 · 오른쪽 관 전시장(받침 위 관 다섯 · 가격표) · 기다리는 의자 · 성수 대신 물그릇
    const W = 27, H = 16;
    F(1, 3, 1, 4, 34, 'fnbucket', 0); F(3, 1, 4, 1, 40, 'fnflorist'); F(2, 9, 2, 1, 54, 'fnwreath', 0); F(4, 9, 2, 1, 54, 'fnwreath', 1); F(1, 12, 1, 2, 34, 'fnbucket', 1);
    F(9, 5, 4, 1, 30, 'fndesk'); F(9, 1, 3, 1, 50, 'fnurns'); F(13, 8, 3, 1, 12, 'fnbench', 0); F(8, 12, 3, 1, 12, 'fnbench', 1);
    for (const [k, [i, j]] of FUN_COFFINS[0].entries()) F(Math.floor(i) - 1, Math.floor(j) - 1, 2, 1, 26, 'fncoffin', k);
    F(23, 11, 2, 1, 20, 'fnlid', 0); F(14, 1, 3, 2, 96, 'fnstair', 0); F(25, 14, 1, 1, 30, 'fnplant', 0); F(7, 14, 1, 1, 30, 'fnplant', 1);
    return { W, H, floor: 'fnmarble', wall: '#e8e2d4', trim: '#5a3a5e', furn, marks, up: { i: 15, j: 3 }, exit: { i: 12, j: 14 },
      fromBelow: { i: 12, j: 13 }, fromAbove: { i: 15, j: 5 },
      mobs: M('f0', [['guard', 9, 4], ['guard', 10, 7], ['warden', 6, 3], ['guard', 5, 6], ['soldier', 19, 9], ['guard', 22, 8], ['warden', 25, 5], ['soldier', 24, 9], ['blade', 19, 13], ['guard', 22, 13], ['soldier', 6, 11], ['blade', 3, 7], ['guard', 21, 4]]) };
  }
  if (floor === 1) {
    // 2층: 뒤쪽 빈소 셋(칸막이 · 열린 관 · 촛대 · 화환) · 앞쪽 추모식장(의자 네 줄 · 연단 · 빈 액자) · 방명록 · 커피와 과자 탁자
    const W = 28, H = 17;
    for (const [k, [i, j]] of FUN_COFFINS[1].entries()) { const x = Math.floor(i); F(x - 1, Math.floor(j) - 1, 2, 1, 26, 'fncoffin', FUN_V0[1] + k); F(x - 2, 3, 1, 1, 46, 'fncandle', k); F(x + 1, 3, 1, 1, 46, 'fncandle', k + 1); F(x - 1, 1, 2, 1, 54, 'fnwreath', 2 + k); if (k < 2) F(x + 3, 1, 1, 5, 58, 'fnscreen', k); }
    F(23, 1, 4, 2, 96, 'fnstair', 0); F(1, 13, 3, 2, 1, 'fnstair', 1);
    for (let r = 0; r < 3; r++) { F(8, 9 + r * 2, 4, 1, 16, 'fnpew', r); F(14, 9 + r * 2, 4, 1, 16, 'fnpew', r + 3); }
    F(21, 11, 1, 2, 34, 'fnpulpit'); F(25, 10, 2, 1, 22, 'fnsnack'); F(6, 14, 1, 1, 26, 'fnbook'); F(26, 14, 1, 1, 30, 'fnplant', 2);
    return { W, H, floor: 'fncarpet', wall: '#6a4a5e', trim: '#c9a23e', furn, marks, up: { i: 24, j: 3 }, exit: { i: 2, j: 14 },
      fromBelow: { i: 4, j: 14 }, fromAbove: { i: 24, j: 5 },
      mobs: M('f1', [['blade', 8, 4], ['guard', 15, 4], ['soldier', 13, 7], ['soldier', 17, 7], ['guard', 6, 8], ['blade', 10, 12], ['warden', 13, 10], ['gunner', 19, 9], ['soldier', 19, 12], ['guard', 20, 14], ['blade', 22, 9], ['soldier', 25, 12], ['guard', 11, 15], ['gunner', 22, 15]]) };
  }
  if (floor === 2) {
    // 3층 조직원 전용 연회장: 붉고 검은 바둑판 · 긴 연회상 둘(음식 그득) · 바 · 무대(빈 마이크 · 북) · 현금 세는 상 · 관 승강기
    const W = 27, H = 17;
    F(2, 1, 3, 2, 1, 'fnstair', 1); F(7, 1, 7, 2, 40, 'fnbar'); F(16, 1, 5, 2, 10, 'fnstage'); F(23, 1, 3, 2, 78, 'fnstairlift', 0);
    F(6, 7, 7, 2, 20, 'fnfeast', 0); F(6, 12, 7, 2, 20, 'fnfeast', 1); F(17, 8, 2, 2, 20, 'fncount'); F(21, 11, 2, 2, 20, 'fnround', 0); F(16, 13, 2, 2, 20, 'fnround', 1);
    F(1, 9, 1, 3, 14, 'fnsofa', 0); F(25, 7, 1, 2, 50, 'fnaccord');
    return { W, H, floor: 'fncheck', wall: '#5a1e1e', trim: '#d8b04a', furn, marks, up: { i: 24, j: 3 }, exit: { i: 3, j: 2 },
      fromBelow: { i: 3, j: 4 }, fromAbove: { i: 24, j: 5 },
      mobs: M('f2', [['soldier', 9, 4], ['soldier', 12, 4], ['gunner', 17, 4], ['blade', 15, 5], ['soldier', 9, 10], ['blade', 12, 10], ['soldier', 5, 11], ['exec', 15, 10], ['gunner', 16, 7], ['blade', 20, 12], ['soldier', 14, 14], ['gunner', 24, 11], ['blade', 9, 15], ['soldier', 19, 15], ['blade', 23, 14]]) };
  }
  if (floor === 3) {
    // 지하 1층: 뒤 벽 냉장 서랍 열여덟 · 스테인리스 작업대 둘(흰 천이 덮였다) · 분장 상 · 약품 선반 · 얼음 상자 · 호스와 배수구 · 바퀴 침대
    const W = 26, H = 16;
    F(1, 1, 2, 2, 78, 'fnstairlift', 1); F(5, 1, 9, 1, 64, 'fndrawer'); F(16, 1, 4, 1, 54, 'fnjars'); F(22, 1, 3, 2, 1, 'fnstair', 2);
    for (const [k, [i, j]] of FUN_COFFINS[3].entries()) F(Math.floor(i) - 1, Math.floor(j) - 1, 2, 1, 26, 'fncoffin', FUN_V0[3] + k);
    F(12, 6, 3, 1, 22, 'fntable', 0); F(17, 6, 3, 1, 22, 'fntable', 1); F(13, 11, 3, 1, 26, 'fnmakeup'); F(20, 10, 2, 1, 16, 'fngurney', 0); F(23, 7, 1, 2, 22, 'fnice'); F(5, 13, 2, 1, 16, 'fngurney', 1); F(18, 13, 2, 1, 30, 'fnpine');
    return { W, H, floor: 'fntile', wall: '#a8bcbc', trim: '#4a6468', furn, marks, up: { i: 23, j: 2 }, exit: { i: 1, j: 3 },
      fromBelow: { i: 3, j: 4 }, fromAbove: { i: 23, j: 5 },
      mobs: M('f3', [['guard', 9, 4], ['blade', 11, 4], ['soldier', 15, 4], ['warden', 17, 4], ['exec', 14, 8], ['blade', 10, 8], ['soldier', 18, 8], ['gunner', 21, 8], ['blade', 7, 11], ['guard', 11, 12], ['soldier', 17, 11], ['gunner', 22, 12], ['blade', 3, 12], ['exec', 13, 14]]) };
  }
  // 지하 2층 비밀 재판소: 거친 돌벽 · 높은 재판석 · 피고석 대신 세워 둔 관 · 방청석 · 유리 갓 등 · 선불 장부가 놓인 단 · 벽의 명패 자리
  const W = 25, H = 17;
  F(1, 1, 3, 2, 96, 'fnstair', 3); F(9, 1, 8, 2, 46, 'fnbench2'); F(12, 6, 1, 1, 64, 'fndock'); F(17, 4, 2, 1, 26, 'fnledger');
  for (let r = 0; r < 2; r++) { F(5, 10 + r * 3, 5, 1, 16, 'fnpew', 6 + r); F(15, 10 + r * 3, 5, 1, 16, 'fnpew', 8 + r); }
  F(6, 1, 1, 1, 62, 'fncandle', 6); F(19, 1, 1, 1, 62, 'fncandle', 7); F(22, 6, 1, 4, 40, 'fnshovels'); F(22, 13, 2, 1, 20, 'fnlid', 1); F(2, 7, 1, 3, 40, 'fnscale');
  marks.push({ id: 'ledger', i: 18, j: 5.8, r: 1.25 });
  return { W, H, floor: 'fnstone', wall: '#4a4642', trim: '#2a2624', furn, marks, exit: { i: 2, j: 3 },
    fromBelow: { i: 3, j: 5 },
    mobs: M('f4', [['romero', 13, 4], ['exec', 9, 5], ['exec', 16, 6], ['gunner', 8, 8], ['soldier', 18, 8], ['blade', 12, 9], ['exec', 12, 12], ['soldier', 6, 12], ['blade', 20, 11], ['gunner', 17, 15], ['soldier', 11, 15], ['blade', 21, 5]]) };
}

// ───────── 글 ─────────
export interface TxFun extends CiTx {
  knock: string[]; empty: string[]; jump: string[];
  grave: string; graveHint: string; half: string[]; prepaid: string;
  romeroUp: string; doneToday: string; open: string; rows: string; mine: string;
  burn: string; take: string; later: string; burnLines: string[]; takeLines: string[]; burnToast: string; takeToast: string;
}
const KO: TxFun = {
  bldg: '산타마리아 장례식장', plate: 'FUNERARIA SANTA MARÍA',
  floors: ['1층 꽃집 · 접수처 · 관 전시장', '2층 빈소 · 추모식장', '3층 조직원 전용 연회장', '지하 1층 냉장실 · 작업실', '지하 2층 비밀 재판소'],
  find: ['(낮인데 간판에 불이 들어와 있다. 문 앞 화환의 리본에는 날짜가 적혀 있다. 내일 날짜다.)', '(영정이 놓일 자리에 거울이 걸려 있다. 들여다보면 내가 있다.)', '…꽃은 싱싱하고, 우는 사람은 하나도 없다.'],
  findToast: '산타마리아 장례식장 — 문은 늘 열려 있다',
  locked: '(문은 열려 있는데, 아무도 먼저 나오지 않는다.)',
  enterAsk: '산타마리아 장례식장에 들어갈까? 이 도시의 카르텔이 뒷일을 맡기는 곳이다. 뚜껑이 들썩이는 관 곁은 조심해야 한다. 지하 2층까지 다섯 층.',
  floorIn: [
    ['(요금표 맨 윗줄: “선불 할인 30%”. 그 밑에 작은 글씨로 “본인 부담”.)', '꽃집의 냉장고가 웅웅거린다. 국화 스무 다발에 이름표가 벌써 꽂혀 있다.', '전시된 관마다 치수가 적혀 있다. 내 키에 맞는 것이 세 개나 된다.'],
    ['(빈소 셋. 셋 다 영정 자리가 비었다.)', '방명록에는 오늘 날짜의 서명이 가득한데, 글씨가 모두 같다.', '의자 줄이 똑바르다. 너무 똑바르다. 아무도 앉은 적이 없는 것 같다.'],
    ['(음식이 아직 따뜻하다. 접시마다 총알이 하나씩 젓가락 받침처럼 놓여 있다.)', '무대의 마이크가 켜져 있다. 누군가 방금까지 노래를 불렀다.', '벽에 작은 문이 있다. 사람이 타기엔 낮고, 누워서 타기엔 딱 맞는 승강기.'],
    ['(숨이 하얗게 나온다. 바깥은 삼십 도인데.)', '냉장 서랍마다 번호가 있다. 18번만 이름이 적혀 있다. “예약”.', '분장 상 위의 거울에 누군가 립스틱으로 적었다. 웃는 얼굴로 해 주세요.'],
    ['(천장이 낮다. 위층의 음악이 심장 소리처럼 내려온다.)', '재판석은 셋인데 의자는 하나다.', '피고석이 관이다. 서서 들어가게 되어 있다.'],
  ],
  title: { guard: '장례식장 경비원', warden: '장례식장 경비원', soldier: '카르텔 조직원', gunner: '카르텔 조직원', blade: '칼잡이', exec: '집행인', romero: '장의사 로메로' },
  bark: {
    guard: ['조문 시간 끝났습니다.', '신발 벗으세요. 아니, 벗을 필요 없겠네.', '꽃은 만지지 마세요. 다 임자가 있어요.', '(무전기에 대고 숫자를 부른다)'],
    warden: ['누구 유족이세요? 아직 아니라고요?', '번호표 받고 누우세요.', '여기서 뛰면 안 됩니다. 총알이 더 빨라서요.', '지하는 직원만 갑니다. 손님은 나중에요.'],
    soldier: ['꽃값은 네가 내라.', '여기 온 사람은 다 검은 옷을 입지. 넌 왜 색깔이 있냐.', '큰소리 내지 마. 위층에 어르신들 식사 중이야.', '강이 가까워서 좋다니까. 뒷정리가 빨라.'],
    gunner: ['한 탄창이면 조사가 끝나.', '화환에 뭐라고 써 줄까?', '벽은 어제 칠했어. 비켜서 맞아.', '누워. 어차피 누울 거잖아.'],
    blade: ['치수 좀 재자.', '관이 작네. 좀 덜어 내야겠다.', '조용히 해. 자는 사람들 깨.', '(칼등으로 관 뚜껑을 똑똑 두드린다)'],
    exec: ['판결은 아래에서 내린다. 집행은 어디서나 하고.', '고개를 숙여. 기도하는 것처럼.', '이름을 부르면 대답하지 마라. 대답한 놈부터다.', '도끼는 두 번 쓰지 않는다.'],
    romero: ['선불로 결제하고 죽으시면 유가족분들의 부담이 줄어듭니다.', '손님 키가… 백칠십… 아니, 조금 줄어들겠군요.', '참나무로 하시겠습니까, 소나무로 하시겠습니까. 불에 타는 건 똑같습니다.', '저는 사람을 해치지 않아요. 자리를 마련해 드릴 뿐이지요.', '서두르지 마세요. 늦게 오신 분은 한 분도 없습니다.', '꽃은 서비스입니다.'],
  },
  hurt: ['윽!', '예복 더러워지잖아!', '관 하나 더 짜라!', '커헉!'],
  spot: ['산 사람이 들어왔다!', '저 사람, 예약 손님인가?', '문 닫아! 조문 끝났다!', '검은 옷이 아니야!'],
  bossDown: '장의사 로메로가 제 손으로 판 자리에 누웠다 — 단 위에 선불 장부가 펼쳐져 있다',
  resetNote: '장례식장을 나왔다 — 30분이 지나면 다음 장례 준비로 다시 사람이 선다',
  floorClear: '이 층은 조용해졌다. 원래 이런 곳이어야 했다', floorLeft: '이 층에 {n} 남았다',
  knock: ['(관 뚜껑이 들썩인다)', '(안에서 누군가 두드린다)', '(뚜껑 틈으로 숨소리가 샌다)'],
  empty: ['(빈 관이다. 안감에 이름표만 꽂혀 있다. 아직 이름은 없다.)', '(빈 관이다. 베개가 푹신하다. 잠깐 누워 볼까 싶을 만큼.)', '(빈 관이다. 뚜껑 안쪽에 손톱자국이 있다.)', '(빈 관이다. 가격표가 뒤집혀 있다.)'],
  jump: ['다음 손님!', '자리 비었다, 들어와!', '기다리느라 허리 나가는 줄 알았네!', '깨우지 말랬지!'],
  grave: '발밑이 꺼진다 — 비켜서!', graveHint: '로메로가 삽으로 찍은 자리는 무덤이 된다. 검은 구덩이가 벌어지기 전에 한 걸음 비켜서면 산다', half: ['일어나세요. 손님 오셨습니다.', '연장이 더 필요하겠군요. 두 분, 나오시지요.'], prepaid: '선불 장부',
  romeroUp: '장부는 로메로의 손이 닿는 곳에 있다. 그가 서 있는 동안은 펼칠 수 없다.',
  doneToday: '(장부의 오늘 자리는 비어 있다. 재만 조금 남았다.)',
  open: '선불 장부가 펼쳐져 있다. 이름, 날짜, 금액, 그리고 낸 사람. 날짜는 모두 내일 이후다.',
  rows: '이름이 스물두 개. 빵집 주인, 교사, 버스 기사, 시장의 국수 장수. 아직 다들 살아서 저녁을 먹고 있을 것이다.',
  mine: '맨 아래 줄은 잉크가 덜 말랐다. 내 이름이다. 완납.',
  burn: '명단을 태운다', take: '선불금을 챙긴다', later: '조금 더 둘러본다',
  burnLines: ['(촛불에 모서리를 댄다. 이름은 돈보다 천천히 탄다.)', '(마지막 줄까지 재가 되자, 위층의 음악이 뚝 멎는다.)'],
  takeLines: ['(금고의 지폐는 이름별로 묶여 있다. 고무줄을 하나씩 푼다.)', '(장부는 그대로 덮어 둔다. 스물두 명은 아무것도 모른 채 잠들 것이다.)'],
  burnToast: '문 앞에 봉투가 놓여 있다. 보낸 사람은 적혀 있지 않다 — {p}', takeToast: '선불금을 챙겼다 — {p}',
};
const TH: TxFun = {
  bldg: 'ร้านจัดงานศพซานตามาเรีย', plate: 'FUNERARIA SANTA MARÍA',
  floors: ['ชั้น 1 ร้านดอกไม้ · ต้อนรับ · ห้องโชว์โลง', 'ชั้น 2 ห้องตั้งศพ · ห้องพิธี', 'ชั้น 3 ห้องเลี้ยงเฉพาะสมาชิก', 'ชั้นใต้ดิน 1 ห้องเย็น · ห้องงาน', 'ชั้นใต้ดิน 2 ศาลลับ'],
  find: ['(กลางวันแสก ๆ แต่ป้ายเปิดไฟ ริบบิ้นบนพวงหรีดหน้าประตูเขียนวันที่ไว้ เป็นวันที่ของพรุ่งนี้)', '(ตรงที่ควรตั้งรูปมีกระจกแขวนอยู่ มองเข้าไปก็เห็นตัวเอง)', '…ดอกไม้สดมาก แต่ไม่มีใครร้องไห้สักคน'],
  findToast: 'ร้านจัดงานศพซานตามาเรีย — ประตูเปิดอยู่เสมอ',
  locked: '(ประตูเปิดอยู่ แต่ไม่มีใครเดินออกมาก่อน)',
  enterAsk: 'จะเข้าไปในร้านจัดงานศพซานตามาเรียไหม ที่นี่แก๊งของเมืองฝากให้จัดการเรื่องหลังจบงาน ระวังโลงที่ฝาขยับ มีห้าชั้น ลงไปถึงใต้ดินชั้นสอง',
  floorIn: [
    ['(บรรทัดบนสุดของป้ายราคา: “จ่ายล่วงหน้าลด 30%” ข้างล่างตัวเล็ก ๆ ว่า “ผู้ตายออกเอง”)', 'ตู้แช่ของร้านดอกไม้ครางหึ่ง ๆ เบญจมาศยี่สิบช่อปักป้ายชื่อไว้แล้ว', 'โลงที่โชว์เขียนขนาดไว้ทุกใบ มีสามใบที่พอดีกับตัวเรา'],
    ['(ห้องตั้งศพสามห้อง ที่วางรูปว่างทั้งสามห้อง)', 'สมุดเยี่ยมมีลายเซ็นของวันนี้เต็มหน้า แต่ลายมือเหมือนกันหมด', 'เก้าอี้เรียงตรงมาก ตรงเกินไป เหมือนไม่เคยมีใครนั่ง'],
    ['(อาหารยังอุ่น ทุกจานมีกระสุนวางอยู่หนึ่งนัดเหมือนที่วางตะเกียบ)', 'ไมค์บนเวทียังเปิดอยู่ เมื่อครู่มีใครร้องเพลง', 'ผนังมีประตูเล็ก ๆ เตี้ยไปสำหรับยืน แต่พอดีสำหรับนอน ลิฟต์ส่งโลง'],
    ['(ลมหายใจเป็นควันขาว ทั้งที่ข้างนอกสามสิบองศา)', 'ลิ้นชักเย็นมีหมายเลขทุกช่อง มีแค่ช่อง 18 ที่เขียนไว้ว่า “จอง”', 'กระจกบนโต๊ะแต่งหน้ามีใครเอาลิปสติกเขียนไว้ ขอหน้ายิ้มนะคะ'],
    ['(เพดานต่ำ เสียงเพลงจากข้างบนลงมาเหมือนเสียงหัวใจ)', 'บัลลังก์ศาลมีสามที่ แต่มีเก้าอี้ตัวเดียว', 'คอกจำเลยคือโลง ออกแบบให้ยืนเข้าไป'],
  ],
  title: { guard: 'ยามร้านจัดงานศพ', warden: 'ยามร้านจัดงานศพ', soldier: 'สมาชิกคาร์เทล', gunner: 'สมาชิกคาร์เทล', blade: 'มือมีด', exec: 'เพชฌฆาต', romero: 'สัปเหร่อโรเมโร' },
  bark: {
    guard: ['หมดเวลาเคารพศพแล้วครับ', 'ถอดรองเท้าด้วย อ้อ ไม่ต้องถอดแล้วมั้ง', 'อย่าแตะดอกไม้ มีเจ้าของหมดแล้ว', '(พูดตัวเลขใส่วิทยุ)'],
    warden: ['ญาติใครครับ ยังไม่ใช่เหรอ', 'รับบัตรคิวแล้วนอนลงเลย', 'ในนี้ห้ามวิ่ง เพราะกระสุนเร็วกว่า', 'ชั้นใต้ดินเข้าได้แค่พนักงาน ลูกค้าไว้ทีหลัง'],
    soldier: ['ค่าดอกไม้แกจ่ายเองนะ', 'คนที่มาที่นี่ใส่ชุดดำกันหมด ทำไมแกมีสี', 'อย่าเสียงดัง ผู้ใหญ่กินข้าวอยู่ชั้นบน', 'ใกล้แม่น้ำก็ดีอย่างนี้ เก็บกวาดเร็ว'],
    gunner: ['แม็กเดียวจบคำไว้อาลัย', 'จะให้เขียนอะไรบนพวงหรีดดี', 'ผนังเพิ่งทาเมื่อวาน ขยับไปโดนตรงอื่น', 'นอนลง ยังไงก็ต้องนอนอยู่แล้ว'],
    blade: ['ขอวัดตัวหน่อย', 'โลงเล็กไป ต้องตัดออกบ้าง', 'เงียบ ๆ เดี๋ยวคนนอนตื่น', '(เอาสันมีดเคาะฝาโลงเบา ๆ)'],
    exec: ['คำตัดสินอยู่ข้างล่าง ส่วนการลงโทษทำที่ไหนก็ได้', 'ก้มหัวลง เหมือนตอนสวดมนต์', 'ถ้าเรียกชื่ออย่าขานรับ ใครขานก่อนโดนก่อน', 'ขวานไม่ต้องใช้สองครั้ง'],
    romero: ['ถ้าชำระล่วงหน้าแล้วค่อยเสียชีวิต จะช่วยลดภาระของครอบครัวได้นะครับ', 'ความสูงของคุณลูกค้า… ร้อยเจ็ดสิบ… อืม เดี๋ยวคงสั้นลงนิดหน่อย', 'จะรับไม้โอ๊กหรือไม้สนดีครับ เวลาไหม้ก็เหมือนกัน', 'ผมไม่ทำร้ายใครครับ แค่จัดที่ให้', 'ไม่ต้องรีบครับ ยังไม่เคยมีใครมาสายสักคน', 'ดอกไม้แถมครับ'],
  },
  hurt: ['อึก!', 'ชุดพิธีเปื้อนหมด!', 'ต่อโลงเพิ่มอีกใบ!', 'แค่ก!'],
  spot: ['คนเป็นเข้ามา!', 'คนนั้นจองไว้หรือเปล่า', 'ปิดประตู! หมดเวลาเคารพศพ!', 'ไม่ได้ใส่ชุดดำ!'],
  bossDown: 'สัปเหร่อโรเมโรลงไปนอนในหลุมที่ขุดเอง — บนแท่นมีบัญชีจ่ายล่วงหน้าเปิดอยู่',
  resetNote: 'ออกจากร้านจัดงานศพแล้ว — อีก 30 นาทีคนจะกลับมาเตรียมงานถัดไป',
  floorClear: 'ชั้นนี้เงียบลงแล้ว อย่างที่ควรจะเป็น', floorLeft: 'ชั้นนี้เหลืออีก {n}',
  knock: ['(ฝาโลงขยับ)', '(มีใครเคาะจากข้างใน)', '(เสียงลมหายใจลอดออกมาจากร่องฝา)'],
  empty: ['(โลงเปล่า มีแค่ป้ายชื่อปักอยู่ที่ผ้าบุ ยังไม่มีชื่อ)', '(โลงเปล่า หมอนนุ่มจนอยากลองนอนสักพัก)', '(โลงเปล่า ด้านในฝามีรอยเล็บ)', '(โลงเปล่า ป้ายราคาถูกคว่ำไว้)'],
  jump: ['คนต่อไป!', 'ว่างแล้ว เข้ามาเลย!', 'รอจนหลังจะหักอยู่แล้ว!', 'บอกแล้วว่าอย่าปลุก!'],
  grave: 'พื้นใต้เท้ายุบ — หลบ!', graveHint: 'ตรงที่โรเมโรเอาพลั่วตอกจะกลายเป็นหลุมศพ ก้าวหลบก่อนหลุมดำเปิดก็รอด', half: ['ตื่นได้แล้วครับ ลูกค้ามา', 'คงต้องใช้เครื่องมือเพิ่ม สองท่าน เชิญออกมาครับ'], prepaid: 'บัญชีจ่ายล่วงหน้า',
  romeroUp: 'บัญชีอยู่ในระยะมือของโรเมโร ตราบใดที่เขายังยืนอยู่ก็เปิดไม่ได้',
  doneToday: '(หน้าของวันนี้ว่างเปล่า เหลือแค่ขี้เถ้านิดหน่อย)',
  open: 'บัญชีจ่ายล่วงหน้าเปิดอยู่ ชื่อ วันที่ จำนวนเงิน และคนจ่าย วันที่ทั้งหมดคือพรุ่งนี้เป็นต้นไป',
  rows: 'มียี่สิบสองชื่อ เจ้าของร้านขนมปัง ครู คนขับรถเมล์ คนขายก๋วยเตี๋ยวในตลาด ตอนนี้ทุกคนคงยังนั่งกินข้าวเย็นกันอยู่',
  mine: 'บรรทัดล่างสุดหมึกยังไม่แห้ง เป็นชื่อของฉัน ชำระครบแล้ว',
  burn: 'เผารายชื่อ', take: 'เอาเงินจ่ายล่วงหน้าไป', later: 'ขอดูต่ออีกหน่อย',
  burnLines: ['(จ่อมุมกระดาษกับเปลวเทียน ชื่อคนไหม้ช้ากว่าเงิน)', '(พอบรรทัดสุดท้ายเป็นเถ้า เสียงเพลงข้างบนก็หยุดกึก)'],
  takeLines: ['(ธนบัตรในเซฟมัดแยกตามชื่อ ค่อย ๆ แกะหนังยางทีละเส้น)', '(ปิดบัญชีไว้อย่างเดิม คนยี่สิบสองคนคงหลับไปโดยไม่รู้อะไรเลย)'],
  burnToast: 'มีซองวางอยู่หน้าประตู ไม่ได้เขียนชื่อคนส่ง — {p}', takeToast: 'เอาเงินจ่ายล่วงหน้าไปแล้ว — {p}',
};
const EN: TxFun = {
  bldg: 'Santa María Funeral Home', plate: 'FUNERARIA SANTA MARÍA',
  floors: ['1F Florist · reception · coffin showroom', '2F Viewing rooms · service hall', '3F Members-only banquet hall', 'B1 Cold room · workroom', 'B2 The secret court'],
  find: ['(Broad daylight, and the sign is lit. The ribbon on the wreath by the door has a date on it. Tomorrow\'s.)', '(Where the portrait should go there is a mirror. Look into it and there you are.)', '...The flowers are fresh, and nobody is crying.'],
  findToast: 'Santa María Funeral Home — the door is always open',
  locked: '(The door is open, but nobody comes out first.)',
  enterAsk: 'Go into the Santa María Funeral Home? The cartel leaves its aftermath here. Watch out for coffins whose lids twitch. Five floors, down to a second basement.',
  floorIn: [
    ['(Top line of the price list: “30% off when you pay in advance.” Below it, smaller: “payable by the deceased.”)', 'The florist\'s fridge hums. Twenty bunches of chrysanthemums already have name tags in them.', 'Every coffin on display has its measurements on a card. Three of them would fit you.'],
    ['(Three viewing rooms. No portrait in any of them.)', 'The guest book is full of today\'s signatures. They are all in the same handwriting.', 'The chairs are in straight rows. Too straight. As if nobody has ever sat in them.'],
    ['(The food is still warm. There is one bullet beside each plate, like a place card.)', 'The microphone on the stage is on. Somebody was singing a moment ago.', 'There is a small door in the wall. Too low to stand in. Just right for lying down. A lift for coffins.'],
    ['(Your breath comes out white. It\'s thirty degrees outside.)', 'The cold drawers are numbered. Only number 18 has a word on it: “Reserved.”', 'Someone has written on the make-up mirror in lipstick. A smiling face, please.'],
    ['(The ceiling is low. The music upstairs comes down like a heartbeat.)', 'There are three places on the bench and only one chair.', 'The dock is a coffin. You are meant to stand in it.'],
  ],
  title: { guard: 'Funeral home guard', warden: 'Funeral home guard', soldier: 'Cartel member', gunner: 'Cartel member', blade: 'Bladesman', exec: 'Executioner', romero: 'Romero the undertaker' },
  bark: {
    guard: ['Visiting hours are over.', 'Shoes off, please. Actually, you won\'t need to.', 'Don\'t touch the flowers. They\'re all spoken for.', '(Reads numbers into a radio)'],
    warden: ['Whose family are you? Nobody\'s yet?', 'Take a number and lie down.', 'No running in here. The bullets are faster.', 'Basement is staff only. Customers come later.'],
    soldier: ['You\'re paying for the flowers.', 'Everyone who comes here wears black. Why are you in colour?', 'Keep it down. The elders are eating upstairs.', 'River\'s close. Tidying up is quick.'],
    gunner: ['One magazine and the eulogy\'s done.', 'What do you want on the wreath?', 'We painted that wall yesterday. Get hit over there.', 'Lie down. You\'re going to anyway.'],
    blade: ['Let me take your measurements.', 'Coffin\'s a bit small. We\'ll have to trim.', 'Quiet. You\'ll wake them.', '(Taps a coffin lid with the back of the blade)'],
    exec: ['Sentences are passed downstairs. We carry them out anywhere.', 'Bow your head. As if you were praying.', 'If I call your name, don\'t answer. The one who answers goes first.', 'I never need the axe twice.'],
    romero: ['Pay in advance before you die and you\'ll ease the burden on your family.', 'Your height would be... one seventy... well, a little less soon.', 'Oak or pine? They burn just the same.', 'I don\'t hurt people. I only prepare the place.', 'No need to hurry. Nobody has ever been late.', 'The flowers are on the house.'],
  },
  hurt: ['Ugh!', 'Mind the suit!', 'Build one more box!', 'Gah!'],
  spot: ['A live one just walked in!', 'Is that one booked?', 'Shut the doors! Viewing\'s over!', 'That\'s not black!'],
  bossDown: 'Romero the undertaker lies in the hole he dug himself — the prepaid ledger is open on the stand',
  resetNote: 'You left the funeral home — after 30 minutes people will be back to prepare the next service',
  floorClear: 'This floor has gone quiet. The way a place like this should be', floorLeft: '{n} left on this floor',
  knock: ['(The coffin lid twitches)', '(Someone knocks from inside)', '(Breathing leaks out round the lid)'],
  empty: ['(An empty coffin. A name tag is pinned to the lining. No name yet.)', '(An empty coffin. The pillow is soft enough to make you want to lie down for a minute.)', '(An empty coffin. There are nail marks inside the lid.)', '(An empty coffin. The price tag has been turned over.)'],
  jump: ['Next customer!', 'It\'s free, get in!', 'My back was killing me in there!', 'I said don\'t wake me!'],
  grave: 'The floor is giving way — move!', graveHint: 'Where Romero drives his shovel, a grave opens. Step aside before the black pit opens and you live', half: ['Wake up. We have a customer.', 'I\'ll need more tools. Gentlemen, if you please.'], prepaid: 'The prepaid ledger',
  romeroUp: 'The ledger is within Romero\'s reach. You can\'t open it while he is standing.',
  doneToday: '(Today\'s page is blank. A little ash is left.)',
  open: 'The prepaid ledger lies open. Name, date, amount, and who paid. Every date is tomorrow or later.',
  rows: 'Twenty-two names. A baker, a teacher, a bus driver, a noodle seller from the market. All of them must be alive and eating dinner right now.',
  mine: 'The ink on the last line is still wet. It is your name. Paid in full.',
  burn: 'Burn the list', take: 'Take the prepaid money', later: 'Look around a little more',
  burnLines: ['(You hold a corner to the candle. Names burn slower than money.)', '(When the last line turns to ash, the music upstairs stops dead.)'],
  takeLines: ['(The notes in the safe are bundled by name. You take the rubber bands off one by one.)', '(You close the ledger as it was. Twenty-two people will go to sleep knowing nothing.)'],
  burnToast: 'There is an envelope at the door. No sender — {p}', takeToast: 'You took the prepaid money — {p}',
};
export const XFUN: Record<Lang, TxFun> = { ko: KO, th: TH, en: EN };

// ───────── 옷 ─────────
const SKINS = ['#c89a74', '#a87450', '#8a5a3c'];
function look(def: CiFoeDef, key: string, seed: number): Look {
  const sk = seed % 3, skin = SKINS[sk], hc = ['#1a1412', '#2a201a'][seed % 2];
  if (def.look === 'romero') return ROMERO_LOOK;
  const suit = (jacket: string, pants: string, shirt: string, tie: string, gold = '#c9a23e') => ({ sex: 'm', build: 1, skin: 1, hair: 0, hairColor: 0, top: 0, bottom: 0, outfit: 'mafia', cols: { 1: skin, 3: jacket, 4: pants, 5: '#0e0c0c', 10: shirt, 12: tie, 14: gold, 15: '#0a0808' } }) as Look;
  if (def.look === 'exec') return { sex: 'm', build: 1, skin: 1, hair: 0, hairColor: 0, top: 0, bottom: 0, outfit: 'robber', cols: { 1: skin, 3: '#16141a', 8: '#0c0a0e', 4: '#1a181e', 5: '#0e0c10', 7: '#3a1a22', 15: '#0a0a0a' } } as Look; // 검은 두건
  if (def.look === 'blade') return { sex: seed % 5 === 0 ? 'f' : 'm', build: 1, skin: 1, hair: 0, hairColor: 0, top: 0, bottom: 0, outfit: 'robber', cols: { 1: skin, 3: ['#e8e2d2', '#3a3a40', '#5a2a30'][seed % 3], 8: ['#8a2a22', '#e8e2d2', '#1a1a1e'][seed % 3], 4: '#22222a', 5: '#1a1410', 7: '#4a3a2a', 15: '#141414' } } as Look;
  if (def.look === 'soldier') return seed % 3 === 0 ? suit('#1a1a1f', '#16161a', '#f2f0ea', '#5a1a2a') : ({ sex: 'm', build: 1 + (seed % 2), skin: 1, hair: [5, 0, 1][seed % 3], hairColor: 0, top: 0, bottom: 0, outfit: 'casualL', cols: { 1: skin, 2: hc, 3: ['#1c1c22', '#f4f1e8', '#5a1e2a'][seed % 3], 9: ['#1c1c22', '#f4f1e8', '#5a1e2a'][seed % 3], 4: '#1a1a20', 5: '#0e0c0c', 14: '#e0b040' } } as Look);
  return { sex: key === 'warden' && seed % 2 ? 'f' : 'm', build: 1 + (seed % 2), skin: 1, hair: [5, 0, 1][seed % 3], hairColor: 0, top: 0, bottom: 0, outfit: 'casualL', cols: { 1: skin, 2: hc, 3: '#4a3a52', 9: '#4a3a52', 4: '#24202a', 5: '#0e0c10' } } as Look; // 경비원: 보랏빛 제복
}

// ───────── 그림 ─────────
const EXTRA: Record<string, number> = { fnbucket: 30, fnflorist: 34, fnwreath: 14, fndesk: 26, fnurns: 10, fnbench: 6, fncoffin: 40, fnlid: 30, fnstair: 26, fnplant: 40, fncandle: 26, fnscreen: 6, fnpew: 8, fnpulpit: 24, fnsnack: 20, fnbook: 14, fnbar: 30, fnstage: 60, fnstairlift: 16, fnfeast: 34, fncount: 20, fnround: 20, fnsofa: 14, fnaccord: 8, fndrawer: 6, fnjars: 8, fntable: 16, fnmakeup: 50, fngurney: 14, fnice: 14, fnpine: 10, fnbench2: 40, fndock: 16, fnledger: 20, fnshovels: 14, fnscale: 24 };
const FLOWERS = ['#f4f1e8', '#e8d24a', '#d84a5e', '#b06ac8', '#f0a0b8', '#ffffff'];
/** 관 나무 다섯 가지: 참나무 · 자개 흰 관 · 검은 옻 · 붉은 마호가니 · 초록 금속 */
const WOOD: [string, string, string, string][] = [['#8a5a34', '#6e4426', '#5a361c', '#d8b04a'], ['#f0ece2', '#d8d2c4', '#c2bcae', '#c9a23e'], ['#26222a', '#1a171e', '#121016', '#c0c4c8'], ['#7a2a22', '#5e1e18', '#4a1610', '#e2c45a'], ['#3e5e52', '#2e4a40', '#243c34', '#d8dcd8']];
function drawFurn(kind: string, c: FCtx): boolean {
  if (!kind.startsWith('fn')) return false;
  const { g, P, poly, box, B3, i, j, i1, j1, h, v, night } = c;
  let sd = 97 + v * 131 + i * 37 + j * 53;
  const rr = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  const flat = (x0: number, y0: number, x2: number, y2: number, z: number, col: string, a = 1) => poly([P(x0, y0, z), P(x2, y0, z), P(x2, y2, z), P(x0, y2, z)], col, a);
  const glow = (x: number, y: number, r: number, col: string, a: number) => { g.save(); g.translate(x, y); g.scale(1, 0.5); const gr = g.createRadialGradient(0, 0, 0, 0, 0, r); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = a; g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill(); g.restore(); };
  const line = (a: [number, number], b: [number, number], col: string, w = 1) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); };
  const dot = (p: [number, number], col: string, w = 1, hh = 1) => { g.fillStyle = col; g.fillRect(Math.round(p[0]), Math.round(p[1]), w, hh); };
  const oval = (x: number, y: number, rx: number, ry: number, col: string) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fill(); };
  const onF = (x0: number, x2: number, z0: number, z1: number, col: string, a = 1, y = j1 + 0.01) => poly([P(x0, y, z0), P(x2, y, z0), P(x2, y, z1), P(x0, y, z1)], col, a);
  const onS = (y0: number, y2: number, z0: number, z1: number, col: string, a = 1, x = i1 + 0.01) => poly([P(x, y0, z0), P(x, y2, z0), P(x, y2, z1), P(x, y0, z1)], col, a);
  const cx = (i + i1) / 2, cy = (j + j1) / 2;
  const flame = (x: number, y: number, s = 1) => { oval(x, y - 3 * s, 1.6 * s, 3.4 * s, '#ff9a2a'); oval(x, y - 2.4 * s, 0.9 * s, 2 * s, '#fff0b0'); glow(x, y - 2, 34 * s, 'rgba(255,200,110,0.95)', night ? 0.55 : 0.32); };
  const bloom = (x: number, y: number, r: number, col: string) => { oval(x, y + 1, r, r * 0.8, 'rgba(0,0,0,0.25)'); oval(x, y, r, r * 0.82, col); dot([x - 1, y - 1], '#fff8d8', 2, 1); };
  switch (kind) {
    case 'fnbucket': {
      // 꽃 양동이 줄: 두 단 나무 받침 · 양은 양동이 · 색색의 국화와 백합 · 꽂아 둔 이름표
      const n = Math.round((j1 - j) / 0.62);
      box(i + 0.05, j + 0.05, i1 - 0.35, j1 - 0.05, 0, 12, '#7a5636', '#5e4026', '#4c321c');
      for (let r = 0; r < 2; r++) for (let q = 0; q < n; q++) {
        const x = i + 0.32 + r * 0.42, y = j + 0.34 + q * 0.62, z = r === 0 ? 12 : 0, [a, b] = P(x, y, z);
        g.fillStyle = '#6e787e'; g.beginPath(); g.moveTo(a - 7, b - 13); g.lineTo(a + 7, b - 13); g.lineTo(a + 5, b + 1); g.lineTo(a - 5, b + 1); g.closePath(); g.fill(); g.fillStyle = '#98a2a8'; g.fillRect(Math.round(a) - 5, Math.round(b) - 11, 3, 10); oval(a, b - 13, 7, 3, '#3a4a2e');
        const col = FLOWERS[(q + r * 2 + v) % FLOWERS.length]; for (let k = 0; k < 9; k++) line([a, b - 13], [a + (rr() - 0.5) * 16, b - 20 - rr() * 8], '#4a7a3a', 1); for (let k = 0; k < 11; k++) bloom(a + (rr() - 0.5) * 17, b - 19 - rr() * 11, 2.6 + rr(), k % 4 === 3 ? '#f4f1e8' : col);
        if ((q + r) % 2) { line([a + 5, b - 14], [a + 7, b - 32], '#8a6a4a', 1); g.fillStyle = '#fffdf4'; g.fillRect(Math.round(a) + 4, Math.round(b) - 36, 8, 5); g.fillStyle = '#5a5248'; g.fillRect(Math.round(a) + 5, Math.round(b) - 34, 5, 1); }
      }
      return true;
    }
    case 'fnflorist': {
      // 꽃집 작업대: 줄무늬 차양 · 리본 두루마리 · 가위 · 자른 줄기 · 유리문 꽃 냉장고
      box(i + 1.7, j + 0.1, i1, j1 - 0.05, 0, 26, '#c8b08a', '#a48e6a', '#8e7a58'); onF(i + 1.75, i1 - 0.05, 3, 22, '#b89e76', 1, j1 - 0.04);
      for (let q = 0; q < 5; q++) { const [x, y] = P(i + 2.0 + q * 0.36, j + 0.35, 27); oval(x, y - 3, 4, 4, ['#5a3a6e', '#1a1a1e', '#f4f1e8', '#c9a23e', '#8a2a3a'][q]); oval(x, y - 3, 1.4, 1.4, '#2a2420'); }
      for (let q = 0; q < 12; q++) { const [x, y] = P(i + 2 + rr() * 1.8, j + 0.55 + rr() * 0.3, 26.5); line([x, y], [x + 5, y + (rr() - 0.5) * 4], '#4e8a3e', 1); } { const [x, y] = P(i + 3.5, j + 0.72, 27); line([x - 4, y], [x + 4, y - 3], '#c0c8cc', 1.5); line([x - 4, y - 3], [x + 4, y], '#c0c8cc', 1.5); }
      box(i, j + 0.05, i + 1.55, j1 - 0.1, 0, 62, '#e8ecec', '#c8d0d0', '#b2bcbc'); onF(i + 0.1, i + 1.45, 6, 56, '#16323a', 1, j1 - 0.09); for (let r = 0; r < 3; r++) { onF(i + 0.1, i + 1.45, 20 + r * 16, 21 + r * 16, '#c8d8d8', 0.8, j1 - 0.085); for (let q = 0; q < 8; q++) { const [x, y] = P(i + 0.2 + q * 0.16, j1 - 0.085, 10 + r * 16); bloom(x, y - rr() * 4, 3, FLOWERS[(q + r) % 6]); } } onF(i + 0.75, i + 0.78, 6, 56, '#e8ecec', 1, j1 - 0.08); { const [x, y] = P(i + 0.8, j1, 34); glow(x, y, 50, 'rgba(190,240,250,0.9)', 0.32); }
      for (let q = 0; q < 8; q++) { const x = i + 1.6 + q * 0.3; poly([P(x, j + 0.05, 74), P(x + 0.3, j + 0.05, 74), P(x + 0.3, j + 0.75, 62), P(x, j + 0.75, 62)], q % 2 ? '#f4f1e8' : '#7a4a86'); }
      return true;
    }
    case 'fnwreath': {
      // 화환: 세 발 이젤 · 둥근 꽃 고리 · 비스듬한 검은 리본(날짜는 내일)
      const z0 = h - 4, [x, y] = P(cx, cy, z0 - 18); line(P(cx - 0.45, cy + 0.2, 0), P(cx, cy, h), '#6a4a30', 2); line(P(cx + 0.45, cy + 0.2, 0), P(cx, cy, h), '#6a4a30', 2); line(P(cx, cy - 0.35, 0), P(cx, cy, h), '#54381f', 2);
      const base = ['#f4f1e8', '#e8d24a', '#d84a5e', '#b06ac8', '#f0a0b8'][v % 5]; g.strokeStyle = '#2e5a34'; g.lineWidth = 11; g.beginPath(); g.ellipse(x, y, 17, 19, 0, 0, Math.PI * 2); g.stroke();
      for (let q = 0; q < 34; q++) { const t = (q / 34) * Math.PI * 2, k = 1 + (rr() - 0.5) * 0.4; bloom(x + Math.cos(t) * 17 * k, y + Math.sin(t) * 19 * k, 2.6 + rr() * 1.4, q % 5 === 0 ? '#ffffff' : q % 3 === 0 ? '#8ab86a' : base); }
      g.save(); g.translate(x, y); g.rotate(-0.42); g.fillStyle = '#1a1420'; g.fillRect(-23, -4, 46, 8); g.fillStyle = '#d8b04a'; g.font = "700 6px 'Arial Narrow', Arial, sans-serif"; g.textAlign = 'center'; g.fillText('MAÑANA', 0, 2.4); g.restore();
      return true;
    }
    case 'fndesk': {
      // 접수대: 줄무늬 대리석 · 금테 · 종 · 번호표 · 세워 둔 요금표(선불 할인) · 휴지 상자
      box(i, j + 0.1, i1, j1 - 0.05, 0, h - 3, '#efe8da', '#d2c9b8', '#bcb29e'); for (let q = 0; q < 7; q++) { const x = i + 0.2 + rr() * (i1 - i - 0.6); line(P(x, j1 - 0.04, 3 + rr() * 6), P(x + 0.35, j1 - 0.04, 12 + rr() * 12), 'rgba(120,104,90,0.45)', 1); } onF(i, i1, 3, 4.5, '#c9a23e', 1, j1 - 0.035); onF(i, i1, h - 6, h - 4.5, '#c9a23e', 1, j1 - 0.035); box(i - 0.05, j + 0.05, i1 + 0.05, j1, h - 3, h, '#3a2a40', '#2a1e30', '#221826');
      { const [x, y] = P(i + 0.6, j + 0.6, h); oval(x, y, 5, 2.4, '#8a6a2a'); oval(x, y - 2.4, 4, 3, '#e2c45a'); dot([x - 1, y - 7], '#e2c45a', 2, 2); }
      { const [x, y] = P(cx + 0.3, j + 0.5, h); g.fillStyle = '#2a2024'; g.fillRect(Math.round(x) - 15, Math.round(y) - 26, 30, 24); g.fillStyle = '#f8f4e8'; g.fillRect(Math.round(x) - 13, Math.round(y) - 24, 26, 20); g.fillStyle = '#a82a2a'; g.font = "800 8px 'Arial Narrow', Arial, sans-serif"; g.textAlign = 'center'; g.fillText('-30%', x, y - 16); g.fillStyle = '#6a6058'; for (let q = 0; q < 3; q++) g.fillRect(Math.round(x) - 10, Math.round(y) - 13 + q * 3, 20 - q * 3, 1); }
      { const [x, y] = P(i1 - 0.6, j + 0.55, h); g.fillStyle = '#e8e2f0'; g.fillRect(Math.round(x) - 6, Math.round(y) - 6, 12, 6); g.fillStyle = '#ffffff'; g.fillRect(Math.round(x) - 2, Math.round(y) - 10, 4, 5); }
      return true;
    }
    case 'fnurns': {
      // 유골함 진열장: 유리 선반 세 줄 · 도자기 · 놋쇠 · 나무 함 · 값표
      box(i, j, i1, j + 0.7, 0, h + 8, '#5a3e2a', '#48301f', '#3a2618'); for (let r = 0; r < 3; r++) { onF(i + 0.1, i1 - 0.1, 4 + r * 17, 19 + r * 17, '#2a1c14', 1, j + 0.71); for (let q = 0; q < 6; q++) { const [x, y] = P(i + 0.35 + q * 0.46, j + 0.72, 5 + r * 17); const col = ['#d8d2c4', '#c9a23e', '#5a7a8a', '#8a5a34', '#b8bec2', '#7a3a4a'][(q + r * 2) % 6]; oval(x, y - 5, 4, 5, col); g.fillStyle = col; g.fillRect(Math.round(x) - 2, Math.round(y) - 12, 4, 3); dot([x - 2, y - 7], '#ffffff', 1, 3); g.fillStyle = '#f4ecd4'; g.fillRect(Math.round(x) - 2, Math.round(y) + 1, 4, 2); } onF(i + 0.05, i1 - 0.05, 3 + r * 17, 4 + r * 17, '#c9a23e', 1, j + 0.72); }
      { const [x, y] = P(cx, j + 0.8, 36); glow(x, y, 60, 'rgba(255,225,170,0.8)', 0.22); }
      return true;
    }
    case 'fnbench': case 'fnsofa': {
      const col = kind === 'fnsofa' ? ['#7a1a1e', '#5e1216', '#4a0e12'] : ['#5a4a6a', '#46384f', '#382c40'];
      if (j1 - j > i1 - i) { box(i + 0.05, j + 0.05, i1 - 0.1, j1 - 0.05, 0, 9, col[1], col[2], col[2]); box(i + 0.3, j + 0.15, i1 - 0.12, j1 - 0.15, 9, 13, col[0], col[1], col[2]); box(i + 0.02, j + 0.05, i + 0.3, j1 - 0.05, 9, h + 12, col[0], col[1], col[2]); for (let q = 1; q < 3; q++) line(P(i + 0.3, j + q, 13.2), P(i1 - 0.12, j + q, 13.2), col[2], 1); for (let q = 0; q < 6; q++) dot(P(i + 0.31, j + 0.4 + q * 0.45, 20), '#d8b04a', 1, 1); }
      else { box(i + 0.05, j + 0.25, i1 - 0.05, j1 - 0.1, 0, 7, '#3a2a20', '#2e2018', '#241810'); box(i + 0.05, j + 0.25, i1 - 0.05, j1 - 0.1, 7, 11, col[0], col[1], col[2]); box(i + 0.05, j + 0.1, i1 - 0.05, j + 0.28, 7, h + 8, col[0], col[1], col[2]); for (let q = 1; q < 3; q++) onF(i + q - 0.01, i + q + 0.02, 8, h + 7, col[2], 1, j + 0.29); }
      return true;
    }
    case 'fncoffin': {
      // 관: 낮은 받침 · 여섯 모 몸통 · 놋쇠 손잡이 셋 · 어떤 것은 윗뚜껑이 반쯤 열려 흰 누비 안감과 베개 · 전시장에는 치수표
      const [t, l, r, metal] = WOOD[(v * 2 + 1) % 5], y0 = j + 0.12, y2 = j1 - 0.12, x0 = i + 0.08, x2 = i1 - 0.08, z = 9, zt = h - 2;
      box(i + 0.35, j + 0.25, i1 - 0.35, j1 - 0.22, 0, z, '#2a2024', '#201820', '#181218');
      const top: [number, number][] = [[x0, cy - 0.2], [x0 + 0.45, y0], [x2, cy - 0.24], [x2, cy + 0.24], [x0 + 0.45, y2], [x0, cy + 0.2]];
      const face = (a: [number, number], b: [number, number], col: string) => poly([P(a[0], a[1], z), P(b[0], b[1], z), P(b[0], b[1], zt), P(a[0], a[1], zt)], col);
      face(top[5], top[4], l); face(top[4], top[3], l); face(top[3], top[2], r);
      poly(top.map(([a, b]) => P(a, b, zt)), t); poly(top.map(([a, b]) => P(cx + (a - cx) * 0.86, cy + (b - cy) * 0.72, zt + 2.5)), t); poly(top.map(([a, b]) => P(cx + (a - cx) * 0.8, cy + (b - cy) * 0.6, zt + 2.6)), l, 0.35);
      for (const u of [0.28, 0.52, 0.76]) { const a = top[4], b = top[3], x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u, [px, py] = P(x, y, (z + zt) / 2 + 1); g.strokeStyle = metal; g.lineWidth = 1.6; g.beginPath(); g.arc(px, py - 1, 3.2, 0.1, Math.PI - 0.1); g.stroke(); }
      if (v % 3 === 0) { // 열린 윗뚜껑
        const a = (k: number, m: number) => P(x0 + 0.1 + k * 0.72, y0 + 0.08 + m * (y2 - y0 - 0.16), zt + 2.7); poly([a(0, 0.2), a(1, 0), a(1, 1), a(0, 0.8)], '#f6f1e6'); for (let q = 1; q < 4; q++) line(a(q / 4, 0.08), a(q / 4, 0.92), '#d8cfbc', 1); { const [px, py] = a(0.3, 0.5); oval(px, py, 8, 4, '#ffffff'); oval(px, py + 1, 6, 2, '#e4dccb'); }
        poly([P(x0 + 0.1, y0 + 0.2, zt + 3), P(x0 + 0.85, y0 + 0.02, zt + 3), P(x0 + 0.85, y0 - 0.12, zt + 27), P(x0 + 0.1, y0 + 0.06, zt + 27)], l); poly([P(x0 + 0.17, y0 + 0.2, zt + 5), P(x0 + 0.78, y0 + 0.04, zt + 5), P(x0 + 0.78, y0 - 0.06, zt + 24), P(x0 + 0.17, y0 + 0.09, zt + 24)], '#efe7d6');
      } else { const [px, py] = P(x0 + 0.8, cy, zt + 3); for (let q = 0; q < 9; q++) bloom(px + (rr() - 0.5) * 20, py + (rr() - 0.5) * 7 - 2, 2.4, FLOWERS[(q + v) % 6]); }
      if (v < 5) { const [x, y] = P(x2 - 0.2, y2 + 0.15, 10); g.fillStyle = '#fffdf4'; g.fillRect(Math.round(x) - 7, Math.round(y) - 6, 14, 9); g.fillStyle = '#5a5248'; g.font = "700 6px Arial, sans-serif"; g.textAlign = 'center'; g.fillText(['190', '175', '168', '182', '171'][v], x, y); }
      return true;
    }
    case 'fnlid': {
      // 벽에 기대 세운 관 뚜껑
      const [t, l] = WOOD[(v * 3) % 5]; for (let q = 0; q < 2; q++) { const x = i + 0.15 + q * 0.95; poly([P(x + 0.1, j + 0.85, 0), P(x + 0.6, j + 0.85, 0), P(x + 0.78, j + 0.5, 34), P(x + 0.6, j + 0.35, 48), P(x + 0.12, j + 0.35, 48), P(x - 0.05, j + 0.5, 34)], q ? '#5a4632' : l); poly([P(x + 0.18, j + 0.86, 4), P(x + 0.52, j + 0.86, 4), P(x + 0.66, j + 0.52, 33), P(x + 0.55, j + 0.38, 44), P(x + 0.17, j + 0.38, 44), P(x + 0.06, j + 0.52, 33)], q ? '#7a6248' : t); }
      return true;
    }
    case 'fnstair': {
      if (v === 1 || v === 2) { // 내려가는 계단: 구멍 · 디딤판 · 난간 (v2 콘크리트 · 붉은 비상등)
        const cold = v === 2, base = cold ? [118, 128, 130] : [150, 120, 96]; flat(i, j, i1, j1, 0.2, '#0a080a'); g.save(); { const q = [P(i, j, 0), P(i1, j, 0), P(i1, j1, 0), P(i, j1, 0)]; g.beginPath(); q.forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.clip(); } for (let s = 0; s < 6; s++) { const y0 = j + 0.12 + s * 0.31, z = -3 - s * 7, k = 1 - s * 0.14; poly([P(i + 0.25, y0, z), P(i1 - 0.25, y0, z), P(i1 - 0.25, y0 + 0.28, z), P(i + 0.25, y0 + 0.28, z)], `rgb(${base.map((q) => Math.round(q * k)).join(',')})`); if (!cold) poly([P(i + 0.7, y0, z + 0.2), P(i1 - 0.7, y0, z + 0.2), P(i1 - 0.7, y0 + 0.28, z + 0.2), P(i + 0.7, y0 + 0.28, z + 0.2)], `rgba(122,42,56,${k})`); } g.restore();
        const rail = cold ? '#5a686c' : '#c9a23e'; for (const x of [i + 0.1, i1 - 0.1]) { for (const y of [j + 0.1, cy, j1 - 0.1]) B3(x - 0.03, y - 0.03, x + 0.03, y + 0.03, 0, 28, rail); line(P(x, j + 0.1, 28), P(x, j1 - 0.1, 28), rail, 2.4); } line(P(i + 0.1, j + 0.1, 28), P(i1 - 0.1, j + 0.1, 28), rail, 2.4); if (cold) { const [x, y] = P(cx, j + 0.9, 4); glow(x, y + 4, 46, 'rgba(255,60,40,0.9)', 0.4); }
        return true; }
      // 올라가는 계단: 붉은 융단(위층) · 돌계단(v3 지하 2층)
      const stone = v === 3, st = stone ? ['#7a746c', '#5e5952', '#4c4842'] : ['#e8e0d0', '#c8beac', '#b2a894']; onF(i, i1, 0, h, stone ? '#2e2a28' : '#5a3a4e', 1, j + 0.05);
      { const n = 8, dep = (j1 - j - 0.1) / n; for (let s = n - 1; s >= 0; s--) { const y2 = j1 - s * dep, y0 = y2 - dep; box(i + 0.2, y0, i1 - 0.2, y2, 0, (s + 1) * 9.5, st[0], st[1], st[2]); if (!stone) { flat(i + 0.8, y0, i1 - 0.8, y2, (s + 1) * 9.5 + 0.2, '#8a2a3a'); onF(i + 0.8, i1 - 0.8, s * 9.5, (s + 1) * 9.5, '#6e1e2c', 1, y2 + 0.005); } } }
      for (const x of [i + 0.12, i1 - 0.12]) { const rail = stone ? '#3a3632' : '#c9a23e'; line(P(x, j1 - 0.05, 32), P(x, j + 0.2, 100), rail, 3); for (let s = 0; s < 5; s++) { const u = s / 4, y = j1 - 0.05 - u * (j1 - j - 0.25); line(P(x, y, 4 + u * 68), P(x, y, 32 + u * 68), rail, 1.5); } }
      { const [x, y] = P(cx, j + 0.12, h - 6); glow(x, y + 4, 46, stone ? 'rgba(255,190,110,0.9)' : 'rgba(255,230,190,0.9)', 0.34); }
      return true;
    }
    case 'fnplant': {
      const [x, y] = P(cx, cy, 0); g.fillStyle = '#4a3a52'; g.beginPath(); g.moveTo(x - 9, y - 16); g.lineTo(x + 9, y - 16); g.lineTo(x + 6, y + 2); g.lineTo(x - 6, y + 2); g.closePath(); g.fill(); oval(x, y - 16, 9, 4, '#2a201a');
      for (let q = 0; q < 13; q++) { const t = -Math.PI / 2 + (q - 6) * 0.23, L = 26 + rr() * 16, ex = x + Math.cos(t) * L * 0.9, ey = y - 18 + Math.sin(t) * L; g.strokeStyle = q % 2 ? '#3a7a44' : '#2a5e36'; g.lineWidth = 4; g.beginPath(); g.moveTo(x, y - 17); g.quadraticCurveTo((x + ex) / 2, ey + 6, ex, ey + 6); g.stroke(); } for (let q = 0; q < 4; q++) bloom(x - 8 + q * 6, y - 44 + rr() * 10, 3.4, '#f4f1e8');
      return true;
    }
    case 'fncandle': {
      // 놋쇠 촛대 셋 · 바닥에 흘린 촛농
      const [bx, by] = P(cx, cy, 0); oval(bx, by, 12, 5, '#8a6a2a'); for (const [ox, z] of [[-9, h - 16], [0, h - 6], [9, h - 12]] as const) { line([bx + ox * 0.5, by - 1], [bx + ox, by - z], '#c9a23e', 2.4); oval(bx + ox, by - z, 4, 2, '#e2c45a'); g.fillStyle = '#f6f0de'; g.fillRect(Math.round(bx + ox) - 2, Math.round(by - z) - 11, 4, 11); g.fillStyle = '#ddd2b4'; g.fillRect(Math.round(bx + ox) + 1, Math.round(by - z) - 10, 1, 9); flame(bx + ox, by - z - 11, 0.9); }
      return true;
    }
    case 'fnscreen': {
      // 빈소 칸막이: 접이 나무 틀 · 보라 천 주름
      const n = Math.round(j1 - j); for (let q = 0; q < n; q++) { const o = q % 2 ? 0.3 : 0.55, o2 = q % 2 ? 0.55 : 0.3, y0 = j + q, a = P(i + o, y0, 0), b = P(i + o2, y0 + 1, 0), H = h; const quad = (u0: number, u2: number, z0: number, z1: number, col: string) => { const X = (u: number) => a[0] + (b[0] - a[0]) * u, Y = (u: number) => a[1] + (b[1] - a[1]) * u; poly([[X(u0), Y(u0) - z0], [X(u2), Y(u2) - z0], [X(u2), Y(u2) - z1], [X(u0), Y(u0) - z1]], col); }; quad(0, 1, 0, H, '#3a261a'); quad(0.06, 0.94, 5, H - 4, q % 2 ? '#6e4a7a' : '#7e5a8a'); for (let k = 1; k < 6; k++) quad(0.06 + k * 0.147, 0.09 + k * 0.147, 5, H - 4, '#5a3a66'); quad(0, 1, H - 4, H - 2, '#c9a23e'); }
      return true;
    }
    case 'fnpew': {
      // 줄 의자: 짙은 나무 등받이 · 납작한 방석 · 접어 둔 안내지
      const [t, l, r] = v >= 6 ? ['#4a3a2e', '#38291f', '#2c2018'] : ['#6a4630', '#523422', '#422818']; box(i + 0.05, j + 0.3, i1 - 0.05, j1 - 0.12, 6, 10, t, l, r); for (const x of [i + 0.08, cx, i1 - 0.16]) box(x, j + 0.35, x + 0.08, j1 - 0.15, 0, 6, l, r, r); box(i + 0.05, j + 0.16, i1 - 0.05, j + 0.3, 6, h + 10, t, l, r); onF(i + 0.15, i1 - 0.15, h + 3, h + 6, l, 1, j + 0.31); if (v < 6) flat(i + 0.12, j + 0.36, i1 - 0.12, j1 - 0.16, 10.4, '#7a4a6a'); for (let q = 0; q < 3; q++) if (rr() < 0.6) { const [x, y] = P(i + 0.5 + q * 1.2, cy + 0.12, 11); poly([[x - 4, y], [x + 1, y - 2], [x + 5, y], [x, y + 2]], '#f6f1e6'); }
      return true;
    }
    case 'fnpulpit': {
      box(i + 0.15, j + 0.3, i1 - 0.1, j1 - 0.3, 0, h, '#6a4630', '#523422', '#422818'); onS(j + 0.5, j1 - 0.5, 6, h - 6, '#7e563c', 1, i1 - 0.09); onS(j + 0.7, j1 - 0.7, 12, h - 12, '#c9a23e', 1, i1 - 0.085); flat(i + 0.1, j + 0.25, i1 - 0.05, j1 - 0.25, h + 1, '#7e563c'); { const [x, y] = P(cx, cy, h + 1); poly([[x - 9, y - 1], [x, y - 5], [x + 9, y - 1], [x, y + 4]], '#f6f1e6'); line([x - 6, y - 1], [x + 1, y - 4], '#8a8070', 1); line([x + 4, y], [x + 7, y - 20], '#2a2a2e', 1.5); oval(x + 7, y - 21, 2.6, 2.6, '#3a3a40'); }
      return true;
    }
    case 'fnsnack': {
      box(i + 0.05, j + 0.1, i1 - 0.05, j1 - 0.05, 0, h - 2, '#f4f1e8', '#d8d2c6', '#c4beb0'); for (let q = 0; q < 8; q++) onF(i + 0.15 + q * 0.23, i + 0.2 + q * 0.23, 0, h - 3, '#c8c0b0', 1, j1 - 0.04); box(i, j + 0.05, i1, j1, h - 2, h, '#fffdf6', '#e2dccf', '#d0c9ba'); { const [x, y] = P(i + 0.5, cy, h); g.fillStyle = '#b8bec2'; g.fillRect(Math.round(x) - 5, Math.round(y) - 17, 10, 16); g.fillStyle = '#e0e4e6'; g.fillRect(Math.round(x) - 4, Math.round(y) - 16, 2, 14); g.fillStyle = '#2a2024'; g.fillRect(Math.round(x) - 5, Math.round(y) - 19, 10, 3); } for (let q = 0; q < 6; q++) { const [x, y] = P(i + 1 + (q % 3) * 0.28, j + 0.4 + Math.floor(q / 3) * 0.3, h); oval(x, y, 4, 2, '#ffffff'); oval(x, y - 1, 2.6, 1.6, ['#c88a4a', '#7a4a2a', '#e8c87a'][q % 3]); }
      return true;
    }
    case 'fnbook': {
      box(cx - 0.12, cy - 0.12, cx + 0.12, cy + 0.12, 0, h - 3, '#c9a23e', '#a07e2a', '#8a6a20'); flat(cx - 0.42, cy - 0.34, cx + 0.42, cy + 0.34, h - 1, '#3a2a40'); flat(cx - 0.36, cy - 0.28, cx, cy + 0.28, h, '#fffaf0'); flat(cx, cy - 0.28, cx + 0.36, cy + 0.28, h, '#f2ead8'); for (let q = 0; q < 4; q++) { line(P(cx - 0.3, cy - 0.18 + q * 0.12, h + 0.3), P(cx - 0.06, cy - 0.18 + q * 0.12, h + 0.3), '#4a4a7a', 0.8); line(P(cx + 0.06, cy - 0.18 + q * 0.12, h + 0.3), P(cx + 0.3, cy - 0.18 + q * 0.12, h + 0.3), '#4a4a7a', 0.8); }
      return true;
    }
    case 'fnbar': {
      // 연회장 바: 거울 벽과 술병 세 줄 · 검은 상판 · 붉은 누빔 앞판 · 네온 테 · 걸상 넷
      box(i, j, i1, j + 0.4, 0, h + 34, '#2a1214', '#1e0c0e', '#160809'); onF(i + 0.2, i1 - 0.2, 32, h + 30, '#4a3a3e', 1, j + 0.41); for (let r = 0; r < 3; r++) { onF(i + 0.2, i1 - 0.2, 32 + r * 14, 33 + r * 14, '#d8b04a', 1, j + 0.42); for (let q = 0; q < 22; q++) { const [x, y] = P(i + 0.35 + q * 0.295, j + 0.43, 33 + r * 14); g.fillStyle = ['#8a5a2a', '#2a6a4a', '#d8c8a0', '#6a2a2a', '#4a6a8a', '#e0a040'][(q * 5 + r * 3) % 6]; const hh = 7 + (q * 7 + r) % 4; g.fillRect(Math.round(x) - 1, Math.round(y) - hh, 3, hh); g.fillRect(Math.round(x), Math.round(y) - hh - 2, 1, 2); } }
      box(i, j + 1.15, i1, j1 - 0.2, 0, 28, '#1a1416', '#7a1a1e', '#5e1216'); for (let q = 0; q < 14; q++) for (let r = 0; r < 2; r++) dot(P(i + 0.25 + q * 0.5, j1 - 0.19, 9 + r * 10), '#d8b04a', 2, 2); onF(i, i1, 24, 26, '#ff5a4a', 1, j1 - 0.19); { for (let q = 0; q < 4; q++) { const [x, y] = P(i + 1 + q * 1.6, j1 - 0.19, 25); glow(x, y, 46, 'rgba(255,70,50,0.9)', 0.24); } } for (let q = 0; q < 5; q++) { const [x, y] = P(i + 0.7 + q * 1.35, j + 1.5, 28); oval(x, y, 2.6, 1.3, '#d8e4e8'); g.fillStyle = 'rgba(220,235,240,0.75)'; g.fillRect(Math.round(x) - 2, Math.round(y) - 6, 4, 6); g.fillStyle = '#c88a3a'; g.fillRect(Math.round(x) - 1, Math.round(y) - 3, 3, 3); }
      return true;
    }
    case 'fnstage': {
      // 무대: 낮은 단 · 붉은 커튼 · 큰북과 작은북 · 켜진 마이크 · 조명 둘
      box(i, j, i1, j1, 0, h, '#3a2420', '#2a1814', '#20120e'); for (let q = 0; q < 10; q++) onF(i + q * 0.5, i + q * 0.5 + 0.25, h - 4, h - 1, '#d8b04a', 1, j1 + 0.005); for (let q = 0; q < 14; q++) { const x = i + 0.05 + q * 0.35; poly([P(x, j + 0.1, h), P(x + 0.35, j + 0.1, h), P(x + 0.35, j + 0.1, h + 56), P(x, j + 0.1, h + 56)], q % 2 ? '#8a1e22' : '#6e1418'); } onF(i, i1, h + 50, h + 58, '#a82a2a', 1, j + 0.12); for (let q = 0; q < 12; q++) dot(P(i + 0.2 + q * 0.42, j + 0.13, h + 50), '#e2c45a', 2, 3);
      { const [x, y] = P(i + 1.3, j + 0.9, h); oval(x, y - 9, 11, 11, '#c8a040'); oval(x, y - 9, 9, 9, '#f2ead8'); oval(x - 14, y - 12, 6, 4, '#c0c4c8'); g.fillStyle = '#a82a2a'; g.fillRect(Math.round(x) - 20, Math.round(y) - 12, 12, 8); line([x + 13, y - 2], [x + 14, y - 26], '#8a8e92', 1); oval(x + 14, y - 26, 8, 2.4, '#e2c45a'); } { const [x, y] = P(cx + 0.6, j + 1.4, h); line([x, y], [x, y - 32], '#2a2a2e', 1.6); oval(x, y, 6, 2.6, '#2a2a2e'); oval(x, y - 34, 3, 3.4, '#5a5e64'); dot([x - 1, y - 35], '#c8ccd0', 1, 2); glow(x, y - 4, 60, 'rgba(255,220,170,0.95)', 0.4); }
      return true;
    }
    case 'fnstairlift': {
      // 관 승강기: 벽 속의 납작한 스테인리스 문(누워서 타는 높이) · 화살표 등 · 롤러 받침 · 위의 층 표시
      box(i, j, i1, j + 0.5, 0, h, v ? '#8a9a9c' : '#3e1416', v ? '#7a8a8c' : '#4e1a1c', v ? '#6a7a7c' : '#3a1214'); onF(i + 0.25, i1 - 0.25, 8, 46, '#2a2e32', 1, j + 0.51); onF(i + 0.32, cx - 0.02, 10, 44, '#a8b2b8', 1, j + 0.52); onF(cx + 0.02, i1 - 0.32, 10, 44, '#a0aab0', 1, j + 0.52); for (let q = 0; q < 5; q++) onF(i + 0.4 + q * 0.22, i + 0.43 + q * 0.22, 12, 42, '#c4ccd0', 0.6, j + 0.525);
      { const [x, y] = P(cx, j + 0.53, 56); g.fillStyle = '#14181a'; g.fillRect(Math.round(x) - 11, Math.round(y) - 5, 22, 11); g.fillStyle = '#ff8a3a'; g.font = '800 9px Arial, sans-serif'; g.textAlign = 'center'; g.fillText(v ? '▲ 3' : '▼ S1', x, y + 4); glow(x, y, 34, 'rgba(255,140,60,0.9)', 0.35); }
      box(i + 0.25, j + 0.55, i1 - 0.25, j1 - 0.05, 0, 7, '#5a666a', '#46525a', '#3a444a'); for (let q = 0; q < 6; q++) { const y = j + 0.68 + q * 0.21; line(P(i + 0.3, y, 8), P(i1 - 0.3, y, 8), '#c8d0d4', 2.2); }
      return true;
    }
    case 'fnfeast': {
      // 긴 연회상: 붉은 상보 · 통돼지 · 바나나 튀김 산 · 생선 · 새우 · 술병 · 접시마다 총알 하나 · 의자 양쪽
      for (let q = 0; q < 6; q++) for (const y of [j - 0.28, j1 + 0.02]) { const x = i + 0.45 + q * 1.1; box(x, y, x + 0.45, y + 0.26, 0, 10, '#5a2a22', '#44201a', '#361812'); }
      box(i + 0.05, j + 0.1, i1 - 0.05, j1 - 0.1, 0, h - 2, '#a8262a', '#861c20', '#6e1418'); for (let q = 0; q < 16; q++) onF(i + 0.2 + q * 0.42, i + 0.26 + q * 0.42, 0, h - 3, '#6e1418', 1, j1 - 0.09); box(i, j + 0.05, i1, j1 - 0.05, h - 2, h, '#f2ead8', '#d8b04a', '#b8923a');
      { const [x, y] = P(cx, cy, h); oval(x, y, 30, 13, '#c8ccd0'); oval(x, y - 7, 22, 9, '#a85a26'); oval(x - 3, y - 10, 17, 6, '#c87a3a'); oval(x + 20, y - 6, 8, 6, '#a85a26'); poly([[x + 17, y - 12], [x + 21, y - 17], [x + 23, y - 11]], '#8a4418'); oval(x + 27, y - 5, 3, 2.4, '#d88a5a'); oval(x + 27, y - 2, 3, 2.6, '#d8302a'); for (let q = 0; q < 6; q++) oval(x - 24 + q * 9, y + 6, 4, 2.4, ['#4a8a3a', '#e8c83a', '#d8422a'][q % 3]); }
      for (const u of [0.13, 0.87]) { const [x, y] = P(i + (i1 - i) * u, cy, h); oval(x, y, 15, 7, '#ffffff'); if (v === 0 ? u < 0.5 : u > 0.5) { for (let q = 0; q < 16; q++) oval(x + (rr() - 0.5) * 20, y - 3 - rr() * 8, 3.6, 1.8, q % 2 ? '#e8b84a' : '#d8a038'); } else { oval(x, y - 3, 11, 4, '#8a98a0'); oval(x + 9, y - 3, 4, 3, '#6a7880'); dot([x + 10, y - 4], '#ffffff', 1, 1); for (let q = 0; q < 4; q++) oval(x - 8 + q * 5, y + 3, 2, 1.4, '#e8e04a'); } }
      for (let q = 0; q < 12; q++) { const x = i + 0.55 + (q % 6) * 1.18, y = q < 6 ? j + 0.35 : j1 - 0.35, [a, b] = P(x, y, h + 0.5); oval(a, b, 6, 3, '#ffffff'); oval(a, b, 4, 2, '#ece6da'); g.fillStyle = '#c9a23e'; g.fillRect(Math.round(a) + 7, Math.round(b) - 2, 1, 4); g.fillStyle = '#b06a3a'; g.fillRect(Math.round(a) + 7, Math.round(b) - 4, 1, 2); } for (let q = 0; q < 4; q++) { const [a, b] = P(i + 1.6 + q * 1.25, cy + (q % 2 ? 0.35 : -0.35), h); g.fillStyle = ['#2a5a3a', '#7a4a1a'][q % 2]; g.fillRect(Math.round(a) - 2, Math.round(b) - 13, 5, 13); g.fillRect(Math.round(a) - 1, Math.round(b) - 18, 2, 5); g.fillStyle = '#f2ead8'; g.fillRect(Math.round(a) - 2, Math.round(b) - 8, 5, 4); }
      return true;
    }
    case 'fncount': case 'fnround': {
      const [x, y] = P(cx, cy, h); for (const [ox, oy] of [[-0.78, 0], [0.78, 0], [0, -0.78], [0, 0.78]] as const) { const [a, b] = P(cx + ox, cy + oy, 9); oval(a, b + 2, 8, 4, '#4a1a1c'); oval(a, b, 8, 4, '#7a2a2c'); } oval(x, y + h - 2, 10, 5, '#2a1814'); g.fillStyle = '#3a2420'; g.fillRect(Math.round(x) - 3, Math.round(y), 6, h - 2); oval(x, y + 3, 30, 15, '#5a1418'); oval(x, y, 30, 15, kind === 'fncount' ? '#2e6a48' : '#a8262a'); oval(x, y, 27, 13, kind === 'fncount' ? '#3a7e58' : '#b83034');
      if (kind === 'fncount') { for (let q = 0; q < 7; q++) { const a = x - 16 + (q % 4) * 10, b = y - 5 + Math.floor(q / 4) * 8; for (let k = 0; k < 2 + (q * 3) % 4; k++) { g.fillStyle = k % 2 ? '#8ab87a' : '#6a9a5a'; g.fillRect(Math.round(a) - 4, Math.round(b) - k * 2, 9, 2); } g.fillStyle = '#f2ead8'; g.fillRect(Math.round(a), Math.round(b) - 8, 2, 9); } g.fillStyle = '#3a4046'; g.fillRect(Math.round(x) + 12, Math.round(y) - 10, 13, 10); g.fillStyle = '#4aff8a'; g.fillRect(Math.round(x) + 15, Math.round(y) - 8, 7, 3); }
      else { for (let q = 0; q < 10; q++) { const a = x + (rr() - 0.5) * 36, b = y + (rr() - 0.5) * 14; g.fillStyle = '#ffffff'; g.fillRect(Math.round(a), Math.round(b), 6, 4); dot([a + 2, b + 1], q % 2 ? '#d82a2a' : '#1a1a1e', 2, 2); } g.fillStyle = '#7a4a1a'; g.fillRect(Math.round(x) - 2, Math.round(y) - 15, 5, 14); g.fillStyle = '#f2ead8'; g.fillRect(Math.round(x) - 2, Math.round(y) - 9, 5, 4); }
      return true;
    }
    case 'fnaccord': {
      box(i + 0.35, j + 0.1, i1, j1 - 0.1, 0, h, '#4a1a1c', '#3a1214', '#2e0e10'); for (let r = 0; r < 3; r++) { onS(j + 0.2, j1 - 0.2, 4 + r * 15, 17 + r * 15, '#1c0a0c', 1, i + 0.34); } { for (let q = 0; q < 3; q++) { const [x, y] = P(i + 0.34, j + 0.6 + (q % 2) * 0.7, 6 + q * 15); g.fillStyle = ['#d8302a', '#2a5a9a', '#e8b82a'][q]; g.fillRect(Math.round(x) - 7, Math.round(y) - 10, 14, 10); g.fillStyle = '#f8f4e8'; g.fillRect(Math.round(x) - 7, Math.round(y) - 10, 3, 10); for (let k = 0; k < 4; k++) dot([x - 2 + k * 2, y - 9], '#1a1a1e', 1, 8); } }
      return true;
    }
    case 'fndrawer': {
      // 냉장 서랍 벽: 스테인리스 문 열여덟(세 줄) · 손잡이 · 번호표 · 하나는 반쯤 열려 흰 천 · 서리
      box(i, j, i1, j1 - 0.25, 0, h, '#c4ced2', '#a8b4b8', '#94a0a4'); const n = 6, w = (i1 - i) / n; for (let r = 0; r < 3; r++) for (let q = 0; q < n; q++) { const x = i + q * w, z0 = 3 + r * 20, y = j1 - 0.24, k = r * n + q + 1; onF(x + 0.05, x + w - 0.05, z0, z0 + 18, '#7e8a8e', 1, y); onF(x + 0.08, x + w - 0.08, z0 + 1, z0 + 17, k % 2 ? '#b8c4c8' : '#b0bcc0', 1, y + 0.005); onF(x + 0.12, x + 0.2, z0 + 2, z0 + 16, '#d8e2e6', 0.6, y + 0.008); onF(x + w - 0.55, x + w - 0.2, z0 + 8, z0 + 10, '#4a5458', 1, y + 0.01); { const [a, b] = P(x + 0.45, y + 0.02, z0 + 10); g.fillStyle = k === 18 ? '#f4d24a' : '#f8f8f2'; g.fillRect(Math.round(a) - 5, Math.round(b) - 4, 10, 7); g.fillStyle = '#2a2e30'; g.font = '700 6px Arial, sans-serif'; g.textAlign = 'center'; g.fillText(String(k), a, b + 2); } }
      { const x = i + 3 * w; box(x + 0.1, j1 - 0.24, x + w - 0.1, j1 + 0.55, 3, 5, '#a8b4b8', '#8e9a9e', '#7a868a'); box(x + 0.25, j1 - 0.2, x + w - 0.25, j1 + 0.45, 5, 11, '#f4f6f4', '#d8dedc', '#c4ccca'); } for (let q = 0; q < 20; q++) dot(P(i + rr() * (i1 - i), j1 - 0.22, 2 + rr() * 60), '#eefaff', 2, 1); { const [x, y] = P(cx, j1 + 0.6, 0); glow(x, y, 130, 'rgba(190,235,250,0.9)', 0.2); }
      return true;
    }
    case 'fnjars': {
      box(i, j, i1, j + 0.6, 0, h, '#8a9a9c', '#74848a', '#627074'); for (let r = 0; r < 3; r++) { onF(i + 0.08, i1 - 0.08, 4 + r * 17, 19 + r * 17, '#3a474a', 1, j + 0.61); for (let q = 0; q < 11; q++) { const [x, y] = P(i + 0.25 + q * 0.34, j + 0.62, 5 + r * 17); const col = ['#7a4a1a', '#e8e0c0', '#8ab8c8', '#c85a4a', '#d8c84a'][(q * 3 + r) % 5]; g.fillStyle = col; g.fillRect(Math.round(x) - 2, Math.round(y) - 9, 5, 9); g.fillStyle = '#1a1e20'; g.fillRect(Math.round(x) - 1, Math.round(y) - 11, 3, 2); g.fillStyle = '#ffffff'; g.fillRect(Math.round(x) - 2, Math.round(y) - 6, 5, 3); } }
      return true;
    }
    case 'fntable': {
      // 스테인리스 작업대: 낮은 턱 · 배수 홈 · 흰 천이 덮인 형체 · 발치의 이름표 · 매단 등
      for (const [x, y] of [[i + 0.2, j + 0.25], [i1 - 0.3, j + 0.25], [i + 0.2, j1 - 0.3], [i1 - 0.3, j1 - 0.3]] as const) box(x, y, x + 0.1, y + 0.1, 0, h - 3, '#8a969a', '#727e82', '#626e72'); box(i + 0.05, j + 0.08, i1 - 0.05, j1 - 0.08, h - 3, h, '#c8d2d6', '#9aa6aa', '#86929a'); flat(i + 0.15, j + 0.18, i1 - 0.15, j1 - 0.18, h + 0.2, '#b2bec2');
      { const seg = 14; const A: [number, number][] = [], B: [number, number][] = []; for (let q = 0; q <= seg; q++) { const u = q / seg, x = i + 0.35 + u * (i1 - i - 0.7), hh = u < 0.16 ? 9 * Math.sin((u / 0.16) * Math.PI * 0.6) : u < 0.55 ? 9 + Math.sin(u * 9) : u > 0.9 ? 9 - (u - 0.9) * 20 : 6.5; A.push(P(x, j + 0.24, h + hh * 0.55)); B.push(P(x, j1 - 0.2, h + hh * 0.2)); } const M: [number, number][] = A.map((a, q) => [(a[0] + B[q][0]) / 2, (a[1] + B[q][1]) / 2 - 7]); poly([...A, ...[...M].reverse()], '#e4eae8'); poly([...M, ...[...B].reverse()], '#f8fbf8'); for (let q = 2; q < seg; q += 3) line(M[q], B[q], '#ccd6d2', 1); }
      { const [x, y] = P(i1 - 0.35, j1 - 0.2, h + 2); line([x, y], [x + 3, y + 6], '#8a7a5a', 1); g.fillStyle = '#f0dca0'; g.fillRect(Math.round(x), Math.round(y) + 5, 7, 5); } { const [x, y] = P(cx, cy, h + 6); glow(x, y, 60, 'rgba(230,245,255,0.95)', 0.3); }
      return true;
    }
    case 'fnmakeup': {
      // 분장 상: 전구 두른 거울 · 가발 두 개 · 분통 · 붓 통
      box(i + 0.05, j + 0.1, i1 - 0.05, j1 - 0.05, 0, h, '#e8e2d8', '#c8c0b4', '#b2aa9e'); onF(i + 0.3, i1 - 0.3, 6, h - 5, '#d8d0c4', 1, j1 - 0.04); onF(i + 0.5, i1 - 0.5, h, h + 38, '#5a3a2a', 1, j + 0.14); onF(i + 0.62, i1 - 0.62, h + 3, h + 35, '#b8ccd2', 1, j + 0.15); { const a = P(i + 0.8, j + 0.16, h + 12), b = P(i + 1.6, j + 0.16, h + 30); line(a, b, 'rgba(255,255,255,0.6)', 3); const [x, y] = P(cx + 0.2, j + 0.16, h + 22); g.fillStyle = '#c8203a'; g.font = "italic 800 8px 'Arial Narrow', Arial"; g.textAlign = 'center'; g.fillText('sonríe', x, y); } for (let q = 0; q < 6; q++) for (const u of [0.55, i1 - i - 0.55]) { const [x, y] = P(i + u, j + 0.17, h + 4 + q * 6); oval(x, y, 2.2, 2.2, '#fff2c0'); if (q % 2) glow(x, y, 20, 'rgba(255,235,170,0.9)', 0.4); }
      for (const [u, col] of [[0.45, '#2a1a14'], [i1 - i - 0.45, '#8a5a3a']] as const) { const [x, y] = P(i + u, cy + 0.1, h); g.fillStyle = '#e8d8c8'; g.fillRect(Math.round(x) - 2, Math.round(y) - 5, 5, 5); oval(x, y - 10, 5, 6, '#ecdccc'); oval(x, y - 13, 6.4, 5, col); g.fillStyle = col; g.fillRect(Math.round(x) - 6, Math.round(y) - 13, 3, 10); g.fillRect(Math.round(x) + 4, Math.round(y) - 13, 3, 10); } for (let q = 0; q < 6; q++) { const [x, y] = P(i + 1 + q * 0.2, cy + 0.2, h); oval(x, y - 1, 2.6, 1.8, ['#e8a0a0', '#c86a6a', '#f2d8c0', '#8a4a4a'][q % 4]); }
      return true;
    }
    case 'fngurney': {
      for (const [x, y] of [[i + 0.3, j + 0.3], [i1 - 0.3, j + 0.3], [i + 0.3, j1 - 0.3], [i1 - 0.3, j1 - 0.3]] as const) { const [a, b] = P(x, y, 0); oval(a, b - 2, 2.6, 2.6, '#1a1e20'); line([a, b - 4], P(cx + (x - cx) * 0.4, y, h - 3), '#9aa6aa', 1.6); } box(i + 0.08, j + 0.14, i1 - 0.08, j1 - 0.14, h - 3, h, '#a8b4b8', '#8a969a', '#78848a'); box(i + 0.14, j + 0.18, i1 - 0.14, j1 - 0.18, h, h + 3, v ? '#5a7a86' : '#6a5a7a', '#46606a', '#3a525c'); for (const u of [0.35, 0.68]) { const x = i + (i1 - i) * u; flat(x, j + 0.16, x + 0.1, j1 - 0.16, h + 3.4, '#2a2e30'); }
      return true;
    }
    case 'fnice': {
      box(i + 0.1, j + 0.05, i1 - 0.05, j1 - 0.05, 0, h - 4, '#dfe9ec', '#bccace', '#a8b8bc'); flat(i + 0.2, j + 0.18, i1 - 0.15, j1 - 0.18, h - 3.5, '#6a8a94'); for (let q = 0; q < 16; q++) { const [x, y] = P(i + 0.28 + rr() * 0.5, j + 0.3 + rr() * 1.35, h - 3); poly([[x - 5, y], [x, y - 5], [x + 5, y - 1], [x, y + 3]], ['#e8f8ff', '#c8e8f4', '#ffffff'][q % 3], 0.92); } onS(j + 0.5, j1 - 0.5, 8, 14, '#4a7a8a'); { const [x, y] = P(cx, cy, h); glow(x, y, 44, 'rgba(200,240,255,0.9)', 0.3); }
      return true;
    }
    case 'fnpine': {
      for (let q = 0; q < 6; q++) { const z = q * 4.6, o = (q % 2) * 0.12; box(i + 0.05 + o, j + 0.12, i1 - 0.15 + o, j1 - 0.1, z, z + 4, '#d8b07a', '#b8925e', '#a07e4e'); onF(i + 0.4 + o + rr() * 0.8, i + 0.44 + o + rr() * 0.8, z + 1, z + 3, '#8a6a40', 1, j1 - 0.095); } { const [x, y] = P(cx, cy, 29); line([x - 11, y + 1], [x + 9, y - 6], '#c0c8cc', 3); g.fillStyle = '#a83a2a'; g.fillRect(Math.round(x) - 16, Math.round(y) - 1, 7, 5); }
      return true;
    }
    case 'fnbench2': {
      // 재판석: 높은 단 · 검은 판벽 · 의자는 가운데 하나 · 망치 대신 나무 삽자루 · 초 · 뒤의 큰 종이 저울 그림
      box(i, j + 0.35, i1, j1 - 0.1, 0, h - 5, '#3a2a20', '#2a1c14', '#20140e'); for (let q = 0; q < 8; q++) { onF(i + 0.12 + q, i + 0.88 + q, 6, h - 11, '#463226', 1, j1 - 0.09); onF(i + 0.2 + q, i + 0.8 + q, 9, h - 14, '#33241a', 1, j1 - 0.085); } onF(i, i1, h - 9, h - 7.5, '#8a6a2a', 1, j1 - 0.085); box(i - 0.05, j + 0.3, i1 + 0.05, j1 - 0.05, h - 5, h - 1, '#5a4232', '#3e2c20', '#302118'); box(cx - 0.5, j + 0.02, cx + 0.5, j + 0.28, h - 6, h + 34, '#5a1418', '#45101a', '#360c12'); onF(cx - 0.42, cx + 0.42, h + 2, h + 30, '#7a1c22', 1, j + 0.285); for (let q = 0; q < 6; q++) dot(P(cx - 0.36 + (q % 3) * 0.33, j + 0.29, h + 9 + Math.floor(q / 3) * 12), '#d8b04a', 2, 2);
      for (const u of [0.9, i1 - i - 0.9]) { const [x, y] = P(i + u, j + 1.1, h - 1); g.fillStyle = '#efe6cc'; g.fillRect(Math.round(x) - 2, Math.round(y) - 9, 4, 9); flame(x, y - 9, 1); } { const [x, y] = P(cx, j + 1.25, h - 1); line([x - 12, y + 3], [x + 8, y - 4], '#8a6a40', 3); g.fillStyle = '#5a646a'; g.beginPath(); g.moveTo(x + 7, y - 8); g.lineTo(x + 18, y - 9); g.lineTo(x + 16, y - 1); g.lineTo(x + 8, y - 1); g.closePath(); g.fill(); poly([[x - 34, y + 5], [x - 22, y], [x - 14, y + 4], [x - 26, y + 9]], '#f2ead8'); }
      return true;
    }
    case 'fndock': {
      // 피고석: 세워 놓은 관 (열린 앞 · 흰 안감 · 발판)
      const a = (u: number, z: number) => P(i + 0.1 + u * 0.8, j + 0.72, z); box(i + 0.05, j + 0.3, i1 - 0.05, j1 - 0.05, 0, 5, '#4a3a2e', '#38291f', '#2c2018'); poly([a(0.2, 5), a(0.8, 5), a(1, 48), a(0.75, h), a(0.25, h), a(0, 48)], '#6a4226'); poly([a(0.28, 9), a(0.72, 9), a(0.9, 47), a(0.7, h - 4), a(0.3, h - 4), a(0.1, 47)], '#2a1810'); poly([a(0.32, 11), a(0.68, 11), a(0.84, 47), a(0.66, h - 7), a(0.34, h - 7), a(0.16, 47)], '#d8cdb8'); for (let q = 0; q < 4; q++) line(a(0.24, 18 + q * 11), a(0.76, 18 + q * 11), '#b8ab92', 1); for (const u of [0.05, 0.95]) { const [x, y] = a(u, 34); g.strokeStyle = '#8a8e92'; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, 3, 0, Math.PI * 2); g.stroke(); }
      return true;
    }
    case 'fnledger': {
      // 선불 장부 단: 검은 천 · 두꺼운 장부(펼침) · 돈다발과 고무줄 · 초
      box(i + 0.05, j + 0.1, i1 - 0.05, j1 - 0.08, 0, h, '#1e1a22', '#16131a', '#100e13'); onF(i + 0.05, i1 - 0.05, 0, 3, '#c9a23e', 1, j1 - 0.07); { const [x, y] = P(cx - 0.15, cy, h + 1); poly([[x - 17, y], [x - 1, y - 8], [x - 1, y + 1], [x - 1, y + 1]], '#fff8e4'); poly([[x - 18, y + 1], [x, y - 8], [x + 1, y + 2], [x - 16, y + 9]], '#f8f0d8'); poly([[x, y - 8], [x + 17, y - 14], [x + 18, y - 5], [x + 1, y + 2]], '#efe5c8'); for (let q = 0; q < 5; q++) { line([x - 14, y + 1 + q * 1.4], [x - 2, y - 5 + q * 1.4], q === 4 ? '#a82a2a' : '#5a5248', 0.9); line([x + 3, y - 7 + q * 1.6], [x + 15, y - 11 + q * 1.6], '#5a5248', 0.9); } } { const [x, y] = P(i1 - 0.35, cy + 0.15, h); for (let q = 0; q < 4; q++) { g.fillStyle = q % 2 ? '#8ab87a' : '#6a9a5a'; g.fillRect(Math.round(x) - 6, Math.round(y) - 2 - q * 2, 11, 2); } g.fillStyle = '#c8702a'; g.fillRect(Math.round(x) - 1, Math.round(y) - 8, 2, 8); } { const [x, y] = P(i + 0.25, j + 0.35, h); g.fillStyle = '#efe6cc'; g.fillRect(Math.round(x) - 2, Math.round(y) - 8, 4, 8); flame(x, y - 8, 0.9); }
      return true;
    }
    case 'fnshovels': {
      // 삽 걸이: 벽 대신 받침에 걸린 삽 다섯 · 손잡이마다 이름표 · 흙
      box(i + 0.4, j + 0.05, i1 - 0.1, j1 - 0.05, 0, 5, '#4a3a2e', '#38291f', '#2c2018'); box(i + 0.55, j + 0.05, i1 - 0.2, j1 - 0.05, 32, 35, '#5a4232', '#3e2c20', '#302118'); for (const y of [j + 0.1, j1 - 0.2]) box(i + 0.6, y, i1 - 0.25, y + 0.1, 5, 32, '#4a3a2e', '#38291f', '#2c2018'); for (let q = 0; q < 5; q++) { const y = j + 0.5 + q * 0.72, a = P(i + 0.42, y, 46), b = P(i + 0.3, y, 13); line(a, b, '#a87a48', 2.6); g.fillStyle = '#7a868c'; g.beginPath(); g.moveTo(b[0] - 5, b[1] - 2); g.lineTo(b[0] + 5, b[1] - 2); g.lineTo(b[0] + 4, b[1] + 8); g.lineTo(b[0], b[1] + 12); g.lineTo(b[0] - 4, b[1] + 8); g.closePath(); g.fill(); g.fillStyle = '#5a4a32'; g.fillRect(Math.round(b[0]) - 3, Math.round(b[1]) + 5, 6, 5); line([a[0] - 4, a[1]], [a[0] + 4, a[1]], '#a87a48', 2.4); }
      return true;
    }
    case 'fnscale': {
      // 사람 키만 한 저울: 한쪽 접시엔 돈다발 · 한쪽엔 흙
      const [x, y] = P(cx, cy, 0); oval(x, y, 15, 6, '#3a2c14'); oval(x, y - 3, 11, 4.6, '#8a6a2a'); line([x, y - 4], [x, y - 58], '#c9a23e', 4); line([x - 24, y - 50], [x + 24, y - 62], '#e2c45a', 3); oval(x, y - 58, 4, 4, '#e2c45a'); for (const [sx, sy, heavy] of [[x - 24, y - 50, true], [x + 24, y - 62, false]] as const) { line([sx, sy], [sx - 9, sy + 24], '#b8923a', 1); line([sx, sy], [sx + 9, sy + 24], '#b8923a', 1); oval(sx, sy + 25, 12, 5, '#a07e2a'); oval(sx, sy + 24, 10, 3.6, '#d8b04a'); if (heavy) for (let q = 0; q < 5; q++) { g.fillStyle = q % 2 ? '#8ab87a' : '#6a9a5a'; g.fillRect(Math.round(sx) - 6, Math.round(sy) + 21 - q * 2, 12, 2); } else { oval(sx, sy + 21, 7, 4, '#5a4630'); oval(sx - 1, sy + 19, 4, 2.4, '#6e5840'); } }
      return true;
    }
  }
  return false;
}

/** 벽: 1층 크림색 회벽 · 보라 허리띠 · 아치 진열창 / 2층 보랏빛 벽지 · 금테 · 빈 액자 · 휘장 / 3층 붉은 벨벳 · 거울 · 네온 / 지하 1층 하얀 타일 · 배관 · 형광등 / 지하 2층 돌벽 · 쇠고리 · 명패 */
function drawWalls(c: CiWallCtx) {
  const { g, P, poly, W, H, info, WALL, night } = c, fl = info.inst?.floor ?? 0;
  const onR = (x0: number, x2: number, z0: number, z1: number, col: string, a = 1) => poly([P(x0, 1, z0), P(x2, 1, z0), P(x2, 1, z1), P(x0, 1, z1)], col, a);
  const onL = (y0: number, y2: number, z0: number, z1: number, col: string, a = 1) => poly([P(1, y0, z0), P(1, y2, z0), P(1, y2, z1), P(1, y0, z1)], col, a);
  const glowAt = (x: number, y: number, r: number, col: string, a: number) => { g.save(); g.translate(x, y); g.scale(1, 0.6); const gr = g.createRadialGradient(0, 0, 0, 0, 0, r); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = a; g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill(); g.restore(); };
  let sd = 6151 + fl * 89; const rr = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  const txt = (side: 'R' | 'L', u: number, z: number, s: string, px: number, col: string, wt = 800) => { const [x, y] = side === 'R' ? P(u, 1.02, z) : P(1.02, u, z); g.save(); g.translate(x, y); g.transform(1, side === 'R' ? 0.5 : -0.5, 0, 1, 0, 0); g.font = `${wt} ${px}px Georgia, 'Times New Roman', serif`; g.textAlign = 'center'; g.fillStyle = col; g.fillText(s, 0, 0); g.restore(); };
  const both = (z0: number, z1: number, a: string, b: string) => { onR(1, W - 1, z0, z1, a); onL(1, H - 1, z0, z1, b); };
  const sconce = (side: 'R' | 'L', u: number, z: number) => { const [x, y] = side === 'R' ? P(u, 1.05, z) : P(1.05, u, z); g.fillStyle = '#c9a23e'; g.fillRect(Math.round(x) - 2, Math.round(y) - 3, 5, 7); g.fillStyle = '#fff0c8'; g.fillRect(Math.round(x) - 3, Math.round(y) - 10, 7, 7); glowAt(x, y - 6, 54, 'rgba(255,220,160,0.95)', 0.42); };
  if (fl === 0) {
    both(0, WALL - 2, '#e6dfd0', '#d8d0c0'); both(0, 26, '#6a4a6e', '#5c3f60'); both(26, 28, '#c9a23e', '#b08c30'); both(WALL - 8, WALL - 2, '#f4eee0', '#e6decd'); both(WALL - 10, WALL - 8, '#c9a23e', '#b08c30');
    for (let u = 1.5; u < W - 1; u += 1) onR(u, u + 0.05, 2, 24, '#5a3c5e'); for (let u = 1.5; u < H - 1; u += 1) onL(u, u + 0.05, 2, 24, '#4e3452');
    for (const u of [18, 20.6, 23.2]) { onR(u, u + 1.8, 36, 84, '#c9a23e'); onR(u + 0.1, u + 1.7, 38, 82, night ? '#1a2038' : '#bcd6e0'); for (let k = 1; k < 3; k++) onR(u + 0.1 + k * 0.53, u + 0.14 + k * 0.53, 38, 82, '#c9a23e'); onR(u + 0.1, u + 1.7, 60, 61, '#c9a23e'); onR(u + 0.1, u + 0.5, 38, 82, 'rgba(120,80,130,0.55)'); onR(u + 1.3, u + 1.7, 38, 82, 'rgba(120,80,130,0.55)'); }
    onR(9.2, 12.2, 78, 92, '#3a2a40'); txt('R', 10.7, 82, 'RECEPCIÓN', 9, '#e2c45a'); onR(3.2, 6.8, 80, 92, '#4e8a5a'); txt('R', 5, 83, 'FLORES', 9, '#f8f4e0'); txt('L', 10.4, 66, 'Descanse. Nosotros cobramos.', 9, '#7a5a7e'); for (const u of [4.6, 8]) sconce('L', u, 58); for (const u of [8.4, 17.4]) sconce('R', u, 60);
    onL(12.4, 13.8, 40, 78, '#c9a23e'); onL(12.5, 13.7, 42, 76, '#c8dce0'); onL(12.6, 12.9, 44, 74, 'rgba(255,255,255,0.6)'); // 영정 자리의 거울
  } else if (fl === 1) {
    both(0, WALL - 2, '#6e4c64', '#614258'); for (let u = 1.3; u < W - 1; u += 0.9) onR(u, u + 0.4, 30, WALL - 10, '#74526a'); for (let u = 1.3; u < H - 1; u += 0.9) onL(u, u + 0.4, 30, WALL - 10, '#67485e'); both(0, 28, '#3e2a38', '#352330'); both(28, 30, '#c9a23e', '#b08c30'); both(WALL - 9, WALL - 7, '#c9a23e', '#b08c30');
    for (const u of [3, 10, 17]) { onR(u - 0.2, u + 3.2, 34, WALL - 4, '#2a1a26'); for (let k = 0; k < 9; k++) onR(u - 0.2 + k * 0.38, u + 0.02 + k * 0.38, 34, WALL - 4, '#3a2434'); onR(u + 0.85, u + 2.15, 46, 82, '#c9a23e'); onR(u + 0.98, u + 2.02, 49, 79, '#efe7d6'); onR(u + 1.05, u + 1.95, 51, 77, '#e2d8c4'); } // 빈 영정
    for (const [a, b] of [[4.4, 6.6], [8.6, 10.8]] as const) { onL(a, b, 40, 88, '#c9a23e'); onL(a + 0.12, b - 0.12, 42, 86, night ? '#161c34' : '#a8c4d4'); onL(a + 0.12, a + 0.62, 42, 86, 'rgba(70,40,64,0.75)'); onL(b - 0.62, b - 0.12, 42, 86, 'rgba(70,40,64,0.75)'); } for (const u of [8, 15, 21.6]) sconce('R', u, 60); for (const u of [3.2, 7.6]) sconce('L', u, 60);
  } else if (fl === 2) {
    both(0, WALL - 2, '#661c20', '#58171b'); for (let u = 1; u < W - 1; u += 0.55) onR(u, u + 0.2, 24, WALL - 8, '#74242a'); for (let u = 1; u < H - 1; u += 0.55) onL(u, u + 0.2, 24, WALL - 8, '#641e23'); both(0, 22, '#20100e', '#1a0c0b'); both(22, 24, '#d8b04a', '#b8923a'); both(WALL - 8, WALL - 5, '#d8b04a', '#b8923a');
    for (const [a, b] of [[3.6, 6.4], [9.4, 12.2]] as const) { onL(a, b, 36, 84, '#d8b04a'); onL(a + 0.14, b - 0.14, 38, 82, '#7a6a72'); onL(a + 0.3, a + 0.6, 40, 80, 'rgba(255,255,255,0.25)'); } onL(13, 15.6, 46, 80, '#2a1412'); txt('L', 14.3, 66, 'SOLO SOCIOS', 9, '#ff7a5a'); { const [x, y] = P(1.02, 14.3, 62); glowAt(x, y, 60, 'rgba(255,80,50,0.9)', 0.35); }
    for (const u of [5.6, 15, 21.9]) sconce('R', u, 62); for (const u of [7.9]) sconce('L', u, 62); for (let q = 0; q < 24; q++) { const u = 1.4 + q * 1.02; if (u > W - 1.4) break; const [x, y] = P(u, 1.04, WALL - 12 - Math.sin(q * 1.3) * 2); g.fillStyle = ['#ffd24a', '#ff6a4a', '#8ad8ff', '#a8ff9a'][q % 4]; g.fillRect(Math.round(x), Math.round(y), 2, 3); }
  } else if (fl === 3) {
    both(0, WALL - 2, '#c4d4d4', '#b2c4c4'); const tile = (side: 'R' | 'L') => { const Q = side === 'R' ? onR : onL, len = (side === 'R' ? W : H) - 1; for (let z = 0; z < 76; z += 7) for (let u = 1; u < len; u += 0.5) { const t = rr(); Q(u + 0.02, Math.min(len, u + 0.48), z + 0.5, z + 6.5, t < 0.06 ? '#9ab0b0' : t < 0.12 ? '#dfe9e8' : side === 'R' ? '#d2e0df' : '#c0d0cf'); } }; tile('R'); tile('L'); both(76, 78, '#4a6468', '#415a5e');
    for (const z of [84, 90]) both(z, z + 3, z === 84 ? '#8a9a9c' : '#a85a3a', z === 84 ? '#7a8a8c' : '#924c30'); for (let q = 0; q < 6; q++) { const u = 4 + rr() * (W - 8), z = 10 + rr() * 40; for (let k = 0; k < 5; k++) onR(u + k * 0.04, u + 0.1 + k * 0.04, z - k * 5, z - k * 5 + 5, '#8a7a5a', 0.35); } onL(6, 8.6, 44, 66, '#f4f1e8'); onL(6, 8.6, 62, 66, '#a82a2a'); txt('L', 7.3, 52, 'SILENCIO', 9, '#2a3436'); for (const u of [4.4, 14.8, 20.8]) { const [x, y] = P(u, 1.06, WALL - 6); g.fillStyle = '#f0fcff'; g.fillRect(Math.round(x) - 16, Math.round(y), 32, 2); glowAt(x, y + 8, 56, 'rgba(210,245,255,0.95)', 0.36); }
  } else {
    both(0, WALL - 2, '#4e4944', '#443f3b'); const stone = (side: 'R' | 'L') => { const Q = side === 'R' ? onR : onL, len = (side === 'R' ? W : H) - 1; let r = 0; for (let z = 0; z < WALL - 4; z += 11, r++) for (let u = 1 - (r % 2) * 0.5; u < len; u += 1.05) { const t = rr(); Q(Math.max(1, u + 0.03), Math.min(len, u + 1.01), z + 0.8, z + 10.4, t < 0.2 ? '#5c564f' : t < 0.45 ? '#46423d' : t < 0.5 ? '#3e4a40' : side === 'R' ? '#524d47' : '#4a4540'); } }; stone('R'); stone('L');
    for (let u = 4.6; u < H - 2; u += 2.4) { const [x, y] = P(1.03, u, 40); g.strokeStyle = '#8a8478'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 4, 0, Math.PI * 2); g.stroke(); for (let k = 0; k < 4; k++) { g.strokeStyle = '#6e695f'; g.lineWidth = 1.2; g.beginPath(); g.ellipse(x, y + 7 + k * 5, 1.7, 3, 0, 0, Math.PI * 2); g.stroke(); } }
    onR(9.6, 16.4, 62, 92, '#1a1614'); onR(9.7, 16.3, 63, 91, '#7a1c22'); txt('R', 11.1, 74, 'TRIBUNAL', 11, '#d8b04a'); txt('R', 15, 74, 'STA. MARÍA', 9, '#d8b04a'); for (let q = 0; q < 14; q++) { const u = 20 + (q % 5) * 0.72, z = 40 + Math.floor(q / 5) * 13; onR(u, u + 0.6, z, z + 9, q === 9 ? '#2a2420' : '#b8923a'); if (q !== 9) onR(u + 0.1, u + 0.5, z + 4, z + 5, '#6a5018'); } for (const u of [7.6, 18.4]) { const [x, y] = P(u, 1.05, 66); g.fillStyle = '#3a342c'; g.fillRect(Math.round(x) - 2, Math.round(y), 4, 9); g.fillStyle = '#ff9a3a'; g.beginPath(); g.ellipse(x, y - 4, 4, 7, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#ffe8a0'; g.beginPath(); g.ellipse(x, y - 2, 2, 4, 0, 0, Math.PI * 2); g.fill(); glowAt(x, y - 4, 74, 'rgba(255,170,80,0.95)', 0.5); }
  }
}
function drawTile(floor: string, i: number, j: number, P: CiWallCtx['P'], poly: CiWallCtx['poly']) {
  const hsh = (i * 73 + j * 151) % 31, f = (x0: number, y0: number, x2: number, y2: number, col: string, a = 1) => poly([P(i + x0, j + y0, 0), P(i + x2, j + y0, 0), P(i + x2, j + y2, 0), P(i + x0, j + y2, 0)], col, a);
  if (floor === 'fnmarble') { f(0, 0, 1, 0.02, '#c8beac'); f(0, 0, 0.02, 1, '#c8beac'); if (hsh % 5 === 1) f(0.15, 0.3, 0.7, 0.34, '#cfc4b2', 0.8); if (hsh % 7 === 2) f(0.5, 0.5, 0.95, 0.53, '#bfb29c', 0.7); if ((i + j) % 4 === 0) { f(0, 0, 0.12, 0.12, '#6a4a6e'); } }
  else if (floor === 'fncarpet') { if (i >= 12 && i <= 13 && j >= 8) { f(0, 0, 1, 1, '#7a2a3e'); if (i === 12) f(0, 0, 0.08, 1, '#c9a23e'); if (i === 13) f(0.92, 0, 1, 1, '#c9a23e'); } else { if ((i + j) % 2) f(0.42, 0.42, 0.58, 0.58, '#6e4e66', 0.8); if (hsh === 4) f(0.2, 0.2, 0.5, 0.26, '#6e4e66', 0.5); } }
  else if (floor === 'fncheck') { f(0, 0, 1, 0.03, '#120a0a'); if (hsh % 9 === 2) f(0.2, 0.2, 0.7, 0.3, '#ffffff', 0.07); if (hsh === 11) f(0.4, 0.5, 0.52, 0.56, '#e8d24a', 0.9); }
  else if (floor === 'fntile') { for (const k of [0, 0.5]) { f(k, 0, k + 0.025, 1, '#8ea4a6'); f(0, k, 1, k + 0.025, '#8ea4a6'); } if (hsh % 11 === 3) f(0.1, 0.55, 0.45, 0.95, '#ffffff', 0.3); if ((i === 10 || i === 16) && j === 9) { f(0.2, 0.2, 0.8, 0.8, '#4a5a5e'); for (let k = 0; k < 4; k++) f(0.27, 0.28 + k * 0.13, 0.73, 0.33 + k * 0.13, '#1e282a'); } if (hsh === 17) f(0.2, 0.3, 0.8, 0.5, '#8a9a90', 0.35); }
  else if (floor === 'fnstone') { f(0, 0, 1, 0.035, '#2a2723'); f((j % 2) * 0.5, 0, (j % 2) * 0.5 + 0.035, 1, '#2a2723'); if (hsh % 6 === 1) f(0.2, 0.25, 0.65, 0.3, '#5e5850', 0.6); if (hsh % 13 === 5) f(0.3, 0.4, 0.8, 0.75, '#3a332a', 0.7); }
}

export const FUN: CiDef = {
  id: FUN_ID, kind: 'funeral', zone: FUN_ZONE, city: 'baba', floors: 5, boss: 'romero', poi: 'funeralgate',
  plan, X: XFUN, foes: FUN_FOES, look, night: (fl) => fl >= 2, drawFurn, extra: EXTRA, drawWalls,
  floorsCol: { fnmarble: ['#e2d9c8', '#d8cebb'], fncarpet: ['#5a3e54', '#553a4f'], fncheck: ['#7a1e22', '#1c1414'], fntile: ['#b4c6c6', '#aebfc0'], fnstone: ['#4a453f', '#443f3a'] }, drawTile,
};
