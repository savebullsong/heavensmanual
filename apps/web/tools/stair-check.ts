/** 335차: 내려가는 계단이 있는 모든 인스턴스 층 — 들머리 · 다음 층 칸 · 들어서는 칸이 비었고 서로 걸어서 이어지나 · 구멍 위에 선 사람이 없나 */
import { pitFloorZone, pitArrive, pitFans } from '../src/pit288.ts';
import { miFloorZone, miArrive } from '../src/mafinst.ts';
import { walledFloorZone, walledArrive, walledGuests } from '../src/walled294.ts';
import { yachtFloorZone, yachtArrive, yachtGuests } from '../src/yacht292.ts';
import { ghostFloorZone } from '../src/ghostbldg.ts';
import { ciFloorZone, ciArrive } from '../src/cityinst.ts';
import { JAIL } from '../src/jail296.ts';
import { OSS } from '../src/oss295.ts';
import { FUN as FUNERAL } from '../src/funeral311.ts';
import { walkable, type Zone } from '../src/zone.ts';
import { isHole, holeMouth, holeLand } from '../src/stair335.ts';
const from = { b: -1, out: { i: 0, j: 0 } };
let bad = 0;
const say = (s: string) => { bad++; console.log('  ✗', s); };
function chk(name: string, z: Zone, arr: ({ i: number; j: number } | undefined)[], people: [number, number][] = []) {
  const I = z.interior!, holes = I.furn.filter(isHole), st = arr[0]!;
  const seen = new Uint8Array(z.W * z.H), q = [[st.i, st.j]]; seen[st.j * z.W + st.i] = 1;
  while (q.length) { const [i, j] = q.pop()!; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = i + a, y = j + b; if (x < 0 || y < 0 || x >= z.W || y >= z.H || seen[y * z.W + x] || !walkable(z, x, y)) continue; seen[y * z.W + x] = 1; q.push([x, y]); } }
  const at = (n: string, p?: { i: number; j: number }) => { if (!p) return; if (!walkable(z, p.i, p.j)) say(`${name}: ${n} (${p.i},${p.j}) 막힘`); else if (!seen[p.j * z.W + p.i]) say(`${name}: ${n} (${p.i},${p.j}) 이어지지 않음`); };
  at('나가는 칸', I.exit); at('다음 층', I.inst?.up); arr.forEach((p, k) => at(`들어서는 칸 ${k}`, p));
  for (const h of holes) { at('들머리', holeMouth(h)); at('들머리 앞', holeLand(h)); if (h.i < 2) say(`${name}: 왼쪽에 빈칸이 없다`); }
  const hot = (i: number, j: number) => holes.some((h) => i >= h.i - 0 && i < h.i + h.w && j >= h.j && j < h.j + h.d);
  for (const m of I.inst?.mobs ?? []) { if (hot(m.i, m.j)) say(`${name}: ${m.id} 구멍 위`); else if (!seen[m.j * z.W + m.i]) console.log('  ·', `${name}: ${m.id} ${m.key} (${m.i},${m.j}) 걸어서 못 닿음`); }
  for (const [i, j] of people) if (hot(i, j)) say(`${name}: 사람 (${i},${j}) 구멍 위`);
  console.log(name, `${z.W}×${z.H}`, '구멍', holes.map((h) => `${h.kind}(${h.i},${h.j})`).join(' ') || '없음', '나가는 칸', I.exit.i, I.exit.j);
}
for (let f = 0; f < 3; f++) { const z = ghostFloorZone(f, '', from, {}, true); chk(`명월빌딩 ${f}`, z, [z.spawn as never]); }
for (let f = 0; f < 3; f++) chk(`링 ${f}`, pitFloorZone(f, '', from, {}, true), [pitArrive(f, 'up'), f < 2 ? pitArrive(f, 'down') : undefined], pitFans(f));
for (const k of ['rival', 'casino', 'loan'] as const) for (let f = 0; f < 2; f++) try { chk(`장부회 ${k} ${f}`, miFloorZone(k, f, '', '', from, {}, true), [miArrive(k, f, 'up'), f < 1 ? miArrive(k, f, 'down') : undefined]); } catch (e) { say(`${k} ${f}: ${e}`); }
for (let f = 0; f < 3; f++) chk(`흑월채 ${f}`, walledFloorZone(f, '', from, {}), [walledArrive(f, 'below'), f < 2 ? walledArrive(f, 'above') : undefined], walledGuests(f));
for (let f = 0; f < 3; f++) chk(`사라브 호 ${f}`, yachtFloorZone(f, '', from, {}), [yachtArrive(f, 'below'), f < 2 ? yachtArrive(f, 'above') : undefined], yachtGuests(f));
for (const [n, d] of [['교도소', JAIL], ['납골당', OSS], ['장례식장', FUNERAL]] as const) for (let f = 0; f < d.floors; f++) chk(`${n} ${f}`, ciFloorZone(d, f, '', from, {}), [ciArrive(d, f, 'below'), f + 1 < d.floors ? ciArrive(d, f, 'above') : undefined]);
console.log(bad ? `문제 ${bad}` : '문제 없음'); process.exit(bad ? 1 : 0);
