/** 322차 공식집(PDF)의 표 — 게임이 쓰는 함수를 그대로 불러 적는다: cd apps/web && npx tsx ../../tools/balance/def322/table.ts > /tmp/table322.json */
import { guardOf, guardDR, evadeOf, hitP, accOf, accFrom, enhDef, enhDmgMul, enhOddsFor, critChance, fmtOdds } from '../../../packages/shared/src/rules.ts';
import { peerAcc, fieldAcc, monsterEvade, floorGuard, FLOORS, MONSTERS, fieldHpMul, fieldDmgMul, floorCurve, knightMul, BOSS_ACC } from '../../../apps/web/src/hell.ts';
import { ACC, ACC_CAP, accGrow, isDeco, accLine } from '../../../apps/web/src/acc322.ts';
import { ITEMS } from '../../../apps/web/src/items.ts';
import { resOf, resLine, elemMul, RES_CAP, ELEC_DR, nonMetal } from '../../../apps/web/src/resist.ts';
import { enhSpd } from '../../../apps/web/src/spd308.ts';
const r3 = (v: number) => Math.round(v * 1000) / 1000;
const FEEL: Record<number, number> = { 1: 5, 2: 4, 3: 1 };
/** 그 층에 갓 온 사람(강화 없음) */
const fresh = (f: number) => { const k = FEEL[f] ?? f, R = Math.round(1 + 1.6 * (k - 1)), arm = ({ 1: 6, 4: 18, 5: 24, 6: 32, 7: 40, 8: 48, 9: 56 } as Record<number, number>)[k] ?? 64; return { R, g: guardOf(arm, R), ev: evadeOf(guardOf(arm, R), 1), atk: 8 + k * 0.6 }; };
const set = [24, 12, 4, 5, 4, 5, 3]; // 심연 사슬갑옷 · 왕관 · 속셔츠 · 바지 · 각반 · 장화 · 검은 깃 망토
const best = { g: guardOf(set.reduce((s, b) => s + enhDef(b, 8), 0), 43), R: 43, atk: 27 };
const hellDmgMul = (f: number) => 1 + 0.15 * (Math.min(f, 5) - 1) + 0.09 * Math.max(0, f - 5);
const floors = Array.from({ length: 16 }, (_, i) => i + 1).map((f) => {
  const n = fresh(f), A = fieldAcc(f), F = FLOORS.find((x) => x.floor === f)!, cv = floorCurve(f);
  const ms = F.monsters.map((k) => MONSTERS[k]).filter((m) => !(m as { meek?: boolean }).meek);
  const hp = ms.reduce((s, m) => s + m.hp * (1 + 0.25 * Math.min(f - 1, 7) + 0.05 * Math.max(0, f - 8)) * cv.hp * fieldHpMul(f), 0) / ms.length;
  const dmg = ms.reduce((s, m) => s + ((m.dmg[0] + m.dmg[1]) / 2) * hellDmgMul(f) * cv.dmg * fieldDmgMul(f) * knightMul(m.key, f), 0) / ms.length;
  return { f, name: F.name.ko, acc: A, boss: Math.round(A * BOSS_ACC), ev: Math.round(monsterEvade(f, false)), hp: Math.round(hp), dmg: Math.round(dmg), n: { g: n.g, R: n.R, hit: r3(hitP(A, n.ev)), dr: r3(guardDR(n.g)), my: r3(hitP(accOf(n.R, n.atk), monsterEvade(f, false))) }, b: { hit: r3(hitP(A, evadeOf(best.g, 1))), dr: r3(guardDR(best.g)), one: Math.round(dmg * (1 - guardDR(best.g))) } };
});
const curve = Array.from({ length: 81 }, (_, i) => i * 10).map((g) => ({ g, dr: r3(guardDR(g)), h100: r3(hitP(100, Math.max(1, g))), h300: r3(hitP(300, Math.max(1, g))) }));
const enh = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 15].map((n) => ({ n, w: fmtOdds(enhOddsFor(n, true)), a: fmtOdds(enhOddsFor(n, false)), c: fmtOdds(enhOddsFor(n, false, true)), mul: r3(enhDmgMul(n)), spd: enhSpd(n), d4: enhDef(4, n), d12: enhDef(12, n), d24: enhDef(24, n), acc: r3(1 + 0.1 * n) }));
const people = ([['취객 · 불량배', 3], ['소매치기 · 상속자 · 사기꾼', 4], ['강도 · 아파치 · 금 도둑 · 선동꾼 · 묻지마', 5], ['복서 · 협객 · 자경단 · 갱 · 두바이 경비', 6], ['마피아 · 조직 행동대장', 7], ['대식자 · 바바오요의 갱', 8], ['바바오요 지부장 · 사막메뚜기', 9], ['괴이한 싱시', 13], ['파약 사범', 17], ['총을 든 대식자', 21], ['천국 치안 천사', 24], ['경계의 완성자', 32]] as [string, number][]).map(([n, k]) => ({ n, k, a: Math.round(accFrom(k)), h: [10.5, 40, 70, 100].map((g) => r3(hitP(accFrom(k), g))) }));
const acc = ITEMS.filter((x) => x.cat === 'armor' && ['ring', 'neck', 'ear', 'wrist'].includes(x.wear ?? '')).map((x) => ({ key: x.key, name: x.name.ko, wear: x.wear, hell: !!x.hell, floor: x.floor ?? (x as { sale?: number[] }).sale?.[0] ?? null, deco: isDeco(x), l0: accLine(x, 'ko'), l8: accLine({ ...x, enh: 8, base: x.key } as typeof x, 'ko') }));
const deep = [20, 30, 50, 72, 100, 120, 144].map((f) => ({ f, acc: fieldAcc(f), g: Math.round(floorGuard(f)), ev: Math.round(monsterEvade(f, false)) }));
const peer = [1, 5, 10, 15, 20, 23, 43, 60, 80, 100].map((r) => ({ r, a: Math.round(peerAcc(r)), h60: r3(hitP(peerAcc(r), evadeOf(guardOf(60, r), 1))), h120: r3(hitP(peerAcc(r), evadeOf(guardOf(120, r), 1))) })); // 323차 영혼 창의 피격확률
const resItems = ITEMS.filter((x) => x.cat === 'armor' && !(x as { store?: string }).store?.includes('none') && resLine(resOf(x), 'ko')).map((x) => ({ name: x.name.ko, def: x.def ?? 0, floor: x.floor ?? 0, hell: !!x.hell, l0: resLine(resOf(x), 'ko'), l8: x.hell ? resLine(resOf({ ...x, enh: 8 } as typeof x), 'ko') : '' }));
/** 전기 한 대(100): 방어력 g · 금속이 아닌 방어구 n벌 — 물리 한 대와 견준다 */
const shock = [40, 80, 120, 160].map((g) => ({ g, phys: r3(1 - guardDR(g)), el: [0, 3, 7].map((n) => r3((1 - guardDR(g) * ELEC_DR) * elemMul('elec', { elec: Math.min(RES_CAP.elec, n * 0.02) }))) }));
console.log(JSON.stringify({ resItems, shock, resCap: RES_CAP, nonMetalN: ITEMS.filter((x) => nonMetal(x)).length, peer, best: { g: best.g, dr: r3(guardDR(best.g)), acc: accOf(best.R, best.atk), crit: critChance(1, 1) }, floors, curve, enh, people, acc, caps: ACC_CAP, deep, grow: { twin: accGrow('twin', 20, 8), last: accGrow('last', 180, 8) }, nACC: Object.keys(ACC).length }));
