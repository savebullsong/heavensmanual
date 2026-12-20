// 217차: 영격 · 육격 분리 · 몹 방어와 약점 · 총의 빗맞음 · 위조(Forgery) · 환생 돌파와 지옥 정벌 기록 · 쉬어 간 몸 · 주간 층 변이
import type { Lang } from './i18n.ts';
import type { Weak } from './hell.ts';

/** 위조 (Forgery): 영격 5마다 하나 — 세 가지 중 고른다 · 같은 것을 다시 고르면 I → II → III
 *  254차: 영격 100마다 새 줄이 하나씩 열린다 (FORGE_MS — 단계 20 · 갈수록 덜 오른다) · 영격 1000에서 '우주의 쓰레기' · 고르는 칸은 영격 1000(200칸)까지 */
export type ForgeOld = 'thirst' | 'pack' | 'breath' | 'bone' | 'hellborn' | 'clean' | 'wind' | 'weakspot' | 'master' | 'regular' | 'porter' | 'haggle';
export type ForgeMs = 'quick' | 'stamp' | 'stride' | 'folder' | 'proof' | 'seal' | 'mend' | 'blot' | 'spine' | 'junk';
export type ForgeKey = ForgeOld | ForgeMs;
export const FORGE_KEYS: ForgeOld[] = ['thirst', 'pack', 'breath', 'bone', 'hellborn', 'clean', 'wind', 'weakspot', 'master', 'regular', 'porter', 'haggle'];
export const FORGE_MAX = 3;
export const FORGE_EVERY = 5;
/** 254차: 고르는 칸은 영격 1000까지 (200칸) — 줄은 모두 합쳐 217단계라 다 채울 수는 없다 (고르는 것이 늘 뜻을 갖게) */
export const FORGE_TOP = 1000;
/** 254차 영격 100마다 열리는 줄 — at 열리는 영격 · max 끝 단계 · cap 한도.
 *  단계 n의 효과 = 한도 × (1 − 0.9ⁿ): 첫 단계가 한도의 10%(공격 속도면 1%), 단계마다 조금씩 덜 오르고 한도에 닿지 않는다 (20단계 = 한도의 88%) */
export const FORGE_MS: Record<ForgeMs, { at: number; max: number; cap: number }> = {
  quick: { at: 100, max: 20, cap: 0.1 }, // 공격 속도 + (휘두르는 간격 ÷ (1 + v))
  stamp: { at: 200, max: 20, cap: 5 }, // 치명타 확률 +%p
  stride: { at: 300, max: 20, cap: 0.06 }, // 이동 속도 +
  folder: { at: 400, max: 20, cap: 0.06 }, // 물리 피해 −
  proof: { at: 500, max: 20, cap: 0.3 }, // 총 · 폭발 피해 −
  seal: { at: 600, max: 20, cap: 0.15 }, // 권속의 피해 +
  mend: { at: 700, max: 20, cap: 0.2 }, // 받는 회복 +
  blot: { at: 800, max: 20, cap: 0.3 }, // 상태 이상(둔화 · 불붙음)의 시간 −
  spine: { at: 900, max: 20, cap: 0.08 }, // 최대 체력 +
  junk: { at: 1000, max: 1, cap: 1 }, // 우주의 쓰레기 (JUNK)
};
export const FORGE_MS_KEYS = Object.keys(FORGE_MS) as ForgeMs[];
export const FORGE_Q = 0.9;
/** 254차 우주의 쓰레기: 불 · 빛 피해 −90% (불길 · 용암 · 뜨거운 물가도 −90% — 255차: 안 타는 것이 아니라 덜 탄다) · 상태 이상이 열에 여섯은 붙지 않는다 */
export const JUNK = { elem: 0.9, shrug: 0.6 } as const;
export const isMs = (k: ForgeKey): k is ForgeMs => k in FORGE_MS;
export const forgeMaxOf = (k: ForgeKey) => (isMs(k) ? FORGE_MS[k].max : FORGE_MAX);
/** 그 줄이 이 영격에 열렸나 (예전 12줄은 처음부터) */
export const forgeOpen = (k: ForgeKey, rank: number) => !isMs(k) || rank >= FORGE_MS[k].at;
/** 영격 100마다 열리는 줄의 효과 (단계 n) */
export function forgeMsV(k: ForgeMs, n: number): number {
  const d = FORGE_MS[k], t = Math.max(0, Math.min(d.max, Math.floor(n || 0)));
  return k === 'junk' ? (t > 0 ? 1 : 0) : d.cap * (1 - Math.pow(FORGE_Q, t));
}
/** 단계 이름 (I … XX) */
export function forgeTier(n: number): string {
  const R: [number, string][] = [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
  let s = '', v = Math.max(0, Math.floor(n));
  for (const [a, r] of R) while (v >= a) { s += r; v -= a; }
  return s;
}
/** 지금 영격으로 고를 수 있는 위조의 수 (5 · 10 · 15 … 1000) */
export const forgeSlots = (rank: number) => Math.floor(Math.min(FORGE_TOP, Math.max(0, rank)) / FORGE_EVERY);
/** 다음 줄이 열리는 영격 (없으면 0) */
export const forgeNextOpen = (rank: number): ForgeMs | null => FORGE_MS_KEYS.find((k) => FORGE_MS[k].at > rank) ?? null;
/** 세 후보 — 영격의 차례(몇 번째 고르기)와 영혼마다의 씨앗으로 늘 같은 셋 (창을 닫았다 열어도 바뀌지 않는다) · 끝 단계에 닿은 것 · 아직 열리지 않은 것은 빠진다
 *  254차: 새로 열린 줄(한 번도 고르지 않은 것)은 맨 앞에 — 가장 늦게 열린 것 하나 */
export function forgeOffer(turn: number, seed: number, has: Partial<Record<ForgeKey, number>>, rank = 0): ForgeKey[] {
  const pool: ForgeKey[] = [...FORGE_KEYS, ...FORGE_MS_KEYS].filter((k) => forgeOpen(k, rank) && (has[k] ?? 0) < forgeMaxOf(k));
  let s = (seed ^ (turn * 2654435761)) >>> 0;
  const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  const out: ForgeKey[] = [];
  const fresh = [...FORGE_MS_KEYS].reverse().find((k) => pool.includes(k) && !(has[k] ?? 0));
  if (fresh) { out.push(fresh); pool.splice(pool.indexOf(fresh), 1); }
  while (out.length < 3 && pool.length) out.push(pool.splice(Math.floor(rnd() * pool.length), 1)[0]);
  return out;
}
/** 위조의 효과 (단계마다) */
export const FORGE_FX = {
  thirst: 0.03, // 치명타가 들어가면 최대 체력의 3%를 되찾는다
  pack: 0.03, // 곁의 결속원 한 명마다 피해 +3%
  bone: [0, 0.25, 0.45, 0.6], // 부상이 덜 깊다
  hellborn: 0.2, // 지옥의 더위 · 추위를 덜 탄다
  clean: 0.25, // 병 · 중독에 걸릴 확률이 준다
  wind: 0.25, // 달릴 때 피로가 덜 쌓인다
  weakspot: 0.1, // 약점을 치면 방어가 더 깎인다 (절반 → 40% → 30% → 20%)
  master: 0.2, // 권속의 체력 +20%
  regular: 0.08, // 밀수꾼의 총 · 탄 값 −8%
  porter: 10, // 짐 +10kg
  haggle: 0.06, // 지옥 상인에게 팔 때 +6%
} as const;

/** 주간 층 변이: 매주 세 층 — 이번 주 그 층의 악마는 가죽이 얇다 (방어 −30%) · 주는 월요일 0시(UTC)부터 */
export const WEEK_MS = 7 * 86400e3;
export function weekNo(now = Date.now()) { return Math.floor((now - 4 * 86400e3) / WEEK_MS); } // 1970-01-05가 월요일
export function weekFloors(cap: number, now = Date.now()): number[] {
  const w = weekNo(now), out: number[] = [], n = Math.max(1, cap);
  let s = (w * 2246822519) >>> 0;
  while (out.length < Math.min(3, n)) { s = (s * 1664525 + 1013904223) >>> 0; const f = 1 + (s % n); if (!out.includes(f)) out.push(f); }
  return out.sort((a, b) => a - b);
}
export const WEEK_ARMOR = 0.7;

/** 쉬어 간 몸: 접속하지 않은 게임 한 시간(현실 5분)마다 지금 영격에 필요한 경험치의 1.5% · 최대 한 영격 반 — 쌓인 만큼은 사냥 경험치가 두 배 */
export const REST_PER_GH = 0.015, REST_CAP = 1.5, GAME_HOUR_MS = 5 * 60e3;

/** 도감: 같은 괴물을 이만큼 쓰러뜨리면 약점이 보인다 */
export const DEX_REVEAL = 30;

/** 육격 경험치의 갈래 — 하루(현실 날)에 갈래마다 상한 */
export type BodySrc = 'fight' | 'labor' | 'gym' | 'give' | 'home' | 'run';
export const BODY_DAY_CAP: Record<BodySrc, number> = { fight: 900, labor: 600, gym: 540, give: 200, home: 99999, run: 150 };
/** 운동 1분 · 일 1초 · 달리기 1초의 육격 경험치 · 집 한 채 (현실 한 시간 내내 하면 운동 180 · 일 150 · 달리기 360 — 날마다 갈래별 상한) */
export const BODY_GYM_MIN = 3, BODY_LABOR_SEC = 1 / 24, BODY_RUN_SEC = 0.1, BODY_HOME = 2000;

export interface T217 {
  weakHit: string;
  /** 222차: 약점을 맞힐 때 작은 글씨로 '무슨 약점' ({w} = weakName) — 대상 창의 약점 표도 같은 말 */
  weakTag: string;
  gunMoveMiss: string;
  weakName: Record<Weak, string>;
  /** 도감 — 쓰러뜨린 수 · 약점 (30마리부터) */
  dexLine: string; dexWeak: string; dexLearn: string;
  /** 육격 */
  bodyRow: string; bodyShort: string; bodyTip: string; bodyUp: string[]; bodyExp: string; bodyCapped: string; bodyHome: string;
  /** 영혼 창: 현실에서는 영혼의 힘이 잠든다 */
  soulAsleep: string;
  /** 위조 (Forgery) */
  forgeBtn: string; forgeTitle: string; forgeIntro: string; forgeHint: string; forgeNone: string; forgeNext: string; forgePick: string; forgeDone: string[]; forgeReady: string; forgeHave: string;
  forge: Record<ForgeOld, { name: string; desc: (tier: number) => string }>;
  tier: string[];
  breathSave: string[];
  /** 기록 */
  recClimb: string; recClimbVal: string; recClimbNone: string; recCrusade: string; recCrusadeVal: string; recCrusadeNone: string; recTip: string;
  recClimbNew: string; recCrusadeNew: string; recLiftOff: string;
  /** 권속 */
  famDownWait: string; famWaitLeft: string;
  /** 쉬어 간 몸 */
  restRow: string; restBack: string; restUsed: string;
  /** 주간 층 변이 */
  weekRow: string; weekVal: string; weekHere: string[];
  /** 바뀐 것을 처음 한 번 알린다 */
  welcome217: string[];
}

export const X217: Record<Lang, T217> = {
  ko: {
    weakHit: '약점!',
    weakTag: '{w} 약점',
    gunMoveMiss: '흔들려서 빗나갔다',
    weakName: { arrow: '화살', blade: '날붙이', blunt: '둔기', fist: '맨주먹' },
    dexLine: '쓰러뜨린 수 {n}', dexWeak: '약점: {w}', dexLearn: '{name}의 약점을 알아냈다 — {w}에 무너진다.',
    bodyRow: '육격', bodyShort: '육격', bodyTip: '이 몸의 격. 현실에서는 영격이 아니라 육격으로 싸운다. 운동 · 일 · 싸움 · 기부로 오르고, 새 몸으로 태어나면 1로 돌아간다.',
    bodyUp: ['몸이 한 마디 단단해졌다 — 육격 {n}.', '거울 속 어깨가 달라 보인다. 육격 {n}.', '숨이 덜 찬다. 계단이 짧아졌다. 육격 {n}.', '손바닥 굳은살이 한 겹 더. 육격 {n}.'],
    bodyExp: '육격 경험치 +{n}',
    bodyCapped: '오늘은 이 일로 몸이 더 늘지 않는다.',
    bodyHome: '내 집 열쇠가 주머니에서 무겁다. 잘 자는 몸은 잘 자란다 — 육격 경험치 +{n}',
    soulAsleep: '영혼의 힘은 살아 있는 몸 안에서 잠든다. 현실에서는 육격으로 싸운다.',
    forgeBtn: '위조',
    forgeTitle: '위조',
    forgeIntro: '지옥의 서류는 다 위조다. 영혼의 이력서 한 줄쯤 고쳐 써도 아무도 모른다 — 영격 5마다 한 줄.',
    forgeHint: '같은 줄을 다시 고르면 더 깊게 고친다 — 처음 열두 줄은 III까지, 영격 100마다 열린 줄은 XX까지 (깊을수록 조금씩 덜 오른다).',
    forgeNone: '아직 고쳐 쓴 줄이 없다.',
    forgeNext: '다음 한 줄: 영격 {n}',
    forgePick: '어느 줄을 고쳐 쓸까 (남은 {n}줄)',
    forgeDone: ['잉크가 마르기 전에 서류를 덮었다.', '도장은 진짜보다 진짜 같다.', '이력서의 한 줄이 바뀌었다. 영혼은 그 줄을 믿기 시작한다.'],
    forgeReady: '영혼의 이력서에 고쳐 쓸 줄이 생겼다 — 영혼 창의 위조.',
    forgeHave: '고쳐 쓴 줄',
    forge: {
      thirst: { name: '피의 갈증', desc: (n) => `치명타가 들어가면 최대 체력의 ${n * 3}%를 되찾는다` },
      pack: { name: '무리 사냥', desc: (n) => `곁의 결속원 한 명마다 피해 +${n * 3}%` },
      breath: { name: '마지막 숨', desc: (n) => `쓰러질 한 대를 체력 1로 버틴다 — 윤회력 하루에 ${n}번` },
      bone: { name: '질긴 뼈', desc: (n) => `부상이 ${[0, 25, 45, 60][n]}% 덜 깊다` },
      hellborn: { name: '지옥 체질', desc: (n) => `지옥의 더위 · 추위를 ${n * 20}% 덜 탄다` },
      clean: { name: '정화된 피', desc: (n) => `병 · 중독에 걸릴 확률 −${n * 25}%` },
      wind: { name: '바람발', desc: (n) => `달릴 때 쌓이는 피로 −${Math.round((1 - 1 / (1 + n * 0.25)) * 100)}%` },
      weakspot: { name: '급소 사냥꾼', desc: (n) => `약점을 치면 악마의 방어가 ${50 - n * 10}%만 남는다` },
      master: { name: '권속의 주인', desc: (n) => `권속의 체력 +${n * 20}%` },
      regular: { name: '밀수꾼의 단골', desc: (n) => `밀수꾼의 총 · 탄 값 −${n * 8}%` },
      porter: { name: '짐꾼', desc: (n) => `들 수 있는 짐 +${n * 10}kg` },
      haggle: { name: '흥정꾼', desc: (n) => `지옥 상인에게 팔 때 +${n * 6}%` },
    },
    tier: ['', 'I', 'II', 'III'],
    breathSave: ['아직이다. 숨 한 줄기가 남았다.', '무릎이 꺾였다가 다시 선다. 서류상으로는 아직 살아 있다.', '마지막 숨이 버텨 준다 — 오늘은 여기까지.'],
    recClimb: '환생 돌파', recClimbVal: '{a}층 → {b}층 ({n}개 층)', recClimbNone: '아직 걸어 올라온 길이 없다',
    recCrusade: '지옥 정벌', recCrusadeVal: '가장 깊이 {n}층', recCrusadeNone: '아직 정벌에 나서지 않았다',
    recTip: '환생 돌파: 엘리베이터 표 없이 계단과 층주의 문만으로 걸어 올라온 가장 긴 길. 지옥 정벌: 천국에서 내려가 닿은 가장 깊은 층.',
    recClimbNew: '환생 돌파 기록 — {a}층에서 {b}층까지 걸어 올라왔다 ({n}개 층).',
    recCrusadeNew: '지옥 정벌 기록 — {n}층까지 내려갔다.',
    recLiftOff: '엘리베이터를 탔다. 걸어 오른 길은 여기서 끊기고, 여기서부터 다시 센다.',
    famDownWait: '{name}이(가) 쓰러졌다. 윤회력으로 여섯 시간은 다시 부를 수 없다.',
    famWaitLeft: '아직 일어서지 못한다 — 현실 시간으로 약 {m}분 뒤',
    restRow: '쉬어 간 몸', restBack: '쉬어 간 몸 — 다음 사냥 경험치 {n}만큼은 두 배로 들어온다.', restUsed: '쉬어 간 몸의 덤을 다 썼다.',
    weekRow: '이번 주 얇은 가죽', weekVal: '{list}층', weekHere: ['이번 주 이 층 악마들은 가죽이 얇다. 방어가 3할 빠진다.', '바닥이 미지근하다. 이번 주 이 층은 악마도 무르다 — 방어 −30%.'],
    welcome217: [
      '살아 있는 몸은 이제 육격으로 싸운다. 영혼의 힘은 지옥과 천국에서 깨어난다.',
      '지옥의 악마에게 가죽이 생겼다. 약점을 찾아 치면 가죽이 반으로 줄고, 총알은 가죽을 무시한다 — 대신 멈춰서 쏴야 맞는다.',
      '영격 5마다 영혼의 이력서 한 줄을 고쳐 쓸 수 있다 — 영혼 창의 위조.',
    ],
  },
  th: {
    weakHit: 'จุดอ่อน!',
    weakTag: 'แพ้{w}',
    gunMoveMiss: 'มือสั่น กระสุนพลาด',
    weakName: { arrow: 'ธนู', blade: 'ของมีคม', blunt: 'ของทื่อ', fist: 'มือเปล่า' },
    dexLine: 'ล้มไปแล้ว {n} ตัว', dexWeak: 'จุดอ่อน: {w}', dexLearn: 'รู้จุดอ่อนของ {name} แล้ว — แพ้{w}',
    bodyRow: 'ระดับร่างกาย', bodyShort: 'ร่าง', bodyTip: 'ระดับของร่างนี้ ในโลกจริงสู้ด้วยระดับร่างกาย ไม่ใช่ระดับวิญญาณ ขึ้นได้จากออกกำลัง ทำงาน ต่อสู้ และบริจาค เกิดใหม่ในร่างใหม่จะกลับเป็น 1',
    bodyUp: ['ร่างกายแข็งขึ้นอีกขั้น — ระดับร่างกาย {n}', 'ไหล่ในกระจกดูต่างไป ระดับร่างกาย {n}', 'หายใจไม่หอบแล้ว บันไดดูสั้นลง ระดับร่างกาย {n}', 'หนังด้านที่ฝ่ามือหนาขึ้นอีกชั้น ระดับร่างกาย {n}'],
    bodyExp: 'ค่าประสบการณ์ร่างกาย +{n}',
    bodyCapped: 'วันนี้งานนี้ไม่ทำให้ร่างกายโตขึ้นอีกแล้ว',
    bodyHome: 'กุญแจบ้านตัวเองหนักในกระเป๋า ร่างที่นอนหลับดีก็โตดี — ค่าประสบการณ์ร่างกาย +{n}',
    soulAsleep: 'พลังวิญญาณหลับอยู่ในร่างที่ยังมีชีวิต ในโลกจริงสู้ด้วยระดับร่างกาย',
    forgeBtn: 'ปลอมแปลง',
    forgeTitle: 'ปลอมแปลง',
    forgeIntro: 'เอกสารในนรกปลอมทั้งนั้น แก้ประวัติวิญญาณสักบรรทัดก็ไม่มีใครรู้ — ทุกระดับวิญญาณ 5 ได้หนึ่งบรรทัด',
    forgeHint: 'เลือกบรรทัดเดิมซ้ำจะแก้ลึกขึ้น — สิบสองบรรทัดแรกถึงขั้น III บรรทัดที่เปิดทุก 100 ระดับวิญญาณถึงขั้น XX (ยิ่งลึกยิ่งเพิ่มน้อยลง)',
    forgeNone: 'ยังไม่ได้แก้สักบรรทัด',
    forgeNext: 'บรรทัดถัดไป: ระดับวิญญาณ {n}',
    forgePick: 'จะแก้บรรทัดไหน (เหลือ {n} บรรทัด)',
    forgeDone: ['ปิดแฟ้มก่อนหมึกจะแห้ง', 'ตราประทับนี้จริงยิ่งกว่าของจริง', 'ประวัติเปลี่ยนไปหนึ่งบรรทัด แล้ววิญญาณก็เริ่มเชื่อบรรทัดนั้น'],
    forgeReady: 'มีบรรทัดให้แก้ในประวัติวิญญาณแล้ว — ปลอมแปลงในหน้าต่างวิญญาณ',
    forgeHave: 'บรรทัดที่แก้แล้ว',
    forge: {
      thirst: { name: 'กระหายเลือด', desc: (n) => `ตีคริติคอลแล้วได้พลังชีวิตคืน ${n * 3}% ของสูงสุด` },
      pack: { name: 'ล่าเป็นฝูง', desc: (n) => `ความเสียหาย +${n * 3}% ต่อเพื่อนร่วมพันธะที่อยู่ใกล้หนึ่งคน` },
      breath: { name: 'ลมหายใจสุดท้าย', desc: (n) => `รอดจากหมัดที่จะทำให้ล้มด้วยพลังชีวิต 1 — วันละ ${n} ครั้ง (เวลาในเกม)` },
      bone: { name: 'กระดูกเหนียว', desc: (n) => `บาดเจ็บตื้นลง ${[0, 25, 45, 60][n]}%` },
      hellborn: { name: 'ร่างนรก', desc: (n) => `ทนร้อนหนาวในนรกได้ดีขึ้น ${n * 20}%` },
      clean: { name: 'เลือดบริสุทธิ์', desc: (n) => `โอกาสป่วย · ติดพิษ −${n * 25}%` },
      wind: { name: 'เท้าลม', desc: (n) => `วิ่งแล้วเหนื่อยน้อยลง ${Math.round((1 - 1 / (1 + n * 0.25)) * 100)}%` },
      weakspot: { name: 'นักล่าจุดตาย', desc: (n) => `ตีจุดอ่อนแล้วเกราะปีศาจเหลือแค่ ${50 - n * 10}%` },
      master: { name: 'นายของบริวาร', desc: (n) => `พลังชีวิตบริวาร +${n * 20}%` },
      regular: { name: 'ขาประจำคนลักลอบ', desc: (n) => `ปืน · กระสุนของคนลักลอบถูกลง ${n * 8}%` },
      porter: { name: 'คนแบกของ', desc: (n) => `แบกของได้ +${n * 10} กก.` },
      haggle: { name: 'นักต่อรอง', desc: (n) => `ขายให้พ่อค้านรกได้ +${n * 6}%` },
    },
    tier: ['', 'I', 'II', 'III'],
    breathSave: ['ยัง ยังเหลือลมหายใจอีกเส้น', 'เข่าทรุดแล้วลุกขึ้นใหม่ ในเอกสารยังมีชีวิตอยู่', 'ลมหายใจสุดท้ายรับไว้ให้ — วันนี้พอแค่นี้'],
    recClimb: 'ฝ่าขึ้นสู่การเกิดใหม่', recClimbVal: 'ชั้น {a} → ชั้น {b} ({n} ชั้น)', recClimbNone: 'ยังไม่เคยเดินขึ้นมา',
    recCrusade: 'บุกนรก', recCrusadeVal: 'ลึกสุดชั้น {n}', recCrusadeNone: 'ยังไม่เคยออกบุก',
    recTip: 'ฝ่าขึ้นสู่การเกิดใหม่: ทางที่เดินขึ้นมายาวที่สุดด้วยบันไดและประตูเจ้าชั้นเท่านั้น ไม่ใช้ตั๋วลิฟต์ บุกนรก: ชั้นลึกที่สุดที่ลงไปจากสวรรค์',
    recClimbNew: 'สถิติฝ่าขึ้น — เดินจากชั้น {a} ขึ้นมาถึงชั้น {b} ({n} ชั้น)',
    recCrusadeNew: 'สถิติบุกนรก — ลงไปถึงชั้น {n}',
    recLiftOff: 'ขึ้นลิฟต์แล้ว ทางที่เดินขึ้นมาขาดตรงนี้ เริ่มนับใหม่จากที่นี่',
    famDownWait: '{name} ล้มลงแล้ว เรียกอีกไม่ได้หกชั่วโมง (เวลาในเกม)',
    famWaitLeft: 'ยังลุกไม่ไหว — อีกราว {m} นาที (เวลาจริง)',
    restRow: 'ร่างที่ได้พัก', restBack: 'ร่างที่ได้พัก — ค่าประสบการณ์ล่าอีก {n} จะได้สองเท่า', restUsed: 'ใช้โบนัสร่างที่ได้พักหมดแล้ว',
    weekRow: 'หนังบางสัปดาห์นี้', weekVal: 'ชั้น {list}', weekHere: ['สัปดาห์นี้ปีศาจชั้นนี้หนังบาง เกราะหายไปสามส่วน', 'พื้นอุ่นๆ สัปดาห์นี้ปีศาจชั้นนี้ก็นิ่ม — เกราะ −30%'],
    welcome217: [
      'ร่างที่ยังมีชีวิตตอนนี้สู้ด้วยระดับร่างกาย พลังวิญญาณตื่นในนรกและสวรรค์',
      'ปีศาจในนรกมีเกราะหนังแล้ว ตีจุดอ่อนเกราะเหลือครึ่ง กระสุนไม่สนเกราะ — แต่ต้องหยุดยิงถึงจะโดน',
      'ทุกระดับวิญญาณ 5 แก้ประวัติวิญญาณได้หนึ่งบรรทัด — ปลอมแปลง ในหน้าต่างวิญญาณ',
    ],
  },
  en: {
    weakHit: 'Weak spot!',
    weakTag: 'weak to {w}',
    gunMoveMiss: 'Shaky hands — missed',
    weakName: { arrow: 'arrows', blade: 'blades', blunt: 'blunt weapons', fist: 'bare fists' },
    dexLine: 'Felled {n}', dexWeak: 'Weakness: {w}', dexLearn: 'You have learned the weakness of {name} — it breaks to {w}.',
    bodyRow: 'Body level', bodyShort: 'Body', bodyTip: 'The level of this body. In the living world you fight with your body level, not your soul rank. Rises with exercise, work, fights and giving. A new body starts again at 1.',
    bodyUp: ['The body hardens a notch — body level {n}.', 'Your shoulders look different in the mirror. Body level {n}.', 'Less out of breath. The stairs got shorter. Body level {n}.', 'One more layer of callus on the palms. Body level {n}.'],
    bodyExp: 'Body EXP +{n}',
    bodyCapped: 'That work won\'t build the body any more today.',
    bodyHome: 'Your own house key sits heavy in the pocket. A body that sleeps well grows well — Body EXP +{n}',
    soulAsleep: 'The soul\'s strength sleeps inside a living body. In the living world you fight with your body level.',
    forgeBtn: 'Forgery',
    forgeTitle: 'Forgery',
    forgeIntro: 'Every paper in hell is forged. Rewrite one line of your soul\'s record and nobody will notice — one line every 5 soul ranks.',
    forgeHint: 'Pick the same line again to forge it deeper — the first twelve lines go to III, the lines that open every 100 soul ranks go to XX (each tier adds a little less).',
    forgeNone: 'No lines forged yet.',
    forgeNext: 'Next line: soul rank {n}',
    forgePick: 'Which line to rewrite ({n} left)',
    forgeDone: ['You shut the file before the ink dried.', 'The stamp looks more real than the real one.', 'One line of the record changed. The soul begins to believe it.'],
    forgeReady: 'A line of your soul\'s record is ready to be rewritten — Forgery in the soul window.',
    forgeHave: 'Forged lines',
    forge: {
      thirst: { name: 'Bloodthirst', desc: (n) => `Critical hits restore ${n * 3}% of max HP` },
      pack: { name: 'Pack Hunter', desc: (n) => `+${n * 3}% damage for each bond mate nearby` },
      breath: { name: 'Last Breath', desc: (n) => `Survive a killing blow at 1 HP — ${n}× per game day` },
      bone: { name: 'Tough Bones', desc: (n) => `Injuries ${[0, 25, 45, 60][n]}% shallower` },
      hellborn: { name: 'Hellborn', desc: (n) => `Feel hell's heat and cold ${n * 20}% less` },
      clean: { name: 'Clean Blood', desc: (n) => `−${n * 25}% chance of illness and poison` },
      wind: { name: 'Windfoot', desc: (n) => `−${Math.round((1 - 1 / (1 + n * 0.25)) * 100)}% fatigue while running` },
      weakspot: { name: 'Weak-Spot Hunter', desc: (n) => `Hitting a weakness leaves only ${50 - n * 10}% of a demon's armor` },
      master: { name: 'Master of Familiars', desc: (n) => `Familiar HP +${n * 20}%` },
      regular: { name: 'Smuggler\'s Regular', desc: (n) => `Smugglers' guns and ammo −${n * 8}%` },
      porter: { name: 'Porter', desc: (n) => `Carry +${n * 10} kg` },
      haggle: { name: 'Haggler', desc: (n) => `+${n * 6}% when selling to hell merchants` },
    },
    tier: ['', 'I', 'II', 'III'],
    breathSave: ['Not yet. One breath is left.', 'Your knees buckle, then hold. On paper you\'re still alive.', 'Last Breath holds — that\'s it for today.'],
    recClimb: 'Rebirth climb', recClimbVal: 'Floor {a} → {b} ({n} floors)', recClimbNone: 'No climb on foot yet',
    recCrusade: 'March on hell', recCrusadeVal: 'Deepest: floor {n}', recCrusadeNone: 'No march yet',
    recTip: 'Rebirth climb: the longest way you walked up by stairs and floor-lord doors alone, without elevator tickets. March on hell: the deepest floor reached going down from heaven.',
    recClimbNew: 'Rebirth climb record — walked up from floor {a} to floor {b} ({n} floors).',
    recCrusadeNew: 'March record — down to floor {n}.',
    recLiftOff: 'You took the elevator. The climb on foot breaks here — counting starts again from this floor.',
    famDownWait: '{name} has fallen. They can\'t be called again for six game hours.',
    famWaitLeft: 'Not up yet — about {m} real minutes',
    restRow: 'Rested body', restBack: 'Rested body — the next {n} hunting EXP comes in double.', restUsed: 'The rested bonus is used up.',
    weekRow: 'Thin hides this week', weekVal: 'Floors {list}', weekHere: ['This week the demons on this floor have thin hides. Armor −30%.', 'The ground is lukewarm. This week even the demons here are soft — armor −30%.'],
    welcome217: [
      'A living body now fights with its body level. The soul\'s strength wakes in hell and heaven.',
      'Hell\'s demons now have hides. Hit their weakness and the hide halves; bullets ignore it — but you must stand still to aim.',
      'Every 5 soul ranks you may rewrite one line of your soul\'s record — Forgery in the soul window.',
    ],
  },
};
