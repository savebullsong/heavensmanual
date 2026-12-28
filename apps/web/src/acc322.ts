/**
 * 322차 장신구 — 방어력은 없다. 둘 중 하나다.
 *   장식용: 금붙이 · 보석 · 별 장식. 싸움에 아무 보탬이 없고 강화도 되지 않는다.
 *   기능: 물건마다 하는 일이 하나 (이슬 반지만 둘). 같은 일을 하는 물건이 여럿이면 수치가 다르고, 겹쳐 끼면 더한다 (저마다 한계까지).
 * 강화하면 한 단계마다 처음 값의 10%씩 자란다 (+8이면 1.8배) · 손목의 공격속도만 25%씩.
 */
import type { ItemDef } from './items.ts';
import type { Lang } from './i18n.ts';

/** last 마지막 숨 · exec 숨통 · spread 늦게 오는 아픔 · quiet 발소리 · pierce 껍질 뚫기 · crit 치명타 · critdmg 치명타 피해 · bossdr 큰 것 앞에서 ·
 *  twin 쌍둥이 · bond 결속 · repair 수리비 · thirst 갈증 · heal 회복품 · haste 공격속도 · steal 훔치기 · sick 열병 · 중독 */
export type AccFx = 'last' | 'exec' | 'spread' | 'quiet' | 'pierce' | 'crit' | 'critdmg' | 'bossdr' | 'twin' | 'bond' | 'repair' | 'thirst' | 'heal' | 'haste' | 'steal' | 'sick';
export const ACC: Record<string, [AccFx, number][]> = {
  // ── 지옥 1 ~ 5층
  ashstud: [['exec', 0.03]], bogspoon: [['heal', 0.03]], pawnring: [['repair', 0.05]], slagstud: [['spread', 0.05]], whisperstud: [['quiet', 0.07]],
  // ── 6 ~ 15층
  twinring: [['twin', 20]], drownlocket: [['last', 180]], jailbangle: [['bossdr', 0.03]], fenrzafang: [['exec', 0.06]], stoppedwatch: [['spread', 0.1]], h9watch: [['haste', 0.02]],
  moldring: [['bond', 0.03]], erasedtag: [['quiet', 0.12]], nationseal: [['repair', 0.1]], fallenstar: [['pierce', 0.05]], halfmoonpendant: [['crit', 1]],
  dripring: [['thirst', 0.15], ['heal', 0.05]], thronetear: [['bossdr', 0.05]], starlessring: [['critdmg', 0.1]],
  // ── 현실
  signetring: [['steal', 0.01]], amulet: [['sick', 0.15]], prajioud: [['haste', 0.04]],
};
/** 겹쳐 끼었을 때의 한계 */
export const ACC_CAP: Partial<Record<AccFx, number>> = { exec: 0.15, spread: 0.3, quiet: 0.5, pierce: 0.15, crit: 5, critdmg: 0.3, bossdr: 0.15, bond: 0.1, repair: 0.3, thirst: 0.8, heal: 0.2, haste: 0.3, steal: 0.1, sick: 0.8 };
/** 익사자의 로켓: 체력이 이 아래로 떨어지면 · 이만큼(초) · 받는 피해의 이 몫만 · 숨통: 상대 체력이 이 아래 · 늦게 오는 아픔: 이만큼에 걸쳐 */
export const LAST_AT = 0.25, LAST_SEC = 2, LAST_MUL = 0.5, EXEC_AT = 0.3, SPREAD_SEC = 5;

export const accKey = (it: { key: string; base?: string }): string => (it.base ?? it.key).replace(/^(?:hv:|sm:)+/, '');
/** 장신구인가: 반지 · 목걸이 · 귀걸이 · 손목 */
export const isAcc = (it?: { wear?: string } | null): boolean => !!it && (it.wear === 'ring' || it.wear === 'neck' || it.wear === 'ear' || it.wear === 'wrist');
/** 장식용: 하는 일이 없는 장신구 — 강화되지 않는다 */
export const isDeco = (it?: { key: string; base?: string; wear?: string } | null): boolean => !!it && isAcc(it) && !ACC[accKey(it)];
/** 강화 n단계의 값 (twin · last 는 다시 쓰기까지의 초라 줄어든다: 20 → 11초 · 180 → 100초) */
export function accGrow(k: AccFx, v: number, n: number): number {
  if (k === 'steal' || n <= 0) return v;
  if (k === 'haste') return v * (1 + 0.25 * n);
  return k === 'twin' || k === 'last' ? v / (1 + 0.1 * n) : v * (1 + 0.1 * n);
}
/** 이 물건이 하는 일 (강화까지 · sleep = 지옥 밖이라 더스팅이 잠들었다) */
export function accFx(it: ItemDef, sleep = false): [AccFx, number][] { return (isAcc(it) ? ACC[accKey(it)] ?? [] : []).map(([k, v]) => [k, accGrow(k, v, sleep ? 0 : it.enh ?? 0)]); }
export type AccSum = Partial<Record<AccFx, number>>;
/** 끼고 있는 것 모두: 같은 물건을 둘 끼면 센 쪽 하나만 · 쌍둥이 거울 반지는 둘을 다 껴야 눈을 뜬다 (둘 가운데 느린 쪽) */
export function accSum(worn: (ItemDef | null | undefined)[], sleep = false): AccSum {
  const best = new Map<string, [AccFx, number][]>(); const twins: number[] = [];
  for (const it of worn) {
    if (!it) continue;
    const k = accKey(it), fx = accFx(it, sleep);
    if (!fx.length) continue;
    if (fx[0][0] === 'twin') { twins.push(fx[0][1]); continue; }
    const o = best.get(k); if (!o || better(fx, o)) best.set(k, fx);
  }
  const out: AccSum = {};
  for (const fx of best.values()) for (const [k, v] of fx) out[k] = k === 'last' ? Math.min(out.last ?? Infinity, v) : Math.min(ACC_CAP[k] ?? Infinity, (out[k] ?? 0) + v);
  if (twins.length >= 2) out.twin = Math.max(...twins);
  return out;
}
const better = (a: [AccFx, number][], b: [AccFx, number][]) => (a[0][0] === 'last' ? a[0][1] < b[0][1] : a[0][1] > b[0][1]);

// ───────────────────────── 글 ─────────────────────────
const num = (v: number) => String(Math.round(v * 10) / 10);
const LINE: Record<AccFx, Record<Lang, string>> = {
  last: { ko: '위태로울 때 2초 동안 피해 절반 ({n}초마다)', th: 'ยามคับขัน รับความเสียหายครึ่งเดียว 2 วินาที (ทุก {n} วินาที)', en: 'Near death: half damage for 2 s (every {n} s)' },
  exec: { ko: '다 죽어 가는 적에게 피해 +{n}%', th: 'ความเสียหายต่อศัตรูที่ใกล้ตาย +{n}%', en: '+{n}% damage to enemies near death' },
  spread: { ko: '받은 피해의 {n}%가 5초에 걸쳐 온다', th: 'ความเสียหาย {n}% ทยอยมาใน 5 วินาที', en: '{n}% of damage taken arrives over 5 s' },
  quiet: { ko: '악마가 {n}% 늦게 알아챈다', th: 'ปีศาจรู้ตัวช้าลง {n}%', en: 'Demons notice you {n}% later' },
  pierce: { ko: '악마의 방어 {n}% 무시', th: 'เจาะเกราะปีศาจ {n}%', en: 'Ignores {n}% of demon armour' },
  crit: { ko: '치명타 +{n}%', th: 'คริติคอล +{n}%', en: 'Critical +{n}%' },
  critdmg: { ko: '치명타 피해 +{n}%', th: 'ความเสียหายคริติคอล +{n}%', en: 'Critical damage +{n}%' },
  bossdr: { ko: '층주 · 기사 악마에게 받는 피해 −{n}%', th: 'ความเสียหายจากเจ้าชั้น · อัศวินปีศาจ −{n}%', en: 'Damage from floor lords · demon knights −{n}%' },
  twin: { ko: '둘을 함께 끼면 {n}초마다 치명타', th: 'สวมครบคู่ คริติคอลทุก {n} วินาที', en: 'Wear both: a sure critical every {n} s' },
  bond: { ko: '결속한 이가 곁에 있으면 받는 피해 −{n}%', th: 'มีผู้ร่วมพันธะอยู่ใกล้ ความเสียหาย −{n}%', en: 'Damage taken −{n}% beside a bonded soul' },
  repair: { ko: '지옥 수리비 −{n}%', th: 'ค่าซ่อมในนรก −{n}%', en: 'Hell repair cost −{n}%' },
  thirst: { ko: '15층 갈증이 {n}% 더디게 번진다', th: 'ความกระหายชั้น 15 ลามช้าลง {n}%', en: 'Floor 15 thirst spreads {n}% slower' },
  heal: { ko: '회복품 효과 +{n}%', th: 'ผลของยาฟื้นพลัง +{n}%', en: 'Healing items +{n}%' },
  haste: { ko: '공격속도 +{n}%', th: 'ความเร็วโจมตี +{n}%', en: 'Attack speed +{n}%' },
  steal: { ko: '훔치기 +{n}%', th: 'ลักขโมย +{n}%', en: 'Stealing +{n}%' },
  sick: { ko: '열병 · 중독에 걸릴 확률 −{n}%', th: 'โอกาสเป็นไข้ · พิษ −{n}%', en: 'Fever · poison chance −{n}%' },
};
export const DECO: Record<Lang, string> = { ko: '장식용', th: 'มีไว้สวยอย่างเดียว', en: 'Ornament' };
/** 한 줄 설명 (장식용이면 '장식용') */
export function accLine(it: ItemDef, l: Lang, sleep = false): string {
  if (isDeco(it)) return DECO[l];
  return accFx(it, sleep).map(([k, v]) => LINE[k][l].replace('{n}', num(k === 'last' || k === 'twin' || k === 'crit' ? v : v * 100))).join(' · ');
}
