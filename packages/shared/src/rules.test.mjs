// node --experimental-strip-types 로 rules.ts 를 직접 불러와 확인한다
import assert from 'node:assert/strict';
import { hellEntryShare, atonedPoints, rebirthShare, judge, hellDepth, hellNeed, evilRatio, addSoulExp, soulExpToNext, applyDeed, carHit, maxHp, rollBornHp, isDanger, resurrectionChance, critChance, armorClass, agiDodge, statDamage, enhOdds, enhOddsFor, fmtOdds, enhDmgMul, karmaDropChance } from './rules.ts';

assert.deepEqual(judge({ good: 0, evil: 0 }), { world: 'border' });
assert.deepEqual(judge({ good: 5, evil: 5 }), { world: 'border' });
assert.equal(judge({ good: 9, evil: 1 }).world, 'heaven');
assert.deepEqual(judge({ good: 100, evil: 0 }), { world: 'heaven' });
// 25차: 1~3층은 쉽고, 4층부터는 한 생에 큰 악업을 많이 쌓아야
assert.equal(hellDepth({ good: 0, evil: 1 }), 3); // 31차: 기본 3층에서 시작
assert.equal(hellDepth({ good: 0, evil: 3 }), 3);
assert.equal(hellDepth({ good: 1, evil: 6 }), 3);
assert.equal(hellDepth({ good: 0, evil: 19 }), 3);
assert.equal(hellDepth({ good: 0, evil: 20 }), 4);
assert.equal(hellDepth({ good: 10, evil: 20 }), 3); // 비율 66%: 4층(70%)에 못 미친다
assert.equal(hellDepth({ good: 0, evil: 469 }), 13);
assert.equal(hellNeed(8).e, 81);
assert.deepEqual(judge({ good: 0, evil: 3 }), { world: 'hell', floor: 3 });
assert.deepEqual(judge({ good: 4, evil: 6 }), { world: 'hell', floor: 3 });
assert.equal(evilRatio({ good: 1, evil: 3 }), 75);
// 217차 곡선: 영격 1 → 2 에 10,033 (약 2시간) · 10 → 11 에 40,572 · 1000 넘어서는 0.4%씩
const up = addSoulExp(1, 0, soulExpToNext(1));
assert.equal(soulExpToNext(1), 10033);
assert.equal(up.rank, 2);
assert.equal(up.statPoints, 2);
assert.equal(addSoulExp(1, 0, soulExpToNext(1) - 1).rank, 1);
assert.equal(soulExpToNext(10), 40572);
assert.ok(soulExpToNext(1001) > soulExpToNext(1000));
assert.equal(applyDeed({ good: 0, evil: 0 }, 'hellMonster', { floor: 0.6 }).exp, 6, '217차: 체력에 비례한 몫은 소수');
// 행위
let r = applyDeed({ good: 0, evil: 0 }, 'thugDown');
assert.deepEqual(r, { deeds: { good: 0, evil: 0 }, exp: 30 }); // 29차: 적대 NPC 처치는 경험치만 (선업 아님)
r = applyDeed(r.deeds, 'helpNpc');
assert.deepEqual(r, { deeds: { good: 0.6, evil: 0 }, exp: 40 }); // 선업·악업은 ×0.2로 아주 적게 쌓인다
r = applyDeed(r.deeds, 'firstStrike');
assert.deepEqual(r.deeds, { good: 0.6, evil: 0.4 });
// 29차: 사후 판정은 이번 생의 누적량만 — 선업 1000 · 악업 1001이면 지옥
assert.equal(judge({ good: 1000, evil: 1001 }).world, 'hell');
assert.equal(judge({ good: 1001, evil: 1000 }).world, 'heaven');
assert.equal(applyDeed({ good: 0, evil: 0 }, 'hellMonster', { floor: 7 }).exp, 70);
assert.deepEqual(applyDeed({ good: 1, evil: 1 }, 'labor').deeds, { good: 1, evil: 1 });
// 사고사: 위험 상태가 아니면 살아남고 위험 상태로 떨어진다, 위험 상태에서 치이면 사망
const M = maxHp(0);
assert.equal(M, 1000);
let h = carHit(1000, M);
assert.deepEqual(h, { hp: 700, dead: false });
h = carHit(260, M);
assert.equal(h.dead, false);
assert.ok(isDanger(h.hp, M));
assert.deepEqual(carHit(250, M), { hp: 0, dead: true });
assert.equal(resurrectionChance(0), 2);
assert.equal(resurrectionChance(99), 25);
assert.equal(Math.round(critChance(99) * 10) / 10, 30.7); // 78차: 신앙이 가장 크게 · 민첩 조금 · 최대 40
assert.equal(Math.round(critChance(99, 99) * 100) / 100, 35.65);
assert.ok(critChance(99, 0) - critChance(0, 0) > critChance(0, 99) - critChance(0, 0)); // 신앙 > 민첩
assert.equal(critChance(500, 500), 40);
// 55차: 체력은 생명력 > 영격
assert.equal(maxHp(10, 1), 1200);
assert.equal(maxHp(10, 11), 1280);
// 62차: 타고난 체력 901~999
assert.equal(maxHp(10, 1, 937), 1137);
for (let k = 0; k < 500; k++) { const b = rollBornHp(); assert.ok(b >= 901 && b <= 999 && Number.isInteger(b)); }
assert.equal(rollBornHp(() => 0), 901);
assert.equal(rollBornHp(() => 0.999999), 999);
assert.ok(maxHp(12, 10) - maxHp(10, 10) > maxHp(10, 11) - maxHp(10, 10)); // 생명력 2점(영격 하나의 몫) > 영격 하나
// 55차 회피: 민첩은 15마다 1 · 101차: 방어력은 제곱근 × 1.6 (높을수록 덜 오른다)
assert.equal(armorClass(35, 5), 20);
assert.equal(armorClass(35, 60), 24);
assert.equal(armorClass(0, 0), 10);
assert.equal(armorClass(100, 0), 33);
assert.equal(armorClass(18, 0), 16); // 30 언저리까진 예전(÷3)과 같다
assert.ok(armorClass(64, 0) - armorClass(16, 0) < (64 - 16) / 3); // 예전(÷3)보다 덜 오른다
// 101차 강화 한 대 배수
assert.equal(enhDmgMul(0), 1);
assert.ok(Math.abs(enhDmgMul(8) - 1.736) < 1e-9);
assert.ok(enhDmgMul(12) > 2.2 && enhDmgMul(12) < 2.4);
assert.equal(agiDodge(99), 6); // 78차: 최대 6 (민첩 90)
assert.ok(armorClass(35, 99) - armorClass(35, 5) <= 6);
// 원거리는 민첩, 근접은 힘
assert.equal(statDamage({ str: 10, agi: 1 }, false), 13);
assert.equal(statDamage({ str: 1, agi: 10 }, true), 18);
// 55차 강화: 한계 없음, 평균 시도 횟수
const tries = (n) => Math.round(1 / enhOdds(n));
assert.equal(tries(3), 1);
assert.ok(tries(4) < 10 && tries(6) < 10);
assert.equal(tries(7), 10);
assert.ok(tries(8) >= 20 && tries(9) < 100);
assert.ok(tries(10) >= 100 && tries(12) < 1000);
assert.ok(tries(13) >= 1000 && tries(13) < 10000);
assert.ok(tries(15) >= 10000 && tries(15) < 100000);
assert.ok(enhOdds(20) > 0 && enhOdds(20) < enhOdds(19));
assert.equal(fmtOdds(0.5), '50');
assert.equal(fmtOdds(1 / 30), '3.3');
assert.equal(fmtOdds(1 / 30000), '0.0033');
console.log('rules: all checks passed');

// 102차 환전 몫
const near = (a, b) => Math.abs(a - b) < 1e-9;
assert.ok(near(hellEntryShare(0), 0.1));
assert.ok(near(hellEntryShare(10), 0.09));
assert.ok(near(hellEntryShare(50), 0.05));
assert.equal(hellEntryShare(100), 0);
assert.equal(hellEntryShare(250), 0);
assert.ok(hellEntryShare(10.5) < hellEntryShare(10) && hellEntryShare(10.5) > hellEntryShare(11)); // 계단이 없다
assert.equal(atonedPoints(40, 3), 70);
assert.ok(near(rebirthShare(atonedPoints(40, 3)), 0.07));
assert.ok(near(rebirthShare(100), 0.1));
assert.ok(near(rebirthShare(500), 0.1));
assert.equal(rebirthShare(0), 0);
console.log('rules 102: ok');
// 103차: 무기는 +4까지 꼭, 한 단계씩 쉽게 (방어구는 그대로)
for (const n of [1, 2, 3, 4]) assert.equal(enhOddsFor(n, true), 1);
assert.equal(enhOddsFor(4, false), 0.5);
assert.equal(enhOddsFor(5, true), 0.5);
assert.equal(enhOddsFor(8, true), enhOdds(7));
assert.equal(enhOddsFor(8, false), enhOdds(8));
console.log('rules 103: ok');
// 114차: 악업 장비 떨굼 — 100 이상 반드시, 그 아래 (악업/100)^1.5
assert.equal(karmaDropChance(0), 0);
assert.equal(karmaDropChance(-3), 0);
assert.equal(karmaDropChance(100), 1);
assert.equal(karmaDropChance(250), 1);
assert.ok(Math.abs(karmaDropChance(50) - 0.3536) < 0.001);
assert.ok(karmaDropChance(2) < 0.01);
assert.ok(karmaDropChance(99.9) > 0.99 && karmaDropChance(99.9) < 1);
console.log('rules 114: ok');
