// 172차: 파리 구역(paris-champs.json)을 고친다 — 가게 이름이 겹치지 않게 다시 짓기 · 롱푸앙 정원 북쪽 끝의 우주새(2×2) · 대로 옆 호스텔.
//   node tools/paris-gen/zone172.mjs apps/web/public/zones/paris-champs.json
import { readFileSync, writeFileSync } from 'node:fs';
import { makeNamer } from './frnames.mjs';
const file = process.argv[2];
const z = JSON.parse(readFileSync(file, 'utf8'));
const W = z.W;
const at = (i, j) => z.tiles[j * W + i];
const set = (i, j, c) => { z.tiles = z.tiles.slice(0, j * W + i) + c + z.tiles.slice(j * W + i + 1); };
if (typeof z.tiles !== 'string') throw new Error('tiles는 문자열이어야 한다');
// ① 우주새: 롱푸앙 정원 북쪽 끝 (대로 곁) — 2×2, 간판 +j 면, 문은 정원 길
const U = { i0: 103, j0: 24, w: 2, d: 2 };
if (!z.buildings.some((b) => b.cat === 'ujusae')) {
  for (let j = U.j0; j < U.j0 + U.d; j++) for (let i = U.i0; i < U.i0 + U.w; i++) { if (!'.pw'.includes(at(i, j))) throw new Error(`우주새 자리가 비어 있지 않다 ${i},${j} ${at(i, j)}`); set(i, j, 'b'); }
  z.buildings.push({ ...U, h: 58, cat: 'ujusae', color: '#4a3527', sign: 'left' });
  z.spawn = z.spawn ?? { ...z.door };
  z.door = { i: U.i0 + 1, j: U.j0 + U.d };
  z.shop = true;
  z.props = z.props.filter((p) => !(p.i >= U.i0 - 1 && p.i < U.i0 + U.w + 1 && p.j >= U.j0 - 1 && p.j <= U.j0 + U.d + 1));
}
// ② 호스텔: 대로(아브뉘) 서쪽 줄의 큰 건물 하나 (103, 1 · 10×9) — 문은 남쪽 보도
const hb = z.buildings.find((b) => b.i0 === 103 && b.j0 === 1);
if (!hb) throw new Error('호스텔 건물이 없다');
hb.pois = [{ t: 'hostel' }];
// ③ 이름 다시 짓기 (구역 안에서 한 번씩)
const nameFor = makeNamer();
for (const b of z.buildings) for (const p of b.pois ?? []) p.n = nameFor(p.t);
writeFileSync(file, JSON.stringify(z));
const names = z.buildings.flatMap((b) => (b.pois ?? []).map((p) => p.n));
console.log('pois', names.length, 'unique', new Set(names).size, 'door', z.door, 'spawn', z.spawn, 'shop', z.shop);
console.log(names.slice(0, 30).join(' | '));
