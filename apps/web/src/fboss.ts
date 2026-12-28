/**
 * 31차 필드 보스 · 45차 층주의 기술 — 표만 (그림 · 소리 없음)
 * 144차 2-2b: world.ts에서 떼어 냈다 — 실시간 서버(heavensmanual-server)가 같은 표로 필드 보스 · 층주의 기술을 굴린다 (npm run sync 로 복사)
 */
import type { DeedKey } from '../../../packages/shared/src/rules.ts';

export type FbPattern = 'charge' | 'ring' | 'pull' | 'leap' | 'coins' | 'slam' | 'pillars' | 'summon' | 'rain' // 45차 summon = 졸개를 불러낸다 · rain = 하늘에서 불붙은 재가 쏟아진다
  // 201차 보스마다 제 기술 (아래 SKILLS — 모양 · 몸짓 · 효과를 표로)
  | 'tailwhip' | 'deathroll' | 'swarm' | 'wingbeat' | 'tide' | 'spout' | 'volley' | 'shove' | 'maw' | 'bile' | 'bellyslam'
  | 'ashcharge' | 'ashquake' | 'mire' | 'contract' | 'flame' | 'erupt' | 'threads' | 'snare' | 'drop' | 'flurry' | 'mirror'
  | 'chains' | 'sink' | 'gore' | 'roots' | 'toll' | 'bellslam' | 'spores' | 'rotwave' | 'pages' | 'erase' | 'cleave' | 'chariot'
  | 'snort' | 'blackhole' | 'starfall' | 'shatter' | 'frostfan' | 'flail' | 'cage' | 'javelin' | 'spearsweep' | 'clock' | 'stasis' | 'flour'
  | 'ambush' | 'peelslam' | 'gulp' | 'gatebar' | 'ashkick' | 'emberring' | 'firechain' | 'ashpillars'
  | 'bucketdrop' | 'wellrope' | 'parch' | 'sawbucket' | 'tankspray' | 'mudslide' // 206차 15층 갈쇠 · 두레박메기
  | 'wirewhip' | 'wiresweep' | 'wirering' | 'sparkfloor' | 'pincer' | 'doorrush' | 'doordrop' // 331차 16층 집주인 막인(전선 채찍) · 문짝게(대문 집게)
  | 'lure' | 'capsize' | 'loom' | 'lostway' | 'grasp'
  | 'armsweep' | 'swampspit' | 'bellyquake' | 'ironclub' | 'clubquake'; // 259차 길목의 두 층주: 구르마(팔 휘두르기 · 늪 침 뱉기 · 주저앉은 배로 땅 울리기) · 아쉬갈(불타는 방망이 마구 치기 · 내리찍어 땅을 가르기) // 230차 두바이: 부 다르야(익사자의 목소리로 끌어당기기 · 배 뒤집기) · 알 탄탈(그림자가 자라 뻗기 · 길 잃게 하기 · 긴 팔로 움켜쥐기)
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
export const PAT_DUR: Partial<Record<FbPattern, number>> = { ring: 1.25, charge: 1.4, pull: 1.3, leap: 1.15, coins: 1.3, pillars: 1.15, summon: 1.0, rain: 2.1, slam: 0.95 };
export const PAT_GAP = 0.6, PAT_NEAR = 18;
/** 201차: 다음 기술 — 바로 전에 쓴 기술은 고르지 않는다 (기술이 하나뿐이면 그것) */
export function pickPattern(def: FbDef, last?: string, rnd: () => number = Math.random, dist?: number): FbPattern {
  const pool = def.patterns.length > 1 && last ? def.patterns.filter((p) => p !== last) : def.patterns;
  // 닿는 기술부터 (멀리 있는 사람에게 몸 곁 휘두르기를 헛쓰지 않는다) — 닿는 게 바로 앞에 쓴 것뿐이면 그것을 한 번 더
  const near = dist == null ? pool : pool.filter((p) => skillReach(p) + 0.6 >= dist);
  const near2 = near.length || dist == null ? near : def.patterns.filter((p) => p !== 'summon' && skillReach(p) + 0.6 >= dist);
  const use = near2.length ? near2 : pool;
  return use[Math.floor(rnd() * use.length)] ?? def.patterns[0];
}
/** 그 기술이 보스에게서 얼마나 멀리 닿나 (노리는 사람 발밑에 떨어지는 것 · 예전 기술은 어디든) */
export function skillReach(pat: FbPattern): number {
  if (pat === 'summon') return Infinity; // 졸개 부르기는 거리와 상관없다 (닿는 기술이 그것뿐이어도 잇따라 부르지는 않는다 — 아래 near2)
  if (pat === 'slam') return 3.9;
  if (pat === 'pull') return 6.5;
  const sp = SKILLS[pat];
  if (!sp) return Infinity;
  let best = 0, dash = 0;
  for (const st of sp.stages) {
    if (st.from === 'target' || st.shape === 'spots' || st.shape === 'ring' || st.shape === 'through') return Infinity;
    const r = st.shape === 'lines' || st.shape === 'star' || st.shape === 'trail' ? st.len ?? 6 : st.shape === 'dash' ? st.len ?? 6 : st.r ?? 2;
    if (st.shape === 'dash') dash = st.len ?? 6;
    best = Math.max(best, (st.from === 'end' ? dash : 0) + r);
  }
  return best;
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

// ───────────────────────── 201차 보스마다 제 기술 ─────────────────────────
/**
 * 예전엔 보스 스물여섯이 아홉 가지 기술(고리 · 돌진 · 끌어당김 …)을 나눠 썼다 — 이제 보스마다 제 몸에 맞는 기술을 쓴다.
 * 기술 하나 = 단계 몇 개. 단계마다 땅에 표식(부채꼴 · 원 · 도넛 · 줄 · 흩어진 자리)이 깔리고 at 초 뒤 떨어진다.
 * 몸짓(mo): 표식이 깔리는 동안 몸을 젖히거나 웅크리고(예비 동작), 떨어지는 순간 휘두르고 · 돌고 · 내리찍는다 — 게임이 그린다.
 * 효과(fx): 떨어질 때 무엇이 보이나 (칼날 궤적 · 꼬리 · 불길 · 물 · 실 · 사슬 …). burn = 떨어진 자리가 그 초 동안 타거나 썩는다(머무르면 아프다).
 * 게임(혼자 · 방장)과 서버(지옥 · 거리)가 같은 표 · 같은 셈(planSkill · skillHit)을 쓴다.
 */
export type SkFx = 'slash' | 'tail' | 'fire' | 'water' | 'dust' | 'ash' | 'gold' | 'thread' | 'chain' | 'frost' | 'rot' | 'paper' | 'void' | 'star' | 'steam'
  | 'flour' | 'bullet' | 'root' | 'bell' | 'clock' | 'acid' | 'swarm' | 'spear' | 'glass' | 'bite' | 'bog' | 'ink' | 'spark'; // 331차 spark: 합선의 불똥 (전기)
/** 몸짓: swing 젖혔다 휘두르기 · tail 등을 돌렸다 꼬리로 · spin 제자리에서 돌기 · rear 몸을 일으켰다 내뿜기 · stomp 솟았다 내리찍기 · lunge 웅크렸다 튀어나가기 · cast 떨며 기운을 모으기 · throw 젖혔다 던지기 */
export type SkMo = 'swing' | 'tail' | 'spin' | 'rear' | 'stomp' | 'lunge' | 'cast' | 'throw';
interface SkStage {
  at: number; mult: number;
  shape: 'fan' | 'circle' | 'donut' | 'lines' | 'through' | 'star' | 'spots' | 'ring' | 'trail' | 'dash';
  /** 가운데: boss 보스 · target 노리는 사람 · end 앞 단계 돌진이 멈춘 곳 */
  from?: 'boss' | 'target' | 'end';
  r?: number; half?: number; inner?: number; rot?: number; len?: number; w?: number; n?: number; spread?: number; off?: number[]; seq?: number; ring?: number;
  burn?: number; slow?: number; pull?: boolean; knock?: number;
  /** 돌진: 노리는 사람 앞 to 칸에서 멈춘다 (멀면 len 까지) */
  to?: number;
  /** 이 단계만 다른 효과 (예: 빨아들인 뒤 · 아가리가 닫힌다) */
  fx?: SkFx;
}
export interface SkillSpec { stages: SkStage[]; fx: SkFx; mo: SkMo }
export const SKILLS: Partial<Record<FbPattern, SkillSpec>> = {
  // 뉴욕 하수구 흰 악어: 물살을 가르며 달려들어 아가리를 닫고 · 몸을 틀어 꼬리로 후려친다(몸에 바짝 붙으면 꼬리가 넘어간다) · 물고 돌며 비튼다
  ambush: { fx: 'bite', mo: 'lunge', stages: [{ at: 1.0, mult: 0.9, shape: 'dash', len: 6, w: 1.5, to: 0.9, fx: 'water' }, { at: 1.2, mult: 1.25, shape: 'fan', from: 'end', r: 2.4, half: 55 }] }, // 물을 가르며 달려들어 · 멈춘 자리에서 아가리를 닫는다
  tailwhip: { fx: 'tail', mo: 'tail', stages: [{ at: 1.0, mult: 1.3, shape: 'fan', r: 4.3, half: 110, inner: 1.1, knock: 1.6 }] },
  deathroll: { fx: 'water', mo: 'spin', stages: [{ at: 1.0, mult: 0.5, shape: 'circle', r: 2.4, pull: true }, { at: 1.35, mult: 0.5, shape: 'circle', r: 2.4 }, { at: 1.7, mult: 0.55, shape: 'circle', r: 2.4 }] },
  // 파리 사막메뚜기: 떼가 차례로 쏟아지고 · 날갯짓 바람이 둘레를 밀어낸다(몸 곁은 바람의 눈)
  swarm: { fx: 'swarm', mo: 'cast', stages: [{ at: 0.9, mult: 0.6, shape: 'spots', n: 6, spread: 7, r: 1.1, seq: 0.15 }] },
  wingbeat: { fx: 'dust', mo: 'rear', stages: [{ at: 1.1, mult: 1.1, shape: 'donut', inner: 1.8, r: 5.5, slow: 2 }] },
  // 홍콩 부두의 로팅: 앞으로 밀려오는 물살 · 발밑에서 솟는 물기둥
  // 230차 두바이 JBR 해변의 부 다르야: 물에 빠진 선원의 비명을 흉내 내 둘레의 사람을 끌어당기고(바깥 고리 — 끌림 · 느려짐) 다가온 자를 움켜쥐며 ·
  //   몸을 일으켜 큰 물결로 배를 뒤집듯 둘레를 엎는다 (튕겨 나간다) · 로팅의 물살(tide)도 쓴다
  lure: { fx: 'water', mo: 'cast', stages: [{ at: 1.1, mult: 0.55, shape: 'donut', inner: 2.2, r: 7, pull: true, slow: 2 }, { at: 1.55, mult: 1.15, shape: 'circle', r: 2.2, fx: 'bite' }] },
  capsize: { fx: 'water', mo: 'stomp', stages: [{ at: 1.25, mult: 1.35, shape: 'circle', r: 3.5, knock: 2.4 }] },
  // 230차 팜 주메이라의 알 탄탈: 키가 자라며 그림자가 여섯 갈래로 뻗고 · 내 둘레 땅이 어두워지며 길을 잃게 하고(느려짐) · 무릎까지 늘어진 긴 팔로 앞을 쓸어 움켜쥔다
  loom: { fx: 'ink', mo: 'rear', stages: [{ at: 1.2, mult: 1.15, shape: 'star', n: 6, len: 6.5, w: 1.0 }] },
  lostway: { fx: 'ink', mo: 'cast', stages: [{ at: 1.0, mult: 0.7, shape: 'spots', n: 5, spread: 6, r: 1.3, seq: 0.18, slow: 3 }] },
  grasp: { fx: 'slash', mo: 'swing', stages: [{ at: 1.0, mult: 1.25, shape: 'fan', r: 4.6, half: 70 }] },
  tide: { fx: 'water', mo: 'rear', stages: [{ at: 1.2, mult: 1.15, shape: 'fan', r: 6.2, half: 34, knock: 2.2 }] },
  spout: { fx: 'water', mo: 'stomp', stages: [{ at: 1.15, mult: 1.2, shape: 'spots', n: 2, spread: 5, r: 1.4, slow: 2 }] },
  // 마피아 두목: 권총 두 번 갈기기(세 줄 → 두 줄) · 어깨로 밀치며 길을 연다
  volley: { fx: 'bullet', mo: 'throw', stages: [{ at: 0.85, mult: 0.8, shape: 'lines', len: 9, w: 0.8, off: [-16, 0, 16] }, { at: 1.2, mult: 0.8, shape: 'lines', len: 9, w: 0.8, off: [-8, 8] }] },
  shove: { fx: 'dust', mo: 'lunge', stages: [{ at: 0.8, mult: 1.0, shape: 'dash', len: 3.5, w: 1.6, knock: 2.5 }] },
  // 방콕의 대식자: 아가리로 삼키고(끌려 들어간다) · 삭힌 것을 토해 내고(밟으면 녹는다) · 배로 내리찍는다
  maw: { fx: 'bite', mo: 'lunge', stages: [{ at: 1.0, mult: 1.5, shape: 'fan', r: 3.2, half: 60, pull: true }] },
  bile: { fx: 'acid', mo: 'rear', stages: [{ at: 1.1, mult: 0.8, shape: 'spots', n: 3, spread: 6, r: 1.3, burn: 2.5 }] },
  bellyslam: { fx: 'dust', mo: 'stomp', stages: [{ at: 1.1, mult: 1.2, shape: 'circle', r: 3.0, knock: 1.8 }] },
  // 1층 로크 (재등짐승): 등의 잿불을 끌며 돌진(지나간 줄이 탄다) · 앞발로 땅을 쪼개 금이 뻗는다
  ashcharge: { fx: 'ash', mo: 'lunge', stages: [{ at: 1.1, mult: 1.3, shape: 'dash', len: 8, w: 1.2, burn: 2 }] },
  ashquake: { fx: 'ash', mo: 'stomp', stages: [{ at: 1.1, mult: 1.2, shape: 'lines', len: 9, w: 1.3, off: [0] }, { at: 1.45, mult: 0.7, shape: 'lines', len: 6, w: 1.0, off: [-38, 38] }] },
  // 2층 굴론: 배 속 균열이 앞을 빨아들였다가 늪물을 토해 내고 · 늪 웅덩이가 발을 잡는다
  // 259차 구르마: 주저앉은 채 거대한 팔을 크게 휘두르고(곁을 쓸어 밀어낸다) · 멀리 있는 자에게 늪이 된 침을 뱉고(떨어진 자리는 늪 — 발이 잡히고 녹는다) · 배를 들썩여 둘레 땅을 울린다
  armsweep: { fx: 'bog', mo: 'swing', stages: [{ at: 1.0, mult: 1.3, shape: 'fan', r: 3.8, half: 95, knock: 1.6 }] }, // 260차: 몸을 줄여(2.25 → 1.8배) 팔 닿는 곳도 4.6 → 3.8칸
  swampspit: { fx: 'bog', mo: 'rear', stages: [{ at: 1.05, mult: 1.0, shape: 'circle', from: 'target', r: 1.9, slow: 3, burn: 3 }, { at: 1.4, mult: 0.6, shape: 'spots', n: 2, spread: 4, r: 1.3, slow: 2, burn: 2 }] },
  bellyquake: { fx: 'bog', mo: 'stomp', stages: [{ at: 1.2, mult: 1.1, shape: 'donut', inner: 1.6, r: 5.2, slow: 2 }] },
  // 259차 아쉬갈: 불타는 방망이로 앞을 마구 친다(세 번 · 불이 남는다) · 높이 들어 내리찍어 길목을 따라 땅을 가른다
  ironclub: { fx: 'fire', mo: 'swing', stages: [{ at: 0.85, mult: 0.8, shape: 'fan', r: 4.4, half: 60, burn: 1.5 }, { at: 1.2, mult: 0.8, shape: 'fan', r: 4.4, half: 60, burn: 1.5 }, { at: 1.55, mult: 1.1, shape: 'fan', r: 4.8, half: 75, burn: 2, knock: 1.6 }] },
  clubquake: { fx: 'fire', mo: 'stomp', stages: [{ at: 1.15, mult: 1.35, shape: 'lines', len: 10, w: 1.8, off: [0], burn: 2 }, { at: 1.45, mult: 0.8, shape: 'circle', r: 2.8, knock: 2 }] },
  gulp: { fx: 'bog', mo: 'rear', stages: [{ at: 1.1, mult: 0.3, shape: 'fan', r: 6.5, half: 36, pull: true }, { at: 1.45, mult: 1.2, shape: 'lines', len: 7, w: 1.6, off: [0], knock: 2 }] }, // 배 속 균열이 빨아들였다가 · 늪물을 한 줄로 토해 낸다
  mire: { fx: 'bog', mo: 'rear', stages: [{ at: 1.0, mult: 0.4, shape: 'spots', n: 3, spread: 6, r: 1.6, slow: 3, burn: 3 }] },
  // 3층 메르크: 계약서가 둘레를 두르고, 가운데가 닫힌다 (금화를 흩는 것은 예전 그대로 coins)
  contract: { fx: 'gold', mo: 'cast', stages: [{ at: 1.2, mult: 1.0, shape: 'ring', n: 7, ring: 2.5, r: 0.9 }, { at: 1.75, mult: 1.25, shape: 'circle', from: 'target', r: 1.7 }] },
  // 4층 페론 (용광로의 심장): 쇠팔에서 불길을 뿜고(그 자리가 탄다) · 균열에서 불기둥이 솟는다
  flame: { fx: 'fire', mo: 'rear', stages: [{ at: 1.15, mult: 1.1, shape: 'fan', r: 6.5, half: 28, burn: 2 }] },
  erupt: { fx: 'fire', mo: 'stomp', stages: [{ at: 1.1, mult: 1.0, shape: 'spots', n: 3, spread: 5, r: 1.3, burn: 2 }, { at: 1.55, mult: 0.8, shape: 'spots', n: 2, spread: 7, r: 1.2, burn: 1.5 }] },
  // 5층 마네트 (실의 어미): 실이 사방으로 뻗고 · 실 한 가닥이 감아 당기고 · 매달린 인형들이 떨어진다
  threads: { fx: 'thread', mo: 'cast', stages: [{ at: 1.1, mult: 1.0, shape: 'star', n: 6, len: 7, w: 0.7 }] },
  snare: { fx: 'thread', mo: 'throw', stages: [{ at: 0.9, mult: 0.5, shape: 'lines', len: 8, w: 0.9, off: [0], pull: true, slow: 2 }] },
  drop: { fx: 'thread', mo: 'cast', stages: [{ at: 0.95, mult: 0.7, shape: 'spots', n: 4, spread: 6, r: 1.0, seq: 0.12 }] },
  // 6층 이렌 (거울의 쌍생자 · 세검): 세 번 찌르고 · 거울처럼 앞뒤를 함께 벤다
  flurry: { fx: 'glass', mo: 'lunge', stages: [{ at: 0.8, mult: 0.55, shape: 'lines', len: 5, w: 0.7, off: [-7] }, { at: 1.0, mult: 0.55, shape: 'lines', len: 5, w: 0.7, off: [6] }, { at: 1.2, mult: 0.6, shape: 'lines', len: 5.5, w: 0.8, off: [0] }] },
  mirror: { fx: 'glass', mo: 'swing', stages: [{ at: 1.1, mult: 1.1, shape: 'fan', r: 3.4, half: 45 }, { at: 1.1, mult: 1.1, shape: 'fan', r: 3.4, half: 45, rot: 180 }] },
  // 7층 바르그 (침몰한 감옥): 네 쪽에서 사슬이 조여 오고 · 몸 둘레가 가라앉는다(몸 곁은 섬)
  chains: { fx: 'chain', mo: 'cast', stages: [{ at: 1.2, mult: 1.0, shape: 'through', n: 2, len: 8, w: 0.9, slow: 2 }] },
  sink: { fx: 'water', mo: 'stomp', stages: [{ at: 1.3, mult: 0.9, shape: 'donut', inner: 2, r: 6, slow: 2.5 }] },
  // 8층 오르넬 (검은 뿌리사슴): 뿔을 낮춰 들이받고 뿔로 쳐올린다 · 뿌리가 줄지어 솟는다
  gore: { fx: 'root', mo: 'lunge', stages: [{ at: 0.95, mult: 1.2, shape: 'dash', len: 5, w: 1.5, to: 0.6, knock: 1.2 }, { at: 1.25, mult: 0.8, shape: 'fan', from: 'end', r: 3, half: 70 }] },
  roots: { fx: 'root', mo: 'stomp', stages: [{ at: 0.9, mult: 0.8, shape: 'trail', n: 6, len: 10, r: 1.0, seq: 0.12 }] },
  // 9층 템록 (열세 번째 종): 종소리가 세 겹으로 번지고 · 종이 떨어진다
  toll: { fx: 'bell', mo: 'stomp', stages: [{ at: 1.0, mult: 0.8, shape: 'circle', r: 2 }, { at: 1.4, mult: 0.8, shape: 'donut', inner: 2, r: 4 }, { at: 1.8, mult: 0.8, shape: 'donut', inner: 4, r: 6 }] },
  bellslam: { fx: 'bell', mo: 'cast', stages: [{ at: 1.25, mult: 1.4, shape: 'circle', from: 'target', r: 2.0, slow: 2 }] },
  // 10층 몰덴 (금빛 부식수): 포자가 내려앉아 썩고 · 앞으로 부식의 숨을 내쉰다
  spores: { fx: 'rot', mo: 'cast', stages: [{ at: 1.2, mult: 0.6, shape: 'spots', n: 4, spread: 7, r: 1.3, burn: 3 }] },
  rotwave: { fx: 'rot', mo: 'rear', stages: [{ at: 1.15, mult: 0.9, shape: 'fan', r: 5, half: 55, burn: 2 }] },
  // 11층 노멜 (이름을 먹는 책): 책장이 흩날려 차례로 베고 · 오래 쓴 이름을 지운다(크고 늦다)
  pages: { fx: 'paper', mo: 'cast', stages: [{ at: 0.8, mult: 0.45, shape: 'spots', n: 7, spread: 8, r: 0.9, seq: 0.1 }] },
  erase: { fx: 'ink', mo: 'cast', stages: [{ at: 1.6, mult: 1.6, shape: 'circle', from: 'target', r: 2.6 }] },
  // 12층 아르곤 (빈 왕좌의 전차 · 대검): 대검을 크게 휘두르고 · 전차처럼 길게 내달린다(바퀴 자국이 탄다)
  cleave: { fx: 'slash', mo: 'swing', stages: [{ at: 1.0, mult: 1.45, shape: 'fan', r: 4.0, half: 80 }] },
  chariot: { fx: 'gold', mo: 'lunge', stages: [{ at: 1.2, mult: 1.3, shape: 'dash', len: 10, w: 1.8, knock: 2, burn: 1.5 }] },
  // 14층 화덕멧돼지: 뜨거운 콧김 (반죽 수레 돌진은 예전 그대로 charge — 빈 화덕 틈에서 피한다)
  snort: { fx: 'steam', mo: 'rear', stages: [{ at: 0.9, mult: 0.9, shape: 'fan', r: 3.8, half: 40, burn: 1.5, slow: 1.5 }] },
  // 13층 널 (별을 삼킨 것): 빨아들인 뒤 삼킨다 · 별이 차례로 떨어진다
  blackhole: { fx: 'void', mo: 'rear', stages: [{ at: 1.2, mult: 0.3, shape: 'circle', r: 7, pull: true }, { at: 1.65, mult: 1.4, shape: 'circle', r: 2.2 }] },
  starfall: { fx: 'star', mo: 'cast', stages: [{ at: 1.2, mult: 1.0, shape: 'spots', n: 2, spread: 6, r: 1.7, seq: 0.25 }] },
  // 1층 층주 아쉬갈 (첫 문턱의 재로 빚은 숯 바위 거인): 빗장이 가로질러 내리꽂히고 · 재를 걷어차 퍼붓고(그 자리가 탄다) · 발밑에서 잿불 고리 ·
  //   불사슬 두 가닥이 끌어당기고 · 땅이 갈라지며 불기둥이 줄지어 솟는다 (문턱의 망자를 부르는 것은 summon) — 예전엔 아홉 가지 기본 기술을 다 썼다
  gatebar: { fx: 'ash', mo: 'swing', stages: [{ at: 1.05, mult: 1.35, shape: 'through', n: 1, len: 9, w: 1.5 }] },
  ashkick: { fx: 'ash', mo: 'lunge', stages: [{ at: 0.95, mult: 1.0, shape: 'fan', r: 5, half: 38, burn: 1.5 }] },
  emberring: { fx: 'fire', mo: 'stomp', stages: [{ at: 1.1, mult: 1.1, shape: 'donut', inner: 1.4, r: 4.2, burn: 2 }] },
  firechain: { fx: 'chain', mo: 'throw', stages: [{ at: 0.95, mult: 0.7, shape: 'lines', len: 8, w: 1.0, off: [-8, 8], pull: true }] },
  ashpillars: { fx: 'fire', mo: 'stomp', stages: [{ at: 0.9, mult: 0.9, shape: 'trail', n: 5, len: 9, r: 1.15, seq: 0.15, burn: 1 }] },
  // 6층 층주 릴미르 (깨진 거울의 여왕): 거울이 깨지며 조각이 사방으로 · 서리 부채
  shatter: { fx: 'glass', mo: 'cast', stages: [{ at: 0.95, mult: 0.8, shape: 'circle', from: 'target', r: 1.2 }, { at: 1.35, mult: 0.8, shape: 'star', from: 'end', n: 6, len: 4, w: 0.6 }] },
  frostfan: { fx: 'frost', mo: 'swing', stages: [{ at: 1.0, mult: 1.0, shape: 'fan', r: 4.5, half: 45, slow: 3 }] },
  // 7층 층주 도르카인 (사슬철퇴): 철퇴를 크게 한 바퀴 반 돌리고 · 사슬로 둘레에 감옥을 친다(가운데는 비어 있다)
  flail: { fx: 'chain', mo: 'spin', stages: [{ at: 1.1, mult: 1.3, shape: 'fan', r: 3.6, half: 135 }] },
  cage: { fx: 'chain', mo: 'cast', stages: [{ at: 1.2, mult: 1.0, shape: 'ring', n: 8, ring: 2.3, r: 0.85 }, { at: 1.65, mult: 1.3, shape: 'circle', from: 'target', r: 1.5 }] }, // 감옥이 닫힌 뒤 가운데를 내리친다 (갇히기 전에 나가거나 · 쇠사슬이 떨어진 뒤 빠져나간다)
  // 8층 층주 펜르자 (사냥의 여왕 · 창): 창을 던지고 · 창으로 넓게 쓸어 낸다 (사냥개를 부르는 것은 summon)
  javelin: { fx: 'spear', mo: 'throw', stages: [{ at: 0.9, mult: 1.3, shape: 'lines', len: 11, w: 0.8, off: [0] }] },
  spearsweep: { fx: 'slash', mo: 'swing', stages: [{ at: 0.9, mult: 1.0, shape: 'fan', r: 3.0, half: 100 }] },
  // 9층 층주 크로벨 (멈춘 시간의 영주): 시곗바늘이 돌아가며 지나가고 · 멈춰 둔 시간이 한꺼번에 흐른다
  clock: { fx: 'clock', mo: 'cast', stages: [{ at: 1.0, mult: 0.9, shape: 'star', n: 2, len: 7, w: 0.9 }, { at: 1.5, mult: 0.9, shape: 'star', n: 2, len: 7, w: 0.9, rot: 45 }] },
  stasis: { fx: 'clock', mo: 'cast', stages: [{ at: 1.8, mult: 1.2, shape: 'spots', n: 2, spread: 5, r: 1.5, slow: 3 }] },
  // 14층 층주 반치: 밀판을 세워 밀가루 바람을 앞으로 · 기다란 밀판을 내려찍는다 (반죽귀 summon 은 예전 그대로)
  peelslam: { fx: 'flour', mo: 'swing', stages: [{ at: 1.05, mult: 1.35, shape: 'lines', len: 5.5, w: 1.9, off: [0], slow: 1.5 }] }, // 기다란 밀판을 앞으로 내려찍는다 (밀가루가 길게 터진다)
  flour: { fx: 'flour', mo: 'swing', stages: [{ at: 1.0, mult: 0.9, shape: 'fan', r: 4.5, half: 60, slow: 2.5 }] },
  // 206차 15층 층주 우물주 갈쇠 (사슬 끝 무쇠 두레박 · 갈고리): 두레박을 던져 내리찍고 · 갈고리 사슬로 끌어당긴 뒤 휘두르고 · 둘레의 물기를 빨아들여 땅이 갈라진다 (마른입을 부르는 것은 summon)
  bucketdrop: { fx: 'water', mo: 'throw', stages: [{ at: 1.05, mult: 1.35, shape: 'circle', from: 'target', r: 1.8 }, { at: 1.3, mult: 0.5, shape: 'donut', from: 'end', inner: 1.8, r: 3.0, slow: 1.5 }] }, // 떨어진 자리에서 물이 튄다 (가운데를 맞고 나면 바깥 고리)
  wellrope: { fx: 'chain', mo: 'throw', stages: [{ at: 0.95, mult: 0.55, shape: 'lines', len: 9, w: 1.0, off: [0], pull: true }, { at: 1.45, mult: 1.3, shape: 'fan', r: 3.2, half: 70, fx: 'slash' }] },
  parch: { fx: 'dust', mo: 'cast', stages: [{ at: 1.25, mult: 1.1, shape: 'donut', inner: 1.7, r: 5.4, slow: 2.5 }] },
  // 331차 16층 층주 집주인 막인: 전봇대에서 끊어 낸 아주 긴 전선을 채찍으로 — 곧게 내리치고 두 갈래로 튕기고(옆으로 비켜선다) · 크게 휘둘러 앞을 쓸고 되돌리고 · 머리 위로 돌려 둘레를 후린다(몸 곁은 닿지 않는다 — 파고든다) · 바닥을 두드려 젖은 자리마다 불똥
  wirewhip: { fx: 'spark', mo: 'swing', stages: [{ at: 1.1, mult: 1.2, shape: 'lines', len: 13, w: 1.0, off: [0] }, { at: 1.6, mult: 0.75, shape: 'lines', len: 13, w: 0.9, off: [-17, 17] }] },
  wiresweep: { fx: 'spark', mo: 'swing', stages: [{ at: 1.1, mult: 1.05, shape: 'fan', r: 7, half: 42, rot: -34 }, { at: 1.65, mult: 1.05, shape: 'fan', r: 7, half: 42, rot: 34 }] },
  wirering: { fx: 'spark', mo: 'spin', stages: [{ at: 1.3, mult: 1.2, shape: 'donut', inner: 2.3, r: 8 }] },
  sparkfloor: { fx: 'spark', mo: 'cast', stages: [{ at: 1.1, mult: 0.75, shape: 'spots', n: 7, spread: 9, r: 1.2, seq: 0.14, burn: 2 }] },
  // 331차 16층 문짝게: 양쪽 대문 집게를 하나씩 후려친 뒤 가운데서 쾅 닫고 · 옆걸음으로 들이받고 · 문짝을 들어 올렸다 발밑에 내리찍는다
  pincer: { fx: 'bite', mo: 'swing', stages: [{ at: 0.95, mult: 0.8, shape: 'fan', r: 4.4, half: 48, rot: -50 }, { at: 1.25, mult: 0.8, shape: 'fan', r: 4.4, half: 48, rot: 50 }, { at: 1.75, mult: 1.3, shape: 'lines', len: 4.8, w: 1.5, off: [0] }] },
  doorrush: { fx: 'dust', mo: 'lunge', stages: [{ at: 1.1, mult: 1.2, shape: 'dash', len: 8, w: 2.4, knock: 1.6 }] },
  doordrop: { fx: 'dust', mo: 'throw', stages: [{ at: 1.15, mult: 1.25, shape: 'circle', from: 'target', r: 2.0, slow: 1.5 }, { at: 1.45, mult: 0.5, shape: 'donut', from: 'end', inner: 2.0, r: 3.4 }] },
  // 206차 15층 두레박메기 (등에 물통을 진 거대한 메기 · 톱니 박힌 두레): 두레를 크게 휘두르고 되돌려 등 뒤까지 · 물통을 기울여 흙탕물을 세 갈래로 쏟고 · 진흙 바닥을 미끄러져 내달린다
  sawbucket: { fx: 'slash', mo: 'swing', stages: [{ at: 1.0, mult: 1.4, shape: 'fan', r: 4.2, half: 100 }, { at: 1.45, mult: 1.0, shape: 'fan', r: 3.4, half: 80, rot: 180 }] },
  tankspray: { fx: 'water', mo: 'rear', stages: [{ at: 1.05, mult: 0.85, shape: 'lines', len: 7.5, w: 1.1, off: [-28, 0, 28], slow: 2 }] },
  mudslide: { fx: 'bog', mo: 'lunge', stages: [{ at: 1.15, mult: 1.25, shape: 'dash', len: 8, w: 2, knock: 1.5, slow: 1.5 }] },
};
/** 한 단계가 땅에 그리는 것 (게임 · 서버가 같은 값). c 원 [x,y,r] · f 부채꼴 [x,y,r,방향,반각,안쪽] · d 도넛 [x,y,안,밖] · l 줄 [x0,y0,x1,y1,폭] */
export interface SkPlan {
  at: number; mult: number;
  c: [number, number, number][]; f: [number, number, number, number, number, number][]; d: [number, number, number, number][]; l: [number, number, number, number, number][];
  burn?: number; slow?: number; pull?: [number, number]; knock?: [number, number, number]; dash?: [number, number, number, number];
  /** 이 단계만 다른 효과 */
  fx?: SkFx;
}
const RAD = Math.PI / 180;
/**
 * 기술 하나의 단계들. walk: 걸을 수 있는 칸인가 (돌진이 벽 · 쉼터 앞에서 멈춘다). 돌아오는 face 는 노리는 쪽(라디안 — 몸이 그쪽을 본다)
 */
export function planSkill(sp: SkillSpec, bx: number, by: number, tx: number, ty: number, walk: (x: number, y: number) => boolean, rnd: () => number = Math.random): { face: number; stages: SkPlan[] } {
  const face = Math.atan2(ty - by, tx - bx);
  let ex = bx, ey = by; // 앞 단계 돌진이 멈춘 곳 (from 'end')
  const out: SkPlan[] = [];
  const spin = rnd() * Math.PI; // 별 · 사방 줄의 첫 방향
  for (const st of sp.stages) {
    const base: SkPlan = { at: st.at, mult: st.mult, c: [], f: [], d: [], l: [], burn: st.burn, slow: st.slow, fx: st.fx };
    const [cx, cy] = st.from === 'target' ? [tx, ty] : st.from === 'end' ? [ex, ey] : [bx, by];
    const rot = (st.rot ?? 0) * RAD;
    if (st.pull) base.pull = [bx, by];
    if (st.knock) base.knock = [cx, cy, st.knock];
    if (st.shape === 'fan') base.f.push([cx, cy, st.r ?? 3, face + rot, (st.half ?? 45) * RAD, st.inner ?? 0]);
    else if (st.shape === 'circle') base.c.push([cx, cy, st.r ?? 2]);
    else if (st.shape === 'donut') base.d.push([cx, cy, st.inner ?? 1, st.r ?? 4]);
    else if (st.shape === 'lines') for (const o of st.off ?? [0]) { const a = face + o * RAD + rot, L = st.len ?? 8; base.l.push([cx, cy, cx + Math.cos(a) * L, cy + Math.sin(a) * L, st.w ?? 1]); }
    else if (st.shape === 'through') for (let k = 0; k < (st.n ?? 2); k++) { const a = spin + rot + (k * Math.PI) / (st.n ?? 2), L = (st.len ?? 8) / 2; base.l.push([tx - Math.cos(a) * L, ty - Math.sin(a) * L, tx + Math.cos(a) * L, ty + Math.sin(a) * L, st.w ?? 1]); }
    else if (st.shape === 'star') { // n 2 = 가운데를 지나는 두 줄(십자 — 시곗바늘), 그 밖엔 가운데에서 n 갈래
      const n = st.n ?? 6, L = st.len ?? 6, w = st.w ?? 0.8;
      if (n === 2) for (let k = 0; k < 2; k++) { const a = face + rot + (k * Math.PI) / 2; base.l.push([cx - Math.cos(a) * L, cy - Math.sin(a) * L, cx + Math.cos(a) * L, cy + Math.sin(a) * L, w]); }
      else for (let k = 0; k < n; k++) { const a = spin + rot + (k * Math.PI * 2) / n; base.l.push([cx, cy, cx + Math.cos(a) * L, cy + Math.sin(a) * L, w]); }
    }
    else if (st.shape === 'ring') { const n = st.n ?? 8, R = st.ring ?? 2.4; for (let k = 0; k < n; k++) { const a = spin + (k * Math.PI * 2) / n; base.c.push([tx + Math.cos(a) * R, ty + Math.sin(a) * R, st.r ?? 0.8]); } }
    else if (st.shape === 'spots' || st.shape === 'trail') {
      let pts: [number, number][];
      if (st.shape === 'spots') pts = spreadSpots(tx, ty, (st.n ?? 3) - 1, st.spread ?? 6, st.r ?? 1.1, [], rnd);
      else { const n = st.n ?? 6, L = st.len ?? 10; pts = []; for (let k = 0; k < n; k++) { const q = 1.4 + (k * (L - 1.4)) / Math.max(1, n - 1); pts.push([bx + Math.cos(face) * q, by + Math.sin(face) * q]); } }
      if (st.seq) { pts.forEach(([x, y], k) => out.push({ ...base, at: st.at + k * st.seq!, c: [[x, y, st.r ?? 1.1]], f: [], d: [], l: [] })); ex = pts[pts.length - 1]?.[0] ?? ex; ey = pts[pts.length - 1]?.[1] ?? ey; continue; }
      for (const [x, y] of pts) base.c.push([x, y, st.r ?? 1.1]);
    } else if (st.shape === 'dash') {
      const L = st.to != null ? Math.max(1, Math.min(st.len ?? 6, Math.hypot(tx - bx, ty - by) - st.to)) : st.len ?? 6; let qx = bx, qy = by;
      for (let k = 1; k <= Math.floor(L * 2); k++) { const nx = bx + Math.cos(face) * k * 0.5, ny = by + Math.sin(face) * k * 0.5; if (!walk(nx, ny)) break; qx = nx; qy = ny; }
      base.l.push([bx, by, qx, qy, st.w ?? 1.2]);
      base.dash = [bx, by, qx, qy];
      base.knock = st.knock ? [bx, by, st.knock] : undefined;
      ex = qx; ey = qy;
    }
    if (st.shape === 'circle' && st.from === 'target') { ex = tx; ey = ty; }
    out.push(base);
  }
  return { face, stages: out };
}
/** 그 자리가 한 단계의 표식 안인가 */
export function skillHit(p: SkPlan, x: number, y: number): boolean {
  for (const [cx, cy, r] of p.c) if (Math.hypot(x - cx, y - cy) <= r) return true;
  for (const [cx, cy, rin, rout] of p.d) { const d = Math.hypot(x - cx, y - cy); if (d >= rin && d <= rout) return true; }
  for (const [cx, cy, r, a, h, inner] of p.f) {
    const d = Math.hypot(x - cx, y - cy);
    if (d > r || d < inner) continue;
    if (d < 0.35) return inner <= 0;
    let da = Math.atan2(y - cy, x - cx) - a; while (da > Math.PI) da -= Math.PI * 2; while (da < -Math.PI) da += Math.PI * 2;
    if (Math.abs(da) <= h) return true;
  }
  for (const [x0, y0, x1, y1, w] of p.l) { const ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1, s0 = Math.max(0, Math.min(1, ((x - x0) * ux + (y - y0) * uy) / L2)); if (Math.hypot(x - (x0 + ux * s0), y - (y0 + uy * s0)) <= w / 2 + 0.25) return true; }
  return false;
}
/** 서버 → 게임: 단계 하나를 짧게 (좌표 ×100 · 각도 ×1000) — 게임은 unpackPlan 으로 되돌린다 */
export function packPlan(p: SkPlan): Record<string, unknown> {
  const h = (v: number) => Math.round(v * 100), m = (v: number) => Math.round(v * 1000);
  const o: Record<string, unknown> = {};
  if (p.c.length) o.r = p.c.map(([x, y, r]) => [h(x), h(y), h(r)]);
  if (p.f.length) o.fa = p.f.map(([x, y, r, a, hh, i]) => [h(x), h(y), h(r), m(a), m(hh), h(i)]);
  if (p.d.length) o.dn = p.d.map(([x, y, a, b]) => [h(x), h(y), h(a), h(b)]);
  if (p.l.length) o.ls = p.l.map(([a, b, c, d, w]) => [h(a), h(b), h(c), h(d), h(w)]);
  if (p.burn) o.bz = p.burn;
  if (p.slow) o.sl = p.slow;
  if (p.pull) o.pl = p.pull.map(h);
  if (p.knock) o.kb = p.knock.map(h);
  return o;
}
export function unpackPlan(ev: Record<string, unknown>, at: number, mult = 1): SkPlan {
  const num = (v: unknown) => Number(v) || 0, arr = (v: unknown, n: number) => (Array.isArray(v) ? (v as unknown[]).filter((q) => Array.isArray(q) && q.length === n).slice(0, 24) as unknown[][] : []);
  const H = (v: unknown) => num(v) / 100, M = (v: unknown) => num(v) / 1000;
  const p: SkPlan = { at, mult, c: arr(ev.r, 3).map((q) => [H(q[0]), H(q[1]), H(q[2])]), f: arr(ev.fa, 6).map((q) => [H(q[0]), H(q[1]), H(q[2]), M(q[3]), M(q[4]), H(q[5])]),
    d: arr(ev.dn, 4).map((q) => [H(q[0]), H(q[1]), H(q[2]), H(q[3])]), l: arr(ev.ls, 5).map((q) => [H(q[0]), H(q[1]), H(q[2]), H(q[3]), H(q[4])]) };
  if (num(ev.bz) > 0) p.burn = Math.min(4, num(ev.bz));
  if (num(ev.sl) > 0) p.slow = Math.min(5, num(ev.sl));
  if (Array.isArray(ev.pl) && ev.pl.length === 2) p.pull = [H(ev.pl[0]), H(ev.pl[1])];
  if (Array.isArray(ev.kb) && ev.kb.length === 3) p.knock = [H(ev.kb[0]), H(ev.kb[1]), Math.min(4, H(ev.kb[2]))];
  return p;
}
/** 기술이 다 떨어지기까지 (예전 기술은 PAT_DUR, 새 기술은 마지막 단계) */
export function patDur(pat: FbPattern): number { const sp = SKILLS[pat]; if (!sp) return PAT_DUR[pat] ?? 1.3; let m = 0; for (const st of sp.stages) m = Math.max(m, st.at + (st.seq ?? 0) * ((st.n ?? 1) - 1)); return m + 0.3; }

/**
 * 45차 층주의 기술 (필드 보스와 같은 틀). 1층 아쉬갈은 환생 전 마지막 관문 — 기술 여덟, 체력이 반 아래면 성을 내어 더 자주 쓴다.
 * hp · loot · deed는 쓰지 않는다 (층주 값은 MONSTERS)
 */
export const BOSS_SK: Record<string, FbDef> = {
  ashgal: { hp: 0, dmg: [70, 95], size: 0, passive: false, patterns: ['ironclub', 'clubquake', 'gatebar', 'emberring', 'firechain', 'ashpillars', 'summon'], every: 4.8, loot: [], deed: 'fbossHell', col: 0xff6a1a }, // 259차: 1~13층에서 가장 센 층주 — 불타는 방망이
  gurma: { hp: 0, dmg: [62, 84], size: 0, passive: false, patterns: ['armsweep', 'swampspit', 'bellyquake', 'swampspit'], every: 4.4, loot: [], deed: 'fbossHell', col: 0xc8e05a }, // 259차: 13층 층주만큼 · 늪 침은 두 번 몫 (멀리서도 닿게)
  // 60차: 6~9층 층주의 기술 (설정의 모습대로 세 가지씩)
  lilmir: { hp: 0, dmg: [40, 54], size: 0, passive: false, patterns: ['summon', 'shatter', 'frostfan'], every: 6, loot: [], deed: 'fbossHell', col: 0xc8e0ff },
  dorkain: { hp: 0, dmg: [36, 49], size: 0, passive: false, patterns: ['flail', 'cage'], every: 6, loot: [], deed: 'fbossHell', col: 0x7ad0d0 },
  fenrza: { hp: 0, dmg: [33, 45], size: 0, passive: false, patterns: ['javelin', 'spearsweep', 'summon'], every: 5.5, loot: [], deed: 'fbossHell', col: 0xffd04a },
  crovel: { hp: 0, dmg: [30, 40], size: 0, passive: false, patterns: ['clock', 'stasis'], every: 6, loot: [], deed: 'fbossHell', col: 0xd8b048 },
  // 103차 인시토르: 울림이 둥글게 번지고(ring) · 끌어당기고(pull) · 땅에서 솟고(pillars) · 불붙은 재가 쏟아진다(rain) — 13층 층주 무형왕만큼
  // 147차 14층 빵지기 반치: 밀판을 세우면 밀가루 바람이 둥글게 번진다(ring) · 밀판으로 내려찍고(slam) · 반죽귀를 부른다(summon)
  banchi: { hp: 0, dmg: [62, 84], size: 0, passive: false, patterns: ['flour', 'peelslam', 'summon'], every: 5.4, loot: [], deed: 'fbossHell', col: 0xf2ead8 },
  galsoe: { hp: 0, dmg: [64, 87], size: 0, passive: false, patterns: ['bucketdrop', 'wellrope', 'parch', 'summon'], every: 5.2, loot: [], deed: 'fbossHell', col: 0x9ad8e8 }, // 206차 15층
  makin: { hp: 0, dmg: [66, 90], size: 0, passive: false, patterns: ['wirewhip', 'wiresweep', 'wirering', 'sparkfloor'], every: 4.8, loot: [], deed: 'fbossHell', col: 0x9ae0ff }, // 331차 16층
  insitor: { hp: 0, dmg: [58, 78], size: 0, passive: false, patterns: ['ring', 'pull', 'pillars', 'rain'], every: 5.2, loot: [], deed: 'fbossHell', col: 0xff6a2a },
};
// 126차: 혼자 못 잡는 보스 = 막강한 회복력 — 1초에 차는 체력(regen)이 '그 층보다 세 층 깊은 장비를 든 사람' 혼자의 초당 피해보다 크다(1층은 끝 장비 +11도 못 깎게 300).
//   필드 보스는 회복형(피해는 예전대로) · 층주는 회복 + 막강한 공격 (전투 시뮬: 그 층 장비 셋이면 90% 넘게 · 혼자는 음식을 얼마나 들든 0%). 현실 두 보스도 같다
// 103차: 1~2층 필드 보스를 혼자서는 버거운 선으로 (로크 6,400 → 10,500 · 굴론 7,000 → 11,500), 층마다 5~8%씩 고르게 (13층 널 26,000 → 22,600 — 무기 폭을 좁힌 몫)
// 201차: 보스마다 제 기술 — 아홉 가지 옛 기술(고리 · 돌진 …)은 아쉬갈 · 인시토르와 몇몇 고유한 것(화덕멧돼지 수레 · 굴론 균열 · 메르크 금화 · 메뚜기 뛰어오름 · 반치 밀판)만 남기고 SKILLS 로
export const FB: Record<string, FbDef> = {
  // 164차 파리 샹젤리제의 사막메뚜기: 하루 한 번 30분만 내려앉는다 — 현실 필드 보스 중 가장 세다 (로팅보다 한 걸음 위 · 강한 현실 장비 셋이 붙어야)
  //   뛰어올라 덮치고(leap) · 메뚜기 떼가 쏟아지고(rain) · 날개 떨림이 둥글게 번지고(ring) · 일직선으로 들이받는다(charge)
  // 187차 뉴욕 유니언스퀘어의 하수구 흰 악어 (도시 전설): 로팅과 같은 단 — 달려들어 물고(charge) · 201차: 몸을 틀어 꼬리로 후려치고(tailwhip) · 물고 돌며 비튼다(deathroll)
  // 230차 두바이: 해변의 부 다르야 (반인반어 · 밤바다에서) · 팜 잎 사이의 알 탄탈 (그림자 거인 · 걸을 때마다 키가 자란다) — 로팅 · 흰 악어와 같은 단
  budaryah: { regen: 210, hp: 7800, dmg: [26, 39], size: 1.5, passive: true, patterns: ['lure', 'tide', 'capsize'], every: 6, cash: [2700, 5000], loot: [['khanjar', 0.3], ['shinsakuto', 0.07], ['dxgoldcoin', 0.12], ['firstaid', 0.8], ['pfeed_dates', 0.5]], deed: 'fbossDown', col: 0x5ab4b0 },
  altantal: { regen: 220, hp: 8200, dmg: [27, 40], size: 1.9, passive: true, patterns: ['loom', 'lostway', 'grasp'], every: 6, cash: [2800, 5200], loot: [['khanjar', 0.3], ['nihonto', 0.04], ['dxoud', 0.4], ['firstaid', 0.8], ['pfeed_dates', 0.5]], deed: 'fbossDown', col: 0x3a3048 },
  gator: { regen: 200, hp: 7400, dmg: [25, 37], size: 2.1, passive: true, patterns: ['ambush', 'tailwhip', 'deathroll'], every: 6, cash: [2500, 4600], loot: [['katana', 0.2], ['shinsakuto', 0.06], ['firstaid', 0.8], ['pfeed_nuts', 0.5]], deed: 'fbossDown', col: 0xe8e4d0 },
  locust: { regen: 260, hp: 9400, dmg: [30, 44], size: 2.6, passive: true, patterns: ['leap', 'swarm', 'wingbeat'], every: 5.5, cash: [3400, 6200], loot: [['shinsakuto', 0.14], ['nihonto', 0.05], ['firstaid', 0.8], ['croissant', 0.6]], deed: 'fbossDown', col: 0xd8b83a },
  // 128차 홍콩 부두의 로팅 (물고기 인간): 현실 필드 보스 중 가장 세다 — 부두는 강해진 사람이 싸우러 오는 곳 (전투 시뮬: 강한 현실 장비 둘이면 100% · 보통 현실 장비 셋은 10% 안팎 · 혼자는 0%)
  loting: { regen: 210, hp: 7600, dmg: [26, 38], size: 1.3, passive: true, patterns: ['tide', 'spout'], every: 6, cash: [2600, 4800], loot: [['katana', 0.22], ['shinsakuto', 0.07], ['firstaid', 0.8], ['pfeed_peas', 0.5]], deed: 'fbossDown', col: 0x7ac8e0 },
  mafiaboss: { regen: 210, hp: 5200, dmg: [20, 32], size: 1.2, passive: true, patterns: ['volley', 'shove'], every: 7, cash: [1200, 2800], loot: [['pistol', 0.3], ['rifleammo', 0.4], ['diary', 0.5]], deed: 'fbossDown', col: 0xffd24a },
  bkkeater: { regen: 210, hp: 7200, dmg: [24, 36], size: 1.45, passive: true, patterns: ['maw', 'bile', 'bellyslam'], every: 6, cash: [2000, 4000], loot: [['katana', 0.25], ['shinsakuto', 0.08], ['firstaid', 0.8]], deed: 'fbossFinal', col: 0xc83a2a },
  rokk: { regen: 300, hp: 8000, dmg: [30, 44], size: 1.5, passive: false, patterns: ['ashcharge', 'ashquake'], every: 6.5, loot: [['ashhide', 0.45]], shards: 2, deed: 'fbossHell', col: 0xb8b0a4 },
  gulon: { regen: 172, hp: 7800, dmg: [32, 46], size: 1.85, passive: false, patterns: ['gulp', 'mire'], every: 6.5, loot: [['gulonstone', 0.45]], shards: 2, deed: 'fbossHell', col: 0xc8e05a },
  merk: { regen: 192, hp: 10000, dmg: [32, 46], size: 1.65, passive: false, patterns: ['coins', 'contract'], every: 6, loot: [['redseal', 0.45]], shards: 3, deed: 'fbossHell', col: 0xf2c84a },
  ferron: { regen: 209, hp: 10800, dmg: [34, 48], size: 1.55, passive: false, patterns: ['flame', 'erupt'], every: 6, loot: [['heartstone', 0.45]], shards: 3, deed: 'fbossHell', col: 0xff7a1a },
  // 48차 6~13층 필드 보스 (설정집의 핵심 공격 둘 · 전리품) — 층이 열리면
  irene: { regen: 255, hp: 13200, dmg: [36, 50], size: 1.9, passive: false, patterns: ['flurry', 'mirror', 'summon'], every: 5.5, loot: [['twinshard', 0.45]], shards: 3, deed: 'fbossHell', col: 0xc8e0ff },
  varg: { regen: 263, hp: 15300, dmg: [38, 54], size: 2.6, passive: false, patterns: ['chains', 'sink'], every: 5.5, loot: [['sunkgreaves', 0.25]], shards: 4, deed: 'fbossHell', col: 0x7ad0d0 },
  ornel: { regen: 280, hp: 17000, dmg: [40, 56], size: 1.45, passive: false, patterns: ['gore', 'roots'], every: 5, loot: [['blackantler', 0.45]], shards: 4, deed: 'fbossHell', col: 0x8a6a3a },
  temrok: { regen: 307, hp: 19700, dmg: [42, 58], size: 1.5, passive: false, patterns: ['toll', 'bellslam'], every: 5, loot: [['stilledhand', 0.45]], shards: 4, deed: 'fbossHell', col: 0xf2d27a },
  molden: { regen: 328, hp: 19600, dmg: [44, 60], size: 2.1, passive: false, patterns: ['spores', 'rotwave'], every: 5, loot: [['rotcore', 0.45]], shards: 5, deed: 'fbossHell', col: 0xe0c84a },
  nomel: { regen: 344, hp: 21100, dmg: [46, 62], size: 2.0, passive: false, patterns: ['pages', 'erase'], every: 4.8, loot: [['blankcloak', 0.2]], shards: 5, deed: 'fbossHell', col: 0xf4f0e6 },
  argon: { regen: 376, hp: 23200, dmg: [50, 66], size: 2.2, passive: false, patterns: ['cleave', 'chariot'], every: 4.8, loot: [['crownlessshield', 0.2], ['thronetear', 0.008]], shards: 6, deed: 'fbossHell', col: 0xc8a040 },
  // 147차 14층 검댕등 화덕멧돼지: 콧김이 하얘지면 반죽 수레를 밀어 일직선으로 덮친다(charge — 빈 화덕 틈에 서면 수레가 지나간다) · 콧김(ring)
  bucketcat: { regen: 422, hp: 28600, dmg: [61, 81], size: 1.85, passive: false, patterns: ['sawbucket', 'tankspray', 'mudslide'], every: 4.4, loot: [['dripring', 0.01], ['sawpail', 0.006]], shards: 9, deed: 'fbossHell', col: 0xc8e8f0 }, // 206차 15층 (물통이 터지며 우물 바닥물 수십 개 — 게임 · 서버가 따로 흩는다)
  doorcrab: { regen: 440, hp: 30000, dmg: [64, 85], size: 1.9, passive: false, patterns: ['pincer', 'doorrush', 'doordrop'], every: 4.4, loot: [['plateshield', 0.03], ['rubberglove', 0.02], ['wirelash', 0.008]], shards: 9, deed: 'fbossHell', col: 0xffb03a }, // 331차 16층 (빈집 문을 두드리면 — 하루 한 번)
  ovenboar: { regen: 405, hp: 26800, dmg: [58, 77], size: 1.75, passive: false, patterns: ['charge', 'charge', 'snort'], every: 4.4, loot: [['halfmoonpendant', 0.01], ['twinmoon', 0.006]], shards: 9, deed: 'fbossHell', col: 0xf2ead8 },
  nullmaw: { regen: 394, hp: 25300, dmg: [56, 74], size: 2.3, passive: false, patterns: ['blackhole', 'starfall'], every: 4.5, loot: [['abysscore', 0.45], ['starlessring', 0.006]], shards: 8, deed: 'fbossHell', col: 0x7a4aff },
  manette: { regen: 227, hp: 11900, dmg: [36, 50], size: 2.0, passive: false, patterns: ['threads', 'snare', 'drop'], every: 5.5, loot: [['manettethread', 0.45], ['porcelainmask', 0.3]], shards: 3, deed: 'fbossHell', col: 0xf2eee6 }, // 43차 5층 실의 어미: 실로 끌어당기고 내리찍는다
};

/** 60차 3단계 13층 무형귀가 빌리는 몸들 (144차: world.ts에서 옮김 — 서버도 같은 목록) */
export const FORMLESS_BODIES = ['shadowwolf', 'hornhunter', 'headless', 'chainfiend', 'jailer', 'shardknight', 'mimic', 'maskfiend', 'whisperer', 'loopwraith', 'clockknight', 'blackservant', 'fallenknight', 'paperwraith', 'blankfiend', 'ironmask', 'dominion', 'memcollector'];
