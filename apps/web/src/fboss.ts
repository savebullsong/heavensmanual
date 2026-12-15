/**
 * 31차 필드 보스 · 45차 층주의 기술 — 표만 (그림 · 소리 없음)
 * 144차 2-2b: world.ts에서 떼어 냈다 — 실시간 서버(heavensmanual-server)가 같은 표로 필드 보스 · 층주의 기술을 굴린다 (npm run sync 로 복사)
 */
import type { DeedKey } from '../../../packages/shared/src/rules.ts';

export type FbPattern = 'charge' | 'ring' | 'pull' | 'leap' | 'coins' | 'slam' | 'pillars' | 'summon' | 'rain'; // 45차 summon = 졸개를 불러낸다 · rain = 하늘에서 불붙은 재가 쏟아진다
export interface FbDef { /** 126차 회복력 (1초) */ regen?: number; hp: number; dmg: [number, number]; size: number; passive: boolean; patterns: FbPattern[]; every: number; cash?: [number, number]; loot: [string, number][]; shards?: number; deed: DeedKey; col: number }
/** 수쿰빗: 마피아 두목(필드 보스) · 방콕의 대식자(최후 보스) — 먼저 덤비지 않는다. 지옥: 층마다 하루 한 번 (설정집의 핵심 공격 두 가지) */
/** 43차: 층주와 필드 보스가 너무 약했다 — 혼자서는 1층 층주도 버거운 수준으로 (한 대가 체력의 6~10%, 깊을수록 더) */
export const FB_HIT = 2.4, BOSS_HIT = 2.6;
/** 126차 범위 공격(보스 기술 · 불길)은 빗나가도 이만큼 스친다 */
export const SPLASH = 0.3;
/**
 * 201차 기술이 겹치지 않게: 표식이 다 떨어지기까지 걸리는 초(돌진은 몸이 닿기까지) — 이 동안(+ 숨 돌릴 틈 PAT_GAP)은
 * 같은 보스도, 곁(18칸)의 다른 보스도 새 기술을 시작하지 않는다. 예전엔 공대 인시토르처럼 자주 쓰는 보스 · 곁에 선 두 보스의 붉은 표식이 한꺼번에 깔렸다
 */
export const PAT_DUR: Record<FbPattern, number> = { ring: 1.25, charge: 1.4, pull: 1.3, leap: 1.15, coins: 1.3, pillars: 1.15, summon: 1.0, rain: 2.1, slam: 0.95 };
export const PAT_GAP = 0.6, PAT_NEAR = 18;
/** 201차: 다음 기술 — 바로 전에 쓴 기술은 고르지 않는다 (기술이 하나뿐이면 그것) */
export function pickPattern(def: FbDef, last?: string, rnd: () => number = Math.random): FbPattern {
  const pool = def.patterns.length > 1 && last ? def.patterns.filter((p) => p !== last) : def.patterns;
  return pool[Math.floor(rnd() * pool.length)] ?? def.patterns[0];
}
/**
 * 201차: 여러 곳에 떨어지는 기술(동전 · 기둥 · 재의 비)의 자리 — 첫 자리는 노리는 사람 발밑, 나머지는 서로 · avoid(이미 깔린 표식)와 겹치지 않게.
 * 넓이 안에서 자리를 못 찾으면 조금 넓혀 보고, 그래도 없으면 그 하나는 빼고 떨어뜨린다
 */
export function spreadSpots(cx: number, cy: number, n: number, spread: number, r: number, avoid: [number, number, number][] = [], rnd: () => number = Math.random): [number, number][] {
  const out: [number, number][] = [[cx, cy]];
  const ok = (x: number, y: number) => out.every(([a, b]) => Math.hypot(x - a, y - b) >= 2 * r + 0.3) && avoid.every(([a, b, rr]) => Math.hypot(x - a, y - b) >= r + rr + 0.3);
  for (let k = 0; k < n; k++) for (let tries = 0; tries < 36; tries++) {
    const s = spread * (tries < 12 ? 1 : tries < 24 ? 1.3 : 1.6), x = cx + (rnd() - 0.5) * s, y = cy + (rnd() - 0.5) * s;
    if (ok(x, y)) { out.push([x, y]); break; }
  }
  return out;
}
/**
 * 45차 층주의 기술 (필드 보스와 같은 틀). 1층 아쉬갈은 환생 전 마지막 관문 — 기술 여덟, 체력이 반 아래면 성을 내어 더 자주 쓴다.
 * hp · loot · deed는 쓰지 않는다 (층주 값은 MONSTERS)
 */
export const BOSS_SK: Record<string, FbDef> = {
  ashgal: { hp: 0, dmg: [18, 27], size: 0, passive: false, patterns: ['slam', 'charge', 'ring', 'pull', 'pillars', 'leap', 'summon', 'rain'], every: 5.5, loot: [], deed: 'fbossHell', col: 0xff6a1a },
  // 60차: 6~9층 층주의 기술 (설정의 모습대로 세 가지씩)
  lilmir: { hp: 0, dmg: [40, 54], size: 0, passive: false, patterns: ['summon', 'ring', 'pull'], every: 6, loot: [], deed: 'fbossHell', col: 0xc8e0ff },
  dorkain: { hp: 0, dmg: [36, 49], size: 0, passive: false, patterns: ['pull', 'slam', 'pillars'], every: 6, loot: [], deed: 'fbossHell', col: 0x7ad0d0 },
  fenrza: { hp: 0, dmg: [33, 45], size: 0, passive: false, patterns: ['charge', 'leap', 'summon'], every: 5.5, loot: [], deed: 'fbossHell', col: 0xffd04a },
  crovel: { hp: 0, dmg: [30, 40], size: 0, passive: false, patterns: ['ring', 'pillars', 'pull'], every: 6, loot: [], deed: 'fbossHell', col: 0xd8b048 },
  // 103차 인시토르: 울림이 둥글게 번지고(ring) · 끌어당기고(pull) · 땅에서 솟고(pillars) · 불붙은 재가 쏟아진다(rain) — 13층 층주 무형왕만큼
  // 147차 14층 빵지기 반치: 밀판을 세우면 밀가루 바람이 둥글게 번진다(ring) · 밀판으로 내려찍고(slam) · 반죽귀를 부른다(summon)
  banchi: { hp: 0, dmg: [62, 84], size: 0, passive: false, patterns: ['ring', 'slam', 'summon'], every: 5.4, loot: [], deed: 'fbossHell', col: 0xf2ead8 },
  insitor: { hp: 0, dmg: [58, 78], size: 0, passive: false, patterns: ['ring', 'pull', 'pillars', 'rain'], every: 5.2, loot: [], deed: 'fbossHell', col: 0xff6a2a },
};
// 126차: 혼자 못 잡는 보스 = 막강한 회복력 — 1초에 차는 체력(regen)이 '그 층보다 세 층 깊은 장비를 든 사람' 혼자의 초당 피해보다 크다(1층은 끝 장비 +11도 못 깎게 300).
//   필드 보스는 회복형(피해는 예전대로) · 층주는 회복 + 막강한 공격 (전투 시뮬: 그 층 장비 셋이면 90% 넘게 · 혼자는 음식을 얼마나 들든 0%). 현실 두 보스도 같다
// 103차: 1~2층 필드 보스를 혼자서는 버거운 선으로 (로크 6,400 → 10,500 · 굴론 7,000 → 11,500), 층마다 5~8%씩 고르게 (13층 널 26,000 → 22,600 — 무기 폭을 좁힌 몫)
export const FB: Record<string, FbDef> = {
  // 164차 파리 샹젤리제의 사막메뚜기: 하루 한 번 30분만 내려앉는다 — 현실 필드 보스 중 가장 세다 (로팅보다 한 걸음 위 · 강한 현실 장비 셋이 붙어야)
  //   뛰어올라 덮치고(leap) · 메뚜기 떼가 쏟아지고(rain) · 날개 떨림이 둥글게 번지고(ring) · 일직선으로 들이받는다(charge)
  // 187차 뉴욕 유니언스퀘어의 하수구 흰 악어 (도시 전설): 로팅과 같은 단 — 달려들어 물고(charge) · 물고 비틀어 끌어당기고(pull) · 꼬리를 휘둘러 둘레를 친다(ring)
  gator: { regen: 200, hp: 7400, dmg: [25, 37], size: 2.1, passive: true, patterns: ['charge', 'pull', 'ring'], every: 6, cash: [2500, 4600], loot: [['katana', 0.2], ['shinsakuto', 0.06], ['firstaid', 0.8], ['pfeed_nuts', 0.5]], deed: 'fbossDown', col: 0xe8e4d0 },
  locust: { regen: 260, hp: 9400, dmg: [30, 44], size: 2.6, passive: true, patterns: ['leap', 'rain', 'ring', 'charge'], every: 5.5, cash: [3400, 6200], loot: [['shinsakuto', 0.14], ['nihonto', 0.05], ['firstaid', 0.8], ['croissant', 0.6]], deed: 'fbossDown', col: 0xd8b83a },
  // 128차 홍콩 부두의 로팅 (물고기 인간): 현실 필드 보스 중 가장 세다 — 부두는 강해진 사람이 싸우러 오는 곳 (전투 시뮬: 강한 현실 장비 둘이면 100% · 보통 현실 장비 셋은 10% 안팎 · 혼자는 0%)
  loting: { regen: 210, hp: 7600, dmg: [26, 38], size: 1.3, passive: true, patterns: ['pull', 'leap', 'ring'], every: 6, cash: [2600, 4800], loot: [['katana', 0.22], ['shinsakuto', 0.07], ['firstaid', 0.8], ['pfeed_peas', 0.5]], deed: 'fbossDown', col: 0x7ac8e0 },
  mafiaboss: { regen: 210, hp: 5200, dmg: [20, 32], size: 1.2, passive: true, patterns: ['coins', 'charge'], every: 7, cash: [1200, 2800], loot: [['pistol', 0.3], ['rifleammo', 0.4], ['diary', 0.5]], deed: 'fbossDown', col: 0xffd24a },
  bkkeater: { regen: 210, hp: 7200, dmg: [24, 36], size: 1.45, passive: true, patterns: ['pull', 'ring', 'charge'], every: 6, cash: [2000, 4000], loot: [['katana', 0.25], ['shinsakuto', 0.08], ['firstaid', 0.8]], deed: 'fbossFinal', col: 0xc83a2a },
  rokk: { regen: 300, hp: 8000, dmg: [30, 44], size: 1.5, passive: false, patterns: ['charge', 'ring'], every: 6.5, loot: [['ashhide', 0.45]], shards: 2, deed: 'fbossHell', col: 0xb8b0a4 },
  gulon: { regen: 172, hp: 7800, dmg: [32, 46], size: 1.85, passive: false, patterns: ['pull', 'leap'], every: 6.5, loot: [['gulonstone', 0.45]], shards: 2, deed: 'fbossHell', col: 0xc8e05a },
  merk: { regen: 192, hp: 10000, dmg: [32, 46], size: 1.65, passive: false, patterns: ['coins', 'slam'], every: 6, loot: [['redseal', 0.45]], shards: 3, deed: 'fbossHell', col: 0xf2c84a },
  ferron: { regen: 209, hp: 10800, dmg: [34, 48], size: 1.55, passive: false, patterns: ['slam', 'pillars'], every: 6, loot: [['heartstone', 0.45]], shards: 3, deed: 'fbossHell', col: 0xff7a1a },
  // 48차 6~13층 필드 보스 (설정집의 핵심 공격 둘 · 전리품) — 층이 열리면
  irene: { regen: 255, hp: 13200, dmg: [36, 50], size: 1.9, passive: false, patterns: ['summon', 'ring'], every: 5.5, loot: [['twinshard', 0.45]], shards: 3, deed: 'fbossHell', col: 0xc8e0ff },
  varg: { regen: 263, hp: 15300, dmg: [38, 54], size: 2.6, passive: false, patterns: ['pull', 'leap'], every: 5.5, loot: [['sunkgreaves', 0.25]], shards: 4, deed: 'fbossHell', col: 0x7ad0d0 },
  ornel: { regen: 280, hp: 17000, dmg: [40, 56], size: 1.45, passive: false, patterns: ['charge', 'pillars'], every: 5, loot: [['blackantler', 0.45]], shards: 4, deed: 'fbossHell', col: 0x8a6a3a },
  temrok: { regen: 307, hp: 19700, dmg: [42, 58], size: 1.5, passive: false, patterns: ['ring', 'slam'], every: 5, loot: [['stilledhand', 0.45]], shards: 4, deed: 'fbossHell', col: 0xf2d27a },
  molden: { regen: 328, hp: 19600, dmg: [44, 60], size: 2.1, passive: false, patterns: ['rain', 'pillars'], every: 5, loot: [['rotcore', 0.45]], shards: 5, deed: 'fbossHell', col: 0xe0c84a },
  nomel: { regen: 344, hp: 21100, dmg: [46, 62], size: 2.0, passive: false, patterns: ['rain', 'pull'], every: 4.8, loot: [['blankcloak', 0.2]], shards: 5, deed: 'fbossHell', col: 0xf4f0e6 },
  argon: { regen: 376, hp: 23200, dmg: [50, 66], size: 2.2, passive: false, patterns: ['charge', 'summon'], every: 4.8, loot: [['crownlessshield', 0.2], ['thronetear', 0.008]], shards: 6, deed: 'fbossHell', col: 0xc8a040 },
  // 147차 14층 검댕등 화덕멧돼지: 콧김이 하얘지면 반죽 수레를 밀어 일직선으로 덮친다(charge — 빈 화덕 틈에 서면 수레가 지나간다) · 콧김(ring)
  ovenboar: { regen: 405, hp: 26800, dmg: [58, 77], size: 1.75, passive: false, patterns: ['charge', 'charge', 'ring'], every: 4.4, loot: [['halfmoonpendant', 0.01], ['twinmoon', 0.006]], shards: 9, deed: 'fbossHell', col: 0xf2ead8 },
  nullmaw: { regen: 394, hp: 25300, dmg: [56, 74], size: 2.3, passive: false, patterns: ['pull', 'ring'], every: 4.5, loot: [['abysscore', 0.45], ['starlessring', 0.006]], shards: 8, deed: 'fbossHell', col: 0x7a4aff },
  manette: { regen: 227, hp: 11900, dmg: [36, 50], size: 2.0, passive: false, patterns: ['pull', 'slam', 'ring'], every: 5.5, loot: [['manettethread', 0.45], ['porcelainmask', 0.3]], shards: 3, deed: 'fbossHell', col: 0xf2eee6 }, // 43차 5층 실의 어미: 실로 끌어당기고 내리찍는다
};

/** 60차 3단계 13층 무형귀가 빌리는 몸들 (144차: world.ts에서 옮김 — 서버도 같은 목록) */
export const FORMLESS_BODIES = ['shadowwolf', 'hornhunter', 'headless', 'chainfiend', 'jailer', 'shardknight', 'mimic', 'maskfiend', 'whisperer', 'loopwraith', 'clockknight', 'blackservant', 'fallenknight', 'paperwraith', 'blankfiend', 'ironmask', 'dominion', 'memcollector'];
