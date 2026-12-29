/** 340차: 급(장비 · 영격)마다의 몸을 게임 공식으로 — cd apps/web && npx tsx ../../tools/balance/prog340/scen.ts > /tmp/scen.json */
import { guardOf, guardDR, evadeOf, accOf, enhDmgMul, enhDef, maxHp, statDamage, regenPerMinute, critChance } from '../../../packages/shared/src/rules.ts';
import { ATK_BASE, enhSpd, lvSpd } from '../../../apps/web/src/spd308.ts';
export interface Tier { t: string; rank: number; atk: number; wenh: number; arm: number[]; aenh: number; heal: number; floors: number[] }
export const TIERS: Tier[] = [
  { t: 'T0', rank: 1, atk: 0, wenh: 0, arm: [], aenh: 0, heal: 60, floors: [1] },
  { t: 'T1', rank: 4, atk: 7, wenh: 0, arm: [3, 6, 1, 2, 2, 3], aenh: 0, heal: 130, floors: [1, 2, 3] },
  { t: 'T2', rank: 10, atk: 8, wenh: 3, arm: [5, 10, 3, 2, 2, 4], aenh: 3, heal: 180, floors: [1, 2, 3] },
  { t: 'T3', rank: 18, atk: 10, wenh: 4, arm: [9, 13, 2, 5, 3, 2, 4, 3], aenh: 3, heal: 290, floors: [2, 3, 4, 5] },
  { t: 'T4', rank: 26, atk: 12, wenh: 6, arm: [9, 15, 2, 5, 4, 2, 5, 3], aenh: 5, heal: 290, floors: [3, 5, 6, 8] },
  { t: 'T5', rank: 34, atk: 12, wenh: 8, arm: [11, 17, 2, 5, 4, 3, 5, 3], aenh: 6, heal: 620, floors: [4, 5, 6, 7, 8, 9, 10] },
  { t: 'T6', rank: 42, atk: 14, wenh: 10, arm: [11, 19, 3, 5, 4, 3, 5, 4], aenh: 7, heal: 620, floors: [5, 6, 7, 8, 9, 10, 11, 12] },
  { t: 'T7', rank: 50, atk: 15, wenh: 12, arm: [12, 24, 4, 5, 4, 3, 7, 4], aenh: 8, heal: 620, floors: [6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16] },
  { t: 'T8', rank: 70, atk: 16, wenh: 13, arm: [12, 24, 4, 5, 4, 3, 7, 6], aenh: 10, heal: 900, floors: [6, 8, 9, 10, 11, 12, 13, 14, 15, 16] }, // 341차
];
export function body(T: Tier) {
  const pts = 2 * (T.rank - 1), str = Math.round(pts * 0.6) + 3, vit = Math.round(pts * 0.3) + 3, agi = Math.round(pts * 0.1) + 3, fai = 3;
  const def = T.arm.reduce((a, b) => a + enhDef(b, T.aenh), 0), g = guardOf(def, T.rank), mul = enhDmgMul(T.wenh), per = T.atk * 3 + statDamage({ str, agi }, false), iv = ATK_BASE / (1 + enhSpd(T.wenh) + lvSpd(T.rank)), mhp = maxHp(vit, T.rank, 950);
  const lo = Math.round((4 + per) * mul), hi = Math.round((8 + per) * mul), cr = Math.round(critChance(fai, agi) * 10) / 10, fist: [number, number] = [4 + statDamage({ str, agi }, false), 8 + statDamage({ str, agi }, false)];
  const pos = { pev: Math.round(evadeOf(g, agi)), pdp: Math.round(guardDR(g) * 1000) / 1000, pdr: 0, pcr: 5, mac: accOf(T.rank, T.atk), fma: accOf(T.rank, T.atk), pat: [lo, hi, cr, Math.round(iv * 1000), 0, 13, 0, T.atk ? 2 : 4, 0, 0, -1, fist[0], fist[1], 620, 1, Math.round(iv * 1000)], ah: [40, T.heal, 999], rg: [Math.round((regenPerMinute(mhp, fai) / 60) * 100) / 100, 1] };
  return { mhp, pos, fam: { fmh: Math.round(mhp * 1.6) }, def, g };
}
if (process.argv[1]?.endsWith('scen.ts')) console.log(JSON.stringify(TIERS.flatMap((T) => T.floors.flatMap((f) => [false, true].map((fam) => { const b = body(T); return { id: `${T.t}-${f}-${fam ? 'fam' : 'solo'}`, f, mhp: b.mhp, wp: 'hsword', pos: b.pos, ...(fam ? { fam: b.fam } : {}), hrs: 1.5, runs: 2 }; })))));
