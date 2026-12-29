/** 340차 성장 · 노전 시뮬레이션의 재료: 게임이 쓰는 표를 그대로 뽑는다 — cd apps/web && npx tsx ../../tools/balance/prog340/data.ts > /tmp/prog340.json */
import { ITEMS } from '../../../apps/web/src/items.ts';
import { MONSTERS, FLOORS, fieldAcc, monsterEvade, fieldHpMul, fieldDmgMul, floorCurve, knightMul, GUARDS, cashFloorMul } from '../../../apps/web/src/hell.ts';
import { MOB_ARMOR, FLOOR_XPH } from '../../../packages/shared/src/curve217.ts';
import * as R from '../../../packages/shared/src/rules.ts';
import * as L from '../../../../heavensmanual-server/src/sim/vendor/loot.ts';
const hellDmgMul = (f: number) => 1 + 0.15 * (Math.min(f, 5) - 1) + 0.09 * Math.max(0, f - 5);
const gear = ITEMS.filter((x) => x.hell && (x.cat === 'armor' || x.cat === 'weapon')).map((x) => { const y = x as never as Record<string, unknown>; return { key: x.key, ko: x.name.ko, cat: x.cat, price: x.price, def: y.def ?? 0, atk: y.atk ?? 0, floor: y.floor ?? null, sale: y.sale ?? null, store: y.store ?? null, wear: y.wear ?? null, sprite: y.sprite ?? null, clothes: (y.clothes as { part?: string } | undefined)?.part ?? null, haste: y.haste ?? 0, ranged: y.ranged ?? null, two: y.two ?? null }; });
const floors = Array.from({ length: 16 }, (_, i) => i + 1).map((f) => { const F = FLOORS.find((x) => x.floor === f)!, cv = floorCurve(f); const ms = F.monsters.map((k) => MONSTERS[k]).filter((m) => !(m as { meek?: boolean }).meek);
  return { f, cm: cashFloorMul(f), acc: fieldAcc(f), ev: monsterEvade(f, false), armor: MOB_ARMOR[f - 1], xph: FLOOR_XPH[f - 1], mobs: ms.map((m) => ({ key: m.key, hp: Math.round(m.hp * (1 + 0.25 * Math.min(f - 1, 7) + 0.05 * Math.max(0, f - 8)) * cv.hp * fieldHpMul(f)), dmg: Math.round(((m.dmg[0] + m.dmg[1]) / 2) * hellDmgMul(f) * cv.dmg * fieldDmgMul(f) * knightMul(m.key, f)), notes: (m as { notes?: number[] }).notes })) }; });
console.log(JSON.stringify({ gear, floors, need: Array.from({ length: 600 }, (_, i) => R.soulExpToNext(i + 1)), odds: Array.from({ length: 16 }, (_, i) => [i + 1, 1 / R.enhOddsFor(i + 1, true), 1 / R.enhOddsFor(i + 1, false), 1 / R.enhOddsFor(i + 1, false, true)]), loot: L.HELL_LOOT, prices: L.PRICES }));
