/**
 * 337차 회상의 방과 그림 — 할 일 20 · 21
 *   교실: 서울 집 대문을 열면 가끔 열리는 노을 진 초등학교 교실 (어린 유내와 시연). 틀은 stay334 처럼 도시 인스턴스의 벽 · 가구 그림 고리만 빌린다
 *   전도사의 몸 · 미용실 바닥의 가위 · 젓가락 두 개를 가까이서 보는 창
 */
import type { CiDef, CiWallCtx, CiPlan } from './cityinst.ts';
import { finalize, TYPES, type Furn, type InteriorInfo, type Zone } from './zone.ts';
import type { FCtx } from './furn120.ts';
import type { Look } from './character.ts';
import { coatKid, type KidArt } from './dal301.ts';

export const CLASS_KIND = 'class337';
/** 회상의 방: 'cut' = 유내가 머리를 자르던 미용실 (방 자체는 유내 미용실) · 'empty' = 아무도 없는 미용실 */
export type Mem337 = 'cut' | 'empty';
export const memOf = (info: InteriorInfo | undefined): Mem337 | undefined => (info as { mem337?: Mem337 } | undefined)?.mem337;

/** 여성전도사: 무릎 아래까지 오는 베이지 코트 · 긴 생머리 (16층에서는 코트가 그을렸다) */
export const EVANG_LOOK: Look = { sex: 'f', build: 0, skin: 0, hair: 3, hairColor: 0, top: 0, bottom: 0, outfit: 'casualL', cols: { 1: '#eccfb4', 2: '#2c1f18', 3: '#f4efe4', 9: '#f4efe4', 4: '#2b3350', 5: '#3a2a22' } };
export const EVANG_COAT = ['trench#cdb48e#a88c64#8a7050'], EVANG_COAT_HELL = ['trench#85745a#5e5040#3a3028'];

const mix = (a: string, b: string, t: number) => { const p = (s: string, k: number) => parseInt(s.slice(1 + k * 2, 3 + k * 2), 16); return '#' + [0, 1, 2].map((k) => Math.round(p(a, k) + (p(b, k) - p(a, k)) * t).toString(16).padStart(2, '0')).join(''); };

// ───────── 교실 ─────────
const W = 12, H = 10;
/** 두 아이가 선 자리 (유내 · 시연) — 창가 */
export const CLASS_KIDS: [number, number][] = [[2.35, 6.75], [3.3, 5.8]];
export function classZone(name: string, from: InteriorInfo['from']): Zone {
  const F = (i: number, j: number, w: number, d: number, h: number, kind: string, v = 0): Furn => ({ i, j, w, d, h, kind, v });
  const furn: Furn[] = [F(3, 1, 6, 1, 2, 'c7stage'), F(9, 1, 2, 1, 26, 'c7podium'), F(1, 1, 1, 2, 30, 'c7organ'), F(1, 8, 2, 1, 26, 'c7cubby'), F(3, 2, 1, 1, 34, 'c7stove')];
  [[5, 3], [7, 3], [9, 3], [5, 5], [7, 5], [9, 5], [9, 7], [4, 7]].forEach(([i, j], k) => furn.push(F(i, j, 1, 2, 20, 'c7desk', k)));
  const TI = (x: string) => TYPES.indexOf(x as never), tiles = new Uint8Array(W * H);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) tiles[j * W + i] = i === 0 || j === 0 ? TI('block') : i === W - 1 || j === H - 1 ? TI('void') : TI('walk');
  for (const f of furn) if (f.h > 2) for (let j = f.j; j < f.j + f.d; j++) for (let i = f.i; i < f.i + f.w; i++) tiles[j * W + i] = TI('block');
  for (const [x, y] of CLASS_KIDS) tiles[Math.floor(y) * W + Math.floor(x)] = TI('block');
  const exit = { i: 6, j: H - 2 };
  const info = { kind: CLASS_KIND, rest: true, name, floor: 'c7wood', wall: '#d9d2b4', trim: '#6e4e30', exit, furn, from, seats: [] } as unknown as InteriorInfo;
  return finalize({ id: 'in-class337', W, H, tiles, buildings: [], props: [], lanes: [], door: exit, spawn: { i: 6, j: H - 3 }, interior: info });
}

function drawFurn(kind: string, c: FCtx): boolean {
  if (!kind.startsWith('c7')) return false;
  const { g, P, poly, box, i, j, i1, j1, v } = c;
  let sd = 337 + i * 31 + j * 57 + v * 11; const rr = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  const oval = (x: number, y: number, rx: number, ry: number, col: string, a = 1) => { g.globalAlpha = a; g.fillStyle = col; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1; };
  const line = (a: [number, number], b: [number, number], col: string, w = 1) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); };
  const onF = (x0: number, x2: number, z0: number, z1: number, col: string, a = 1, y = j1 + 0.01) => poly([P(x0, y, z0), P(x2, y, z0), P(x2, y, z1), P(x0, y, z1)], col, a);
  const onS = (y0: number, y2: number, z0: number, z1: number, col: string, a = 1, x = i1 + 0.01) => poly([P(x, y0, z0), P(x, y2, z0), P(x, y2, z1), P(x, y0, z1)], col, a);
  switch (kind) {
    case 'c7stage': box(i, j, i1, j1 - 0.04, 0, 3, '#a8804e', '#7c5a34', '#694a2a'); for (let k = 1; k < 6; k++) line(P(i + k, j + 0.05, 3.2), P(i + k, j1 - 0.06, 3.2), '#7c5a34', 1); return true;
    case 'c7podium': { // 교탁: 앞판 · 출석부 · 분필통 · 꽃병
      box(i + 0.2, j + 0.2, i1 - 0.1, j1 - 0.14, 0, 22, '#b98a54', '#8c6438', '#74522e'); box(i + 0.12, j + 0.12, i1 - 0.04, j1 - 0.06, 22, 25, '#d2a468', '#a67842', '#8c6438'); onF(i + 0.4, i1 - 0.3, 4, 18, '#7a5630', 1, j1 - 0.13);
      const q = P(i + 0.75, j + 0.5, 25); g.save(); g.translate(q[0], q[1]); g.transform(1, 0.5, -1, 0.5, 0, 0); g.fillStyle = '#1e3a34'; g.fillRect(-8, -5, 15, 10); g.fillStyle = '#e8dcb8'; g.fillRect(-4, -2, 7, 3); g.restore();
      { const [a, b] = P(i1 - 0.4, j + 0.45, 25); g.fillStyle = '#c8dce8'; g.fillRect(a - 3, b - 9, 6, 9); g.fillStyle = '#eef6fa'; g.fillRect(a - 2, b - 9, 1, 8); for (const [dx, dy, col] of [[-5, -16, '#f0c23a'], [0, -19, '#f6d86a'], [5, -15, '#e8a83a']] as const) { line([a, b - 8], [a + dx, b + dy], '#4a7a3a', 1.2); oval(a + dx, b + dy, 3.2, 2.8, col); oval(a + dx, b + dy, 1.2, 1.1, '#7a3a1a'); } }
      return true;
    }
    case 'c7organ': { // 풍금: 왼쪽 벽 · 덮개를 연 건반 · 악보
      box(i + 0.06, j + 0.08, i + 0.7, j1 - 0.08, 0, 30, '#6a4022', '#4e2e18', '#5e381e'); box(i + 0.5, j + 0.12, i1 - 0.06, j1 - 0.12, 14, 19, '#7c4c2a', '#4e2e18', '#5e381e');
      for (let y = j + 0.2; y < j1 - 0.22; y += 0.1) { poly([P(i + 0.72, y, 19.2), P(i1 - 0.1, y, 19.2), P(i1 - 0.1, y + 0.08, 19.2), P(i + 0.72, y + 0.08, 19.2)], '#f2ecdc'); } for (let k = 0; k < 11; k++) if (k % 4 !== 3) { const y = j + 0.27 + k * 0.13; poly([P(i + 0.72, y, 19.6), P(i + 0.84, y, 19.6), P(i + 0.84, y + 0.06, 19.6), P(i + 0.72, y + 0.06, 19.6)], '#1c1a1c'); }
      onS(j + 0.62, j + 1.36, 32, 46, '#f4eed8', 1, i + 0.66); for (let k = 0; k < 4; k++) onS(j + 0.68, j + 1.3, 35 + k * 2.6, 35.7 + k * 2.6, '#6a6a72', 0.8, i + 0.67);
      for (const y of [j + 0.24, j1 - 0.24]) line(P(i1 - 0.14, y, 14), P(i1 - 0.14, y, 0), '#4e2e18', 2.6); onS(j + 0.7, j + 1.3, 1, 4, '#2e1c10', 1, i + 0.72);
      return true;
    }
    case 'c7cubby': { // 뒤쪽 신발장: 칸마다 실내화 주머니
      box(i + 0.05, j + 0.12, i1 - 0.05, j1 - 0.06, 0, 25, '#c79a5e', '#93693a', '#7c5830');
// 343차: 칸은 교실 안쪽(칠판 쪽)을 본다 — 화면에서는 등판만 보인다 (실내화 주머니가 벽 쪽으로 진열되어 있던 것). 등판에 청소 당번표와 아이 그림
      for (const x of [0.52, 0.98, 1.44]) line(P(i + x, j1 - 0.05, 2), P(i + x, j1 - 0.05, 24), '#7f5930', 1);
      onF(i + 0.05, i1 - 0.05, 0, 2.4, '#6e4c2a', 1, j1 - 0.045); onF(i + 0.05, i1 - 0.05, 22.6, 25, '#a87a46', 1, j1 - 0.045);
      onF(i + 0.3, i + 0.82, 8, 19, '#f2ecdc', 1, j1 - 0.04); for (let r = 0; r < 4; r++) onF(i + 0.36, i + 0.76, 10 + r * 2.2, 10.7 + r * 2.2, r % 2 ? '#b8c4d0' : '#d8b0a8', 1, j1 - 0.035); onF(i + 0.52, i + 0.6, 18.4, 19.6, '#d84a4a', 1, j1 - 0.03);
      onF(i + 1.1, i + 1.66, 7, 17, '#fbf6e8', 1, j1 - 0.04); onF(i + 1.16, i + 1.6, 7.8, 10, '#8abf6a', 1, j1 - 0.035); onF(i + 1.4, i + 1.52, 13, 15.4, '#f0b83a', 1, j1 - 0.035); onF(i + 1.22, i + 1.34, 9.6, 13, '#c8604a', 1, j1 - 0.035);
      // 위에서 들여다보이는 칸막이의 안쪽 턱
      for (let k = 1; k < 4; k++) line(P(i + 0.05 + k * 0.475, j + 0.13, 25), P(i + 0.05 + k * 0.475, j + 0.3, 25), '#93693a', 1.2);
      { const [a, b] = P(i + 0.5, j + 0.5, 25); g.fillStyle = '#b8683a'; g.fillRect(a - 5, b - 7, 10, 7); for (let k = 0; k < 9; k++) { const x = a - 8 + rr() * 16; line([a, b - 6], [x, b - 12 - rr() * 8], k % 2 ? '#5a8a4a' : '#7aa85a', 1.6); } }
      { const [a, b] = P(i + 1.4, j + 0.55, 25); g.fillStyle = 'rgba(190,220,232,0.55)'; g.fillRect(a - 9, b - 12, 18, 12); g.fillStyle = 'rgba(110,170,196,0.6)'; g.fillRect(a - 9, b - 9, 18, 9); g.fillStyle = '#e8803a'; g.fillRect(a - 3, b - 6, 4, 2); g.fillRect(a + 1, b - 7, 1, 4); g.fillStyle = '#e8b04a'; g.fillRect(a + 4, b - 4, 3, 2); } // 어항
      return true;
    }
    case 'c7stove': { // 난로: 둥근 몸통 · 위의 양은 도시락 둘 · 연통은 벽 그림이 잇는다
      const [a, b] = P(i + 0.5, j + 0.5, 0); oval(a, b + 1, 13, 6, '#000000', 0.25); g.fillStyle = '#3a3a3e'; g.fillRect(a - 9, b - 22, 18, 21); oval(a, b - 1, 9, 4.4, '#2a2a2e'); g.fillStyle = '#54545a'; g.fillRect(a - 8, b - 21, 3, 19); oval(a, b - 22, 10, 4.8, '#5e5e66'); g.fillStyle = '#1a1210'; g.fillRect(a - 4, b - 13, 8, 6); g.fillStyle = '#e8742a'; g.fillRect(a - 3, b - 12, 6, 4); g.fillStyle = '#ffd070'; g.fillRect(a - 1, b - 11, 2, 2);
      for (const [dy, dx] of [[-24, -1], [-28, 1]] as const) { oval(a + dx, b + dy + 2, 7.4, 3.6, '#8a8a90'); g.fillStyle = '#a8a8b0'; g.fillRect(a + dx - 7.4, b + dy - 1, 14.8, 3); oval(a + dx, b + dy - 1, 7.4, 3.6, '#d8d8de'); }
      return true;
    }
    case 'c7desk': { // 나무 책상과 걸상 (칠판을 본다): 가방 · 우유 · 공책
      const wd = '#c99a5c', dk = '#8e6638';
      for (const [x, y] of [[i + 0.14, j + 0.2], [i1 - 0.14, j + 0.2], [i + 0.14, j + 0.8], [i1 - 0.14, j + 0.8]] as const) line(P(x, y, 13), P(x, y, 0), '#6e7a6a', 1.8);
      box(i + 0.08, j + 0.14, i1 - 0.08, j + 0.86, 13, 16, wd, dk, mix(dk, '#000000', 0.15)); onF(i + 0.16, i1 - 0.16, 9, 13, '#5e4426', 1, j + 0.86);
      for (const y of [0.32, 0.5, 0.68]) line(P(i + 0.12, j + y, 16.2), P(i1 - 0.12, j + y, 16.2), 'rgba(110,76,40,0.35)', 1);
      // 걸상
      const cy = j + 1.22; for (const [x, y] of [[i + 0.24, cy], [i1 - 0.24, cy], [i + 0.24, cy + 0.42], [i1 - 0.24, cy + 0.42]] as const) line(P(x, y, 8), P(x, y, 0), '#6e7a6a', 1.6);
      if (v % 4 === 3) { box(i + 0.2, j + 0.3, i1 - 0.2, j + 0.72, 16, 18, wd, dk, dk); for (const [x, y] of [[i + 0.26, j + 0.34], [i1 - 0.26, j + 0.34], [i + 0.26, j + 0.68], [i1 - 0.26, j + 0.68]] as const) line(P(x, y, 18), P(x, y, 26), '#6e7a6a', 1.5); } // 책상 위에 올려 둔 걸상
      else { box(i + 0.18, cy - 0.04, i1 - 0.18, cy + 0.46, 8, 10, wd, dk, mix(dk, '#000000', 0.15)); for (const x of [i + 0.24, i1 - 0.24]) line(P(x, cy + 0.44, 10), P(x, cy + 0.44, 20), '#6e7a6a', 1.6); onF(i + 0.18, i1 - 0.18, 15, 20, wd, 1, cy + 0.47); onF(i + 0.18, i1 - 0.18, 15, 15.8, dk, 1, cy + 0.475); }
      if (v % 4 !== 3) {
        const [a, b] = P(i + 0.46, j + 0.48, 16); if (v % 3 === 0) { g.save(); g.translate(a, b); g.transform(1, 0.5, -1, 0.5, 0, 0); g.fillStyle = '#f4f0e2'; g.fillRect(-7, -5, 7, 9); g.fillStyle = '#e8e2d0'; g.fillRect(0, -5, 7, 9); g.fillStyle = '#9aa0b0'; for (let k = 0; k < 3; k++) { g.fillRect(-6, -3 + k * 2.4, 5, 0.7); g.fillRect(1, -3 + k * 2.4, 5, 0.7); } g.restore(); }
        if (v % 3 === 1) { g.fillStyle = '#f6f6f2'; g.fillRect(a + 1, b - 9, 6, 8); g.fillStyle = '#5a8ac8'; g.fillRect(a + 1, b - 6, 6, 3); g.fillStyle = '#d8d8d2'; g.fillRect(a + 1, b - 11, 6, 2); }
        if (v % 3 !== 1) { const col = ['#c84a4a', '#4a6ab0', '#e0b040', '#5a9a6a'][v % 4]; const [p, q] = P(i1 - 0.02, j + 0.6, 11); g.fillStyle = mix(col, '#000000', 0.3); g.fillRect(p - 1, q - 2, 8, 12); g.fillStyle = col; g.fillRect(p - 1, q - 2, 7, 10); g.fillStyle = mix(col, '#ffffff', 0.35); g.fillRect(p, q + 2, 5, 4); line([p + 1, q - 2], [p + 3, q - 5], mix(col, '#000000', 0.3), 1.2); } // 책가방
      }
      return true;
    }
  }
  return false;
}

/** 벽: 왼쪽 = 노을 드는 창 둘(커튼 · 창턱 화분) · 뒤 = 초록 칠판 · 시계 · 급훈 액자 · 그림 붙은 게시판 */
function drawWalls(c: CiWallCtx) {
  const { g, P, poly, W: w, H: h, WALL } = c;
  let sd = 3370; const rr = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  const onR = (x0: number, x2: number, z0: number, z1: number, col: string, a = 1) => poly([P(x0, 1, z0), P(x2, 1, z0), P(x2, 1, z1), P(x0, 1, z1)], col, a);
  const onL = (y0: number, y2: number, z0: number, z1: number, col: string, a = 1) => poly([P(1, y0, z0), P(1, y2, z0), P(1, y2, z1), P(1, y0, z1)], col, a);
  // 허리까지 나무 판 · 그 위 크림색 벽에 옅은 노을
  onR(1, w - 1, 0, 26, '#a5835a'); onL(1, h - 1, 0, 26, '#8e6f4a'); for (let x = 1; x < w - 1; x += 0.5) onR(x, x + 0.04, 0, 26, '#7e6040', 0.7); for (let y = 1; y < h - 1; y += 0.5) onL(y, y + 0.04, 0, 26, '#6c5034', 0.7); onR(1, w - 1, 25, 28, '#6e4e30'); onL(1, h - 1, 25, 28, '#5c4026');
  for (let k = 0; k < 6; k++) onR(1, w - 1, 28 + k * 12, 40 + k * 12, '#ffb46a', 0.05 + k * 0.012);
  // 칠판
  onR(3.1, 8.9, 34, 84, '#7a5632'); onR(3.24, 8.76, 37, 81, '#24483a'); onR(3.24, 8.76, 37, 46, '#2c5444', 0.7); for (let k = 0; k < 26; k++) { const x = 3.4 + rr() * 4.9, z = 40 + rr() * 34; onR(x, x + 0.4 + rr() * 0.6, z, z + 2 + rr() * 3, '#8fb0a0', 0.05 + rr() * 0.05); }
  const chalk = (pts: [number, number][], col = '#eef4ea', wd = 1.3) => { g.strokeStyle = col; g.lineWidth = wd; g.lineJoin = 'round'; g.beginPath(); pts.forEach(([x, z], k) => { const [a, b] = P(x, 1, z); if (k) g.lineTo(a, b); else g.moveTo(a, b); }); g.stroke(); };
  for (let r = 0; r < 4; r++) { let x = 3.6; const n = 3 + Math.floor(rr() * 3); for (let k = 0; k < n; k++) { const l = 0.14 + rr() * 0.34; chalk([[x, 72 - r * 6.4], [x + l * 0.4, 73.4 - r * 6.4], [x + l, 72.2 - r * 6.4]], '#dfe8dc', 1.4); x += l + 0.1; } } // 읽을 수 없는 판서
  chalk([[8.0, 48], [7.7, 56], [7.2, 62], [6.7, 64], [6.9, 59], [6.6, 58], [6.9, 54], [6.7, 52], [7.2, 50], [8.0, 48]], '#fff6d8', 1.5); for (const [a, b] of [[7.0, 60], [7.05, 56], [7.2, 53]] as const) chalk([[a, b], [7.7, b - 3]], '#fff6d8', 1); // 한쪽만 그린 날개
  onR(3.1, 8.9, 32, 35, '#8c6438'); for (const [x, col] of [[3.7, '#ffffff'], [3.95, '#f4d06a'], [4.2, '#f0a0a0'], [7.9, '#ffffff']] as const) onR(x, x + 0.16, 35, 36.4, col); onR(5.6, 6.1, 35, 38.4, '#3a4a6a'); onR(5.6, 6.1, 35, 36, '#e8dcb8');
  // 시계 · 액자
  { const [a, b] = P(6, 1, 93); g.fillStyle = '#4a3420'; g.beginPath(); g.ellipse(a, b, 8, 9, 0, 0, 7); g.fill(); g.fillStyle = '#f6f2e4'; g.beginPath(); g.ellipse(a, b, 6.4, 7.4, 0, 0, 7); g.fill(); g.strokeStyle = '#2a2018'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(a, b); g.lineTo(a - 2.6, b + 3.4); g.moveTo(a, b); g.lineTo(a + 0.4, b - 5); g.stroke(); }
  onR(4.0, 5.1, 88, 99, '#5c4026'); onR(4.07, 5.03, 89.5, 97.5, '#f2ead2'); onR(4.2, 4.86, 92.6, 94, '#4a4038', 0.8); onR(7.0, 8.1, 88, 99, '#5c4026'); onR(7.07, 8.03, 89.5, 97.5, '#f2ead2'); onR(7.2, 7.8, 92.6, 94, '#4a4038', 0.8);
  // 오른쪽 게시판: 아이들 그림
  onR(9.2, 10.85, 36, 84, '#7a5632'); onR(9.3, 10.75, 39, 81, '#5a7a4a'); const pic = (x: number, z: number, k: number) => { onR(x, x + 0.6, z, z + 17, '#f6f2e6'); onR(x + 0.05, x + 0.55, z + 1.5, z + 6, ['#7ab04a', '#c8a05a', '#6ab0d0', '#e8a0b0'][k]); const [a, b] = P(x + 0.3, 1, z + 10); g.fillStyle = ['#f0b03a', '#d85a4a', '#f0d04a', '#6a8ac8'][k]; g.beginPath(); g.arc(a, b, 3.4, 0, 7); g.fill(); onR(x + 0.26, x + 0.34, z + 15.4, z + 17.6, '#c83a3a'); }; pic(9.38, 60, 0); pic(10.08, 61, 1); pic(9.4, 41, 2); pic(10.08, 41.5, 3);
  // 창 둘: 노을 · 먼 산과 운동장 · 창살 · 커튼
  for (const y0 of [3.2, 6.0]) {
    const y2 = y0 + 2.1, z0 = 34, z1 = 90; onL(y0 - 0.12, y2 + 0.12, z0 - 3, z1 + 3, '#e6dfc8');
    const sky = ['#5a4a7a', '#b8607a', '#f08a5a', '#ffc070', '#ffe2a0']; const N = 14; for (let k = 0; k < N; k++) { const t = (k / (N - 1)) * 4, a = Math.min(3, Math.floor(t)); onL(y0, y2, z1 - ((k + 1) * (z1 - z0)) / N, z1 - (k * (z1 - z0)) / N + 0.4, mix(sky[a], sky[a + 1], t - a)); }
    { const [a, b] = P(1, y0 + (y0 < 5 ? 1.5 : 0.5), 52); const gr = g.createRadialGradient(a, b, 0, a, b, 26); gr.addColorStop(0, 'rgba(255,246,210,0.95)'); gr.addColorStop(0.3, 'rgba(255,220,140,0.6)'); gr.addColorStop(1, 'rgba(255,180,90,0)'); g.save(); g.beginPath(); for (const [q, z] of [[y0, z0], [y2, z0], [y2, z1], [y0, z1]] as const) { const [m, n] = P(1, q, z); g.lineTo(m, n); } g.clip(); g.fillStyle = gr; g.fillRect(a - 30, b - 30, 60, 60); g.restore(); }
    for (let y = y0; y < y2 - 0.02; y += 0.1) onL(y, y + 0.11, z0, z0 + 9 + Math.sin(y * 3.1) * 4 + Math.sin(y * 7) * 1.4, '#6a4a5a'); onL(y0, y2, z0, z0 + 5, '#a8785a');
    for (const q of [0.5]) onL(y0 + 2.1 * q - 0.035, y0 + 2.1 * q + 0.035, z0, z1, '#efe8d2'); onL(y0, y2, 61, 63, '#efe8d2'); onL(y0 - 0.16, y2 + 0.16, z0 - 5, z0 - 1.6, '#f4edd8');
    for (const [a, b] of [[y0 - 0.34, y0 + 0.16], [y2 - 0.14, y2 + 0.32]] as const) for (let k = 0; k < 5; k++) { const q = a + (k * (b - a)) / 5; onL(q, q + (b - a) / 5 + 0.01, 24, z1 + 6, mix('#e8c890', k % 2 ? '#a86a4a' : '#fff4d0', k % 2 ? 0.35 : 0.35)); } onL(y0 - 0.4, y2 + 0.4, z1 + 5, z1 + 7, '#7a5632');
  }
  { const [a, b] = P(1.1, 4.3, 34); g.fillStyle = '#b8683a'; g.fillRect(a - 4, b - 7, 9, 7); for (const [dx, dy, col] of [[-4, -14, '#e85a5a'], [2, -17, '#f08a8a'], [7, -13, '#e85a5a']] as const) { g.strokeStyle = '#4a7a3a'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(a, b - 6); g.lineTo(a + dx, b + dy); g.stroke(); g.fillStyle = col; g.beginPath(); g.arc(a + dx, b + dy, 3, 0, 7); g.fill(); } }
  // 난로 연통: 천장으로
  { const [a, b] = P(3.5, 2.5, 34), t = P(3.5, 2.5, WALL - 6)[1], [e, f] = P(3.5, 1, WALL - 6 - 0); g.fillStyle = '#4a4a50'; g.fillRect(a - 3, t, 6, b - t); g.fillStyle = '#6e6e76'; g.fillRect(a - 2, t, 2, b - t); g.strokeStyle = '#4a4a50'; g.lineWidth = 6; g.beginPath(); g.moveTo(a, t + 2); g.lineTo(e, f + 2); g.stroke(); }
}
/** 마루: 긴 널 · 창에서 든 빛 두 자락 */
function drawTile(floor: string, i: number, j: number, P: CiWallCtx['P'], poly: CiWallCtx['poly']) {
  if (floor !== 'c7wood') return;
  for (let k = 0; k < 4; k++) poly([P(i, j + k / 4, 0), P(i + 1, j + k / 4, 0), P(i + 1, j + k / 4 + 0.03, 0), P(i, j + k / 4 + 0.03, 0)], '#6e4c2a', 0.55);
  if ((i * 3 + j) % 4 === 0) poly([P(i + 0.5, j, 0), P(i + 0.53, j, 0), P(i + 0.53, j + 0.25, 0), P(i + 0.5, j + 0.25, 0)], '#6e4c2a', 0.6);
  for (const y0 of [3.2, 6.0]) { // 빛은 창에서 오른쪽 아래로 비스듬히
    const at = (x: number) => [y0 + 0.2 + (x - 1) * 0.28, y0 + 1.9 + (x - 1) * 0.28]; if (i > 7) continue; const [a0, a1] = at(i), [b0, b1] = at(i + 1), lo = Math.max(j, Math.min(a0, b0)), hi = Math.min(j + 1, Math.max(a1, b1)); if (hi <= lo) continue;
    const cl = (v: number) => Math.max(j, Math.min(j + 1, v)); poly([P(i, cl(a0), 0), P(i + 1, cl(b0), 0), P(i + 1, cl(b1), 0), P(i, cl(a1), 0)], '#ffb45a', 0.34 - i * 0.035);
  }
}
const none = (): CiPlan => ({ W, H, floor: 'c7wood', wall: '#d9d2b4', trim: '#6e4e30', furn: [], mobs: [], exit: { i: 6, j: 8 }, fromBelow: { i: 6, j: 7 } });
export const CLASS_DEF: CiDef = {
  id: CLASS_KIND, kind: CLASS_KIND, zone: '-', city: 'seoul', floors: 1, boss: '-', poi: 'school', plan: none, foes: {}, look: () => ({}) as never, night: () => false, drawFurn, drawWalls, drawTile, X: {} as never,
  extra: { c7podium: 24, c7organ: 22, c7cubby: 24, c7stove: 16, c7desk: 14 }, floorsCol: { c7wood: ['#a97c4a', '#a17444'] },
};
/** 교실의 두 아이: 유내(빛바랜 붉은 카디건 · 노란 머리끈) · 시연(여자아이 — 긴 생머리에 붉은 머리핀 · 하늘빛 스웨터 · 남색 주름치마) — 마주 본다 (343차: 짧은 머리에 바지라 남자아이로 보이던 것) */
export async function classKids(): Promise<[KidArt, KidArt]> {
  return Promise.all([
    coatKid('#b8483c', '#4a5468', '#e8e0d0', 3, 'e', (g, h) => { const y = h.y0 + Math.round((h.y1 - h.y0) * 0.66); g.fillStyle = '#a8801c'; g.fillRect(h.x0 + 1, y, 5, 4); g.fillStyle = '#f6d23e'; g.fillRect(h.x0 + 1, y, 5, 2); g.fillStyle = '#fff0a0'; g.fillRect(h.x0 + 2, y, 2, 1); }, 'casualL'),
    coatKid('#86a8cc', '#efe6dc', '#b8485a', 3, 'w', (g, h) => {
      g.fillStyle = '#e8e4da'; g.fillRect(h.x0 + 4, h.y1 - 1, 6, 2); // 흰 깃
      const x = h.x0 + 8, y = h.y0 + Math.round((h.y1 - h.y0) * 0.3); g.fillStyle = '#7a1c24'; g.fillRect(x, y, 5, 3); g.fillStyle = '#e8545e'; g.fillRect(x, y, 5, 2); g.fillStyle = '#ffc0c0'; g.fillRect(x + 1, y, 2, 1); // 머리핀
      const B = g.canvas.height - 4 - h.y1, w0 = h.y1 + Math.round(B * 0.3), w1 = h.y1 + Math.round(B * 0.68), cx = g.canvas.width / 2 - 1; // 주름치마
      for (let yy = w0; yy <= w1; yy++) { const k = (yy - w0) / (w1 - w0), hw = Math.round(5 + k * 3.4), L = Math.round(cx - hw), R = Math.round(cx + hw); g.fillStyle = '#141a2c'; g.fillRect(L - 1, yy, R - L + 2, 1); for (let xx = L; xx < R; xx++) { g.fillStyle = (xx - L) % 4 === 0 ? '#24304e' : xx - L < 3 ? '#5a70a4' : '#3c4e7c'; g.fillRect(xx, yy, 1, 1); } }
      g.fillStyle = '#141a2c'; g.fillRect(Math.round(cx - 9), w1 + 1, 17, 1);
    }, 'casualL'),
  ]);
}

// ───────── 미용실 바닥의 가위 ─────────
/** 3배로 그린 떨어진 가위 (아직 피는 보이지 않는다 — 주워 봐야 안다) */
export function drawFloorSciss(): HTMLCanvasElement {
  const c = document.createElement('canvas'); c.width = 66; c.height = 42; const g = c.getContext('2d')!;
  const ln = (x0: number, y0: number, x1: number, y1: number, w: number, col: string) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
  g.fillStyle = 'rgba(20,10,14,0.35)'; g.beginPath(); g.ellipse(33, 27, 26, 9, 0.1, 0, 7); g.fill();
  ln(24, 24, 56, 12, 6, '#3e454e'); ln(24, 24, 56, 12, 3.4, '#cfd6dd'); ln(26, 17, 58, 27, 6, '#3e454e'); ln(26, 17, 58, 27, 3.4, '#eef2f5'); ln(34, 19.4, 54, 25.6, 1, '#ffffff');
  for (const [x, y] of [[17, 28], [18, 13]] as const) { g.strokeStyle = '#141216'; g.lineWidth = 5; g.beginPath(); g.ellipse(x, y, 7, 4.6, -0.2, 0, 7); g.stroke(); g.strokeStyle = '#3a343e'; g.lineWidth = 1.6; g.beginPath(); g.ellipse(x, y - 1, 7, 4.6, -0.2, 3.4, 5.6); g.stroke(); }
  g.fillStyle = '#3a4048'; g.beginPath(); g.arc(34, 20.6, 2.8, 0, 7); g.fill(); g.fillStyle = '#f2f5f7'; g.beginPath(); g.arc(33.4, 20, 1, 0, 7); g.fill();
  return c;
}

// ───────── 젓가락 두 개를 가까이서 ─────────
/** 두 손과 젓가락 두 개의 끝 — 세워 든 내 젓가락에 그녀의 젓가락이 다가오다 번번이 빗나간다 */
export class ChopClose {
  private el = document.createElement('div'); private cv = document.createElement('canvas'); private raf = 0; private t = 0; private last = 0;
  private me = 0; private meTo = 0; private her: [number, number] = [46, -26]; private to: [number, number] = [46, -26]; private phase = 0; private pT = 0; private side = 1; private shake = 0; private on = false;
  constructor() {
    this.el.className = 'chop337'; this.cv.width = 240; this.cv.height = 136; this.el.appendChild(this.cv); document.body.appendChild(this.el);
    requestAnimationFrame(() => this.el.classList.add('on'));
    const step = (now: number) => { const dt = Math.min(0.05, this.last ? (now - this.last) / 1000 : 0.016); this.last = now; this.tick(dt); this.draw(); this.raf = requestAnimationFrame(step); }; this.raf = requestAnimationFrame(step);
  }
  /** 그녀가 끝을 맞추기 시작한다 */
  tryIt() { this.on = true; this.phase = 1; this.pT = 0; }
  /** 내가 조금 움직인다 */
  move() { this.meTo += this.meTo > 4 ? -15 : 13; this.phase = 3; this.pT = 0; }
  private tick(dt: number) {
    this.t += dt; this.pT += dt; this.me += (this.meTo - this.me) * Math.min(1, dt * 3.2); this.shake = Math.max(0, this.shake - dt);
    if (this.on) {
      if (this.phase === 1) { this.to = [this.side * 11, -9]; if (this.pT > 1.0) { this.phase = 2; this.pT = 0; } } // 다가온다
      else if (this.phase === 2) { this.to = [-this.side * 5.5, 1.5 + Math.sin(this.t * 5) * 0.6]; if (this.pT > 0.75) { this.phase = 3; this.pT = 0; this.shake = 0.3; this.side = -this.side; } } // 스치고 지나간다
      else if (this.phase === 3) { this.to = [this.side * 17, -17]; if (this.pT > 1.1) { this.phase = 1; this.pT = 0; } } // 물러난다
    }
    const k = Math.min(1, dt * (this.phase === 2 ? 7 : 3.4)); this.her = [this.her[0] + (this.to[0] - this.her[0]) * k, this.her[1] + (this.to[1] - this.her[1]) * k];
  }
  private draw() {
    const g = this.cv.getContext('2d')!; g.imageSmoothingEnabled = false; const t = this.t;
    // 뒤: 흐린 미용실 — 거울의 전구 · 의자
    g.fillStyle = '#3c2a2e'; g.fillRect(0, 0, 240, 136); g.fillStyle = '#5a3c42'; g.fillRect(0, 0, 240, 96); g.fillStyle = '#6e4e54'; for (const x of [14, 96, 178]) g.fillRect(x, 6, 58, 66); g.fillStyle = '#8fa4ac'; for (const x of [19, 101, 183]) g.fillRect(x, 11, 48, 56); g.fillStyle = 'rgba(255,255,255,0.14)'; for (const x of [19, 101, 183]) { g.beginPath(); g.moveTo(x + 6, 11); g.lineTo(x + 18, 11); g.lineTo(x + 38, 67); g.lineTo(x + 26, 67); g.fill(); }
    for (const x of [16, 72, 98, 154, 180, 236]) for (let y = 14; y < 70; y += 13) { const a = 0.75 + 0.25 * Math.sin(t * 2 + x + y); g.fillStyle = `rgba(255,232,170,${0.18 * a})`; g.fillRect(x - 5, y - 5, 10, 10); g.fillStyle = `rgba(255,244,214,${a})`; g.fillRect(x - 1, y - 1, 3, 3); }
    g.fillStyle = 'rgba(28,14,18,0.42)'; g.fillRect(0, 0, 240, 136);
    const jit = (f: number, a: number) => Math.sin(t * f) * a + Math.sin(t * f * 1.7 + 1) * a * 0.6;
    const mx = 120 + this.me + jit(1.6, 0.4), my = 78 + jit(1.3, 0.4), hx = mx + this.her[0] + jit(9, 0.7), hy = my + this.her[1] + jit(11, 0.6);
    const stick = (x0: number, y0: number, x1: number, y1: number, c0: string, c1: string) => { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0)), nx = -(y1 - y0) / n, ny = (x1 - x0) / n; for (let k = 0; k <= n; k++) { const u = k / n, w = 1.6 + u * 2.4, x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u; g.fillStyle = '#2a1810'; g.fillRect(Math.round(x + nx * -w - 1), Math.round(y + ny * -w), 1, 1); g.fillRect(Math.round(x + nx * w), Math.round(y + ny * w), 1, 1); for (let q = -w; q <= w; q += 0.8) { g.fillStyle = q < -w * 0.2 ? c0 : c1; g.fillRect(Math.round(x + nx * q), Math.round(y + ny * q), 1, 1); } } };
    // 내 젓가락: 아래에서 곧게 · 쥔 주먹
    stick(mx, my, mx - 2, 140, '#e6b878', '#b98448');
    /** 젓가락을 쥔 손 (s = 1 오른손 · -1 왼손 / flip = 위에서 내려온 손): 손등 · 감아쥔 손가락 넷 · 엄지 · 소매 */
    const hand = (x: number, y: number, s: number, flip: boolean, sleeve: [string, string]) => {
      const r = (a: number, b: number, w: number, h: number, col: string) => { g.fillStyle = col; g.fillRect(Math.round(s > 0 ? x + a : x - a - w), Math.round(flip ? y - b - h : y + b), w, h); };
      const O = '#4a2618', A = '#f6d2b0', B = '#e6b48e', C = '#c48a66', D = '#9c6446';
      // 팔목 · 소매 (화면 밖까지)
      r(-9, 19, 20, 60, O); r(-8, 19, 18, 60, B); r(-8, 19, 4, 60, A); r(6, 19, 4, 60, C); r(-12, 30, 26, 60, '#17141a'); r(-11, 31, 24, 60, sleeve[0]); r(-11, 31, 6, 60, sleeve[1]); r(-11, 31, 24, 2, sleeve[1]);
      // 손바닥 덩어리 (모서리를 깎아 둥글게)
      r(-11, -5, 24, 27, O); r(-13, -2, 28, 20, O); r(-10, -4, 22, 25, B); r(-12, -1, 26, 18, B); r(8, -1, 5, 20, C); r(-8, 18, 18, 3, C);
      // 감아쥔 손가락 넷: 마디 · 그림자 · 손톱
      for (let k = 0; k < 4; k++) { const yy = -4 + k * 5.6, l = [15, 17, 16, 13][k], x0 = -15 + (k === 0 ? 1 : k === 3 ? 2 : 0); r(x0 - 1, yy - 1, l + 2, 7, O); r(x0, yy, l, 5, B); r(x0, yy, l, 2, A); r(x0 + l - 4, yy + 1, 4, 4, C); r(x0 + 6, yy, 1, 5, C); r(x0, yy + 1, 3, 3, '#fbe6d6'); r(x0, yy + 4, l - 2, 1, D); }
      // 엄지: 젓가락 위로 눌러 얹는다
      r(-3, -12, 9, 15, O); r(-4, -9, 11, 10, O); r(-2, -11, 7, 13, B); r(-3, -8, 9, 8, B); r(-2, -11, 4, 8, A); r(-1, -11, 4, 4, '#fbe6d6'); r(3, -5, 3, 6, C);
    };
    hand(mx - 1, 112, 1, false, ['#5f6e52', '#7a8a6a']);
    // 그녀의 젓가락: 위에서 비스듬히 내려온다 · 검은 소매
    const ex = hx + 13, ey = hy - 58; stick(hx, hy, ex, ey, '#f0ca8e', '#c89252'); hand(ex - 3, ey + 24, -1, true, ['#1f1c20', '#38323a']);
    if (this.shake > 0) { g.fillStyle = 'rgba(255,248,224,0.85)'; for (let k = 0; k < 4; k++) { const a = k * 1.6 + 0.4, d = 6 + (0.3 - this.shake) * 22; g.fillRect(Math.round(mx + Math.cos(a) * d), Math.round(my - 2 + Math.sin(a) * d * 0.7), 2, 1); } }
    const v = g.createRadialGradient(120, 66, 40, 120, 66, 140); v.addColorStop(0, 'rgba(40,20,10,0)'); v.addColorStop(1, 'rgba(24,10,8,0.72)'); g.fillStyle = v; g.fillRect(0, 0, 240, 136);
  }
  end() { this.el.classList.remove('on'); const el = this.el; setTimeout(() => { cancelAnimationFrame(this.raf); el.remove(); }, 700); }
}
