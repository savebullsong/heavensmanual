/**
 * 277차 서울 명월빌딩 (유령 빌딩) — 층마다의 방 · 그 방의 가구 · 그을린 벽.
 * 같은 등각 좌표계(P(i, j, z)) — 보는 사람은 +i(오른쪽 아래) · +j(왼쪽 아래) 면을 본다 (furn120.ts 와 같다).
 * 실내 품질 규칙: 방 크기는 역할대로(로비 22×14 · 사무실 24×16 · 기록실 20×14) · 뒤 벽 · 왼쪽 벽에 그 층을 말하는 큰 물건
 *   (멈춘 승강기 · 서류함 줄 · 그을린 서가) · 빛 두 곳 이상(깜빡이는 형광등 · 초록 비상구 · 서윤의 스탠드) · 문 → 계단 길은 막지 않는다.
 */
import { finalize, TYPES, type Zone, type Furn, type InteriorInfo } from './zone.ts';
import type { FCtx } from './furn120.ts';
import type { InstMob } from './inst277.ts';

type Pt = [number, number];
const TI = { walk: TYPES.indexOf('walk'), block: TYPES.indexOf('block'), void: TYPES.indexOf('void') } as const;

/** 층마다 짜임 — 가구 · 원혼 자리 · 오르는 계단 앞 칸 · 서윤 자리 */
interface FloorPlan { W: number; H: number; furn: Furn[]; mobs: InstMob[]; up?: { i: number; j: number }; npc?: { i: number; j: number }; counter?: { i: number; j: number } }
function plan(floor: number): FloorPlan {
  const furn: Furn[] = [];
  const F = (i: number, j: number, w: number, d: number, h: number, kind: string, v = 0) => furn.push({ i, j, w, d, h, kind, v });
  if (floor === 0) {
    // 1층 로비: 뒤 벽 멈춘 승강기 둘(테이프) · 오른쪽 뒤 계단실(초록 비상구) · 왼쪽 벽 우편함 · 게시판 · 관리실 창구 · 기다리는 의자 · 무너진 천장 · 그을음
    const W = 22, H = 14;
    F(6, 1, 6, 1, 100, 'ghelev'); F(6, 2, 6, 1, 1, 'ghtape');
    F(16, 1, 4, 2, 96, 'ghstair', 0);
    F(1, 3, 1, 3, 54, 'poboxes'); F(1, 7, 1, 2, 62, 'ghboard', 0);
    F(3, 3, 4, 1, 26, 'counter', 3); F(4, 2, 1, 1, 14, 'chair');
    F(6, 8, 3, 1, 12, 'bench'); F(13, 8, 3, 1, 12, 'bench');
    F(9, 5, 2, 2, 10, 'ghdebris', 0); F(12, 4, 3, 3, 1, 'ghscorch', 0); F(4, 10, 2, 1, 1, 'ghpapers', 0); F(15, 10, 2, 1, 1, 'ghpapers', 1);
    F(2, 11, 1, 1, 30, 'ghplant'); F(19, 10, 1, 1, 30, 'ghplant', 1);
    F(11, 6, 1, 1, 1, 'ghtube', 0); F(5, 6, 1, 1, 1, 'ghtube', 1); F(17, 8, 1, 1, 1, 'ghtube', 2);
    return { W, H, furn, up: { i: 18, j: 3 }, mobs: [
      { id: 'f0s1', key: 'ghShadow', i: 8, j: 10 }, { id: 'f0s2', key: 'ghShadow', i: 16, j: 6 },
      { id: 'f0g1', key: 'ghGuard', i: 5, j: 5 }, { id: 'f0g2', key: 'ghGuard', i: 14, j: 10 },
    ] };
  }
  if (floor === 1) {
    // 2층 사무실: 뒤 벽 서류함 줄 · 게시판 · 오른쪽 뒤 계단실 · 칸막이 책상 두 줄 · 오른쪽 부장 자리 · 정수기 · 흩어진 서류 · 그을음
    const W = 24, H = 16;
    for (let i = 2; i <= 8; i++) F(i, 1, 1, 1, 56, 'ghfile', i);
    F(10, 1, 2, 1, 62, 'ghboard', 1);
    F(18, 1, 4, 2, 96, 'ghstair', 0);
    for (const jj of [5, 9]) for (const i0 of [3, 7, 11]) { F(i0, jj, 2, 1, 22, 'ghdesk', i0 + jj); F(i0 + 2, jj - 1, 1, 2, 44, 'ghpart', i0); F(i0 + 1, jj + 1, 1, 1, 14, 'chair'); }
    F(16, 7, 3, 2, 26, 'ghdesk', 9); for (const jj of [6, 7, 8]) F(21, jj, 1, 1, 56, 'ghfile', jj + 1);
    F(1, 4, 1, 1, 40, 'cooler'); F(1, 12, 1, 1, 30, 'ghplant', 2);
    F(6, 7, 2, 1, 1, 'ghpapers', 2); F(14, 12, 3, 1, 1, 'ghpapers', 3); F(3, 12, 2, 1, 1, 'ghpapers', 4);
    F(17, 11, 3, 2, 1, 'ghscorch', 1); F(8, 11, 2, 2, 10, 'ghdebris', 1);
    F(6, 3, 1, 1, 1, 'ghtube', 3); F(13, 7, 1, 1, 1, 'ghtube', 4); F(19, 10, 1, 1, 1, 'ghtube', 5);
    F(11, 13, 3, 2, 1, 'ghstair', 1);
    return { W, H, furn, up: { i: 20, j: 3 }, mobs: [
      { id: 'f1p1', key: 'ghPaper', i: 4, j: 7 }, { id: 'f1p2', key: 'ghPaper', i: 12, j: 11 }, { id: 'f1p3', key: 'ghPaper', i: 20, j: 8 },
      { id: 'f1w1', key: 'ghWorker', i: 8, j: 3 }, { id: 'f1w2', key: 'ghWorker', i: 15, j: 12 }, { id: 'f1s1', key: 'ghShadow', i: 19, j: 5 },
    ] };
  }
  // 3층 기록실: 뒤 벽 그을린 서가 · 금고 · 기록 선반 줄 · 서윤의 책상과 스탠드 · 짙은 그을음 · 무너진 천장
  const W = 20, H = 14;
  F(2, 1, 6, 1, 90, 'ghrack', 0); F(9, 1, 1, 1, 56, 'ghfile', 3); F(10, 1, 1, 1, 56, 'ghfile', 4); F(15, 1, 2, 1, 40, 'safe');
  F(2, 4, 5, 1, 50, 'ghrack', 1); F(2, 7, 5, 1, 50, 'ghrack', 2); F(9, 4, 4, 1, 50, 'ghrack', 3);
  F(12, 8, 2, 1, 22, 'ghdesk', 2); F(14, 8, 1, 1, 34, 'lamp');
  F(3, 9, 4, 2, 1, 'ghscorch', 2); F(8, 6, 3, 3, 1, 'ghscorch', 3); F(15, 4, 3, 2, 1, 'ghscorch', 4);
  F(16, 10, 2, 2, 10, 'ghdebris', 2); F(7, 10, 1, 1, 10, 'ghdebris', 3);
  F(5, 11, 2, 1, 1, 'ghpapers', 5);
  F(10, 6, 1, 1, 1, 'ghtube', 6); F(4, 9, 1, 1, 1, 'ghtube', 7);
  F(9, 11, 3, 2, 1, 'ghstair', 1);
  return { W, H, furn, npc: { i: 13, j: 7 }, counter: { i: 13, j: 9 }, mobs: [
    { id: 'f2w1', key: 'ghWorker', i: 4, j: 6 }, { id: 'f2w2', key: 'ghWorker', i: 11, j: 6 }, { id: 'f2p1', key: 'ghPaper', i: 6, j: 10 },
    { id: 'f2m', key: 'ghManager', i: 16, j: 7 },
  ] };
}

/**
 * 278차: 인스턴스는 들판보다 적대가 많아야 한다 — 손으로 둔 자리(층의 얼굴) 위에 빈 칸마다 더 채운다.
 * 자리는 층마다 늘 같다(장부의 id와 맞는다): 가구 · 문 앞 3칸 · 오르는 계단 · 서윤 곁은 비우고, 서로 두 칸 넘게 띄운다.
 */
const PACK: Record<number, { n: number; keys: InstMob['key'][] }> = {
  0: { n: 10, keys: ['ghShadow', 'ghGuard', 'ghShadow', 'ghShadow', 'ghGuard'] },
  1: { n: 14, keys: ['ghPaper', 'ghWorker', 'ghShadow', 'ghPaper', 'ghWorker', 'ghShadow'] },
  2: { n: 10, keys: ['ghWorker', 'ghPaper', 'ghGuard', 'ghShadow'] },
};
function packed(floor: number): FloorPlan {
  const p = plan(floor), want = PACK[floor] ?? { n: p.mobs.length, keys: ['ghShadow'] };
  if (p.mobs.length >= want.n) return p;
  const { W, H } = p, exit = { i: Math.floor(W / 2), j: H - 2 };
  const busy = new Uint8Array(W * H);
  for (const f of p.furn) for (let j = Math.max(0, f.j - (f.h > 2 ? 1 : 0)); j < Math.min(H, f.j + f.d + (f.h > 2 ? 1 : 0)); j++) for (let i = f.i; i < Math.min(W, f.i + f.w); i++) busy[j * W + i] = 1;
  const keep = [exit, p.up, p.npc, p.counter].filter(Boolean) as { i: number; j: number }[];
  const mobs = [...p.mobs];
  let sd = 7919 + floor * 104729;
  const rr = () => { sd = (sd * 48271) % 2147483647; return sd / 2147483647; };
  const cand: Pt[] = [];
  for (let j = 2; j < H - 2; j++) for (let i = 2; i < W - 2; i++) if (!busy[j * W + i]) cand.push([i, j]);
  for (let k = cand.length - 1; k > 0; k--) { const r = Math.floor(rr() * (k + 1)); [cand[k], cand[r]] = [cand[r], cand[k]]; }
  let n = 0;
  for (const [i, j] of cand) {
    if (mobs.length >= want.n) break;
    if (Math.hypot(i - exit.i, j - exit.j) < 3.5) continue;
    if (keep.some((q) => Math.abs(q.i - i) <= 1 && Math.abs(q.j - j) <= 1)) continue;
    if (mobs.some((m) => Math.hypot(m.i - i, m.j - j) < 2.2)) continue;
    mobs.push({ id: `f${floor}x${n + 1}`, key: want.keys[n % want.keys.length], i, j }); n++;
  }
  return { ...p, mobs };
}

/** 원혼 자리 (층마다 · 장부와 맞춘다) */
/** 303차: 원혼의 한 대 — 사람 패거리의 두 배 넘게 아파 한 층도 못 버티던 것 (진짜로 싸워 본 값에 맞춤) */
export const GHOST_DMG = 0.55;
export function ghostMobs(floor: number): InstMob[] { return packed(floor).mobs; }

/** 277차: 명월빌딩의 한 층 — 1층은 거리로 나가는 문, 2 · 3층은 앞 가장자리의 내려가는 계단이 '문'이다 */
export function ghostFloorZone(floor: number, name: string, from: { b: number; out: { i: number; j: number } }, killed: Record<string, number>, npcOn: boolean): Zone {
  const p = packed(floor), { W, H } = p;
  const tiles = new Uint8Array(W * H);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) tiles[j * W + i] = i === 0 || j === 0 ? TI.block : i === W - 1 || j === H - 1 ? TI.void : TI.walk;
  for (const f of p.furn) if (f.h > 2) for (let j = f.j; j < f.j + f.d; j++) for (let i = f.i; i < f.i + f.w; i++) tiles[j * W + i] = TI.block;
  const mid = Math.floor(W / 2), exit = { i: mid, j: H - 2 };
  tiles[exit.j * W + exit.i] = TI.walk;
  const info: InteriorInfo = {
    kind: 'ghost', rest: false, name, floor: 'ruin', wall: '#5e5b54', trim: '#34322e',
    exit, furn: p.furn, from, seats: [],
    clerk: npcOn && p.npc ? p.npc : undefined, counter: npcOn && p.counter ? p.counter : undefined,
    inst: { id: 'seoulGhost', floor, up: p.up, npc: p.npc, mobs: p.mobs.filter((m) => !killed[m.id]).map((m) => ({ id: m.id, key: m.key, i: m.i, j: m.j })) },
  } as InteriorInfo;
  return finalize({ id: `in-ghost-${floor}`, W, H, tiles, buildings: [], props: [], lanes: [], door: exit, spawn: { i: exit.i, j: exit.j - 1 }, interior: info });
}

/** 가구가 h보다 위로 그리는 높이 (캔버스 여유) */
export const EXTRA277: Record<string, number> = { ghdesk: 20, ghpart: 4, ghelev: 6, ghstair: 26, ghtube: 100, ghboard: 4, ghfile: 6, ghrack: 6, ghplant: 10, ghdebris: 14 };

/** 277차 가구 */
export function drawFurn277(kind: string, c: FCtx): boolean {
  const { g, P, poly, box, B3, i, j, i1, j1, h, v, night } = c;
  const quadY = (yy: number, x0: number, x2: number, z0: number, z1: number, col: string, a = 1) => poly([P(x0, yy, z0), P(x2, yy, z0), P(x2, yy, z1), P(x0, yy, z1)], col, a);
  const quadX = (xx: number, y0: number, y2: number, z0: number, z1: number, col: string, a = 1) => poly([P(xx, y0, z0), P(xx, y2, z0), P(xx, y2, z1), P(xx, y0, z1)], col, a);
  const flat = (x0: number, y0: number, x2: number, y2: number, col: string, a = 1, z = 0.4) => poly([P(x0, y0, z), P(x2, y0, z), P(x2, y2, z), P(x0, y2, z)], col, a);
  let sd = 9 + v * 131 + i * 17 + j * 29;
  const rr = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  /** 부드러운 빛 (가운데가 밝고 가장자리로 사라진다 · 바닥 빛은 납작한 타원) */
  const glow = (pt: Pt, r: number, col: string, a: number, ry = 0.5) => { g.save(); g.translate(pt[0], pt[1]); g.scale(1, ry); const gr = g.createRadialGradient(0, 0, 0, 0, 0, r); gr.addColorStop(0, col); gr.addColorStop(0.45, col.replace(/[\d.]+\)$/, '0.35)')); gr.addColorStop(1, col.replace(/[\d.]+\)$/, '0)')); g.globalAlpha = a; g.globalCompositeOperation = 'lighter'; g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill(); g.restore(); };
  switch (kind) {
    case 'ghelev': {
      // 멈춘 승강기 둘: 뒤 벽에서 튀어나온 콘크리트 몸 · 긁힌 철문(하나는 반쯤 열려 깜깜한 승강로) · 꺼진 층 표시 · 노랑 검정 테이프 X · 그을음
      const yF = j + 0.42;
      box(i, j, i1, yF, 0, h, '#6a6862', '#5a5852', '#4a4842');
      const ops: [number, number][] = [[i + 0.5, i + 2.6], [i1 - 2.6, i1 - 0.5]];
      ops.forEach(([x0, x2], n) => {
        quadY(yF + 0.01, x0 - 0.12, x2 + 0.12, 0, 72, '#3a3a38'); // 문틀
        const xm = (x0 + x2) / 2;
        if (n === 0) {
          quadY(yF + 0.02, x0, xm - 0.01, 0, 68, '#8a8e90'); quadY(yF + 0.02, xm + 0.01, x2, 0, 68, '#82868a');
          for (let q = 1; q < 6; q++) { const xx = x0 + ((x2 - x0) * q) / 6; quadY(yF + 0.025, xx, xx + 0.015, 4, 64, '#9ea2a4', 0.6); }
          quadY(yF + 0.025, x0 + 0.3, x0 + 0.9, 22, 26, '#5a3a2a', 0.7); // 긁힌 자국 · 녹
          // 테이프 X
          for (const [a0, a1] of [[0, 1], [1, 0]] as const) { const pts: Pt[] = [P(x0 - 0.05, yF + 0.04, 8 + a0 * 54), P(x2 + 0.05, yF + 0.04, 8 + a1 * 54), P(x2 + 0.05, yF + 0.04, 13 + a1 * 54), P(x0 - 0.05, yF + 0.04, 13 + a0 * 54)]; poly(pts, '#e8c42a'); for (let q = 0; q < 6; q++) { const t0 = q / 6 + 0.04, t1 = t0 + 0.07, lerp = (a: number, b: number, t: number) => a + (b - a) * t; poly([P(lerp(x0, x2, t0), yF + 0.045, lerp(8 + a0 * 54, 8 + a1 * 54, t0)), P(lerp(x0, x2, t1), yF + 0.045, lerp(8 + a0 * 54, 8 + a1 * 54, t1)), P(lerp(x0, x2, t1), yF + 0.045, lerp(13 + a0 * 54, 13 + a1 * 54, t1)), P(lerp(x0, x2, t0), yF + 0.045, lerp(13 + a0 * 54, 13 + a1 * 54, t0))], '#1a1814'); } }
        } else {
          // 반쯤 열린 문: 왼짝은 밀려 있고 가운데는 깜깜한 승강로 · 아래 틈으로 새는 희미한 빛
          quadY(yF + 0.02, x0, x0 + 0.55, 0, 68, '#868a8e'); quadY(yF + 0.02, x2 - 0.55, x2, 0, 68, '#7e8286');
          quadY(yF + 0.015, x0 + 0.55, x2 - 0.55, 0, 68, '#060608');
          quadY(yF + 0.016, x0 + 0.55, x2 - 0.55, 0, 6, '#3a4a40', 0.55);
          for (let q = 0; q < 3; q++) quadY(yF + 0.017, x0 + 0.7 + q * 0.25, x0 + 0.72 + q * 0.25, 20, 60, '#2a2a2c', 0.8); // 승강로 케이블
        }
        quadY(yF + 0.02, xm - 0.35, xm + 0.35, 80, 90, '#141414'); quadY(yF + 0.025, xm - 0.08, xm + 0.08, 83, 87, '#5a1a1a'); // 꺼진 층 표시
      });
      // 부르는 단추 · 그을음
      { const xb = (ops[0][1] + ops[1][0]) / 2; quadY(yF + 0.02, xb - 0.1, xb + 0.1, 30, 44, '#8a8a84'); quadY(yF + 0.025, xb - 0.04, xb + 0.04, 34, 38, '#3a3a36'); }
      for (let q = 0; q < 5; q++) { const x = i + rr() * (i1 - i - 1), wdt = 0.6 + rr() * 1.2; quadY(yF + 0.03, x, x + wdt, h - 30 - rr() * 30, h, '#0a0806', 0.25); }
      box(i - 0.05, j, i1 + 0.05, yF + 0.06, h - 6, h, '#4a4842', '#3a3834', '#2e2c28');
      break;
    }
    case 'ghtape': {
      // 떨어진 출입 금지 테이프 (바닥)
      for (let k = 0; k < 2; k++) { const y0 = j + 0.3 + k * 0.35, x0 = i + 0.2 + k * 0.6; poly([P(x0, y0, 0.5), P(i1 - 0.3, y0 + 0.08, 0.5), P(i1 - 0.3, y0 + 0.2, 0.5), P(x0, y0 + 0.12, 0.5)], '#e8c42a'); for (let x = x0 + 0.1; x < i1 - 0.4; x += 0.45) poly([P(x, y0 + 0.01, 0.6), P(x + 0.18, y0 + 0.03, 0.6), P(x + 0.18, y0 + 0.15, 0.6), P(x, y0 + 0.13, 0.6)], '#1a1814'); }
      break;
    }
    case 'ghstair': {
      if (v === 1) {
        // 내려가는 계단: 바닥에 뚫린 계단 구멍 (아래로 갈수록 어둡다) · 양옆 난간 기둥 · 층 글씨는 world 가 붙인다
        flat(i, j, i1, j1, '#141210', 1, 0.2);
        for (let s = 0; s < 6; s++) { const y0 = j + 0.15 + s * 0.3, z = -4 - s * 7; const col = ['#5a5650', '#4e4a44', '#423e3a', '#36322e', '#2a2724', '#1e1c1a'][s]; poly([P(i + 0.25, y0, z), P(i1 - 0.25, y0, z), P(i1 - 0.25, y0 + 0.3, z), P(i + 0.25, y0 + 0.3, z)], col); poly([P(i + 0.25, y0 + 0.3, z), P(i1 - 0.25, y0 + 0.3, z), P(i1 - 0.25, y0 + 0.3, z - 7), P(i + 0.25, y0 + 0.3, z - 7)], '#100e0c'); }
        for (const x of [i + 0.15, i1 - 0.15]) { B3(x - 0.05, j + 0.1, x + 0.05, j + 0.2, 0, 30, '#6a6a66'); B3(x - 0.05, j1 - 0.2, x + 0.05, j1 - 0.1, 0, 30, '#6a6a66'); box(x - 0.04, j + 0.1, x + 0.04, j1 - 0.1, 28, 31, '#8a8a84', '#6a6a66', '#5a5a56'); }
        break;
      }
      // 오르는 계단실: 콘크리트 옆벽 · 위로 올라가는 계단(앞 → 뒤) · 쇠 난간 · 초록 비상구 등 (바닥에 번지는 빛)
      box(i, j, i + 0.25, j1, 0, h, '#6a6862', '#5a5852', '#4a4842');
      box(i1 - 0.25, j, i1, j1, 0, h, '#6a6862', '#5a5852', '#4a4842');
      quadY(j + 0.05, i + 0.25, i1 - 0.25, 0, h, '#2a2826');
      const n = 8, dep = (j1 - j - 0.1) / n;
      for (let s = n - 1; s >= 0; s--) { const y2 = j1 - s * dep, y0 = y2 - dep, z1 = (s + 1) * 10; box(i + 0.25, y0, i1 - 0.25, y2, 0, z1, '#8a8680', '#6e6a64', '#5a5650'); } // 289차: 뒤(높은 단)부터 그린다 — 앞에서부터 그려 높은 뒷단의 앞면이 낮은 단을 덮어 계단이 판자 벽처럼 보이던 것
      for (let s = 0; s < n; s += 2) { const yy = j1 - s * dep - dep / 2; B3(i1 - 0.5, yy - 0.04, i1 - 0.42, yy + 0.04, (s + 1) * 10, (s + 1) * 10 + 26, '#3a3a38'); }
      poly([P(i1 - 0.46, j1 - dep / 2, 36), P(i1 - 0.46, j + dep * 1.5, n * 10 + 26), P(i1 - 0.46, j + dep * 1.5, n * 10 + 29), P(i1 - 0.46, j1 - dep / 2, 39)], '#5a5a56');
      // 비상구 등 (뒤 벽 위)
      const ex = (i + i1) / 2;
      quadY(j + 0.06, ex - 0.55, ex + 0.55, h - 18, h - 4, '#1a8a4a'); quadY(j + 0.065, ex - 0.48, ex + 0.48, h - 16, h - 6, '#3ae08a');
      { const [cx, cy] = P(ex - 0.2, j + 0.07, h - 11); g.fillStyle = '#e8fff0'; g.fillRect(Math.round(cx) - 1, Math.round(cy) - 3, 2, 3); g.fillRect(Math.round(cx) - 2, Math.round(cy), 4, 1); const [ax, ay] = P(ex + 0.2, j + 0.07, h - 11); g.fillRect(Math.round(ax) - 3, Math.round(ay) - 1, 6, 2); }
      glow(P(ex, j + 0.3, h - 11), 34, 'rgba(80,255,150,0.9)', night ? 0.55 : 0.35);
      glow(P(ex, j1 + 0.6, 0), 56, 'rgba(60,200,120,0.9)', 0.14);
      break;
    }
    case 'ghboard': {
      // 게시판: 코르크 판 · 누렇게 바랜 공지 · 야근 기록부 한 장 (v1 은 뒤 벽, v0 은 왼쪽 벽)
      if (v === 1) {
        box(i, j, i1, j + 0.15, 18, h, '#5a4028', '#4a3420', '#3a2818');
        quadY(j + 0.16, i + 0.1, i1 - 0.1, 22, h - 4, '#8a6a42');
        for (let q = 0; q < 6; q++) { const x = i + 0.2 + (q % 3) * 0.55, z = 26 + Math.floor(q / 3) * 16 + rr() * 4; quadY(j + 0.17, x, x + 0.4, z, z + 12, q === 4 ? '#e8e0c0' : ['#d8ccaa', '#c8bc98', '#e0d4b0'][q % 3]); quadY(j + 0.175, x + 0.17, x + 0.23, z + 10, z + 12, '#b8282a'); }
      } else {
        box(i, j, i + 0.15, j1, 18, h, '#5a4028', '#4a3420', '#3a2818');
        quadX(i + 0.16, j + 0.1, j1 - 0.1, 22, h - 4, '#8a6a42');
        for (let q = 0; q < 6; q++) { const y = j + 0.2 + (q % 3) * 0.55, z = 26 + Math.floor(q / 3) * 16 + rr() * 4; quadX(i + 0.17, y, y + 0.4, z, z + 12, ['#d8ccaa', '#c8bc98', '#e0d4b0'][q % 3]); quadX(i + 0.175, y + 0.17, y + 0.23, z + 10, z + 12, '#b8282a'); }
      }
      break;
    }
    case 'ghdebris': {
      // 무너진 천장 판 · 휜 배관 · 먼지 더미
      flat(i + 0.05, j + 0.1, i1 - 0.1, j1 - 0.05, '#2a2826', 0.5);
      for (let q = 0; q < 4; q++) { const x0 = i + 0.1 + rr() * (i1 - i - 1), y0 = j + 0.1 + rr() * (j1 - j - 0.9), zA = rr() * 6, zB = 2 + rr() * 10; poly([P(x0, y0, zA), P(x0 + 0.8, y0 + 0.1, zB), P(x0 + 0.7, y0 + 0.7, zB - 2), P(x0 - 0.1, y0 + 0.6, zA)], ['#b8b4ac', '#a8a49c', '#c4c0b8'][q % 3]); poly([P(x0 - 0.1, y0 + 0.6, zA), P(x0 + 0.7, y0 + 0.7, zB - 2), P(x0 + 0.7, y0 + 0.7, zB - 4), P(x0 - 0.1, y0 + 0.6, zA - 2)], '#6a665e'); }
      { const pts: Pt[] = [P(i + 0.2, j1 - 0.3, 3), P(i + 0.9, j + 0.6, 9), P(i1 - 0.2, j + 0.3, 18)]; g.strokeStyle = '#5a5a5c'; g.lineWidth = 3; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); g.quadraticCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1]); g.stroke(); g.strokeStyle = '#8a8a8c'; g.lineWidth = 1; g.stroke(); }
      for (let q = 0; q < 18; q++) { const [x, y] = P(i + rr() * (i1 - i), j + rr() * (j1 - j), 0.5); g.fillStyle = rr() < 0.5 ? '#8a8680' : '#4a4640'; g.fillRect(Math.round(x), Math.round(y), 2, 1); }
      break;
    }
    case 'ghscorch': {
      // 바닥 그을음: 가장자리가 들쭉날쭉한 검은 자국 · 가운데는 더 짙게 · 탄 종이 조각
      const cx = (i + i1) / 2, cy = (j + j1) / 2, rx = (i1 - i) / 2, ry = (j1 - j) / 2;
      for (let layer = 0; layer < 3; layer++) { const s = 1 - layer * 0.28, pts: Pt[] = []; for (let n = 0; n < 18; n++) { const a = (n / 18) * Math.PI * 2, k = s * (0.75 + rr() * 0.3); pts.push(P(cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k, 0.3)); } poly(pts, '#0a0806', 0.3 + layer * 0.2); }
      for (let q = 0; q < 6; q++) { const x = cx + (rr() - 0.5) * rx * 1.4, y = cy + (rr() - 0.5) * ry * 1.4; poly([P(x, y, 0.5), P(x + 0.2, y + 0.05, 0.5), P(x + 0.15, y + 0.18, 0.5), P(x - 0.02, y + 0.12, 0.5)], rr() < 0.5 ? '#3a2a1a' : '#5a4a3a', 0.8); }
      break;
    }
    case 'ghpapers': {
      // 흩어진 서류 (누렇게 바랜 종이 · 몇 장은 가장자리가 탔다)
      for (let q = 0; q < 7; q++) { const x = i + rr() * (i1 - i - 0.4), y = j + rr() * (j1 - j - 0.3), a = rr() * 0.3; poly([P(x, y, 0.5 + q * 0.05), P(x + 0.34, y + a * 0.2, 0.5 + q * 0.05), P(x + 0.3 + a * 0.2, y + 0.28, 0.5 + q * 0.05), P(x - 0.04, y + 0.26, 0.5 + q * 0.05)], ['#e8e0c8', '#d8ccaa', '#f0ead8', '#c8bc98'][q % 4]); if (q % 3 === 0) poly([P(x + 0.24, y + 0.18, 0.6 + q * 0.05), P(x + 0.32, y + 0.2, 0.6 + q * 0.05), P(x + 0.3, y + 0.28, 0.6 + q * 0.05), P(x + 0.2, y + 0.26, 0.6 + q * 0.05)], '#3a2a1a', 0.8); for (let l = 0; l < 3; l++) poly([P(x + 0.05, y + 0.06 + l * 0.06, 0.7 + q * 0.05), P(x + 0.26, y + 0.07 + l * 0.06, 0.7 + q * 0.05), P(x + 0.26, y + 0.08 + l * 0.06, 0.7 + q * 0.05), P(x + 0.05, y + 0.07 + l * 0.06, 0.7 + q * 0.05)], '#8a8270', 0.6); }
      break;
    }
    case 'ghtube': {
      // 깜빡이는 형광등: 천장에서 늘어진 사슬 · 금 간 형광관(한쪽 끝만 빛) · 바닥에 번지는 차가운 빛 (world 가 깜빡임을 얹는다)
      const cx = i + 0.5, cy = j + 0.5, zT = 92 + (v % 3) * 2, tilt = v % 2 ? 4 : -3;
      glow(P(cx, cy, 0), 78, 'rgba(160,215,200,0.9)', night ? 0.26 : 0.16);
      g.strokeStyle = '#3a3a3a'; g.lineWidth = 1;
      for (const dx of [-0.35, 0.35]) { const [a1, b1] = P(cx + dx, cy, 100), [a2, b2] = P(cx + dx, cy, zT + (dx > 0 ? tilt : 0)); g.beginPath(); g.moveTo(a1, b1); g.lineTo(a2, b2); g.stroke(); }
      const [x1, y1] = P(cx - 0.45, cy, zT), [x2, y2] = P(cx + 0.45, cy, zT + tilt);
      g.strokeStyle = '#d8dcd8'; g.lineWidth = 3; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
      g.strokeStyle = '#f4fff8'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x1, y1); g.lineTo((x1 + x2) / 2, (y1 + y2) / 2); g.stroke();
      glow([x1 + (x2 - x1) * 0.25, y1 + (y2 - y1) * 0.25], 16, 'rgba(220,255,240,0.95)', 0.6, 0.7);
      break;
    }
    case 'ghplant': {
      // 말라 죽은 화분: 금 간 흙 · 갈색 줄기 · 떨어진 잎
      B3(i + 0.25, j + 0.25, i1 - 0.25, j1 - 0.25, 0, 14, '#8a5a3a');
      flat(i + 0.3, j + 0.3, i1 - 0.3, j1 - 0.3, '#3a2a1a', 1, 14.2);
      g.strokeStyle = '#6a5034'; g.lineWidth = 1.5;
      for (let q = 0; q < 4; q++) { const [a0, b0] = P(i + 0.45 + q * 0.04, j + 0.5, 14), [a1, b1] = P(i + 0.3 + rr() * 0.4, j + 0.3 + rr() * 0.4, 30 + rr() * 12); g.beginPath(); g.moveTo(a0, b0); g.quadraticCurveTo((a0 + a1) / 2 + (rr() - 0.5) * 10, (b0 + b1) / 2, a1, b1); g.stroke(); }
      for (let q = 0; q < 5; q++) { const [x, y] = P(i + rr(), j + rr(), 0.5); g.fillStyle = '#7a5a2a'; g.fillRect(Math.round(x), Math.round(y), 3, 1); }
      break;
    }
    case 'ghfile': {
      // 쇠 서류함: 서랍 넷 · 손잡이 · 하나는 반쯤 열려 서류가 삐져나옴 · 위는 그을렸다
      B3(i + 0.1, j + 0.15, i1 - 0.1, j1 - 0.05, 0, h, '#7a7e80');
      for (let q = 0; q < 4; q++) { const z0 = 4 + q * 13; quadY(j1 - 0.04, i + 0.16, i1 - 0.16, z0, z0 + 11, '#8a8e90'); quadY(j1 - 0.035, i + 0.4, i1 - 0.4, z0 + 7, z0 + 8, '#4a4c4e'); }
      if (v % 3 === 1) { box(i + 0.16, j1 - 0.04, i1 - 0.16, j1 + 0.28, 30, 41, '#8a8e90', '#7a7e80', '#6a6e70'); for (let q = 0; q < 3; q++) quadY(j1 + 0.1 + q * 0.05, i + 0.22, i1 - 0.22, 41, 46 + q, '#e0d8c0'); }
      flat(i + 0.1, j + 0.15, i1 - 0.1, j1 - 0.05, '#1a1410', 0.5, h + 0.2);
      break;
    }
    case 'ghrack': {
      // 그을린 기록 서가: 쇠 기둥 · 선반 넷 · 상자와 장부(일부는 숯) · 위로 갈수록 검다
      const y0 = j + 0.15, y2 = j1 - 0.1;
      for (const x of [i + 0.05, i1 - 0.12]) B3(x, y0, x + 0.07, y2, 0, h, '#4a4a48');
      for (let s = 0; s < 4; s++) {
        const z = 4 + s * ((h - 8) / 4);
        box(i + 0.05, y0, i1 - 0.05, y2, z, z + 2, '#5a5a58', '#4a4a48', '#3a3a38');
        for (let x = i + 0.15; x < i1 - 0.3; x += 0.42 + rr() * 0.2) {
          const burnt = rr() < 0.15 + s * 0.12, hh = 7 + rr() * 5;
          if (rr() < 0.12) continue;
          const col = burnt ? '#1e1a16' : ['#b89a6a', '#a8885a', '#c8aa7a', '#8a6a42'][Math.floor(rr() * 4)];
          box(x, y0 + 0.08, x + 0.36, y2 - 0.08, z + 2, z + 2 + hh, burnt ? '#2a2420' : col, burnt ? '#1a1612' : col, burnt ? '#14110e' : col);
        }
      }
      quadY(y2 + 0.01, i, i1, h - 26, h, '#0a0806', 0.35);
      break;
    }
    case 'ghdesk': {
      // 1996년 사무 책상: 먼지 앉은 상판 · 서랍 · 꺼진 브라운관 모니터 · 키보드 · 식은 커피잔 · 서류 더미 (v9 = 부장 책상: 짙은 나무 · 명패 · 전화 · 재떨이)
      const boss = v === 9;
      const top = boss ? '#4a3020' : '#8a8478', body = boss ? '#3a2416' : '#5e5a52';
      box(i + 0.05, j + 0.1, i1 - 0.05, j1 - 0.1, h - 3, h, top, mixC(top, -0.18), mixC(top, -0.3));
      B3(i + 0.1, j + 0.15, i1 - 0.1, j1 - 0.15, 0, h - 3, body);
      quadY(j1 - 0.14, i1 - 0.95, i1 - 0.2, 4, h - 6, mixC(body, 0.12)); quadY(j1 - 0.135, i1 - 0.7, i1 - 0.45, 12, 13, '#2a2622');
      flat(i + 0.1, j + 0.15, i1 - 0.1, j1 - 0.15, '#c8c0b0', 0.18, h + 0.1); // 먼지
      if (boss) {
        box(i + 0.4, j1 - 0.35, i + 1.4, j1 - 0.22, h, h + 5, '#c9a23e', '#a8822a', '#8a6a1e'); // 명패
        box(i1 - 1.0, j + 0.4, i1 - 0.5, j + 0.8, h, h + 5, '#2a2a2a', '#1e1e1e', '#141414'); // 전화
        { const [ax, ay] = P(i + 1.8, j + 0.9, h + 1); g.fillStyle = '#3a3836'; g.beginPath(); g.ellipse(ax, ay, 5, 2.6, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#8a8680'; g.fillRect(Math.round(ax) - 1, Math.round(ay) - 2, 3, 1); } // 재떨이
        for (let q = 0; q < 5; q++) box(i + 0.3, j + 0.35, i + 1.0, j + 0.85, h + q, h + q + 1, q % 2 ? '#e8e0c8' : '#d8ccaa', '#c8bc98', '#b8ac88');
      } else {
        // 브라운관 모니터 (꺼짐)
        box(i + 0.9, j + 0.2, i + 1.7, j + 0.75, h, h + 16, '#c8c0a8', '#b0a890', '#988e78');
        quadY(j + 0.76, i + 1.0, i + 1.6, h + 3, h + 14, '#0e1012'); quadY(j + 0.765, i + 1.05, i + 1.25, h + 10, h + 13, '#3a4448', 0.5);
        box(i + 0.85, j + 0.72, i + 1.75, j + 0.92, h, h + 2, '#b8b0a0', '#a09888', '#888070'); // 키보드
        if (v % 3 !== 2) { const [mx, my] = P(i + 0.4, j + 0.55, h); g.fillStyle = '#e8e4dc'; g.fillRect(Math.round(mx) - 2, Math.round(my) - 5, 4, 5); g.fillStyle = '#3a2a1a'; g.fillRect(Math.round(mx) - 1, Math.round(my) - 5, 2, 1); } // 식은 커피
        for (let q = 0; q < 2 + (v % 3); q++) box(i + 0.15, j + 0.2, i + 0.75, j + 0.5, h + q, h + q + 1, q % 2 ? '#e8e0c8' : '#d8ccaa', '#c8bc98', '#b8ac88');
      }
      break;
    }
    case 'ghpart': {
      // 낡은 칸막이: 누렇게 바랜 천 판 · 녹슨 윗단 · 얼룩 · 압정으로 꽂힌 메모
      B3(i + 0.42, j, i + 0.58, j1, 0, h, '#7a766c');
      poly([P(i + 0.58, j + 0.1, 6), P(i + 0.58, j1 - 0.1, 6), P(i + 0.58, j1 - 0.1, h - 4), P(i + 0.58, j + 0.1, h - 4)], '#8a8476');
      box(i + 0.4, j, i + 0.6, j1, h - 2, h + 1, '#5a564e', '#4a463e', '#3a3630');
      for (let q = 0; q < 3; q++) { const y = j + 0.2 + rr() * (j1 - j - 0.6), z = 10 + rr() * 22; poly([P(i + 0.585, y, z), P(i + 0.585, y + 0.25 + rr() * 0.2, z + 2), P(i + 0.585, y + 0.2, z + 10 + rr() * 8), P(i + 0.585, y - 0.05, z + 8)], '#5a4a32', 0.35); }
      if (v % 2) { const y = j + 0.5; poly([P(i + 0.59, y, 26), P(i + 0.59, y + 0.32, 26), P(i + 0.59, y + 0.32, 36), P(i + 0.59, y, 36)], '#e8d870'); }
      break;
    }
    default: return false;
  }
  return true;
}
/** 색을 밝게(+) · 어둡게(-) */
function mixC(hex: string, t: number) { const p = parseInt(hex.slice(1), 16), f = (s: number) => { const c = (p >> s) & 255; return Math.max(0, Math.min(255, Math.round(t >= 0 ? c + (255 - c) * t : c * (1 + t)))); }; return `#${[16, 8, 0].map((s) => f(s).toString(16).padStart(2, '0')).join('')}`; }

/** 277차 그을린 벽: 위로 갈수록 검은 그을음 · 물 샌 자국 · 벗겨진 칠 · 왼쪽 벽 판자 댄 창 · 1층 로비 멈춘 시계(02:10) · 층 숫자 */
export function drawGhostWalls(c: { g: CanvasRenderingContext2D; P: (x: number, y: number, z: number) => Pt; poly: (pts: Pt[], col: string, a?: number) => void; W: number; H: number; info: InteriorInfo; WALL: number }) {
  const { g, P, poly, W, H, info, WALL } = c;
  const fl = info.inst?.floor ?? 0;
  let sd = 77 + fl * 13;
  const rr = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  const onR = (x0: number, x2: number, z0: number, z1: number, col: string, a = 1) => poly([P(x0, 1, z0), P(x2, 1, z0), P(x2, 1, z1), P(x0, 1, z1)], col, a);
  const onL = (y0: number, y2: number, z0: number, z1: number, col: string, a = 1) => poly([P(1, y0, z0), P(1, y2, z0), P(1, y2, z1), P(1, y0, z1)], col, a);
  // 그을음 띠 (위가 짙다)
  for (let k = 0; k < 6; k++) { const z0 = WALL - 10 - k * 9; onR(1, W - 1, z0, z0 + 9, '#0a0806', 0.08 + (5 - k) * 0.03); onL(1, H - 1, z0, z0 + 9, '#0a0806', 0.08 + (5 - k) * 0.03); }
  // 물 샌 자국 (세로 줄) · 벗겨진 칠
  for (let q = 0; q < 9; q++) { const x = 2 + rr() * (W - 4), w = 0.08 + rr() * 0.2, z1 = WALL - rr() * 10, z0 = z1 - 30 - rr() * 40; onR(x, x + w, z0, z1, '#3a3428', 0.35); }
  for (let q = 0; q < 6; q++) { const y = 2 + rr() * (H - 4), w = 0.08 + rr() * 0.2, z1 = WALL - rr() * 10, z0 = z1 - 30 - rr() * 40; onL(y, y + w, z0, z1, '#3a3428', 0.35); }
  for (let q = 0; q < 7; q++) { const x = 2 + rr() * (W - 5), z = 20 + rr() * 50; onR(x, x + 0.4 + rr() * 0.6, z, z + 6 + rr() * 8, '#8a867a', 0.5); }
  // 허리 띠 (예전 칠)
  onR(1, W - 1, 28, 30, '#3e3c36'); onL(1, H - 1, 28, 30, '#3a3832');
  // 왼쪽 벽 판자 댄 창
  { const y0 = Math.floor(H / 2) + 1.2, y2 = y0 + 2.2; onL(y0, y2, 40, 78, '#0c0e12'); for (let q = 0; q < 3; q++) { const z = 44 + q * 11 + rr() * 3; poly([P(1.02, y0 - 0.15, z), P(1.02, y2 + 0.15, z + (rr() - 0.5) * 6), P(1.02, y2 + 0.15, z + 6 + (rr() - 0.5) * 6), P(1.02, y0 - 0.15, z + 6)], ['#6a5034', '#5a4430', '#7a5a3a'][q]); } }
  // 1층: 멈춘 벽시계 02:10 · 층마다 계단 옆 층 숫자
  if (fl === 0) {
    const [cx, cy] = P(14.5, 1.02, 74);
    g.fillStyle = '#2a2824'; g.beginPath(); g.ellipse(cx, cy, 11, 12, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#d8d2c2'; g.beginPath(); g.ellipse(cx, cy, 9, 10, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#1a1814'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + 3.2, cy - 2.6); g.stroke(); // 시침 2시
    g.lineWidth = 1; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + 4.5, cy + 4.6); g.stroke(); // 분침 10분
    g.strokeStyle = '#6a2a1a'; g.beginPath(); g.moveTo(cx - 6, cy - 7); g.lineTo(cx + 2, cy + 8); g.stroke(); // 금 간 유리
  }
  { const x0 = fl === 1 ? 16.6 : fl === 0 ? 13.3 : 13.6, [tx, ty] = P(x0, 1.02, 52); g.fillStyle = 'rgba(232,226,210,0.55)'; g.font = '700 14px sans-serif'; g.textAlign = 'center'; g.save(); g.translate(tx, ty); g.transform(1, 0.5, 0, 1, 0, 0); g.fillText(`${fl + 1}F`, 0, 0); g.restore(); }
}
