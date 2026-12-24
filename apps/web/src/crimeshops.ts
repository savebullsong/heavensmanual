/**
 * 305차 의뢰의 표적이 되는 가게 — 모두 지어낸 이름.
 * 방콕 · 서울 · 홍콩의 거리는 지도에 실제로 있는 가게 이름을 쓴다. 그 가게가 상납금 · 습격 · 털기의 표적이나 털리는 매장으로 문자에 오르지 않도록,
 * 구역마다 몇 집을 정해 간판 · 이름표 · 문자까지 지어낸 이름으로 바꾸고(누구에게나 같은 집 · 같은 이름) 의뢰는 그 집들에서만 고른다.
 * 이름이 숨겨진 체인 · 이름 없는 가게부터 쓰고, 모자라는 구역에서만 이름 있는 집을 바꾼다. (파리 · 뉴욕 · 두바이는 처음부터 모두 지어낸 이름)
 */
import type { Building, Zone } from './zone.ts';
import { buildingFront } from './zone.ts';
import { canEnter, roomKind, streetSeller } from './interior.ts';
import { mainPoi, storeOf } from './names.ts';
import { POOL305, type CrimeGroup } from './i305.ts';

type Group = CrimeGroup;
const POOL = POOL305;
const CAP: Partial<Record<Group, number>> = { food: 6, cafe: 4, mart: 4 };

/** 의뢰의 표적이 될 만한 거리 가게인가 (steal = 진열대에서 하나 들고 나올 수 있는 곳) — 백화점 · 몰은 빼고 골목의 가게만 */
export function crimeFit(bd: Building, want: 'steal' | 'shop'): boolean {
  if (bd.mafia || bd.rent || bd.cat === 'ujusae' || bd.cat === 'home' || bd.cat === 'condo' || bd.cat === 'estate' || !canEnter(bd)) return false;
  const rk = roomKind(bd), sell = streetSeller(bd), shelf = ['mart', 'pharmacy', 'food', 'cafe'].includes(rk) || (!!sell && sell !== 'dept');
  return want === 'steal' ? shelf : shelf || ['bar', 'salon', 'massage', 'laundry'].includes(rk);
}
/** 이 구역에서 표적으로 정해 둔 집들만 쓰는가 */
export const hasCrimeShops = (z: { buildings: Building[] }) => z.buildings.some((x) => (x as { crime?: 1 }).crime);

function groupOf(bd: Building): Group | null {
  const st = storeOf(bd);
  if (st) return st as Group;
  const rk = roomKind(bd);
  if (rk === 'bar' || rk === 'salon' || rk === 'laundry') return rk;
  const sell = streetSeller(bd);
  return sell && sell !== 'dept' ? sell : null;
}
/** 구역을 읽을 때 한 번: 표적이 될 집을 정하고 지어낸 이름을 단다 (난수 없이 — 누구에게나 같다) */
export function designateCrimeShops(z: Zone) {
  const m = /^(bkk|seoul|hk)-/.exec(z.id);
  if (!m) return;
  const pool = POOL[m[1] as 'seoul' | 'bkk' | 'hk'];
  const seed = [...z.id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7), hash = (x: Building) => Math.imul((x.i0 * 73856093) ^ (x.j0 * 19349663) ^ seed, 2654435761) >>> 0;
  type C = { b: Building; g: Group; real: boolean; f: [number, number] };
  const all: C[] = [];
  for (const x of z.buildings) {
    const p = mainPoi(x) as { t: string; n?: string; b?: 1 } | null, y = x as { lmk?: string; inst?: string; citytop?: string; yunae?: boolean; train?: string; crime?: 1 };
    if (!p || y.lmk || y.inst || y.citytop || y.yunae || y.train || p.t === 'massage' || (p.t === 'shop' && !p.n) || !crimeFit(x, 'shop')) continue; // 이름 없는 'shop'은 이름이 생기면 철물점이 아니게 된다
    const g = groupOf(x), f = buildingFront(z, x);
    if (g && f) all.push({ b: x, g, real: !!p.n && !p.b, f });
  }
  const goal = Math.min(all.length, all.length > 100 ? 22 : all.length > 45 ? 16 : 12), done: C[] = [], cnt: Partial<Record<Group, number>> = {};
  const order = [...all].sort((a, c) => Number(a.real) - Number(c.real) || hash(a.b) - hash(c.b));
  for (const gap of [14, 6, 0]) for (const c of order) { // 되도록 서로 떨어진 집들로
    if (done.length >= goal) break;
    if (done.includes(c) || (cnt[c.g] ?? 0) >= Math.min(CAP[c.g] ?? 3, pool[c.g].length)) continue;
    if (gap && done.some((d) => Math.hypot(d.f[0] - c.f[0], d.f[1] - c.f[1]) < gap)) continue;
    const p = mainPoi(c.b) as { t: string; n?: string; nko?: string; nth?: string; nen?: string; b?: 1 }, old = { ...p }, rk = roomKind(c.b);
    const l = pool[c.g], [n, ko, th, en] = l[((seed >>> 3) + (cnt[c.g] ?? 0)) % l.length];
    Object.assign(p, { n, nko: ko, nth: th, nen: en }); delete p.b;
    if (roomKind(c.b) !== rk || !crimeFit(c.b, 'shop')) { for (const k of Object.keys(p)) delete (p as Record<string, unknown>)[k]; Object.assign(p, old); continue; } // 이름이 바뀌어 가게의 종류까지 달라지면 그 집은 쓰지 않는다
    (c.b as { crime?: 1 }).crime = 1; cnt[c.g] = (cnt[c.g] ?? 0) + 1; done.push(c);
  }
}
