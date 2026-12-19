// 24차: 경계의 해변 — 천국도 지옥도 거부한 자들이 머무는 곳. 귀신(잿빛 거리)을 없애고 이곳으로 바꿨다.
// 카르마가 0(선악이 꼭 같음)이면, 또는 환생할 때 드물게(태어나자마자 · 배 속에서 숨이 멎어) 이리로 떠밀려 온다.
// 저녁 어스름에 안개 낀 해변. 바다에 가끔 익사체가 떠오르고, 물가엔 떠밀려 온 잡동사니, 마른 모래 위엔 가부좌한 대머리들.
// 나무 잔교 들머리에서 콘로 머리의 어부 '불다'가 기다린다 (붓다 아님). 깨달음 없는 자는 잠깐만 머물 수 있다.
import { TW, TH } from './gfx.ts';
import { TYPES, finalize, type Zone, type Furn, type InteriorInfo } from './zone.ts';
import type { Look } from './character.ts';

const TI = Object.fromEntries(TYPES.map((t, k) => [t, k])) as Record<(typeof TYPES)[number], number>;
// 32차: 긴 해변 — 물가를 따라 96칸 (걸을 수 있는 곳 너머로도 바다와 모래가 화면 끝까지 이어진다)
export const SHORE_W = 96, SHORE_H = 26;
/** 물가 선: 이 줄(j)보다 위(작은 j)는 바다 */
export function shoreF(i: number) {
  return 8 + Math.sin(i * 0.37) * 0.9 + Math.sin(i * 0.11 + 1.3) * 0.8;
}
export function shoreLine(i: number) {
  return Math.round(shoreF(i));
}
/** 잔교: 물가에서 바다로 6칸 뻗은 나무 다리 (두 칸 너비) — 32차: 긴 해변의 가운데 */
export const PIER = { i0: 46, i1: 48, j0: 1 };

/** 114차 후속: 오른쪽 끝 물가의 인어 바위 */
export const MERMAID = { i: 90 };
/** 114차 후속: 해변 양 끝의 볼거리 (누르거나 돋보기로 살펴본다) */
export const SHORE_THINGS = new Set(['feast', 'yacht', 'mermaid']);

/** 불다: 노란 고무 작업복(어부 기름옷)과 장화, 바짝 땋아 붙인 검은 콘로 머리 */
export const BULDA_LOOK: Look = { sex: 'm', build: 2, skin: 2, hair: 5, hairColor: 0, top: 0, bottom: 0, outfit: 'bulda', cols: { 1: '#6a4228', 10: '#6a4228', 2: '#141010', 3: '#e0ae22', 9: '#2a2c30', 4: '#2a3430', 5: '#1a1e1c', 6: '#141010', 14: '#e0b84a' } }; // 42차: 전용 3D 몸 (콘로우 · 노란 비옷 · 금사슬 · 랩 한 소절)
/** 가부좌한 완성자: 민머리(머리칼을 살빛으로), 잿빛·먹빛 승복 */
export function monkLook(k: number): Look {
  const skin = [0, 1, 2, 1, 2][k % 5];
  const tone = ['#e2b892', '#c99a72', '#a8774e', '#c99a72', '#7a5236'][k % 5];
  const robe = ['#6a6660', '#4a4844', '#8a7a5e', '#5a5650', '#7a6a50'][k % 5];
  return { sex: 'm', build: k % 3 === 0 ? 0 : 1, skin, hair: 5, hairColor: 0, top: 0, bottom: 0, cols: { 1: tone, 10: tone, 2: tone, 3: robe, 9: robe, 4: robe, 5: '#2a2622' } };
}

export function borderZone(name: string): Zone {
  const W = SHORE_W, H = SHORE_H;
  const tiles = new Uint8Array(W * H);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const sea = j < shoreLine(i);
    tiles[j * W + i] = i === 0 || j === 0 ? TI.block : i === W - 1 || j === H - 1 ? TI.void : sea ? TI.water : TI.walk;
  }
  // 잔교 (바다 위를 걸을 수 있다)
  for (let j = PIER.j0; j < shoreLine(PIER.i0) + 1; j++) for (let i = PIER.i0; i < PIER.i1; i++) tiles[j * W + i] = TI.walk;
  const furn: Furn[] = [];
  const F = (i: number, j: number, w: number, d: number, h: number, kind: string, v = 0) => furn.push({ i, j, w, d, h, kind, v });
  const P0 = PIER.i0;
  const s0 = shoreLine(P0 + 4);
  F(P0 + 4, s0 + 1, 3, 1, 12, 'bigdrift', 0);         // 114차 후속: 엎은 고깃배(파란 판처럼 보였다) → 떠밀려 온 고사목 (뿌리째)
  F(P0 + 8, shoreLine(P0 + 8) + 1, 1, 1, 34, 'netpole', 0); F(P0 + 10, shoreLine(P0 + 10) + 2, 1, 1, 34, 'netpole', 1); // 그물 너는 장대
  // 32차: 긴 해변 저쪽에도 버려진 배 한 척 · 그물 장대 한 쌍
  F(14, shoreLine(14) + 2, 3, 1, 12, 'bigdrift', 1); F(80, shoreLine(80) + 1, 1, 1, 34, 'netpole', 0); F(82, shoreLine(82) + 2, 1, 1, 34, 'netpole', 1);
  // 떠밀려 온 잡동사니: 물가 젖은 모래를 따라 (해변 전체에 흩어져)
  // 114차 후속: 왼쪽 끝 — 열세 자리 식탁과 물가의 하얀 요트 / 오른쪽 끝 — 젖은 모래 바위에 앉은 인어
  F(2, 12, 10, 4, 26, 'feast');
  F(1, 3, 11, 3, 30, 'yacht');
  F(MERMAID.i, shoreLine(MERMAID.i), 1, 1, 30, 'mermaid');
  for (let i = 3; i < W - 3; i += 4) {
    if (i >= P0 - 1 && i <= PIER.i1 + 1) continue;
    if (i >= MERMAID.i - 1) continue; // 인어 곁은 비워 둔다
    const r = hsh(i, 7);
    if (r < 0.35) continue;
    F(i, shoreLine(i) + (i % 3 === 0 ? 1 : 0), 1, 1, 10, 'flot', Math.floor(hsh(i, 9) * 7));
  }
  for (const i of [27, P0 + 13, 70, 86]) F(i, shoreLine(i) + 3 + (i % 2), 2, 1, 6, 'drift', i % 2); // 떠밀려 온 통나무
  for (const f of furn) if (f.h > 6) for (let j = f.j; j < f.j + f.d; j++) for (let i = f.i; i < f.i + f.w; i++) tiles[j * W + i] = TI.block;
  const clerk = { i: PIER.i0 + 1, j: shoreLine(PIER.i0) + 1 };
  const counter = { i: PIER.i0 + 1, j: clerk.j + 2 };
  // 가부좌한 완성자들의 자리: 마른 모래 위, 바다를 바라보고 (긴 해변을 따라 띄엄띄엄)
  const seats: [number, number][] = [];
  for (let i = 5; i < W - 4; i += 7) {
    if (Math.abs(i - P0) < 4 || i < 14) continue; // 114차 후속: 왼쪽 끝은 식탁 자리
    const j = shoreLine(i) + 5 + Math.floor(hsh(i, 3) * 9);
    if (j < H - 2 && tiles[j * W + i] === TI.walk) seats.push([i, j]);
  }
  const info: InteriorInfo = {
    kind: 'shore', rest: true, name, floor: 'sand', wall: '#8a8296', trim: '#c8b89a',
    exit: { i: -9, j: -9 }, clerk, counter, furn, from: { b: -9, out: { i: 0, j: 0 } }, seats,
  };
  return finalize({ id: 'border-shore', W, H, tiles, buildings: [], props: [], lanes: [], door: { i: P0 + 4, j: H - 6 }, spawn: { i: P0 + 4, j: H - 6 }, interior: info });
}

type Pt = [number, number];
function painter(minX: number, minY: number, W: number, H: number) {
  const c = document.createElement('canvas');
  c.width = Math.ceil(W); c.height = Math.ceil(H);
  const g = c.getContext('2d')!;
  const P = (x: number, y: number, z: number): Pt => [(x - y) * (TW / 2) - minX, (x + y) * (TH / 2) - z - minY];
  const poly = (pts: Pt[], fill: string, alpha = 1) => {
    g.globalAlpha = alpha;
    g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
    for (const p of pts.slice(1)) g.lineTo(p[0], p[1]);
    g.closePath(); g.fillStyle = fill; g.fill();
    g.globalAlpha = 1;
  };
  return { c, g, P, poly };
}
const hsh = (a: number, b: number) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };

/** 저녁 하늘(화면 뒤): 위는 멍든 보라, 수평선 쪽은 꺼져 가는 살굿빛, 아래는 안개 낀 잿빛 */
export function shoreSkyCanvas(): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 4; c.height = 256;
  const g = c.getContext('2d')!;
  const gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, '#2e2a3c'); gr.addColorStop(0.32, '#5a4c5e'); gr.addColorStop(0.5, '#a87a6a'); gr.addColorStop(0.58, '#7a6a72'); gr.addColorStop(1, '#3a3e46');
  g.fillStyle = gr; g.fillRect(0, 0, 4, 256);
  return c;
}

/** 32차: 해변 한 덩어리 (CHUNK×CHUNK 칸) — 바다·모래·거품·잔교. 지도 밖도 똑같이 이어진다 (칸마다 같은 무늬라 이음매가 없다) */
export const SHORE_CHUNK = 24;
export function drawShoreChunk(i0: number, j0: number): { canvas: HTMLCanvasElement; x: number; y: number } {
  const i1 = i0 + SHORE_CHUNK, j1 = j0 + SHORE_CHUNK;
  const minX = (i0 - j1) * (TW / 2), maxX = (i1 - j0) * (TW / 2);
  const minY = (i0 + j0) * (TH / 2), maxY = (i1 + j1) * (TH / 2);
  const { c, g, P: P0, poly } = painter(minX - 6, minY - 3, maxX - minX + 14, maxY - minY + 8);
  const P = P0;
  const sl = (i: number) => shoreF(i);
  // 이 덩어리의 마름모 안만 칠한다 (옆 덩어리와 겹치지 않게)
  g.save();
  // (마름모 밖은 맨 끝에 지운다 — 처음부터 잘라 그리면 가장자리 반투명 점에 바다빛이 섞여 덩어리 사이에 실금이 생긴다)
  g.save();
  const A = i0 - 4, B = i1 + 4; // 이웃 칸의 큰 얼룩·선까지 그려야 이음매가 맞는다
  // 1) 바다: 한 빛깔로 깔고, 물가와 나란한 잔물결을 짧게 끊어서
  g.fillStyle = '#4a5a60'; g.fillRect(0, 0, c.width, c.height);
  g.lineWidth = 1;
  for (let i = Math.floor(A / 1.2) * 1.2; i < B; i += 1.2) {
    const base = sl(i);
    for (let k = 1; k < 60; k++) {
      const jj = base - k * 1.1 + Math.sin(i + k) * 0.2;
      if (jj < j0 - 2) break;
      if (jj > j1 + 1 || hsh(i * 3, k) < 0.45) continue;
      const L = 0.4 + hsh(k, i) * 0.9;
      const [x0, y0] = P(i, jj, 0), [x1, y1] = P(i + L, jj, 0);
      g.strokeStyle = `rgba(196,204,210,${Math.max(0.03, 0.2 - k * 0.01)})`;
      g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
    }
  }
  // 2) 모래: 물가를 따라 한 덩어리로 → 큰 얼룩 · 고운 모래알 · 젖은 띠
  const shore: Pt[] = [];
  for (let i = A; i <= B; i += 0.25) shore.push(P(i, sl(i), 0));
  const beach = () => { g.beginPath(); g.moveTo(shore[0][0], shore[0][1]); for (const q of shore) g.lineTo(q[0], q[1]); const e = P(B, j1 + 40, 0), f = P(A, j1 + 40, 0); g.lineTo(e[0], e[1]); g.lineTo(f[0], f[1]); g.closePath(); };
  if (j1 > 5) {
    beach(); g.fillStyle = '#8c8272'; g.fill();
    g.save(); beach(); g.clip();
    for (let j = Math.max(j0 - 3, 4); j < j1 + 3; j++) for (let i = A; i < B; i++) {
      if (hsh(i, j * 7 + 1) > 0.3) continue; // 칸마다 얼룩 하나쯤 (이웃 덩어리도 같은 자리)
      const [x, y] = P(i + hsh(i, j), j + hsh(j, i), 0);
      g.globalAlpha = 0.05 + hsh(i, j + 3) * 0.05; g.fillStyle = hsh(i, j + 4) < 0.5 ? '#a89a84' : '#6e6658';
      g.beginPath(); g.ellipse(x, y, 18 + hsh(i, j + 5) * 50, 8 + hsh(i, j + 6) * 20, 0, 0, Math.PI * 2); g.fill();
    }
    g.globalAlpha = 1;
    for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) for (let k = 0; k < 6; k++) { const [x, y] = P(i + hsh(i * 7 + k, j), j + hsh(j * 5 + k, i), 0); g.fillStyle = hsh(i + k, j * 3) < 0.5 ? 'rgba(60,52,44,0.35)' : 'rgba(200,190,170,0.3)'; g.fillRect(Math.round(x), Math.round(y), 1, 1); }
    // 젖은 띠: 물가에서 모래 쪽으로 번진다
    for (const [off, wdt, col] of [[0.9, 26, 'rgba(84,76,68,0.45)'], [0.45, 14, 'rgba(70,64,58,0.55)']] as const) {
      g.strokeStyle = col; g.lineWidth = wdt; g.lineJoin = 'round';
      g.beginPath(); for (let i = A; i <= B; i += 0.25) { const [x, y] = P(i, sl(i) + off, 0); if (i === A) g.moveTo(x, y); else g.lineTo(x, y); } g.stroke();
    }
    for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) {
      const d = j - sl(i);
      if (d < 0) continue;
      const n = hsh(i, j);
      if (d > 2 && n > 0.72) poly([P(i + 0.2, j + 0.4, 0), P(i + 0.8, j + 0.3, 0), P(i + 0.82, j + 0.35, 0), P(i + 0.22, j + 0.45, 0)], '#776c5c', 0.35); // 바람 자국
      if (d > 2 && n < 0.05) { const [x, y] = P(i + 0.5, j + 0.5, 0); g.fillStyle = '#d8ccb8'; g.fillRect(Math.round(x), Math.round(y), 2, 1); } // 조개
      if (d < 1.6 && n > 0.82) { const [x, y] = P(i + 0.4, j + 0.3, 0); g.fillStyle = '#2e3a26'; g.fillRect(Math.round(x) - 3, Math.round(y), 6, 2); g.fillRect(Math.round(x) - 1, Math.round(y) - 1, 3, 1); } // 해초
    }
    g.restore();
    // 물가의 흰 거품 (두 겹)
    for (const [off, a] of [[0.05, 0.85], [-0.45, 0.35]] as const) {
      g.strokeStyle = `rgba(226,228,230,${a})`; g.lineWidth = off === 0.05 ? 2 : 1;
      g.beginPath();
      for (let i = A; i <= B; i += 0.25) { const [x, y] = P(i, sl(i) + off + Math.sin(i * 2.3) * 0.08, 0); if (i === A) g.moveTo(x, y); else g.lineTo(x, y); }
      g.stroke();
    }
    // 마른 모래 위 발자국 한 줄 (누군가 바다로 걸어 들어간)
    for (let k = 0; k < 9; k++) { const [x, y] = P(PIER.i0 + 12 + k * 0.15 + (k % 2) * 0.3, 21 - k * 1.3, 0); g.fillStyle = 'rgba(80,70,60,0.55)'; g.fillRect(Math.round(x), Math.round(y), 3, 2); }
  }
  // 3) 잔교: 바다 위 나무 널빤지와 말뚝
  const pj1 = shoreLine(PIER.i0) + 1;
  if (i0 < PIER.i1 + 1 && i1 > PIER.i0 - 1 && j0 < pj1 + 1 && j1 > PIER.j0 - 1) {
    // 246차: 입체감 — 물 위 그림자 · 물속으로 내려가는 네모 말뚝(두 면) · 널빤지 사이 틈과 끝의 밝은 모서리 · 오른쪽(+i) 옆면과 앞면의 두께
    //   (예전엔 바닥에 붙인 평평한 띠 + 앞면 한 장이라 종이를 깔아 둔 것처럼 보였다)
    const DK = 4, TH2 = 5; // 갑판 높이 · 두께(물 아래로 1px)
    poly([P(PIER.i0 + 0.2, PIER.j0, 0), P(PIER.i1 + 0.45, PIER.j0, 0), P(PIER.i1 + 0.45, pj1 + 0.35, 0), P(PIER.i0 + 0.2, pj1 + 0.35, 0)], '#141018', 0.32);
    const post = (pi: number, pj: number, top: number) => {
      const r2 = 0.09;
      poly([P(pi - r2, pj + r2, top), P(pi + r2, pj + r2, top), P(pi + r2, pj + r2, -9), P(pi - r2, pj + r2, -9)], '#3a2c22');
      poly([P(pi + r2, pj - r2, top), P(pi + r2, pj + r2, top), P(pi + r2, pj + r2, -9), P(pi + r2, pj - r2, -9)], '#2a2018');
      poly([P(pi - r2, pj - r2, top), P(pi + r2, pj - r2, top), P(pi + r2, pj + r2, top), P(pi - r2, pj + r2, top)], '#5a4636');
      const [wx, wy] = P(pi, pj + r2, -1); g.strokeStyle = 'rgba(220,224,228,0.45)'; g.lineWidth = 1; g.beginPath(); g.ellipse(wx, wy, 5, 2, 0, 0, Math.PI * 2); g.stroke(); // 말뚝을 감는 물결
    };
    for (let j = PIER.j0 + 1; j < pj1; j += 2) { post(PIER.i0 + 0.1, j, DK - 1); post(PIER.i1 - 0.1, j, DK - 1); }
    for (let j = PIER.j0; j < pj1; j++) for (let i = PIER.i0; i < PIER.i1; i++) {
      for (let s2 = 0; s2 < 3; s2++) {
        const y0 = j + s2 / 3, y1b = j + (s2 + 0.86) / 3, wv = (hsh(i * 3 + s2, j * 7) - 0.5) * 0.06; // 널빤지마다 길이가 살짝 다르다
        poly([P(i - wv, y0, DK), P(i + 1 + wv, y0, DK), P(i + 1 + wv, y1b, DK), P(i - wv, y1b, DK)], hsh(i * 3 + s2, j) < 0.5 ? '#6e5644' : '#62503e');
        poly([P(i - wv, y0, DK), P(i + 1 + wv, y0, DK), P(i + 1 + wv, y0 + 0.03, DK), P(i - wv, y0 + 0.03, DK)], '#8a7058', 0.7); // 널 윗모서리 빛
        poly([P(i - wv, y1b, DK), P(i + 1 + wv, y1b, DK), P(i + 1 + wv, j + (s2 + 1) / 3, DK), P(i - wv, j + (s2 + 1) / 3, DK)], '#241a14'); // 널 사이 틈
        if (hsh(i * 5 + s2, j * 3) < 0.3) { const [nx, ny] = P(i + 0.15, y0 + 0.14, DK); g.fillStyle = '#2a201a'; g.fillRect(Math.round(nx), Math.round(ny), 1, 1); const [mx, my] = P(i + 0.85, y0 + 0.14, DK); g.fillRect(Math.round(mx), Math.round(my), 1, 1); } // 못 자국
      }
    }
    // 오른쪽 옆면 (+i) · 앞면 (+j): 갑판 두께 + 젖은 아랫단
    { const z0 = DK - TH2;
      poly([P(PIER.i1, PIER.j0, DK), P(PIER.i1, pj1, DK), P(PIER.i1, pj1, z0), P(PIER.i1, PIER.j0, z0)], '#3a2c22');
      poly([P(PIER.i1, PIER.j0, z0 + 1.5), P(PIER.i1, pj1, z0 + 1.5), P(PIER.i1, pj1, z0), P(PIER.i1, PIER.j0, z0)], '#1e1814');
      poly([P(PIER.i0, pj1, DK), P(PIER.i1, pj1, DK), P(PIER.i1, pj1, z0), P(PIER.i0, pj1, z0)], '#4a3a2e');
      poly([P(PIER.i0, pj1, z0 + 1.5), P(PIER.i1, pj1, z0 + 1.5), P(PIER.i1, pj1, z0), P(PIER.i0, pj1, z0)], '#2a201a');
      g.strokeStyle = 'rgba(150,124,96,0.8)'; g.lineWidth = 1; g.beginPath();
      { const a1 = P(PIER.i1, PIER.j0, DK), b1 = P(PIER.i1, pj1, DK), c1 = P(PIER.i0, pj1, DK); g.moveTo(a1[0], a1[1]); g.lineTo(b1[0], b1[1]); g.lineTo(c1[0], c1[1]); } g.stroke(); }
    // 끝의 키 큰 계선주 둘 (갑판 위로 솟는다)
    post(PIER.i0 + 0.12, pj1 - 0.15, DK + 9); post(PIER.i1 - 0.12, pj1 - 0.15, DK + 9);
  }
  // 4) 수평선 안개: 물가에서 멀어질수록(j가 작을수록) 하늘빛 안개에 녹는다 — 칸 좌표로 칠해 이음매가 없다
  if (j0 < 2) {
    g.save();
    g.setTransform(TW / 2, TH / 2, -TW / 2, TH / 2, -minX + 6, -minY + 3);
    const gr = g.createLinearGradient(0, -22, 0, 2);
    gr.addColorStop(0, 'rgba(110,98,112,1)'); gr.addColorStop(0.55, 'rgba(110,98,112,0.6)'); gr.addColorStop(1, 'rgba(110,98,112,0)');
    g.fillStyle = gr; g.fillRect(i0 - 1, j0 - 1, SHORE_CHUNK + 2, Math.min(j1, 2) - j0 + 1);
    g.restore();
  }
  // 5) 33차: 해변 양 끝 너머는 짙은 안개 벽 (곶 바위 너머로 아무것도 보이지 않는다)
  if (i0 < -2 || i1 > SHORE_W + 1) {
    g.save();
    g.setTransform(TW / 2, TH / 2, -TW / 2, TH / 2, -minX + 6, -minY + 3);
    const fogCol = (a: number) => `rgba(122,112,126,${a})`;
    const gw = g.createLinearGradient(-2, 0, -13, 0);
    gw.addColorStop(0, fogCol(0)); gw.addColorStop(0.5, fogCol(0.7)); gw.addColorStop(1, fogCol(1));
    const ge = g.createLinearGradient(SHORE_W + 1, 0, SHORE_W + 12, 0);
    ge.addColorStop(0, fogCol(0)); ge.addColorStop(0.5, fogCol(0.7)); ge.addColorStop(1, fogCol(1));
    if (i0 < -2) { g.fillStyle = gw; g.fillRect(Math.min(i0, -40) - 2, j0 - 2, -2 - Math.min(i0, -40) + 2, SHORE_CHUNK + 4); }
    if (i1 > SHORE_W + 1) { g.fillStyle = ge; g.fillRect(SHORE_W + 1, j0 - 2, Math.max(i1, SHORE_W + 40) - SHORE_W + 2, SHORE_CHUNK + 4); }
    g.restore();
  }
  g.restore();
  // 이 덩어리의 마름모(2~3px 넉넉히)만 남긴다 — 옆 덩어리와 겹치는 띠는 같은 그림이라 이음매가 없다
  g.globalCompositeOperation = 'destination-in';
  g.beginPath(); { const a = P(i0, j0, 0), b = P(i1, j0, 0), d = P(i1, j1, 0), e = P(i0, j1, 0); g.moveTo(a[0], a[1] - 3); g.lineTo(b[0] + 6, b[1]); g.lineTo(d[0], d[1] + 3); g.lineTo(e[0] - 6, e[1]); } g.closePath();
  g.fillStyle = '#000'; g.fill();
  g.globalCompositeOperation = 'source-over';
  return { canvas: c, x: minX - 6, y: minY - 3 };
}

/** 33차: 해변 양 끝의 바위 곶 — 모래밭에서 바다로 뻗어 나간 검은 바위 무더기 (끝 쪽일수록 높고, 바다 쪽엔 바위섬) */
export interface CapeRock { i: number; j: number; w: number; d: number; h: number; v: number }
export function capeRocks(): CapeRock[] {
  const out: CapeRock[] = [];
  for (const side of [-1, 1] as const) {
    for (let a = 0; a < 9; a += 1.15) for (let j = -9; j < SHORE_H + 9; j += 1.2) {
      const sea = j < shoreF(side < 0 ? 0 : SHORE_W) - 0.5;
      const reach = sea ? 4.5 - (shoreF(0) - j) * 0.35 : 9; // 바다 쪽으로 갈수록 곶이 가늘어진다
      if (a > reach) continue;
      const n = hsh(a * 7 + (side + 3), j * 3);
      if (n > (a < 2 ? 0.92 : a < 5 ? 0.75 : 0.55)) continue;
      const w = 0.9 + hsh(j, a) * 1.6, d = 0.9 + hsh(a, j + 9) * 1.4;
      const i = side < 0 ? 0.6 - a - w : SHORE_W - 1.6 + a;
      const h = Math.round((sea ? 26 : 14) + hsh(a + 3, j) * (sea ? 50 : 34) + (a > 3 ? 18 : 0));
      out.push({ i, j: j + hsh(a, j * 5) * 0.6, w, d, h, v: Math.floor(hsh(j * 3, a * 5) * 4) });
    }
  }
  return out;
}
/** 바위 하나 (거친 덩어리: 위는 밝고 옆은 어둡게, 물에 잠긴 밑동은 젖어 검다) */
export function drawCapeRock(r: CapeRock): { canvas: HTMLCanvasElement; x: number; y: number } {
  const { i, j, w, d, h } = r;
  const i1 = i + w, j1 = j + d;
  const minX = (i - j1) * (TW / 2) - 6, maxX = (i1 - j) * (TW / 2) + 6;
  const minY = (i + j) * (TH / 2) - h - 6, maxY = (i1 + j1) * (TH / 2) + 6;
  const { c, g, P, poly } = painter(minX, minY, maxX - minX, maxY - minY);
  const tones = [['#3e3a3c', '#2c2a2c', '#1e1c1e', '#565052'], ['#4a423c', '#34302c', '#24201e', '#62584e'], ['#38383e', '#28282e', '#1a1a20', '#504e58'], ['#443c3a', '#302a28', '#201c1c', '#5c524c']][r.v % 4];
  const k = (a: number, b: number) => hsh(i * 13 + a, j * 7 + b);
  // 깎인 윗면: 네 모서리 높이를 들쭉날쭉
  const zA = h * (0.75 + k(1, 1) * 0.25), zB = h * (0.6 + k(2, 2) * 0.35), zC = h * (0.5 + k(3, 3) * 0.4), zD = h * (0.7 + k(4, 4) * 0.3);
  const ins = 0.18;
  poly([P(i1, j, 0), P(i1, j1, 0), P(i1 - ins, j1 - ins, zC), P(i1 - ins, j + ins, zB)], tones[1]); // 오른쪽 면
  poly([P(i, j1, 0), P(i1, j1, 0), P(i1 - ins, j1 - ins, zC), P(i + ins, j1 - ins, zD)], tones[2]); // 앞면
  poly([P(i + ins, j + ins, zA), P(i1 - ins, j + ins, zB), P(i1 - ins, j1 - ins, zC), P(i + ins, j1 - ins, zD)], tones[0]); // 윗면
  poly([P(i + ins + 0.1, j + ins + 0.1, zA), P(i + w * 0.55, j + ins + 0.05, (zA + zB) / 2), P(i + ins + 0.15, j + d * 0.5, (zA + zD) / 2)], tones[3]); // 빛 받는 모서리
  // 금 · 따개비 · 젖은 밑동
  g.strokeStyle = 'rgba(10,10,12,0.6)'; g.lineWidth = 1;
  for (let n = 0; n < 3; n++) { const a = P(i1 - ins, j + d * (0.2 + n * 0.3), h * (0.2 + k(n, 9) * 0.5)), b = P(i1 - ins * 0.5, j + d * (0.3 + n * 0.3), h * (0.05 + k(9, n) * 0.3)); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }
  poly([P(i, j1, 0), P(i1, j1, 0), P(i1, j1, 5), P(i, j1, 5)], 'rgba(14,16,18,0.55)');
  poly([P(i1, j, 0), P(i1, j1, 0), P(i1, j1, 5), P(i1, j, 5)], 'rgba(14,16,18,0.5)');
  for (let n = 0; n < 5; n++) { const [x, y] = P(i + 0.2 + k(n, 3) * (w - 0.4), j1, 3 + k(3, n) * 8); g.fillStyle = 'rgba(200,196,184,0.5)'; g.fillRect(Math.round(x), Math.round(y), 1, 1); }
  return { canvas: c, x: minX, y: minY };
}

/** (예전 한 장짜리) 해변 전체 — 관리자 미리보기 등에서 걸을 수 있는 곳만 한 장으로 */
export function drawShore(z: Zone): { canvas: HTMLCanvasElement; x: number; y: number } {
  const parts: { canvas: HTMLCanvasElement; x: number; y: number }[] = [];
  for (let cj = Math.floor(-6 / SHORE_CHUNK); cj * SHORE_CHUNK < z.H + 6; cj++) for (let ci = Math.floor(-6 / SHORE_CHUNK); ci * SHORE_CHUNK < z.W + 6; ci++) parts.push(drawShoreChunk(ci * SHORE_CHUNK, cj * SHORE_CHUNK));
  const x0 = Math.min(...parts.map((p) => p.x)), y0 = Math.min(...parts.map((p) => p.y));
  const x1 = Math.max(...parts.map((p) => p.x + p.canvas.width)), y1 = Math.max(...parts.map((p) => p.y + p.canvas.height));
  const c = document.createElement('canvas');
  c.width = Math.ceil(x1 - x0); c.height = Math.ceil(y1 - y0);
  const g = c.getContext('2d')!;
  for (const p of parts) g.drawImage(p.canvas, p.x - x0, p.y - y0);
  return { canvas: c, x: x0, y: y0 };
}

/** 해변의 물건: 엎은 고깃배 · 그물 장대 · 떠밀려 온 잡동사니 · 통나무 */
export function drawShoreFurn(f: Furn): { canvas: HTMLCanvasElement; x: number; y: number; k?: number } {
  if (f.kind === 'feast') return drawFeast(f);
  if (f.kind === 'yacht') return drawYacht(f);
  if (f.kind === 'mermaid') return drawMermaid(f);
  if (f.kind === 'bigdrift') return drawBigDrift(f);
  const { i, j, w, d, h } = f;
  const i1 = i + w, j1 = j + d;
  const extra = f.kind === 'netpole' ? 8 : 12;
  const minX = (i - j1) * (TW / 2) - 6, maxX = (i1 - j) * (TW / 2) + 6;
  const minY = (i + j) * (TH / 2) - h - extra, maxY = (i1 + j1) * (TH / 2) + 4;
  const { c, g, P, poly } = painter(minX, minY, maxX - minX, maxY - minY);
  const v = f.v ?? 0;
  if (f.kind === 'boat') {
    // 엎어 놓은 나무배: 둥근 바닥이 하늘을 본다. 벗겨진 푸른 칠, 따개비
    poly([P(i + 0.1, j + 0.15, 0), P(i1 - 0.1, j + 0.15, 0), P(i1 - 0.1, j1 - 0.15, 0), P(i + 0.1, j1 - 0.15, 0)], 'rgba(30,24,20,0.35)');
    for (let k = 0; k < 6; k++) {
      const t0 = k / 6, t1 = (k + 1) / 6;
      const zz = (t: number) => Math.sin(t * Math.PI) * h;
      const yy = (t: number) => j + 0.15 + t * (d - 0.3);
      poly([P(i + 0.2, yy(t0), zz(t0)), P(i1 - 0.2, yy(t0), zz(t0)), P(i1 - 0.2, yy(t1), zz(t1)), P(i + 0.2, yy(t1), zz(t1))], k % 2 ? '#3e5a66' : '#466670');
    }
    poly([P(i1 - 0.2, j + 0.15, 0), P(i1 - 0.2, j1 - 0.15, 0), P(i1, j1 - 0.3, h * 0.6), P(i1, j + 0.3, h * 0.6)], '#5a4a3c'); // 고물
    for (let k = 0; k < 14; k++) { const [x, y] = P(i + 0.4 + hsh(k, 1) * (w - 0.8), j + 0.3 + hsh(k, 2) * 0.4, h * 0.7); g.fillStyle = k % 3 ? '#8a7e6a' : '#c8bca8'; g.fillRect(Math.round(x), Math.round(y), 2, 1); }
    const [px, py] = P(i + 0.5, j1 - 0.1, 0); g.fillStyle = '#7a6a54'; g.fillRect(Math.round(px), Math.round(py) - 2, 18, 2); // 노
  } else if (f.kind === 'netpole') {
    const [x, y] = P(i + 0.5, j + 0.5, 0);
    g.fillStyle = '#4a3a2c'; g.fillRect(Math.round(x) - 1, Math.round(y) - h, 3, h);
    g.strokeStyle = 'rgba(120,128,110,0.8)'; g.lineWidth = 1;
    for (let k = 0; k < 7; k++) { g.beginPath(); g.moveTo(x + 1, y - h + 4 + k * 3); g.quadraticCurveTo(x + (v ? -16 : 16), y - h + 10 + k * 3, x + (v ? -30 : 30), y - h + 6 + k * 3); g.stroke(); }
    for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(x + (v ? -k * 5 : k * 5), y - h + 4); g.lineTo(x + (v ? -k * 5 : k * 5) + (v ? -2 : 2), y - h + 24); g.stroke(); }
    g.fillStyle = '#c8402a'; g.fillRect(Math.round(x) + (v ? -24 : 20), Math.round(y) - h + 22, 4, 4); // 부표
  } else if (f.kind === 'drift') {
    const [ax, ay] = P(i + 0.1, j + 0.5, 3), [bx, by] = P(i1 - 0.1, j + 0.5, 3);
    g.strokeStyle = '#6e6252'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.stroke();
    g.strokeStyle = '#8e8270'; g.lineWidth = 2; g.beginPath(); g.moveTo(ax, ay - 2); g.lineTo(bx, by - 2); g.stroke();
    g.strokeStyle = '#5a4e40'; g.lineWidth = 2; g.beginPath(); g.moveTo(ax + 8, ay); g.lineTo(ax + 2, ay - 9); g.stroke();
  } else {
    // flot: 떠밀려 온 잡동사니 — 타이어 · 깨진 플라스틱 의자 · 나무 상자 · 병 무더기 · 그물 뭉치 · 뒤집힌 텔레비전 · 슬리퍼 한 짝
    const [x, y] = P(i + 0.5, j + 0.5, 0);
    const X = Math.round(x), Y = Math.round(y);
    g.fillStyle = 'rgba(30,24,20,0.3)'; g.beginPath(); g.ellipse(X, Y + 1, 12, 4, 0, 0, Math.PI * 2); g.fill();
    if (v === 0) { g.fillStyle = '#1e1c1c'; g.beginPath(); g.ellipse(X, Y - 3, 10, 6, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#5e5a52'; g.beginPath(); g.ellipse(X, Y - 4, 4, 2.4, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#34302e'; g.fillRect(X - 9, Y - 4, 3, 1); }
    else if (v === 1) { g.fillStyle = '#b8b2a4'; g.fillRect(X - 7, Y - 10, 12, 3); g.fillRect(X - 7, Y - 10, 2, 10); g.fillRect(X + 3, Y - 8, 2, 8); g.fillStyle = '#9a9488'; g.fillRect(X - 6, Y - 16, 10, 6); }
    else if (v === 2) { g.fillStyle = '#7a5a3a'; g.fillRect(X - 8, Y - 10, 16, 10); g.fillStyle = '#5e4630'; g.fillRect(X - 8, Y - 6, 16, 1); g.fillRect(X - 8, Y - 2, 16, 1); g.fillStyle = '#3a2c20'; g.fillRect(X + 3, Y - 10, 2, 10); }
    else if (v === 3) { for (let k = 0; k < 5; k++) { g.fillStyle = k % 2 ? '#3a5a3a' : '#6a8a8a'; g.fillRect(X - 8 + k * 3, Y - 4 - (k % 2) * 2, 2, 5); } g.fillStyle = '#c8b88a'; g.fillRect(X + 4, Y - 2, 4, 2); }
    else if (v === 4) { g.fillStyle = '#4a5a4a'; for (let k = 0; k < 12; k++) g.fillRect(X - 9 + Math.round(hsh(k, 9) * 16), Y - 6 + Math.round(hsh(k, 8) * 6), 3, 1); g.fillStyle = '#c8402a'; g.fillRect(X + 4, Y - 7, 3, 3); }
    else if (v === 5) { g.fillStyle = '#2a2a2e'; g.fillRect(X - 8, Y - 12, 16, 12); g.fillStyle = '#4a4e56'; g.fillRect(X - 6, Y - 10, 12, 8); g.fillStyle = '#7a8a9a'; g.fillRect(X - 5, Y - 9, 3, 2); }
    else { g.fillStyle = '#3a6ab0'; g.fillRect(X - 5, Y - 3, 9, 3); g.fillStyle = '#e8e4da'; g.fillRect(X - 3, Y - 4, 4, 1); }
  }
  return { canvas: c, x: minX, y: minY };
}

/** 바다에 엎드려 떠 있는 익사체 (화면 그림, 2배 크기 · 반으로 줄여 쓴다) */
export function drownedCanvas(v: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 96; c.height = 40;
  const g = c.getContext('2d')!;
  const shirt = ['#5a6a7a', '#7a5a4a', '#8a8478', '#4a5a4a'][v % 4];
  const skin = ['#b8aaa0', '#a89a92', '#9a8e88', '#c2b4aa'][v % 4];
  g.fillStyle = 'rgba(20,30,34,0.35)'; g.beginPath(); g.ellipse(48, 24, 40, 10, 0, 0, Math.PI * 2); g.fill();
  // 팔을 벌리고 엎드린 몸: 등 · 머리(검은 머리칼이 물에 퍼짐) · 두 팔 · 다리는 물에 잠겨 흐리게
  g.fillStyle = shirt; g.beginPath(); g.ellipse(46, 20, 15, 7, -0.12, 0, Math.PI * 2); g.fill();
  g.fillStyle = skin; g.fillRect(16, 16, 20, 4); g.fillRect(56, 18, 22, 4); g.fillRect(12, 15, 5, 5); g.fillRect(77, 17, 5, 5);
  g.fillStyle = '#1a1614'; g.beginPath(); g.ellipse(64, 15, 7, 5, 0, 0, Math.PI * 2); g.fill();
  for (let k = 0; k < 6; k++) g.fillRect(64 + k * 2, 11 + (k % 3), 3, 1);
  g.globalAlpha = 0.45; g.fillStyle = '#4a4a50'; g.fillRect(22, 22, 14, 4); g.fillRect(22, 26, 12, 3); g.globalAlpha = 1;
  // 물이 몸 가장자리를 덮는다
  g.strokeStyle = 'rgba(210,216,222,0.55)'; g.lineWidth = 1;
  g.beginPath(); g.ellipse(48, 21, 36, 9, 0, 0.1, Math.PI - 0.1); g.stroke();
  return c;
}

// ───────────────────────── 114차 후속: 해변 양 끝 ─────────────────────────
/** 2배로 그리는 붓 — 가까이 들여다볼 물건은 두 배 밀도로 그리고, 세상은 반으로 줄여 붙인다 (k = 2) */
function painter2(minX: number, minY: number, W: number, H: number) {
  const K = 2, c = document.createElement('canvas');
  c.width = Math.ceil(W) * K; c.height = Math.ceil(H) * K;
  const g = c.getContext('2d')!;
  g.scale(K, K);
  g.lineCap = 'round'; g.lineJoin = 'round';
  const P = (x: number, y: number, z: number): Pt => [(x - y) * (TW / 2) - minX, (x + y) * (TH / 2) - z - minY];
  const poly = (pts: Pt[], fill: string, alpha = 1) => {
    g.globalAlpha = alpha;
    g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
    for (const p of pts.slice(1)) g.lineTo(p[0], p[1]);
    g.closePath(); g.fillStyle = fill; g.fill();
    g.globalAlpha = 1;
  };
  const line = (a: Pt, b: Pt, col: string, w = 1) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); };
  const ell = (x: number, y: number, rx: number, ry: number, fill: string, rot = 0) => { g.fillStyle = fill; g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); g.fill(); };
  /** 세로 면 (가로 a→b, 높이 z0→z1) */
  const wallQ = (a: [number, number], b: [number, number], z0: number, z1: number, fill: string, alpha = 1) => poly([P(a[0], a[1], z0), P(b[0], b[1], z0), P(b[0], b[1], z1), P(a[0], a[1], z1)], fill, alpha);
  /** 가로 면 (높이 z의 네모: x0..x1 × y0..y1) */
  const flat = (x0: number, y0: number, x1: number, y1: number, z: number, fill: string, alpha = 1) => poly([P(x0, y0, z), P(x1, y0, z), P(x1, y1, z), P(x0, y1, z)], fill, alpha);
  return { c, g, P, poly, line, ell, wallQ, flat };
}

/**
 * 열세 자리 식탁: 흰 식탁보를 늘어뜨린 긴 상, 양옆 여섯씩 붉은 우단 의자 + 동쪽 끝 금빛 상석 하나.
 * 상 위엔 술병(포도주 · 샴페인 · 위스키 · 소주 · 보드카)과 잔이 가득, 금 촛대 셋에 촛불. 상석의 잔만 비어 있다.
 */
function drawFeast(f: Furn) {
  const { i, j, w, d } = f;
  const i1 = i + w, j1 = j + d;
  const minX = (i - j1) * (TW / 2) - 10, maxX = (i1 - j) * (TW / 2) + 10;
  const minY = (i + j) * (TH / 2) - 72, maxY = (i1 + j1) * (TH / 2) + 8;
  const { c, g, P, poly, line, ell, wallQ, flat } = painter2(minX, minY, maxX - minX, maxY - minY);
  const TI0 = i + 1, TI1 = i + 8.6, TJ0 = j + 1.05, TJ1 = j + 2.85, TZ = 21, JC = (TJ0 + TJ1) / 2;
  const WAL = '#3e2216', WAL2 = '#5a3424', VEL = '#7e1826', VEL2 = '#a2293a', GOLD = '#c9a245', GOLD2 = '#f0d27a';
  // 그림자 (모래 위)
  flat(i + 0.6, j + 0.25, i1 - 0.4, j1 - 0.15, 0, 'rgba(24,18,16,0.16)');
  flat(TI0 - 0.2, TJ0 - 0.1, TI1 + 0.3, TJ1 + 0.35, 0, 'rgba(18,12,10,0.25)');
  const chairCs: number[] = []; for (let n = 0; n < 6; n++) chairCs.push(TI0 + 0.75 + n * 1.22);
  /** 의자 하나 — side: 등받이가 붙은 쪽 (n = 북쪽 · s = 남쪽 · e = 동쪽 상석) */
  const chair = (ci: number, cj: number, side: 'n' | 's' | 'e') => {
    const a = side === 'e' ? 0.36 : 0.32, b = side === 'e' ? 0.38 : 0.3, SZ = 13;
    const x0 = ci - a, x1 = ci + a, y0 = cj - b, y1 = cj + b;
    for (const [lx, ly] of [[x0 + 0.05, y0 + 0.05], [x1 - 0.05, y0 + 0.05], [x0 + 0.05, y1 - 0.05], [x1 - 0.05, y1 - 0.05]] as const) line(P(lx, ly, 0), P(lx, ly, SZ), WAL, 1.1);
    const back = () => {
      if (side === 'n') {
        wallQ([x0, y0], [x1, y0], SZ, 37, WAL);
        wallQ([x0 + 0.08, y0], [x1 - 0.08, y0], SZ + 4, 34.5, VEL);
        wallQ([x0 + 0.08, y0], [x1 - 0.08, y0], 32.5, 34.5, VEL2);
        for (const xx of [x0, x1]) { const [px, py] = P(xx, y0, 38.2); ell(px, py, 1, 1, GOLD); }
      } else if (side === 's') { // 앞에서 보이는 등 — 살대만 (상 위가 가려지지 않게)
        for (const xx of [x0 + 0.04, x1 - 0.04]) line(P(xx, y1, SZ), P(xx, y1, 35), WAL2, 1.5);
        line(P(x0, y1, 34.4), P(x1, y1, 34.4), WAL2, 2);
        line(P(x0, y1, 27), P(x1, y1, 27), WAL, 0.9);
        line(P(ci, y1, SZ + 1), P(ci, y1, 34), WAL, 1.6);
        for (const xx of [x0 + 0.04, x1 - 0.04]) { const [px, py] = P(xx, y1, 36.2); ell(px, py, 0.9, 0.9, GOLD); }
      } else { // 상석: 금테 두른 높은 등받이 · 왕관 같은 꼭대기
        wallQ([x1, y0], [x1, y1], SZ, 50, '#8a6420');
        wallQ([x1, y0 + 0.07], [x1, y1 - 0.07], SZ + 3, 47.5, VEL);
        wallQ([x1, y0 + 0.07], [x1, y1 - 0.07], 45.5, 47.5, VEL2);
        line(P(x1, y0, 50), P(x1, y1, 50), GOLD2, 1.1);
        for (const [t, zz] of [[0.12, 52.5], [0.5, 56], [0.88, 52.5]] as const) { const [px, py] = P(x1, y0 + (y1 - y0) * t, zz); ell(px, py, 1.1, 1.1, GOLD); ell(px - 0.3, py - 0.3, 0.4, 0.4, GOLD2); }
      }
    };
    if (side !== 's') back();
    flat(x0, y0, x1, y1, SZ, VEL); flat(x0 + 0.06, y0 + 0.06, x1 - 0.1, y1 - 0.12, SZ + 0.4, VEL2, 0.55);
    wallQ([x0, y1], [x1, y1], SZ - 2.4, SZ, '#4a0e16'); wallQ([x1, y0], [x1, y1], SZ - 2.4, SZ, '#3a0a12');
    if (side === 's') back();
  };
  // 1) 북쪽 의자 여섯 (상 뒤)
  for (const ci of chairCs) chair(ci, j + 0.55, 'n');
  // 2) 상: 다리 · 늘어진 식탁보 · 윗면 · 가운데 붉은 띠
  for (const [lx, ly] of [[TI0 + 0.2, TJ1 - 0.2], [TI1 - 0.2, TJ1 - 0.2], [TI1 - 0.2, TJ0 + 0.2], [(TI0 + TI1) / 2, TJ1 - 0.2]] as const) line(P(lx, ly, 0), P(lx, ly, 10), '#2e1a12', 1.8);
  wallQ([TI0, TJ1], [TI1, TJ1], 8, TZ, '#e6dfd2');
  wallQ([TI1, TJ0], [TI1, TJ1], 8, TZ, '#cdc5b6');
  for (let x = TI0 + 0.35; x < TI1; x += 0.55) line(P(x, TJ1, 8.5), P(x, TJ1, TZ - 1), 'rgba(150,138,120,0.35)', 0.6); // 주름
  for (let y = TJ0 + 0.3; y < TJ1; y += 0.5) line(P(TI1, y, 8.5), P(TI1, y, TZ - 1), 'rgba(120,110,96,0.35)', 0.6);
  line(P(TI0, TJ1, 8), P(TI1, TJ1, 8), 'rgba(90,80,70,0.5)', 0.8); line(P(TI1, TJ0, 8), P(TI1, TJ1, 8), 'rgba(90,80,70,0.5)', 0.8);
  flat(TI0, TJ0, TI1, TJ1, TZ, '#f2ece1');
  flat(TI0 + 0.25, JC - 0.3, TI1 - 0.25, JC + 0.3, TZ + 0.05, '#6e1422');
  line(P(TI0 + 0.25, JC - 0.3, TZ + 0.1), P(TI1 - 0.25, JC - 0.3, TZ + 0.1), GOLD, 0.5); line(P(TI0 + 0.25, JC + 0.3, TZ + 0.1), P(TI1 - 0.25, JC + 0.3, TZ + 0.1), GOLD, 0.5);
  // 엎질러진 포도주 얼룩 (넘어진 병 앞)
  { const [sx, sy] = P(TI0 + 4.4, TJ1 - 0.45, TZ); ell(sx, sy, 4.2, 1.6, 'rgba(110,16,30,0.55)', -0.2); ell(sx + 1.5, sy + 0.6, 2, 0.8, 'rgba(110,16,30,0.45)'); }
  // 3) 상 위의 것들: 깊이(x + y) 순서로
  type Item = { x: number; y: number; draw: () => void };
  const items: Item[] = [];
  const rnd = (a: number, b: number) => hsh(a * 3.1 + i, b * 1.7 + j);
  const glass = (x: number, y: number, kind: 'red' | 'white' | 'flute' | 'rocks' | 'empty') => items.push({ x, y, draw: () => {
    const [gx, gy] = P(x, y, TZ);
    ell(gx, gy + 0.2, 1.4, 0.5, 'rgba(60,40,30,0.25)');
    if (kind === 'rocks') { // 위스키 잔: 낮은 통 · 얼음
      g.fillStyle = 'rgba(210,222,228,0.45)'; g.fillRect(gx - 1.4, gy - 3, 2.8, 3);
      g.fillStyle = '#b9752a'; g.fillRect(gx - 1.2, gy - 1.6, 2.4, 1.5); g.fillStyle = 'rgba(240,248,252,0.8)'; g.fillRect(gx - 0.6, gy - 2.2, 1, 0.9);
      return;
    }
    const tall = kind === 'flute';
    line([gx, gy], [gx, gy - (tall ? 3 : 2.6)], 'rgba(220,230,236,0.85)', 0.5);
    ell(gx, gy, 1, 0.35, 'rgba(220,230,236,0.7)');
    const by = gy - (tall ? 5.6 : 4.4), rx = tall ? 0.75 : 1.35, ry = tall ? 2.4 : 1.6;
    ell(gx, by, rx, ry, 'rgba(214,228,236,0.42)');
    if (kind !== 'empty') { g.save(); g.beginPath(); g.ellipse(gx, by, rx, ry, 0, 0, Math.PI * 2); g.clip(); g.fillStyle = kind === 'red' ? '#7a0f1e' : kind === 'white' ? '#e2cf7a' : '#f0d888'; g.fillRect(gx - rx, by - ry * (tall ? 0.5 : 0.1), rx * 2, ry * 2); g.restore(); }
    if (kind === 'flute') for (let k = 0; k < 3; k++) { g.fillStyle = 'rgba(255,250,220,0.9)'; g.fillRect(gx - 0.3 + (k % 2) * 0.5, by + 1.2 - k * 1.1, 0.4, 0.4); }
    g.strokeStyle = 'rgba(245,250,255,0.75)'; g.lineWidth = 0.35; g.beginPath(); g.ellipse(gx, by, rx, ry, 0, Math.PI * 1.15, Math.PI * 1.55); g.stroke();
  } });
  const bottle = (x: number, y: number, kind: number) => items.push({ x, y, draw: () => {
    const [bx, by] = P(x, y, TZ);
    ell(bx, by + 0.3, 2, 0.7, 'rgba(50,30,24,0.3)');
    // 0 포도주(검붉은) · 1 포도주(초록) · 2 샴페인 · 3 위스키(네모 호박색) · 4 소주(초록 작은 병) · 5 보드카(맑은 병)
    const spec = [['#2a0e14', '#8a1020', 2.2, 9, 4], ['#1f3a26', '#c9a245', 2.2, 9, 4], ['#1c3a22', '#d6b04a', 2.5, 8.5, 5], ['rgba(168,98,30,0.92)', '#141010', 2.8, 7.5, 2], ['rgba(70,160,96,0.85)', '#e8efe8', 1.8, 6, 2.6], ['rgba(214,226,232,0.6)', '#c8302a', 2, 8.6, 3]] as const;
    const [body, cap, bw, bh, nh] = spec[kind];
    g.fillStyle = body;
    if (kind === 3) g.fillRect(bx - bw / 2, by - bh, bw, bh);
    else { g.beginPath(); g.moveTo(bx - bw / 2, by); g.lineTo(bx - bw / 2, by - bh + 1.6); g.quadraticCurveTo(bx - bw / 2, by - bh, bx - 0.5, by - bh - 0.3); g.lineTo(bx + 0.5, by - bh - 0.3); g.quadraticCurveTo(bx + bw / 2, by - bh, bx + bw / 2, by - bh + 1.6); g.lineTo(bx + bw / 2, by); g.closePath(); g.fill(); }
    g.fillRect(bx - 0.5, by - bh - nh, 1, nh);
    g.fillStyle = cap; g.fillRect(bx - 0.6, by - bh - nh - 0.4, 1.2, kind === 2 ? 2.6 : 1.4);
    // 상표 · 빛 한 줄
    g.fillStyle = kind === 4 ? 'rgba(236,244,236,0.9)' : kind === 3 ? '#1a1410' : '#efe6cc'; g.fillRect(bx - bw / 2 + 0.25, by - bh * 0.62, bw - 0.5, bh * 0.3);
    if (kind === 3) { g.fillStyle = GOLD; g.fillRect(bx - 0.6, by - bh * 0.55, 1.2, 0.4); }
    g.fillStyle = 'rgba(255,255,255,0.32)'; g.fillRect(bx - bw / 2 + 0.35, by - bh + 1.2, 0.45, bh - 2);
  } });
  // 자리마다 잔 하나 (상석은 비어 있다)
  chairCs.forEach((ci, n) => { glass(ci + 0.05, TJ0 + 0.3, (['red', 'flute', 'white', 'red', 'rocks', 'flute'] as const)[n]); glass(ci - 0.05, TJ1 - 0.32, (['flute', 'red', 'rocks', 'white', 'red', 'red'] as const)[n]); });
  glass(TI1 - 0.35, JC, 'empty');
  // 술병: 붉은 띠를 따라 (몇은 띠 밖에도)
  for (let n = 0; n < 15; n++) {
    const x = TI0 + 0.45 + n * 0.5 + (rnd(n, 1) - 0.5) * 0.2, y = JC + (rnd(n, 2) - 0.5) * 0.5;
    if (Math.abs(x - (TI0 + 4.1)) < 0.35) continue; // 넘어진 병 자리
    bottle(x, y, Math.floor(rnd(n, 3) * 6));
  }
  bottle(TI0 + 1.5, TJ1 - 0.75, 3); bottle(TI1 - 1.1, TJ0 + 0.7, 4); bottle(TI0 + 6.3, TJ1 - 0.72, 4); glass(TI0 + 2.6, TJ0 + 0.85, 'rocks'); glass(TI1 - 2.2, TJ1 - 0.85, 'flute');
  // 넘어진 병 (목이 남쪽으로)
  items.push({ x: TI0 + 4.1, y: JC + 0.1, draw: () => {
    const a = P(TI0 + 3.8, JC - 0.1, TZ + 1.1), b = P(TI0 + 4.45, JC + 0.55, TZ + 1.1);
    line(a, b, '#2a0e14', 2.4); line(b, P(TI0 + 4.6, JC + 0.75, TZ + 1), '#2a0e14', 1); line(a, b, 'rgba(255,255,255,0.25)', 0.5);
  } });
  // 얼음 통 (은빛 · 병 목이 비죽)
  items.push({ x: TI0 + 3.1, y: JC - 0.35, draw: () => {
    const [bx, by] = P(TI0 + 3.1, JC - 0.35, TZ);
    g.fillStyle = '#9ea4aa'; g.fillRect(bx - 2, by - 4.6, 4, 4.6); ell(bx, by, 2, 0.7, '#8a9096'); ell(bx, by - 4.6, 2, 0.7, '#d8dde2');
    g.fillStyle = 'rgba(255,255,255,0.4)'; g.fillRect(bx - 1.5, by - 4.2, 0.6, 3.8);
    g.fillStyle = '#1c3a22'; g.fillRect(bx - 0.5, by - 8.4, 1, 4); g.fillStyle = '#d6b04a'; g.fillRect(bx - 0.6, by - 9.4, 1.2, 1.6);
  } });
  // 금 촛대 셋 (불 켜진 초 셋씩)
  for (const x of [TI0 + 1.6, (TI0 + TI1) / 2 + 0.2, TI1 - 1.5]) items.push({ x, y: JC, draw: () => {
    const [cx, cy] = P(x, JC, TZ);
    ell(cx, cy, 1.6, 0.6, '#8a6a22'); line([cx, cy], [cx, cy - 9], GOLD, 0.9);
    line([cx - 3, cy - 9], [cx + 3, cy - 9], GOLD, 0.8); line([cx - 3, cy - 9], [cx - 3, cy - 10.5], GOLD, 0.7); line([cx + 3, cy - 9], [cx + 3, cy - 10.5], GOLD, 0.7);
    for (const [ox, oz] of [[-3, 10.5], [0, 9], [3, 10.5]] as const) {
      g.fillStyle = '#efe6cc'; g.fillRect(cx + ox - 0.5, cy - oz - 4.5, 1, 4.5);
      const fy = cy - oz - 5.8;
      const gr = g.createRadialGradient(cx + ox, fy, 0, cx + ox, fy, 4.5); gr.addColorStop(0, 'rgba(255,214,140,0.55)'); gr.addColorStop(1, 'rgba(255,214,140,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(cx + ox, fy, 4.5, 0, Math.PI * 2); g.fill();
      ell(cx + ox, fy, 0.55, 1.1, '#ffd27a'); ell(cx + ox, fy + 0.3, 0.25, 0.5, '#fff4d0');
    }
  } });
  items.sort((a, b) => a.x + a.y - (b.x + b.y));
  for (const it of items) it.draw();
  // 4) 동쪽 끝 상석 · 남쪽 의자 여섯 (앞)
  chair(TI1 + 0.62, JC, 'e');
  for (const ci of chairCs) chair(ci, j1 - 0.55, 's');
  return { canvas: c, x: minX, y: minY, k: 2 };
}

/**
 * 하얀 요트: 뱃머리를 동쪽(+i)으로 둔 호화 모터 요트 — 흰 선체 · 남색 띠 · 짙은 유리 선실(불이 켜져 있다) · 플라이브리지 · 하드톱 · 레이더.
 * 고물엔 이름 자리가 비어 있고, 뱃머리에서 닻줄이 물로 팽팽히 내려간다.
 */
function drawYacht(f: Furn) {
  const { i, j, w, d } = f;
  const i1 = i + w, j1 = j + d;
  const minX = (i - j1) * (TW / 2) - 14, maxX = (i1 - j) * (TW / 2) + 26;
  const minY = (i + j) * (TH / 2) - 66, maxY = (i1 + j1) * (TH / 2) + 14;
  const { g, c, P, poly, line, ell, wallQ, flat } = painter2(minX, minY, maxX - minX, maxY - minY);
  const X0 = i + 0.2, XM = i + 7.4, XB = i + 10.8, JC = j + 1.5, HB = 1.2;
  const jA = JC - HB, jB = JC + HB;
  const deckZ = (x: number) => 15 + Math.max(0, x - XM) / (XB - XM) * 4.5;
  // 물 위 그림자 · 물빛 반사
  poly([P(X0, jA, 0), P(XM, jA, 0), P(XB, JC, 0), P(XM, jB + 0.5, 0), P(X0, jB + 0.5, 0)], 'rgba(20,28,34,0.35)');
  for (let k = 0; k < 9; k++) { const x = X0 + 0.6 + k * 1.15, a = P(x, jB + 0.35 + (k % 2) * 0.25, 0), b = P(x + 0.55, jB + 0.35 + (k % 2) * 0.25, 0); line([a[0], a[1] + 1.5], [b[0], b[1] + 1.5], 'rgba(236,240,244,0.22)', 0.8); }
  // 선체 남쪽 면 (고물 → 허리) · 뱃머리 남쪽 면 (허리 → 이물)
  const side = (a: [number, number], b: [number, number], fill: string) => poly([P(a[0], a[1], 0), P(b[0], b[1], 0), P(b[0], b[1], deckZ(b[0])), P(a[0], a[1], deckZ(a[0]))], fill);
  side([X0, jB], [XM, jB], '#f1efea');
  side([XM, jB], [XB, JC], '#e6e4de');
  // 아래쪽 그늘 · 남색 띠(물에 닿는 줄) · 파란 가는 줄
  const band = (z0: number, z1: number, fill: string) => { poly([P(X0, jB, z0), P(XM, jB, z0), P(XM, jB, z1), P(X0, jB, z1)], fill); poly([P(XM, jB, z0), P(XB - (XB - XM) * (z0 / 13), JC + HB * (z0 / 13) * 0, z0), P(XB - (XB - XM) * (z1 / 13) * 0, JC, z1), P(XM, jB, z1)], fill, 0); };
  band(0, 3.6, '#1d2a44');
  poly([P(XM, jB, 0), P(XB - 0.55, JC + 0.18, 3.6), P(XB - 0.6, JC + 0.2, 3.6 - 0.01), P(XM, jB, 3.6)], '#1d2a44');
  { const pts: Pt[] = []; for (let t = 0; t <= 1.0001; t += 0.1) pts.push(P(XM + (XB - XM) * t * 0.93, jB + (JC - jB) * t * 0.93, 3.6)); for (let t = 1; t >= -0.0001; t -= 0.1) pts.push(P(XM + (XB - XM) * t * 0.93, jB + (JC - jB) * t * 0.93, 0)); poly(pts, '#1d2a44'); }
  line(P(X0, jB, 9.5), P(XM, jB, 9.5), '#3b5a86', 0.8); line(P(XM, jB, 9.5), P(XB - 0.3, JC + 0.1, 10.2 + 4.5 * 0.9), '#3b5a86', 0.8);
  line(P(X0, jB, deckZ(X0) - 0.3), P(XM, jB, deckZ(XM) - 0.3), '#c8ccd0', 0.6); line(P(XM, jB, deckZ(XM) - 0.3), P(XB, JC, deckZ(XB) - 0.3), '#c8ccd0', 0.6);
  // 선체 둥근 창 (불빛)
  for (const x of [X0 + 2.4, X0 + 3.3, X0 + 4.2, X0 + 5.6, X0 + 6.5]) { const [px, py] = P(x, jB, 6.4); ell(px, py, 1.2, 0.85, '#1a2430'); ell(px, py, 0.7, 0.45, 'rgba(255,196,120,0.85)'); }
  // 고물 이름 자리 (비어 있다)
  { const a = P(X0 + 0.25, jB, 5.2), b = P(X0 + 1.55, jB, 5.2); g.strokeStyle = 'rgba(140,150,160,0.7)'; g.lineWidth = 0.4; g.strokeRect(Math.min(a[0], b[0]), a[1] - 3.4, Math.abs(b[0] - a[0]), 3); }
  // 갑판: 앞은 흰 갑판, 뒤는 티크
  poly([P(X0, jA, deckZ(X0)), P(XM, jA, deckZ(XM)), P(XB, JC, deckZ(XB)), P(XM, jB, deckZ(XM)), P(X0, jB, deckZ(X0))], '#ecebe6');
  flat(X0, jA, X0 + 2.2, jB, deckZ(X0) + 0.02, '#a9784a');
  for (let y = jA + 0.25; y < jB; y += 0.3) line(P(X0 + 0.05, y, deckZ(X0) + 0.05), P(X0 + 2.15, y, deckZ(X0) + 0.05), 'rgba(80,50,28,0.45)', 0.35);
  // 선실: 남쪽 면 · 비스듬한 앞면 · 지붕
  const SX0 = i + 2.4, SX1 = i + 7.6, SJ0 = JC - 0.85, SJ1 = JC + 0.85, DZ = 15, CZ = 30;
  poly([P(SX0, SJ1, DZ), P(SX1, SJ1, DZ), P(SX1 - 0.9, SJ1, CZ), P(SX0, SJ1, CZ)], '#f6f4f0');
  poly([P(SX1, SJ0, DZ), P(SX1, SJ1, DZ), P(SX1 - 0.9, SJ1, CZ), P(SX1 - 0.9, SJ0, CZ)], '#dcdad4');
  flat(SX0, SJ0, SX1 - 0.9, SJ1, CZ, '#fbfaf7');
  // 짙은 유리 띠 · 불 켜진 선실
  poly([P(SX0 + 0.3, SJ1, 19), P(SX1 - 0.4, SJ1, 19), P(SX1 - 0.82, SJ1, 26.5), P(SX0 + 0.3, SJ1, 26.5)], '#1e2834');
  for (const [x, wdt] of [[SX0 + 0.9, 0.7], [SX0 + 2.1, 1.1], [SX0 + 3.7, 0.6]] as const) poly([P(x, SJ1, 19.8), P(x + wdt, SJ1, 19.8), P(x + wdt, SJ1, 25.6), P(x, SJ1, 25.6)], 'rgba(255,190,110,0.55)');
  line(P(SX0 + 0.3, SJ1, 25.8), P(SX1 - 0.78, SJ1, 25.8), 'rgba(200,220,240,0.35)', 0.5);
  poly([P(SX1 - 0.15, SJ0 + 0.12, 18.5), P(SX1 - 0.15, SJ1 - 0.12, 18.5), P(SX1 - 0.82, SJ1 - 0.12, 27), P(SX1 - 0.82, SJ0 + 0.12, 27)], '#1a2430');
  line(P(SX1 - 0.25, SJ0 + 0.4, 19.5), P(SX1 - 0.7, SJ0 + 0.9, 26), 'rgba(220,235,250,0.45)', 0.6);
  // 플라이브리지 · 하드톱 · 레이더 · 안테나
  const FX0 = i + 3.3, FX1 = i + 6.2, FJ0 = JC - 0.7, FJ1 = JC + 0.7;
  wallQ([FX0, FJ1], [FX1, FJ1], CZ, CZ + 4, '#f2f0ec'); wallQ([FX1, FJ0], [FX1, FJ1], CZ, CZ + 4, '#dad8d2');
  flat(FX0, FJ0, FX1, FJ1, CZ + 4, '#e8e6e0');
  poly([P(FX1 - 0.05, FJ0 + 0.1, CZ + 4), P(FX1 - 0.05, FJ1 - 0.1, CZ + 4), P(FX1 - 0.3, FJ1 - 0.1, CZ + 6.5), P(FX1 - 0.3, FJ0 + 0.1, CZ + 6.5)], 'rgba(40,56,70,0.75)');
  for (const [x, y] of [[FX0 + 0.2, FJ1 - 0.1], [FX1 - 0.4, FJ1 - 0.1], [FX0 + 0.2, FJ0 + 0.1], [FX1 - 0.4, FJ0 + 0.1]] as const) line(P(x, y, CZ + 4), P(x, y, CZ + 11), '#c8ccd0', 0.5);
  flat(FX0 - 0.25, FJ0 - 0.1, FX1 + 0.1, FJ1 + 0.1, CZ + 11.2, '#fbfaf7'); wallQ([FX0 - 0.25, FJ1 + 0.1], [FX1 + 0.1, FJ1 + 0.1], CZ + 10.4, CZ + 11.2, '#e4e2dc'); wallQ([FX1 + 0.1, FJ0 - 0.1], [FX1 + 0.1, FJ1 + 0.1], CZ + 10.4, CZ + 11.2, '#d0cec8');
  { const [rx, ry] = P(FX0 + 1.2, JC, CZ + 11.2); ell(rx, ry - 1.2, 1.8, 1.2, '#f6f6f4'); ell(rx, ry - 0.6, 1.8, 0.5, '#d8d8d4'); line(P(FX0 + 2.2, JC, CZ + 11.2), P(FX0 + 2.2, JC, CZ + 19), '#b8bcc0', 0.5); const [ax, ay] = P(FX0 + 2.2, JC, CZ + 19); ell(ax, ay, 0.5, 0.5, '#e84a3a'); }
  // 난간 (기둥 · 줄)
  const rail = (a: [number, number], b: [number, number], n: number) => { for (let k = 0; k <= n; k++) { const t = k / n, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t; line(P(x, y, deckZ(x)), P(x, y, deckZ(x) + 3.4), '#d8dde2', 0.45); } line(P(a[0], a[1], deckZ(a[0]) + 3.4), P(b[0], b[1], deckZ(b[0]) + 3.4), '#e8ecef', 0.55); };
  rail([X0 + 2.2, jB - 0.08], [XM, jB - 0.08], 6); rail([XM, jB - 0.08], [XB - 0.15, JC + 0.02], 4);
  // 뱃머리 초록 등 · 닻줄 · 물에 닿는 거품
  { const [nx, ny] = P(XM + 1.2, jB - 0.3, deckZ(XM + 1.2) - 1.2); ell(nx, ny, 0.6, 0.6, '#3ee07a'); }
  line(P(XB - 0.2, JC + 0.05, deckZ(XB) - 0.5), P(XB + 1.4, JC + 0.6, 0), '#2a2420', 0.6);
  g.strokeStyle = 'rgba(232,236,240,0.7)'; g.lineWidth = 0.8; g.beginPath();
  for (let t = 0; t <= 1.0001; t += 0.05) { const x = X0 + (XB - X0) * t, y = x <= XM ? jB : jB + (JC - jB) * ((x - XM) / (XB - XM)); const [px, py] = P(x, y, 0); if (t === 0) g.moveTo(px, py + Math.sin(t * 40) * 0.4); else g.lineTo(px, py + Math.sin(t * 40) * 0.4); }
  g.stroke();
  void c;
  return { canvas: c, x: minX, y: minY, k: 2 };
}

/**
 * 인어: 물가 바위에 비스듬히 기대앉아 한 손은 바위를 짚고 한 손은 머리칼 속에. 붉은 비키니 · 꼬리 위에 걸친 비키니 끈 띠(옷인지 비늘인지).
 * 청록 꼬리는 바위를 넘어 바다 쪽으로 휘어 올라가고, 지느러미는 반투명. 구릿빛 금발 · 불가사리 머리핀.
 */
function drawMermaid(f: Furn) {
  const { i, j } = f;
  const ox = (i + 0.5 - (j + 0.55)) * (TW / 2), oy = (i + 0.5 + j + 0.55) * (TH / 2);
  const S = 1.45; // 앉은 키가 선 사람의 3분의 2쯤 되게 (작으면 무엇인지 안 읽힌다)
  const minX = ox - 24 * S, minY = oy - 44 * S, W = 52 * S, H = 52 * S;
  const { g, c } = painter2(minX, minY, W, H);
  const X = ox - minX, Y = oy - minY;
  g.translate(X, Y); g.scale(S, S); g.translate(-X, -Y);
  const ell = (x: number, y: number, rx: number, ry: number, fill: string, rot = 0) => { g.fillStyle = fill; g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); g.fill(); };
  const path = (pts: number[], fill: string) => { g.beginPath(); g.moveTo(X + pts[0], Y + pts[1]); for (let k = 2; k < pts.length; k += 4) g.quadraticCurveTo(X + pts[k], Y + pts[k + 1], X + pts[k + 2], Y + pts[k + 3]); g.closePath(); g.fillStyle = fill; g.fill(); };
  const stroke = (pts: number[], col: string, w: number) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(X + pts[0], Y + pts[1]); for (let k = 2; k < pts.length; k += 4) g.quadraticCurveTo(X + pts[k], Y + pts[k + 1], X + pts[k + 2], Y + pts[k + 3]); g.stroke(); };
  const SKIN = '#ecb894', SKIN2 = '#cf9472', SKIN3 = '#f7d3b4', HAIR = '#d88a32', HAIR2 = '#9c5a1e', HAIR3 = '#f4c46a', BIKI = '#e2453a', BIKI2 = '#ff8a78';
  // 바위 (젖은 밑동 · 물거품)
  ell(X + 2, Y + 1.6, 13, 3.6, 'rgba(20,24,28,0.35)');
  path([-10, 1, -11.5, -5, -5, -7.2, 1, -8.4, 4, -7.6, 10, -6.4, 10.5, 0, 1, 3.6, -10, 1], '#3b3537');
  path([-8, -4.5, -6, -7, -1, -7.6, 4, -7.8, 8, -5.8, 2, -5.4, -8, -4.5], '#57504f');
  for (let k = 0; k < 7; k++) ell(X - 8 + hsh(k, 4) * 16, Y - 4 + hsh(k, 5) * 4, 0.35, 0.3, 'rgba(190,184,170,0.55)');
  g.strokeStyle = 'rgba(232,236,240,0.75)'; g.lineWidth = 0.7; g.beginPath(); g.ellipse(X, Y + 0.6, 11.5, 3, 0, 0.15, Math.PI - 0.15); g.stroke();
  // 뒤로 흘러내린 머리칼 (몸 뒤)
  path([-4.4, -25.4, -6.6, -22, -5.8, -18, -5, -14.5, -7.2, -12.6, -8.4, -10.6, -7.4, -9.2, -6, -10.4, -5.2, -12.8, -4.2, -16, -4, -19.8, -3.6, -23, -2, -26], HAIR);
  stroke([-5.2, -23, -6, -19, -5.6, -15.5, -6.4, -12, -7.4, -10.2], HAIR2, 0.5);
  // 바위를 짚은 왼팔 (뒤)
  stroke([-4.6, -17.6, -7.2, -14.4, -7.4, -12.6, -7.8, -9.8, -8.4, -7.4], SKIN2, 1.6);
  stroke([-4.6, -17.6, -7.0, -14.6, -7.1, -12.8, -7.5, -10, -8.1, -7.6], SKIN, 1.15);
  ell(X - 8.6, Y - 7.1, 1.1, 0.6, SKIN);
  // 꼬리: 엉덩이에서 바위를 넘어 바다 쪽으로 휘어 오른다 (굵기가 줄며 빛깔이 밝아진다)
  const bz = (t: number) => { const p0 = [-0.6, -8.4], p1 = [6.5, -9.6], p2 = [11.5, -3.4], p3 = [14.2, -9.8], u = 1 - t; return [u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0], u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]]; };
  const mixC = (a: number[], b: number[], t: number) => `rgb(${a.map((v, k) => Math.round(v + (b[k] - v) * t)).join(',')})`;
  for (let t = 0; t <= 1.0001; t += 0.015) { const [x, y] = bz(t), r = 3.5 * (1 - t) + 0.85 * t + Math.sin(t * Math.PI) * 0.5; ell(X + x, Y + y, r, r * 0.92, mixC([24, 96, 104], [40, 168, 150], t)); }
  for (let t = 0; t <= 1.0001; t += 0.015) { const [x, y] = bz(t), r = 3.5 * (1 - t) + 0.85 * t; ell(X + x - r * 0.15, Y + y - r * 0.42, r * 0.45, r * 0.3, 'rgba(110,222,200,0.35)'); }
  g.strokeStyle = 'rgba(176,252,232,0.6)'; g.lineWidth = 0.35;
  for (let t = 0.06; t < 0.95; t += 0.07) for (const off of [-0.4, 0.35]) { const [x, y] = bz(t), r = (3.5 * (1 - t) + 0.85 * t) * 0.8; g.beginPath(); g.arc(X + x + off * r, Y + y + off * 0.6 * r, r * 0.35, 0.2, Math.PI - 0.2); g.stroke(); }
  // 지느러미 (반투명 · 결)
  const [fx, fy] = bz(1);
  g.globalAlpha = 0.88;
  path([fx, fy, fx - 3.2, fy - 3.6, fx - 2, fy - 7.6, fx + 0.6, fy - 4.2, fx + 1.8, fy - 3.2, fx + 3.8, fy - 4.6, fx + 7, fy - 3.2, fx + 4, fy + 0.2, fx, fy], '#82e2cf');
  g.globalAlpha = 1;
  g.strokeStyle = 'rgba(30,130,120,0.55)'; g.lineWidth = 0.3;
  for (const [tx, ty] of [[-2, -7.2], [-1.2, -5.2], [0.6, -4.2], [2.6, -4.2], [4.8, -3.6], [6.4, -3.2]] as const) { g.beginPath(); g.moveTo(X + fx, Y + fy); g.lineTo(X + fx + tx, Y + fy + ty); g.stroke(); }
  for (let k = 0; k < 5; k++) { const [x, y] = bz(0.15 + k * 0.17); g.fillStyle = 'rgba(255,255,255,0.85)'; g.fillRect(X + x - 0.2, Y + y - 1.4, 0.45, 0.45); }
  // 몸 (비스듬히 뒤로 기댄 상체)
  path([-3.9, -9.2, -3.2, -11, -3.5, -12.6, -4.5, -15.6, -5.2, -18.4, -3.9, -19.5, -2.6, -19.7, -1.8, -19.9, -1.0, -19.7, 0.6, -19.3, 1.9, -18.3, 1.9, -15.8, 0.9, -12.6, 1.2, -11, 2.4, -9.2], SKIN);
  stroke([-3.9, -9.4, -3.3, -11, -3.5, -12.6, -4.4, -15.4, -5.0, -18.2], SKIN2, 0.6);
  stroke([1.6, -17.6, 1.8, -15.8, 0.9, -12.8], SKIN3, 0.4);
  ell(X - 1.2, Y - 11.4, 0.28, 0.35, SKIN2); // 배꼽
  // 꼬리에 걸친 비키니 띠 (옷과 비늘 사이) · 옆 매듭
  path([-4.3, -9.8, -1, -10.6, 2.6, -9.9, 2.8, -8.6, 2.6, -8.2, -0.8, -8.6, -4.2, -8.4, -4.5, -9.1, -4.3, -9.8], BIKI);
  path([2.6, -9.6, 3.8, -10.6, 4.0, -9.4, 4.2, -8.0, 2.8, -8.7], BIKI2);
  // 목 · 머리
  g.fillStyle = SKIN; g.fillRect(X - 2.5, Y - 21.4, 1.7, 2.2);
  ell(X - 1.6, Y - 23.6, 2.7, 3.1, SKIN);
  ell(X - 1.2, Y - 21.4, 1.4, 0.6, 'rgba(200,140,110,0.35)');
  // 비키니 윗옷 · 끈
  path([-4.4, -15.2, -3.3, -16.2, -2.0, -16.7, -1.85, -15.6, -1.7, -14.3, -3.1, -13.5, -4.4, -15.2], BIKI);
  path([-1.35, -14.3, -1.2, -15.6, -1.0, -16.7, 0.3, -16.2, 1.6, -15.2, 0.4, -13.5, -1.35, -14.3], BIKI);
  ell(X - 3.1, Y - 15.6, 0.5, 0.3, BIKI2); ell(X + 0.1, Y - 15.6, 0.5, 0.3, BIKI2);
  stroke([-2.0, -16.6, -2.2, -18, -2.4, -19.4], '#c83a30', 0.45); stroke([-1.0, -16.6, -1.1, -18, -1.2, -19.4], '#c83a30', 0.45);
  stroke([-4.4, -15.2, -4.8, -15.3, -5.0, -15.4], '#c83a30', 0.45);
  // 머리칼 속으로 올린 오른팔 (앞)
  stroke([1.6, -18.2, 3.6, -20.4, 3.8, -23.2, 2.6, -25.4, 0.8, -26], SKIN2, 1.5);
  stroke([1.6, -18.2, 3.4, -20.5, 3.6, -23.1, 2.5, -25.2, 0.9, -25.8], SKIN, 1.05);
  // 앞머리 · 정수리 · 어깨로 흘러내린 한 가닥
  path([-4.5, -23.2, -4.8, -27.8, -1.4, -27.6, 1.7, -27.4, 1.4, -23.8, 0.2, -25.8, -1.2, -25.4, -2.9, -25.6, -4.5, -23.2], HAIR);
  stroke([-3.8, -26.4, -2.2, -27.4, 0.2, -26.8], HAIR3, 0.5);
  stroke([1.0, -24.2, 2.2, -21.6, 1.6, -19.6, 1.2, -17.4, 2.1, -14.8], HAIR, 1.4);
  stroke([1.1, -23.8, 2.0, -21.6, 1.5, -19.6, 1.1, -17.4, 1.8, -15.4], HAIR3, 0.45);
  // 얼굴: 반쯤 감은 눈 · 속눈썹 · 입술 · 볼
  g.fillStyle = '#3a2018'; g.fillRect(X - 3.0, Y - 23.5, 0.8, 0.3); g.fillRect(X - 1.3, Y - 23.5, 0.8, 0.3);
  g.fillRect(X - 3.15, Y - 23.75, 0.25, 0.25); g.fillRect(X - 0.55, Y - 23.75, 0.25, 0.25);
  g.fillStyle = 'rgba(255,236,220,0.5)'; g.fillRect(X - 2.0, Y - 22.9, 0.3, 0.6); // 콧날 빛
  ell(X - 1.75, Y - 21.75, 0.6, 0.3, '#cc4048');
  ell(X - 3.2, Y - 22.6, 0.6, 0.35, 'rgba(236,120,110,0.35)'); ell(X - 0.2, Y - 22.6, 0.6, 0.35, 'rgba(236,120,110,0.35)');
  // 불가사리 머리핀
  { const sx = X - 3.9, sy = Y - 26.4; g.fillStyle = '#f2b84a'; g.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + (k * Math.PI) / 5, r = k % 2 ? 0.55 : 1.45; const px = sx + Math.cos(a) * r, py = sy + Math.sin(a) * r; if (k) g.lineTo(px, py); else g.moveTo(px, py); } g.closePath(); g.fill(); ell(sx, sy, 0.35, 0.35, '#d8862a'); }
  // 저녁 빛 테두리
  stroke([1.9, -18.3, 1.9, -15.8, 0.9, -12.6], 'rgba(255,210,170,0.35)', 0.5);
  return { canvas: c, x: minX, y: minY, k: 2 };
}

/**
 * 114차 후속: 떠밀려 온 고사목 — 바닷물에 하얗게 바랜 굵은 통나무가 젖은 모래에 반쯤 묻혀 있다.
 * v 0: 한쪽 끝에 뿌리가 부채처럼 뻗은 뿌리째 뽑힌 나무 · v 1: 끝이 두 갈래로 갈라진 줄기 (부러진 끝은 속살이 밝다)
 */
function drawBigDrift(f: Furn) {
  const { i, j, w, d, h } = f, v = f.v ?? 0;
  const i1 = i + w, j1 = j + d;
  const minX = (i - j1) * (TW / 2) - 30, maxX = (i1 - j) * (TW / 2) + 30;
  const minY = (i + j) * (TH / 2) - h - 34, maxY = (i1 + j1) * (TH / 2) + 12;
  const { g, c, P, ell } = painter2(minX, minY, maxX - minX, maxY - minY);
  const BASE = [118, 106, 92], LIGHT = [176, 165, 146], DARK = [64, 56, 48];
  const rgb = (a: number[], b: number[], t: number, al = 1) => `rgba(${a.map((x, k) => Math.round(x + (b[k] - x) * t)).join(',')},${al})`;
  const y0 = j + 0.5, x0 = i + 0.2, x1 = i1 - 0.15;
  /** 줄기 위의 한 점 (t 0 = 뿌리 쪽 · 1 = 부러진 끝) — 살짝 휘고 끝으로 갈수록 모래에 묻힌다 */
  const at = (t: number): Pt => P(x0 + (x1 - x0) * t, y0 + Math.sin(t * 2.6 + v * 1.7) * 0.09, 8.4 - 3.4 * t);
  const R = (t: number) => 9.2 - 3.8 * t + Math.sin(t * 9 + v) * 0.35;
  const curve = (pts: Pt[], col: string, wdt: number) => { g.strokeStyle = col; g.lineWidth = wdt; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let k = 1; k < pts.length; k++) g.lineTo(pts[k][0], pts[k][1]); g.stroke(); };
  // 젖은 모래 그림자 · 파인 자국
  for (let t = 0; t <= 1.0001; t += 0.04) { const [sx, sy] = P(x0 + (x1 - x0) * t, y0 + 0.28, 0); ell(sx, sy + 1, R(t) * 1.2, R(t) * 0.45, 'rgba(40,32,26,0.07)'); }
  // 뿌리 (v 0): 줄기 뒤쪽으로 부채처럼 — 줄기보다 먼저 그려 밑동이 뿌리를 덮게
  if (v === 0) {
    const [rx, ry] = at(0);
    const roots: [number, number, number][] = [[-16, -16, 3.6], [-21, -5, 4], [-18, 6, 3.2], [-9, -21, 2.8], [-5, 11, 3], [-23, -13, 2], [-13, 14, 2.2]];
    for (const [dx, dy, wd] of roots) {
      const kink = (hsh(dx, dy) - 0.5) * 6, mx = rx + dx * 0.55 + dy * 0.15 + kink, my = ry + dy * 0.5 - 2 - kink * 0.5; // 뿌리마다 다르게 꺾인다
      g.lineCap = 'round';
      curve([[rx, ry], [mx, my], [rx + dx, ry + dy]], rgb(DARK, BASE, 0.1), wd + 0.8);
      curve([[rx, ry - 0.5], [mx, my - 0.6], [rx + dx, ry + dy - 0.5]], rgb(BASE, LIGHT, 0.15), wd * 0.55);
      // 잔뿌리
      curve([[rx + dx * 0.7, ry + dy * 0.7], [rx + dx * 0.95 + 2, ry + dy * 0.7 - 2], [rx + dx * 1.1 + 3, ry + dy * 0.8 - 1]], rgb(DARK, BASE, 0.2, 0.85), 0.9);
    }
    // 뿌리에 엉킨 모래 · 돌
    for (let k = 0; k < 7; k++) ell(rx - 8 + hsh(k, 21) * 10, ry - 6 + hsh(k, 22) * 10, 0.9 + hsh(k, 23), 0.7, k % 3 ? 'rgba(150,138,118,0.75)' : '#5a544c');
  }
  // 줄기: 둥근 단면을 촘촘히 겹쳐 통나무 몸 → 아래 그늘 → 위 빛
  for (let t = 0; t <= 1.0001; t += 0.012) { const [x, yy] = at(t); ell(x, yy, R(t), R(t) * 0.92, rgb(BASE, DARK, 0.15 + 0.1 * Math.sin(t * 13))); }
  for (let t = 0; t <= 1.0001; t += 0.012) { const [x, yy] = at(t); ell(x + R(t) * 0.1, yy + R(t) * 0.45, R(t) * 0.8, R(t) * 0.42, rgb(DARK, DARK, 0, 0.35)); }
  for (let t = 0; t <= 1.0001; t += 0.012) { const [x, yy] = at(t); ell(x - R(t) * 0.12, yy - R(t) * 0.42, R(t) * 0.62, R(t) * 0.34, rgb(BASE, LIGHT, 0.55, 0.8)); }
  for (let t = 0.03; t <= 0.97; t += 0.012) { const [x, yy] = at(t); ell(x - R(t) * 0.2, yy - R(t) * 0.58, R(t) * 0.3, R(t) * 0.12, 'rgba(214,204,184,0.35)'); }
  // 결 (길게 갈라진 나뭇결 · 끊어진 줄)
  for (let k = 0; k < 6; k++) {
    const off = (k / 5 - 0.5) * 1.3, pts: Pt[] = [];
    for (let t = 0.04; t <= 0.96; t += 0.03) { if (hsh(k * 7, t * 31) < 0.18 && pts.length > 2) { curve(pts, 'rgba(70,62,54,0.42)', 0.35); pts.length = 0; } const [x, yy] = at(t); pts.push([x, yy + off * R(t) * 0.7 - R(t) * 0.05]); }
    if (pts.length > 1) curve(pts, 'rgba(70,62,54,0.42)', 0.35);
  }
  // 옹이 · 금
  for (const t of [0.32, 0.67]) { const [x, yy] = at(t); ell(x, yy - R(t) * 0.1, 1.4, 1.0, '#4a443c'); ell(x - 0.3, yy - R(t) * 0.1 - 0.3, 0.7, 0.45, '#2e2a26'); g.strokeStyle = 'rgba(214,206,190,0.6)'; g.lineWidth = 0.35; g.beginPath(); g.ellipse(x, yy - R(t) * 0.1, 2, 1.5, 0, 0, Math.PI * 2); g.stroke(); }
  // 부러진 곁가지 그루터기
  const stub = (t: number, dx: number, dy: number, wd: number) => { const [x, yy] = at(t); const top: Pt = [x + dx, yy - R(t) * 0.5 + dy]; g.lineCap = 'butt'; curve([[x, yy - R(t) * 0.4], top], rgb(DARK, BASE, 0.4), wd); curve([[x - 0.3, yy - R(t) * 0.45], [top[0] - 0.3, top[1]]], rgb(BASE, LIGHT, 0.5), wd * 0.45); ell(top[0], top[1], wd * 0.5, wd * 0.3, rgb(LIGHT, [236, 228, 210], 0.4)); };
  stub(0.46, 4, -8, 3.4); stub(0.74, -2, -6, 2.6);
  // 끝: v 0 = 부러진 단면(밝은 속살 · 들쭉날쭉) · v 1 = 두 갈래 가지
  const [ex, ey] = at(1), re = R(1);
  if (v === 1) {
    g.lineCap = 'round';
    for (const [dx, dy, wd] of [[16, -7, 3.8], [14, 6, 3.2]] as const) { curve([[ex, ey], [ex + dx * 0.6, ey + dy * 0.5 - 1], [ex + dx, ey + dy]], rgb(DARK, BASE, 0.3), wd + 0.6); curve([[ex, ey - 0.5], [ex + dx * 0.6, ey + dy * 0.5 - 1.5], [ex + dx, ey + dy - 0.5]], rgb(BASE, LIGHT, 0.45), wd * 0.55); ell(ex + dx, ey + dy, wd * 0.45, wd * 0.35, rgb(LIGHT, [236, 228, 210], 0.5)); }
  } else {
    g.fillStyle = '#d6ccb6'; g.beginPath();
    for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2, rr = re * (0.75 + hsh(k, 5) * 0.35); const px = ex + 0.8 + Math.cos(a) * rr * 0.45, py = ey + Math.sin(a) * rr * 0.9; if (k) g.lineTo(px, py); else g.moveTo(px, py); }
    g.closePath(); g.fill();
    g.strokeStyle = 'rgba(150,132,104,0.7)'; g.lineWidth = 0.35; for (const k of [0.35, 0.65]) { g.beginPath(); g.ellipse(ex + 0.8, ey, re * 0.45 * k, re * 0.9 * k, 0, 0, Math.PI * 2); g.stroke(); }
  }
  // v 1: 뿌리 쪽도 부러져 나간 끝 (밝은 속살 · 쪼개진 결)
  if (v === 1) {
    const [sx, sy] = at(0), r0 = R(0);
    g.fillStyle = '#cfc4ad'; g.beginPath();
    for (let k = 0; k < 14; k++) { const a = (k / 14) * Math.PI * 2, rr = r0 * (0.7 + hsh(k, 9) * 0.4); const px = sx - 0.6 + Math.cos(a) * rr * 0.45, py = sy + Math.sin(a) * rr * 0.92; if (k) g.lineTo(px, py); else g.moveTo(px, py); }
    g.closePath(); g.fill();
    g.strokeStyle = 'rgba(140,122,96,0.75)'; g.lineWidth = 0.4; for (const k of [0.3, 0.6]) { g.beginPath(); g.ellipse(sx - 0.6, sy, r0 * 0.45 * k, r0 * 0.92 * k, 0, 0, Math.PI * 2); g.stroke(); }
    g.strokeStyle = 'rgba(90,78,62,0.7)'; g.lineWidth = 0.5; g.beginPath(); g.moveTo(sx - 0.6, sy - r0 * 0.7); g.lineTo(sx - 0.2, sy + r0 * 0.2); g.stroke(); // 쪼개진 금
    for (const [dx, dy] of [[-2.5, -r0 * 0.8], [-3, r0 * 0.3], [-1.5, r0 * 0.75]] as const) { g.fillStyle = '#b8ac94'; g.beginPath(); g.moveTo(sx - 0.6, sy + dy * 0.6); g.lineTo(sx - 0.6 + dx, sy + dy); g.lineTo(sx - 0.2, sy + dy * 0.85); g.closePath(); g.fill(); } // 삐죽한 나무 조각
  }
  // 걸친 해초 · 밑동의 모래 둔덕
  g.lineCap = 'round';
  for (const [t, len] of [[0.22, 7], [0.58, 9], [0.85, 6]] as const) { const [x, yy] = at(t); curve([[x - 1, yy - R(t) * 0.7], [x + 1.5, yy - R(t) * 0.1], [x + 0.5, yy + R(t) * 0.5], [x + 2, yy + R(t) * 0.5 + len * 0.4]], 'rgba(38,52,32,0.85)', 0.9); curve([[x + 0.5, yy - R(t) * 0.6], [x + 2.5, yy + R(t) * 0.2], [x + 3, yy + R(t) * 0.6 + len * 0.2]], 'rgba(58,76,44,0.7)', 0.6); }
  for (let t = 0; t <= 1.0001; t += 0.03) { const [sx, sy] = P(x0 + (x1 - x0) * t, y0 + 0.3, 0); ell(sx, sy, R(t) * 0.95, 1.4, 'rgba(92,80,66,0.22)'); } // 밑동이 젖은 모래에 묻힌 자리
  return { canvas: c, x: minX, y: minY, k: 2 };
}
