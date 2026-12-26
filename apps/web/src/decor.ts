// 거리 꾸밈 (지도 파일에 넣지 않고, 존을 불러올 때 위치마다 같은 결과가 나오게 만든다)
// 전봇대와 전선 · 산프라품 · 세워 둔 오토바이 · 가게 앞 화분 · 식당 앞 플라스틱 의자 · 노점 손수레 · 쓰레기통. 걸음을 막지 않는다
import { tileAt, buildingFront, type Zone, type Prop, type Building } from './zone.ts';
import { mainPoi, kindOf } from './names.ts';
import { barrierProps } from './barrier.ts';

export interface Decor { props: Prop[]; wires: [number, number, number, number][] }

const h01 = (a: number, b: number, c = 0) => {
  let h = (a * 374761393 + b * 668265263 + c * 1013904223) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

const made = new WeakMap<Zone, Decor>();
export function decorOf(z: Zone): Decor {
  const hit = made.get(z);
  if (hit) return hit;
  const props: Prop[] = [];
  const taken = new Set<number>();
  for (const p of z.props) for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) taken.add((p.j + dj) * z.W + p.i + di);
  const door = z.door;
  for (let dj = -3; dj <= 3; dj++) for (let di = -3; di <= 3; di++) taken.add((door.j + dj) * z.W + door.i + di); // 우주새 문 앞은 비워 둔다
  const put = (i: number, j: number, kind: Prop['kind'], o = 0, gap = 0) => {
    if (i < 1 || j < 1 || i >= z.W - 1 || j >= z.H - 1) return false;
    if (z.blocked[j * z.W + i]) return false;
    for (let dj = -gap; dj <= gap; dj++) for (let di = -gap; di <= gap; di++) if (taken.has((j + dj) * z.W + i + di)) return false;
    props.push({ i, j, kind, o });
    taken.add(j * z.W + i);
    return true;
  };
  // 160차 파리: 전선은 땅 밑 · 산프라품 · 오토바이 · 노점 · 플라스틱 의자 없음 (가로등 · 가로수 · 카페 탁자는 지도 소품)
  if (z.city === 'paris') { const d0 = { props, wires: [] }; made.set(z, d0); return d0; }
  if (z.city === 'dubai') { dubaiStreet(z, put); const d0 = { props, wires: [] }; made.set(z, d0); return d0; } // 230차 두바이: 전선은 땅 밑 — 보도의 가로등만 (야자 · 파라솔 · 선착장은 지도 소품)
  if (z.city === 'baba') return babaStreet(z, put, props); // 311차 바바오요: 전봇대와 엉킨 전선 · 오토바이 · 화분 (방콕 산프라품 · 수레 없이)
  if (z.city === 'nyc') { nycStreet(z, put); const d0 = { props, wires: [] }; made.set(z, d0); return d0; } // 187차 뉴욕: 전선은 땅 밑 — 소화전 · 철망 쓰레기통 · 신문함 · 노점 손수레 · 지하철 입구 // 길목 막기 담장도 없이 (광장 · 정원을 가로지르는 줄이 생겼다) — 걷는 범위만 지킨다
  const seoul = z.city === 'seoul', hk = z.city === 'hk'; // 113차 홍콩: 전선은 땅 밑 · 산프라품 · 오토바이 · 손수레 없음 (자딘스 크레센트 노점은 world가 따로)
  if (seoul) seoulStreet(z, put, taken);
  // 1) 전봇대: 차도에 붙은 보도를 따라 드문드문
  const poles: [number, number][] = [];
  for (let j = 1; j < z.H - 1; j++)
    for (let i = 1; i < z.W - 1; i++) {
      if (seoul) {
        // 57차: 강남 큰길은 전선이 땅 밑 — 전봇대는 뒷골목(소이)에만, 건물 벽에 붙여서
        if (tileAt(z, i, j) !== 'soi' || h01(i, j, 1) > 0.06) continue;
        const byWall = tileAt(z, i + 1, j) === 'block' || tileAt(z, i - 1, j) === 'block' || tileAt(z, i, j + 1) === 'block' || tileAt(z, i, j - 1) === 'block';
        if (!byWall) continue;
        if (poles.some(([a, b]) => Math.abs(a - i) + Math.abs(b - j) < 9)) continue;
        if (put(i, j, 'pole', 0, 0)) poles.push([i, j]);
        continue;
      }
      if (hk || tileAt(z, i, j) !== 'walk') continue;
      const byRoad = tileAt(z, i + 1, j) === 'road' || tileAt(z, i - 1, j) === 'road' || tileAt(z, i, j + 1) === 'road' || tileAt(z, i, j - 1) === 'road';
      if (!byRoad || h01(i, j, 1) > 0.11) continue;
      if (poles.some(([a, b]) => Math.abs(a - i) + Math.abs(b - j) < 7)) continue;
      if (put(i, j, 'pole', 0, 0)) poles.push([i, j]);
    }
  // 전선: 가까운 전봇대끼리 (5~12칸)
  const wires: [number, number, number, number][] = [];
  const byRow = new Map<number, [number, number][]>();
  for (const p of poles) { const k = Math.floor(p[1] / 16); (byRow.get(k) ?? byRow.set(k, []).get(k)!).push(p); }
  for (const [a, b] of poles) {
    let best: [number, number] | null = null, bd = 1e9;
    for (const k of [Math.floor(b / 16) - 1, Math.floor(b / 16), Math.floor(b / 16) + 1])
      for (const [c, d] of byRow.get(k) ?? []) {
        if (c + d <= a + b) continue;
        const dist = Math.hypot(c - a, d - b);
        if (dist >= 5 && dist <= 12 && dist < bd) { bd = dist; best = [c, d]; }
      }
    if (best) wires.push([a, b, best[0], best[1]]);
  }
  // 2) 건물 앞: 산프라품 · 오토바이 · 화분
  const front = (b: Building): [number, number, number, number] | null => {
    if (b.sign === 'right') return [b.i0 + b.w, b.j0, 0, 1]; // 앞 줄의 시작, 줄 방향
    if (b.sign === 'left') return [b.i0, b.j0 + b.d, 1, 0];
    return null;
  };
  z.buildings.forEach((b, k) => {
    const f = front(b);
    if (!f || b.cat === 'ujusae') return;
    const [fi, fj, si, sj] = f;
    const len = si ? b.w : b.d;
    const shop = !!mainPoi(b);
    const r1 = h01(b.i0, b.j0, 7), r2 = h01(b.j0, b.i0, 9), r3 = h01(k, b.i0, 11);
    // 산프라품: 건물 모서리 앞 (태국 건물 대부분이 하나씩 둔다 — 여기서는 열에 하나)
    if (r1 < 0.12 && !z.city) put(fi + (si ? 0 : 0), fj, 'spirit', 0, 1) || put(fi + si * (len - 1), fj + sj * (len - 1), 'spirit', 0, 1);
    if (!shop) return;
    if (seoul) { if (r3 < 0.22) put(fi + si * Math.max(0, len - 1) + (sj ? 1 : 0), fj + sj * Math.max(0, len - 1) + (si ? 1 : 0), 'kplanter', 0, 1); return; } // 57차: 강남 가게 앞은 화강석 화단만 (오토바이·플라스틱 의자 없이)
    // 오토바이: 가게 앞에 1~3대
    if (r2 < 0.35 && !hk) {
      const n = 1 + Math.floor(r3 * 3);
      for (let m = 0; m < n; m++) {
        // 171차: 천국의 지붕 빌딩 현관은 계단 입구 앞에 세우지 않는다 — 왼쪽 풀밭에 나란히
        if (b.cat === 'palace') { put(fi - 2 - (m >> 1), fj + 1 + (m & 1), 'moto', 1, 0); continue; }
        const t = Math.min(len - 1, 1 + m);
        put(fi + si * t + (sj ? 1 : 0), fj + sj * t + (si ? 1 : 0), 'moto', si ? 1 : 0, 0);
      }
    }
    // 화분
    if (r3 < 0.25) put(fi + si * Math.max(0, len - 1), fj + sj * Math.max(0, len - 1), 'plant', 0, 0);
    // 먹는 가게 앞: 빨간 플라스틱 의자와 쇠 탁자 (방콕 골목 식당의 바깥 자리) · 천국은 흰 대리석 탁자와 금빛 의자
    // 52차 후속: 문 바로 앞(가운데)이 아니라 가게 앞 모서리 쪽에 — 문을 막고 선 바리케이드처럼 보였다. 푸드코트는 양쪽 모서리에 두 벌
    const t = kindOf(b);
    if (['restaurant', 'fast_food', 'food_court', 'cafe', 'bar', 'pub'].includes(t) && (r2 > 0.4 || z.heavenGen)) {
      const set: Prop['kind'] = z.heavenGen ? 'hcafe' : 'stools';
      const at = (m: number) => put(fi + si * m + (sj ? 1 : 0), fj + sj * m + (si ? 1 : 0), set, si ? 0 : 1, 0);
      if (!at(0) && len > 4) at(len - 1);
      if (t === 'food_court' && len >= 6) at(len - 1);
    }
  });
  // 3) 노점 손수레: 유리 진열장·가스통 (양산 없이). 큰길 보도에 드문드문
  // 52차 후속: 차도에 붙은 보도에만 (장사꾼은 손님이 지나가는 길가에 선다) · 수레는 길과 나란히 · 서로 여덟 칸 넘게 떨어진다
  //   천국은 여기서 놓지 않는다 — 장사꾼 없이 들판 길에 덩그러니 서 있었다. 천사가 끄는 수레는 heavenworld에서 자리를 정해 둔다
  const carts: [number, number][] = [];
  if (!z.heavenGen && !seoul && !hk) for (let j = 1; j < z.H - 1; j++) // 57차: 강남엔 노점 수레 없이
    for (let i = 1; i < z.W - 1; i++) {
      if (tileAt(z, i, j) !== 'walk' || h01(i, j, 5) > 0.05) continue;
      const roadI = tileAt(z, i + 1, j) === 'road' || tileAt(z, i - 1, j) === 'road', roadJ = tileAt(z, i, j + 1) === 'road' || tileAt(z, i, j - 1) === 'road';
      if (!roadI && !roadJ) continue;
      if (carts.some(([a, b]) => Math.abs(a - i) + Math.abs(b - j) < 9)) continue;
      if (put(i, j, 'pushcart', roadI ? 1 : 0, 1)) carts.push([i, j]);
    }
  // 203차 방콕 가로수: 큰길 보도에 드문드문 (비나무 · 라차프륵 · 가끔 신목 보리수) — 서로 여덟 칸 넘게 · 전봇대 · 수레와 겹치지 않게
  if (!z.city && !z.heavenGen) {
    const trees: [number, number][] = [];
    const doorNear = new Set<number>(); // 204차: 문 앞 칸 곁엔 심지 않는다 (나무가 현관을 가린다)
    for (const b of z.buildings) { if (!b.sign && !mainPoi(b)) continue; const f = buildingFront(z, b); if (f) for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) doorNear.add((f[1] + dj) * z.W + f[0] + di); }
    for (let j = 2; j < z.H - 2; j++) for (let i = 2; i < z.W - 2; i++) {
      if (tileAt(z, i, j) !== 'walk' || h01(i, j, 41) > 0.06) continue;
      const byRoad = tileAt(z, i + 1, j) === 'road' || tileAt(z, i - 1, j) === 'road' || tileAt(z, i, j + 1) === 'road' || tileAt(z, i, j - 1) === 'road';
      if (!byRoad || doorNear.has(j * z.W + i) || trees.some(([a, b]) => Math.abs(a - i) + Math.abs(b - j) < 9)) continue;
      if (put(i, j, 'ctree' as Prop['kind'], 0, 2)) trees.push([i, j]);
    }
  }
  // 4) 쓰레기통: 보도 드문드문
  for (let j = 1; j < z.H - 1; j++)
    for (let i = 1; i < z.W - 1; i++) {
      if (tileAt(z, i, j) !== 'walk' || h01(i, j, 3) > (seoul ? 0.003 : 0.012)) continue;
      put(i, j, 'bin', 0, 2);
    }
  props.push(...barrierProps(z)); // 118차 길목 막기: 못 가는 곳의 경계에 담장 · 방호벽 · 화단
  const d = { props, wires };
  made.set(z, d);
  return d;
}

// ───────────────────────── 57차: 강남 거리 (테헤란로 사진 기준) ─────────────────────────
function seoulStreet(z: Zone, put: (i: number, j: number, kind: Prop['kind'], o?: number, gap?: number) => boolean, taken: Set<number>) {
  const T = (i: number, j: number) => tileAt(z, i, j);
  const isRoad = (i: number, j: number) => { const t = T(i, j); return t === 'road' || t === 'cross' || t === 'median'; };
  const block = (i: number, j: number) => { if (i >= 0 && j >= 0 && i < z.W && j < z.H) { z.blocked[j * z.W + i] = 1; taken.add(j * z.W + i); } };
  const nearCross = (i: number, j: number, r: number) => { for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (T(i + a, j + b) === 'cross') return true; return false; };
  // 1) 지하철 출입구: 역(구역 파일의 stations)마다 큰길 양쪽 보도에 넷 — 연석에서 두 칸 안쪽. axis j(강남대로처럼 세로 큰길)면 출입구도 세로로
  for (const st of z.stations ?? []) {
    let n = 0;
    for (const side of [-1, 1]) for (const off of [-15, 14]) {
      const vert = st.axis === 'j';
      // 큰길을 따라 off칸, 큰길을 가로질러 side 쪽으로 차도를 벗어난 곳
      let a = vert ? st.i : st.i + off, b = vert ? st.j + off : st.j;
      if (a < 2 || b < 2 || a >= z.W - 3 || b >= z.H - 3) { n++; continue; }
      let k = 0;
      while (isRoad(a, b) && k < 30) { if (vert) a += side; else b += side; k++; }
      if (vert) a += side * 2; else b += side * 2;
      const cells = vert ? [[a, b], [a, b + 1], [a + side, b], [a + side, b + 1]] : [[a, b], [a + 1, b], [a, b + side], [a + 1, b + side]];
      const ok = cells.every(([x, y]) => T(x, y) === 'walk');
      if (ok && put(a, b, 'kmetro', st.exits[n] + (vert ? 100 : 0), 0)) { if (vert) { block(a, b - 1); block(a, b + 1); } else { block(a - 1, b); block(a + 1, b); } } // o = 출구 번호 (+100 = 세로)
      n++;
    }
  }
  // 2) 큰길 연석: 은행나무 (5칸마다) · 가로등 (10칸마다) · 버스 쉼터 (70칸마다) · 건널목 앞 볼라드
  for (let j = 1; j < z.H - 1; j++) for (let i = 1; i < z.W - 1; i++) {
    if (T(i, j) !== 'walk') continue;
    const rj = isRoad(i, j + 1) ? 1 : isRoad(i, j - 1) ? -1 : 0;
    const ri = rj ? 0 : isRoad(i + 1, j) ? 1 : isRoad(i - 1, j) ? -1 : 0;
    if (!rj && !ri) continue;
    const run = rj ? i : j; // 연석을 따라가는 좌표
    if (nearCross(i, j, 1)) { if (run % 3 === 0 && !nearCross(i, j, 0)) put(i, j, 'kbollard', rj ? 0 : 1, 0); continue; }
    if (rj && run % 70 === 33 && [-1, 0, 1].every((d) => T(i + d, j) === 'walk' && isRoad(i + d, j + rj)) && !nearCross(i, j, 3)) {
      if (put(i, j, 'kbusstop', rj > 0 ? 0 : 1, 1)) { block(i - 1, j); block(i + 1, j); continue; }
    }
    if (run % 5 === 0 && !nearCross(i, j, 2)) { put(i, j, 'ktree', 0, 2); continue; } // 둘레 두 칸 안에 다른 나무가 없을 때만 (사거리 섬에 몰리지 않게)
    if (run % 10 === 7 && !nearCross(i, j, 2)) put(i, j, 'klamp', rj ? (rj > 0 ? 0 : 1) : ri > 0 ? 2 : 3, 0);
  }
  // 3) 빌딩 앞 공개공지: 화강석 화단 · 돌 벤치 (드문드문)
  for (let j = 1; j < z.H - 1; j++) for (let i = 1; i < z.W - 1; i++) {
    if (T(i, j) !== 'walk') continue;
    if (isRoad(i + 1, j) || isRoad(i - 1, j) || isRoad(i, j + 1) || isRoad(i, j - 1)) continue;
    const r = h01(i, j, 21);
    if (r < 0.014) put(i, j, 'kplanter', 0, 2);
    else if (r < 0.022) put(i, j, 'kbench', isRoad(i, j + 2) || isRoad(i, j - 2) ? 0 : 1, 2);
  }
}

/** 187차 뉴욕 거리: 차도에 붙은 보도를 따라 소화전 · 초록 철망 쓰레기통 · 신문함, 큰길가에 노점 손수레 몇 · 공원 남쪽 광장 모서리에 지하철 입구 둘 */
/** 230차 두바이: 찻길 가 보도를 따라 가는 기둥 가로등 (서로 넉넉히 떨어지게) — 노점 · 신문함 · 소화전은 없다 */
function dubaiStreet(z: Zone, put: (i: number, j: number, kind: Prop['kind'], o?: number, gap?: number) => boolean) {
  const byRoad = (i: number, j: number) => ['road', 'cross'].some((t) => tileAt(z, i + 1, j) === t || tileAt(z, i - 1, j) === t || tileAt(z, i, j + 1) === t || tileAt(z, i, j - 1) === t);
  for (let j = 2; j < z.H - 2; j++) for (let i = 2; i < z.W - 2; i++) {
    if (tileAt(z, i, j) !== 'walk' || !byRoad(i, j) || z.sand?.has(j * z.W + i)) continue;
    if (h01(i, j, 230) < 0.03) put(i, j, 'dxlamp' as Prop['kind'], 0, 5);
  }
}
function nycStreet(z: Zone, put: (i: number, j: number, kind: Prop['kind'], o?: number, gap?: number) => boolean) {
  const byRoad = (i: number, j: number) => ['road', 'soi', 'cross'].some((t) => tileAt(z, i + 1, j) === t || tileAt(z, i - 1, j) === t || tileAt(z, i, j + 1) === t || tileAt(z, i, j - 1) === t);
  const ny = z.ny;
  // 188차: 지하철 입구 둘 — 남쪽 광장(14번가) 끝 보도에서 서로 떨어진 두 곳 (먼저 놓아야 다른 소품에 자리를 뺏기지 않는다)
  if (ny) {
    const P = ny.park, cands: [number, number, number][] = [];
    for (let j = P.j0; j <= P.j1; j++) for (let i = P.i0 - 6; i <= P.i0 + 6; i++) if (tileAt(z, i, j) === 'walk' && byRoad(i, j)) cands.push([i, j, h01(i, j, 188)]);
    cands.sort((a, b) => a[2] - b[2]);
    const got: [number, number][] = [];
    for (const [i, j] of cands) { if (got.length >= 2) break; if (got.some(([a, b]) => Math.abs(a - i) + Math.abs(b - j) < 14)) continue; if (put(i, j, 'nysub' as Prop['kind'], 0, 1)) got.push([i, j]); }
  }
  // 198차: 핫도그 · 꿀땅콩 수레는 푸드트럭으로 바뀌었다 (zone.ts placeFoodTrucks — 찻길 가에 세운다)
  for (let j = 2; j < z.H - 2; j++) for (let i = 2; i < z.W - 2; i++) {
    if (tileAt(z, i, j) !== 'walk' || !byRoad(i, j)) continue;
    const h = h01(i, j, 187);
    if (h < 0.018) put(i, j, 'nyhyd' as Prop['kind'], 0, 3);
    else if (h < 0.034) put(i, j, 'nybin' as Prop['kind'], 0, 3);
    else if (h < 0.044) put(i, j, 'nynews' as Prop['kind'], 0, 2);
  }
}

// ───────────────────────── 311차 바바오요 거리: 전봇대마다 엉킨 전선 · 가게 앞 오토바이 · 화분 · 쓰레기통 ─────────────────────────
function babaStreet(z: Zone, put: (i: number, j: number, kind: Prop['kind'], o?: number, gap?: number) => boolean, props: Prop[]) {
  const T = (i: number, j: number) => tileAt(z, i, j), poles: [number, number][] = [];
  const doors = new Set<number>(); for (const b of z.buildings) { const f = buildingFront(z, b); if (f && (b.sign || mainPoi(b))) for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) doors.add((f[1] + dj) * z.W + f[0] + di); }
  for (let j = 1; j < z.H - 1; j++) for (let i = 1; i < z.W - 1; i++) {
    if (T(i, j) !== 'walk' || h01(i, j, 1) > 0.2 || doors.has(j * z.W + i)) continue;
    const byRoad = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => { const t = T(i + a, j + b); return t === 'road' || t === 'soi'; });
    if (!byRoad || poles.some(([a, b]) => Math.abs(a - i) + Math.abs(b - j) < 8)) continue;
    if (put(i, j, 'pole', 0, 0)) poles.push([i, j]);
  }
  const wires: [number, number, number, number][] = [];
  for (const [a, b] of poles) {
    const near = poles.filter(([c, d]) => c + d > a + b && Math.hypot(c - a, d - b) >= 5 && Math.hypot(c - a, d - b) <= 14).sort((p, q) => Math.hypot(p[0] - a, p[1] - b) - Math.hypot(q[0] - a, q[1] - b)).slice(0, 2);
    for (const [c, d] of near) wires.push([a, b, c, d]);
  }
  z.buildings.forEach((b, k) => {
    const f = buildingFront(z, b); if (!f || b.cat === 'ujusae' || !mainPoi(b) || (b as { lmk?: string }).lmk || (b as { inst?: string }).inst) return;
    const left = b.sign !== 'right', r2 = h01(b.j0, b.i0, 9), r3 = h01(k, b.i0, 11);
    if (r2 < 0.42) for (let m = 0; m < 1 + Math.floor(r3 * 3); m++) { const i = left ? f[0] + 2 + m : f[0] + 1, j = left ? f[1] + 1 : f[1] + 2 + m; if (!doors.has(j * z.W + i) && T(i, j) !== 'road') put(i, j, 'moto', left ? 1 : 0, 0); }
    if (r3 < 0.3) { const i = left ? f[0] - 2 : f[0], j = left ? f[1] : f[1] - 2; if (!doors.has(j * z.W + i)) put(i, j, 'plant', 0, 0); }
  });
  for (let j = 1; j < z.H - 1; j++) for (let i = 1; i < z.W - 1; i++) if (T(i, j) === 'walk' && h01(i, j, 3) < 0.009 && !doors.has(j * z.W + i)) put(i, j, 'bin', 0, 2);
  props.push(...barrierProps(z));
  const d = { props, wires };
  made.set(z, d);
  return d;
}
