/**
 * 331차 지옥 16층 '지워진 문패길' — 지도 (게임 · 서버가 같은 것을 쓴다: 화면을 부르지 않는다)
 *   20세기 골목 마을을 비튼 층: 이름이 긁힌 문패가 달린 집이 다닥다닥 붙은 좁은 골목 · 전봇대와 얽힌 전선. 다른 층의 넷에 하나 넓이 — 대신 집 안이 있다.
 *   북쪽 끝 큰 전봇대(위층 길: 층주가 쓰러지면 전선이 내려온다) · 가운데 공동 수돗가(쉬는 곳 · 속죄의 회당 · 은행) · 남쪽 끝 집주인의 양옥(층주의 집) · 남쪽 담벼락(17층은 아직 막혔다)
 *   집은 모두 문을 두드릴 수 있다: 장사꾼의 집 여덟 · 모라의 집 · 집주인의 집 · 나머지는 빈집 (문짝게가 문 노릇을 하고 있기도 하다)
 *   층주의 방은 같은 지도의 동쪽 바깥 — 문을 열면 그 안으로 옮겨진다 (15층 우물 밑바닥과 같은 방식)
 */
import { finalize, TYPES, type Building, type Prop, type Zone, type TileType, type HellVendor } from './zone.ts';

/** 집의 쓰임: 장사꾼 · 모라 · 집주인 · 빈집 */
export type House16 = HellVendor | 'mora' | 'makin' | 'empty';
export interface Town16 {
  houses: { b: number; role: House16; front: [number, number]; v: number }[];
  /** 층주의 방 (안쪽 칸) · 들어와 서는 자리 · 나가는 문 앞 */ lair: { i0: number; j0: number; w: number; d: number }; land: { i: number; j: number }; out: { i: number; j: number };
  /** 전봇대 (전선은 이웃한 것끼리) */ poles: [number, number][]; wires: [number, number][];
  /** 위층으로 오르는 큰 전봇대의 밑동 */ pole: { i: number; j: number };
}
const T = Object.fromEntries(TYPES.map((t, k) => [t, k])) as Record<TileType, number>;
const SHOPS: House16[] = ['trader', 'medic', 'arms', 'butcher', 'water', 'junk', 'hotel', 'smith'];
let memo: Zone | null = null;

export function alleyZone(): Zone {
  if (memo) return memo;
  const OX = 24, OY = 26, NW = 64, NH = 64, W = OX + NW + 24 + 34 + 24 + 20, H = OY + NH + 26;
  const tiles = new Uint8Array(W * H).fill(T.water);
  const set = (i: number, j: number, t: TileType) => { if (i >= 0 && j >= 0 && i < W && j < H) tiles[j * W + i] = T[t]; };
  let sd = 16_331; const rnd = () => { sd = (Math.imul(sd ^ (sd >>> 15), 2246822507) + 0x9e3779b9) >>> 0; return sd / 4294967296; };
  const buildings: Building[] = [], props: Prop[] = [];
  const B = (i0: number, j0: number, w: number, d: number, h: number, x: Partial<Building>) => { const b = { i0, j0, w, d, h, cat: 'generic', color: '#4a4640', ...x } as Building; buildings.push(b); for (let j = j0; j < j0 + d; j++) for (let i = i0; i < i0 + w; i++) set(i, j, 'block'); return buildings.length - 1; };
  // 바닥: 골목은 갈라진 시멘트(lot) · 가운데 큰길은 아스팔트(soi) · 수돗가 마당은 돌(walk)
  for (let j = OY; j < OY + NH; j++) for (let i = OX; i < OX + NW; i++) set(i, j, 'lot');
  const MI = OX + 29; for (let j = OY + 1; j < OY + NH - 1; j++) for (let i = MI; i < MI + 6; i++) set(i, j, 'soi'); // 큰길 (폭 6)
  const PJ = OY + 25, PH = 12; for (let j = PJ; j < PJ + PH; j++) for (let i = MI - 9; i < MI + 15; i++) set(i, j, 'walk'); // 수돗가 마당
  // 둘레: 북 · 서는 높은 축대, 남 · 동은 낮은 담 (화면을 가리지 않게)
  for (let i = OX; i < OX + NW; i += 8) { if (i === OX + 56) { // 334차 북동쪽 끝: 축대 속의 유황새 — 벽돌 사이로 문 한 짝 크기의 금만 희미하다 (밀면 열린다)
      B(i, OY - 1, 3, 1, 84, { hk: 'h16wall', n: 5 } as Partial<Building>); B(i + 3, OY - 1, 2, 1, 84, { hk: 'h16crack' } as Partial<Building>); B(i + 5, OY - 1, 3, 1, 84, { hk: 'h16wall', n: 5 } as Partial<Building>);
    } else if (Math.abs(i + 4 - (MI + 3)) > 5) B(i, OY - 1, 8, 1, 84, { hk: 'h16wall', n: 0 } as Partial<Building>); B(i, OY + NH, 8, 1, 20, { hk: 'h16wall', n: 1 } as Partial<Building>); }
  for (let j = OY; j < OY + NH; j += 8) { B(OX - 1, j, 1, 8, 84, { hk: 'h16wall', n: 2 } as Partial<Building>); B(OX + NW, j, 1, 8, 20, { hk: 'h16wall', n: 3 } as Partial<Building>); }
  // 큰길 북쪽 끝: 계단참처럼 트인 곳에 큰 전봇대 (위층 길) — 북쪽 축대가 여기서 끊긴다
  for (let j = OY - 6; j < OY; j++) for (let i = MI - 2; i < MI + 8; i++) set(i, j, 'walk');
  B(MI - 3, OY - 7, 12, 1, 84, { hk: 'h16wall', n: 4 } as Partial<Building>); B(MI - 3, OY - 6, 1, 6, 84, { hk: 'h16wall', n: 2 } as Partial<Building>); B(MI + 8, OY - 6, 1, 6, 20, { hk: 'h16wall', n: 3 } as Partial<Building>);
  const up = { i: MI + 2, j: OY - 3 };
  B(MI - 1, OY - 8, 2, 2, 34, { cat: 'staffdoor', color: '#2a2422', hk: 'bunkerout', n: 1 } as Partial<Building>); // 332차: 15층 직원 통로의 숨은 출구 — 북쪽 축대의 벽돌이 무너진 틈
  B(MI + 2, OY - 5, 2, 2, 190, { cat: 'upgate', color: '#2a2622' } as Partial<Building>);
  // 집: 다섯 칸 깊이의 줄이 네 칸 골목을 두고 여섯 · 줄마다 끊기는 자리가 달라 골목이 어긋난다
  const slots: { i: number; j: number; w: number }[] = [];
  for (let r = 0; r < 7; r++) {
    const j0 = OY + 2 + r * 9; if (j0 + 5 > OY + NH - 2) break;
    if (j0 + 5 > PJ - 1 && j0 < PJ + PH) { // 수돗가 마당 옆은 큰길에서 먼 집만
      for (const [a, b] of [[OX + 2, MI - 11], [MI + 17, OX + NW - 2]] as const) for (let i = a + Math.floor(rnd() * 2); i + 5 <= b; i += 6 + (rnd() < 0.4 ? 1 : 0)) slots.push({ i, j: j0, w: 5 });
      continue;
    }
    for (const [a, b] of [[OX + 2, MI - 2], [MI + 8, OX + NW - 2]] as const) {
      let i = a + Math.floor(rnd() * 2), n = 0;
      while (i + 5 <= b) { slots.push({ i, j: j0, w: 5 }); n++; i += 5 + (n % 2 === 0 ? 3 : 1); }
    }
  }
  // 집주인의 양옥: 남쪽 끝 큰길 동쪽 (두 자리를 터서 크게)
  const bossAt = { i: MI + 9, j: OY + NH - 12 };
  for (let n = slots.length - 1; n >= 0; n--) { const s = slots[n]; if (s.i < bossAt.i + 11 && s.i + s.w > bossAt.i - 2 && s.j < bossAt.j + 9 && s.j + 5 > bossAt.j - 3) slots.splice(n, 1); }
  // 빈터: 집 다섯에 하나쯤은 헐렸다 (장독 · 빨랫줄 · 이삿짐)
  const lots: { i: number; j: number }[] = []; { let c = 0; for (let n = slots.length - 1; n >= 0; n--) if (++c % 7 === 3) { lots.push({ i: slots[n].i, j: slots[n].j }); slots.splice(n, 1); } }
  const houses: Town16['houses'] = [];
  // 장사꾼은 큰길과 수돗가에 가까운 집부터 · 모라는 서쪽 안쪽 골목 끝
  const near = slots.map((s, k) => ({ k, d: Math.hypot(s.i + 2.5 - MI - 3, (s.j + 5 - PJ - 6) * 0.8) })).sort((a, b) => a.d - b.d), role = new Map<number, House16>();
  SHOPS.forEach((x, n) => role.set(near[n].k, x));
  { const m = slots.map((s, k) => ({ k, d: Math.hypot(s.i - OX, s.j - (OY + NH - 16)) })).filter((q) => !role.has(q.k)).sort((a, b) => a.d - b.d)[0]; role.set(m.k, 'mora'); }
  slots.forEach((s, k) => {
    const r = role.get(k) ?? 'empty', v = Math.floor(rnd() * 6), b = B(s.i, s.j, s.w, 5, r === 'empty' ? 82 + (v % 3) * 4 : 88, { hk: 'h16house', n: v + (r === 'empty' ? 0 : 10), ...(r === 'empty' ? {} : { h16: r }) } as Partial<Building>);
    const f: [number, number] = [s.i + 1, s.j + 5]; set(f[0], f[1], 'lot'); houses.push({ b, role: r, front: f, v });
  });
  { const b = B(bossAt.i, bossAt.j, 8, 6, 150, { hk: 'h16house', n: 20, h16: 'makin' } as Partial<Building>); houses.push({ b, role: 'makin', front: [bossAt.i + 3, bossAt.j + 6], v: 0 }); }
  // 수돗가 둘레의 속죄의 회당 · 은행
  B(MI - 8, PJ + 1, 3, 3, 60, { cat: 'atone', sign: 'left' } as unknown as Partial<Building>); B(MI + 11, PJ + 1, 3, 3, 60, { cat: 'hbank', sign: 'left' } as unknown as Partial<Building>);
  B(MI + 2, PJ + 5, 2, 2, 26, { hk: 'h16tap' } as Partial<Building>);
  // 전봇대: 큰길 양옆 · 골목 어귀 — 이웃한 것끼리 전선
  const poles: [number, number][] = [], wires: [number, number][] = [];
  const free = (i: number, j: number) => { const t = tiles[j * W + i]; return t === T.lot || t === T.soi || t === T.walk; };
  const P = (i: number, j: number) => { if (!free(i, j) || poles.some(([a, b]) => Math.hypot(a - i, b - j) < 4)) return -1; B(i, j, 1, 1, 164, { hk: 'h16pole', n: poles.length % 4 } as Partial<Building>); poles.push([i, j]); return poles.length - 1; };
  let last = -1; for (let j = OY + 3; j < OY + NH - 3; j += 9) { const k = P(MI - 1, j) >= 0 ? poles.length - 1 : P(MI, j); if (k >= 0) { if (last >= 0) wires.push([last, k]); last = k; } }
  const main = poles.length; for (let r = 0; r < 7; r++) { const j = OY + 8 + r * 9; for (const di of [-14, -25, 13, 25]) { const k = P(MI + 3 + di, j); if (k < 0) continue; let b = 0, bd = 1e9; for (let q = 0; q < k; q++) { const d = Math.hypot(poles[q][0] - poles[k][0], (poles[q][1] - poles[k][1]) * 1.3) - (q < main ? 2 : 0); if (d < bd) { bd = d; b = q; } } wires.push([b, k]); } }
  // 빈터의 잡동사니 · 문간의 등
  const PR = (i: number, j: number, kind: string, o = 0) => { if (free(i, j) && !props.some((q) => q.i === i && q.j === j)) props.push({ i, j, kind, o } as unknown as Prop); };
  lots.forEach((s, n) => { PR(s.i + 1, s.j + 1, 'h16jars', n); PR(s.i + 3, s.j + 2, n % 2 ? 'h16line' : 'h16move', n); PR(s.i + 1, s.j + 3, n % 3 ? 'junk' : 'h16briq', n); });
  houses.forEach((h, n) => { const b = buildings[h.b]; if (h.role !== 'empty' || n % 3 === 0) PR(b.i0 + b.w - 1, b.j0 + b.d, 'h16lamp', n); else if (n % 3 === 1) PR(b.i0 + b.w - 1, b.j0 + b.d, 'h16briq', n); });
  for (const [i, j] of [[MI - 6, PJ + 9], [MI + 9, PJ + 9], [MI + 13, PJ + 6], [MI - 4, OY + NH - 5]] as const) PR(i, j, 'lantern');
  for (let k = 0; k < 9; k++) PR(bossAt.i - 1 + (k % 3), bossAt.j + 7 + Math.floor(k / 3), k % 2 ? 'h16plates' : 'h16deeds', k); // 집주인의 집 앞: 떼어 온 문패와 집문서 더미
  props.splice(props.length - 1, 0);
  // 층주의 방: 지도 동쪽 바깥에 따로 (문을 열면 그 안) — 바닥 24 × 17 · 뒤 벽과 왼쪽 벽
  const L = { i0: OX + NW + 48, j0: OY + 20, w: 24, d: 17 };
  for (let j = L.j0; j < L.j0 + L.d; j++) for (let i = L.i0; i < L.i0 + L.w; i++) set(i, j, 'cross');
  B(L.i0 - 1, L.j0 - 1, L.w + 1, 1, 120, { hk: 'h16room', n: 0 } as Partial<Building>); B(L.i0 - 1, L.j0, 1, L.d, 120, { hk: 'h16room', n: 1 } as Partial<Building>);
  for (const [i, j, w, d, n] of [[L.i0, L.j0, 3, 2, 2], [L.i0 + 16, L.j0, 4, 1, 3], [L.i0 + 21, L.j0 + 1, 2, 2, 4], [L.i0, L.j0 + 6, 2, 4, 5], [L.i0 + 5, L.j0, 6, 1, 6], [L.i0 + 1, L.j0 + 13, 2, 2, 4]] as const) B(i, j, w, d, [0, 0, 44, 60, 34, 40, 70][n], { hk: 'h16room', n } as Partial<Building>);
  const land = { i: L.i0 + 12, j: L.j0 + L.d - 3 }, out = { i: L.i0 + 12, j: L.j0 + L.d - 1 }, boss = { i: L.i0 + 11, j: L.j0 + 6 };
  // 악마가 나오는 자리: 골목 (수돗가 · 위층 길 곁은 빼고)
  const rest = { i: MI + 3, j: PJ + 6, r: 6 }, spawns: [number, number][] = [];
  for (let j = OY + 7; j < OY + NH - 1; j += 3) for (let i = OX + 1; i < OX + NW - 1; i += 4) { const a = i + Math.floor(rnd() * 3), b = j + Math.floor(rnd() * 2); if (!free(a, b) || props.some((q) => q.i === a && q.j === b)) continue; if (Math.max(Math.abs(a - rest.i), Math.abs(b - rest.j)) < 11 || Math.hypot(a - up.i, b - up.j) < 13 || houses.some((q) => q.role === 'mora' && Math.hypot(a - q.front[0], b - q.front[1]) < 6)) continue; if (rnd() < 0.62) spawns.push([a, b]); }
  const region = new Uint8Array(W * H); for (let j = L.j0 - 2; j < L.j0 + L.d + 2; j++) for (let i = L.i0 - 2; i < L.i0 + L.w + 2; i++) region[j * W + i] = 2;
  const souls = [[MI + 0, PJ + 4, 'sit', 1], [MI + 5, PJ + 8, 'stand', 2], [MI - 3, PJ + 7, 'lie', 0], [MI + 8, PJ + 3, 'sit', 3], [MI - 5, PJ + 10, 'stand', 1], [MI + 9, PJ + 10, 'lie', 2]].map(([i, j, pose, d]) => ({ i, j, pose, d })) as NonNullable<Zone['hell']>['souls'];
  const down = { i: MI + 2, j: OY + NH - 2 };
  memo = finalize({
    id: 'hell-16', W, H, tiles, buildings, props, lanes: [], door: { i: OX + 60, j: OY } /* 334차 돌벽 문 앞 (유황새에서 나오면 여기) */, spawn: { i: rest.i, j: rest.j + 3 }, shop: false,
    hell: { floor: 16, rest, up, down, boss, spawns, exit: 'gate', shape: 'square', souls, vendors: [], posts: [[MI - 1, OY - 1], [MI + 6, OY - 1]], villages: [rest], region,
      safes: [{ i: up.i, j: up.j + 1, r: 5, kind: 'stairUp' }, ...houses.filter((q) => q.role === 'mora').map((q) => ({ i: q.front[0], j: q.front[1] + 1, r: 2, kind: 'stoop' as const })), { i: OX + 60, j: OY + 1, r: 2, kind: 'crack' as const } /* 334차 돌벽 문 앞 */] /* 332차 모라의 문간: 악마도 밥 주는 사람 앞에서는 주먹을 내린다 */, staffOut: { i: MI, j: OY - 6 }, town: { houses, lair: L, land, out, poles, wires, pole: { i: MI + 3, j: OY - 4 } } },
  } as Omit<Zone, 'blocked'>);
  return memo;
}
