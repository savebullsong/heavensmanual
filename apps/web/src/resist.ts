/**
 * 330차 공격의 갈래와 저항 — 악마 · 사람 · 천사가 무엇으로 치는가, 그리고 무엇이 그것을 덜어 주는가.
 *
 * ── 공격의 갈래 (Elem) ──────────────────────────────────────────────
 *   phys   물리   칼 · 몽둥이 · 이빨. 방어력이 그대로 듣는다 (대부분의 적)
 *   gun    총     방어력이 그대로 · 위조 '방탄 서류'
 *   bomb   폭발   방어력이 그대로 · 위조 '방탄 서류'
 *   fire   불     불타는 무기 · 화염방사 · 용암 · 불길. 방어력이 그대로 듣고, 그 위에 광열 저항
 *   light  빛     천사의 칼. 불과 같은 셈
 *   elec   전기   전기 도구(전선 · 충전기 · 변압기) — 마법이 아니다. 쇠는 막아 주지 못해 방어력의 절반만 듣는다. 금속이 아닌 옷이 전기를 막는다
 *   poison 독     몸 안에서 도는 것이라 방어력이 듣지 않는다 (중독의 피해)
 *   냉기는 없다 — 얼려 죽이는 무기는 마법이라 이 세계에 없다. 추위는 날씨가 준다.
 *
 * ── 저항 (ResK) ─────────────────────────────────────────────────────
 *   burn   광열 저항   빛 · 불 · 복사열의 직접 피해 −N (용암 · 불길 위 · 불화살이 붙은 뒤의 불도)
 *   elec   전기 저항   전기 피해 −N. 따로 만든 장비는 없다 — 금속이 아닌 방어구 하나마다 2%
 *   heat   내서성      더위에 체온이 오르는 것을 늦춘다 (더위의 피해 · 더위먹음)
 *   cold   내한성      추위에 체온이 내리는 것을 늦춘다 (추위의 피해 · 감기)
 *   sick   질병 저항   앓는 동안 잃는 체력 −N
 *   inj    부상 저항   다칠 때 부상의 깊이 −N
 *   poison 독 저항     중독의 피해 −N
 *   같은 저항은 더하고, 저마다 한계(RES_CAP)까지. 위조 '우주의 쓰레기'(불 · 빛 −90%)는 따로 곱한다.
 *   강화하면 한 단계마다 처음 값의 10%씩 자란다 (장신구와 같은 셈 · 지옥 밖에서는 잠든다). 전기의 2%는 강화와 상관없다.
 */
import { armorMat, rootKey, type ItemDef } from './items.ts';
import type { Lang } from './i18n.ts';

export type Elem = 'phys' | 'gun' | 'bomb' | 'fire' | 'light' | 'elec' | 'poison';
export type ResK = 'burn' | 'elec' | 'heat' | 'cold' | 'sick' | 'inj' | 'poison';
export const RES_KEYS: ResK[] = ['burn', 'elec', 'heat', 'cold', 'sick', 'inj', 'poison'];
export type ResSum = Partial<Record<ResK, number>>;
export const RES_CAP: Record<ResK, number> = { burn: 0.75, elec: 0.5, heat: 0.7, cold: 0.7, sick: 0.8, inj: 0.7, poison: 0.8 };
/** 금속이 아닌 방어구 하나의 전기 저항 */
export const ELEC_EACH = 0.02;
/** 전기에는 방어력의 이 몫만 듣는다 */
export const ELEC_DR = 0.5;
/** 재질 셈은 사슬 · 판금이지만 쇠가 아닌 것 (방탄 천 · 세라믹 · 폴리카보네이트 · 도자기) */
const NOT_METAL = new Set(['ballhelmet', 'armorsuit', 'combatcoat', 'vest4', 'riotshield', 'maskhelm', 'plateshield', 'rubberglove' /* 331차 16층: 나무 · 고무 */]);
export function nonMetal(it: ItemDef | undefined | null): boolean {
  if (!it || it.cat !== 'armor') return false;
  const m = armorMat(it); if (!m) return false; // 장신구
  return m === 'cloth' || m === 'leather' || NOT_METAL.has(rootKey(it));
}
/** 물건 하나의 저항 (sleep = 지옥 밖이라 강화가 잠들었다) */
export function resOf(it: ItemDef | undefined | null, sleep = false): ResSum {
  if (!it) return {};
  const g = 1 + 0.1 * (sleep ? 0 : it.enh ?? 0), out: ResSum = {};
  const add = (k: ResK, v?: number) => { if (v) out[k] = (out[k] ?? 0) + v; };
  for (const k of RES_KEYS) add(k, (it.res?.[k] ?? 0) * g);
  add('heat', (it.heatRes ?? 0) * g); add('sick', (it.sickRes ?? 0) * g); add('poison', (it.sickRes ?? 0) * g);
  if (nonMetal(it)) add('elec', ELEC_EACH);
  return out;
}
export function resSum(worn: (ItemDef | null | undefined)[], sleep = false): ResSum {
  const out: ResSum = {};
  for (const it of worn) for (const [k, v] of Object.entries(resOf(it, sleep)) as [ResK, number][]) out[k] = Math.min(RES_CAP[k], (out[k] ?? 0) + v);
  return out;
}
/** 갈래마다 들어오는 피해의 배수 (방어력은 부르는 쪽에서) */
export const elemMul = (el: Elem, r?: ResSum | null): number => !r ? 1 : el === 'fire' || el === 'light' ? 1 - (r.burn ?? 0) : el === 'elec' ? 1 - (r.elec ?? 0) : el === 'poison' ? 1 - (r.poison ?? 0) : 1;

// ───────── 글 ─────────
export const RES_NAME: Record<Lang, Record<ResK, string>> = {
  ko: { burn: '광열 저항', elec: '전기 저항', heat: '내서성', cold: '내한성', sick: '질병 저항', inj: '부상 저항', poison: '독 저항' },
  th: { burn: 'ต้านแสงและไฟ', elec: 'ต้านไฟฟ้า', heat: 'ทนร้อน', cold: 'ทนหนาว', sick: 'ต้านโรค', inj: 'ต้านบาดเจ็บ', poison: 'ต้านพิษ' },
  en: { burn: 'Radiant resist', elec: 'Shock resist', heat: 'Heat tolerance', cold: 'Cold tolerance', sick: 'Disease resist', inj: 'Injury resist', poison: 'Poison resist' },
};
const pct = (v: number) => String(Math.round(v * 1000) / 10);
/** '광열 저항 15% · 부상 저항 5%' — 물건 하나에는 전기의 2%를 적지 않는다 (천 · 가죽이면 다 같으니 영혼 창의 합으로만) */
export function resLine(r: ResSum, l: Lang, all = false): string {
  return RES_KEYS.filter((k) => (r[k] ?? 0) > 0.0005 && (all || k !== 'elec' || (r.elec ?? 0) > ELEC_EACH + 1e-6)).map((k) => `${RES_NAME[l][k]} ${pct(r[k]!)}%`).join(' · ');
}

/** 영혼 창의 저항 줄 — 짧은 이름과 숫자만 */
const RES_SHORT: Record<Lang, Record<ResK, string>> = {
  ko: { burn: '광열', elec: '전기', heat: '더위', cold: '추위', sick: '질병', inj: '부상', poison: '독' },
  th: { burn: 'แสง/ไฟ', elec: 'ไฟฟ้า', heat: 'ร้อน', cold: 'หนาว', sick: 'โรค', inj: 'บาดเจ็บ', poison: 'พิษ' },
  en: { burn: 'Radiant', elec: 'Shock', heat: 'Heat', cold: 'Cold', sick: 'Disease', inj: 'Injury', poison: 'Poison' },
};
export const RES_TX: Record<Lang, { row: string; none: string; tip: string }> = {
  ko: { row: '저항', none: '없음', tip: '광열은 불 · 빛 · 용암의 피해를, 전기는 전기 도구의 피해를 덜어 줍니다. 전기에는 방어력이 절반만 듣고, 금속이 아닌 방어구 하나마다 전기 저항이 2%씩 붙습니다. 더위 · 추위는 체온이 변하는 것을 늦추고, 질병 · 독은 앓는 동안 잃는 체력을, 부상은 상처의 깊이를 줄입니다.' },
  th: { row: 'ความต้านทาน', none: 'ไม่มี', tip: 'แสง/ไฟ ลดความเสียหายจากไฟ แสง และลาวา ส่วนไฟฟ้า ลดความเสียหายจากเครื่องมือไฟฟ้า พลังป้องกันกันไฟฟ้าได้แค่ครึ่งเดียว แต่ชุดป้องกันที่ไม่ใช่โลหะให้ต้านไฟฟ้าชิ้นละ 2% ร้อนและหนาว ช่วยชะลอการเปลี่ยนอุณหภูมิร่างกาย โรคและพิษ ลดพลังชีวิตที่เสียระหว่างป่วย บาดเจ็บ ทำให้แผลตื้นลง' },
  en: { row: 'Resistance', none: 'None', tip: 'Radiant cuts damage from fire, light and lava; shock cuts damage from electrical tools. Defence only half-works against electricity, but every non-metal piece you wear adds 2% shock resistance. Heat and cold slow changes in body temperature, disease and poison reduce the health you lose while ill, and injury makes wounds shallower.' },
};
export const resRow = (r: ResSum, l: Lang): string => RES_KEYS.filter((k) => (r[k] ?? 0) > 0.0005).map((k) => `${RES_SHORT[l][k]} ${pct(r[k]!)}%`).join(' · ');
